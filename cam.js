'use strict';

// Modul Pemindai Barcode & Kompresi Gambar Kamera/File
const CamScanner = (() => {
  let stream = null, timer = null, runSeq = 0;

  const stop = (vidEl, boxEl) => {
    runSeq++;
    clearTimeout(timer);
    try { stream?.getTracks().forEach(t => t.stop()); } catch {}
    stream = null;
    if (vidEl) vidEl.srcObject = null;
    if (boxEl) boxEl.hidden = true;
  };

  const start = async ({ vidEl, boxEl, onDetected, onFallback, onError }) => {
    stop(vidEl, boxEl);
    const run = runSeq;
    if (typeof BarcodeDetector !== 'function' || !navigator.mediaDevices?.getUserMedia) {
      onFallback?.('scanner tidak didukung');
      return;
    }
    try {
      const det = new BarcodeDetector({ formats: ['qr_code', 'ean_13', 'ean_8', 'code_128', 'code_39', 'upc_a'] });
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (run !== runSeq) {
        media.getTracks().forEach(t => t.stop());
        return;
      }
      stream = media;
      if (vidEl) vidEl.srcObject = media;
      if (boxEl) boxEl.hidden = false;
      if (vidEl) await vidEl.play();

      const tick = async () => {
        let codes = null;
        try { codes = await det.detect(vidEl); } catch {}
        if (run !== runSeq) return;
        if (codes?.length) {
          stop(vidEl, boxEl);
          onDetected?.(codes[0].rawValue);
          return;
        }
        timer = setTimeout(tick, 250);
      };
      tick();
    } catch {
      if (run === runSeq) {
        stop(vidEl, boxEl);
        onError?.('kamera gagal');
      }
    }
  };

  const compressImageFile = (file, cb, maxWidth = 480, quality = 0.65) => {
    if (!file) return;
    try {
      const rd = new FileReader();
      rd.onload = ev => {
        const dataUrl = ev.target?.result || '';
        const img = new Image();
        img.onload = () => {
          try {
            const sc = img.width > maxWidth ? maxWidth / img.width : 1;
            const can = document.createElement('canvas');
            can.width = Math.round(img.width * sc);
            can.height = Math.round(img.height * sc);
            const ctx = can.getContext('2d');
            if (!ctx) return cb(dataUrl);
            ctx.drawImage(img, 0, 0, can.width, can.height);
            cb(can.toDataURL('image/jpeg', quality));
          } catch {
            cb(dataUrl);
          }
        };
        img.onerror = () => cb(dataUrl);
        img.src = dataUrl;
      };
      rd.onerror = () => cb('');
      rd.readAsDataURL(file);
    } catch {
      cb('');
    }
  };

  const readAsDataUrl = (file, cb) => {
    if (!file) return;
    try {
      const rd = new FileReader();
      rd.onload = ev => cb(ev.target?.result || '');
      rd.onerror = () => cb('');
      rd.readAsDataURL(file);
    } catch {
      cb('');
    }
  };

  const readAsText = (file, cb) => {
    if (!file) return;
    try {
      const rd = new FileReader();
      rd.onload = ev => cb(ev.target?.result || '');
      rd.onerror = () => cb('');
      rd.readAsText(file);
    } catch {
      cb('');
    }
  };

  return { start, stop, compressImageFile, readAsDataUrl, readAsText };
})();