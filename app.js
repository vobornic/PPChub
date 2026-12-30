const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
const page = document.body.dataset.page, params = new URLSearchParams(location.search);

/* Hlavička a patička společné pro všechny stránky */
const link = (href, key, text) => `<a href="${href}"${page === key ? ' aria-current="page"' : ''}>${text}</a>`;
const FILES = { google: 'google-ads.html', sklik: 'sklik.html', meta: 'meta-ads.html' };
// Akce, které našel scripts/akce.pl. Když je stejný ročník i v data.js, vezme se odsud jen případný nový termín.
if (typeof EVENTS_AUTO !== 'undefined') {
  const mine = EVENTS.slice();
  for (const a of EVENTS_AUTO) {
    const m = mine.find(e => (e[6] === a[6] || e[2] === a[2]) && e[0].slice(0, 4) === a[0].slice(0, 4));
    if (!m) EVENTS.push(a); else if (m[0] !== a[0]) [m[0], m[1]] = a;
  }
}
const LOGO = '<a class="logo" href="index.html" aria-label="PPChub, úvod"><svg viewBox="0 7 310 69" aria-hidden="true"><path d="M6 70V16h18a15 15 0 0 1 0 30h-18M56 70V16h18a15 15 0 0 1 0 30h-18M133.81 63.29A24 24 0 1 1 145.84 23.94" stroke-width="12"/><path d="M176 70V8M176 47a14 14 0 0 1 28 0V70M220 28V49a17 17 0 0 0 34 0V28M270 8V70M271 49a17 17 0 1 0 34 0a17 17 0 1 0-34 0" stroke-width="8.5"/><path class="dil" d="M138.00 32.00L138.00 70.00L147.03 61.92L152.72 75.22L159.85 72.19L154.15 59.08L165.55 59.08Z"/></svg></a>';
$('top').innerHTML = `<div class="bar1">${LOGO}
  <form class="find" action="knihovna.html" role="search"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><input id="find" type="search" name="q" aria-label="Hledat v PPChubu" placeholder="Hledej videa, články i pojmy" value="${esc(params.get('q') || '')}"></form>
  <div class="right"><a class="mode get" href="apka.html" aria-label="Stáhnout aplikaci" title="Stáhnout aplikaci"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10.5l5 5 5-5M4 20h16"/></svg></a><button type="button" class="mode" id="mode"></button><a class="mine" href="moje.html"${page === 'moje' ? ' aria-current="page"' : ''}>♥ <span>Moje knihovna</span></a></div></div>`;
// Přepínač tmavého a světlého režimu, první nastavení dělá theme.js
const drawMode = () => {
  const dark = document.documentElement.dataset.theme === 'dark', t = dark ? 'Zapnout světlý režim' : 'Zapnout tmavý režim';
  $('mode').innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${dark ? '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>' : '<path d="M20.5 14.2A8.6 8.6 0 0 1 9.8 3.5a8.6 8.6 0 1 0 10.7 10.7z"/>'}</svg>`;
  $('mode').title = t; $('mode').setAttribute('aria-label', t);
};
$('mode').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; store.set('ppchub-theme', t); drawMode() };
addEventListener('ppchub-theme', drawMode); drawMode();
// Výška žluté části, aby pod ní modrá lišta přesně navázala
const setTop = () => document.documentElement.style.setProperty("--top", $("top").offsetHeight + "px");
setTop(); new ResizeObserver(setTop).observe($("top"));
// Hlavní menu: nejdřív typy obsahu, pak rozbalovací skupiny. Na mobilu se vše kromě typů schová pod Menu.
const MAIN = [['Video', 'Videa'], ['Článek', 'Články'], ['Podcast', 'Podcasty']];
const group = (id, name, items) => `<div class="group"><button type="button" class="drop" aria-expanded="false" aria-controls="${id}">${name}</button><p class="gname">${name}</p><div class="sub" id="${id}">${items.join('')}</div></div>`;
$('tabs').innerHTML = `<div class="main">${MAIN.map(([t, n]) => `<a href="knihovna.html?typ=${encodeURIComponent(t)}" data-typ="${t}">${n}</a>`).join('')}</div>
  <button type="button" class="drop menu" aria-expanded="false" aria-controls="rest">Menu</button>
  <div class="rest" id="rest">${group('g-sys', 'Google, Sklik, Meta', Object.entries(SYSTEMS).map(([k, v]) => link(FILES[k], k, v)))}
  ${group('g-tema', 'Témata', [link('temata.html', 'temata', 'Učení po tématech, krok za krokem'), '<p class="subh">Všechny zdroje k tématu</p>', ...Object.entries(TOPICS).map(([k, v]) => `<a href="knihovna.html?tema=${k}" data-tema="${k}">${v}</a>`)])}
  ${group('g-start', 'Začínám', [...[['cesta', 'Cesta podle úrovně'], ['vyzva', 'První výzva'], ['plan', 'Plán na 90 dní'], ['checklisty', 'Checklisty'], ['slovnicek', 'Slovníček'], ['zaklady', 'Základy a kalkulačka'], ['tipy', 'Tipy z praxe']].map(([k, v]) => link(k + '.html', k, v)), '<a href="knihovna.html?typ=Komunita" data-typ="Komunita">Kde se zeptat</a>'])}
  <div class="solo">${link('novinky.html', 'novinky', 'Novinky')}${link('nastroje.html', 'nastroje', 'Nástroje')}${link('kurzy.html', 'kurzy', 'Kurzy')}${link('eventy.html', 'eventy', 'Eventy')}<a href="knihovna.html" data-all>Všechny zdroje</a></div></div>`;
const markTabs = (typ = '', tema = '', any = false) => {
  for (const a of $('tabs').querySelectorAll('[data-typ],[data-tema],[data-all]')) a.toggleAttribute('data-on', a.dataset.typ ? a.dataset.typ === typ : a.dataset.tema ? a.dataset.tema === tema : any);
  for (const a of $('tabs').querySelectorAll('[data-typ],[data-tema],[data-all]')) a.hasAttribute('data-on') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  for (const g of $('tabs').querySelectorAll('.group')) g.classList.toggle('here', !!g.querySelector('[aria-current]'));
};
markTabs();
const closeMenus = except => { for (const b of $('tabs').querySelectorAll('.drop[aria-expanded=true]')) if (!except || !(b === except || $(b.getAttribute('aria-controls')).contains(except))) b.setAttribute('aria-expanded', false) };
$('tabs').addEventListener('click', e => { const b = e.target.closest('.drop'); if (!b) return; const open = b.getAttribute('aria-expanded') !== 'true'; closeMenus(b); b.setAttribute('aria-expanded', open) });
document.addEventListener('click', e => { if (!$('tabs').contains(e.target)) closeMenus() });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const b = $('tabs').querySelector('.drop[aria-expanded=true]'); if (b) { const back = $('tabs').contains(document.activeElement); closeMenus(); if (back) b.focus() } });
$('tabs').addEventListener('focusout', e => { if (e.relatedTarget && !$('tabs').contains(e.relatedTarget)) closeMenus() });
$('foot').innerHTML = LOGO + '<p>Nezávislý rozcestník. Odkazy vedou na weby a kanály jejich autorů, zdroje ověřeny v prosinci 2026.</p><nav aria-label="Patička"><a href="apka.html">Stáhnout aplikaci</a><a href="o-webu.html">O webu a soukromí</a><button type="button" class="nomeas"></button></nav>';

/* Instalace jako aplikace, offline režim řeší sw.js */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
if (page === 'apka') {
  let ask;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) $('imsg').textContent = 'Aplikaci už máš otevřenou.';
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; $('install').hidden = false });
  $('install').onclick = async () => { if (!ask) return; ask.prompt(); const { outcome } = await ask.userChoice; ask = null; $('install').hidden = true; if (outcome !== 'accepted') $('imsg').textContent = 'Nevadí, můžeš to udělat i později podle návodu.' };
  addEventListener('appinstalled', () => { $('install').hidden = true; $('imsg').textContent = 'Hotovo, PPChub najdeš mezi aplikacemi.' });
}

/* Postup v učení. Úkol poznáme podle jeho textu, ne podle pořadí, takže přidání nebo přesun úkolů nic nerozhodí. */
const tid = (prefix, text) => { let h = 5381; for (const c of text.replace(/<[^>]*>/g, '')) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return `${prefix}-${h.toString(36)}` };
const checkIds = c => c[3].flatMap(([, items]) => items.map(x => tid('check-' + c[0], x[0])));
const planIds = PLAN.map(p => p.steps.map(([s]) => tid('s', s)));
const taskIds = CHALLENGE.map(s => s.tasks.map(t => tid('c', s.name + t)));
const stepIds = (k, steps) => steps.map(s => tid(k, s[0]));
// Převod značek uložených postaru podle pořadí, jednou při načtení (i po nahrání staré zálohy)
const moveOld = (key, pairs) => { const had = store.get(key), map = new Map(pairs); if (Array.isArray(had) && had.some(x => map.has(x))) store.set(key, [...new Set(had.map(x => map.get(x) || x))]) };
moveOld('ppchub-check', CHECKLISTS.flatMap(c => { const n = checkIds(c); let k = 0; return c[3].flatMap(([, items], i) => items.map((_, j) => [`check-${c[0]}-${i}-${j}`, n[k++]])) }));
moveOld('ppchub-plan', planIds.flatMap((p, i) => p.map((x, j) => [`s${i}-${j}`, x])));
moveOld('ppchub-challenge', taskIds.flatMap((p, i) => p.map((x, j) => [`c${i}-${j}`, x])));
moveOld('ppchub-course', Object.entries(COURSES).flatMap(([k, c]) => stepIds(k, c.steps).map((x, i) => [`${k}-${i}`, x])));
moveOld('ppchub-path', Object.entries(PATHS).flatMap(([k, c]) => stepIds(k, c.steps).map((x, i) => [`${k}-${i}`, x])));
// Uložení jedné položky: nejdřív načte aktuální stav, aby se nepřepsalo, co mezitím uložila jiná záložka
const flip = (key, set, id, on) => {
  const now = new Set(store.get(key) || set); on ? now.add(id) : now.delete(id);
  set.clear(); now.forEach(x => set.add(x)); store.set(key, [...now]);
};

/* Všechny zdroje na jedné hromadě */
const levelOf = (id, type, codes) => Object.keys(LEVEL_KEYS).find(k => LEVEL_KEYS[k].some(s => id.includes(s))) || (type === 'Studie' ? 'pokrocily' : codes.has('Z') ? 'junior' : 'lehce');
const mk = (type, id, t, url, by, l, d, tp, code, year, extra) => {
  const codes = new Set(code.replace('$', '')); if (!code.includes('$')) codes.add('V');
  if (year >= 2024) codes.add('A');
  const x = { type, id, level: levelOf(id, type, codes), t, url, by, l, d, topics: tp.split(' ').filter(k => TOPICS[k]), systems: tp.split(' ').filter(k => SYSTEMS[k]), codes, year: year || 0, stars: codes.size, ...extra };
  // Starší než čtyři roky: princip bývá dobrý, nastavení si čtenář musí ověřit. Výzkumu se to netýká.
  x.old = type !== 'Studie' && !!year && year <= new Date().getFullYear() - 4;
  x.hay = plain([t, by, d, type, LEVELS[x.level], ...x.topics.map(k => TOPICS[k]), ...x.systems.map(k => SYSTEMS[k])].join(' '));
  return x;
};
const minutes = s => { const h = /(\d+) h/.exec(s), m = /(\d+) min/.exec(s); return (h ? h[1] * 60 : 0) + (m ? +m[1] : 0) };
const ITEMS = [
  ...VIDEOS.map(([id, t, by, l, len, y, tp, c]) => mk('Video', 'v:' + id, t, 'https://www.youtube.com/watch?v=' + id, by, l, '', tp, c, y, { len, min: minutes(len), img: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` })),
  ...LINKS.map(([g, t, u, by, l, d, tp, c]) => mk(g, 'l:' + u, t, u, by, l, d, tp, c, +(/20\d\d/.exec(by) || [0])[0])),
  ...PODCASTS.map(([id, t, by, l, d, tp, last, img, c]) => mk('Podcast', 'p:' + id, t, 'https://open.spotify.com/show/' + id, by, l, d, tp, c, 0, { last, img: 'https://i.scdn.co/image/' + img })),
  ...STUDIES.map(([t, u, by, y, d, tp, c]) => mk('Studie', 's:' + u, t, u, by, 'en', d, tp, c, y)),
];
const TYPES = ['Video', 'Článek', 'Podcast', 'Studie', 'Kurz', 'Nápověda', 'Nástroj', 'Blog', 'YouTube kanál', 'Komunita'];

