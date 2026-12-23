// Generato da mobile/scripts/build-web.mjs. Tiene l'app disponibile senza rete.
// Non tocca i dati: quelli stanno in IndexedDB.
const PREFIX = 'pontardeto-';
const CACHE = `${PREFIX}__VERSION__`;
const FILES = __FILES__;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // Una versione nuova aspetta la chiusura dell'app: mai cambiare file a sessione aperta.
      .then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const key = event.request.mode === 'navigate' ? './' : event.request;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(key))
      .then((hit) => hit || fetch(event.request)),
  );
});
