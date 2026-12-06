'use strict';

(() => {
  try {
    const t = JSON.parse(localStorage.themeCfg || 'null');
    if (t) {
      const r = document.documentElement.style;
      r.setProperty('--bg', t.bg);
      r.setProperty('--fg', t.fg);
      r.setProperty('--bd', t.bd);
      r.setProperty('--cs', t.cs || 'dark');
    }
  } catch {}
})();

const EXT = (typeof HARD !== 'undefined' && HARD) ? HARD : {};
const APP_HARD = {
  d1Url: EXT.d1Url || '',
  gasUrl: EXT.gasUrl || '',
  store: EXT.store || { name: 'TB. AIZA CIRUJI', sub: '', phone: '', bank: '', footer: 'Terima kasih' },
  defUsers: [['admin', 'admin', 'admin']],
  defRoles: [['admin', '07:00', '21:00', '-', '-', '-', '-']],
  defTemas: EXT.defTemas || [['singularity', '#09090b', '#fafafa', '#d4af37', 'dark', 'ya']],
  shs: [...new Set(['penjualan', 'produk_jual', 'produk', 'users', 'roles', 'skema', ...(EXT.shs || [])])],
  cols: {
    penjualan: ['idpenjualan', 'user', 'date', 'bayar', 'metode', 'catatan', 'diskon', 'idkontak', 'koordinat', 'foto', 'status'],
    produk_jual: ['idprodukjual', 'idpenjualan', 'idproduk', 'namaproduk', 'hargabeli', 'hargajual', 'qty', 'diskon', 'catatan'],
    produk: ['idproduk', 'subkategori', 'kategori', 'namaproduk', 'hargabeli', 'hargajual', 'stok', 'foto'],
    users: ['user', 'password', 'role'],
    roles: ['role', 'jammasuk', 'jampulang', 'koordinat', 'alamat', 'validasi', 'hide'],
    skema: ['sheet', 'cols', 'vis', 'form', 'datalist', 'type'],
    ...(EXT.cols || {})
  },
  vis: {
    penjualan: ['date', 'idkontak', 'metode', 'status', 'user'],
    produk_jual: ['namaproduk', 'qty', 'hargajual'],
    produk: ['namaproduk', 'stok', 'hargajual'],
    users: ['user', 'role'],
    roles: ['role', 'jammasuk', 'jampulang', 'koordinat', 'alamat', 'validasi', 'hide'],
    skema: ['sheet', 'cols', 'vis', 'datalist', 'type'],
    ...(EXT.vis || {})
  },
  dl: {
    penjualan: ['idkontak', 'bayar', 'metode'],
    produk_jual: ['idproduk', 'namaproduk'],
    produk: ['kategori', 'subkategori'],
    ...(EXT.dl || {})
  },
  tp: {
    penjualan: { date: 'date', bayar: 'number', diskon: 'number', catatan: 'textarea' },
    produk_jual: { hargabeli: 'number', hargajual: 'number', qty: 'number', diskon: 'number', catatan: 'textarea' },
    produk: { hargabeli: 'number', hargajual: 'number', stok: 'number' },
    users: { password: 'password' },
    roles: { hide: 'textarea', validasi: 'textarea', jammasuk: 'time', jampulang: 'time', alamat: 'textarea' },
    ...(EXT.tp || {})
  },
  demoData: EXT.demoData || {}
};

const SafePrinter = typeof PrinterBLE !== 'undefined' ? PrinterBLE : { init: async () => {}, tambah: async () => { throw new Error('ble off'); }, pilih: async () => null, hapus: () => false, cetak: async () => {}, cetakTeksOtomatis: async () => {}, abortWatchers: () => {}, getState: () => ({ status: '', aktifId: '', isPrinting: false, printers: [] }) };
const SafePrintHelper = typeof PrintHelper !== 'undefined' ? PrintHelper : { exportTapePng: () => {}, formatNota: () => '', buildInvoice: () => null };
const SafeCam = typeof CamScanner !== 'undefined' ? CamScanner : { start: ({ onFallback }) => onFallback?.('scanner off'), stop: () => {}, compressImageFile: (_, cb) => cb(''), readAsDataUrl: (_, cb) => cb(''), readAsText: (_, cb) => cb('') };
const SafeSync = typeof SyncEngine !== 'undefined' ? SyncEngine : { init: () => {}, initDB: cb => cb?.(), idbRead: async (_, k) => (k !== undefined ? null : []), idbWrite: async () => false, save: () => {}, persist: () => {}, req: async () => ({ ok: false }), callUrl: async () => null, syn: async () => false, makeMutId: () => String(Date.now()), dedupeRows: r => r || [], remapRows: r => r || [], hasDb: () => false, isGasMode: () => false, resetD1Backoff: () => {} };
const SafeCalc = typeof CalcEngine !== 'undefined' ? CalcEngine : { lineCalc: () => ({ q: 0, p: 0, b: 0, s: 0, dLine: 0, dU: 0, raw: 0, net: 0, cogs: 0, pot: 0, profit: 0 }), calcItems: () => ({ raw: 0, disc: 0, cogs: 0, pot: 0, items: [] }), trxNet: () => 0, paidOf: () => 0, calcContactDebt: () => 0, buildSoldMap: () => new Map(), syncMasterProduk: () => {}, calcDashMetrics: () => ({ saldoTotal: 0, saldoFilter: 0, profFil: 0, mFil: 0, kFil: 0, jFil: 0, bFil: 0, pFil: 0, stokMasuk: 0, stokKeluar: 0, sStok: 0, rCount: 0, eMod: 0, eJual: 0 }) };

const tpStr = o => Object.entries(o || {}).map(([k, v]) => `${k}:${v}`).join(',');
const parseTp = v => Object.fromEntries(String(v || '').split(',').map(x => x.split(':').map(y => y.trim().toLowerCase())).filter(([k, t]) => k && t));
const W = window, L = localStorage;
const dom = Object.fromEntries(['h', 'q', 'msg', 'tools', 'scanBox:scan-box', 'scanVid:scan-vid', 'fCam:f-cam', 'fImg:f-img', 'fDoc:f-doc', 'fImp:f-imp', 'fJson:f-json', 'sh:sh-sel', 'st:st-sel', 'act:act-sel', 'fb:box-form', 'db:box-dash', 'ls:list', 'ft', 'tape', 'bn:box-nota'].map(s => { const [k, v] = s.split(':'); return [k, document.getElementById(v || k)]; }));
let filterTimer = null, filterRaf = 0, fitRaf = 0, _dl = null, _acKey = '', _prodIdxCache = null, _kontakIdxCache = null, _submitting = false;
const K = { u: L.u || '', cur: 'produk', v: 'list', idx: null, page: 1, sort: 0, dir: 1, grid: true, conf: null, prefill: null, parent: null, row: null, receiptRaw: '', receiptFont: 0, isInv: false, slice: '', df: { u: '', from: '', to: '', kat: '' }, laci: {}, shs: [...APP_HARD.shs], cols: structuredClone(APP_HARD.cols), vis: structuredClone(APP_HARD.vis), fvis: {}, dl: structuredClone(APP_HARD.dl), tp: structuredClone(APP_HARD.tp), db: Object.fromEntries(APP_HARD.shs.map(s => [s, s === 'skema' ? APP_HARD.shs.map(x => [x, (APP_HARD.cols[x] || []).join(','), (APP_HARD.vis[x] || []).join(','), (APP_HARD.cols[x] || []).join(','), (APP_HARD.dl[x] || []).join(','), tpStr(APP_HARD.tp[x])]) : []])), hist: [] };
const invalidateIndexes = sh => { if (!sh || sh === 'produk') _prodIdxCache = null; if (!sh || sh === 'kontak') _kontakIdxCache = null; };
const S2 = s => String(s ?? '').trim().toLowerCase(), Z = v => parseFloat(String(v ?? '').replace(/[^\d.-]/g, '')) || 0, N = v => Math.max(0, Z(v));
const normHp = v => { const d = String(v || '').replace(/[^\d+]/g, ''); return !d ? '' : d.startsWith('+62') ? '62' + d.slice(3) : d.startsWith('08') ? '62' + d.slice(1) : d.startsWith('8') ? '62' + d : d; };
const isSafeUrl = u => /^(https?:\/\/|blob:|data:(image|application|text)\/[a-zA-Z0-9.\-_+]+;base64,)/i.test(String(u || '').trim());
const cols = (s = K.cur) => K.cols[s] || [], cI = (s, k) => cols(s).indexOf(k), cV = (r, s, k) => { const i = cI(s, k); return r && i > -1 && r[i] !== undefined ? String(r[i]) : ''; };
const vis = (s = K.cur) => (K.vis[s] || cols(s)).filter(c => cols(s).includes(c)), fvis = (s = K.cur) => (K.fvis?.[s]?.length ? K.fvis[s] : cols(s)).filter(c => cols(s).includes(c));
const REL = { penjualan: ['produk_jual', 'idpenjualan'], pembelian: ['produk_beli', 'idpembelian'], produk_jual: ['penjualan', 'idpenjualan'], produk_beli: ['pembelian', 'idpembelian'], cicil: ['penjualan', 'idpenjualan'] };
const isTrx = (s = K.cur) => s === 'penjualan' || s === 'pembelian', parentRel = (s = K.cur) => !isTrx(s) && REL[s] ? REL[s] : [null, null], childOf = s => isTrx(s) ? REL[s][0] : null, fkCol = s => REL[s]?.[1] || null;
const trxIdOf = (t, r) => cV(r, t, `id${t}`) || r?.[0] || '', isOpenStatus = st => ['draft', 'pending', ''].includes(S2(st)), hasRowIdx = () => typeof K.idx === 'number' && K.idx >= 0 && Boolean(K.db[K.cur]?.[K.idx]);
const STOCK_SHEETS = ['produk_jual', 'produk_beli', 'ecer'], NO_ADD = ['penjualan', 'pembelian', 'produk_jual', 'produk_beli', 'cicil', 'ecer'], ADMIN_SHEETS = ['users', 'roles', 'skema'], EXEMPT = ['back', 'menu', 'q', 'dir', 'grid', 'closemsg', 'more', 'add', 'df-today', 'df-clear', 'login', 'reg', 'v-dash', 'v-kas', 'v-shop', 'v-jual', 'logout', 'scan', 'stop-scan', 'refresh', 'ble', 'ble-add', 'printer-test', 'print-browser', 'jpg', 'show-nota', 'show-inv', 'print-label', 'pub-login', 'pub-catalog', 'add-cart-item', 'cart-save-trx', 'cart-del-trx', 'save-row', 'del-row', 'set-tok', 'save-tok', 'cancel-tok'];
const GEO_RE = /koordinat/i, DATE_RE = /date|tanggal/i, FOTO_RE = /foto|file/i;
const genId = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => (b % 36).toString(36)).join(''); };
const makeMutId = () => SafeSync.makeMutId();
const fmtNum = n => Z(n).toLocaleString('id-ID'), nowLoc = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString(), today = () => nowLoc().slice(0, 10), nowTime = () => nowLoc().slice(11, 16), msg = t => { if (dom.msg) { dom.msg.hidden = !t; dom.msg.textContent = t || ''; } };
const actorUser = () => K.u || 'publik', queryWords = () => S2(dom.q?.value).split(/\s+/).filter(Boolean), hasWords = (text, words) => !words.length || words.every(w => text.toLowerCase().includes(w));
const ensureSheet = sh => { if (sh && !K.shs.includes(sh)) K.shs.push(sh); K.db[sh] = Array.isArray(K.db[sh]) ? K.db[sh].filter(Array.isArray) : []; return K.db[sh]; };
const buildRow = (sh, overrides = {}, baseRow = []) => cols(sh).map((col, ci) => overrides[col] !== undefined ? String(overrides[col]) : (baseRow[ci] ?? ''));
const scheduleFilter = (delayMs, afterRender) => { clearTimeout(filterTimer); cancelAnimationFrame(filterRaf); filterTimer = setTimeout(() => { filterRaf = requestAnimationFrame(() => { render(); afterRender?.(); }); }, delayMs); };
const HEADER_ICONS = { menu: '≡', refresh: '↻', scan: '⌖', add: '+', 'pub-login': '→' };
const syncHeaderButtons = () => dom.h?.querySelectorAll('button').forEach(btn => { const ic = HEADER_ICONS[btn.dataset.a] || Array.from((btn.textContent || '').trim())[0] || '•'; if (btn.textContent !== ic) btn.textContent = ic; });

const safeColor = (v, fb) => /^(#[0-9a-f]{3,8}|rgb\([0-9,\s.%+-]+\)|hsl\([0-9,\s.%+-]+\)|[a-z]{3,20})$/i.test(String(v || '').trim()) ? String(v).trim() : fb;
const themeRows = () => (K.db.tema?.length ? K.db.tema : APP_HARD.defTemas);
const getActiveTema = () => {
  const rows = themeRows(), saved = S2(L.theme || '');
  const row = rows.find(r => S2(cV(r, 'tema', 'idtema') || r[0]) === saved) || rows.find(r => S2(cV(r, 'tema', 'aktif')) === 'ya') || rows[0] || APP_HARD.defTemas[0];
  const id = S2(cV(row, 'tema', 'idtema') || row[0] || 'singularity');
  const cs = S2(cV(row, 'tema', 'scheme')) === 'light' ? 'light' : 'dark';
  return { id, bg: safeColor(cV(row, 'tema', 'bg'), cs === 'light' ? '#ffffff' : '#09090b'), fg: safeColor(cV(row, 'tema', 'fg'), cs === 'light' ? '#111827' : '#fafafa'), bd: safeColor(cV(row, 'tema', 'bd'), cs === 'light' ? '#d1d5db' : '#d4af37'), cs };
};
const applyTheme = (id = L.theme) => {
  if (id) L.theme = S2(id);
  const t = getActiveTema(), st = document.documentElement.style;
  st.setProperty('--bg', t.bg); st.setProperty('--fg', t.fg); st.setProperty('--bd', t.bd); st.setProperty('--cs', t.cs);
  document.documentElement.dataset.theme = t.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bg);
  try { L.themeCfg = JSON.stringify(t); } catch {}
};
const setActiveTemaRow = keepId => {
  const rows = ensureSheet('tema'), ai = cI('tema', 'aktif');
  if (ai > -1) rows.forEach(r => { const next = S2(r[0]) === S2(keepId) ? 'ya' : ''; if (r[ai] !== next) { r[ai] = next; save(r, 'tema', 1); } });
};

const qForm = sel => { const all = [...dom.fb.querySelectorAll('[data-col],[data-pub]')]; return sel instanceof RegExp ? all.find(i => sel.test(i.dataset.col || i.dataset.pub || '')) : sel ? all.find(i => (i.dataset.col || i.dataset.pub) === sel) : all; };
const triggerLink = (u, name = '', rev = false) => { if (!isSafeUrl(u)) return; if (!name) return W.open(u, '_blank', 'noopener,noreferrer'); const a = Object.assign(document.createElement('a'), { href: u, download: name, rel: 'noopener noreferrer' }); document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); if (rev) URL.revokeObjectURL(u); }, 400); };
const dl = (txt, name, mime = 'text/plain;charset=utf-8') => triggerLink(URL.createObjectURL(new Blob([txt], { type: mime })), name, true);
const fillGps = (inp, hi = false, fallback = '') => { if (inp && navigator.geolocation) navigator.geolocation.getCurrentPosition(p => { if (!hi || !inp.value) inp.value = `${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`; }, () => fallback ? (inp.value = fallback) : msg('gps gagal'), { enableHighAccuracy: !hi, timeout: hi ? 4000 : 5000 }); };