/* Hvězdičky */
const mine = store.get('ppchub-stars') || {};
// Značky u zdrojů: klíč, název, název po zapnutí
const MARKS = [['fav', 'Oblíbené', '♥'], ['saved', 'Na později', '⚑'], ['seen', 'Hotovo', '✓']];
const marks = Object.fromEntries(MARKS.map(([k]) => [k, new Set(store.get('ppchub-' + k) || [])]));
const starRow = n => `<span class="stars" aria-hidden="true">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
const rating = x => `<details class="rate"><summary>${starRow(x.stars)}<span class="sr">Hodnocení PPChubu: </span>${x.stars} z 5</summary><ul>${Object.entries(CRITERIA).map(([k, v]) => `<li class="${x.codes.has(k) ? 'has' : ''}">${x.codes.has(k) ? '★' : '☆'} ${v}<span class="sr">${x.codes.has(k) ? ': ano' : ': ne'}</span></li>`).join('')}</ul></details>`;
const myStars = x => `<div class="my" role="group" aria-label="Moje hodnocení: ${esc(x.t)}"><span>Moje</span>${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-pressed="${mine[x.id] === n}" class="${n <= (mine[x.id] || 0) ? 'on' : ''}" aria-label="${n} z 5">★</button>`).join('')}</div>`;
const facts = x => [x.by, x.type === 'Video' || x.type === 'Studie' ? x.year : '', x.l === 'en' ? 'anglicky' : '', x.last ? `poslední díl ${x.last}` : '', x.type === 'Studie' && !x.codes.has('V') ? 'zdarma jen abstrakt' : x.codes.has('V') ? '' : 'placené'].filter(Boolean).map(esc).join(', ');
const level = x => `<span class="lvl ${x.level}"><span class="sr">Úroveň: </span>${LEVELS[x.level]}</span>${x.old ? ' <span class="lvl old" title="Nastavení se mohlo změnit, ověř si ho">Starší</span>' : ''}`;
// Zdroj schovaný pod ikonku webu
const GLOBE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 4 6 4 9s-1 6-4 9c-3-3-4-6-4-9s1-6 4-9Z"/></svg>';
const host = u => new URL(u, location.href).hostname.replace(/^www\./, '');
const globe = (label, html) => `<details class="src"><summary title="Zdroj"><span class="sr">Zdroj: ${esc(label)}</span>${GLOBE}</summary><p>${html}</p></details>`;
const srcText = (by, url) => `${by ? esc(by) + ', ' : ''}<a href="${esc(url)}">${esc(host(url))}</a>`;
const source = x => globe(x.t, `Zdroj: ${srcText(x.by, x.url)}${x.type === 'Video' ? '. Náhled je z YouTube.' : x.type === 'Podcast' ? '. Obal je ze Spotify.' : ''}`);
const own = (id, html) => $(id).insertAdjacentHTML('afterend', `<div class="own">${globe('tato část stránky', html)}</div>`);
const media = x => x.img ? `<img src="${x.img}" alt="" loading="lazy" referrerpolicy="no-referrer">${x.len ? `<i>${x.len}</i>` : ''}` : `<b>${x.type}</b>`;
const row = x => `<li class="item" data-id="${esc(x.id)}"><a class="media ${x.type === 'Podcast' ? 'square' : ''} ${x.type === 'Studie' ? 'deep' : ''}" href="${esc(x.url)}" tabindex="-1" aria-hidden="true">${media(x)}</a>
  <div class="body"><p class="meta">${[x.type, ...x.systems.map(k => SYSTEMS[k])].join(', ')} ${level(x)}</p><a class="title" href="${esc(x.url)}">${esc(x.t)}</a><div class="by">${facts(x)} ${source(x)}</div>${x.d ? `<p>${esc(x.d)}</p>` : ''}</div>
  <div class="side">${rating(x)}${myStars(x)}<div class="marks">${MARKS.map(([k, t, i]) => `<button type="button" data-m="${k}" aria-pressed="${marks[k].has(x.id)}"><span aria-hidden="true">${i}</span> ${t}</button>`).join('')}</div></div></li>`;
// Kliknutí na hvězdičky a značky v seznamu zdrojů
const bindList = (ul, after = () => {}) => ul.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const li = b.closest('.item'), x = ITEMS.find(i => i.id === li.dataset.id), m = b.dataset.m;
  if (m) { flip('ppchub-' + m, marks[m], x.id, b.getAttribute('aria-pressed') !== 'true'); b.setAttribute('aria-pressed', marks[m].has(x.id)) }
  else { const n = +b.dataset.n, same = b.getAttribute('aria-pressed') === 'true'; Object.assign(mine, store.get('ppchub-stars')); same ? delete mine[x.id] : mine[x.id] = n; store.set('ppchub-stars', mine); b.parentNode.outerHTML = myStars(x); li.querySelector(`.my [data-n="${n}"]`).focus() }
  after();
};
const card = x => `<li><a href="${esc(x.url)}"><span class="thumb ${x.type === 'Podcast' ? 'square' : ''}">${media(x)}</span>${esc(x.t)}</a><div class="by">${facts(x)} ${source(x)}</div>${level(x)} ${starRow(x.stars)}<span class="sr">${x.stars} z 5 hvězd</span></li>`;
const best = (a, b) => b.stars - a.stars || b.year - a.year || a.t.localeCompare(b.t, 'cs');

