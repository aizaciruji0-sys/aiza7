'use strict';

// Modul Printer Bluetooth Low Energy (BLE)
const PrinterBLE = (() => {
  const UUIDS = ['000018f0-0000-1000-8000-00805f9b34fb', '49535343-fe7d-4ae5-8fa9-9fafd205e455', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2'];
  const M = new Map();
  let aktifId = '', isPrinting = false, initSeq = 0, onChange = () => {};

  const snap = (status = '', error = null) => ({
    status,
    error,
    aktifId,
    isPrinting,
    printers: [...M.values()].map(({ id, name, device, char }) => ({
      id,
      name,
      hasSession: !!device,
      connected: !!(device?.gatt?.connected && char)
    }))
  });

  const emit = (status, error = null) => {
    try { onChange(snap(status, error)); } catch {}
  };

  const stop = (e, drop) => {
    if (!e) return;
    try { e.wAc?.abort(); } catch {}
    e.wAc = null;
    if (drop) {
      try { e.dAc?.abort(); } catch {}
      e.dAc = null;
      e.device = e.char = e.conn = null;
    }
  };

  const abortWatchers = () => M.forEach(e => stop(e));

  const upsert = (id, name, dev = null, keepName = false) => {
    if (!id) return null;
    const e = M.get(id) || { id, name: name || `Printer (${String(id).slice(0, 6)})`, device: null, char: null, conn: null, wAc: null, dAc: null };
    if (name && (!keepName || !e.name)) e.name = name;
    if (dev && e.device !== dev) {
      stop(e, 1);
      e.device = dev;
      const ac = (e.dAc = new AbortController());
      dev.addEventListener('gattserverdisconnected', () => {
        if (e.device !== dev) return;
        e.char = e.conn = null;
        if (e.id === aktifId && M.has(id)) emit(`putus: ${e.name}`);
      }, { signal: ac.signal });
    }
    M.set(id, e);
    return e;
  };

  const matchSaved = async e => {
    if (!e || e.device) return e?.device || null;
    const devs = await navigator.bluetooth?.getDevices?.().catch(() => []) || [];
    const norm = v => String(v ?? '').trim().toLowerCase();
    const d = devs.find(x => x.id === e.id || (e.name && x.name && norm(x.name) === norm(e.name)));
    return d ? upsert(e.id, d.name || e.name, d, true).device : null;
  };

  const hubungkanGATT = async e => {
    if (!e?.device) throw new Error('perlu aktivasi');
    if (e.device.gatt?.connected && e.char) return e.char;
    if (e.conn) return e.conn;
    const dev = e.device;
    return (e.conn = (async () => {
      try {
        const srv = await dev.gatt.connect();
        if (!M.has(e.id) || e.device !== dev) throw new Error('batal');
        for (const svc of await srv.getPrimaryServices()) {
          const c = (await svc.getCharacteristics()).find(x => x.properties.writeWithoutResponse || x.properties.write);
          if (c) return (e.char = c);
        }
        throw new Error('gagal');
      } catch {
        throw new Error(`gagal: ${e.name}`);
      } finally {
        if (e.conn) e.conn = null;
      }
    })());
  };

  const pantauDanSambungkan = async e => {
    if (!e?.device) return;
    stop(e);
    const ac = (e.wAc = new AbortController());
    const go = async () => {
      if (!M.has(e.id) || ac.signal.aborted) return;
      if (e.id === aktifId) emit(`hubung: ${e.name}`);
      await hubungkanGATT(e);
      if (e.id === aktifId && M.has(e.id) && !ac.signal.aborted) emit(`ok: ${e.name}`);
    };
    if (typeof e.device.watchAdvertisements === 'function') {
      e.device.addEventListener('advertisementreceived', () => { stop(e); go().catch(() => {}); }, { once: true, signal: ac.signal });
      try {
        await e.device.watchAdvertisements({ signal: ac.signal });
        if (e.id === aktifId) emit(`tunggu: ${e.name}`);
        return;
      } catch (err) {
        if (err?.name === 'AbortError' || ac.signal.aborted) return;
      }
    }
    try { await go(); } catch { if (e.id === aktifId && M.has(e.id) && !ac.signal.aborted) emit(`gagal: ${e.name}`); }
  };

  const init = async (listener, rows = []) => {
    const seq = ++initSeq;
    if (typeof listener === 'function') onChange = listener;
    abortWatchers();
    const list = Array.isArray(rows) ? rows.filter(p => p?.id) : [];
    const valid = new Set(list.map(p => p.id));
    M.forEach((e, id) => { if (!valid.has(id)) { stop(e, 1); M.delete(id); } });
    list.forEach(p => upsert(p.id, p.name));
    aktifId = list.find(p => p.aktif && M.has(p.id))?.id || '';
    if (!navigator.bluetooth) return emit('ble off', new Error('UNSUPPORTED'));
    if (typeof navigator.bluetooth.getDevices === 'function') {
      try {
        const devs = await navigator.bluetooth.getDevices();
        if (seq !== initSeq) return;
        const ids = new Set(devs.map(d => d.id));
        M.forEach(e => { if (!ids.has(e.id)) stop(e, 1); });
        devs.forEach(d => M.has(d.id) && upsert(d.id, d.name, d, true));
      } catch (err) {
        if (seq === initSeq) emit('ble gagal', err);
      }
    }
    if (!M.size) return emit('kosong');
    if (!aktifId) return emit('aktif: ya');
    M.forEach(e => e.device && pantauDanSambungkan(e));
    emit(M.get(aktifId)?.device ? 'siap' : 'perlu aktivasi');
  };

  const tambah = async (targetId = '') => {
    if (!navigator.bluetooth) throw new Error('ble off');
    emit('cari...');
    const dev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: UUIDS });
    const id = targetId || dev.id;
    const existed = M.has(id);
    const e = upsert(id, existed ? '' : dev.name, dev, existed);
    stop(e);
    if (!existed) aktifId = id;
    emit(`hubung: ${e.name}`);
    await hubungkanGATT(e);
    if (M.has(id)) emit(`ok: ${e.name}`);
    return e;
  };

  const pilih = async id => {
    aktifId = id || '';
    const e = M.get(aktifId);
    if (!e) return emit('kosong'), null;
    await matchSaved(e);
    if (!e.device) return emit('perlu aktivasi'), e;
    emit(`hubung: ${e.name}`);
    await hubungkanGATT(e);
    if (aktifId === e.id) emit(`aktif: ${e.name}`);
    return e;
  };

  const hapus = (id = aktifId) => {
    if (!id) return false;
    const e = M.get(id);
    if (e) {
      stop(e, 1);
      if (e.device?.gatt?.connected) e.device.gatt.disconnect();
      M.delete(id);
    }
    if (id === aktifId) aktifId = '';
    emit('dihapus');
    return true;
  };

  const cetak = async (payload, chunkSize = 32, rawEscPos = false) => {
    if (isPrinting) throw new Error('sibuk');
    const e = M.get(aktifId);
    if (!e) throw new Error('pilih printer');
    await matchSaved(e);
    if (!e.device) throw new Error('perlu aktivasi');
    const char = await hubungkanGATT(e);
    const isBytes = payload instanceof Uint8Array;
    const enc = isBytes ? payload : new TextEncoder().encode(String(payload ?? ''));
    const data = isBytes || rawEscPos ? enc : new Uint8Array([0x1b, 0x40, ...enc, 0x0a, 0x0a, 0x0a]);
    const step = Math.max(1, +chunkSize || 32);
    const noRsp = !!(char.properties.writeWithoutResponse && typeof char.writeValueWithoutResponse === 'function');
    isPrinting = true;
    emit('cetak...');
    try {
      for (let i = 0; i < data.length; i += step) {
        await (noRsp ? char.writeValueWithoutResponse(data.slice(i, i + step)) : char.writeValue(data.slice(i, i + step)));
      }
      emit('ok');
    } catch (err) {
      emit('gagal', err);
      throw err;
    } finally {
      isPrinting = false;
    }
  };

  const cetakTeksOtomatis = async (teks, chunkSize = 32) => {
    if (!teks) return;
    const e = M.get(aktifId);
    if (e) await matchSaved(e);
    if (!M.get(aktifId)?.device) await tambah(aktifId);
    await cetak('\x1b@' + String(teks) + '\r\n\r\n\r\n', chunkSize, 1);
  };

  window.addEventListener('beforeunload', abortWatchers);
  return { init, tambah, pilih, hapus, cetak, cetakTeksOtomatis, abortWatchers, getState: snap };
})();