const lineCalc = (r, sh) => SafeCalc.lineCalc(r, sh, cV);
const upsertPublicKontak = (nama, alamat, hp) => {
  const rows = ensureSheet('kontak'), cleanPhone = normHp(hp);
  const existingIdx = rows.findIndex(r => (cleanPhone && normHp(cV(r, 'kontak', 'hp')) === cleanPhone) || (S2(nama) && S2(cV(r, 'kontak', 'nama')) === S2(nama)));
  const oldRow = existingIdx >= 0 ? rows[existingIdx] : [], kontakId = existingIdx >= 0 ? (cV(oldRow, 'kontak', 'idkontak') || oldRow[0] || genId()) : genId();
  const nextRow = buildRow('kontak', { idkontak: kontakId, user: cV(oldRow, 'kontak', 'user') || 'publik', kategori: cV(oldRow, 'kontak', 'kategori') || 'pelanggan', nama: nama || cV(oldRow, 'kontak', 'nama'), alamat: alamat || cV(oldRow, 'kontak', 'alamat'), hp: cleanPhone || cV(oldRow, 'kontak', 'hp') }, oldRow);
  rows[existingIdx >= 0 ? existingIdx : rows.length] = nextRow; K.db.kontak = dedupeRows(rows); invalidateIndexes('kontak'); save(nextRow, 'kontak', existingIdx >= 0 ? 1 : 2); return kontakId;
};
const applyFooterLimit = () => {
  dom.ft.querySelector('select[data-a="ft-more"]')?.remove();
  const buttons = [...dom.ft.querySelectorAll('button')]; buttons.forEach(b => { b.hidden = false; });
  if (!K.u || K.v === 'menu' || buttons.length <= 5) return;
  const overflow = buttons.slice(4), sel = el('select', { dataset: { a: 'ft-more' } }, [el('option', { value: '', text: 'lainnya', disabled: true, selected: true }), ...overflow.map((b, i) => { b.hidden = true; return el('option', { value: String(i), text: b.textContent }); })]);
  sel._targets = overflow; dom.ft.appendChild(sel);
};
const fitButtons = () => {
  applyFooterLimit();
  document.querySelectorAll('button').forEach(b => {
    if (b.hidden || !b.clientWidth) return;
    b.style.fontSize = b.style.whiteSpace = '';
    const r = Math.min(1, (b.clientWidth - 8) / Math.max(1, b.scrollWidth - 8));
    if (r < 1) b.style.fontSize = Math.max(9, Math.floor(14 * r)) + 'px';
    if (b.scrollWidth > b.clientWidth) { b.style.whiteSpace = 'normal'; b.style.overflowWrap = 'anywhere'; if (b.scrollHeight > b.clientHeight) b.style.fontSize = '9px'; }
  });
};
const el = (tag, attrs = {}, children = []) => {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v === undefined || v === null || v === false) return;
    if (k === 'text') node.textContent = String(v);
    else if (k === 'dataset' && v && typeof v === 'object') Object.entries(v).forEach(([dk, dv]) => { node.dataset[dk] = String(dv); });
    else if (k in node && k !== 'type') node[k] = v;
    else node.setAttribute(k, String(v));
  });
  (Array.isArray(children) ? children : [children]).forEach(ch => { if (ch !== undefined && ch !== null && ch !== false) node.append(ch instanceof Node ? ch : document.createTextNode(String(ch))); });
  return node;
};
const setSelectOpts = (sel, opts) => sel.replaceChildren(...opts.map(([val, lbl, dis, selOpt]) => el('option', { value: val, text: lbl, disabled: Boolean(dis), selected: Boolean(selOpt) })));

const clearAcDom = () => { if (_dl) _dl.textContent = ''; _acKey = ''; dom.fb?.querySelectorAll('input[list="_ac"]').forEach(i => i.removeAttribute('list')); };
const idxOfRow = (sh, row) => row ? (K.db[sh] || []).findIndex(r => S2(r[0]) === S2(row[0])) : -1;
const isDirty = () => qForm().some(i => i.value !== i.defaultValue);
const safeRender = () => { const ae = document.activeElement; if (K.idx === null && K.v !== 'edit' && K.v !== 'nota' && K.v !== 'laci' && !dom.fb.contains(ae) && !dom.db.contains(ae) && !isDirty()) render(); };
const applyData = () => {
  Object.keys(K.db).forEach(k => { if (!Array.isArray(K.db[k])) K.db[k] = []; else K.db[k] = K.db[k].filter(Array.isArray); });
  invalidateIndexes(); clearAcDom(); applySchemaTable(); applyTheme(); syncPrinterRows();
  if (!hasRowIdx()) return safeRender();
  const old = String(K.row), i = idxOfRow(K.cur, K.row);
  if (i < 0) { go('list'); return msg('hilang'); }
  K.idx = i; K.row = K.db[K.cur][i];
  if (String(K.row) !== old && !K.prefill && !isDirty() && !dom.fb.contains(document.activeElement)) render();
};

const getToken = () => { try { return String(L.syncTok || '').trim(); } catch { return ''; } };
const openTokenBox = (hint = '') => {
  if (!dom.fb) return;
  dom.fb.hidden = false;
  dom.fb.replaceChildren(
    el('span', { className: 'pw' }, [
      el('input', { type: 'password', placeholder: 'sync token', value: getToken(), dataset: { tokInp: '1' } }),
      el('button', { dataset: { a: 'eye' }, text: '*' })
    ]),
    el('button', { dataset: { a: 'save-tok' }, text: 'ok' }),
    el('button', { dataset: { a: 'cancel-tok' }, text: '✕' })
  );
  if (hint) msg(hint);
  dom.fb.querySelector('[data-tok-inp]')?.focus();
  fitButtons();
};

const initDB = cb => SafeSync.initDB(cb);
const idbRead = (st, k) => SafeSync.idbRead(st, k);
const idbWrite = (st, fn, done) => SafeSync.idbWrite(st, fn, done);
const save = (row, tn = K.cur, y = 2) => SafeSync.save(row, tn, y);
const persist = vs => SafeSync.persist(vs);
const callUrl = (url, p, isJson = true) => SafeSync.callUrl(url, p, isJson);
const req = (p = {}) => SafeSync.req(p);
const dedupeRows = rows => SafeSync.dedupeRows(rows);
const remapRows = (rows, src, dst) => SafeSync.remapRows(rows, src, dst);
const syn = (force = false, bg = false) => SafeSync.syn(force, bg);

SafeSync.init({
  L, K, appHard: APP_HARD, actorUser, getToken, msg,
  getMsgText: () => dom.msg?.textContent || '',
  openTokenBox, applyData, syncHeaderButtons, invalidateIndexes, clearAcDom, normStr: S2
});

function applySchemaTable() {
  ensureSheet('skema');
  const seen = new Set(K.db.skema.map(r => S2(r[0])));
  APP_HARD.shs.forEach(s => {
    if (!seen.has(s) && K.cols[s]) {
      K.db.skema.push([s, K.cols[s].join(','), (K.vis[s] || K.cols[s]).join(','), K.cols[s].join(','), (APP_HARD.dl[s] || []).join(','), tpStr(APP_HARD.tp[s])]);
    }
  });
  K.db.skema = dedupeRows(K.db.skema);
  const nextShs = [], split = v => String(v || '').split(',').map(S2).filter(Boolean);
  K.db.skema.forEach(r => {
    const sh = S2(r[0]); if (!sh || nextShs.includes(sh)) return; nextShs.push(sh);
    const oldCols = (K.cols[sh] || ['id', 'nama', 'ket']).slice(), nc = split(r[1]), nv = split(r[2]), nf = split(r[3]), nd = split(r[4]);
    K.cols[sh] = nc.length ? nc : oldCols;
    K.vis[sh] = nv.filter(x => K.cols[sh].includes(x)); if (!K.vis[sh].length) K.vis[sh] = K.cols[sh].slice(0, 3);
    K.fvis[sh] = nf.filter(x => K.cols[sh].includes(x)); if (!K.fvis[sh].length) K.fvis[sh] = K.cols[sh].slice();
    K.dl[sh] = r[4] !== undefined ? nd.filter(x => x === '*' || K.cols[sh].includes(x)) : (K.dl[sh] || APP_HARD.dl[sh] || []);
    K.tp[sh] = r[5] !== undefined ? parseTp(r[5]) : (K.tp[sh] || APP_HARD.tp[sh] || {});
    K.db[sh] = dedupeRows(remapRows(K.db[sh] || [], oldCols, K.cols[sh]).map(dr => Object.assign(new Array(K.cols[sh].length).fill(''), dr.slice(0, K.cols[sh].length))));
  });
  APP_HARD.shs.forEach(s => { if (!nextShs.includes(s)) nextShs.push(s); });
  K.shs = nextShs; if (!K.shs.includes(K.cur)) K.cur = K.shs[0]; invalidateIndexes();
}

const seedDefaults = () => {
  if (!ensureSheet('users').length) K.db.users = structuredClone(APP_HARD.defUsers);
  if (!ensureSheet('roles').length) K.db.roles = structuredClone(APP_HARD.defRoles);
  if (!ensureSheet('tema').length) K.db.tema = structuredClone(APP_HARD.defTemas);
  if (APP_HARD.demoData) {
    Object.entries(APP_HARD.demoData).forEach(([sh, rows]) => {
      if (!ensureSheet(sh).length && Array.isArray(rows) && rows.length) K.db[sh] = structuredClone(rows);
    });
  }
};

const getStore = () => { const r = K.db.toko?.[0] || []; return Object.fromEntries(['name', 'sub', 'phone', 'bank', 'footer'].map(k => [k, cV(r, 'toko', k) || APP_HARD.store[k] || ''])); };
const snapNav = () => ({ v: K.v, cur: K.cur, slice: K.slice, idx: K.idx, grid: K.grid, parent: K.parent ? { ...K.parent } : null, isInv: K.isInv, receiptRaw: K.receiptRaw, receiptFont: K.receiptFont });
const pushHist = () => { const s = snapNav(), top = K.hist[K.hist.length - 1]; if (!top || top.v !== s.v || top.cur !== s.cur || top.slice !== s.slice || top.idx !== s.idx || (top.parent?.id || '') !== (s.parent?.id || '')) K.hist.push(s); if (K.hist.length > 30) K.hist.shift(); };
const setView = (v, idx = null, keepHist = false) => { clearAcDom(); if (dom.q?.value.trim()) { dom.q.value = ''; K.page = 1; } if (!keepHist && K.v !== 'menu' && K.v !== 'login') pushHist(); K.v = v; K.idx = idx; K.conf = null; };
const go = (v, cur = K.cur, slice = '', idx = null, grid = K.grid, keepHist = false) => { if (!keepHist && K.v !== 'menu' && K.v !== 'login') pushHist(); K.cur = cur; K.grid = grid; K.slice = slice; K.prefill = null; setView(v, idx, true); render(); };
const userRow = (u, role, pw) => buildRow('users', { user: u, role, password: pw });
const getUserRow = () => K.u ? K.db.users?.find(r => S2(r[0]) === S2(K.u)) || null : null;
const getRole = () => K.u ? S2(cV(getUserRow(), 'users', 'role') || 'user') : 'publik';
const getRoleRow = () => K.u ? K.db.roles?.find(r => S2(r[0]) === getRole()) || null : null;
const isAdmin = () => Boolean(K.u) && getRole() === 'admin';
const getUserCabang = () => S2(cV(getUserRow(), 'users', 'cabang')) || S2(cV(getRoleRow(), 'roles', 'cabang'));
const isUserVisible = (r, sh = K.cur) => {
  if (isAdmin()) return true;
  const uCab = getUserCabang();
  if (uCab && cI(sh, 'cabang') !== -1) { const rCab = S2(cV(r, sh, 'cabang')); if (rCab && rCab !== uCab) return false; }
  if (sh === 'produk' || sh === 'tema') return true;
  if (cI(sh, 'user') !== -1) return S2(cV(r, sh, 'user')) === S2(actorUser());
  const [pSh, fk] = parentRel(sh), pRow = pSh && K.db[pSh]?.find(p => S2(trxIdOf(pSh, p)) === S2(cV(r, sh, fk)));
  return pRow ? isUserVisible(pRow, pSh) : true;
};
const isLockedRow = (sh, r) => {
  if (isAdmin() || !r) return false;
  if (isTrx(sh) && ['lunas', 'pending_approve'].includes(S2(cV(r, sh, 'status')))) return true;
  const [pSh, fk] = parentRel(sh), pid = pSh ? S2(cV(r, sh, fk)) : sh === 'cicil' ? S2(cV(r, 'cicil', 'idpenjualan')) : '', pT = pSh || (sh === 'cicil' ? 'penjualan' : '');
  const pRow = pT && pid && K.db[pT]?.find(p => S2(trxIdOf(pT, p)) === pid);
  return Boolean(pRow && ['lunas', 'pending_approve'].includes(S2(cV(pRow, pT, 'status'))));
};
const getRoleRules = () => K.u ? (cV(getRoleRow(), 'roles', 'validasi') || '').toLowerCase().split(',').map(S2).filter(Boolean) : [];
const PUBLIC_SHEETS = ['produk', 'penjualan', 'produk_jual', 'kontak'], PUBLIC_COLS = { penjualan: ['idpenjualan', 'user', 'date', 'bayar', 'metode', 'catatan', 'idkontak', 'status'], produk_jual: ['idprodukjual', 'idpenjualan', 'idproduk', 'namaproduk', 'hargabeli', 'hargajual', 'qty', 'catatan'], kontak: ['idkontak', 'user', 'kategori', 'nama', 'alamat', 'hp'] };
const hasAccess = (k, s = K.cur) => {
  const key = S2(k), sh = S2(s);
  if (EXEMPT.includes(key)) return true;
  if (!K.u) return PUBLIC_SHEETS.includes(key) || (PUBLIC_SHEETS.includes(sh) && Boolean(PUBLIC_COLS[sh]?.includes(key)));
  if (isAdmin()) return true;
  if (ADMIN_SHEETS.includes(key) || ADMIN_SHEETS.includes(sh)) return false;
  const hidden = (cV(getRoleRow(), 'roles', 'hide') || '').toLowerCase();
  if (!hidden) return true;
  const list = hidden.split(',').map(S2);
  return !(list.includes('all') || list.includes('*') || list.includes(key) || (s && list.includes(`${sh}.${key}`)) || (s && list.includes(sh)));
};
const addFooter = (a, txt, sheet = K.cur, extra = {}) => { if (hasAccess(a, sheet)) dom.ft.appendChild(el('button', { dataset: { a }, text: txt, ...extra })); };
const matchFilter = (u, d, meta, skipDate = false, qWords = [], skipUser = false) => {
  const effU = skipUser ? '' : (isAdmin() ? K.df.u : actorUser());
  return (!effU || S2(u).includes(S2(effU))) && (skipDate || !K.df.from || String(d || '') >= K.df.from) && (skipDate || !K.df.to || String(d || '') <= K.df.to) && (!K.df.kat || S2(meta).includes(S2(K.df.kat))) && hasWords(`${u} ${d} ${meta}`, qWords);
};