/* Zkoušečka shod na stránce Základy */
if ($('queries')) {
  const QUERIES = [
    ['běžecké boty', 1, 1, 1, 'Dotaz je stejný jako klíčové slovo, takže zabere každá shoda.'],
    ['boty na běhání', 1, 1, 1, 'Jiná slova, stejný význam. I přesná shoda dnes bere dotazy se stejným záměrem.'],
    ['dámské běžecké boty výprodej', 0, 1, 1, 'Dotaz obsahuje význam klíčového slova a něco navíc. To přesná shoda nepustí.'],
    ['tenisky na maraton', 0, 0, 1, 'Jen souvisí s tématem. Na takové dotazy dosáhne pouze volná shoda.'],
    ['jak vyčistit běžecké boty', 0, 1, 1, 'Tenhle člověk nenakupuje, ale proklik zaplatíš. Přidej vylučující slovo.'],
  ];
  const KINDS = [['Přesná', '[běžecké boty]'], ['Frázová', '"běžecké boty"'], ['Volná', 'běžecké boty']];
  let q = 4;
  const draw = () => {
    const [text, ...r] = QUERIES[q], blocked = $('neg').checked && text.includes('vyčistit');
    $('queries').innerHTML = QUERIES.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === q}">${x[0]}</button>`).join('');
    $('matches').innerHTML = KINDS.map(([n, c], i) => { const on = r[i] && !blocked; return `<li class="${on ? 'yes' : 'no'}"><span>${n} shoda</span><code>${c}</code><b>${on ? 'Ano' : 'Ne'}</b></li>` }).join('');
    $('why').textContent = blocked ? 'Vyloučeno. Reklama se neukáže a za zbytečný proklik nezaplatíš.' : r[3];
  };
  $('queries').onclick = e => { const b = e.target.closest('button'); if (!b) return; q = +b.dataset.i; draw(); $('queries').children[q].focus() };
  $('neg').onchange = draw;
  draw();
}

/* Úvodní stránka */
if (page === 'home') {
  // Čím začít: video, dva články a podcast, vybrané ručně pro každý systém
  const START = {
    '': ['HqJ_-tLrnek', 'marketing/ppc-reklama', 'vylucujici-slova-a-seznamy/', '7vDXJc6t7AxHNyq1ROsigb'],
    google: ['QUepdmBaKnk', 'blog/skore-kvality/', 'sklik-vs-google-ads/', '3B06xOr2uMds88a2QhtYDM'],
    sklik: ['BX7YBXJ2ih4', 'jak-na-seznam-propagaci-v-roce-2026/', 'sklik-kampane-struktura-rozpocet-optimalizace', '7vDXJc6t7AxHNyq1ROsigb'],
    meta: ['7ZToaOSb6A8', 'blog/meta-zacatky/', 'dotazu-o-meta-ads/', '0RIHyy8HgZ3R91W4aGbyGi'],
  };
  const byKey = k => ITEMS.find(x => x.id.endsWith(k)), ofType = t => ITEMS.filter(x => x.type === t).length;
  const used = new Set(Object.values(START).flat().map(k => byKey(k).id));
  let sys = '';
  const drawStart = () => {
    const [v, ...rest] = START[sys].map(byKey), all = [['Video', 'videí'], ['Článek', 'článků'], ['Podcast', 'podcastů']];
    $('hsys').innerHTML = [['', 'Všechno'], ...Object.entries(SYSTEMS)].map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === sys}">${t}</button>`).join('');
    $('today').innerHTML = `<div class="feat"><a href="${esc(v.url)}"><span class="thumb"><img src="${v.img.replace('mqdefault', 'maxresdefault')}" alt="" referrerpolicy="no-referrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg><i>${v.len}</i></span><span class="kind">Video</span><b>${esc(v.t)}</b></a><div class="by">${facts(v)} ${source(v)}</div>${level(v)}</div>
      <div class="next"><ul>${rest.map(x => `<li><a href="${esc(x.url)}">${x.img ? `<img src="${x.img}" alt="" referrerpolicy="no-referrer">` : ''}<span class="kind">${x.type}</span><b>${esc(x.t)}</b></a><div class="by">${facts(x)} ${source(x)}</div><p>${esc(x.d)}</p>${level(x)}</li>`).join('')}</ul>
      <p class="counts">${all.map(([t, n]) => `<a href="knihovna.html?typ=${encodeURIComponent(t)}"><b>${ofType(t)}</b> ${n}</a>`).join('')}</p></div>`;
  };
  $('hsys').onclick = e => { const b = e.target.closest('button'); if (!b) return; sys = b.dataset.k; drawStart(); $('hsys').querySelector(`[data-k="${sys}"]`).focus() };
  drawStart();
  $('systems').innerHTML = Object.entries(COURSES).map(([k, c]) => `<li><a href="${FILES[k]}">${SYSTEMS[k]}</a><span>${c.steps.length} kroků od založení účtu</span></li>`).join('');
  $('bestv').innerHTML = ITEMS.filter(x => x.type === 'Video' && x.l === 'cs' && !x.old && x.level !== 'pokrocily' && !used.has(x.id)).sort(best).slice(0, 8).map(card).join('');
  $('pods').innerHTML = ITEMS.filter(x => x.type === 'Podcast' && !used.has(x.id)).sort((a, b) => (b.l === 'cs') - (a.l === 'cs') || best(a, b)).slice(0, 4).map(card).join('');
  $('levels').innerHTML = Object.entries({ junior: 'Teprve začínáš a potřebuješ základy.', lehce: 'Kampaně už spravuješ a chceš z nich dostat víc.', pokrocily: 'Řešíš marži, skripty a přínos reklamy.' }).map(([k, d]) => `<li><a href="cesta.html?uroven=${k}">${LEVELS[k]}</a><span>${d}</span></li>`).join('');
  // Články do začátku, vybrané ručně v tomhle pořadí
  const FIRST = ['jak-zaucujeme-novacky-v-ulabu-proficiu-kofeinu-6clickz-a-tastu/', 'jak-nastavit-ppc-kampane-s-mensim-rozpoctem/', 'analyza-recenzi-konkurence/', 'podklady-pouzivame-pro-psani-reklam/', 'nizky-konverzni-pomer/', 'jak-se-o-tom-s-firmou-bavit/'];
  $("reads").innerHTML = FIRST.map(k => ITEMS.find(x => x.id.endsWith(k))).filter(Boolean).map(x => `<li><a class="title" href="${esc(x.url)}">${esc(x.t)}</a><div class="by">${facts(x)} ${source(x)}</div><p>${esc(x.d)}</p>${level(x)} ${starRow(x.stars)}<span class="sr">${x.stars} z 5 hvězd</span></li>`).join("");
}

/* Kroky doučení: stejné pro systémy i pro cesty podle úrovně */
const src = key => ITEMS.find(x => x.id.endsWith(key));
const stepList = (steps, prefix, done) => steps.map(([name, text, keys, task]) => `<li><div class="what"><h2>${name}</h2><p>${text}</p></div>
    <div><ul class="picks">${keys.map(src).map(x => `<li><a href="${esc(x.url)}">${esc(x.t)}</a><div class="by">${x.type}${x.len ? ', ' + x.len : ''}${x.l === 'en' ? ', anglicky' : ''}, ${LEVELS[x.level].toLowerCase()}${x.old ? ', starší' : ''} ${source(x)}</div>${starRow(x.stars)}<span class="sr">${x.stars} z 5 hvězd</span></li>`).join('')}</ul>
    <p class="task"><b>Zkus si:</b> ${task}</p><label class="check"><input type="checkbox" id="${tid(prefix, name)}" ${done.has(tid(prefix, name)) ? 'checked' : ''}> Mám hotovo</label></div></li>`).join('');

/* Doučení jednoho systému */
if (COURSES[page]) {
  const c = COURSES[page], done = new Set(store.get('ppchub-course') || []);
  $('intro').textContent = c.intro;
  $('intro').insertAdjacentHTML('afterend', `<p class="acts"><a class="btn" href="checklisty.html?list=${page}">Spouštíš kampaň? Otevři checklist</a></p>`);
  $('steps').innerHTML = stepList(c.steps, page, done);
  const draw = () => { const n = $('steps').querySelectorAll('input:checked').length; $('fill').style.width = n / c.steps.length * 100 + '%'; $('count').textContent = `Hotovo ${n} z ${c.steps.length}` };
  $('steps').onchange = e => { flip('ppchub-course', done, e.target.id, e.target.checked); draw() };
  draw();
  const used = new Set(c.steps.flatMap(s => s[2]).map(k => src(k).id));
  $('extra').innerHTML = ITEMS.filter(x => x.systems.includes(page) && x.img && !used.has(x.id)).sort(best).slice(0, 4).map(card).join('');
  $('all').href = 'knihovna.html?system=' + page;
  $('all').textContent = `Všechny zdroje (${ITEMS.filter(x => x.systems.includes(page)).length})`;
  if (page === 'google') $('strategy').innerHTML = STRATEGIES.map(([when, what, why, care, key]) => { const x = src(key); return `<li><p class="when">${when}</p><div><h3>${what}</h3><p>${why}</p><p class="care"><b>Pozor:</b> ${care}</p><a href="${esc(x.url)}">${esc(x.t)}</a> ${source(x)}</div></li>` }).join('');
}

