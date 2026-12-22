// NextClassmate ist nach https://nextclassmate.github.io/ umgezogen.
// Schon installierte Apps (Homescreen) laufen unter dieser alten Adresse weiter: Dieser Service Worker holt
// jede Datei von der neuen Adresse und liefert sie hier aus. So bleiben Symbol und gespeicherte Daten erhalten,
// und neue Versionen kommen automatisch. Im Browser leitet das eingefügte Skript zur neuen Adresse weiter.
const NEU = 'https://nextclassmate.github.io/';
const CACHE = 'nc-alt-1';
const BASIS = new URL('./', self.location).pathname;
const START = `${NEU}index.html`;

// Ganz oben in jede Seite: nur die installierte App bleibt hier
const WEICHE = `<script>(function () {
  if (navigator.standalone === true || matchMedia('(display-mode: standalone)').matches) return;
  document.write('<plaintext hidden>'); // Rest der Seite nicht mehr ausführen, sonst bricht die App die Weiterleitung ab
  var p = location.pathname.slice(${BASIS.length});
  if (p && p !== 'index.html') { location.replace('${NEU}' + p + location.search + location.hash); return; }
  var q = new URLSearchParams(location.search); q.set('umzug', '1');
  location.replace('${BASIS}?' + q + location.hash);
})();</script>`;

const holen = (url, frisch) => fetch(url, { mode: 'cors', credentials: 'omit', cache: frisch ? 'no-cache' : 'default' });
const dateien = (html) => [...new Set([...html.matchAll(/(?:src|href)="([\w./-]+\.(?:js|css|png|webmanifest)(?:\?v=[\w.]+)?)"/g)].map((m) => new URL(m[1], NEU).href))];

// Startseite merken. Bei einer neuen Version: alte Dateien löschen und die neuen für offline laden
async function merkeStart(res) {
  const c = await caches.open(CACHE);
  const html = await res.clone().text();
  const alt = await c.match(START);
  const liste = dateien(html);
  await c.put(START, res);
  if (alt && (await alt.text()) === html) return;
  for (const k of await c.keys()) if (new URL(k.url).search.startsWith('?v=') && !liste.includes(k.url)) await c.delete(k);
  await Promise.allSettled(liste.map(async (u) => {
    if (await c.match(u)) return;
    const r = await holen(u);
    if (r.ok) await c.put(u, r);
  }));
}
async function alsSeite(res) {
  const html = (await res.text()).replace('<head>', `<head>${WEICHE}`);
  return new Response(html, { status: res.status, headers: { 'content-type': 'text/html; charset=utf-8' } });
}
const alsDatei = (res) => new Response(res.body, { status: res.status, headers: { 'content-type': res.headers.get('content-type') || 'application/octet-stream' } });

self.addEventListener('install', (e) => {
  e.waitUntil(holen(START, true).then((r) => { if (!r.ok) throw new Error(r.status); return merkeStart(r); }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(BASIS)) return;
  const pfad = url.pathname.slice(BASIS.length);
  if (pfad === 'nc-bereit') { e.respondWith(new Response('ja')); return; } // Frage der Startseite: Bist du schon aktiv?
  if (url.searchParams.has('umzug')) return; // Umzugsseite kommt von hier

  if (req.mode === 'navigate') {
    if (pfad === 'umzug.html') { e.respondWith(Response.redirect(BASIS)); return; } // hier gibt es nichts zu holen
    const start = !pfad || pfad === 'index.html', ziel = start ? START : NEU + pfad;
    e.respondWith((async () => {
      try {
        const res = await holen(ziel, true);
        if (res.ok) {
          const kopie = res.clone();
          e.waitUntil(start ? merkeStart(kopie) : caches.open(CACHE).then((c) => c.put(ziel, kopie)));
        }
        if (res.ok || !start) return await alsSeite(res);
      } catch (x) { /* offline */ }
      const hit = await caches.match(ziel) || await caches.match(START);
      return hit ? alsSeite(hit) : Response.error();
    })());
    return;
  }
  // Alles andere: gespeicherte Datei, sonst von der neuen Adresse holen und merken
  const ziel = NEU + pfad + url.search;
  e.respondWith((async () => {
    const hit = await caches.match(ziel);
    if (hit) return alsDatei(hit);
    const res = await holen(ziel);
    if (res.ok) { const kopie = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(ziel, kopie))); }
    return alsDatei(res);
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = e.notification.data?.url || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
