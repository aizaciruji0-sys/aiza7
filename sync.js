'use strict';

// Modul Penyimpanan Lokal (IndexedDB) & Sinkronisasi Cloud (D1 / GAS)
const SyncEngine = (() => {
  let db = null;
  let syncTimer = null;
  let seq = 0;
  let chain = Promise.resolve();
  let pend = null;
  let gasMode = false;
  let d1DownUntil = 0;

  let cfg = {
    L: window.localStorage,
    K: null,
    appHard: { d1Url: '', gasUrl: '', shs: [] },
    actorUser: () => 'publik',
    getToken: () => '',
    msg: () => {},
    getMsgText: () => '',
    openTokenBox: () => {},
    applyData: () => {},
    syncHeaderButtons: () => {},
    invalidateIndexes: () => {},
    clearAcDom: () => {},
    normStr: s => String(s ?? '').trim().toLowerCase()
  };

  const bc = typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('apex_sync')
    : { postMessage() {}, onmessage: null };

  const makeMutId = () =>
    Date.now().toString(36).padStart(9, '0') +
    (seq = (seq + 1) % 46656).toString(36).padStart(3, '0') +
    Array.from(crypto.getRandomValues(new Uint8Array(2)), b => (b % 36).toString(36)).join('');

  const dedupeRows = rows => {
    const S2 = cfg.normStr;
    return [...new Map((Array.isArray(rows) ? rows : []).filter(Array.isArray).map(r => [S2(r?.[0]), r]).filter(([k]) => Boolean(k))).values()];
  };

  const remapRows = (rows, src, dst) => {
    if (!rows.length || !Array.isArray(src) || !Array.isArray(dst)) return rows;
    const S2 = cfg.normStr;
    const s = src.map(S2), d = dst.map(S2);
    if (s.length === d.length && s.every((c, i) => c === d[i])) return rows;
    const idx = d.map(c => s.indexOf(c));
    return rows.map(r => idx.map((si, di) => si !== -1 ? (r[si] ?? '') : (r[di] ?? '')));
  };

  const initDB = cb => {
    try {
      const rq = indexedDB.open('apex_db', 1);
      rq.onupgradeneeded = e => {
        const d = e.target.result;
        ['kv', 'mut'].forEach(s => {
          if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, s === 'mut' ? { keyPath: 'i' } : undefined);
        });
      };
      rq.onsuccess = e => { db = e.target.result; cb?.(); };
      rq.onerror = () => cb?.();
    } catch {
      cb?.();
    }
  };

  const idbRead = (st, k) => new Promise(res => {
    if (!db) return res(k !== undefined ? null : []);
    try {
      const s = db.transaction(st, 'readonly').objectStore(st);
      const r = k !== undefined ? s.get(k) : s.getAll();
      r.onsuccess = () => res(r.result ?? (k !== undefined ? null : []));
      r.onerror = () => res(k !== undefined ? null : []);
    } catch {
      res(k !== undefined ? null : []);
    }
  });

  const idbWrite = (st, fn, done) => new Promise(res => {
    const fail = err => {
      cfg.msg(err?.name === 'QuotaExceededError' ? 'memori penuh' : 'gagal');
      res(false);
    };
    if (!db) return fail();
    try {
      const tx = db.transaction(st, 'readwrite');
      tx.oncomplete = () => { cfg.syncHeaderButtons(); done?.(); res(true); };
      tx.onabort = () => fail(tx.error);
      fn(tx.objectStore(st));
    } catch (e) {
      fail(e);
    }
  });

  const save = (row, tn, y = 2) => {
    const targetTn = tn || cfg.K?.cur;
    cfg.invalidateIndexes(targetTn);
    cfg.clearAcDom();
    idbWrite('mut', s => s.put({ i: makeMutId(), tn: targetTn, y, r: Array.isArray(row) ? row.slice() : Object.values(row) }));
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => syn(false, true), 450);
  };

  const persist = vs => {
    const { K, L } = cfg;
    if (!K) return;
    cfg.clearAcDom();
    try {
      L.setItem('apex', JSON.stringify({
        cur: K.cur, u: K.u, shs: K.shs, cols: K.cols, vis: K.vis,
        fvis: K.fvis, dl: K.dl, tp: K.tp, parent: K.parent, grid: K.grid, df: K.df
      }));
    } catch {}
    idbWrite('kv', s => s.put(K.db, 'apex_matrix'), () => {
      if (vs) L.vs = vs;
      bc.postMessage('synced');
    }).then(async ok => {
      if (!ok && !(await idbRead('mut')).length) {
        const slim = Object.fromEntries(Object.entries(K.db).map(([sh, rows]) => [sh, Array.isArray(rows) ? rows.slice(-500) : []]));
        idbWrite('kv', s => s.put(slim, 'apex_matrix'));
      }
    });
  };

  return {
    init,
    initDB,
    idbRead,
    idbWrite,
    save,
    persist,
    req,
    callUrl,
    syn,
    makeMutId,
    dedupeRows,
    remapRows,
    hasDb: () => Boolean(db),
    isGasMode: () => gasMode,
    resetD1Backoff: () => { d1DownUntil = 0; }
  };
})();