const todayAbsen = () => (K.db.absen || []).filter(a => S2(cV(a, 'absen', 'user')) === S2(actorUser()) && cV(a, 'absen', 'date') === today());
const todayAbsenRow = () => todayAbsen()[0] || null;
const parseLatLng = s => { const m = String(s || '').match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/); return m ? [+m[1], +m[2]] : null; };
const distMeters = (a, b) => { const R = 6371000, dLat = (b[0] - a[0]) * Math.PI / 180, dLon = (b[1] - a[1]) * Math.PI / 180, x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.sin(dLon / 2) ** 2; return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)); };
const getGeoPos = () => new Promise(res => navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => res(`${p.coords.latitude.toFixed(6)},${p.coords.longitude.toFixed(6)}`), () => res(''), { enableHighAccuracy: true, timeout: 6000 }) : res(''));
const toMins = hhmm => { const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})/); return m ? (+m[1] * 60 + +m[2]) : null; };
const ABSEN_CODES = [['absen masuk', 'masuk'], ['absen izin', 'izin'], ['absen sakit', 'sakit'], ['absen pulang', 'pulang']];
const visibleAbsenBtns = () => {
  const rules = getRoleRules(), cur = todayAbsenRow(), curT = cur ? S2(cV(cur, 'absen', 'tipe')) : '', hasPulang = cur && (curT === 'pulang' || Boolean(cV(cur, 'absen', 'jampulang')));
  const rRow = getRoleRow(), jm = toMins(cV(rRow, 'roles', 'jammasuk')), jp = toMins(cV(rRow, 'roles', 'jampulang')), nowM = toMins(nowTime());
  if (curT === 'izin' || curT === 'sakit' || hasPulang) return [];
  const hasMasuk = Boolean(cur && curT === 'masuk'), lockW = rules.includes('wajibwaktu'), lockP = rules.includes('wajibpulang');
  return ABSEN_CODES.filter(([, t]) => {
    if (t === 'pulang') return hasMasuk && (!lockW || jp === null || nowM >= jp);
    if (hasMasuk && lockP) return false;
    if (cur) return false;
    if (t === 'masuk' && lockW && jm !== null && nowM < jm - 60) return false;
    return true;
  });
};
const checkAbsenRule = (tipe, locStr = '') => {
  const t = S2(tipe), rules = getRoleRules(), cur = todayAbsenRow(), curT = cur ? S2(cV(cur, 'absen', 'tipe')) : '', hasPulang = cur && (curT === 'pulang' || Boolean(cV(cur, 'absen', 'jampulang')));
  const rRow = getRoleRow(), jm = toMins(cV(rRow, 'roles', 'jammasuk')), jp = toMins(cV(rRow, 'roles', 'jampulang')), nowM = toMins(nowTime());
  if (curT === 'izin' || curT === 'sakit' || hasPulang) return 'selesai';
  if (t === 'pulang' && curT !== 'masuk') return 'belum masuk';
  if (curT === 'masuk' && rules.includes('wajibpulang') && t !== 'pulang') return 'belum pulang';
  if (cur && t !== 'pulang') return 'sudah ' + curT;
  if (rules.includes('wajibwaktu')) {
    if (t === 'masuk' && jm !== null && nowM < jm - 60) return 'belum jam masuk';
    if (t === 'pulang' && jp !== null && nowM < jp) return 'belum jam pulang';
  }
  if ((rules.includes('wajibkoordinat') || rules.includes('wajiblokasi') || rules.includes('wajibabsen')) && (t === 'masuk' || t === 'pulang')) {
    const target = parseLatLng(cV(rRow, 'roles', 'koordinat') || cV(rRow, 'roles', 'lokasi'));
    if (target) { const p = parseLatLng(locStr); if (!p) return 'gps wajib'; if (distMeters(p, target) > 500) return '>500m'; }
  }
  return '';
};
let _absenGps = '';
const upsertTodayAbsen = (tipe, extra = {}) => {
  const rows = ensureSheet('absen'), cur = todayAbsenRow(), t = S2(tipe);
  if (cur) {
    const idx = rows.indexOf(cur), oldLoc = cV(cur, 'absen', 'koordinat'), loc = extra.koordinat && oldLoc && oldLoc !== extra.koordinat ? `${oldLoc} | ${extra.koordinat}` : (extra.koordinat || oldLoc);
    const next = buildRow('absen', { tipe: t, ...(t === 'pulang' ? { jampulang: extra.jam || nowTime() } : { jammasuk: extra.jam || cV(cur, 'absen', 'jammasuk') || nowTime() }), ...(cI('absen', 'koordinat') !== -1 ? { koordinat: loc } : {}), ...(extra.foto && cI('absen', 'foto') !== -1 ? { foto: extra.foto } : {}), ...(extra.catatan ? { catatan: extra.catatan } : {}) }, cur);
    rows[idx] = next; save(next, 'absen', 1); return next;
  }
  const row = buildRow('absen', { idabsen: genId(), user: actorUser(), cabang: getUserCabang(), date: today(), tipe: t, jammasuk: extra.jam || nowTime(), ...(cI('absen', 'koordinat') !== -1 ? { koordinat: extra.koordinat || '' } : {}), ...(cI('absen', 'foto') !== -1 ? { foto: extra.foto || '' } : {}), catatan: extra.catatan || '' });
  rows.push(row); save(row, 'absen', 2); return row;
};
const openAbsenForm = (t, locVal = '', openCam = false) => {
  ensureSheet('absen');
  const cur = todayAbsenRow(), idx = cur ? K.db.absen.indexOf(cur) : -1;
  K.cur = 'absen';
  K.prefill = { tipe: t, date: today(), ...(t === 'pulang' ? { jampulang: nowTime() } : { jammasuk: nowTime() }), user: actorUser(), ...(locVal ? { koordinat: locVal } : {}) };
  setView('form', idx);
  render();
  if (idx >= 0) {
    const tInp = qForm('tipe'), jpInp = qForm('jampulang'), locInp = qForm(GEO_RE), fInp = qForm(/foto/i);
    if (tInp) tInp.value = t;
    if (jpInp && t === 'pulang') jpInp.value = nowTime();
    if (locInp && locVal) locInp.value = locVal;
    if (fInp) { fInp.value = ''; updateFormThumb(fInp); }
  }
  if (openCam) { dom.fCam.click(); msg('foto wajib'); }
};
const quickAbsen = async tipe => {
  if (!hasAccess('absen')) return;
  const t = S2(tipe), rules = getRoleRules(), targetLoc = parseLatLng(cV(getRoleRow(), 'roles', 'koordinat') || cV(getRoleRow(), 'roles', 'lokasi'));
  const needLoc = rules.includes('wajibkoordinat') || ((t === 'masuk' || t === 'pulang') && Boolean(targetLoc));
  let locVal = '';
  if (needLoc) { locVal = await getGeoPos(); if (!locVal && (rules.includes('wajibkoordinat') || !rules.includes('wajibfoto'))) return msg('gps wajib'); }
  _absenGps = locVal;
  const err = checkAbsenRule(t, locVal); if (err) return msg(err);
  openAbsenForm(t, locVal, rules.includes('wajibfoto'));
};

let bleSnap = { status: '', aktifId: '', isPrinting: false, printers: [] };
const rolePrinterRows = () => { const rl = getRole(); return (K.db.printer || []).filter(r => !cV(r, 'printer', 'role') || S2(cV(r, 'printer', 'role')) === rl); };
const setActivePrinterForRole = (rl, keepId) => { const ai = cI('printer', 'aktif'); if (ai > -1) (K.db.printer || []).forEach(r => { if (S2(cV(r, 'printer', 'role')) === rl && S2(r[0]) !== S2(keepId) && S2(r[ai]) === 'ya') { r[ai] = ''; save(r, 'printer', 1); } }); };
const savePrinterRow = (id, name, aktif = true) => {
  if (!id) return; const rl = getRole(), rows = ensureSheet('printer'); if (aktif) setActivePrinterForRole(rl, id);
  const i = rows.findIndex(r => S2(r[0]) === S2(id)), old = i >= 0 ? rows[i] : [], row = buildRow('printer', { idprinter: id, nama: name || cV(old, 'printer', 'nama') || id, role: cV(old, 'printer', 'role') || rl, aktif: aktif ? 'ya' : '' }, old);
  rows[i >= 0 ? i : rows.length] = row; save(row, 'printer', i >= 0 ? 1 : 2); persist();
};
const syncPrinterRows = () => SafePrinter.init(st => { bleSnap = st; if (K.cur === 'printer' && K.v === 'list') { render(); if (st.status) msg(st.status); } }, rolePrinterRows().map(r => ({ id: cV(r, 'printer', 'idprinter') || r[0] || '', name: cV(r, 'printer', 'nama') || '', aktif: S2(cV(r, 'printer', 'aktif')) === 'ya' }))).catch(() => {});

const prodIdOf = p => S2(cV(p, 'produk', 'idproduk') || p?.[0]);
const buildProdIndex = () => {
  if (_prodIdxCache) return _prodIdxCache;
  const map = new Map();
  (K.db.produk || []).forEach((r, idx) => { const id = prodIdOf(r), nm = S2(cV(r, 'produk', 'namaproduk')), entry = { r, idx, kat: `${cV(r, 'produk', 'kategori')} ${cV(r, 'produk', 'subkategori')}` }; if (id) map.set('i:' + id, entry); if (nm && !map.has('n:' + nm)) map.set('n:' + nm, entry); });
  return (_prodIdxCache = map);
};
const buildSoldMap = () => SafeCalc.buildSoldMap({ K, cV });
const lookupProdEntry = (id, nm) => { const m = buildProdIndex(), sId = S2(id), sNm = S2(nm); return (sId && m.get('i:' + sId)) || (sNm && m.get('n:' + sNm)) || null; };
const findMasterProd = (r, sh) => r ? (lookupProdEntry(cV(r, sh, 'idproduk') || (sh === 'produk' ? r[0] : ''), cV(r, sh, 'namaproduk'))?.r || null) : null;
const masterProdIdx = (r, sh) => { const e = (r && lookupProdEntry(cV(r, sh, 'idproduk'), cV(r, sh, 'namaproduk'))) || (K.prefill && lookupProdEntry(K.prefill.idproduk, K.prefill.namaproduk)); return e ? e.idx : -1; };
const kontakIdOf = k => S2(cV(k, 'kontak', 'idkontak') || k?.[0]);
const kontakLabel = kr => { if (!kr) return ''; const id = cV(kr, 'kontak', 'idkontak') || kr[0], ext = ['nama', 'alamat', 'hp'].map(k => cV(kr, 'kontak', k)).filter(Boolean).join(' | '); return ext ? `${id} - ${ext}` : id; };
const buildKontakIndex = () => {
  if (_kontakIdxCache) return _kontakIdxCache;
  const map = new Map();
  (K.db.kontak || []).forEach(r => { const id = kontakIdOf(r), nm = S2(cV(r, 'kontak', 'nama')), hp = normHp(cV(r, 'kontak', 'hp')), lbl = S2(kontakLabel(r)); if (id) map.set('i:' + id, r); if (nm && !map.has('n:' + nm)) map.set('n:' + nm, r); if (hp && !map.has('h:' + hp)) map.set('h:' + hp, r); if (lbl && !map.has('l:' + lbl)) map.set('l:' + lbl, r); });
  return (_kontakIdxCache = map);
};
const findKontak = v => { const q = S2(v); if (!q) return null; const m = buildKontakIndex(), idPart = q.split(/\s+-\s+/)[0].trim(), hp = normHp(q); return m.get('i:' + q) || (idPart && m.get('i:' + idPart)) || m.get('n:' + q) || (hp && m.get('h:' + hp)) || m.get('l:' + q) || null; };
const resolveKontakId = v => { const r = findKontak(v); return r ? (cV(r, 'kontak', 'idkontak') || r[0] || '') : String(v || '').trim(); };
const kontakName = kId => { if (!kId) return ''; const r = findKontak(kId); return r ? (cV(r, 'kontak', 'nama') || kId) : kId; };
const applyKontakToTrx = kr => { if (!kr) return; const kId = cV(kr, 'kontak', 'idkontak') || kr[0] || '', op = getOpenTrx('penjualan') || getOpenTrx('pembelian'); if (op) { const ki = cI(op.type, 'idkontak'); if (ki !== -1) { op.row[ki] = kId; save(op.row, op.type, 1); persist(); } return go('list', childOf(op.type), '', null, false); } K.cur = 'penjualan'; K.prefill = { idkontak: kId }; setView('form', -1); render(); };
const syncMasterProduk = (sh, oldRow, newRow) => SafeCalc.syncMasterProduk({ sh, oldRow, newRow, stockSheets: STOCK_SHEETS, cI, cV, findMasterProd, save });

const stopScan = () => SafeCam.stop(dom.scanVid, dom.scanBox);
const startScan = () => SafeCam.start({
  vidEl: dom.scanVid,
  boxEl: dom.scanBox,
  onDetected: val => {
    if (dom.q) dom.q.value = val;
    K.page = 1;
    if (!K.u || K.v === 'dash' || K.v === 'menu') return go('list', 'produk', '', null, true);
    render();
  },
  onFallback: t => { dom.q?.focus(); msg(t); },
  onError: t => msg(t)
});

const calcItems = (t, id) => SafeCalc.calcItems({ K, t, id, childOf, fkCol, cV });
const trxMeta = (t, r, items) => { const kId = cV(r, t, 'idkontak'); return `${kId} ${kontakName(kId)} ${cV(r, t, 'metode')} ${cV(r, t, 'catatan')} ` + (items || []).map(i => lookupProdEntry(i.id, i.name)?.kat || '').join(' '); };
const trxNet = (t, r) => SafeCalc.trxNet({ K, t, r, childOf, fkCol, trxIdOf, cV });
const paidOf = (t, r) => SafeCalc.paidOf({ K, t, r, trxIdOf, cV });
const statusFor = (net, paid, kId) => !K.u ? 'pending_approve' : (net <= 0 ? 'draft' : paid >= net ? 'lunas' : kId ? 'piutang' : 'draft');
const calcContactDebt = kId => SafeCalc.calcContactDebt({ K, kId, isUserVisible, childOf, fkCol, trxIdOf, cV });
const getOpenTrx = t => { const uNow = S2(actorUser()), rows = K.db[t] || []; if (K.parent?.type === t && K.parent.open && K.parent.id) { const r = rows.find(x => S2(trxIdOf(t, x)) === S2(K.parent.id)); if (r && isOpenStatus(cV(r, t, 'status'))) return { type: t, id: trxIdOf(t, r), row: r }; } for (let i = rows.length - 1; i >= 0; i--) { const r = rows[i]; if (isOpenStatus(cV(r, t, 'status')) && S2(cV(r, t, 'user') || 'admin') === uNow) return { type: t, id: trxIdOf(t, r), row: r }; } return null; };
const openParentOf = (sh = K.cur) => { const [pType, fk] = parentRel(sh); return pType ? [pType, fk, getOpenTrx(pType)] : [null, null, null]; };
const getActiveTrx = () => { const t = K.parent?.type; if (!t) return null; const idx = (K.db[t] || []).findIndex(x => S2(trxIdOf(t, x)) === S2(K.parent.id)); return idx >= 0 ? { t, r: K.db[t][idx], idx } : null; };
const syncTrx = (t, finalize = false, targetId = null) => {
  const id = targetId || (K.parent?.type === t ? K.parent.id : null); if (!id) return;
  const rows = K.db[t] || [], idx = rows.findIndex(r => S2(trxIdOf(t, r)) === S2(id)); if (idx < 0) return;
  const r = rows[idx], sI = cI(t, 'status'), { items } = calcItems(t, id), net = trxNet(t, r), paid = paidOf(t, r), kId = cV(r, t, 'idkontak');
  if (sI > -1) { const nextSt = !K.u ? (finalize ? 'pending_approve' : 'pending') : ((!finalize && isOpenStatus(r[sI])) ? 'draft' : (items.length ? statusFor(net, paid, kId) : 'draft')); if (r[sI] !== nextSt) { r[sI] = nextSt; save(r, t, 1); } }
};