// Helper Ekspor Gambar Struk/Invoice & Formatter
const PrintHelper = {
  exportTapePng(rawText, isInv = false, dateStr = '', onReady) {
    try {
      const lines = String(rawText || '').split('\n');
      const c = document.createElement('canvas');
      const g = c.getContext('2d');
      if (!g) return;
      const pad = 20, lh = 18, font = '13px monospace';
      g.font = font;
      const w = Math.max(320, ...lines.map(l => Math.ceil(g.measureText(l).width))) + pad * 2;
      const h = Math.max(120, lines.length * lh + pad * 2);
      c.width = w;
      c.height = h;
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#09090b';
      g.font = font;
      g.textBaseline = 'top';
      lines.forEach((l, i) => g.fillText(l, pad, pad + i * lh));
      c.toBlob(b => {
        if (b && typeof onReady === 'function') {
          onReady(URL.createObjectURL(b), `${isInv ? 'invoice' : 'nota'}_${dateStr || 'cetak'}.png`);
        }
      }, 'image/png');
    } catch {}
  },

  formatNota({ id, row, val, paid, calc, gTot, store, todayStr, userStr, kr, kId, debt, fmtNum }) {
    if (!row) return '';
    const diff = paid - gTot, WL = 32;
    const pad = s => { const t = String(s || '').trim().slice(0, WL); return ' '.repeat(Math.floor((WL - t.length) / 2)) + t; };
    const lr = (l, r) => l + ' '.repeat(Math.max(1, WL - l.length - String(r).length)) + r;
    const bar = c => c.repeat(WL);
    const lines = [
      pad(store.name),
      store.sub && pad(store.sub),
      store.phone && pad(store.phone),
      store.bank && pad(store.bank),
      bar('='),
      lr(`${val('date') || todayStr} ${id}`, val('user') || userStr),
      bar('-')
    ].filter(Boolean);

    if (!calc.items.length) lines.push('(kosong)');
    calc.items.forEach(it => {
      lines.push(it.name);
      if (it.dU > 0) lines.push(`${fmtNum(it.p)} -diskon ${fmtNum(it.dU)}`);
      lines.push(lr(`${it.q}x ${fmtNum(it.eff)}`, fmtNum(it.tot)));
    });

    lines.push(bar('-'), lr('Subtotal', fmtNum(calc.raw)));
    if (calc.disc > 0) lines.push(lr('Diskon Item', '-' + fmtNum(calc.disc)));
    if (Number(val('diskon')) > 0) lines.push(lr('Diskon', '-' + fmtNum(val('diskon'))));
    lines.push(
      lr('Total', fmtNum(gTot)),
      lr(`Bayar${val('metode') ? ` (${val('metode')})` : ''}`, fmtNum(paid)),
      lr(diff >= 0 ? 'Kembali' : 'Kurang', fmtNum(Math.abs(diff))),
      bar('-')
    );
    if (store.footer) lines.push(pad(store.footer));
    if (kr) kr.forEach(x => x && lines.push(pad(x)));
    else if (kId) lines.push(pad(kId));
    if (val('catatan')) lines.push(val('catatan'));
    if (debt > 0) lines.push(lr('Total Piutang', '-' + fmtNum(debt)));
    return lines.join('\n');
  },

  buildInvoice({ t, id, row, val, items, store, kId, krInfo, paid, debt, todayStr, userStr, fmtNum, numFn }) {
    if (!row) return null;
    const flat = v => String(v ?? '').replace(/[\r\n\t]+/g, ' ');
    const longest = (rows, i, min) => rows.reduce((m, r) => Math.max(m, r[i].length), min);
    let subtotal = 0, itemDisc = 0;
    const table = [['NO', 'NAMA BARANG / URAIAN', 'QTY', 'HARGA', 'JUMLAH']];
    for (const it of items) {
      subtotal += numFn(it.q) * numFn(it.p);
      itemDisc += numFn(it.dU) * numFn(it.q);
      table.push([
        String(table.length),
        flat(it.dU > 0 ? `${it.name || 'item'} (-${fmtNum(it.dU)})` : (it.name || 'item')),
        String(it.q),
        fmtNum(it.eff),
        fmtNum(it.tot)
      ]);
    }
    const fDisk = numFn(val('diskon'));
    const total = Math.max(0, subtotal - itemDisc - fDisk);
    const bayar = numFn(paid);
    const diff = bayar - total;
    const status = String(val('status') || (!total ? 'draft' : diff >= 0 ? 'lunas' : kId ? 'piutang' : 'draft')).toUpperCase();
    const jenis = String(t || 'penjualan');
    const toko = String(store.name || 'TOKO');
    const pair = r => r.map(flat);

    const head = [
      [toko, `INVOICE / KWITANSI ${jenis.toUpperCase()}`],
      [store.sub || '-', `No. Faktur : ${id || '-'}`],
      [`Telp: ${store.phone || '-'}`, `Tanggal    : ${val('date') || todayStr}`],
      [`Bank: ${store.bank || '-'}`, `Status     : ${status}${val('metode') ? ` (${val('metode').toUpperCase()})` : ''}`]
    ].map(pair);

    const customer = [
      [`Kepada : ${krInfo.nama || kId || 'Umum'}`, `Kasir/Admin: ${val('user') || userStr}`],
      [`Alamat : ${krInfo.alamat || '-'}`, `Telp/HP    : ${krInfo.hp || '-'}`]
    ].map(pair);

    const notes = [];
    if (val('catatan')) notes.push(flat(`Catatan  : ${val('catatan')}`));
    if (debt > 0) notes.push(`Piutang  : ${fmtNum(debt)}`);

    const sums = [
      ['Subtotal', subtotal],
      itemDisc > 0 && ['Diskon Item', -itemDisc],
      fDisk && ['Diskon Faktur', -fDisk],
      ['Total Tagihan', total],
      ['Terbayar', bayar],
      [diff >= 0 ? 'Kembali' : 'Sisa Tagihan', Math.abs(diff)]
    ].filter(Boolean).map(([label, v]) => [label, fmtNum(v)]);

    const wValue = longest(sums, 1, 18);
    const footer = Array.from({ length: Math.max(notes.length, sums.length) }, (_, i) => [
      notes[i] || '',
      sums[i] ? `${sums[i][0].padEnd(14)}: ${sums[i][1].padStart(wValue)}` : ''
    ]);

    const pairs = [...head, ...customer, ...footer];
    const colR = longest(pairs, 1, 34);
    const widths = [3, 0, 5, 11, 12].map((min, i) => longest(table, i, min));
    const fixed = widths.reduce((a, b) => a + b) - widths[1] + 16;
    const signer = flat(`Hormat Kami (${toko}),`);
    const width = Math.max(89, longest(pairs, 0, 0) + colR + 7, fixed + widths[1], signer.length + 57);
    widths[1] = width - fixed;

    const line = c => '+' + c.repeat(width - 2) + '+';
    const hr = line('-'), hr2 = line('=');
    const box = txt => `| ${txt.padEnd(width - 4)} |`;
    const duo = ([l, r]) => `| ${l.padEnd(width - colR - 7)} | ${r.padEnd(colR)} |`;
    const tr = r => `| ${r.map((c, i) => i < 2 ? c.padEnd(widths[i]) : c.padStart(widths[i])).join(' | ')} |`;
    const sign = (l, r) => box(('   ' + l).padEnd(53) + r);
    const blank = '( ___________________ )';

    return {
      text: [
        hr2, ...head.map(duo), hr2, ...customer.map(duo), hr, tr(table[0]), hr,
        ...(table.length > 1 ? table.slice(1).map(tr) : [box('(tidak ada rincian barang)')]),
        hr, ...footer.map(duo), hr, sign('Penerima / Pelanggan,', signer), box(''), sign(blank, blank), hr2
      ].join('\n'),
      fontPt: Math.floor(Math.min(10, 770 / (width * 0.6)) * 100) / 100,
      width
    };
  }
};