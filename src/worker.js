// 旅遊手冊同步 API：POST /api/sync
// 旅程代碼（隨機 22 碼）就是鑰匙，拿到邀請連結的人都能讀寫。
const MAX_OPS = 40;            // D1 免費方案單次請求的查詢數有上限
const MAX_ITEM = 600_000;      // 單筆上限（含壓縮後照片）
const MAX_BODY = 3_000_000;
const PAGE = 60;
const KINDS = new Set(['store','trip','person','transport','stay','plan','expense','pack','spot','note','day']);
let ready;

const schema = db => db.batch([
  db.prepare('CREATE TABLE IF NOT EXISTS trips (id TEXT PRIMARY KEY, seq INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL)'),
  db.prepare('CREATE TABLE IF NOT EXISTS items (trip TEXT NOT NULL, id TEXT NOT NULL, kind TEXT NOT NULL, data TEXT NOT NULL, deleted INTEGER NOT NULL DEFAULT 0, seq INTEGER NOT NULL, PRIMARY KEY (trip, id))'),
  db.prepare('CREATE TABLE IF NOT EXISTS gone (id TEXT PRIMARY KEY)'),
  db.prepare('CREATE INDEX IF NOT EXISTS items_seq ON items (trip, seq, id)'),
]);

const json = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/api/sync') return env.ASSETS.fetch(req);
    if (req.method !== 'POST' && req.method !== 'DELETE') return json({ error: 'method' }, 405);

    const trip = req.headers.get('X-Trip') || '';
    if (!/^[A-Za-z0-9_-]{22}$/.test(trip)) return json({ error: 'bad_trip' }, 400);

    try {
      ready ??= schema(env.DB);
      await ready;
    } catch (e) { ready = undefined; throw e; }
    const db = env.DB;

    if (await db.prepare('SELECT 1 FROM gone WHERE id = ?').bind(trip).first())
      return req.method === 'DELETE' ? json({ ok: true }) : json({ error: 'gone' }, 410);
    if (req.method === 'DELETE') {
      // 留下已刪除記號，避免其他裝置把旅程重新建立
      await db.batch([
        db.prepare('INSERT OR IGNORE INTO gone (id) VALUES (?)').bind(trip),
        db.prepare('DELETE FROM items WHERE trip = ?').bind(trip),
        db.prepare('DELETE FROM trips WHERE id = ?').bind(trip),
      ]);
      return json({ ok: true });
    }

    const text = await req.text();
    if (text.length > MAX_BODY) return json({ error: 'too_large' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 400); }

    const ops = Array.isArray(body?.ops) ? body.ops : [];
    if (ops.length > MAX_OPS) return json({ error: 'too_many' }, 413);
    for (const o of ops) {
      if (!o || typeof o.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(o.id) || !KINDS.has(o.kind) ||
          typeof o.patch !== 'object' || !o.patch || Array.isArray(o.patch) ||
          JSON.stringify(o.patch).length > MAX_ITEM) return json({ error: 'bad_op' }, 400);
    }
    const since = Number.isSafeInteger(body.since) ? body.since : 0;
    const sinceId = typeof body.sinceId === 'string' ? body.sinceId : '';

    if (body.create === true)
      await db.prepare('INSERT OR IGNORE INTO trips (id, created) VALUES (?, ?)').bind(trip, Date.now()).run();
    if (!await db.prepare('SELECT 1 FROM trips WHERE id = ?').bind(trip).first())
      return json({ error: 'not_found' }, 404);

    if (ops.length) {
      const stmts = [db.prepare('UPDATE trips SET seq = seq + 1 WHERE id = ?').bind(trip)];
      for (const o of ops) {
        // json_patch 只覆蓋有改到的欄位，兩人改同一筆的不同欄位都會保留
        const del = typeof o.deleted === 'boolean' ? Number(o.deleted) : null;
        stmts.push(db.prepare(
          `INSERT INTO items (trip, id, kind, data, deleted, seq)
           VALUES (?1, ?2, ?3, json_patch('{}', ?4), COALESCE(?5, 0), (SELECT seq FROM trips WHERE id = ?1))
           ON CONFLICT (trip, id) DO UPDATE SET
             data = json_patch(items.data, ?4),
             deleted = COALESCE(?5, items.deleted),
             seq = excluded.seq`
        ).bind(trip, o.id, o.kind, JSON.stringify(o.patch), del));
      }
      try { await db.batch(stmts); }
      catch (e) { console.error(e); return json({ error: 'write_failed' }, 500); }
    }

    const { results } = await db.prepare(
      `SELECT id, kind, data, deleted, seq FROM items
       WHERE trip = ?1 AND (seq > ?2 OR (seq = ?2 AND id > ?3))
       ORDER BY seq, id LIMIT ${PAGE + 1}`
    ).bind(trip, since, sinceId).all();
    const more = results.length > PAGE;
    const page = results.slice(0, PAGE);
    const last = page.at(-1);
    return json({
      items: page.map(r => ({ id: r.id, kind: r.kind, data: JSON.parse(r.data), deleted: !!r.deleted })),
      since: last ? last.seq : since,
      sinceId: last ? last.id : sinceId,
      more,
    });
  },
};
