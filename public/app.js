'use strict';
// ───────── 小工具 ─────────
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const b64 = a => btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const uid = (n = 9) => b64(crypto.getRandomValues(new Uint8Array(n)));
const isURL = u => /^https?:\/\//i.test(u || '');
const isImg = s => /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s || '');
const WEEK = '日一二三四五六';
const md = d => d ? `${+d.slice(5,7)}/${+d.slice(8,10)}` : '';
const wd = d => d ? WEEK[new Date(d.slice(0,10) + 'T00:00').getDay()] : '';
const ymd = t => `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`;
const addDay = (d, n) => { const t = new Date(d + 'T00:00'); t.setDate(t.getDate() + n); return ymd(t); };
const dt = v => v ? `${md(v)}（${wd(v)}）${v.slice(11,16)}` : '';
const money = (n, c) => `${c} ${(Math.round(n * 100) / 100).toLocaleString('zh-TW')}`;

const CUR = ['TWD','JPY','KRW','USD','EUR','HKD','CNY','THB','SGD','VND','MYR','GBP','AUD','CAD','CHF','PHP','IDR','MOP'];
// 手繪線條圖示
const PATHS = {
  plane:'M10.5 13.5L3 11l1.5-1.5 7.5.5 4.5-5c1-1 3-1.5 3.5-1s0 2.5-1 3.5l-5 4.5.5 7.5L13 21l-2.5-7.5-3 3v2.500L6 20l-.5-2.500L3 17l1-1.5h2.5z',
  calendar:'M4 6h16v14H4zM4 10.500h16M8 3v5M16 3v5M8 14h2M14 14h2',
  money:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M14.500 9c-1-1.500-5-1.500-5 .7s5 2 5 4.300-4 2.500-5.200.7M12 6v1.800M12 16v2',
  bag:'M5 8h14v12H5zM9 8V4h6v4M9 8v12M15 8v12',
  camera:'M3 8h4l2-3h6l2 3h4v11H3zM8.5 13a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0',
  book:'M6 3h13v18H6zM6 7H4M6 12H4M6 17H4M10 8h5M10 12h5',
  walk:'M11.2 4.5a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0M12 8l-1 7M11 15l-3 6M11 15l4 3v3M11.500 9.500L8 12M12 9l2 3h3',
  train:'M7 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM5 10h14M8.500 13.500h.1M15.500 13.500h.1M9 17l-3 4M15 17l3 4',
  bus:'M5 4h14v13H5zM5 11h14M8 17v3M16 17v3M8 14h1M15 14h1',
  car:'M3 17v-5l2.500-5h13l2.500 5v5zM3 12h18M7 17v2.500M17 17v2.500M6.500 14.500h1M16.500 14.500h1',
  bike:'M2.0 16.5a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0M15.0 16.5a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0M5.500 16.500h7l3-7 3 7M14 6h3l-1.500 3.500M7 11h5l1 3',
  boat:'M4 15h16l-2.500 5h-11zM7 15v-5h10v5M12 10V5M2 21c3 2 5-1 7 0s4 1 6 0 4 0 7 0',
  cable:'M3 7l18-4M12 5v5M6 10h12v10H6zM6 15h12M12 10v5',
  pin:'M12 21s-7-6.500-7-11.500a7 7 0 0 1 14 0c0 5-7 11.500-7 11.500zM9.5 9.5a2.5 2.5 0 1 0 5.0 0a2.5 2.5 0 1 0 -5.0 0',
  hotel:'M4 21V4h16v17M2 21h20M8 8h2M14 8h2M8 12h2M14 12h2M10 21v-5h4v5',
  phone:'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4c0 1-1 2-2 2C10 20.500 3.500 14 3 6c0-1 1-2 2-2z',
  moon:'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z',
  link:'M10 14l4-4M9 8l3-3a4.200 4.200 0 0 1 6 6l-3 3M15 16l-3 3a4.200 4.200 0 0 1-6-6l3-3',
  map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  edit:'M4 20l1-5L16 4l4 4L9 19zM13.500 6.500l4 4',
  gear:'M18.9 9.9L21.7 10.3L21.7 13.7L18.9 14.1L18.4 15.4L20.0 17.6L17.6 20.0L15.4 18.4L14.1 18.9L13.7 21.7L10.3 21.7L9.9 18.9L8.6 18.4L6.4 20.0L4.0 17.6L5.6 15.4L5.1 14.1L2.3 13.7L2.3 10.3L5.1 9.9L5.6 8.6L4.0 6.4L6.4 4.0L8.6 5.6L9.9 5.1L10.3 2.3L13.7 2.3L14.1 5.1L15.4 5.6L17.6 4.0L20.0 6.4L18.4 8.6ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  people:'M5.5 8a3.5 3.5 0 1 0 7.0 0a3.5 3.5 0 1 0 -7.0 0M3 20c0-8 12-8 12 0M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 1 3 3 3 5.500',
  clock:'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 7v5l4 2',
  basket:'M3 10h18l-2 10H5zM7 10l4-6M17 10l-4-6M9 14v2M15 14v2',
  key:'M3.5 8a4.5 4.5 0 1 0 9.0 0a4.5 4.5 0 1 0 -9.0 0M11.300 11.300L20 20M16 16l3-3',
  share:'M12 15V3M7.500 7.500L12 3l4.500 4.500M6 11H4v10h16V11h-2',
  save:'M12 3v12M7.500 10.500L12 15l4.500-4.500M4 17v4h16v-4',
  folder:'M3 6h6l2 3h10v11H3z',
  check:'M4 13l5 5L20 6',
  plus:'M12 5v14M5 12h14',
  menu:'M4 7h16M4 12h16M4 17h16',
  search:'M4 11a7 7 0 1 0 14 0a7 7 0 1 0 -14 0M16 16l5 5',
  refresh:'M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n] || PATHS.pin}"/></svg>`;
const MODES = {步行:'walk',地鐵:'train',公車:'bus',計程車:'car',火車:'train',高鐵:'train',自駕:'car',機車:'bike',船:'boat',飛機:'plane',纜車:'cable',其他:'pin'};
const CATS = ['餐飲','住宿','交通','門票','伴手禮','購物','其他'];
const PACK_BASE = ['身分證件','健保卡','現金與信用卡','手機充電器','行動電源','換洗衣物','盥洗用品','個人常備藥','雨具'];
const PACK_ABROAD = ['護照（確認效期）','簽證或入境許可','機票與訂房憑證','旅遊保險','網卡或漫遊','轉接頭','當地貨幣'];

// ───────── 本機儲存（IndexedDB）與同步 ─────────
let dbp;
const idb = () => dbp ??= new Promise((ok, no) => {
  const r = indexedDB.open('trip-handbook', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const kv = async (mode, fn) => {
  const db = await idb();
  return new Promise((ok, no) => {
    const tx = db.transaction('kv', mode), r = fn(tx.objectStore('kv'));
    tx.oncomplete = () => ok(r.result); tx.onerror = tx.onabort = () => no(tx.error);
  });
};
const load = k => kv('readonly', s => s.get(k));
const save = (k, v) => kv('readwrite', s => s.put(v, k));

let T = null;               // 目前旅程 {id, items, queue, since, sinceId, create}
let index = { current: null, list: {} };
const remove = k => kv('readwrite', s => s.delete(k));
let tab = 'plan', day = null, spotShow = '全部', packWho = '全部', packNew = '', status = '', syncing = false, timer;

const persist = () => T && save('trip:' + T.id, T).catch(() => toast('這台裝置空間不足，無法儲存'));

function merge(data, patch) {   // 與伺服器 json_patch 行為一致
  for (const [k, v] of Object.entries(patch)) {
    if (v === null) delete data[k];
    else if (k === 'rates') data[k] = merge({ ...data[k] }, v);
    else data[k] = v;
  }
  return data;
}

// 畫面資料 = 伺服器資料 + 尚未上傳的修改
function items(kind) {
  const m = {};
  for (const [id, it] of Object.entries(T.items)) m[id] = { ...it, data: { ...it.data } };
  for (const o of T.queue) {
    const it = m[o.id] ??= { kind: o.kind, data: {}, deleted: false };
    merge(it.data, o.patch);
    if (typeof o.deleted === 'boolean') it.deleted = o.deleted;
  }
  return Object.entries(m).filter(([, i]) => i.kind === kind && !i.deleted)
    .map(([id, i]) => ({ ...i.data, id }));
}
const tripData = () => items('trip')[0] || {};
const people = () => items('person').sort((a, b) => (a.order || 0) - (b.order || 0));
const who = id => people().find(p => p.id === id)?.name || '（已移除）';

function put(kind, id, patch, deleted) {
  const op = { id, kind, patch };
  if (typeof deleted === 'boolean') op.deleted = deleted;
  T.queue.push(op);
  persist(); render(); schedule(400);
}

function schedule(ms = 5000) { clearTimeout(timer); timer = setTimeout(sync, ms); }

async function sync() {
  if (!T || syncing) return schedule();
  if (!navigator.onLine) { setStatus('離線中，連上網路後自動上傳'); return schedule(); }
  syncing = true;
  const t = T;
  try {
    let more = true, changed = false;
    while (more && t === T) {
      const ops = []; let size = 0;
      for (const o of t.queue) {
        const n = JSON.stringify(o).length;
        if (ops.length >= 40 || (ops.length && size + n > 900000)) break;
        ops.push(o); size += n;
      }
      const res = await fetch('/api/sync', { method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Trip': t.id },
        body: JSON.stringify({ ops, since: t.since, sinceId: t.sinceId, create: !!t.create }) });
      if (t.removed) return;
      if (res.status === 410) { await forget(t.id); toast('這個旅程已被刪除'); return; }
      if (res.status === 404) { setStatus('雲端找不到這個旅程，請確認邀請連結'); return; }
      if (!res.ok) throw new Error(res.status);
      const r = await res.json();
      if (t.removed) return;
      t.queue.splice(0, ops.length);
      delete t.create;
      // 剛上傳的修改先併入本機，避免分頁下載時畫面閃回舊值
      for (const o of ops) {
        const it = t.items[o.id] ??= { kind: o.kind, data: {}, deleted: false };
        merge(it.data, o.patch);
        if (typeof o.deleted === 'boolean') it.deleted = o.deleted;
      }
      for (const i of r.items) t.items[i.id] = { kind: i.kind, data: i.data, deleted: i.deleted };
      t.since = r.since; t.sinceId = r.sinceId;
      changed ||= !!(r.items.length || ops.length);
      more = r.more || t.queue.length > 0;
      await save('trip:' + t.id, t);
    }
    setStatus('已同步');
    const name = t === T && tripData().name;
    if (name && index.list[t.id] !== name) { index.list[t.id] = name; await save('index', index); }
    if (changed && t === T) render();
  } catch { setStatus('暫時無法同步，稍後重試'); }
  finally { syncing = false; schedule(t === T && !t.queue.length ? 5000 : 3000); }
}
function setStatus(s) { status = s; const el = $('#status'); if (el) el.textContent = statusText(); }
const statusText = () => T.queue.length
  ? `${T.queue.length} 筆待上傳${status && status !== '已同步' ? '・' + status : ''}` : status === '已同步' ? '已同步・旅伴共用' : status || '連線中…';

async function openTrip(id, create) {
  T = await load('trip:' + id) || { id, items: {}, queue: [], since: 0, sinceId: '', create };
  index.current = id; index.list[id] ??= '新的旅程';
  day = null; packWho = '全部'; packNew = ''; status = '';
  await persist(); await save('index', index);
  render(); schedule(0);
}
async function deleteCloud(id) {
  try { return (await fetch('/api/sync', { method: 'DELETE', headers: { 'X-Trip': id } })).ok; } catch { return false; }
}
async function forget(id) {
  if (T?.id === id) { T.removed = true; T = null; index.current = null; }
  delete index.list[id];
  await remove('trip:' + id); await save('index', index);
  if (T) return;
  const next = Object.keys(index.list)[0];
  next ? await openTrip(next) : welcome();
}
function deleteSheet(id) {
  const d = $('#sheet'), name = index.list[id];
  d.onchange = d.oninput = null;
  d.innerHTML = `<h3>刪除「${esc(name)}」</h3>
    <button class="wide" data-x="local">只從這台裝置移除</button>
    <p class="soft">雲端資料和旅伴的內容都保留，之後可用邀請連結再加入。還沒上傳的修改會消失。</p>
    <button class="danger wide" data-x="all" style="margin-top:14px">${ic('trash')} 整份永久刪除</button>
    <p class="soft">行程、記帳、清單全部刪除，旅伴也會看不到，無法復原。建議先下載備份。</p>
    <div class="actions"><button data-x="close">取消</button></div>`;
  let sure = false;
  d.onclick = async e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    const x = b.dataset.x;
    if (x === 'all' && !sure) { sure = true; b.innerHTML = '再按一次，確定永久刪除'; return; }
    d.close();
    if (x === 'all' && !await deleteCloud(id)) return toast('刪除失敗，請確認網路後再試');
    if (x !== 'close') { await forget(id); toast('已刪除'); }
  };
  d.showModal();
  d.querySelector('[data-x=close]').focus();
}
const invite = () => `${location.origin}/#t=${T.id}`;
const tripFrom = s => (String(s).match(/(?:#t=|^)\s*([A-Za-z0-9_-]{22})\s*$/) || [])[1];

// ───────── 表單 ─────────
// 欄位：[key, 標籤, 型別, 選項]
function form(title, fields, value, onSave, onDelete, live) {
  const d = $('#sheet');
  let photo = value.photo || '';
  const input = ([k, label, type, opt]) => {
    const v = value[k] ?? '';
    if (type === 'more') return `<details><summary>${label}</summary>`;
    if (type === 'endmore') return '</details>';
    if (type === 'step') return `<div class="step"><b>${k}</b><span>${label}</span></div>`;
    if (type === 'icons') return `<fieldset class="modes"><legend>${label}</legend>${Object.entries(opt).map(([name, icon]) =>
      `<label><input type="radio" name="${k}" value="${name}"${name === v ? ' checked' : ''}><span>${ic(icon)}${name}</span></label>`).join('')}</fieldset>`;
    if (type === 'quick') return `<label>${label}<input name="${k}" value="${esc(v)}" maxlength="100" placeholder="點下方快選，或自己輸入"></label>
      <div class="chips">${opt.map(o => `<button type="button" data-x="fill" data-k="${k}" data-v="${o}">${o}</button>`).join('')}</div>`;
    if (type === 'select') return `<label>${label}<select name="${k}">${opt.map(o => {
      const [ov, ol] = Array.isArray(o) ? o : [o, o];
      return `<option value="${esc(ov)}"${ov === v ? ' selected' : ''}>${esc(ol)}</option>`; }).join('')}</select></label>`;
    if (type === 'area') return `<label>${label}<textarea name="${k}" rows="3" maxlength="4000">${esc(v)}</textarea></label>`;
    if (type === 'multi') return `<fieldset><legend>${label}</legend>${opt.map(([ov, ol]) =>
      `<label><input type="checkbox" name="${k}" value="${esc(ov)}"${(value[k] || []).includes(ov) ? ' checked' : ''}>${esc(ol)}</label>`).join('')}</fieldset>`;
    if (type === 'photo') return `<label>${label}<input type="file" accept="image/*" data-photo></label><div data-preview></div>`;
    const req = opt === 'required' ? ' required' : '';
    const extra = (type === 'number' ? ' step="any" min="0" inputmode="decimal"' : ' maxlength="500"') + (typeof opt === 'object' && opt?.hint ? ` placeholder="${esc(opt.hint)}"${opt.required ? ' required' : ''}` : '');
    const list = Array.isArray(opt) ? ` list="dl-${k}"` : '';
    return `<label>${label}<input name="${k}" type="${type}" value="${esc(v)}"${extra}${req}${list}></label>` +
      (list ? `<datalist id="dl-${k}">${opt.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : '');
  };
  d.innerHTML = `<form><h3>${esc(title)}</h3>${live ? '<div class="live"></div>' : ''}${fields.map(input).join('')}
    <div class="actions">${onDelete ? '<button type="button" class="danger" data-x="del">刪除</button>' : ''}
    <button type="button" data-x="cancel">取消</button><button class="primary">儲存</button></div></form>`;
  const preview = () => { const p = d.querySelector('[data-preview]'); if (p) p.innerHTML = isImg(photo)
    ? `<img class="photo" src="${photo}" alt="已選照片"><button type="button" class="mini" data-x="nophoto">移除照片</button>` : ''; };
  preview();
  const refresh = () => {
    if (!live) return;
    const v = Object.fromEntries(new FormData(d.querySelector('form')));
    d.querySelector('.live').innerHTML = live(v);
    for (const k of ['line','on','off']) d.querySelector(`[name="${k}"]`).closest('label').hidden = !TRANSIT.includes(v.mode);
  };
  refresh();
  d.oninput = refresh;
  d.onchange = async e => {
    if (!e.target.matches('[data-photo]') || !e.target.files[0]) return;
    try { photo = await shrink(e.target.files[0]); preview(); } catch { toast('這張照片無法讀取'); }
  };
  d.onclick = e => {
    const x = e.target.dataset.x;
    if (x === 'fill') { d.querySelector(`[name="${e.target.dataset.k}"]`).value = e.target.dataset.v; refresh(); }
    if (x === 'cancel') d.close();
    if (x === 'del') { d.close(); onDelete(); }
    if (x === 'nophoto') { photo = ''; preview(); }
  };
  d.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target), out = {};
    for (const [k, , type] of fields) {
      if (type === 'step') continue;
      if (type === 'photo') out[k] = photo || null;
      else if (type === 'multi') out[k] = f.getAll(k);
      else out[k] = String(f.get(k) || '').trim();
    }
    if (onSave(out) !== false) d.close();
  };
  d.showModal();
}
async function shrink(file) {
  const img = await createImageBitmap(file);
  for (let [max, q] of [[1100, .75], [900, .65], [700, .55]]) {
    const s = Math.min(1, max / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: img.width * s, height: img.height * s });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const url = c.toDataURL('image/jpeg', q);
    if (url.length < 400000) return url;
  }
  throw new Error('too big');
}
function toast(msg, undo) {
  const t = $('#toast');
  t.innerHTML = `<div>${esc(msg)}${undo ? '<button class="mini">復原</button>' : ''}</div>`;
  if (undo) t.querySelector('button').onclick = () => { undo(); t.innerHTML = ''; };
  clearTimeout(toast.t); toast.t = setTimeout(() => t.innerHTML = '', 5000);
}

// ───────── 各類資料的編輯表單 ─────────
function fieldsFor(kind, v) {
  const P = people().map(p => [p.id, p.name]);
  const abroad = tripData().type === '國外';
  switch (kind) {
    case 'transport': return [['dir','類型','select',['去程','回程','途中']],['mode','交通方式','select',abroad ? ['飛機','火車','高鐵','船','公車','自駕','其他'] : ['高鐵','火車','自駕','公車','機車','飛機','船','其他']],
      ['no','航班／車次','text'],['from','出發地','text'],['depart','出發時間（當地）','datetime-local'],['to','目的地','text'],['arrive','抵達時間（當地）','datetime-local'],['note','備註（航廈、座位、行李額度）','area']];
    case 'stay': return [['name','飯店／民宿名稱','text','required'],['address','地址','text'],['checkin','Check in','datetime-local'],['checkout','Check out','datetime-local'],
      ['phone','電話','tel'],['link','訂房或官網網址','url'],['note','備註','area'],['photo','照片','photo']];
    case 'plan': return [[1,'什麼時候去？','step'],['date','日期','date','required'],['time','時間（還沒決定可留空）','time'],
      [2,'去哪裡？','step'],['place','景點／行程名稱','text',{ required: true, hint: '例：老街散步、晚餐' }],['address','地址（按「地圖」時用）','text'],
      [3,'怎麼過去？','step'],['mode','點一個交通方式','icons',MODES],['line','路線／公車號碼','text',{ hint: '例：紅 26' }],['on','上車站','text',{ hint: '在哪一站上車' }],['off','下車站','text',{ hint: '在哪一站下車' }],
      ['ride','車程／路程時間','text',{ hint: '例：約 20 分' }],['route','交通備註（轉乘、備案、票價）','text',{ hint: '例：沒趕上就改搭計程車' }],
      [4,'待多久？','step'],['duration','預計停留時間','quick',['30 分鐘','1 小時','2 小時','半天']],
      [5,'想補充的（可略過）','step'],['photo','照片','photo'],['link','參考網址','url'],['note','備註','area']];
    case 'expense': return [['date','日期','date','required'],['title','項目','text','required'],['cat','分類（可自行輸入）','text',CATS],['amount','金額','number','required'],
      ['cur','幣別','select',CUR],['payer','誰付款','select',P],['split','分攤的人','multi',P]];
    case 'pack': return [['name','物品','text','required'],['owner','誰的','select',[['','共用'],...P]],['qty','數量／備註','text']];
    case 'day': return [['title','這天的主題（例：老街散步）','text'],['area','地區','text']];
    case 'spot': return [['name','地點名稱','text','required'],['date','日期','date'],['area','地區','text'],['cat','分類','text',['景點','美食','咖啡','購物','拍照點']],['address','地址','text'],['link','參考網址','url'],['note','備註','area'],['photo','照片','photo']];
    case 'note': return [['title','標題','text','required'],['body','內容（緊急聯絡、票券說明…）','area'],['link','網址（雲端文件、票券連結）','url'],['photo','圖片','photo']];
  }
}
const NAMES = { transport:'交通', stay:'住宿', plan:'行程', expense:'花費', pack:'行李', spot:'打卡地點', note:'資料', day:'當日主題' };
function defaults(kind) {
  const t = tripData(), today = ymd(new Date()), P = people();
  const inTrip = t.start && today >= t.start && today <= t.end ? today : t.start || today;
  return { transport: { dir:'去程', mode: t.type === '國外' ? '飛機' : '高鐵' }, plan: { date: day || inTrip, mode:'步行' },
    expense: { date: inTrip, cat:'餐飲', cur: t.lastCur || t.cur || 'TWD', payer: P[0]?.id, split: P.map(p => p.id) },
    pack: { owner: packWho === '全部' ? '' : packWho }, spot: { cat:'景點' } }[kind] || {};
}
function edit(kind, id) {
  if (kind === 'expense' && !people().length) { toast('請先新增同行成員'); return editTrip(); }
  const cur = id ? items(kind).find(i => i.id === id) : defaults(kind);
  if (!cur) return;
  form((id ? '編輯' : '新增') + NAMES[kind], fieldsFor(kind, cur), cur, v => {
    if (kind === 'expense') {
      v.amount = Number(v.amount);
      if (!(v.amount > 0)) { toast('金額要大於 0'); return false; }
      if (!v.split.length) { toast('至少選一位分攤的人'); return false; }
    }
    if (kind === 'stay' && v.checkin && v.checkout && v.checkout <= v.checkin) { toast('Check out 要晚於 Check in'); return false; }
    if (kind === 'plan') day = v.date;
    put(kind, id || uid(), id ? v : { ...v, created: Date.now() });
  }, id && (() => { put(kind, id, {}, true); toast('已刪除', () => put(kind, id, {}, false)); }), kind === 'plan' && planPreview);
}

// 表單上方的即時預覽：填的內容會長這樣出現在時間軸
const TRANSIT = ['公車','地鐵','火車','高鐵','船','纜車','飛機'];
const moveText = (v, fallback) => {
  const t = TRANSIT.includes(v.mode), stops = t && (v.on || v.off) ? `${v.on || '上車站'} 上車 → ${v.off || '下車站'} 下車` : '';
  return [stops, v.ride, v.route].filter(Boolean).map(esc).join('・') || esc(fallback);
};
const movePill = v => `<span class="pill m-${MODES[v.mode] || 'pin'}">${ic(MODES[v.mode])} ${esc(v.mode)}${TRANSIT.includes(v.mode) && v.line ? ' ' + esc(v.line) : ''}</span>`;
const directions = (from, to, mode) => tripData().map === 'Naver' ? '' : `<a href="https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}&travelmode=${
  mode === '步行' ? 'walking' : ['自駕','計程車','機車'].includes(mode) ? 'driving' : 'transit'}" target="_blank" rel="noopener noreferrer">查路線</a>`;
const planPreview = v => `<p class="soft">行程表上會長這樣</p>
  <div class="move"><i></i>${movePill(v)}<span>${moveText(v, '交通資訊')}</span></div>
  <div class="at"><time>${esc(v.time) || '未定'}</time><i></i><div class="card"><h3>${esc(v.place) || '景點名稱'}</h3>${v.duration ? `<p class="soft">${ic('clock')} ${esc(v.duration)}</p>` : ''}</div></div>`;

function shiftDates(old, v) {
  const gap = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);
  if (!old.start || !old.end || !v.start || !v.end || old.start === v.start || gap(old.start, old.end) !== gap(v.start, v.end)) return;
  const by = gap(old.start, v.start), move = s => s ? addDay(s.slice(0,10), by) + s.slice(10) : s;
  for (const x of items('plan')) put('plan', x.id, { date: move(x.date) });
  for (const x of items('stay')) put('stay', x.id, { checkin: move(x.checkin), checkout: move(x.checkout) });
  for (const x of items('transport')) put('transport', x.id, { depart: move(x.depart), arrive: move(x.arrive) });
  const days = items('day');
  for (const x of days) put('day', x.id, {}, true);
  for (const { id, ...d } of days) {
    const date = `${id.slice(1,5)}-${id.slice(5,7)}-${id.slice(7,9)}`;
    put('day', 'd' + addDay(date, by).replaceAll('-', ''), d, false);
  }
  day = null;
  toast('行程日期已跟著移動');
}

function editTrip() {
  const t = tripData(), P = people();
  form('旅程設定', [['name','旅程名稱','text','required'],['type','國內或國外','select',['國內','國外']],['place','地點（國家／城市）','text'],
    ['start','出發日期','date'],['end','回程日期','date'],['people','同行成員（一行一位）','area'],
    ['','進階：幣別、地圖','more'],['cur','結算幣別','select',CUR],['map','地圖按鈕開哪個（韓國建議 Naver）','select',['Google','Naver']],['','','endmore']],
    { type:'國內', cur:'TWD', ...t, people: P.map(p => p.name).join('\n') }, v => {
      if (v.start && v.end && v.end < v.start) { toast('回程日期不能早於出發日期'); return false; }
      const names = [...new Set(v.people.split('\n').map(s => s.trim()).filter(Boolean))].slice(0, 20);
      delete v.people;
      // 依名字比對，其餘依順序視為改名，讓舊帳目仍指向同一人
      const left = P.filter(p => !names.includes(p.name));
      names.forEach((name, order) => {
        const old = P.find(p => p.name === name) || left.shift();
        if (!old) put('person', uid(), { name, order });
        else if (old.name !== name || old.order !== order) put('person', old.id, { name, order });
      });
      const used = new Set(items('expense').flatMap(x => [x.payer, ...(x.split || [])]));
      for (const p of left) if (!used.has(p.id)) put('person', p.id, {}, true); else toast(`${p.name} 有帳目紀錄，先保留`);
      index.list[T.id] = v.name; save('index', index);
      shiftDates(t, v);
      put('trip', 'trip', v);
      if (v.name.trim() !== String(t.name || '').trim()) setTimeout(checkSameName, 100);
    });
}

// ───────── 畫面 ─────────
const flow = steps => `<div class="flow">${steps.map(([i, t]) => `<div><span class="round">${ic(i)}</span><small>${t}</small></div>`).join('<em>→</em>')}</div>`;
const TABS = [['pack','bag','行前準備'],['home','plane','航班住宿'],['plan','calendar','每日行程'],['info','book','資料']];
const tabName = (k, l) => k === 'info' && hasShops() ? '附近超商' : k === 'home' && tripData().type !== '國外' ? '交通住宿' : l;
const title = k => { const t = TABS.find(x => x[0] === k); return `<div class="title"><span class="round">${ic(t[1])}</span><h1>${tabName(k, t[2])}</h1></div>`; };
const syncRow = () => `<div class="sync"><button class="plain" data-a="sync" aria-label="更新"><span id="status">${esc(statusText())}</span></button></div>`;
const progress = (label, n, all) => `<div class="card blue progress row mid"><b>${label}</b><div class="bar grow"><i style="width:${all ? n / all * 100 : 0}%"></i></div><span><b>${n}</b> / ${all}</span></div>`;
const head = (title, kind, label = '＋ 新增') => `<h2><span>${title}</span><button class="mini" data-a="add" data-k="${kind}">${label}</button></h2>`;
const empty = text => `<div class="card empty">${text}</div>`;
const editBtn = (k, id) => `<button class="mini" data-a="edit" data-k="${k}" data-id="${esc(id)}" aria-label="編輯">${ic('edit')}</button>`;
const pic = p => isImg(p) ? `<img class="photo" src="${p}" alt="" loading="lazy">` : '';
const note = n => n ? `<p class="soft">${esc(n).replace(/\n/g,'<br>')}</p>` : '';
const link = (u, t = '開啟連結') => isURL(u) ? `<a class="btn mini" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ic('link')} ${t}</a> ` : '';
const mapURL = q => /^https:\/\/naver\.me\/\w+$/.test(q) ? q : tripData().map === 'Naver' ? `https://map.naver.com/p/search/${encodeURIComponent(q)}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const map = q => q ? `<a class="btn mini" href="${mapURL(q)}" target="_blank" rel="noopener noreferrer">${ic('map')} 地圖</a> ` : '';
const by = (...k) => (a, b) => { for (const x of k) { const r = String(a[x] || '~').localeCompare(String(b[x] || '~')); if (r) return r; } return (a.created || 0) - (b.created || 0); };

const BILL_URL = 'https://billsave.rongproject.workers.dev/';
// 不常用的內容折疊起來，重畫後保持原本的展開狀態
const opened = new Set();
const fold = (id, head, body, cls = '') => `<details class="${cls}" data-o="${esc(id)}"${opened.has(id) ? ' open' : ''}><summary><div class="grow">${head}</div></summary><div class="more">${body}</div></details>`;
const editLink = (k, id) => `<button class="mini" data-a="edit" data-k="${k}" data-id="${esc(id)}">${ic('edit')} 編輯</button>`;

// 飯店周邊超商：街道示意圖＋品牌篩選，資料跟著旅程走
const BRANDS = [['GS25','#2f7fd0'],['CU','#8450b0'],['7-Eleven','#2e8b62'],['emart24','#f2bd2c']];
let shopBrand = '全部';
const shops = () => items('store').filter(x => x.no).sort((a, b) => a.no - b.no);
const hasShops = () => items('store').length > 0;
const color = b => (BRANDS.find(x => x[0] === b) || [, '#263a57'])[1];
const shopURL = x => x.query ? mapURL(x.query) : `nmap://place?lat=${x.lat}&lng=${x.lng}&name=${encodeURIComponent(x.brand)}&appname=trip.handbook`;
function shopMap(list) {
  const m = items('store').find(x => x.roads); if (!m) return '';
  const roads = [['road-edge', 4], ['road', 0]].map(([c, add]) => m.roads.map(r => `<path class="${c}" d="${esc(r.d)}" style="stroke-width:${r.w + add}"/>`).join('')).join('');
  const names = m.labels.map(l => `<text class="rn" x="${l.x}" y="${l.y}" transform="rotate(${l.r} ${l.x} ${l.y})">${esc(l.t)}</text>`).join('');
  const spots = m.spots.map(l => `<circle class="${l.c}" cx="${l.x}" cy="${l.y}" r="6"/><text x="${l.tx}" y="${l.ty}">${esc(l.t)}</text>`).join('');
  const dots = list.map(x => `<a href="${esc(shopURL(x))}" target="_blank" rel="noopener noreferrer" aria-label="${x.no} 號 ${esc(x.brand)}，用 Naver Map 開啟"><circle class="pin" cx="${x.x}" cy="${x.y}" r="13" fill="${color(x.brand)}"/><text class="num${x.brand === 'emart24' ? ' dark' : ''}" x="${x.x}" y="${x.y + 4.5}">${x.no}</text></a>`).join('');
  return `<div class="card tape shopmap"><svg viewBox="20 178 567 556" role="img" aria-label="飯店周邊超商位置圖">${roads}<path class="rail" d="${esc(m.rail)}"/>
    <rect class="market" x="344" y="392" width="63" height="61" rx="5"/><text x="375" y="427">富平市場</text>${names}${spots}${dots}
    <rect class="hotel" x="283" y="438" width="40" height="34" rx="8"/><text class="num" x="303" y="460">飯店</text>
    <text x="553" y="200">北 ↑</text><text x="82" y="708">200 公尺</text><path class="scale" d="M36 712v6h95v-6"/></svg></div>`;
}
function shopView() {
  const all = shops(), list = all.filter(x => shopBrand === '全部' || x.brand === shopBrand);
  const chips = [['全部'], ...BRANDS].map(([b, c]) => `<button data-a="brand" data-id="${b}" aria-pressed="${b === shopBrand}">${c ? `<i style="background:${c}"></i>` : ''}${b} ${b === '全部' ? all.length : all.filter(x => x.brand === b).length}</button>`).join('');
  return `<div class="title"><span class="round">${ic('basket')}</span><h1>飯店周邊便利商店</h1></div>
    <p class="soft">紅色是飯店，橘色虛線是地鐵 1 號線。點編號開 Naver Map，點品牌展開店家。走路時間是概估。</p>
    <div class="chips brands">${chips}</div>${shopMap(list)}`
    + BRANDS.filter(([b]) => shopBrand === '全部' || b === shopBrand).map(([b, c]) => {
      const l = all.filter(x => x.brand === b); if (!l.length) return '';
      return fold('st-' + b, `<h3><i class="dot" style="background:${c}"></i>${b}</h3><p class="soft">${l.length} 間，最近走路約 ${Math.min(...l.map(x => x.walk))} 分</p>`,
        l.map(x => `<div class="shop"><b style="background:${c}${b === 'emart24' ? ';color:#263a57' : ''}">${x.no}</b><div class="grow">${esc(x.name)}<p class="soft">走路約 ${x.walk} 分${x.hours ? '・' + esc(x.hours) : ''}</p></div><a class="btn mini" href="${esc(shopURL(x))}" target="_blank" rel="noopener noreferrer">${ic('map')} 地圖</a></div>`).join(''), 'card');
    }).join('') + '<p class="soft">街道圖為簡化示意。店名與營業時間參考 Google Maps（2026/12/28 查詢）。</p>';
}
const noteList = () => { const list = items('note').sort(by('created'));
  return head('其他旅遊資訊','note') + (list.map(x => fold(x.id, `<h3>${esc(x.title)}</h3>`, `${note(x.body)}${pic(x.photo)}<div class="links">${link(x.link)}${editLink('note', x.id)}</div>`, 'card')).join('') || empty('放緊急聯絡方式、票券截圖、雲端文件連結等。')); };

// 誰的：點一下依序切換 共用 → 各成員
const ownerName = o => o ? who(o) : '共用';
const nextOwner = o => { const l = ['', ...people().map(p => p.id)]; return l[(l.indexOf(o || '') + 1) % l.length]; };

const views = {
  home() {
    const tr = items('transport').sort(by('depart')), st = items('stay').sort(by('checkin'));
    return head('去回程交通','transport') + (tr.map(x => fold(x.id, `<span class="badge">${esc(x.dir)}</span><span class="badge">${ic(MODES[x.mode])} ${esc(x.mode)}</span>
      <h3>${esc(x.no)}</h3><p>${ic('plane')} 出發 ${esc(x.from) || '出發地未填'}　<span class="soft">${dt(x.depart)}</span></p><p>${ic('pin')} 抵達 ${esc(x.to) || '目的地未填'}　<span class="soft">${dt(x.arrive)}</span></p>`,
      `${note(x.note)}<div class="links">${editLink('transport', x.id)}</div>`, 'card')).join('')
      || empty('還沒有航班或車次。按「新增」填入去程和回程。'))
    + head('住宿資訊','stay') + (st.map(x => fold(x.id, `<h3>${ic('hotel')} ${esc(x.name)}</h3><p>入住：${dt(x.checkin) || '未填'}</p><p>退房：${dt(x.checkout) || '未填'}</p>`,
      `<p class="soft">${esc(x.address)}</p>${x.phone ? `<p>${ic('phone')} <a href="tel:${esc(x.phone.replace(/[^\d+#*-]/g,''))}">${esc(x.phone)}</a></p>` : ''}${note(x.note)}${pic(x.photo)}<div class="links">${map(x.address || x.name)}${link(x.link)}${editLink('stay', x.id)}</div>`, 'card tape')).join('')
      || empty('還沒有住宿。可以新增任意多間飯店或民宿。'))
    + (hasShops() ? noteList() : '');
  },
  plan() {
    const t = tripData(), all = items('plan');
    const days = new Set(all.map(p => p.date).filter(Boolean));
    if (t.start) for (let d = t.start, i = 0; d <= (t.end || t.start) && i < 90; d = addDay(d, 1), i++) days.add(d);
    const list = [...days].sort();
    if (!list.length) return head('每日行程','plan') + empty('先到右上角「設定 → 旅程設定」填出發和回程日期，就會出現日期時間軸。');
    if (!list.includes(day)) day = list.includes(ymd(new Date())) ? ymd(new Date()) : list[0];
    const stays = items('stay').filter(s => s.checkin && s.checkout && s.checkin.slice(0,10) <= day && day < s.checkout.slice(0,10));
    const today = all.filter(p => p.date === day).sort(by('time'));
    const did = 'd' + day.replaceAll('-','');
    const info = items('day').find(d => d.id === did) || {};
    const icon = MODES[today.find(x => ['飛機','高鐵','火車','船','自駕'].includes(x.mode))?.mode] || 'calendar';
    return `<div class="line">${list.map((d, i) => `<button data-a="day" data-id="${d}" aria-pressed="${d === day}" aria-label="第 ${i+1} 天"><i></i><b>${md(d)}</b><small>週${wd(d)}</small></button>`).join('')}</div>
      <div class="card blue tape row mid daycard"><span class="tile">${ic(icon)}</span><div class="grow">
        <p class="soft">Day ${list.indexOf(day) + 1}${info.area ? '・' + esc(info.area) : ''}</p><h3>${esc(info.title) || '替這天取個主題'}</h3>
        ${stays.map(s => `<p class="soft">${ic('hotel')} ${esc(s.name)}</p>`).join('') || '<p class="soft">尚無對應住宿</p>'}</div>
        <button class="icon plain" data-a="daytitle" data-id="${did}" aria-label="編輯主題">${ic('edit')}</button></div>
      <label class="search">${ic('search')}<input type="search" data-draft="search" placeholder="搜尋今日景點、交通…"><span>${today.length} 站</span></label>
      <div class="stops">${today.map((x, i) => `<div class="stop">
        ${i || x.route || x.line || x.on || x.off || x.ride ? `<div class="move"><i></i>${movePill(x)}<span>${moveText(x, i ? today[i-1].place + ' → ' + x.place : '')}${i ? ' ' + directions(today[i-1].address || today[i-1].place, x.address || x.place, x.mode) : ''}</span></div>` : ''}
        <div class="at"><time>${esc(x.time) || '未定'}</time><i></i>${fold(x.id, `<h3>${esc(x.place)}</h3>${x.duration ? `<p class="soft">${ic('clock')} ${esc(x.duration)}</p>` : ''}`,
          `${note(x.note)}${pic(x.photo)}<div class="links">${map(x.address || x.place)}${link(x.link)}${editLink('plan', x.id)}</div>`, 'card')}</div></div>`).join('') || `<div class="card empty"><p>這天還沒有行程，三步就能排好</p>${flow([['plus','按新增'],['pin','填地點和交通'],['calendar','排進時間軸']])}</div>`}</div>
      <div class="addbar"><button class="primary mini" data-a="add" data-k="plan">${ic('plus')} 新增行程</button></div>`;
  },
  money() {
    const t = tripData(), base = t.cur || 'TWD', rates = t.rates || {};
    const ex = items('expense').sort(by('date')).reverse();
    const sum = key => ex.reduce((m, x) => { const k = key(x); (m[k] ??= {})[x.cur] = (m[k][x.cur] || 0) + x.amount; return m; }, {});
    const line = o => Object.entries(o).map(([c, n]) => money(n, c)).join('＋');
    const curs = [...new Set(ex.map(x => x.cur))], foreign = curs.filter(c => c !== base);
    const canAll = foreign.every(c => rates[c] > 0);
    const conv = (n, c) => c === base ? n : n * rates[c];
    // 結算：有匯率就全部換算成結算幣別，否則各幣別分開算
    const settle = (list, cur, f) => {
      const bal = {};
      for (const x of list) { const v = f(x); bal[x.payer] = (bal[x.payer] || 0) + v;
        for (const p of x.split || []) bal[p] = (bal[p] || 0) - v / x.split.length; }
      const eps = ['TWD','JPY','KRW','VND','IDR'].includes(cur) ? .5 : .005;
      const pos = Object.entries(bal).filter(e => e[1] > eps).sort((a,b) => b[1]-a[1]), neg = Object.entries(bal).filter(e => e[1] < -eps).sort((a,b) => a[1]-b[1]), out = [];
      for (let i = 0, j = 0; i < neg.length && j < pos.length;) {
        const v = Math.min(-neg[i][1], pos[j][1]);
        out.push(`<p>${esc(who(neg[i][0]))} → ${esc(who(pos[j][0]))}　<b>${money(['TWD','JPY','KRW','VND','IDR'].includes(cur) ? Math.round(v) : v, cur)}</b></p>`);
        neg[i][1] += v; pos[j][1] -= v; if (neg[i][1] > -eps) i++; if (pos[j][1] < eps) j++;
      }
      return out.join('');
    };
    const due = canAll ? settle(ex, base, x => conv(x.amount, x.cur)) : curs.map(c => settle(ex.filter(x => x.cur === c), c, x => x.amount)).join('');
    const total = ex.reduce((m, x) => (m[x.cur] = (m[x.cur] || 0) + x.amount, m), {});
    const table = o => Object.entries(o).map(([k, v]) => `<p class="row"><span class="grow">${esc(k)}</span><span>${line(v)}</span></p>`).join('');
    let h = `<div class="card hero"><p class="soft">目前總花費</p><div class="total">${ex.length ? line(total) : money(0, base)}</div>
      ${ex.length && foreign.length && canAll ? `<p>約 ${money(ex.reduce((s,x) => s + conv(x.amount, x.cur), 0), base)}</p>` : ''}
      ${foreign.map(c => `<button class="mini" data-a="rate" data-id="${esc(c)}">${rates[c] ? `1 ${esc(c)} = ${rates[c]} ${esc(base)}` : `設定 ${esc(c)} 匯率`}</button> `).join('')}</div>`;
    if (ex.length) h += `<div class="card"><h3>分類小計</h3>${table(sum(x => x.cat || '其他'))}</div><div class="card"><h3>每人已付</h3>${table(sum(x => who(x.payer)))}</div>
      <div class="card"><h3>分帳結算</h3>${due || '<p class="soft">目前不用互相轉帳。</p>'}</div>`;
    return h + head('花費明細','expense') + (ex.map(x => `<div class="card"><div class="row"><div class="grow"><span class="badge">${md(x.date)}</span><span class="badge">${esc(x.cat)}</span>
      <h3>${esc(x.title)}</h3><p><b>${money(x.amount, x.cur)}</b></p><p class="soft">${esc(who(x.payer))} 付款・${(x.split || []).length} 人分攤</p></div>${editBtn('expense', x.id)}</div></div>`).join('') || empty('還沒有花費紀錄。'));
  },
  pack() {
    const all = items('pack').sort(by('created')), P = people();
    const list = packWho === '全部' ? all : all.filter(x => (x.owner || '') === packWho);
    const n = list.filter(x => x.done).length;
    return syncRow() + progress('準備進度', n, list.length)
      + `<form class="quick" data-quick><input data-draft="pack" placeholder="新增你們的準備事項…" maxlength="100" aria-label="準備事項"><button type="button" class="mini owner" data-a="newowner" aria-label="新事項歸屬：${esc(ownerName(packNew))}，點一下切換">${ic('people')} ${esc(ownerName(packNew))}</button><button class="primary add-mini" aria-label="新增準備事項">＋</button></form>`
      + `<div class="chips">${[['全部','全部'],['','共用'],...P.map(p => [p.id,p.name])].map(([v,l]) => `<button data-a="who" data-id="${esc(v)}" aria-pressed="${v === packWho}">${esc(l)}</button>`).join('')}</div>`
      + (list.length ? `<div class="card list">${list.map(x => `<div class="row mid ${x.done ? 'done' : ''}">
        <button class="check" data-a="toggle" data-k="pack" data-id="${esc(x.id)}" aria-pressed="${!!x.done}" aria-label="勾選 ${esc(x.name)}">${x.done ? '✓' : ''}</button>
        <button class="plain grow" data-a="edit" data-k="pack" data-id="${esc(x.id)}">${esc(x.name)}${x.qty ? `<small>${esc(x.qty)}</small>` : ''}</button>
        <button class="mini owner" data-a="owner" data-id="${esc(x.id)}" data-v="${esc(x.owner || '')}" aria-label="${esc(x.name)} 歸屬：${esc(ownerName(x.owner))}，點一下切換">${esc(ownerName(x.owner))}</button></div>`).join('')}</div>` : empty('清單是空的。'))
      + fold('packmore', '更多', `<button class="wide" data-a="preset">${ic('basket')} 加入常用清單（${tripData().type === '國外' ? '國外' : '國內'}）</button>`);
  },
  spot() {
    const all = items('spot').sort(by('date','created'));
    const list = all.filter(x => spotShow === '全部' || !!x.done === (spotShow === '已打卡'));
    const t = tripData();
    return syncRow() + progress('打卡進度', all.filter(x => x.done).length, all.length)
      + `<div class="card tape"><div class="row mid"><h3 class="grow">打卡清單</h3><button class="mini" data-a="show" aria-label="切換篩選，目前顯示${spotShow}">${spotShow}</button><button class="mini primary" data-a="add" data-k="spot">＋ 新增</button></div></div>`
      + (list.map(x => `<div class="card ${x.done ? 'done' : ''}"><div class="row">
      <button class="check" data-a="toggle" data-k="spot" data-id="${esc(x.id)}" aria-pressed="${!!x.done}" aria-label="打卡 ${esc(x.name)}">${x.done ? '✓' : ''}</button>
      ${fold(x.id, `${[x.date && md(x.date), x.area, x.cat].filter(Boolean).map(v => `<span class="badge">${esc(v)}</span>`).join('')}<h3>${esc(x.name)}</h3>`,
        `<p class="soft">${esc(x.address)}</p>${note(x.note)}${pic(x.photo)}<div class="links">${map(x.address || x.name)}${link(x.link)}${editLink('spot', x.id)}</div>`, 'grow')}</div></div>`).join('') || `<div class="card empty">${ic('camera')}<p>目前沒有地點</p></div>`);
  },
  info() { return hasShops() ? shopView() : noteList(); },
};

function render() {
  if (!T) return welcome();
  // 重畫時保留正在輸入的文字與焦點
  const drafts = {}, f = document.activeElement?.dataset?.draft, sx = $('#tabs').scrollLeft;
  document.querySelectorAll('#view [data-draft]').forEach(e => drafts[e.dataset.draft] = e.value);
  const t = tripData();
  $('#top').innerHTML = `<span class="logo">${ic('plane')}</span><div class="grow"><b>${esc(t.name) || '新的旅程'}</b>
    <small>${t.start ? `${t.start.replaceAll('-','.')} – ${(t.end || t.start).slice(5).replace('-','.')}` : '尚未設定日期'}</small></div>
    <button class="icon yellow" data-a="share" aria-label="邀請旅伴">${ic('share')}</button><button class="mini" data-a="menu">${ic('gear')} 設定</button>`;
  const hide = t.hide || [];   // 這趟用不到的頁籤
  if (hide.includes(tab)) tab = 'plan';
  $('#tabs').style.gridTemplateColumns = `repeat(${TABS.filter(x => !hide.includes(x[0])).length},1fr)`;
  $('#tabs').innerHTML = TABS.filter(x => !hide.includes(x[0])).map(([k, i, l]) => k === 'money' ? `<a href="${BILL_URL}" target="_blank" rel="noopener">${ic(i)} ${l}</a>` : `<button data-a="tab" data-id="${k}"${k === tab ? ' aria-current="page"' : ''}>${ic(k === 'info' && hasShops() ? 'basket' : i)} ${tabName(k, l)}</button>`).join('');
  $('#view').innerHTML = views[tab]();
  for (const e of document.querySelectorAll('#view [data-draft]')) {
    if (e.dataset.draft in drafts) e.value = drafts[e.dataset.draft];
    if (e.dataset.draft === f) e.focus({ preventScroll: true });
  }
  filterStops();
  const nav = $('#tabs'), cur = nav.querySelector('[aria-current]');
  nav.scrollLeft = sx;
  if (cur.offsetLeft < sx || cur.offsetLeft + cur.offsetWidth > sx + nav.clientWidth) nav.scrollLeft = cur.offsetLeft - 60;
}
function filterStops() {
  const q = $('[data-draft="search"]')?.value.trim().toLowerCase() || '';
  document.querySelectorAll('.stop').forEach(e => e.hidden = !e.textContent.toLowerCase().includes(q));
}
function welcome() {
  $('#top').innerHTML = `<span class="logo">${ic('plane')}</span><div class="grow"><b>旅遊手冊</b><small>國內、國外都能用</small></div>`;
  $('#view').innerHTML = `<button class="primary wide" data-a="new">＋ 建立新旅程</button><button class="wide" data-a="join">${ic('key')} 貼上邀請連結加入</button>
    <button class="wide" data-a="import">${ic('folder')} 匯入行程檔</button>
    <button class="wide" data-a="liuqiu">${ic('map')} 載入範本：小琉球三天兩夜</button>
    ${Object.entries(index.list).map(([id, n]) => `<button class="wide" data-a="open" data-id="${esc(id)}">${ic('book')} ${esc(n)}</button>`).join('')}`;
  $('#tabs').innerHTML = '';
}
function linkSheet() {
  const d = $('#sheet');
  d.onchange = d.oninput = null;
  d.innerHTML = `<div class="row mid"><h3 class="grow">旅伴連結</h3><button class="mini" data-x="close">關閉</button></div>
    ${flow([['share','分享連結'],['people','旅伴打開'],['refresh','自動同步']])}
    <p class="soft">拿到連結的人都能查看和修改，請只傳給同行的人。</p>
    <input readonly value="${esc(invite())}" aria-label="邀請連結">
    <button class="primary wide" data-x="share" style="margin-top:12px">${ic('share')} 分享邀請連結</button>
    <button class="wide" data-x="join">${ic('key')} 收到連結了？用連結加入</button>`;
  d.onclick = e => {
    const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return;
    if (x === 'share') return share();
    d.close();
    if (x === 'join') join();
  };
  d.showModal();
  d.querySelector('[data-x=close]').focus();
}
async function share() {
  try { if (navigator.share) await navigator.share({ title: tripData().name || '旅遊手冊', url: invite() });
    else { await navigator.clipboard.writeText(invite()); toast('已複製邀請連結'); } } catch {}
}
function menu() {
  const d = $('#sheet'), t = tripData();
  d.onchange = null;
  d.oninput = null;
  const others = Object.entries(index.list).filter(([id]) => id !== T.id);
  d.innerHTML = `<div class="row mid"><h3 class="grow">設定</h3><button class="mini" data-x="close">關閉</button></div>
    <button class="primary wide" data-x="settings">${ic('edit')} 編輯這趟旅程</button>
    <h3>${others.length ? '切換旅程' : '旅程'}</h3>${others.map(([id, n]) => `<button class="wide" data-x="open" data-id="${esc(id)}">${ic('book')} ${esc(n)}</button>`).join('')}
    <button class="wide" data-x="new">${ic('plus')} 新旅程</button>
    <details><summary>備份與其他</summary>
      <div class="two"><button class="wide" data-x="export">${ic('save')} 下載備份</button><button class="wide" data-x="import">${ic('folder')} 匯入備份</button></div>
      <button class="wide" data-x="liuqiu">${ic('map')} 載入小琉球範本</button>
      <button class="danger wide" data-x="remove" data-id="${esc(T.id)}">${ic('trash')} 刪除「${esc(t.name || '新的旅程')}」</button>
    </details>`;
  d.onclick = async e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    const x = b.dataset.x;
    d.close();
    if (x === 'remove') deleteSheet(b.dataset.id);
    if (x === 'settings') editTrip();
    if (x === 'liuqiu') loadLiuqiu();
    if (x === 'open') openTrip(b.dataset.id);
    if (x === 'new') newTrip();
    if (x === 'export') backup();
    if (x === 'import') restore();
  };
  d.showModal();
  d.scrollTop = 0;
  d.querySelector('[data-x=close]').focus();
}
async function newTrip() { tab = 'home'; await openTrip(uid(16), true); editTrip(); }
function join() {
  form('加入旅程', [['url','邀請連結','text','required']], {}, v => {
    const id = tripFrom(v.url);
    if (!id) { toast('這不是有效的邀請連結'); return false; }
    tab = 'home'; openTrip(id);
  });
}
const KINDS = ['store','trip','person','transport','stay','plan','expense','pack','spot','note','day'];
const rowsNow = () => KINDS.flatMap(k => items(k).map(({ id, ...d }) => ({ id, kind: k, data: d })));
// 新增、改名或載入範本後，如果和別的旅程同名就提醒
async function checkSameName() {
  const cur = T.id, name = String(tripData().name || '').trim();
  const same = Object.keys(index.list).filter(id => id !== cur && name && index.list[id].trim() === name);
  if (!same.length) return;
  const old = await load('trip:' + same[0]);
  const count = old ? new Set([...Object.keys(old.items), ...old.queue.map(o => o.id)]).size : 0;
  const how = await askSameName(name, same.length, `原本那份（約 ${count} 筆資料）的內容會換成現在這一份，現在沒有的項目會刪除，無法復原。`, '兩份都保留', '改名稱', true);
  if (how === 'cancel') return editTrip();
  if (how !== 'over') return;
  const rows = rowsNow();
  await overwrite(same[0], rows);
  await forget(cur);
}
function backup() {
  const data = rowsNow();
  const a = Object.assign(document.createElement('a'), { download: `旅遊備份-${ymd(new Date())}.json`,
    href: URL.createObjectURL(new Blob([JSON.stringify({ app: 'trip-handbook', data })], { type: 'application/json' })) });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function askSameName(name, count, note, keep = '另外新增一份', back = '取消', twice) {
  const d = $('#sheet');
  d.onchange = d.oninput = null;
  d.innerHTML = `<h3>已經有「${esc(name)}」</h3>
    <button class="primary wide" data-x="over">覆蓋原本的旅程</button>
    <p class="soft">${note}分享連結不變，旅伴看到的也會一起更新。${count > 1 ? `<br>同名旅程有 ${count} 份，只覆蓋其中一份。` : ''}</p>
    <button class="wide" data-x="new" style="margin-top:14px">${keep}</button>
    <div class="actions"><button data-x="cancel">${back}</button></div>`;
  return new Promise(done => {
    let how = 'cancel';
    let sure = !twice;
    d.onclick = e => {
      const b = e.target.closest('[data-x]'); if (!b) return;
      if (b.dataset.x === 'over' && !sure) { sure = true; b.textContent = '再按一次，確定覆蓋'; return; }
      how = b.dataset.x; d.close();
    };
    d.addEventListener('close', () => done(how), { once: true });
    d.showModal();
  });
}
async function overwrite(id, rows) {
  if (T?.id !== id) await openTrip(id);
  // 先把旅伴最新的修改抓下來，才知道哪些項目要刪除
  for (let i = 0; i < 50 && syncing; i++) await new Promise(r => setTimeout(r, 100));
  await sync();
  const have = new Map([...Object.entries(T.items).map(([k, i]) => [k, i.kind]), ...T.queue.map(o => [o.id, o.kind])]);
  const now = {};
  for (const kind of KINDS) for (const x of items(kind)) now[x.id] = x;
  const ids = new Set(rows.map(r => r.id));
  const names = new Set(items('person').map(p => p.name));
  for (const r of rows) {
    if (r.kind === 'person' && !now[r.id] && names.has(r.data.name)) continue;
    const patch = { ...r.data };
    for (const k of r.kind === 'trip' ? Object.keys(patch) : ['owner', 'done']) if (!patch[k] && now[r.id]?.[k]) delete patch[k];
    T.queue.push({ id: r.id, kind: r.kind, patch, deleted: false });
  }
  for (const [k, kind] of have)
    if (!ids.has(k) && kind !== 'person' && now[k]) T.queue.push({ id: k, kind, patch: {}, deleted: true });
  index.list[T.id] = tripData().name || index.list[T.id];
  await persist(); await save('index', index); render(); schedule(0); toast('已覆蓋');
}
function restore() {
  const i = Object.assign(document.createElement('input'), { type: 'file', accept: '.json,application/json' });
  i.onchange = async () => {
    try {
      const j = JSON.parse(await i.files[0].text());
      const rows = j.data.filter(r => KINDS.includes(r.kind) && /^[A-Za-z0-9_-]{1,40}$/.test(r.id) && r.data && typeof r.data === 'object');
      if (j.app !== 'trip-handbook' || !rows.length) throw 0;
      const name = String(rows.find(r => r.id === 'trip')?.data.name || '').trim();
      const same = Object.keys(index.list).filter(id => name && index.list[id].trim() === name);
      // 有同名旅程時先詢問；目前打開的那份優先
      const target = same.includes(T?.id) ? T.id : same[0];
      const how = target ? await askSameName(name, same.length, '內容換成匯入的檔案，檔案裡沒有的項目會刪除；打勾和指定的人會保留。') : 'new';
      if (how === 'cancel') return;
      if (how === 'over') return await overwrite(target, rows);
      await openTrip(uid(16), true);
      for (const r of rows) T.queue.push({ id: r.id, kind: r.kind, patch: r.data });
      index.list[T.id] = tripData().name || '匯入的旅程';
      await persist(); await save('index', index); render(); schedule(0);
    } catch { toast('這個檔案不是旅遊手冊備份'); }
  };
  i.click();
}

// ───────── 內建範本：小琉球三天兩夜（斗六出發、機車環島） ─────────
async function loadLiuqiu() {
  tab = 'plan';
  await openTrip(uid(16), true);
  const D = ['2027-01-12', '2027-01-13', '2027-01-14'];
  let n = 0;
  const add = (kind, patch, id = uid()) => T.queue.push({ kind, id, patch: { created: Date.now() + n++, ...patch } });
  add('trip', { name: '小琉球三天兩夜（日期暫定）', type: '國內', place: '屏東小琉球', start: D[0], end: D[2], cur: 'TWD' }, 'trip');
  [['出發！斗六到小琉球', '下午北側看海'], ['機車環島一圈', '全島'], ['慢遊後返家', '回斗六']]
    .forEach(([title, area], i) => add('day', { title, area }, 'd' + D[i].replaceAll('-', '')));
  const ride = (dir, mode, no, from, to, i, a, b, note) =>
    add('transport', { dir, mode, no, from, to, depart: `${D[i]}T${a}`, arrive: `${D[i]}T${b}`, note });
  const est = '時間為估計值，請查實際班次';
  ride('去程', '火車', '台鐵', '斗六火車站', '新左營', 0, '08:00', '10:00', est + '。自強號單程約 405 元');
  ride('去程', '公車', '台灣好行 9127D', '高鐵左營站', '東琉線碼頭站', 0, '10:30', '11:30', est + '。單程約 122 元');
  ride('去程', '船', '東琉線交通船', '東港', '小琉球', 0, '12:36', '13:00', '淡季平日班次，訂票時再確認。來回約 450 元');
  ride('回程', '船', '東琉線交通船', '小琉球', '東港', 2, '15:00', '15:30', '訂票時再確認班次');
  ride('回程', '公車', '台灣好行 9127D', '東琉線碼頭站', '高鐵左營站', 2, '16:00', '17:00', est);
  ride('回程', '火車', '台鐵', '新左營', '斗六火車站', 2, '17:00', '19:00', est);
  add('stay', { name: '小琉球住宿（尚未訂房）', checkin: D[0] + 'T15:00', checkout: D[2] + 'T11:00', note: '入住與退房時間為暫定，訂房後請修改。' });
  const go = (i, time, place, mode, extra = {}) => add('plan', { date: D[i], time, place, mode, address: '小琉球 ' + place, ...extra });
  go(0, '08:00', '斗六火車站集合', '步行', { address: '斗六火車站' });
  go(0, '10:00', '新左營站', '火車', { address: '新左營車站', on: '斗六', off: '新左營', ride: '約 2 小時' });
  go(0, '11:30', '東琉線碼頭', '公車', { address: '東琉線碼頭 東港', line: '9127D', on: '高鐵左營站', off: '東琉線碼頭站', ride: '約 1 小時' });
  go(0, '13:00', '上島：白沙尾港', '船', { address: '小琉球 白沙尾觀光港', ride: '約 25 分', route: '12:36 船班' });
  go(0, '13:15', '租機車、寄行李、午餐', '步行', { address: '小琉球 白沙尾觀光港', note: '帶駕照和身分證件' });
  go(0, '14:30', '花瓶岩', '機車');
  go(0, '15:30', '靈山寺', '機車');
  go(0, '16:15', '杉福漁港看海', '機車', { address: '小琉球 杉福漁港' });
  go(0, '17:30', '老街晚餐', '機車', { address: '小琉球 白沙尾老街' });
  go(0, '20:00', '夜間生態導覽（可選）', '步行', { address: '', note: '向民宿預約；冬季潮間帶保育區休養中。' });
  go(1, '09:00', '美人洞', '機車', { note: '三景點聯票 120 元，限當天使用' });
  go(1, '10:15', '山豬溝', '機車');
  go(1, '11:15', '蛤板灣', '機車');
  go(1, '12:00', '午餐', '機車', { address: '' });
  go(1, '13:30', '烏鬼洞', '機車', { note: '冬季開放到 17:00' });
  go(1, '14:30', '落日亭', '機車');
  go(1, '15:00', '厚石裙礁', '機車');
  go(1, '15:40', '白燈塔', '機車');
  go(1, '16:10', '龍蝦洞', '機車', { note: '只在開放的觀景範圍活動' });
  go(1, '17:00', '回市區晚餐', '機車', { address: '小琉球 白沙尾老街' });
  go(2, '09:00', '琉行之道', '機車');
  go(2, '10:30', '中澳沙灘', '機車');
  go(2, '12:00', '午餐、伴手禮、還車', '機車', { address: '小琉球 白沙尾老街' });
  go(2, '15:00', '搭船回東港', '步行', { address: '小琉球 白沙尾觀光港' });
  go(2, '16:00', '高鐵左營站', '公車', { address: '高鐵左營站', line: '9127D', on: '東琉線碼頭站', off: '高鐵左營站', ride: '約 1 小時' });
  go(2, '19:00', '到家：斗六火車站', '火車', { address: '斗六火車站', on: '新左營', off: '斗六', ride: '約 2 小時' });
  for (const name of ['花瓶岩', '美人洞', '蛤板灣', '烏鬼洞', '落日亭', '厚石裙礁', '白燈塔', '中澳沙灘'])
    add('spot', { name, cat: '景點', area: '小琉球', address: '小琉球 ' + name });
  for (const name of ['身分證件', '機車駕照', '現金', '手機充電器與行動電源', '防風外套', '個人常備藥（含暈船藥）'])
    add('pack', { name, owner: '' });
  add('note', { title: '出發前注意', body: '潮間帶保育區每年 12/1–3/31 休養。\n美人洞、山豬溝、烏鬼洞聯票 120 元，冬季 07:30–17:00。\n遇到海龜不摸不追，保持 5 公尺以上。\n班次與票價請出發前再確認。' });
  add('note', { title: '每人交通＋門票估算', body: '台鐵來回約 810、9127D 來回約 244、船票來回約 450、聯票 120，合計約 1,624 元。住宿、餐飲、租車另計。' });
  index.list[T.id] = '小琉球三天兩夜';
  await persist(); await save('index', index); render(); schedule(0);
  checkSameName();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const { a, k, id } = b.dataset;
  if (a === 'tab') { tab = id; render(); scrollTo(0, 0); }
  if (a === 'day') { day = id; render(); }
  if (a === 'who') { packWho = id; packNew = id === '全部' ? '' : id; render(); }
  if (a === 'newowner') { packNew = nextOwner(packNew); render(); }
  if (a === 'owner') put('pack', id, { owner: nextOwner(b.dataset.v) });
  if (a === 'add') edit(k);
  if (a === 'share') linkSheet();
  if (a === 'show') { const o = ['全部','已打卡','未打卡']; spotShow = o[(o.indexOf(spotShow) + 1) % o.length]; render(); }
  if (a === 'brand') { shopBrand = id; render(); }
  if (a === 'sync') { schedule(0); toast('正在更新'); }
  if (a === 'daytitle') form('當日主題', fieldsFor('day'), items('day').find(d => d.id === id) || {}, v => put('day', id, v));
  if (a === 'del') { put(k, id, {}, true); toast('已刪除', () => put(k, id, {}, false)); }
  if (a === 'edit') edit(k, id);
  if (a === 'toggle') put(k, id, { done: b.getAttribute('aria-pressed') !== 'true' });
  if (a === 'trip') editTrip();
  if (a === 'menu') menu();
  if (a === 'new') newTrip();
  if (a === 'liuqiu') loadLiuqiu();
  if (a === 'import') restore();
  if (a === 'join') join();
  if (a === 'open') openTrip(id);
  if (a === 'preset') {
    const have = new Set(items('pack').map(x => x.name));
    const add = [...PACK_BASE, ...(tripData().type === '國外' ? PACK_ABROAD : [])].filter(n => !have.has(n));
    add.forEach((name, i) => T.queue.push({ id: uid(), kind: 'pack', patch: { name, owner: '', created: Date.now() + i } }));
    persist(); render(); schedule(400); toast(add.length ? `已加入 ${add.length} 項` : '常用項目都已在清單中');
  }
  if (a === 'rate') {
    const base = tripData().cur || 'TWD';
    form(`匯率：1 ${id} 等於多少 ${base}`, [['r', '請填你實際換匯或刷卡的匯率', 'number']], { r: tripData().rates?.[id] }, v => {
      put('trip', 'trip', { rates: { [id]: Number(v.r) > 0 ? Number(v.r) : null } });
    });
  }
});
document.addEventListener('input', e => { if (e.target.dataset.draft === 'search') filterStops(); });
document.addEventListener('toggle', e => { const id = e.target.dataset?.o; if (id) e.target.open ? opened.add(id) : opened.delete(id); }, true);
function quickAdd(f) {
  const val = k => f.querySelector(`[data-draft="${k}"]`)?.value.trim() || '';
  const first = f.querySelector('[data-draft]'), kind = first.dataset.draft, name = first.value.trim();
  if (!name) return first.focus();
  const patch = kind === 'pack' ? { name, owner: packNew }
    : { name, date: val('spotdate'), area: val('spotarea'), note: val('spotnote') };
  f.querySelectorAll('input:not([type=date]), textarea').forEach(e => e.value = '');
  put(kind, uid(), { ...patch, created: Date.now() });
}
document.addEventListener('submit', e => { if (e.target.matches('[data-quick]')) { e.preventDefault(); quickAdd(e.target); } });
addEventListener('online', () => schedule(0));
// 離開超過 30 分鐘或跨日後回來，視為重新打開：回到每日行程的當日（短暫切去看地圖則留在原畫面）
let leftAt = 0, leftDay = '';
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { leftAt = Date.now(); leftDay = ymd(new Date()); return; }
  if (leftAt && T && !$('#sheet').open && (Date.now() - leftAt > 30 * 60000 || leftDay !== ymd(new Date()))) { tab = 'plan'; day = null; render(); }
  schedule(0);
});
async function fromHash() {
  const id = location.hash.startsWith('#t=') && tripFrom(location.hash);
  if (!id) return false;
  history.replaceState(null, '', '/');
  await openTrip(id);
  return true;
}
addEventListener('hashchange', fromHash);
(async () => {
  index = await load('index') || index;
  const joined = await fromHash();
  if (!joined) index.current ? await openTrip(index.current) : welcome();
  navigator.storage?.persist?.();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
})();