const formatNota = id => {
  const row = K.db.penjualan?.find(r => S2(trxIdOf('penjualan', r)) === S2(id));
  if (!row) return '';
  const kId = cV(row, 'penjualan', 'idkontak'), kr = findKontak(kId);
  return SafePrintHelper.formatNota({
    id, row, val: k => cV(row, 'penjualan', k), paid: paidOf('penjualan', row),
    calc: calcItems('penjualan', id), gTot: trxNet('penjualan', row), store: getStore(),
    todayStr: today(), userStr: actorUser(),
    kr: kr ? ['nama', 'alamat', 'hp'].map(k => cV(kr, 'kontak', k)).filter(Boolean) : null,
    kId, debt: calcContactDebt(kId), fmtNum
  });
};

const buildInvoiceData = (t, id) => {
  const row = K.db[t]?.find(r => S2(trxIdOf(t, r)) === S2(id));
  if (!row) return null;
  const kId = cV(row, t, 'idkontak'), kr = findKontak(kId);
  return SafePrintHelper.buildInvoice({
    t, id: id || trxIdOf(t, row), row, val: k => cV(row, t, k), items: calcItems(t, id).items,
    store: getStore(), kId,
    krInfo: { nama: kr ? cV(kr, 'kontak', 'nama') : '', alamat: kr ? cV(kr, 'kontak', 'alamat') : '', hp: kr ? cV(kr, 'kontak', 'hp') : '' },
    paid: paidOf(t, row), debt: String(t).toLowerCase() === 'penjualan' ? N(calcContactDebt(kId)) : 0,
    todayStr: today(), userStr: actorUser(), fmtNum, numFn: N
  });
};

const hasDraftItems = t => { const ch = childOf(t), op = getOpenTrx(t); return Boolean(ch && op && K.db[ch]?.some(r => S2(cV(r, ch, fkCol(ch))) === S2(op.id))); };
const dropRows = (sh, pred) => { K.db[sh] = (K.db[sh] || []).filter(r => pred(r) ? (syncMasterProduk(sh, r, null), save(r, sh, 0), false) : true); };
const dropTrxDeps = (t, id) => { const ch = childOf(t), fk = fkCol(ch); if (ch) dropRows(ch, r => S2(cV(r, ch, fk)) === S2(id)); if (t === 'penjualan') dropRows('cicil', c => S2(cV(c, 'cicil', 'idpenjualan')) === S2(id)); };
const dropDynamicSheet = sh => { if (sh && !APP_HARD.shs.includes(sh)) { save([sh], sh, -1); ['db', 'cols', 'vis', 'fvis', 'dl', 'tp'].forEach(k => delete K[k][sh]); } };

const prefillProd = p => ({ idproduk: cV(p, 'produk', 'idproduk') || p[0] || '', namaproduk: cV(p, 'produk', 'namaproduk') || '', hargabeli: cV(p, 'produk', 'hargabeli') || '', hargajual: cV(p, 'produk', 'hargajual') || '', qty: '1', diskon: '', catatan: '' });
const openProdForm = (p, sheet = K.parent?.type === 'pembelian' ? 'produk_beli' : 'produk_jual') => {
  if (!hasAccess(sheet)) return; ensureSheet(sheet);
  if (sheet === 'produk_jual' || sheet === 'produk_beli') { const pType = sheet === 'produk_beli' ? 'pembelian' : 'penjualan', ex = getOpenTrx(pType); K.parent = ex ? { type: pType, id: ex.id, open: true } : null; }
  K.prefill = prefillProd(p || []); K.cur = sheet; setView('form', -1); render();
};
const isDlEnabled = (sh, col) => { const list = K.dl?.[sh] || []; return list.includes('*') || list.includes(S2(col)); };
const colTypeOf = (sh, col) => K.tp?.[sh]?.[S2(col)] || (DATE_RE.test(col) ? 'date' : /catatan|alamat|uraian|konten|akses|hide|validasi/i.test(col) ? 'textarea' : 'text');

const fillAc = inp => {
  if (inp?.tagName !== 'INPUT' || dom.fb.hidden || !dom.fb.contains(inp) || inp.readOnly || inp.disabled || !/^(|text|search|tel|url|email|number)$/.test(inp.type)) return;
  if (inp.value.trim().length < 2) { if (inp.getAttribute('list') === '_ac') inp.removeAttribute('list'); return; }
  const sh = K.cur || '', col = inp.dataset.col || inp.dataset.pub || '';
  if (!col || FOTO_RE.test(col) || (!inp.dataset.pub && !isDlEnabled(sh, col))) return inp.removeAttribute('list');
  const cLow = S2(col), idx = cI(sh, col), rows = K.db[sh] || [];
  const staticOpts = !inp.dataset.pub ? (sh === 'absen' && cLow === 'tipe' ? ['masuk', 'pulang', 'izin', 'sakit'] : (sh === 'printer' || sh === 'tema') && cLow === 'aktif' ? ['ya'] : sh === 'tema' && cLow === 'scheme' ? ['dark', 'light'] : cLow === 'metode' ? ['tunai', 'transfer', 'qris'] : []) : [];
  if (!staticOpts.length && (!rows.length || idx < 0)) return inp.removeAttribute('list');
  _dl ||= document.body.appendChild(el('datalist', { id: '_ac' })); inp.setAttribute('list', '_ac');
  const key = `${sh}:${col}:${idx}`; if (_acKey === key) return; _acKey = key;
  const seen = new Set(staticOpts), fg = document.createDocumentFragment();
  staticOpts.forEach(v => fg.appendChild(el('option', { value: v })));
  if (rows.length && idx >= 0) for (let i = 0; i < rows.length; i++) { const v = String(rows[i]?.[idx] ?? '').trim(); if (v && !seen.has(v)) { seen.add(v); fg.appendChild(el('option', { value: v })); } }
  _dl.replaceChildren(fg);
};
addEventListener('focusin', ({ target: inp }) => fillAc(inp));

const queryRows = () => {
  const rows = K.db[K.cur] || [], words = queryWords(), [pType, fk, op] = openParentOf(), uNow = S2(actorUser()), res = [];
  const pDateMap = (K.slice === 'stok_masuk' || K.slice === 'stok_keluar') ? new Map((K.db[K.slice === 'stok_masuk' ? 'pembelian' : 'penjualan'] || []).map(x => [S2(trxIdOf(K.slice === 'stok_masuk' ? 'pembelian' : 'penjualan', x)), cV(x, K.slice === 'stok_masuk' ? 'pembelian' : 'penjualan', 'date')])) : null;
  const passSlice = r => {
    if (!K.slice) return true;
    if ((K.slice === 'ready' || K.slice === 'sisa_stok') && K.cur === 'produk') return (K.slice !== 'ready' || Z(cV(r, 'produk', 'stok')) > 0) && matchFilter('', '', `${cV(r, 'produk', 'namaproduk')} ${cV(r, 'produk', 'subkategori')} ${cV(r, 'produk', 'kategori')}`, true, [], true);
    if (K.slice === 'piutang' && K.cur === 'penjualan') return paidOf('penjualan', r) < trxNet('penjualan', r) && matchFilter(cV(r, 'penjualan', 'user'), cV(r, 'penjualan', 'date'), trxMeta('penjualan', r));
    if (['saldo_filter', 'profit', 'total_penjualan'].includes(K.slice) && K.cur === 'penjualan') return matchFilter(cV(r, 'penjualan', 'user'), cV(r, 'penjualan', 'date'), trxMeta('penjualan', r, calcItems('penjualan', trxIdOf('penjualan', r)).items));
    if (K.slice === 'total_pembelian' && K.cur === 'pembelian') return matchFilter(cV(r, 'pembelian', 'user'), cV(r, 'pembelian', 'date'), trxMeta('pembelian', r));
    if ((K.slice === 'kas_masuk' || K.slice === 'kas_keluar') && K.cur === 'kas') return N(cV(r, 'kas', K.slice === 'kas_masuk' ? 'masuk' : 'keluar')) > 0 && matchFilter(cV(r, 'kas', 'user'), cV(r, 'kas', 'date'), `${cV(r, 'kas', 'kategori')} ${cV(r, 'kas', 'metode')} ${cV(r, 'kas', 'uraian')}`);
    if ((K.slice === 'stok_masuk' && K.cur === 'produk_beli') || (K.slice === 'stok_keluar' && K.cur === 'produk_jual')) {
      const mp = lookupProdEntry(cV(r, K.cur, 'idproduk'), cV(r, K.cur, 'namaproduk'));
      return matchFilter('', pDateMap?.get(S2(cV(r, K.cur, fkCol(K.cur)))) || '', `${cV(r, K.cur, 'namaproduk')} ${cV(r, K.cur, 'idproduk')} ${mp ? mp.kat : ''}`, false, [], true);
    }
    return true;
  };
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i] || []; if (!isUserVisible(r, K.cur) || !passSlice(r)) continue;
    if (pType) {
      const fkVal = S2(cV(r, K.cur, fk));
      if (K.parent?.type === pType && K.parent.open && K.parent.id) { if (fkVal !== S2(K.parent.id)) continue; }
      else if (op) { if (fkVal !== S2(op.id)) continue; const pUser = S2(cV(op.row, pType, 'user')); if (pUser && pUser !== uNow) continue; }
      else { const pRow = K.db[pType]?.find(x => S2(trxIdOf(pType, x)) === fkVal); if (!pRow || S2(cV(pRow, pType, 'user')) !== uNow) continue; }
    }
    if (hasWords(r.join(' ') + (isTrx() ? ' ' + kontakName(cV(r, K.cur, 'idkontak')) : ''), words)) res.push(i);
  }
  if (K.sort === -1 && K.cur === 'produk') { const sold = buildSoldMap(), soldOf = r => sold.get(prodIdOf(r)) || sold.get('n:' + S2(cV(r, 'produk', 'namaproduk'))) || 0; res.sort((a, b) => (soldOf(rows[a]) - soldOf(rows[b])) * K.dir); }
  else if (K.sort > 0 && K.sort <= cols().length) { const ci = K.sort - 1; res.sort((a, b) => String(rows[a]?.[ci] || '').localeCompare(String(rows[b]?.[ci] || ''), undefined, { numeric: true }) * K.dir); }
  else if (K.dir === -1) res.reverse();
  return res;
};

const renderChrome = () => {
  const allowed = K.shs.filter(s => hasAccess(s));
  if (dom.sh.dataset.shs !== allowed.join(',')) { setSelectOpts(dom.sh, allowed.map(s => [s, s])); dom.sh.dataset.shs = allowed.join(','); }
  if (!allowed.includes(K.cur) && allowed.length) K.cur = allowed[0];
  dom.sh.value = K.cur; dom.sh.hidden = !hasAccess('sh-sel');
  const c = cols(), sortKey = `${K.cur}:${c.join(',')}`;
  if (dom.st.dataset.cur !== sortKey) { const opts = [['0', 'urut'], ...c.map((col, i) => [String(i + 1), col])]; if (K.cur === 'produk') opts.push(['-1', 'terjual']); setSelectOpts(dom.st, opts); dom.st.dataset.cur = sortKey; }
  if (K.sort === -1 && K.cur !== 'produk') K.sort = 0;
  dom.st.value = String(K.sort); dom.st.hidden = !hasAccess('st-sel');
  dom.tools.querySelector('[data-a="dir"]').hidden = !hasAccess('dir'); dom.tools.querySelector('[data-a="grid"]').hidden = !hasAccess('grid'); dom.act.hidden = !hasAccess('act-sel');
  [...dom.act.options].forEach(o => { if (o.value) o.hidden = !hasAccess(o.value); });
  const addBtn = dom.h.querySelector('[data-a="add"]'); if (addBtn) addBtn.hidden = K.v !== 'list' || NO_ADD.includes(K.cur) || !hasAccess('add', K.cur);
};
const renderNavFooters = () => {
  if (!K.u) { if (K.cur !== 'produk') addFooter('v-shop', 'produk'); if (K.cur !== 'produk_jual' && hasDraftItems('penjualan')) addFooter('v-jual', 'keranjang'); return; }
  if (K.v !== 'dash') addFooter('v-dash', 'dasbor'); if (K.cur !== 'kas' || K.v === 'dash') addFooter('v-kas', 'kas'); if (K.cur !== 'produk' || K.v === 'dash') addFooter('v-shop', 'produk');
  if (K.cur !== 'produk_jual' && hasDraftItems('penjualan')) addFooter('v-jual', 'jual'); if (K.cur !== 'produk_beli' && hasDraftItems('pembelian')) addFooter('v-beli', 'beli');
};

const calcDashMetrics = () => SafeCalc.calcDashMetrics({ K, queryWords, buildProdIndex, kontakIdOf, trxIdOf, fkCol, isUserVisible, matchFilter, cV });

const renderDash = () => {
  msg(SafeSync.isGasMode() ? 'cadangan' : '');
  const dNodes = [];
  if (hasAccess('df-u')) dNodes.push(el('input', { placeholder: 'pengguna', dataset: { df: 'u' }, value: K.df.u }));
  dNodes.push(el('input', { type: 'date', dataset: { df: 'from' }, value: K.df.from }), el('input', { type: 'date', dataset: { df: 'to' }, value: K.df.to }));
  if (hasAccess('df-kat')) dNodes.push(el('input', { placeholder: 'kategori/metode', dataset: { df: 'kat' }, value: K.df.kat }));
  dNodes.push(el('button', { dataset: { a: 'df-today' }, text: 'hari ini' }), el('button', { dataset: { a: 'df-clear' }, text: 'reset' }));
  if (hasAccess('laci')) dNodes.push(el('button', { dataset: { a: 'laci' }, text: 'laci' }));
  if (hasAccess('absen') && (isAdmin() || getRoleRules().includes('wajibabsen'))) visibleAbsenBtns().forEach(([code, t]) => dNodes.push(el('button', { dataset: { a: 'absen', t }, text: code })));
  const pendingCount = (K.db.penjualan || []).filter(r => S2(cV(r, 'penjualan', 'status')).startsWith('pending')).length;
  if (hasAccess('penjualan') && hasAccess('nav-pending')) dNodes.push(el('button', { dataset: { a: 'nav-pending' } }, ['pending: ', el('b', { text: String(pendingCount) })]));
  const m = calcDashMetrics();
  [
    ['saldo total', fmtNum(m.saldoTotal), 'kas', 'saldo_total', 'saldo_total'], ['saldo filter', fmtNum(m.saldoFilter), 'penjualan', 'saldo_filter', 'saldo_filter'],
    ['pengguna', `${actorUser()}${getUserCabang() ? ` (${getUserCabang()})` : ''}`, 'users', 'users', 'dash.users'], ['laba', fmtNum(m.profFil), 'penjualan', 'profit', 'profit'], ['kas masuk', fmtNum(m.mFil), 'kas', 'kas_masuk', 'kas_masuk'],
    ['kas keluar', fmtNum(m.kFil), 'kas', 'kas_keluar', 'kas_keluar'], ['penjualan', fmtNum(m.jFil), 'penjualan', 'total_penjualan', 'total_penjualan'],
    ['pembelian', fmtNum(m.bFil), 'pembelian', 'total_pembelian', 'total_pembelian'], ['piutang', fmtNum(m.pFil), 'penjualan', 'piutang', 'total_piutang'],
    ['stok masuk', fmtNum(m.stokMasuk), 'produk_beli', 'stok_masuk', 'stok_masuk'], ['stok keluar', fmtNum(m.stokKeluar), 'produk_jual', 'stok_keluar', 'stok_keluar'],
    ['sisa stok', fmtNum(m.sStok), 'produk', 'sisa_stok', 'sisa_stok'], ['tersedia', String(m.rCount), 'produk', 'ready', 'ready'],
    ['modal tersedia', fmtNum(m.eMod), 'produk', 'ready', 'modal_ready'], ['jual tersedia', fmtNum(m.eJual), 'produk', 'ready', 'jual_ready'],
    ['laba tersedia', fmtNum(m.eJual - m.eMod), 'produk', 'ready', 'profit_ready']
  ].forEach(([l, v, s, slice, k]) => { if (hasAccess(k) && hasAccess(s)) dNodes.push(el('button', { dataset: { a: 'nav', s, slice } }, [`${l}: `, el('b', { text: v })])); });
  dom.db.append(...dNodes); renderNavFooters();
};

