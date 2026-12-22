// Service Worker: Offline-Nutzung und Benachrichtigungen
// Bei jeder neuen Version die Nummer erhöhen, dann wird der alte Speicher gelöscht.
const VERSION = 'v2.98';
const CACHE = `schulplaner-${VERSION}`;
const SHELL = [
  './',
  './index.html',
  './styles.css?v=2.98',
  './config.js?v=2.98',
  './app.js?v=2.98',
  './calc.js?v=2.98',
  './calc2.js?v=2.98',
  './music.js?v=2.98',
  './music2.js?v=2.98',
  './music3.js?v=2.98',
  './mathsprint.js?v=2.98',
  './geo-data.js?v=2.98',
  './faecher.js?v=2.98',
  './lernspiele.js?v=2.98',
  './faecher2.js?v=2.98',
  './englisch2.js?v=2.98',
  './chemie.js?v=2.98',
  './chemie2.js?v=2.98',
  './bio2.js?v=2.98',
  './bio3.js?v=2.98',
  './mathe3.js?v=2.98',
  './mathe4.js?v=2.98',
  './deutsch3.js?v=2.98',
  './faecher3.js?v=2.98',
  './physik.js?v=2.98',
  './faecher4.js?v=2.98',
  './faecher5.js?v=2.98',
  './faecher6.js?v=2.98',
  './faecher7.js?v=2.98',
  './spiele.js?v=2.98',
  './geo-world.js?v=2.98',
  './geo.js?v=2.98',
  './geo2.js?v=2.98',
  './mascot.js?v=2.98',
  './flix2.js?v=2.98',
  './tages.js?v=2.98',
  './retention.js?v=2.98',
  './vendor/mathjs/math.min.js?v=15.3.0',
  './vendor/flags/TwemojiCountryFlags.woff2',
  './rechtliches.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('schulplaner-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // fremde Dienste (z. B. Ferien) nicht anfassen
  // Seite selbst: erst Netz (damit neue Versionen sofort kommen), sonst gespeicherte Version
  if (req.mode === 'navigate') {
    // no-cache: Browser fragt immer beim Server nach, ob es eine neue Version gibt
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then((res) => {
      // Nur die App selbst als Startseite merken, nicht andere Seiten wie info/ oder rechtliches.html
      const base = new URL('./', self.location).pathname;
      if (res.ok && (url.pathname === base || url.pathname === `${base}index.html`)) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./index.html', copy));
      }
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html'))));
    return;
  }
  // Alles andere (CSS, JS, Bilder, Texterkennung): gespeicherte Version, sonst Netz und merken
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
    }
    return res;
  })));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data && e.notification.data.url ? e.notification.data.url : './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
