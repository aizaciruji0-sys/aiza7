const CACHE = 'apex-v12';
const IMG_CACHE = 'apex-img-v3';
const ASSETS = ['./', './index.html', './style.css', './data.js', './print.js', './cam.js', './sync.js', './calc.js', './app.js'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE)
    .then(c => c.addAll(ASSETS).catch(() => {}))
    .then(() => self.skipWaiting())
));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== IMG_CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch { return; }
  if (!/^https?:$/.test(url.protocol)) return;
  const isImg = req.destination === 'image';
  if (!isImg && url.origin !== location.origin) return;
  e.respondWith(caches.open(isImg ? IMG_CACHE : CACHE).then(cache => cache.match(req).then(cached => {
    const net = fetch(req).then(async res => {
      if (res && (res.ok || (isImg && res.type === 'opaque'))) {
        if (isImg) { const keys = await cache.keys(); for (let i = 0; i <= keys.length - 150; i++) await cache.delete(keys[i]); }
        await cache.put(req, res.clone()).catch(() => {});
      }
      return res;
    }).catch(() => null);
    return cached || net.then(res => res || (isImg ? new Response('', { status: 404 }) : cache.match('./index.html').then(fb => fb || new Response('Offline', { status: 503 }))));
  })));
});