const renderLaci = () => {
  const denoms = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 200, 100], sysSaldo = calcDashMetrics().saldoFilter;
  const updMsg = () => { const ph = denoms.reduce((s, d) => s + d * N(K.laci[d]), 0), diff = ph - sysSaldo; msg(`fisik: ${fmtNum(ph)} | sistem: ${fmtNum(sysSaldo)} | selisih: ${diff >= 0 ? '+' : ''}${fmtNum(diff)}`); };
  dom.fb.replaceChildren(...denoms.map(d => { const inp = el('input', { type: 'number', placeholder: `Rp ${fmtNum(d)}`, value: K.laci[d] || '' }); inp.addEventListener('input', () => { K.laci[d] = inp.value; updMsg(); }); return inp; }));
  updMsg(); addFooter('back', '<'); addFooter('laci-reset', 'nolkan'); renderNavFooters();
};
const renderCmsDetail = () => {
  const r = K.db.cms?.[K.idx] || [], g = k => cV(r, 'cms', k), foto = isSafeUrl(g('foto')) ? g('foto') : '', file = g('file');
  const nodes = [el('b', { text: g('judul') || '-' }), el('small', { text: `${g('date')}${g('user') ? ' | ' + g('user') : ''}${g('kategori') ? ' | ' + g('kategori') : ''}${g('status') ? ' | [' + g('status') + ']' : ''}` }), el('p', { text: g('konten') })];
  if (foto) nodes.push(el('img', { src: foto, alt: 'cms' }), el('br'));
  if (file) nodes.push(el('button', { dataset: { a: 'dl-cms-file' }, text: 'unduh' }), el('br'));
  dom.fb.replaceChildren(...nodes); addFooter('back', '<'); if (file) addFooter('dl-cms-file', 'unduh'); addFooter('edit-cms', 'ubah'); renderNavFooters();
};
const renderPublicCartFormBlock = row => {
  const kr = findKontak(cV(row, 'penjualan', 'idkontak'));
  dom.fb.append(el('input', { type: 'text', placeholder: 'nama *', required: true, value: kr ? cV(kr, 'kontak', 'nama') : '', dataset: { pub: 'nama' } }), el('input', { type: 'text', placeholder: 'alamat', value: kr ? cV(kr, 'kontak', 'alamat') : '', dataset: { pub: 'alamat' } }), el('input', { type: 'tel', placeholder: 'hp *', required: true, value: kr ? cV(kr, 'kontak', 'hp') : '', dataset: { pub: 'hp' } }), el('textarea', { placeholder: 'catatan', text: cV(row, 'penjualan', 'catatan'), dataset: { pub: 'catatan' } }));
};
const renderFormBlock = (sh, row, idx, formCols) => {
  if (!K.u && sh === 'penjualan') return renderPublicCartFormBlock(row);
  const c = cols(sh);
  formCols.forEach(col => {
    let val = (idx === -1 && c.indexOf(col) === 0 && !['skema', 'tema'].includes(sh)) ? genId() : (row[c.indexOf(col)] ?? '');
    if (idx === -1 && K.prefill?.[col] != null) val = K.prefill[col];
    else if (idx === -1 && !val) val = DATE_RE.test(col) ? today() : sh === 'absen' && col === 'jammasuk' ? nowTime() : col === 'user' ? actorUser() : col === 'cabang' ? getUserCabang() : sh === 'printer' && col === 'role' ? getRole() : sh === 'cms' && col === 'status' ? 'publish' : sh === 'tema' && col === 'scheme' ? 'dark' : '';
    const dispVal = col === 'idkontak' && val ? resolveKontakId(val) : val, fType = colTypeOf(sh, col), isLong = fType === 'textarea';
    const field = el(isLong ? 'textarea' : 'input', { type: !isLong && fType ? fType : undefined, placeholder: col, value: dispVal, readOnly: !K.u && sh === 'produk_jual' && ['idproduk', 'namaproduk', 'hargajual'].includes(col), dataset: { col, sh }, text: isLong ? dispVal : undefined });
    if (fType === 'password') dom.fb.append(el('span', { className: 'pw' }, [field, el('button', { dataset: { a: 'eye' }, text: '*' })])); else dom.fb.append(field);
    updateFormThumb(field);
  });
  if (formCols.some(k => /foto/i.test(k)) || (sh === 'absen' && getRoleRules().includes('wajibfoto'))) { addFooter('cam', 'kamera', sh); addFooter('pic', 'foto', sh); }
  if (formCols.some(k => /file/i.test(k))) addFooter('doc-upload', 'berkas', sh);
  if (formCols.some(k => GEO_RE.test(k))) { addFooter('gps', 'gps', sh); if (/(-?\d+\.\d+),\s*(-?\d+\.\d+)/.test(formCols.map(col => row[c.indexOf(col)] || '').join(' '))) addFooter('navigasi', 'peta', sh); }
};
const renderForm = () => {
  if (!K.u && K.v === 'login') {
    dom.fb.replaceChildren(el('input', { placeholder: 'pengguna', autocomplete: 'off', dataset: { f: 'user' } }), el('span', { className: 'pw' }, [el('input', { type: 'password', placeholder: 'sandi', dataset: { f: 'password' } }), el('button', { dataset: { a: 'eye' }, text: '*' })]));
    addFooter('pub-catalog', 'katalog'); addFooter('login', 'masuk'); addFooter('reg', 'daftar'); return;
  }
  if (K.v === 'laci') return renderLaci(); if (K.cur === 'cms' && K.v === 'cms_detail') return renderCmsDetail();
  const bypassAdd = K.idx === -1 && ['produk', 'kas'].includes(K.cur), publicHideCols = !K.u ? (K.cur === 'produk_jual' ? ['idprodukjual', 'idpenjualan', 'hargabeli'] : ['idpenjualan', 'user', 'date', 'bayar', 'status']) : [];
  const formCols = (bypassAdd ? fvis() : fvis().filter(col => hasAccess(col, K.cur))).filter(col => !publicHideCols.includes(col));
  const row = hasRowIdx() ? (K.db[K.cur][K.idx] || []) : [], isDraft = isTrx() && S2(cV(row, K.cur, 'status')) === 'draft', locked = hasRowIdx() && isLockedRow(K.cur, row);
  const hasFotoCol = formCols.some(k => /foto/i.test(k)), needSelfieLock = K.u && getRoleRules().includes('wajibfoto') && (hasFotoCol || K.cur === 'absen');
  const existingFoto = hasFotoCol ? cV(row, K.cur, formCols.find(k => /foto/i.test(k))) : '';
  msg(locked ? 'terkunci' : ''); addFooter('back', '<');
  if (!locked) addFooter('save-row', !K.u && K.cur === 'produk_jual' ? '+ keranjang' : 'simpan', K.cur, needSelfieLock ? { disabled: !isSafeUrl(existingFoto) } : {});
  renderFormBlock(K.cur, row, K.idx, formCols);
  if (locked) qForm().forEach(i => { i.readOnly = true; });
  if (K.u && K.idx === -1 && getRoleRules().includes('wajibkoordinat')) { const loc = qForm(GEO_RE); if (loc && !loc.value) fillGps(loc, true, 'here()'); }
  if (K.u && K.cur === 'kontak' && hasRowIdx()) addFooter('kontak-trx', 'transaksi');
  if (K.u && K.cur === 'produk' && hasRowIdx()) [['jual-prod', 'jual'], ['beli-prod', 'beli'], ['ecer-prod', 'ecer'], ['print-label', 'label']].forEach(([a, t]) => addFooter(a, t));
  if (K.u && STOCK_SHEETS.includes(K.cur) && masterProdIdx(row, K.cur) >= 0) addFooter('edit-prod', 'produk');
  if (K.u && isTrx() && hasRowIdx()) addFooter('show-inv', 'inv');
  if (hasRowIdx()) { if (K.u && !isDraft) addFooter('dup-row', 'duplikat'); if (!locked) addFooter('del-row', K.conf === 'del' ? 'yakin?' : 'hapus'); }
  renderNavFooters();
};

const renderList = isBulkEdit => {
  msg();
  const isPublicCatalog = !K.u && K.cur === 'produk', [pType, , op] = (!isBulkEdit && !isPublicCatalog) ? openParentOf() : [null], selTrx = !isBulkEdit && !isPublicCatalog && pType && K.parent?.type === pType && K.parent.open ? getActiveTrx() : null, cartTrx = selTrx ? { type: selTrx.t, id: trxIdOf(selTrx.t, selTrx.r), row: selTrx.r } : op, isCart = Boolean(pType && cartTrx), isPrinter = K.cur === 'printer' && !isBulkEdit && !isPublicCatalog;
  const bleMap = isPrinter ? new Map((bleSnap.printers.length ? bleSnap : SafePrinter.getState()).printers.map(p => [S2(p.id), p])) : null;
  if (isPrinter && bleSnap.status) msg(bleSnap.status);
  document.body.dataset.cart = isCart ? '1' : '0';
  if (isCart) {
    K.parent = { type: pType, id: cartTrx.id, open: true };
    const pIdx = (K.db[pType] || []).indexOf(cartTrx.row), publicHideTrxCols = !K.u ? ['idpenjualan', 'user', 'date', 'bayar', 'status'] : [], pFormCols = fvis(pType).filter(col => hasAccess(col, pType) && !publicHideTrxCols.includes(col)), locked = isLockedRow(pType, cartTrx.row);
    if (K.u) addFooter('back', '<');
    if (!locked) { if (K.u) addFooter('add-cart-item', '+barang'); addFooter('cart-save-trx', !K.u ? 'kirim pesanan' : 'simpan', pType); }
    renderFormBlock(pType, cartTrx.row, pIdx, pFormCols);
    if (locked) qForm().forEach(i => { i.readOnly = true; }); else if (K.u) addFooter('pay-pas', 'pas', pType);
    if (K.u && pType === 'penjualan') addFooter('show-nota', 'nota', pType);
    if (K.u) { addFooter('show-inv', 'inv', pType); addFooter('cicil', 'cicil', pType); }
    if (!locked) addFooter('cart-del-trx', K.conf === 'cart-del-trx' ? 'yakin?' : 'hapus', pType);
    dom.fb.hidden = false; const { cogs, pot } = calcItems(pType, cartTrx.id), net = trxNet(pType, cartTrx.row);
    msg(!K.u ? `total pesanan: Rp ${fmtNum(net)} (pending approve)` : `${locked ? '[LUNAS] ' : ''}total: ${fmtNum(net)}${hasAccess('profit', pType) ? ` | laba: ${fmtNum(pType === 'penjualan' ? (net - cogs) : (pot - net))}` : ''}`);
  }
  const c = cols(), vCols = isPublicCatalog ? ['namaproduk', 'hargajual'] : vis(), rows = K.db[K.cur] || [], matched = queryRows();
  const vIdxs = c.map((col, i) => vCols.includes(col) ? i : -1).filter(i => i !== -1), eff = vIdxs.length ? vIdxs : [0], imgI = cI(K.cur, 'foto') !== -1 ? cI(K.cur, 'foto') : cI(K.cur, 'foto_url'), cmsFotoI = K.cur === 'cms' ? cI('cms', 'foto') : -1, limit = Math.min(K.page * 25, matched.length);
  const addThumb = (parent, src, alt) => { parent.append(el('img', { src, alt })); };
  const listNodes = [];
  for (let m = 0; m < limit; m++) {
    const trg = matched[m], r = rows[trg] || [], rowDiv = el('div', { dataset: { idx: trg } }); rowDiv._row = r;
    if (isBulkEdit) {
      if (isLockedRow(K.cur, r)) rowDiv.textContent = rowDiv._text = r.join('|');
      else { rowDiv.contentEditable = 'plaintext-only'; if (!rowDiv.isContentEditable) rowDiv.contentEditable = 'true'; rowDiv.textContent = rowDiv._text = r.join('|'); }
    } else {
      if ((K.grid || isPublicCatalog) && imgI !== -1 && isSafeUrl(r[imgI])) addThumb(rowDiv, r[imgI], 'prod');
      if (cmsFotoI !== -1 && isSafeUrl(r[cmsFotoI])) { addThumb(rowDiv, r[cmsFotoI], 'cms'); rowDiv.append(' '); }
      let line = isPublicCatalog ? `${cV(r, 'produk', 'namaproduk') || '-'} ${fmtNum(cV(r, 'produk', 'hargajual'))}` : eff.map(i => (!r[i] || (K.cur === 'cms' && i === cmsFotoI)) ? '' : c[i] === 'idkontak' ? kontakName(r[i]) : c[i] === 'konten' ? String(r[i]).replace(/\s+/g, ' ').slice(0, 50) + '...' : r[i]).filter(Boolean).join(' ') || '-';
      if (isPrinter) { const bp = bleMap.get(S2(cV(r, 'printer', 'idprinter') || r[0])); line += ` [${bp?.connected ? 'ok' : bp?.hasSession ? 'siap' : 'aktivasi'}]`; }
      rowDiv.append(line);
    }
    listNodes.push(rowDiv);
  }
  dom.ls.replaceChildren(...listNodes);
  if (isBulkEdit) { addFooter('back', '<'); addFooter('save-bulk', 'simpan'); }
  else { if (isPrinter) { addFooter('ble-add', '+ ble'); if ((K.db.printer || []).length) addFooter('printer-test', 'uji'); } renderNavFooters(); }
  if (limit < matched.length) addFooter('more', 'lebih');
};

