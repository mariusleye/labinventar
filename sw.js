/* Service Worker der Eden/Frey-LabApp – erzeugt von _buildpages.js, nicht von Hand ändern.
   Hält die Oberfläche für den Offline-Start vor. Daten kommen nie aus diesem Cache:
   Aufrufe an den Server (script.google.com) laufen am Service Worker vorbei. */
const CACHE = "labapp-v88-910070a8da";
const PRECACHE = ["./","index.html","manifest.webmanifest","vendor/qrcode.js","vendor/jsQR.js","icons/icon.svg","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/apple-touch-icon.png"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('labapp-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // Server, CDN, Google: nicht anfassen
  // Nur die App-Seite selbst. Andere Dateien (z. B. anleitung.pdf) dürfen auch bei einem
  // Seitenaufruf nicht als index.html im Cache landen.
  const isPage = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (isPage) {
    // Seite: zuerst Netz (neue Version), ohne Netz die gespeicherte
    e.respondWith(fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); }
      return r;
    }).catch(() => caches.match('index.html', { cacheName: CACHE }).then(r => r || caches.match('./'))));
    return;
  }
  // Bibliotheken, Icons, Manifest: aus dem Cache, sonst Netz
  e.respondWith(caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then(r => r || fetch(req)));
});