/* Cesta podle úrovně */
if (page === 'cesta') {
  const done = new Set(store.get('ppchub-path') || []);
  let cur = PATHS[params.get('uroven')] ? params.get('uroven') : 'junior';
  const count = () => { const n = $('steps').querySelectorAll('input:checked').length, all = PATHS[cur].steps.length; $('fill').style.width = n / all * 100 + '%'; $('count').textContent = `Hotovo ${n} z ${all}` };
  const draw = () => {
    $('which').innerHTML = Object.entries(LEVELS).map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${t}</button>`).join('');
    $('intro').textContent = PATHS[cur].intro;
    $('steps').innerHTML = stepList(PATHS[cur].steps, cur, done);
    $('all').href = 'knihovna.html?uroven=' + cur; $('all').textContent = `Všechny zdroje pro tuhle úroveň (${ITEMS.filter(x => x.level === cur).length})`;
    count();
  };
  $('which').onclick = e => { const b = e.target.closest('button'); if (!b) return; cur = b.dataset.k; draw(); $('which').querySelector(`[data-k="${cur}"]`).focus(); try { history.replaceState(null, '', '?uroven=' + cur) } catch {} };
  $('steps').onchange = e => { flip('ppchub-path', done, e.target.id, e.target.checked); count() };
  draw();
}

/* Učení po tématech. Hotový krok je stejná značka Hotovo jako v knihovně. */
const routeItems = k => ROUTES[k][2].map(s => src(s[0]));
const routeDone = k => routeItems(k).filter(x => marks.seen.has(x.id)).length;
const plural = (n, a, b, c) => `${n} ${n === 1 ? a : n < 5 ? b : c}`;
const routeSum = k => { const v = routeItems(k).filter(x => x.min), r = ROUTES[k][2].length - v.length; return [v.length ? `${plural(v.length, 'video', 'videa', 'videí')} (${v.reduce((n, x) => n + x.min, 0)} min)` : '', r ? `${r}× ke čtení` : ''].filter(Boolean).join(', ') };
if ($('routes')) $('routes').innerHTML = Object.keys(ROUTES).map(k => `<li><a href="temata.html?tema=${k}">${ROUTES[k][0]}</a>${routeDone(k) ? `<span>Hotovo ${routeDone(k)} z ${ROUTES[k][2].length}</span>` : ''}</li>`).join('');
if (page === 'temata') {
  let cur = Object.hasOwn(ROUTES, params.get('tema')) ? params.get('tema') : 'shody';
  const count = () => {
    const all = ROUTES[cur][2].length, n = routeDone(cur), items = routeItems(cur), next = items.findIndex(x => !marks.seen.has(x.id));
    $('fill').style.width = n / all * 100 + '%'; $('count').textContent = n === all ? 'Téma máš hotové' : `Hotovo ${n} z ${all}`;
    [...$('route').children].forEach((li, i) => { li.classList.toggle('done', marks.seen.has(items[i].id)); li.classList.toggle('now', i === next) });
  };
  const draw = () => {
    const [name, intro, steps, task, more, pod] = ROUTES[cur], p = src(pod);
    $('which').innerHTML = Object.keys(ROUTES).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${ROUTES[k][0]}</button>`).join('');
    $('name').textContent = name; $('intro').textContent = intro; $('sum').textContent = routeSum(cur);
    $('route').innerHTML = steps.map(([key, why]) => { const x = src(key); return `<li><a class="media" href="${esc(x.url)}" tabindex="-1" aria-hidden="true">${media(x)}</a>
      <div><p class="next">Teď tohle</p><h3><a href="${esc(x.url)}">${esc(x.t)}</a></h3><p>${why}</p><div class="by">${x.type}, ${facts(x)} ${source(x)}</div>${level(x)}</div>
      <label class="check"><input type="checkbox" data-id="${esc(x.id)}" ${marks.seen.has(x.id) ? 'checked' : ''}> Hotovo<span class="sr">: ${esc(x.t)}</span></label></li>` }).join('');
    $('after').innerHTML = `<div><h3>Nakonec si to zkus</h3><p>${task}</p><p><a class="btn" href="${more[1]}">${more[0]}</a></p></div>
      <div><h3>Na cestu do práce</h3><p><a href="${esc(p.url)}">${esc(p.t)}</a></p><p>${esc(p.d)}</p><div class="by">Podcast, ${facts(p)} ${source(p)}</div></div>`;
    count();
  };
  $('which').onclick = e => { const b = e.target.closest('button'); if (!b) return; cur = b.dataset.k; draw(); $('which').querySelector(`[data-k="${cur}"]`).focus(); try { history.replaceState(null, '', '?tema=' + cur) } catch {} };
  $('route').onchange = e => { flip('ppchub-seen', marks.seen, e.target.dataset.id, e.target.checked); count() };
  draw();
}

/* Novinky: news.js plní každý den scripts/novinky.pl */
const csDay = (s, o = { day: 'numeric', month: 'long' }) => new Date(s + 'T12:00:00').toLocaleDateString('cs-CZ', o);
const newsItem = n => `<li><time datetime="${esc(n.d)}">${csDay(n.d)}</time><div><a class="title" href="${esc(n.u)}">${esc(n.t)}</a><div class="by">${[n.w, SYSTEMS[n.s], n.l === 'en' ? 'anglicky' : ''].filter(Boolean).map(esc).join(', ')} ${globe(n.t, `Zdroj: ${srcText(n.w, n.u)}`)}</div></div></li>`;
const all = (typeof NEWS === 'undefined' ? [] : NEWS).filter(n => /^https:\/\//.test(n.u));
/* Tento týden v PPC: vybere se samo podle názvu. Pořadí rozhoduje, platí první shoda.
   výraz v názvu, téma, proč to číst, váha */
const THEMES = [
  [/polic|label|\bbans?\b|zákaz(?!n)|pravid|zákon|consent|souhlas/, 'Pravidla', 'Může změnit, co se v reklamě smí a co ne.', 4],
  [/bidding|roas|\bcpa\b|budget|bidov|nabídkov|strategi\S* nabíd|rozpoč|value rule|\bpno\b/, 'Nabídky a rozpočty', 'Může změnit, kolik za reklamu platíš.', 6],
  [/conver|konver|attribut|atribu|track|měřen|event|pixel|analytic|statistik/, 'Měření', 'Týká se toho, které výsledky v účtu uvidíš.', 5],
  [/merchant|\bgmc\b|shopping|feed|zboží|nákup|product/, 'Nákupy', 'Hodí se, když se staráš o e-shop.', 4],
  [/performance max|pmax|ai max|demand gen|campaign|kampa|keyword|search term/, 'Kampaně', 'Týká se nastavení nebo výsledků kampaní.', 5],
  [/audienc|target|cílen|publik|customer|location|lead/, 'Cílení', 'Ovlivňuje, komu se reklama ukáže.', 4],
  [/creativ|asset|image|video|\bads?\b|reklam|reel|placement|kreativ/, 'Reklamy', 'Týká se podoby reklam nebo míst, kde se ukážou.', 3],
];
const MINOR = /spotted|\btest|table|interface|download|drop #|podcast|webinář|widget|case study/;
const dayBack = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10) };
const weekly = (list, at) => {
  const pick = from => list.filter(n => n.d >= from && n.d <= at).map(n => {
    const s = n.t.toLowerCase(), theme = THEMES.find(([r]) => r.test(s));
    return { ...n, theme, score: (theme ? theme[3] : 0) + (n.l === 'cs' ? 1 : 0) - (MINOR.test(s) ? 3 : 0) };
  }).filter(n => n.theme).sort((a, b) => b.score - a.score || b.d.localeCompare(a.d));
  let from = dayBack(at, 6), c = pick(from);
  if (c.length < 3) c = pick(from = dayBack(at, 13));
  // Nejdřív to hlavní z každého systému, pak zbytek. Z jednoho tématu nejvýš dvě zprávy.
  const out = [], add = n => { if (n && !out.includes(n) && out.length < 3 && out.filter(m => m.theme === n.theme).length < 2) out.push(n) };
  Object.keys(SYSTEMS).forEach(k => add(c.find(n => n.s === k))); c.forEach(add);
  return { from, out: out.sort((a, b) => b.score - a.score || b.d.localeCompare(a.d)) };
};
if ($('weekly')) {
  const at = typeof NEWS_AT === 'undefined' ? '' : NEWS_AT, w = at ? weekly(all, at) : { out: [] };
  $('week').hidden = !w.out.length;
  if (w.out.length) {
    if (w.from < dayBack(at, 6)) $('week').querySelector('h2').textContent = 'Poslední dva týdny v PPC';
    $('weekat').textContent = `${csDay(w.from)} až ${csDay(at)}. Zprávy se vybírají samy podle tématu a každý den se obnovují.`;
    $('weekly').innerHTML = w.out.map(n => `<li><div class="meta">${[SYSTEMS[n.s], n.theme[1]].filter(Boolean).map(esc).join(', ')}</div><a class="title" href="${esc(n.u)}">${esc(n.t)}</a><p>${n.theme[2]}</p><div class="by">${csDay(n.d)}, ${esc(n.w)}${n.l === 'en' ? ', anglicky' : ''} ${globe(n.t, `Zdroj: ${srcText(n.w, n.u)}`)}</div></li>`).join('');
  }
}
if ($('news')) {
  let sys = SYSTEMS[params.get('system')] ? params.get('system') : '', shown = 20;
  const draw = () => {
    const list = all.filter(n => (!sys || n.s === sys) && (!$('onlycs').checked || n.l === 'cs'));
    $('nsys').innerHTML = [['', 'Všechno'], ...Object.entries(SYSTEMS)].map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === sys}">${t}</button>`).join('');
    $('news').innerHTML = list.slice(0, shown).map(newsItem).join('');
    $('nempty').hidden = list.length > 0; $('nmore').hidden = list.length <= shown;
  };
  $('nsys').onclick = e => { const b = e.target.closest('button'); if (!b) return; sys = b.dataset.k; shown = 20; draw(); $('nsys').querySelector(`[data-k="${sys}"]`).focus() };
  $('onlycs').onchange = () => { shown = 20; draw() };
  $('nmore').onclick = () => { const n = shown; shown += 20; draw(); $('news').children[n]?.querySelector('.title').focus() };
  $('nat').textContent = typeof NEWS_AT === 'undefined' ? '' : `Naposled načteno ${csDay(NEWS_AT)}. Titulky patří webům, na které vedou.`;
  $('changes').innerHTML = CHANGES.map(([d, t]) => `<li><time datetime="${d}">${csDay(d)}</time><p>${t}</p></li>`).join('');
  draw();
}