const renderNota = () => { msg(); dom.tape.textContent = K.receiptRaw; dom.tape.style.fontSize = K.isInv && K.receiptFont ? `${K.receiptFont}pt` : ''; addFooter('back', '<'); if (!K.isInv) addFooter('ble', 'cetak'); addFooter('print-browser', 'print'); addFooter('jpg', 'gambar'); renderNavFooters(); };
let _tempFotoUrl = '';
const updateFormThumb = inp => {
  if (!inp) return; const col = inp.dataset.col || '', val = (inp.value || '').trim(); let th = dom.fb.querySelector(`img[data-thumb-col="${CSS.escape(col)}"]`);
  if (val && (/foto/i.test(col) || isSafeUrl(val))) { if (!th) { th = el('img', { alt: '', dataset: { thumbCol: col } }); inp.insertAdjacentElement('afterend', th); } th.src = val; } else th?.remove();
  if (/foto/i.test(col) && getRoleRules().includes('wajibfoto')) { const sb = dom.ft.querySelector('[data-a="save-row"]'); if (sb) sb.disabled = !isSafeUrl(val); }
};
const showTempSelfie = url => {
  _tempFotoUrl = url;
  let th = dom.fb.querySelector('img[data-thumb-col="_selfie"]');
  if (isSafeUrl(url)) { if (!th) { th = el('img', { alt: '', dataset: { thumbCol: '_selfie' } }); dom.fb.append(th); } th.src = url; } else th?.remove();
  if (getRoleRules().includes('wajibfoto')) { const sb = dom.ft.querySelector('[data-a="save-row"]'); if (sb) sb.disabled = !isSafeUrl(url); }
};

const render = () => {
  K.row = hasRowIdx() ? K.db[K.cur]?.[K.idx] || null : null; dom.act.value = ''; dom.fb.replaceChildren(); dom.ft.replaceChildren(); dom.db.replaceChildren(); dom.ls.replaceChildren(); document.body.dataset.grid = K.grid ? '1' : '0'; document.body.dataset.cart = '0'; document.body.dataset.inv = K.v === 'nota' && K.isInv ? '1' : '0'; document.body.dataset.auth = K.u ? '1' : '0'; document.body.dataset.menu = K.v === 'menu' ? '1' : '0';
  if (!K.u) {
    if (K.v !== 'login' && K.v !== 'form' && !(K.v === 'list' && (K.cur === 'produk' || K.cur === 'produk_jual'))) { K.cur = 'produk'; K.v = 'list'; K.grid = true; }
    const isLoginView = K.v === 'login', isPublicForm = K.v === 'form' || K.idx !== null;
    dom.q.hidden = false; dom.h.hidden = isLoginView || isPublicForm; dom.tools.hidden = dom.db.hidden = dom.bn.hidden = true;
    ['menu', 'add'].forEach(a => { dom.h.querySelector(`[data-a="${a}"]`).hidden = true; });
    ['refresh', 'scan', 'pub-login'].forEach(a => { dom.h.querySelector(`[data-a="${a}"]`).hidden = false; });
    if (isLoginView || isPublicForm) { dom.fb.hidden = false; dom.ls.hidden = true; renderForm(); } else { dom.fb.hidden = true; dom.ls.hidden = false; document.body.dataset.grid = K.cur === 'produk' ? '1' : '0'; renderList(false); }
    syncHeaderButtons(); fitButtons(); return;
  }
  dom.q.hidden = false; dom.h.querySelector('[data-a="menu"]').hidden = false; dom.h.querySelector('[data-a="scan"]').hidden = false;
  const pubLoginBtn = dom.h.querySelector('[data-a="pub-login"]'); if (pubLoginBtn) pubLoginBtn.hidden = true;
  const isF = K.v === 'laci' || K.v === 'cms_detail' || K.idx !== null, m = K.v === 'menu' ? 'menu' : K.v === 'dash' ? 'dash' : K.v === 'nota' ? 'nota' : isF ? 'form' : K.v === 'edit' ? 'edit' : 'list';
  dom.h.hidden = m === 'form'; dom.tools.hidden = m !== 'list' && m !== 'edit'; dom.fb.hidden = m !== 'form'; dom.db.hidden = m !== 'dash'; dom.bn.hidden = m !== 'nota'; dom.ls.hidden = m !== 'list' && m !== 'edit';
  renderChrome();
  if (m === 'menu') {
    addFooter('back', '<');
    addFooter('json-in', 'json-in'); addFooter('json-out', 'json-out'); addFooter('push-gas', 'push-gas'); addFooter('pull-gas', 'pull-gas'); addFooter('clear-d1', 'clear-d1'); addFooter('del_skema', 'del_skema'); addFooter('set-tok', 'token'); addFooter('reset-db', 'reset'); addFooter('logout', 'keluar');
  }
  else if (m === 'dash') renderDash(); else if (m === 'nota') renderNota(); else if (m === 'form') renderForm(); else renderList(m === 'edit');
  syncHeaderButtons(); fitButtons();
};

const importJsonBackup = text => {
  try {
    const j = JSON.parse(text); if (!j?.db || typeof j.db !== 'object') return msg('json salah');
    Object.entries(j.db).forEach(([sh, rows]) => { if (Array.isArray(rows)) { K.db[sh] = dedupeRows(rows); rows.forEach(r => save(r, sh, 2)); } });
    applyData(); persist(); syn(); render(); msg('json-in ok');
  } catch { msg('json gagal'); }
};

const saveRecord = (sh, idx) => {
  if (_submitting) return;
  if (!hasAccess(sh) || !hasAccess('save-row', sh)) return msg('ditolak');
  if (idx >= 0 && (!K.db[sh]?.[idx] || !isUserVisible(K.db[sh][idx], sh))) return msg('ditolak');
  if (idx >= 0 && isLockedRow(sh, K.db[sh][idx])) return msg('terkunci');
  _submitting = true;
  try {
    const c = cols(sh), oldRow = idx >= 0 && K.db[sh]?.[idx] ? K.db[sh][idx].slice() : null, row = Object.assign(new Array(c.length).fill(''), (oldRow || []).slice(0, c.length)), bypassAdd = idx === -1 && ['produk', 'kas'].includes(sh);
    if (idx === -1 && K.prefill) c.forEach((col, ci) => { if (K.prefill[col] != null && (bypassAdd || hasAccess(col, sh))) row[ci] = String(K.prefill[col]); });
    if (!K.u && sh === 'penjualan') {
      const pubVals = Object.fromEntries([...dom.fb.querySelectorAll('[data-pub]')].map(el => [el.dataset.pub, el.value.trim()])), cleanHp = normHp(pubVals.hp || '');
      if (!pubVals.nama) return msg('nama wajib'); if (!cleanHp) return msg('hp wajib');
      const kontakId = upsertPublicKontak(pubVals.nama, pubVals.alamat || '', cleanHp), kontakIdx = c.indexOf('idkontak'), catIdx = c.indexOf('catatan');
      if (kontakIdx !== -1 && kontakId) row[kontakIdx] = kontakId; if (catIdx !== -1) row[catIdx] = pubVals.catatan || '';
    } else {
      qForm().forEach(inp => {
        const col = inp.dataset.col, ci = c.indexOf(col);
        if (!K.u && sh === 'produk_jual' && ['idproduk', 'namaproduk', 'hargajual'].includes(col)) return;
        if (ci !== -1 && (bypassAdd || hasAccess(col, sh))) row[ci] = col === 'idkontak' ? resolveKontakId(inp.value) : col === 'hp' ? normHp(inp.value) : inp.value.trim();
      });
    }
    const cabI = c.indexOf('cabang'), uCab = getUserCabang(); if (cabI !== -1 && !row[cabI] && uCab) row[cabI] = uCab;
    if (sh !== 'produk' && c.some(k => ['idproduk', 'namaproduk'].includes(k))) { const mp = findMasterProd(row, sh); if (mp) ['idproduk', 'namaproduk', 'hargabeli', 'hargajual'].forEach(k => { const ci = c.indexOf(k); if (ci !== -1 && !row[ci]) row[ci] = cV(mp, 'produk', k); }); }
    if (sh === 'skema') { row[0] = S2(row[0]); if (!row[0]) return msg('sheet wajib'); [1, 2, 3, 4].forEach(i => { row[i] = String(row[i] || '').split(',').map(S2).filter(Boolean).join(','); }); if (row[5] !== undefined) row[5] = tpStr(parseTp(row[5])); if (!row[1]) return msg('kolom wajib'); }
    if (sh === 'tema') { row[0] = S2(row[0]); if (!row[0]) return msg('idtema wajib'); }
    if (row[0] && (K.db[sh] || []).some((r, i) => i !== idx && S2(r[0]) === S2(row[0]))) return msg('duplikat');
    const rules = getRoleRules(), valOf = k => row[c.indexOf(k)] || '', geoCol = c.find(k => GEO_RE.test(k)), fotoCol = c.find(k => /foto/i.test(k));
    if (sh === 'roles' && !valOf('hide')) return msg('hide wajib');
    if (c.includes('qty') && N(valOf('qty')) <= 0) return msg('qty > 0');
    if (c.includes('hargabeli') && c.includes('hargajual')) { const hb = N(valOf('hargabeli')), hj = N(valOf('hargajual')); if (hb > 0 && !(hb * 1.02 < hj)) return msg('rugi'); }
    if (rules.includes('wajibkoordinat') && geoCol && !valOf(geoCol)) return msg('gps wajib');
    if (rules.includes('wajibfoto') && ((fotoCol && (!valOf(fotoCol) || !isSafeUrl(valOf(fotoCol)))) || (!fotoCol && sh === 'absen' && !isSafeUrl(_tempFotoUrl)))) return msg('foto wajib');
    if (rules.includes('wajibkontak') && c.includes('idkontak') && !valOf('idkontak')) return msg('kontak wajib');
    if (rules.includes('wajibabsen') && ['penjualan', 'kas', 'pembelian'].includes(sh) && !todayAbsen().some(a => ['masuk', 'pulang'].includes(S2(cV(a, 'absen', 'tipe'))))) return msg('absen dulu');
    if (sh === 'absen') {
      const aErr = checkAbsenRule(valOf('tipe'), geoCol ? valOf(geoCol) : _absenGps); if (aErr) return msg(aErr);
      _tempFotoUrl = '';
      if (idx === -1 && todayAbsenRow()) {
        upsertTodayAbsen(valOf('tipe'), { jam: (S2(valOf('tipe')) === 'pulang' ? valOf('jampulang') : valOf('jammasuk')) || nowTime(), koordinat: geoCol ? valOf(geoCol) : _absenGps, foto: fotoCol ? valOf(fotoCol) : '', catatan: valOf('catatan') });
        persist(); K.prefill = K.conf = null; return go('list', 'absen');
      }
    }
    if (K.u && rules.includes('wajibstok') && ['produk_jual', 'ecer'].includes(sh)) { const pRow = findMasterProd(row, sh), same = oldRow && S2(cV(oldRow, sh, 'idproduk')) === S2(valOf('idproduk')), need = N(valOf('qty')) - (same ? N(cV(oldRow, sh, 'qty')) : 0); if (pRow && need > Z(cV(pRow, 'produk', 'stok'))) return msg('stok kurang'); }
    const [pType, fk] = parentRel(sh), pId = pType ? (valOf(fk) || (K.parent?.type === pType ? K.parent.id : '') || getOpenTrx(pType)?.id || '') : null;
    if (pType && idx === -1) {
      const targetPId = pId || genId(); K.parent = { type: pType, id: targetPId, open: true }; const pRows = ensureSheet(pType);
      if (!pRows.some(r => S2(trxIdOf(pType, r)) === S2(targetPId))) { const newP = buildRow(pType, { [`id${pType}`]: targetPId, date: today(), user: actorUser(), cabang: uCab, status: !K.u ? 'pending' : 'draft' }); pRows.push(newP); save(newP, pType, 2); }
      const fkI = c.indexOf(fk); if (fkI !== -1 && !row[fkI]) row[fkI] = targetPId;
    }
    if (!row[0]) row[0] = genId();
    if (isTrx(sh)) {
      const sI = cI(sh, 'status'), net = trxNet(sh, row), paid = paidOf(sh, row), kId = cV(row, sh, 'idkontak');
      if (sI > -1) row[sI] = statusFor(net, paid, kId);
      if (K.u && (row[sI] === 'piutang' || (net > 0 && paid < net)) && cI(sh, 'idkontak') !== -1 && !kId) return msg('kontak wajib');
    }
    if (idx === -1) { syncMasterProduk(sh, null, row); K.db[sh].push(row); save(row, sh, 2); }
    else if (idx >= 0) { syncMasterProduk(sh, oldRow, row); if (oldRow && S2(oldRow[0]) !== S2(row[0])) save(oldRow, sh, 0); K.db[sh][idx] = row; save(row, sh, 1); }
    K.db[sh] = dedupeRows(K.db[sh]);
    if (sh === 'printer') { if (S2(valOf('aktif')) === 'ya') { setActivePrinterForRole(S2(valOf('role')), row[0]); SafePrinter.pilih(row[0]).catch(() => {}); } syncPrinterRows(); }
    if (sh === 'tema') { if (S2(valOf('aktif')) === 'ya') { setActiveTemaRow(row[0]); applyTheme(row[0]); } else applyTheme(); }
    if (sh === 'skema') { if (oldRow?.[0] && oldRow[0] !== row[0]) dropDynamicSheet(S2(oldRow[0])); applySchemaTable(); syn(); }
    if (pType && (pId || K.parent?.id)) syncTrx(pType, false, pId || K.parent?.id);
    if (isTrx(sh) && trxIdOf(sh, row)) { syncTrx(sh, true, trxIdOf(sh, row)); if (!K.u || !isOpenStatus(cV(row, sh, 'status'))) K.parent = null; }
    if (sh === 'cicil' && cV(row, 'cicil', 'idpenjualan')) syncTrx('penjualan', true, cV(row, 'cicil', 'idpenjualan'));
    persist(); K.prefill = K.conf = null;
    if (!K.u && sh === 'penjualan') { K.parent = null; go('list', 'produk', '', null, true); msg(`pesanan #${trxIdOf('penjualan', row)} terkirim (pending approve)`); }
    else if (K.u && sh === 'penjualan' && trxIdOf(sh, row)) { K.isInv = false; K.receiptFont = 0; K.receiptRaw = formatNota(trxIdOf(sh, row)); setView('nota', null); render(); }
    else if (sh === 'pembelian' || pType) go('list', 'produk', '', null, true);
    else go('list', sh);
  } finally { _submitting = false; }
};

