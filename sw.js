// Service worker sederhana: menyimpan tampilan aplikasi agar cepat dibuka.
// Data inventaris selalu diambil langsung dari server (tidak di-cache).
const CACHE = 'inventaris-v7';
const FILES = [
  './', 'index.html', 'config.js', 'css/style.css', 'js/app.js', 'lib/qrcode.js',
  'img/logo-kecil.png', 'img/logo.png', 'img/favicon.png', 'img/icon-192.png', 'img/icon-512.png',
  'fonts/pjs-400.woff2', 'fonts/pjs-500.woff2', 'fonts/pjs-600.woff2', 'fonts/pjs-700.woff2', 'fonts/pjs-800.woff2'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Cepat: tampilkan dari cache, lalu perbarui cache di belakang layar (versi baru terpakai saat dibuka berikutnya)
  const ambil = fetch(e.request).then(r => {
    if (r && r.ok) { const salin = r.clone(); caches.open(CACHE).then(c => c.put(e.request, salin)); }
    return r;
  });
  e.respondWith(caches.match(e.request, { ignoreSearch: url.pathname.endsWith('/') || url.pathname.endsWith('index.html') })
    .then(ada => ada || ambil.catch(() => caches.match('index.html'))));
  e.waitUntil(ambil.catch(() => {}));
});
