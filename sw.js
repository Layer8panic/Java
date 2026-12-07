/* Service worker: app installabile e disponibile offline.
   - il Corso 1 funziona interamente senza rete (interprete nel browser);
   - le lezioni degli altri corsi si possono leggere offline, ma per compilare serve internet.
   VERSION viene aggiornata da tools/build.mjs a ogni build. */
const VERSION = '41bb09969c';
const CACHE = 'javaacademy-' + VERSION;
const CORE = ['./', 'index.html', 'css/app.css', 'js/interpreter.js', 'js/remote.js', 'js/catalog.js', 'js/content/c1.js', 'js/app.js', 'manifest.webmanifest', 'assets/icon.svg'];
const EXTRA = ['js/content/c2.js', 'js/content/c3.js', 'js/content/c4.js', 'js/content/c5.js', 'js/content/c6.js', 'js/content/c7.js', 'js/content/c8.js'];
self.addEventListener('install', e => {
  // cache: 'reload' salta la cache HTTP del browser (GitHub Pages la tiene 10 minuti):
  // senza, una nuova versione potrebbe mescolare file nuovi e vecchi
  const fresh = u => new Request(u, { cache: 'reload' });
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(CORE.map(fresh));
    await Promise.all(EXTRA.map(u => c.add(fresh(u)).catch(() => { }))); // i corsi successivi: meglio averli, ma non obbligatori
  }));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('javaacademy-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // il compilatore remoto va sempre in rete
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok && r.type === 'basic') c.put(e.request, r.clone()); return r; });
    if (hit) { net.catch(() => { }); return hit; } // versione della cache: coerente con il resto dei file
    return net.catch(() => e.request.mode === 'navigate' ? c.match('index.html') : Response.error());
  }));
});
