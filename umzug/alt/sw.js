// NextClassmate ist umgezogen: alten Offline-Speicher löschen und den Service Worker abmelden,
// damit installierte Apps die Umzugsseite zeigen. Die Daten der Nutzer (localStorage) bleiben unberührt.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('schulplaner-')).map((k) => caches.delete(k))))
    .then(() => self.registration.unregister()));
});