const authField = f => (dom.fb.querySelector(`[data-f="${f}"]`)?.value || '').trim(), findUser = u => K.db.users?.find(r => S2(r[0]) === u);
let authBusy = false;
const withUser = async (u, fn) => { if (authBusy) return; authBusy = true; try { if (!findUser(u)) await syn(); if (!K.u) fn(findUser(u)); } finally { authBusy = false; } };
const addUser = (u, role, pw) => { const row = userRow(u, role, pw); ensureSheet('users').push(row); save(row, 'users', 2); };
const finishAuth = u => { K.u = L.u = u; K.parent = null; K.hist = []; clearAcDom(); syncPrinterRows(); persist(); go('dash', K.cur, '', null, K.grid, true); syn(); msg(); };
const actions = {
  eye: b => { const i = b.previousElementSibling; if (i) i.type = i.type === 'password' ? 'text' : 'password'; },
  closemsg: () => { K.conf = null; msg(); },
  'pub-login': () => { K.v = K.v === 'login' ? 'list' : 'login'; K.cur = 'produk'; K.idx = null; msg(); render(); },
  'pub-catalog': () => { K.cur = 'produk'; K.v = 'list'; K.idx = null; K.grid = true; msg(); render(); },
  'nav-pending': () => { if (!hasAccess('penjualan')) return; K.page = 1; go('list', 'penjualan', ''); dom.q.value = 'pending'; render(); },
  refresh: async () => {
    msg('sedang sync...');
    const ok = await syn().catch(() => false);
    let sheetVer = {}; try { sheetVer = JSON.parse(L.sheetVs || '{}'); } catch {}
    const gasRes = await callUrl(APP_HARD.gasUrl, { a: 'pull_sheet_delta', reqs: K.shs.map((sh, i) => ({ t: i, since: sheetVer[sh] || '' })), tn: K.shs, trim: 1, u: actorUser() }, false).catch(() => null);
    let sheetPulled = false;
    if (gasRes?.ok && Array.isArray(gasRes.results)) {
      const pushBatch = [];
      gasRes.results.forEach(x => {
        const name = K.shs[x?.t]; if (!name || x?.unchanged || !x?.v) return;
        sheetVer[name] = x.v; if (!K.cols[name] && x.cols?.length) K.cols[name] = x.cols;
        const got = remapRows(x.r || [], x.cols, K.cols[name]);
        if (got.length) {
          const map = new Map((K.db[name] || []).map(r => [S2(r[0]), r]));
          got.forEach(r => { map.set(S2(r[0]), r); pushBatch.push({ i: makeMutId(), tn: name, y: 1, r }); });
          map.delete(''); K.db[name] = [...map.values()]; sheetPulled = true;
        }
      });
      L.sheetVs = JSON.stringify(sheetVer);
      if (sheetPulled && pushBatch.length && navigator.onLine) await callUrl(APP_HARD.d1Url, { a: 'push', m: pushBatch, tn: K.shs, cols: K.cols, u: actorUser(), fromSheet: true }).catch(() => {});
    }
    applySchemaTable(); applyTheme(); persist(); render(); msg(ok || sheetPulled ? (SafeSync.isGasMode() ? 'cadangan' : 'ok') : (dom.msg.textContent || 'gagal'));
  },
  'set-tok': () => { if (hasAccess('set-tok')) openTokenBox(); },
  'save-tok': () => { const v = (dom.fb.querySelector('[data-tok-inp]')?.value || '').trim(); try { v ? (L.syncTok = v) : L.removeItem('syncTok'); } catch {} dom.fb.replaceChildren(); dom.fb.hidden = K.v !== 'form'; msg('token ok'); syn(); },
  'cancel-tok': () => { dom.fb.replaceChildren(); dom.fb.hidden = K.v !== 'form'; msg(); },
  'json-in': () => { if (hasAccess('json-in')) dom.fJson.click(); },
  'json-out': () => { if (!hasAccess('json-out')) return; dl(JSON.stringify({ app: 'AIZA', date: nowLoc(), db: K.db, cols: K.cols, vis: K.vis, fvis: K.fvis, dl: K.dl, tp: K.tp }), `aiza_backup_${today()}.json`, 'application/json'); msg('json ok'); },
  'push-gas': async () => { if (!hasAccess('push-gas')) return; if (K.conf !== 'push-gas') { K.conf = 'push-gas'; return msg('push sheet?'); } K.conf = null; msg('sedang sync...'); await syn(false, true).catch(() => false); const res = await callUrl(APP_HARD.gasUrl, { a: 'push_all', db: K.db, cols: K.cols, tn: K.shs, u: actorUser() }, false); msg(res?.ok ? 'push ok' : 'push gagal'); },
  'pull-gas': async () => {
    if (!hasAccess('pull-gas')) return;
    if (K.conf !== 'pull-gas') { K.conf = 'pull-gas'; return msg('pull sheet?'); }
    K.conf = null; msg('sedang sync...');
    if (!(await syn(true))) {
      const dump = await callUrl(APP_HARD.gasUrl, { a: 'dump_all', tn: K.shs, cols: K.cols, u: actorUser() }, false);
      if (!dump?.ok || !dump.db) return msg('pull gagal');
      Object.entries(dump.db).forEach(([sh, rows]) => { if (Array.isArray(rows)) { if (Array.isArray(dump.cols?.[sh]) && dump.cols[sh].length) K.cols[sh] = dump.cols[sh]; K.db[sh] = dedupeRows(rows); } });
      applySchemaTable(); applyTheme(); persist();
    }
    render(); msg('pull ok');
  },
  'clear-d1': async () => {
    if (!hasAccess('clear-d1')) return;
    if (K.conf !== 'clear-d1') { K.conf = 'clear-d1'; return msg('hapus semua d1?'); }
    K.conf = null; msg('hapus d1...');
    const res = await callUrl(APP_HARD.d1Url, { a: 'clear-d1', u: actorUser() });
    if (res?._unauth) return msg('token salah');
    if (!res?.ok) return msg('clear d1 gagal');
    ['vs', 'gasDirty', 'apex_d1_outbox'].forEach(k => { try { L.removeItem(k); } catch {} });
    L.vs = '[]'; msg('clear d1 ok');
  },
  del_skema: async () => {
    if (!hasAccess('del_skema')) return;
    if (K.conf !== 'del_skema') { K.conf = 'del_skema'; return msg('hapus skema/roles/users?'); }
    K.conf = null; msg('hapus sheet...');
    const res = await callUrl(APP_HARD.gasUrl, { a: 'del_skema', u: actorUser() }, false);
    if (res?._unauth) return msg('token salah');
    if (!res?.ok) return msg('hapus gagal');
    try { L.removeItem('sheetVs'); } catch {}
    msg('del_skema ok');
  },
  laci: () => { if (!hasAccess('laci')) return; setView('laci', null); render(); }, 'laci-reset': () => { K.laci = {}; render(); },
  'print-label': async () => {
    if (!hasRowIdx() || K.cur !== 'produk') return;
    const r = K.db.produk[K.idx] || [], st = getStore(), id = cV(r, 'produk', 'idproduk') || r[0] || '', nm = cV(r, 'produk', 'namaproduk') || '-', hj = fmtNum(cV(r, 'produk', 'hargajual'));
    try { await SafePrinter.cetakTeksOtomatis(`${st.name}\n--------------------------------\n${nm}\nRp ${hj}\nKode: ${id}\n--------------------------------`); msg('cetak ok'); } catch (e) { if (e?.name !== 'NotFoundError') msg('cetak gagal'); }
  },
  'ble-add': async () => { try { const e = await SafePrinter.tambah(); savePrinterRow(e.id, e.name, true); syncPrinterRows(); } catch (e) { if (e?.name !== 'NotFoundError') msg('ble gagal'); } },
  'printer-test': async () => { try { await SafePrinter.cetakTeksOtomatis(`${getStore().name}\nTES CETAK OK\n${today()} ${nowTime()}`); msg('cetak ok'); } catch (e) { if (e?.name !== 'NotFoundError') msg('cetak gagal'); } },
  ble: async () => { try { await SafePrinter.cetakTeksOtomatis(K.receiptRaw || dom.tape.textContent); msg('cetak ok'); } catch (e) { if (e?.name !== 'NotFoundError') msg('cetak gagal'); } },
  'print-browser': () => W.print(),
  jpg: () => SafePrintHelper.exportTapePng(K.receiptRaw || dom.tape.textContent, K.isInv, today(), (u, name) => triggerLink(u, name, true)),
  'show-nota': () => { const t = getActiveTrx(); if (!t || t.t !== 'penjualan') return; K.isInv = false; K.receiptFont = 0; K.receiptRaw = formatNota(trxIdOf('penjualan', t.r)); setView('nota', null); render(); },
  'show-inv': () => {
    const t = getActiveTrx() || (isTrx() && hasRowIdx() ? { t: K.cur, r: K.db[K.cur][K.idx] } : null); if (!t) return;
    const inv = buildInvoiceData(t.t, trxIdOf(t.t, t.r)); if (!inv) return;
    K.isInv = true; K.receiptFont = inv.fontPt; K.receiptRaw = inv.text; setView('nota', null); render();
  },
  'pay-pas': () => { const t = getActiveTrx(); if (!t) return; const bInp = qForm('bayar'); if (bInp) bInp.value = String(trxNet(t.t, t.r)); },
  cicil: () => { const t = getActiveTrx(); if (!t || t.t !== 'penjualan' || !hasAccess('cicil')) return; K.prefill = { idpenjualan: trxIdOf('penjualan', t.r), idkontak: cV(t.r, 'penjualan', 'idkontak'), date: today(), user: actorUser() }; go('form', 'cicil', '', -1); },
  login: () => { const u = S2(authField('user')), p = authField('password'); if (!u) return msg('user wajib'); return withUser(u, f => { if (f) { const pw = cV(f, 'users', 'password'); if (pw && pw !== p) return msg('sandi salah'); finishAuth(f[0]); } else if (!K.db.users?.length && u === 'admin') { addUser('admin', 'admin', 'admin'); finishAuth('admin'); } else msg('tidak ada'); }); },
  reg: () => { const u = S2(authField('user')), p = authField('password'); if (!u) return msg('user wajib'); return withUser(u, f => { if (f) return msg('sudah ada'); addUser(u, 'user', p); finishAuth(u); }); },
  back: () => {
    stopScan(); K.prefill = K.conf = null; const p = K.hist.pop();
    if (p) { K.cur = p.cur; K.slice = p.slice || ''; K.grid = p.grid; K.parent = p.parent; K.isInv = p.isInv; K.receiptRaw = p.receiptRaw; K.receiptFont = p.receiptFont; setView(p.v, p.idx, true); persist(); return render(); }
    if (!K.u) return go('list', (K.v === 'form' && K.cur === 'produk_jual' && hasDraftItems('penjualan')) ? 'produk_jual' : 'produk', '', null, !(K.v === 'form' && K.cur === 'produk_jual' && hasDraftItems('penjualan')), true);
    if (K.parent) { K.parent = null; persist(); }
    if (K.v !== 'dash') go('dash', K.cur, '', null, K.grid, true);
  },
  menu: () => { if (K.v === 'menu') return actions.back(); setView('menu', null); render(); },
  theme: el => {
    const list = themeRows().map(r => S2(cV(r, 'tema', 'idtema') || r[0])).filter(Boolean);
    const next = el?.tagName === 'SELECT' ? S2(el.value) : list[(list.indexOf(getActiveTema().id) + 1) % list.length] || 'singularity';
    applyTheme(next);
    if (isAdmin() && K.db.tema?.length) { setActiveTemaRow(next); persist(); }
    render();
  },
  'df-today': () => { K.df.from = K.df.to = today(); persist(); render(); }, 'df-clear': () => { K.df = { u: '', from: '', to: '', kat: '' }; persist(); render(); },
  absen: b => quickAbsen(b.dataset.t || 'masuk'), 'v-dash': () => go('dash'), 'v-kas': () => { if (hasAccess('kas')) { ensureSheet('kas'); go('form', 'kas', '', -1); } }, 'v-shop': () => { if (hasAccess('produk')) go('list', 'produk', '', null, true); },
  'v-jual': () => { if (hasAccess('produk_jual')) { const op = getOpenTrx('penjualan'); if (op) K.parent = { type: 'penjualan', id: op.id, open: true }; go('list', 'produk_jual', '', null, false); } },
  'v-beli': () => { if (hasAccess('produk_beli')) { const op = getOpenTrx('pembelian'); if (op) K.parent = { type: 'pembelian', id: op.id, open: true }; go('list', 'produk_beli', '', null, false); } },
  'save-row': () => saveRecord(K.cur, K.idx), 'cart-save-trx': () => { const t = getActiveTrx(); if (t) saveRecord(t.t, t.idx); },
  'cart-del-trx': () => { const t = getActiveTrx(); if (!t || !hasAccess('cart-del-trx', t.t) || !isUserVisible(t.r, t.t)) return; if (isLockedRow(t.t, t.r)) return msg('terkunci'); if (K.conf !== 'cart-del-trx') { K.conf = 'cart-del-trx'; return render(); } dropTrxDeps(t.t, trxIdOf(t.t, t.r)); dropRows(t.t, r => r === t.r); K.parent = K.conf = null; persist(); syn(); go('list', 'produk', '', null, true); },
  'add-cart-item': () => { if (!K.u) return go('list', 'produk', '', null, true); go('form', K.cur, K.slice, -1); }, 'edit-cms': () => { setView('form', K.idx); render(); },
  'dl-cms-file': () => { const r = K.db.cms?.[K.idx] || [], data = cV(r, 'cms', 'file'), judul = cV(r, 'cms', 'judul') || 'berkas'; if (data) /^https?:\/\//i.test(data) ? triggerLink(data) : /^data:/i.test(data) ? triggerLink(data, judul.replace(/\s+/g, '_')) : dl(data, `${judul}.txt`); },
  nav: b => { if (hasAccess(b.dataset.s)) { K.page = 1; go('list', b.dataset.s, b.dataset.slice || ''); } }, add: () => { if (!NO_ADD.includes(K.cur) && hasAccess('add', K.cur)) go('form', K.cur, K.slice, -1); },
  'edit-prod': () => { const pi = masterProdIdx(hasRowIdx() ? K.db[K.cur]?.[K.idx] : null, K.cur); if (pi >= 0) go('form', 'produk', '', pi); },
  'kontak-trx': () => { if (hasRowIdx()) applyKontakToTrx(K.db.kontak?.[K.idx]); },
  'jual-prod': () => { if (hasRowIdx()) openProdForm(K.db.produk[K.idx], 'produk_jual'); }, 'beli-prod': () => { if (hasRowIdx()) openProdForm(K.db.produk[K.idx], 'produk_beli'); }, 'ecer-prod': () => { if (hasRowIdx()) openProdForm(K.db.produk[K.idx], 'ecer'); },
  'del-row': () => {
    if (!hasAccess('del-row', K.cur)) return;
    const target = hasRowIdx() ? K.db[K.cur][K.idx] : null; if (!target || !isUserVisible(target, K.cur)) return; if (isLockedRow(K.cur, target)) return msg('terkunci');
    if (K.conf !== 'del') { K.conf = 'del'; return render(); }
    const id = isTrx() ? trxIdOf(K.cur, target) : (K.cur === 'kontak' ? (cV(target, 'kontak', 'idkontak') || target[0]) : target[0]), [pType, fk] = parentRel(K.cur), pid = pType ? (cV(target, K.cur, fk) || K.parent?.id) : null, delCicilJual = K.cur === 'cicil' ? cV(target, 'cicil', 'idpenjualan') : null;
    dropRows(K.cur, r => r === target);
    if (K.cur === 'printer' && id) { SafePrinter.hapus(id); syncPrinterRows(); }
    if (K.cur === 'tema') { if (!K.db.tema?.length) seedDefaults(); applyTheme(); }
    if (K.cur === 'skema') { dropDynamicSheet(S2(id)); applySchemaTable(); syn(); }
    if (isTrx() && id) dropTrxDeps(K.cur, id);
    if (K.cur === 'kontak' && id) ['penjualan', 'pembelian', 'cicil'].forEach(sh => { const ki = cI(sh, 'idkontak'); if (ki !== -1) (K.db[sh] || []).forEach(r => { if (S2(r[ki]) === S2(id)) { r[ki] = ''; save(r, sh, 1); } }); });
    if (pType && pid) {
      const rem = (K.db[K.cur] || []).some(r => S2(cV(r, K.cur, fk)) === S2(pid)) || (pType === 'penjualan' && (K.db.cicil || []).some(c => S2(cV(c, 'cicil', 'idpenjualan')) === S2(pid)));
      if (!rem) { dropRows(pType, r => S2(trxIdOf(pType, r)) === S2(pid)); if (K.parent?.type === pType && S2(K.parent.id) === S2(pid)) K.parent = null; if (!K.u) { persist(); return go('list', 'produk', '', null, true); } }
      else syncTrx(pType, false, pid);
    }
    if (delCicilJual) syncTrx('penjualan', true, delCicilJual);
    persist(); go('list');
  },
  'dup-row': () => { if (hasRowIdx()) { const old = (K.db[K.cur][K.idx] || []).slice(); K.prefill = Object.fromEntries(cols().map((col, i) => [col, i === 0 ? genId() : (old[i] || '')])); setView('form', -1); render(); } },
  'reset-db': async () => {
    if (!hasAccess('reset-db')) return;
    if (!String(K.conf).startsWith('reset')) { K.conf = 'reset-db'; return msg('reset?'); }
    const forced = K.conf === 'reset-force'; K.conf = null; msg('sedang reset...');
    if (!forced && (await idbRead('mut')).length) { K.conf = 'reset-force'; return msg('belum kirim!'); }
    await Promise.all(['kv', 'mut'].map(st => idbWrite(st, s => s.clear())));
    K.shs.forEach(s => { K.db[s] = []; });
    ['vs', 'sheetVs', 'gasDirty', 'apex_d1_outbox', 'theme', 'themeCfg'].forEach(k => { try { L.removeItem(k); } catch {} });
    document.cookie.split(';').forEach(c => { const name = c.split('=')[0].trim(); if (name) document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`; });
    L.vs = '[]';
    applySchemaTable(); seedDefaults(); applyTheme(); persist(); render(); msg('reset lokal ok');
  },
  'save-bulk': () => {
    if (_submitting || !hasAccess('edit', K.cur)) return;
    _submitting = true;
    try {
      const n = cols().length, rows = K.db[K.cur], edits = [];
      for (const div of dom.ls.querySelectorAll('[data-idx]')) {
        if (div.textContent === div._text) continue;
        const i = idxOfRow(K.cur, div._row), row = Object.assign(new Array(n).fill(''), div.textContent.split('|').map(s => s.trim()).slice(0, n));
        if (i < 0) return msg('berubah'); if (!isUserVisible(rows[i], K.cur)) return msg('ditolak'); if (isLockedRow(K.cur, rows[i])) return msg('terkunci'); if (!row[0]) return msg('id wajib'); edits.push({ i, row });
      }
      const next = rows.slice(); edits.forEach(e => next[e.i] = e.row); if (new Set(next.map(r => S2(r[0]))).size !== next.length) return msg('duplikat');
      const ids = new Set(next.map(r => S2(r[0]))); edits.forEach(e => { if (!ids.has(S2(rows[e.i][0]))) save(rows[e.i], K.cur, 0); }); edits.forEach(e => save(e.row, K.cur, 1));
      K.db[K.cur] = next; if (K.cur === 'skema') applySchemaTable(); if (K.cur === 'tema') applyTheme(); if (K.cur === 'printer') syncPrinterRows(); persist(); syn(); go('list');
    } finally { _submitting = false; }
  },
  grid: () => { K.grid = !K.grid; render(); }, dir: () => { K.dir = -K.dir; K.page = 1; render(); }, more: () => { K.page++; render(); },
  logout: () => { K.u = L.u = ''; K.cur = 'produk'; K.v = 'list'; K.grid = true; K.parent = null; K.hist = []; clearAcDom(); persist(); render(); },
  cam: () => dom.fCam.click(), pic: () => dom.fImg.click(), 'doc-upload': () => dom.fDoc.click(),
  gimg: () => { const q = qForm('namaproduk')?.value || qForm('nama')?.value || dom.q.value || ''; if (q) triggerLink('https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(q)); },
  navigasi: () => { const loc = (qForm(GEO_RE)?.value || '').trim(); if (loc) /Android|iPhone|iPad/i.test(navigator.userAgent) ? (location.href = `geo:${loc}?q=${encodeURIComponent(loc)}`) : triggerLink(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(loc)}`); },
  gps: () => fillGps(qForm(GEO_RE)), 'ft-more': selectEl => { const targetButton = selectEl._targets?.[parseInt(selectEl.value, 10)]; selectEl.value = ''; if (targetButton?.dataset.a) actions[targetButton.dataset.a]?.(targetButton); },
  'sh-sel': el => { K.parent = null; K.page = 1; K.sort = 0; K.dir = 1; go('list', el.value); if (el.value === 'printer') syncPrinterRows(); }, 'st-sel': el => { K.sort = parseInt(el.value, 10) || 0; K.page = 1; render(); },
  'act-sel': el => {
    const a = el.value; el.value = ''; if (!a || !hasAccess(a, K.cur)) return;
    if (a === 'edit') { setView(K.v === 'edit' ? 'list' : 'edit', null); render(); }
    else if (a === 'tsv') { const esc = v => `"${String(v ?? '').replace(/[\r\n\t]+/g, ' ').replace(/"/g, '""')}"`; dl('\uFEFF' + [cols().map(esc).join(';'), ...(K.db[K.cur] || []).filter(r => isUserVisible(r, K.cur)).map(r => r.map(esc).join(';'))].join('\r\n'), `${K.cur}_${today()}.csv`, 'text/csv;charset=utf-8'); }
    else if (a === 'imp') dom.fImp.click();
    else if (a === 'clear') {
      const idxs = queryRows(); if (!idxs.length) return msg('kosong'); const token = 'clear:' + K.cur + idxs.join(); if (K.conf !== token) { K.conf = token; return msg(`hapus ${idxs.length}?`); }
      const delSet = new Set(idxs.map(i => K.db[K.cur][i]).filter(r => r && !isLockedRow(K.cur, r))); if (!delSet.size) return msg('terkunci');
      delSet.forEach(r => { const id = isTrx() ? trxIdOf(K.cur, r) : ''; if (isTrx() && id) dropTrxDeps(K.cur, id); }); dropRows(K.cur, r => delSet.has(r));
      if (K.cur === 'skema') { delSet.forEach(r => dropDynamicSheet(S2(r[0]))); applySchemaTable(); } if (K.cur === 'tema') { if (!K.db.tema?.length) seedDefaults(); applyTheme(); } if (K.cur === 'printer') syncPrinterRows();
      const [pType, fk] = parentRel(K.cur); if (pType && K.parent?.id) { const rem = (K.db[K.cur] || []).some(r => S2(cV(r, K.cur, fk)) === S2(K.parent.id)); if (!rem) { dropRows(pType, r => S2(trxIdOf(pType, r)) === S2(K.parent.id)); K.parent = null; } else syncTrx(pType, false, K.parent.id); }
      K.conf = null; persist(); syn(); render();
    }
  },
  scan: startScan, 'stop-scan': stopScan
};

document.addEventListener('error', e => { if (e.target?.tagName === 'IMG') e.target.remove(); }, true);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) { if (b.tagName === 'SELECT') return; const a = b.dataset.a; if (!['del-row', 'cart-del-trx', 'act-sel', 'reset-db', 'push-gas', 'pull-gas', 'clear-d1', 'del_skema'].includes(a) && K.conf) { K.conf = null; msg(); } return actions[a]?.(b, e); }
  const r = e.target.closest('#list>[data-idx]');
  if (r && K.v === 'list' && K.idx === null) {
    const idx = idxOfRow(K.cur, r._row); if (idx < 0) return render();
    if (K.cur === 'cms') { setView('cms_detail', idx); return render(); }
    if (K.cur === 'produk') return openProdForm(K.db.produk[idx] || []);
    if (isTrx() && K.db[K.cur]?.[idx]) { const tType = K.cur; K.parent = { type: tType, id: trxIdOf(tType, K.db[tType][idx]), open: true }; return go('list', childOf(tType), '', null, false); }
    setView('form', idx); render();
  }
});
document.addEventListener('input', e => {
  const t = e.target, val = t.value; if (t.tagName !== 'INPUT') return;
  if (t.dataset.col || t.dataset.pub) {
    if (t.dataset.col) updateFormThumb(t); fillAc(t);
    if (t.dataset.col && ['idproduk', 'namaproduk'].includes(t.dataset.col) && K.cur !== 'produk') {
      const entry = lookupProdEntry(t.dataset.col === 'idproduk' ? val : '', t.dataset.col === 'namaproduk' ? val : '');
      if (entry?.r) { const f = entry.r, pf = prefillProd(f); if (K.idx === -1) K.prefill = Object.assign(K.prefill || {}, { idproduk: pf.idproduk, namaproduk: pf.namaproduk, hargabeli: pf.hargabeli, hargajual: pf.hargajual }); qForm().forEach(el => { if (['idproduk', 'namaproduk', 'hargabeli', 'hargajual'].includes(el.dataset.col)) { const fi = cI('produk', el.dataset.col); if (fi !== -1) el.value = f[fi] || ''; } }); }
    }
  } else if (t.dataset.df) {
    const pos = t.selectionStart, dfKey = t.dataset.df; K.df[dfKey] = val;
    scheduleFilter(150, () => { const curInp = dom.db.querySelector(`[data-df="${CSS.escape(dfKey)}"]`); if (curInp) { curInp.focus(); if (typeof pos === 'number') try { curInp.setSelectionRange(pos, pos); } catch {} } });
  } else if (t.id === 'q') {
    if (K.v === 'menu') { const qm = S2(val); dom.ft.querySelectorAll('[data-a]').forEach(el => { el.hidden = qm && !el.textContent.toLowerCase().includes(qm); }); } else { K.page = 1; scheduleFilter(120); }
  }
});
W.addEventListener('resize', () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitButtons); });