/* Kurzy a certifikáty */
if (page === 'kurzy') {
  const auto = typeof COURSE_PRICES !== 'undefined'; // píše scripts/kurzy.pl
  const all = ITEMS.filter(x => x.type === 'Kurz' && !/Sklik Akademie: (?!samo|škol)/.test(x.t)).map(x => { const k = Object.keys(COURSE_INFO).find(k => x.id.endsWith(k)); const [price, cert] = COURSE_INFO[k] || ['Placené, cena na webu', '']; return { ...x, price: (auto && COURSE_PRICES[k]) || price, cert, gone: auto && COURSE_MISSING[k] >= 3 } }).filter(x => !x.gone);
  if (auto) $('pat').textContent = `U ${Object.keys(COURSE_PRICES).length} placených kurzů se cena načítá sama, naposled ${csDay(PRICES_AT)}. Ostatní ceny jsou z prosince 2026.`;
  const line = x => `<li><div><a class="title" href="${esc(x.url)}">${esc(x.t)}</a><div class="by">${esc(x.by)}${x.l === 'en' ? ', anglicky' : ''} ${source(x)}</div><p>${esc(x.d)}</p>${level(x)}</div><p class="price">${x.price}</p><p class="cert">${x.cert ? `<b>Certifikát</b>${x.cert}` : ''}</p></li>`;
  const draw = () => {
    const list = all.filter(x => !$('onlycert').checked || x.cert).sort((a, b) => !!b.cert - !!a.cert || best(a, b));
    $('free').innerHTML = list.filter(x => x.codes.has('V')).map(line).join('');
    $('paid').innerHTML = list.filter(x => !x.codes.has('V')).map(line).join('');
  };
  $('onlycert').onchange = draw;
  draw();
}

/* První výzva */
if (page === 'vyzva') {
  const done = new Set(store.get('ppchub-challenge') || []), id = (i, j) => taskIds[i][j];
  const full = i => CHALLENGE[i].tasks.every((_, j) => done.has(id(i, j)));
  $('challenge').innerHTML = CHALLENGE.map((s, i) => `<li><details><summary><span class="num"></span><span class="nm">${s.name}</span><span class="state"></span></summary><div class="in">
    <p class="why">${s.why}</p><ul class="tasks">${s.tasks.map((t, j) => `<li><label class="check"><input type="checkbox" id="${id(i, j)}" ${done.has(id(i, j)) ? 'checked' : ''}><span>${t}</span></label></li>`).join('')}</ul>
    <div class="help"><b>Pomůže ti:</b> ${s.help.map(k => ITEMS.find(x => x.id.endsWith(k))).map(x => `<a href="${esc(x.url)}">${esc(x.t)}</a> ${source(x)}`).join(' ')}</div>
    <details class="sol"><summary>Zkontrolovat řešení</summary><p>${s.check}</p></details></div></details></li>`).join('');
  const boxes = [...$('challenge').children];
  const draw = () => {
    const n = CHALLENGE.filter((_, i) => full(i)).length, next = CHALLENGE.findIndex((_, i) => !full(i));
    boxes.forEach((li, i) => { li.className = full(i) ? 'full' : i === next ? 'now' : ''; li.querySelector('.num').textContent = full(i) ? '✓' : i + 1; li.querySelector('.state').textContent = full(i) ? 'Splněno' : `${CHALLENGE[i].tasks.filter((_, j) => done.has(id(i, j))).length} z ${CHALLENGE[i].tasks.length}` });
    $('fill').style.width = n / CHALLENGE.length * 100 + '%'; $('count').textContent = `Splněno ${n} z ${CHALLENGE.length} kroků`; $('win').hidden = next !== -1;
    return next;
  };
  const first = draw(); if (first >= 0) boxes[first].firstChild.open = true;
  $('challenge').onchange = e => {
    const i = taskIds.findIndex(t => t.includes(e.target.id)); if (i < 0) return;
    const was = full(i); flip('ppchub-challenge', done, e.target.id, e.target.checked);
    const next = draw(); if (!was && full(i) && next >= 0) boxes[next].firstChild.open = true;
  };
}

