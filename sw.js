/* Service worker: app installabile e disponibile offline.
   - il Corso 1 funziona interamente senza rete (interprete nel browser);
   - le lezioni degli altri corsi si leggono offline, e gli esempi non modificati mostrano il loro output verificato;
     per compilare codice nuovo serve internet.
   FILES è l'elenco dei file con l'impronta del contenuto, scritto da tools/build.mjs. Ogni file è in cache con la sua
   impronta: dopo un aggiornamento si scaricano solo quelli cambiati, e versioni diverse non si mescolano. */
const FILES = {
  'index.html': 'ecc90c4a1cb68e35',
  'css/app.css': '16053dd57565e5d1',
  'js/app.js': '50a79df2dad2346a',
  'js/catalog.js': 'e796535ac38d89e7',
  'js/interpreter.js': '6b0fde50542e771d',
  'js/remote.js': '46619c3b45114b26',
  'js/dizionario.js': 'd355c7bb907993aa',
  'js/content/c1.js': 'c2711e885bc8b293',
  'js/content/c2.js': '131d050c3c4fe4b9',
  'js/content/c3.js': 'c349a2a8bdf06e68',
  'js/content/c4.js': 'da3b1314d7551d77',
  'js/content/c5.js': 'edb84d312189a4dd',
  'js/content/c6.js': '64c4c76f35827041',
  'js/content/c7.js': 'e4100d31f8711855',
  'js/content/c8.js': '520604f19e791470',
  'manifest.webmanifest': '59c1464c8cd5547f',
  'assets/icon.svg': '20a9cf508ef626cf'
};
const CACHE = 'javaacademy-files';
const OPTIONAL = /^js\/(?:content\/c[2-9]|dizionario)/;   // utili offline, ma non bloccano l'installazione
const keyOf = f => new Request(`${f}?v=${FILES[f]}`);
async function sha(buf) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  return [...h.slice(0, 8)].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function store(c, f) {
  if (await c.match(keyOf(f))) return;
  // cache: 'reload' salta la cache HTTP del browser (GitHub Pages la tiene 10 minuti)
  const r = await fetch(new Request(f, { cache: 'reload' }));
  if (!r.ok) throw new Error(f + ' ' + r.status);
  // se la pubblicazione è ancora in corso arrivano file vecchi: meglio non installare e riprovare più tardi
  if (await sha(await r.clone().arrayBuffer()) !== FILES[f]) throw new Error(f + ' non è ancora aggiornato');
  await c.put(keyOf(f), r);
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(Object.keys(FILES).map(f => OPTIONAL.test(f) ? store(c, f).catch(() => { }) : store(c, f)))));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), good = new Set(Object.keys(FILES).map(f => new URL(`${f}?v=${FILES[f]}`, location).href));
    for (const k of await c.keys()) if (!good.has(k.url)) await c.delete(k);
    for (const k of await caches.keys()) if (k.startsWith('javaacademy-') && k !== CACHE) await caches.delete(k);   // versioni precedenti
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', location).pathname;
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(base)) return;   // il compilatore online va sempre in rete
  const f = u.pathname.slice(base.length) || 'index.html';
  if (!FILES[f]) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(keyOf(f));
    if (hit) return hit;
    try { await store(c, f); return await c.match(keyOf(f)); } catch (x) { return fetch(e.request); }
  })());
});
