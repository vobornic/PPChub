// Aplikace PPChub: s internetem čerstvá verze ze sítě, bez internetu nebo na slabém signálu poslední uložená.
// Při každé změně stránek, stylů nebo skriptů zvyš číslo verze, ať se všechny soubory uloží znovu a najednou.
const CACHE = 'ppchub-14', WAIT = 3000;
let slow = 0; // kdy síť naposled neodpověděla včas
const PAGES = ['index', 'knihovna', 'google-ads', 'sklik', 'meta-ads', 'kurzy', 'vyzva', 'moje', 'plan', 'zaklady', 'tipy', 'eventy', 'nastroje', 'o-webu', 'cesta', 'temata', 'novinky', 'checklisty', 'slovnicek', 'apka'].map(p => `/${p}.html`);
const FILES = ['/style.css', '/theme.js', '/app.js', '/data.js', '/news.js', '/akce.js', '/kurzy.js', '/favicon.svg', '/manifest.webmanifest', '/icons/icon-192.png', '/fonts/schibsted-latin.woff2', '/fonts/schibsted-latin-ext.woff2'];
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll([...PAGES, ...FILES].map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ppchub-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/video/')) return; // video se neukládá, je velké
  const key = url.pathname === '/' ? '/index.html' : url.pathname;
  const cache = caches.open(CACHE).catch(() => null);
  const net = fetch(e.request);
  // Uloží se i odpověď, která dorazí až po limitu
  e.waitUntil(net.then(async res => { if (res.status !== 200) return; const copy = res.clone(), c = await cache; if (c) await c.put(key, copy) }).catch(() => {}));
  e.respondWith((async () => {
    const c = await cache, hit = c && await c.match(key);
    if (hit) return Promise.race([net, new Promise(r => setTimeout(() => { slow = slow > Date.now() - 20000 ? slow : Date.now(); r(hit) }, Date.now() - slow < 20000 ? 100 : WAIT))]).catch(() => hit);
    try { return await net } catch (err) {
      const home = e.request.mode === 'navigate' && c && await c.match('/index.html');
      if (home) return home;
      throw err;
    }
  })());
});