/* Moje knihovna */
if (page === 'moje') {
  const has = k => (store.get(k) || []), n = (key, ids) => { const h = new Set(has(key)); return ids.filter(x => h.has(x)).length }, ch = new Set(has('ppchub-challenge'));
  const tracks = [['První výzva', 'vyzva.html', taskIds.filter(t => t.every(x => ch.has(x))).length, taskIds.length, n('ppchub-challenge', taskIds.flat())], ['Prvních 90 dní', 'plan.html', n('ppchub-plan', planIds.flat()), planIds.flat().length],
    ...Object.keys(PATHS).map(k => ['Cesta: ' + LEVELS[k], 'cesta.html?uroven=' + k, n('ppchub-path', stepIds(k, PATHS[k].steps)), PATHS[k].steps.length]),
    ...Object.keys(ROUTES).map(k => ['Téma: ' + ROUTES[k][0], 'temata.html?tema=' + k, routeDone(k), ROUTES[k][2].length]),
    ...Object.keys(COURSES).map(k => [SYSTEMS[k], FILES[k], n('ppchub-course', stepIds(k, COURSES[k].steps)), COURSES[k].steps.length]),
    ...CHECKLISTS.map(c => ['Checklist: ' + c[1], 'checklisty.html?list=' + c[0], n('ppchub-check', checkIds(c)), checkIds(c).length])].filter(([, , n, , any]) => n || any);
  // Jen to, co je rozdělané. Prázdné postupy by nováčka jen mátly.
  $('tracks').innerHTML = tracks.map(([t, u, n, all]) => `<li><a class="title" href="${u}">${n === all ? '✓ ' : ''}${t}</a><div class="track"><i style="width:${n / all * 100}%"></i></div><span>${n} z ${all}</span></li>`).join('')
    || '<li class="none"><p>Zatím nemáš nic rozdělané. Začni <a href="cesta.html?uroven=junior">cestou od nuly</a> nebo <a href="vyzva.html">první výzvou</a>.</p></li>';
  const SHELF = { ...Object.fromEntries(MARKS.map(([k, t]) => [k, [t, x => marks[k].has(x.id)]])), stars: ['Moje hodnocení', x => mine[x.id]] };
  let cur = SHELF[params.get('police')] ? params.get('police') : Object.keys(SHELF).find(k => ITEMS.some(SHELF[k][1])) || 'fav';
  const tabs = () => { $('shelves').innerHTML = Object.entries(SHELF).map(([k, [t, f]]) => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${t} ${ITEMS.filter(f).length}</button>`).join('') };
  const draw = () => {
    tabs();
    const list = ITEMS.filter(SHELF[cur][1]).sort((a, b) => (mine[b.id] || 0) - (mine[a.id] || 0) || best(a, b));
    $('list').innerHTML = list.map(row).join('');
    $('empty').hidden = list.length > 0;
  };
  $('shelves').onclick = e => { const b = e.target.closest('button'); if (!b) return; cur = b.dataset.k; draw(); $('shelves').querySelector(`[data-k="${cur}"]`).focus() };
  // Záloha: soubor s vlastními značkami. Nahrání nic nemaže, jen přidá.
  const LISTS = ['fav', 'saved', 'seen', 'plan', 'course', 'challenge', 'path', 'check'].map(k => 'ppchub-' + k);
  $('export').onclick = () => {
    const data = Object.fromEntries([...LISTS, 'ppchub-stars'].map(k => [k, store.get(k)]).filter(([, v]) => v));
    const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([JSON.stringify({ web: 'PPChub', data })], { type: 'application/json' })); l.download = 'moje-knihovna-ppchub.json'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 1000);
    $('bmsg').textContent = 'Záloha je stažená.';
  };
  $('import').onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const { web, data } = JSON.parse(await file.text()); if (web !== 'PPChub' || !data || typeof data !== 'object') throw 0;
      for (const k of LISTS) if (Array.isArray(data[k])) store.set(k, [...new Set([...has(k), ...data[k].filter(v => typeof v === 'string' && v.length < 500)])]);
      const stars = Object.entries(data['ppchub-stars'] || {}).filter(([k, v]) => ITEMS.some(x => x.id === k) && [1, 2, 3, 4, 5].includes(v));
      store.set('ppchub-stars', { ...Object.fromEntries(stars), ...store.get('ppchub-stars') });
      location.reload();
    } catch { $('bmsg').textContent = 'Tenhle soubor není záloha z PPChubu.'; e.target.value = '' }
  };
  bindList($('list'), tabs);
  draw();
}

/* Hledání: jednoduché skloňování (odřízne koncovku) a slova, která lidé píšou jinak než my */
const SAME = { negativni: 'vylucujici', negativa: 'vylucujici', remarketing: 'retargeting', kalendar: 'akce', konference: 'akce', skoleni: 'kurz' };
const stem = w => w.length > 5 ? w.slice(0, -1) : w.length === 5 ? w.slice(0, 4) : w;
const wordsOf = q => plain(q).split(/[^a-z0-9]+/).filter(Boolean).map(w => [stem(w), ...Object.keys(SAME).filter(k => stem(k) === stem(w)).map(k => stem(SAME[k]))]);
const hasAll = (words, hay) => words.every(ws => ws.some(w => hay.includes(w)));
// Vlastní obsah webu: pojmy, akce, checklisty a stránky. Slovo musí začínat stejně, aby „pno“ nenašlo kdeco.
const OWN = () => {
  const today = new Date().toLocaleDateString('sv-SE'), mk = (kind, t, text, url, more = '') => ({ kind, t, text, url, name: ' ' + plain(t + ' ' + more).replace(/[^a-z0-9]+/g, ' '), hay: ' ' + plain([kind, t, text, more].join(' ')).replace(/[^a-z0-9]+/g, ' ') });
  return [
    ...GLOSS.map(g => mk('Pojem', g[0], g[1], 'slovnicek.html?q=' + encodeURIComponent(g[0]), g[5] || '')),
    ...EVENTS.filter(e => e[1] >= today).map(e => mk('Akce', e[2], `${new Date(e[0] + 'T12:00:00').toLocaleDateString('cs-CZ')}${e[3] === 'Jinde' ? '' : ', ' + e[3]}. ${e[5]}`, 'eventy.html?mesto=' + e[3], e[3] + ' ' + e[4])),
    ...CHECKLISTS.map(c => mk('Checklist', c[1], c[2], 'checklisty.html?list=' + c[0], 'checklist kontrola')),
    ...Object.entries(COURSES).map(([k, c]) => mk('Stránka', SYSTEMS[k], c.intro, FILES[k], 'douceni kurz')),
    ...Object.entries(ROUTES).map(([k, r]) => mk('Téma', r[0], r[1], 'temata.html?tema=' + k, 'uceni tema')),
    ...[['Cesta pro juniory', 'Krok za krokem od úplného začátku.', 'cesta.html?uroven=junior', 'zacatek zacinam junior od nuly'], ['První výzva', 'Postav si kampaň nanečisto.', 'vyzva.html', 'ukol cviceni praxe'], ['Prvních 90 dní', 'Co dělat první tři měsíce v práci.', 'plan.html', 'plan prace'], ['Základy a kalkulačka', 'Spočítej si PNO, ROAS i zisk a zkus napsat reklamu.', 'zaklady.html', 'pno roas cpa ctr cpc vypocet'], ['Tipy a růst', 'Rady z praxe a jak se posunout.', 'tipy.html', 'kariera plat'], ['Eventy', 'Marketingové akce v Brně, Praze i jinde.', 'eventy.html', 'akce konference kalendar'], ['Kurzy a certifikáty', 'Zdarma i placené.', 'kurzy.html', 'certifikace skoleni'], ['Nástroje', 'Co se v PPC hodí každý den.', 'nastroje.html', 'nastroj'], ['Novinky', 'Co je v PPC nového.', 'novinky.html', 'aktuality zpravy'], ['Checklisty', 'Co zkontrolovat, než něco spustíš.', 'checklisty.html', 'kontrola'], ['PPChub jako aplikace', 'Přidej si ho na plochu.', 'apka.html', 'stahnout instalace mobil offline']].map(p => mk('Stránka', ...p)),
  ];
};

/* Knihovna s filtry */

if (page === 'knihovna') {
  const f = { system: SYSTEMS[params.get('system')] || params.get('system') === 'spolecne' ? params.get('system') : '', q: params.get('q') || '', tema: TOPICS[params.get('tema')] ? params.get('tema') : '', typ: new Set((params.get('typ') || '').split(',').filter(t => TYPES.includes(t))), jazyk: params.get('jazyk') || '', min: +params.get('min') || 0, uroven: LEVELS[params.get('uroven')] ? params.get('uroven') : { zacatek: 'junior', dal: 'lehce' }[params.get('pro')] || '', moje: params.get('moje') || '', razeni: params.get('razeni') || 'hvezdy' };
  let shown = 20;
  $('find').value = f.q;
  const radio = (name, opts, v) => opts.map(([k, t]) => `<label><input type="radio" name="${name}" id="${name}-${k || 'vse'}" value="${k}" ${String(v) === String(k) ? 'checked' : ''}>${t}</label>`).join('');
  $('filters').innerHTML = `<fieldset><legend>Systém</legend>${radio('system', [['', 'Všechny'], ...Object.entries(SYSTEMS), ['spolecne', 'Společné']], f.system)}</fieldset>
    <fieldset><legend>Úroveň</legend>${radio('uroven', [['', 'Všechny'], ...Object.entries(LEVELS)], f.uroven)}</fieldset>
    <fieldset><legend>Typ</legend>${TYPES.map(t => `<label><input type="checkbox" name="typ" id="typ-${plain(t)}" value="${t}" ${f.typ.has(t) ? 'checked' : ''}>${t}<span data-c="${t}"></span></label>`).join('')}</fieldset>
    <fieldset><legend>Hvězdičky</legend>${radio('min', [[0, 'Všechny'], [3, '3 a víc'], [4, '4 a víc'], [5, 'Jen 5']], f.min)}</fieldset>
    <fieldset><legend>Téma</legend>${radio('tema', [['', 'Všechna'], ...Object.entries(TOPICS)], f.tema)}</fieldset>
    <fieldset><legend>Jazyk</legend>${radio('jazyk', [['', 'Všechny'], ['cs', 'Česky'], ['en', 'Anglicky']], f.jazyk)}</fieldset>
    <fieldset><legend>Moje</legend>${radio('moje', [['', 'Všechno'], ...MARKS.map(([k, t]) => [k, t]), ['hodnocene', 'Moje hodnocené']], f.moje)}</fieldset>
    <button type="button" id="reset">Zrušit filtry</button>`;
  $('sort').value = f.razeni;
  const own = OWN(), LIMIT = { Téma: 1, Pojem: 2, Akce: 3, Checklist: 3, 'Stránka': 2 };
  $('found').parentNode.insertAdjacentHTML('beforebegin', '<section class="ours" id="ours" aria-label="Na PPChubu" hidden></section>');
  const ours = () => {
    const words = wordsOf(f.q).map(ws => ws.map(w => ' ' + w)), left = { ...LIMIT };
    if (plain(f.q).length < 2 || !words.length) return [];
    const exact = plain(f.q);
    const found = own.filter(x => hasAll(words, x.hay)).map(x => ({ ...x, r: plain(x.t) === exact ? 0 : hasAll(words, x.name) ? 1 : 2 })).sort((a, b) => a.r - b.r);
    // Zmínka jen v popisu se ukáže, až když nic nesedí názvem
    return found.filter(x => (x.r < 2 || found[0].r === 2) && left[x.kind]-- > 0).slice(0, 6);
  };
  const hits = skipType => { const words = wordsOf(f.q); return ITEMS.filter(x =>
    (!f.system || (f.system === 'spolecne' ? !x.systems.length : x.systems.includes(f.system))) && (!f.tema || x.topics.includes(f.tema)) && (skipType || !f.typ.size || f.typ.has(x.type)) && (!f.jazyk || x.l === f.jazyk) && x.stars >= f.min
    && (!f.uroven || x.level === f.uroven) && (!f.moje || (marks[f.moje] ? marks[f.moje].has(x.id) : mine[x.id])) && hasAll(words, x.hay)) };
  const SORT = { hvezdy: best, nove: (a, b) => b.year - a.year || best(a, b), kratke: (a, b) => (a.min || 1e9) - (b.min || 1e9) || best(a, b), moje: (a, b) => (mine[b.id] || 0) - (mine[a.id] || 0) || best(a, b) };
  const plural = n => n === 1 ? 'zdroj' : n > 1 && n < 5 ? 'zdroje' : 'zdrojů';
  const draw = () => {
    const list = hits().sort(SORT[f.razeni] || best), all = hits(true);
    const one = f.typ.size === 1 ? [...f.typ][0] : "", kind = MAIN.find(([t]) => t === one)?.[1];
    markTabs(one, f.tema, !f.typ.size && !f.tema);
    const name = [kind, SYSTEMS[f.system], TOPICS[f.tema]].filter(Boolean).join(': ') || 'Knihovna';
    $('h').textContent = name;
    $('intro').textContent = f.tema ? INTRO[f.tema] : 'Všechno, z čeho se dá PPC učit. Vyber si systém, téma nebo typ.';
    document.title = name + ' | PPChub';
    for (const s of $('filters').querySelectorAll('[data-c]')) s.textContent = all.filter(x => x.type === s.dataset.c).length;
    const mineHits = ours();
    $('ours').hidden = !mineHits.length;
    $('ours').innerHTML = mineHits.length ? `<h2>Na PPChubu</h2><ul>${mineHits.map(x => `<li><b>${x.kind}</b><div><a class="title" href="${esc(x.url)}">${esc(x.t)}</a><p>${esc(x.text.replace(/<[^>]*>/g, ''))}</p></div></li>`).join('')}</ul>` : '';
    $('found').textContent = list.length ? `${list.length} ${plural(list.length)}${f.q ? ` pro „${f.q}“` : ''}` : f.moje ? 'Zatím tu nic nemáš. Ulož si zdroj nebo mu dej hvězdičky.' : mineHits.length ? 'Mezi články, videi a podcasty nic není.' : 'Nic jsme nenašli. Zkus jiné slovo nebo zruš některý filtr.';
    $('list').innerHTML = list.slice(0, shown).map(row).join('');
    $('more').hidden = list.length <= shown;
    const p = new URLSearchParams(Object.entries({ system: f.system, tema: f.tema, q: f.q, typ: [...f.typ].join(','), jazyk: f.jazyk, min: f.min || '', uroven: f.uroven, moje: f.moje, razeni: f.razeni === 'hvezdy' ? '' : f.razeni }).filter(([, v]) => v));
    try { history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '')) } catch {}
  };
  $('filters').onchange = e => { const { name, value, checked } = e.target; if (name === 'typ') checked ? f.typ.add(value) : f.typ.delete(value); else f[name] = name === 'min' ? +value : value; shown = 20; draw() };
  $('sort').onchange = e => { f.razeni = e.target.value; draw() };
  $('find').oninput = e => { f.q = e.target.value.trim(); shown = 20; draw() };
  $('find').form.onsubmit = e => { e.preventDefault(); $('list').scrollIntoView({ block: 'start' }) };
  $('more').onclick = () => { const n = shown; shown += 20; draw(); $('list').children[n]?.querySelector('.title').focus() };
  $('reset').onclick = () => { location.href = 'knihovna.html' };
  bindList($('list'));
  if (innerWidth < 900) $('fbox').open = false;
  draw();
}

/* Plán na 90 dní */
if (page === 'plan') {
  const done = new Set(store.get('ppchub-plan') || []);
  $('plan').innerHTML = PLAN.map((p, i) => `<article class="phase"><div><p class="when">${p.when}</p><h2>${p.name}</h2><p class="goal">Hotovo, když: ${p.goal}</p></div><ul>${p.steps.map(([s], j) => `<li><label><input type="checkbox" id="${planIds[i][j]}" ${done.has(planIds[i][j]) ? 'checked' : ''}><span>${s}</span></label></li>`).join('')}</ul></article>`).join('');
  const total = PLAN.reduce((n, p) => n + p.steps.length, 0);
  const draw = () => { const n = $('plan').querySelectorAll('input:checked').length; $('fill').style.width = n / total * 100 + '%'; $('count').textContent = `Hotovo ${n} z ${total}` };
  $('plan').onchange = e => { flip('ppchub-plan', done, e.target.id, e.target.checked); draw() };
  draw();
}

/* Základy: kalkulačka, psaní reklamy, slovníček */
if (page === 'zaklady') {
  const nf = (n, d = 0) => n.toLocaleString('cs-CZ', { maximumFractionDigits: d });
  const drawCalc = () => {
    const [cost, impr, click, conv, rev, mar] = ['cost', 'impr', 'click', 'conv', 'rev', 'mar'].map(k => Math.max(0, +$('c-' + k).value || 0));
    const r = (a, b, unit, m = 1, d = 1) => b ? nf(a / b * m, d) + '\u00a0' + unit : '–';
    $('figs').innerHTML = [
      ['CTR', r(click, impr, '%', 100, 2), 'prokliky ÷ zobrazení'], ['CPC', r(cost, click, 'Kč'), 'útrata ÷ prokliky'], ['Konverzní poměr', r(conv, click, '%', 100, 2), 'objednávky ÷ prokliky'],
      ['CPA', r(cost, conv, 'Kč', 1, 0), 'útrata ÷ objednávky'], ['PNO', r(cost, rev, '%', 100), 'útrata ÷ tržby'], ['ROAS', r(rev, cost, '%', 100, 0), 'tržby ÷ útrata'],
    ].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}</dd><dd>${c}</dd></div>`).join('');
    const profit = rev * mar / 100 - cost;
    $('verdict').textContent = `Po zaplacení reklamy ${profit >= 0 ? 'zbývá' : 'chybí'} ${nf(Math.abs(profit))} Kč. Při marži ${nf(mar, 1)} % je hranice zisku PNO ${nf(mar, 1)} %.`;
  };
  $('calc').oninput = drawCalc;
  drawCalc();
  const FIELDS = [['Nadpis 1', 30, 'Běžecké boty pro začátečníky'], ['Nadpis 2', 30, 'Vrácení do 90 dnů zdarma'], ['Nadpis 3', 30, 'Poradíme s výběrem velikosti'], ['Popisek', 90, 'Vyber si z 200 modelů skladem. Změř si nohu podle návodu a boty máš zítra doma.']];
  $('writer').innerHTML = FIELDS.map(([n, , v], i) => `<label for="w${i}">${n} <span></span><input id="w${i}" type="text" value="${esc(v)}" autocomplete="off"></label>`).join('');
  const drawAd = () => {
    const v = FIELDS.map(([, m], i) => { const el = $('w' + i), n = [...el.value].length; el.parentNode.classList.toggle('over', n > m); el.parentNode.querySelector('span').textContent = n > m ? `${n} / ${m}, zkrať` : `${n} / ${m}`; return el.value.trim() });
    $('adh').textContent = v.slice(0, 3).filter(Boolean).join(' | ') || 'Sem přijde nadpis';
    $('add').textContent = v[3];
  };
  $('writer').oninput = drawAd;
  drawAd();
  $('gloss').innerHTML = ['Klíčové slovo', 'Vyhledávací dotaz', 'Konverze', 'CTR', 'CPC', 'CPA', 'PNO', 'ROAS', 'Vstupní stránka'].map(t => GLOSS.find(g => g[0] === t)).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  own('gloss', 'Zdroj: vlastní texty PPChubu. Přesné definice najdeš v <a href="https://support.google.com/google-ads/?hl=cs">nápovědě Google Ads</a>.');
}