document.addEventListener('change', e => {
  const t = e.target; if (t.dataset.col === 'idkontak') t.value = resolveKontakId(t.value); else if (t.dataset.col === 'hp' || t.dataset.pub === 'hp') t.value = normHp(t.value);
  if (t.dataset.a && actions[t.dataset.a]) actions[t.dataset.a](t);
  const file = t.files?.[0]; if (!file) return;
  if (t === dom.fCam || t === dom.fImg || t === dom.fDoc) {
    const isDoc = t === dom.fDoc, trgCol = isDoc ? 'file' : 'foto', tInp = qForm(trgCol) || qForm(new RegExp(trgCol, 'i')), jInp = isDoc ? qForm(/judul|nama/i) : null;
    if (jInp && !jInp.value) jInp.value = file.name;
    if (isDoc) {
      SafeCam.readAsDataUrl(file, dataUrl => { if (tInp) { tInp.value = dataUrl; updateFormThumb(tInp); } });
    } else {
      SafeCam.compressImageFile(file, url => {
        if (tInp) { tInp.value = url; updateFormThumb(tInp); }
        else if (K.cur === 'absen') showTempSelfie(url);
      });
    }
  } else if (t === dom.fJson) SafeCam.readAsText(file, importJsonBackup);
  else if (t === dom.fImp) SafeCam.readAsText(file, text => {
    if (!hasAccess('imp', K.cur)) return;
    if (file.name.toLowerCase().endsWith('.json')) return isAdmin() ? importJsonBackup(text) : msg('admin saja');
    const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean); if (!lines.length) return;
    const sep = lines[0].includes('\t') ? '\t' : (lines[0].includes(';') ? ';' : ','), c = cols(), unq = s => s.trim().replace(/^"|"$/g, '').replace(/""/g, '"');
    const start = lines[0].split(sep).map(x => S2(unq(x))).every(h => c.includes(h)) ? 1 : 0;
    for (let i = start; i < lines.length; i++) { const row = Object.assign(new Array(c.length).fill(''), lines[i].split(sep).map(unq).slice(0, c.length)); if (!row[0]) row[0] = genId(); K.db[K.cur].push(row); save(row, K.cur, 2); }
    K.db[K.cur] = dedupeRows(K.db[K.cur]); applyData(); persist(); syn(); render();
  });
  t.value = '';
});

document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.repeat && !e.isComposing && e.target.tagName === 'INPUT' && dom.fb.contains(e.target)) { e.preventDefault(); if (e.target.dataset.tokInp) return actions['save-tok'](); const a = !K.u && K.v === 'login' ? 'login' : K.idx === null ? 'cart-save-trx' : 'save-row'; if (dom.ft.querySelector(`[data-a="${a}"]`)) actions[a](); }
  else if (e.key === 'Escape') !dom.scanBox.hidden ? stopScan() : actions.back();
});

W.addEventListener('error', e => { if (e?.message) msg('error'); });
W.addEventListener('unhandledrejection', e => { e?.preventDefault?.(); msg('error'); });
W.addEventListener('online', () => { SafeSync.resetD1Backoff(); syn(); });
navigator.storage?.persist?.().catch(() => {});

(() => {
  const mkIcon = sz => {
    const c = Object.assign(document.createElement('canvas'), { width: sz, height: sz }), g = c.getContext('2d'), s = sz / 64;
    if (!g) return '';
    g.fillStyle = '#09090b'; g.fillRect(0, 0, sz, sz); g.fillStyle = '#d4af37'; g.beginPath();
    g.moveTo(32 * s, 12 * s); g.lineTo(14 * s, 24 * s); g.lineTo(14 * s, 50 * s); g.lineTo(22 * s, 50 * s); g.lineTo(22 * s, 28.5 * s);
    g.lineTo(32 * s, 21.8 * s); g.lineTo(42 * s, 28.5 * s); g.lineTo(42 * s, 50 * s); g.lineTo(50 * s, 50 * s); g.lineTo(50 * s, 24 * s); g.closePath();
    g.rect(26 * s, 36 * s, 12 * s, 6 * s); g.fill(); return c.toDataURL('image/png');
  };
  const icoLink = document.getElementById('app-ico'), ico64 = mkIcon(64);
  if (icoLink && ico64) icoLink.href = ico64;
  const base = location.origin + location.pathname.replace(/[^/]*$/, ''), link = document.getElementById('pwa-man');
  if (link) {
    const manUrl = URL.createObjectURL(new Blob([JSON.stringify({ name: 'AIZA', short_name: 'AIZA', start_url: base, scope: base, display: 'standalone', background_color: '#09090b', theme_color: '#09090b', icons: [192, 512].map(sz => ({ src: mkIcon(sz), sizes: `${sz}x${sz}`, type: 'image/png', purpose: 'any maskable' })) })], { type: 'application/manifest+json' }));
    link.href = manUrl;
    W.addEventListener('beforeunload', () => URL.revokeObjectURL(manUrl), { once: true });
  }
})();

if (navigator.serviceWorker && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(() => {});

(() => {
  try { const d = JSON.parse(L.getItem('apex') || 'null'); if (d && typeof d === 'object') { ['shs', 'cols', 'vis', 'fvis', 'dl', 'tp'].forEach(k => { if (d[k]) K[k] = d[k]; }); if (d.parent) K.parent = d.parent; if (d.cur && K.shs.includes(d.cur)) K.cur = d.cur; if (d.u) K.u = L.u = d.u; if (d.df) Object.assign(K.df, d.df); K.grid = Boolean(d.grid); } } catch {}
  initDB(async () => { const matrix = await idbRead('kv', 'apex_matrix'); if (matrix && typeof matrix === 'object') Object.assign(K.db, matrix); else L.vs = '[]'; applySchemaTable(); seedDefaults(); applyTheme(); syncPrinterRows(); render(); if (!SafeSync.hasDb()) msg('db gagal'); syn(); });
})();