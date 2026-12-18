/* Service worker: chạy không cần mạng + nhắc giỗ chạy nền (nếu trình duyệt hỗ trợ) */
importScripts('js/version.js', 'js/lunar.js');
const VERSION = 'lgd-' + self.APP_VERSION;
const FILES = ['./', 'index.html', 'styles.css', 'js/version.js', 'js/lunar.js', 'js/vankhan.js', 'js/xlsx.js', 'js/doc.js', 'js/tuvi.js', 'js/app.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION && k !== 'lgd-data').map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || url.pathname.startsWith('/__')) return;
  // Mạng trước, lỗi mạng thì dùng bản lưu sẵn
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});

async function nhacGio() {
  const L = self.Lunar;
  const c = await caches.open('lgd-data');
  const r = await c.match('/__lgd-data.json');
  if (!r) return;
  const { gio = [], nhacTruoc = 0 } = await r.json();
  const t = new Date(), today = [t.getDate(), t.getMonth() + 1, t.getFullYear()];
  const key = `/__notified-${today.join('-')}`;
  if (await c.match(key)) return;
  const jd0 = L.jdFromDate(...today), ly = L.solar2lunar(...today).year;
  const due = [];
  for (const g of gio) for (const y of [ly - 1, ly, ly + 1]) {
    const d = L.lunar2solarSafe(+g.ngay, +g.thang, y, 0);
    if (!d) continue;
    const days = L.jdFromDate(...d) - jd0;
    if (days === 0 || days === nhacTruoc) { due.push(`${days === 0 ? 'Hôm nay' : 'Còn ' + days + ' ngày'}: giỗ ${g.quanHe || ''} ${g.ten} (${d[0]}/${d[1]})`); break; }
  }
  await c.put(key, new Response('1'));
  if (due.length) await self.registration.showNotification('Nhắc ngày giỗ', { body: due.join('\n'), icon: 'icons/icon-192.png', tag: 'nhac-gio' });
}
self.addEventListener('periodicsync', (e) => { if (e.tag === 'nhac-gio') e.waitUntil(nhacGio()); });
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((cs) => (cs[0] ? cs[0].focus() : self.clients.openWindow('./#/gio'))));
});
