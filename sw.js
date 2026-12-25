// Aplikace PPChub: s internetem vždycky čerstvá verze ze sítě, bez internetu poslední uložená.
// Seznam stránek uprav, když nějaká přibude, a zvyš číslo verze.
const CACHE = 'ppchub-1';
const PAGES = ['index', 'knihovna', 'google-ads', 'sklik', 'meta-ads', 'kurzy', 'vyzva', 'moje', 'plan', 'zaklady', 'tipy', 'eventy', 'nastroje', 'o-webu', 'cesta', 'novinky', 'checklisty', 'slovnicek', 'apka'].map(p => `/${p}.html`);
const FILES = ['/style.css', '/theme.js', '/app.js', '/data.js', '/news.js', '/favicon.svg', '/manifest.webmanifest', '/icons/icon-192.png', '/fonts/schibsted-latin.woff2', '/fonts/schibsted-latin-ext.woff2'];
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll([...PAGES, ...FILES].map(u => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ppchub-') && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.pathname === '/' ? '/index.html' : url.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request);
      if (res.status === 200) e.waitUntil(cache.put(key, res.clone()));
      return res;
    } catch (err) {
      const hit = await cache.match(key) || (e.request.mode === 'navigate' && await cache.match('/index.html'));
      if (hit) return hit;
      throw err;
    }
  })());
});