/* Checklisty: nejdřív výběr situace, pak krátké úkoly */
if (page === 'checklisty') {
  const done = new Set(store.get('ppchub-check') || []), cur = CHECKLISTS.find(c => c[0] === params.get('list'));
  const ids = checkIds, count = c => ids(c).filter(x => done.has(x)).length;
  $('pick').hidden = !!cur; $('one').hidden = !cur;
  if (!cur) $('pick').innerHTML = CHECKLISTS.map(c => `<li><a href="?list=${c[0]}"><b>${c[1]}</b><span>${count(c) ? `hotovo ${count(c)} z ${ids(c).length}` : `${ids(c).length} úkolů`}</span></a></li>`).join('');
  else {
    $('cname').textContent = cur[1]; $('cwhen').textContent = cur[2];
    $('clist').innerHTML = cur[3].map(([name, items], i) => `<li><h2>${i + 1}. ${name}</h2><ul>${items.map(([what, how, ok, where, note, s]) => {
      const id = tid('check-' + cur[0], what), src = CHECK_SOURCES[s];
      return `<li><input type="checkbox" id="${id}" ${done.has(id) ? 'checked' : ''}><div><label for="${id}">${what}</label><details><summary>Jak na to<span class="sr">: ${what}</span></summary>${where ? `<p class="where"><b>Kde:</b> ${where}</p>` : ''}<ol class="how-to">${how.map(x => `<li>${x}</li>`).join('')}</ol><p class="okay"><b>Hotovo, když</b> ${ok}</p>${note ? `<p class="note2"><b>Pozor:</b> ${note}</p>` : ''}<p class="by">${src ? `Zdroj: <a href="${src[1]}">${src[0]}</a>` : 'Vlastní rada PPChubu'}</p></details></div></li>`;
    }).join('')}</ul></li>`).join('');
    if (cur[0] === 'tyden') $('sym').innerHTML = `<h2>Když se čísla zhorší</h2><p>Najdi, co se stalo, a začni tímhle.</p><dl>${SYMPTOMS.map(([a, b]) => `<div><dt>${a}</dt><dd>Prověř: ${b[0].toLowerCase() + b.slice(1)}</dd></div>`).join('')}</dl><p class="by">Zdroj: <a href="${CHECK_SOURCES.swydo[1]}">${CHECK_SOURCES.swydo[0]}</a></p>`;
    const draw = () => { const n = count(cur), all = ids(cur).length; $('fill').style.width = n / all * 100 + '%'; $('count').textContent = n === all ? 'Všechno hotovo' : `Hotovo ${n} z ${all}`; $('creset').hidden = !n };
    $('clist').onchange = e => { flip('ppchub-check', done, e.target.id, e.target.checked); draw() };
    $('creset').onclick = () => { ids(cur).forEach(x => { flip('ppchub-check', done, x, false); $(x).checked = false }); draw(); $('cprint').focus() };
    $('cprint').onclick = () => print();
    // Do tisku se vysvětlení rozbalí a barvy přepnou na světlé
    let theme, shut = [];
    addEventListener('beforeprint', () => { const h = document.documentElement.dataset; theme = h.theme; h.theme = 'light'; shut = [...document.querySelectorAll('#clist details:not([open])')]; shut.forEach(d => { d.open = true }) });
    addEventListener('afterprint', () => { document.documentElement.dataset.theme = theme; shut.forEach(d => { d.open = false }) });
    draw();
  }
}

