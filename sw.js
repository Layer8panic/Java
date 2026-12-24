/* Service worker: app installabile e disponibile offline.
   - il Corso 1 funziona interamente senza rete (interprete nel browser);
   - le lezioni degli altri corsi si leggono offline, e gli esempi non modificati mostrano il loro output verificato;
     per compilare codice nuovo serve internet.
   FILES è l'elenco dei file con l'impronta del contenuto, scritto da tools/build.mjs. Ogni file è in cache con la sua
   impronta: dopo un aggiornamento si scaricano solo quelli cambiati, e versioni diverse non si mescolano. */
const FILES = {
  'index.html': 'dd97ecbc23f87320',
  'css/app.css': '213dd82ed80baa2c',
  'js/app.js': '166ca25d8d61017e',
  'js/catalog.js': '4e6f52285afe8075',
  'js/interpreter.js': '6b0fde50542e771d',
  'js/remote.js': '46619c3b45114b26',
  'js/dizionario.js': '74168b284539fd7f',
  'js/content/c1.js': '7cc7994ac71defdf',
  'js/content/c2.js': '100e2a3423e2d9ac',
  'js/content/c3.js': '65724b2fcf31f88e',
  'js/content/c4.js': '445f39c501d51b59',
  'js/content/c5.js': 'da5824cffe34a36b',
  'js/content/c6.js': '199f9f08cef78daa',
  'js/content/c7.js': '2fc71deb349d6eda',
  'js/content/c8.js': 'a33dc26fdebc8d96',
  'manifest.webmanifest': 'c6029205f1c272bf',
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