/* Slovníček s hledáním */
const byName = [...GLOSS].sort((a, b) => a[0].localeCompare(b[0], 'cs'));
if (page === 'slovnicek') {
  let group = '';
  const draw = () => {
    const words = plain($('gq').value).split(/\s+/).filter(Boolean);
    const rank = g => { const n = plain(g[0]), a = plain(g[5]); return words.every(w => n.includes(w)) ? 0 : words.every(w => a.includes(w)) ? 1 : 2 };
    const list = byName.filter(g => (!group || g[2] === group) && words.every(w => plain([g[0], g[1], g[3], g[5]].join(' ')).includes(w))).sort((a, b) => words.length ? rank(a) - rank(b) : 0);
    $('ggroups').innerHTML = [['', 'Všechno'], ...Object.entries(GLOSS_GROUPS)].map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === group}">${t}</button>`).join('');
    $('gcount').textContent = `${list.length} ${list.length === 1 ? 'pojem' : list.length > 1 && list.length < 5 ? 'pojmy' : 'pojmů'}`;
    $('gempty').hidden = list.length > 0;
    $('terms').innerHTML = list.map(([t, d, g, ex, s, alt]) => `<div class="term"><dt>${t}</dt><dd><p>${d}</p><p class="ex"><b>Příklad:</b> ${esc(ex)}</p><p class="by">${GLOSS_GROUPS[g]}${s ? `, <a href="https://support.google.com/google-ads/answer/${s}?hl=cs">nápověda Google<span class="sr">: ${t}</span></a>` : ''}</p></dd></div>`).join('');
  };
  $('gq').value = params.get('q') || '';
  $('gq').oninput = draw;
  $('gform').onsubmit = e => e.preventDefault();
  $('ggroups').onclick = e => { const b = e.target.closest('button'); if (!b) return; group = b.dataset.k; draw(); $('ggroups').querySelector(`[data-k="${group}"]`).focus() };
  own('terms', 'Zdroj: vysvětlení a příklady jsou vlastní texty PPChubu. Kde je v nápovědě Googlu článek o stejné věci, vede na něj odkaz.');
  draw();
}

/* Tipy a růst */
if (page === 'tipy') {
  for (const a of document.querySelectorAll('.science a')) a.insertAdjacentHTML('afterend', ' ' + source(ITEMS.find(x => x.url === a.href)));
  $('tips').innerHTML = TIPS.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('');
  $('routine').innerHTML = ROUTINE.map(([a, b]) => `<div><h3>${a}</h3><ul>${b.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('');
  own('tips', 'Zdroj: vlastní texty PPChubu, ne citace. Podložené rady s autorem najdeš v <a href="knihovna.html?tema=praxe">knihovně</a>.');
  $('grow').innerHTML = GROW.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('');
}

/* Eventy: kalendář i výběr na úvodní stránce */
const evDate = s => new Date(s + 'T12:00:00');
const evItem = ([a, b, name, city, place, text, url, note], i) => {
  const from = evDate(a), to = evDate(b), full = d => d.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long' }), month = d => full(d).replace(/^\d+\.\s*/, '');
  const days = a === b ? `${from.getDate()}.` : from.getMonth() === to.getMonth() ? `${from.getDate()}.–${to.getDate()}.` : `${from.getDate()}.`;
  return `<li><p class="when"><time datetime="${a}"><b>${days}</b> <span>${month(from)} ${from.getFullYear()}</span></time>${from.getMonth() === to.getMonth() ? '' : `<span>až ${full(to)}</span>`}</p>
    <div><h3><a href="${esc(url)}">${esc(name)}</a></h3><p class="place">${esc([city === 'Jinde' ? '' : city, place].filter(Boolean).join(', '))}</p><p>${esc(text)}</p><div class="by">${esc(note)} ${globe(name, `Zdroj termínu: ${srcText(...(EVENT_SOURCE[name] || ['web pořadatele', url]))}`)}</div></div>
    <button type="button" data-ics="${EVENTS.findIndex(e => e[2] === name && e[0] === a)}" aria-label="Uložit do kalendáře: ${esc(name)}">Do kalendáře</button></li>`;
};
if ($('evlist')) {
  const pad = n => String(n).padStart(2, '0'), now = new Date(), today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const next = EVENTS.filter(e => e[1] >= today).sort((x, y) => x[0].localeCompare(y[0]));
  let city = ['Brno', 'Praha', 'Online', 'Jinde'].includes(params.get('mesto')) ? params.get('mesto') : '';
  const draw = () => {
    const list = page === 'home' ? next.filter(e => e[3] !== 'Online').slice(0, 3) : next.filter(e => !city || e[3] === city);
    $('evlist').innerHTML = list.map(evItem).join('');
    if (page === 'home') return;
    $('evempty').hidden = list.length > 0;
    $('cities').innerHTML = ['', 'Praha', 'Brno', 'Online', 'Jinde'].map(c => `<button type="button" data-c="${c}" aria-pressed="${c === city}">${c || 'Všechny'} ${next.filter(e => !c || e[3] === c).length}</button>`).join('');
  };
  if (page !== 'home') {
    $('cities').onclick = e => { const b = e.target.closest('button'); if (!b) return; city = b.dataset.c; draw(); $('cities').querySelector(`[data-c="${city}"]`).focus() };
    if (typeof EVENTS_AT !== 'undefined') $('evat').textContent = `Nové akce se hledají samy každý den, naposled ${csDay(EVENTS_AT)}. Prošlé z kalendáře samy zmizí.`;
    $('tba').innerHTML = EVENTS_TBA.filter(t => !next.some(e => e[2] === t[0])).map(([n, last, d, u]) => `<li><h3><a href="${esc(u)}">${esc(n)}</a></h3><p>${esc(d)}</p><div class="by">Naposled ${esc(last)} ${globe(n, `Zdroj: web pořadatele, ${srcText('', u)}`)}</div></li>`).join('');
  }
  $('evlist').onclick = e => {
    const b = e.target.closest('[data-ics]'); if (!b) return;
    const [a, z, name, c, place, text, url] = EVENTS[b.dataset.ics], end = evDate(z); end.setDate(end.getDate() + 1);
    const t = s => s.replace(/[\\,;]/g, '\\$&'), d = s => s.replace(/-/g, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PPChub//CS', 'BEGIN:VEVENT', `UID:${a}-${b.dataset.ics}@ppchub`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${d(a)}`, `DTEND;VALUE=DATE:${end.getFullYear()}${pad(end.getMonth() + 1)}${pad(end.getDate())}`, `SUMMARY:${t(name)}`, `LOCATION:${t([place, c === 'Jinde' ? '' : c].filter(Boolean).join(', '))}`, `DESCRIPTION:${t(text)}`, `URL:${url}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); l.download = plain(name).replace(/[^a-z0-9]+/g, '-') + '.ics'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 1000);
  };
  draw();
}

/* Nástroje podle použití */
if (page === 'nastroje') {
  const all = ITEMS.filter(x => x.type === 'Nástroj');
  let free = false;
  const draw = () => { $('tools').innerHTML = TOOL_GROUPS.map(([name, text, keys]) => [name, text, keys.map(k => all.find(x => x.url.includes(k))).filter(x => !free || x.codes.has('V'))]).filter(g => g[2].length).map(([name, text, list]) => `<section class="tgroup"><div><h2>${name}</h2><p>${text}</p></div><ul>${list.map(x => `<li><a class="title" href="${esc(x.url)}">${esc(x.t)}</a>${x.codes.has('V') ? '' : '<b class="paid">Placené</b>'}<p>${esc(x.d)}</p><div class="by">${[x.by, ...x.systems.map(k => SYSTEMS[k]), x.l === 'en' ? 'anglicky' : '', LEVELS[x.level].toLowerCase()].filter(Boolean).map(esc).join(', ')} ${source(x)}</div></li>`).join('')}</ul></section>`).join('') };
  $('onlyfree').onchange = e => { free = e.target.checked; draw() };
  draw();
}

/* Návštěvnost přes Google Analytics. Nic neukládá do prohlížeče: místo cookies dostane Google jen paměť otevřené stránky.
   Každá stránka se proto počítá jako nový návštěvník. Měří se jen veřejný web a jde to vypnout v patičce. */
{
  const off = !!store.get('pc-nemerit');
  document.querySelectorAll('.nomeas').forEach(b => {
    b.textContent = off ? 'Zapnout měření návštěvnosti' : 'Vypnout měření návštěvnosti';
    b.onclick = () => { store.set('pc-nemerit', !off); location.reload() };
  });
  if (!off && location.origin === 'https://ppchub.vercel.app') {
    const jar = new Map();
    Object.defineProperty(document, 'cookie', {
      configurable: true,
      get: () => [...jar].map(([k, v]) => `${k}=${v}`).join('; '),
      set: s => {
        const [pair, ...attrs] = String(s).split(';'), i = pair.indexOf('='), k = pair.slice(0, i).trim();
        const exp = attrs.find(a => /^\s*expires=/i.test(a));
        if (exp && Date.parse(exp.split('=')[1]) < Date.now()) jar.delete(k); else jar.set(k, pair.slice(i + 1));
      },
    });
    window.dataLayer = window.dataLayer || [];
    const gtag = function () { dataLayer.push(arguments) }; // Google čte přímo arguments, pole by přeskočil
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    // Co kdo hledá (?q=), maže z adres nastavení Redact data v Google Analytics, page_location z kódu Google ignoruje
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-P5XMSDP3';
    document.head.append(s);
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  }
}

// Kapitoly videa na stránce Google Ads
if ($('pruvodce')) document.querySelectorAll('.kap a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const v = $('pruvodce'), t = +a.dataset.t; const go = () => { v.currentTime = t; v.play().catch(() => {}) }; if (v.readyState) go(); else { v.addEventListener('loadedmetadata', go, { once: true }); v.preload = 'auto'; v.load() } v.scrollIntoView({ block: 'nearest' }) }));
