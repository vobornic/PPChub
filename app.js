const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };
const page = document.body.dataset.page, params = new URLSearchParams(location.search);

/* Hlavička a patička společné pro všechny stránky */
const link = (href, key, text) => `<a href="${href}"${page === key ? ' aria-current="page"' : ''}>${text}</a>`;
const FILES = { google: 'google-ads.html', sklik: 'sklik.html', meta: 'meta-ads.html' };
const LOGO = '<a class="logo" href="index.html" aria-label="PPChub, úvod"><b>PPC</b>hub</a>';
$('top').innerHTML = `<div class="bar1">${LOGO}
  <form class="find" action="knihovna.html" role="search"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><input id="find" type="search" name="q" aria-label="Hledat v PPChubu" placeholder="Hledej články, videa, podcasty" value="${esc(params.get('q') || '')}"></form>
  <nav aria-label="Hlavní">${link('vyzva.html', 'vyzva', 'Výzva')}${link('plan.html', 'plan', '90 dní')}${link('zaklady.html', 'zaklady', 'Základy')}${link('kurzy.html', 'kurzy', 'Kurzy')}${link('tipy.html', 'tipy', 'Tipy')}</nav><a class="mine" href="moje.html"${page === 'moje' ? ' aria-current="page"' : ''}>♥ Moje knihovna</a></div>`;
$('tabs').innerHTML = `` + Object.entries(SYSTEMS).map(([k, v]) => link(FILES[k], k, v)).join('') + link('knihovna.html', 'knihovna', 'Knihovna');
$('foot').innerHTML = LOGO + '<p>Odkazy vedou na weby a kanály jejich autorů. Zdroje ověřeny v prosinci 2026. Hodnocení, uložené položky i postup v plánu zůstávají jen v tvém prohlížeči.</p>';

/* Všechny zdroje na jedné hromadě */
const mk = (type, id, t, url, by, l, d, tp, code, year, extra) => {
  const codes = new Set(code.replace('$', '')); if (!code.includes('$')) codes.add('V');
  if (year >= 2024) codes.add('A');
  const x = { type, id, t, url, by, l, d, topics: tp.split(' ').filter(k => TOPICS[k]), systems: tp.split(' ').filter(k => SYSTEMS[k]), codes, year: year || 0, stars: codes.size, ...extra };
  x.hay = plain([t, by, d, type, ...x.topics.map(k => TOPICS[k]), ...x.systems.map(k => SYSTEMS[k])].join(' '));
  return x;
};
const minutes = s => { const h = /(\d+) h/.exec(s), m = /(\d+) min/.exec(s); return (h ? h[1] * 60 : 0) + (m ? +m[1] : 0) };
const ITEMS = [
  ...VIDEOS.map(([id, t, by, l, len, y, tp, c]) => mk('Video', 'v:' + id, t, 'https://www.youtube.com/watch?v=' + id, by, l, '', tp, c, y, { len, min: minutes(len), img: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` })),
  ...LINKS.map(([g, t, u, by, l, d, tp, c]) => mk(g, 'l:' + u, t, u, by, l, d, tp, c, +(/20\d\d/.exec(by) || [0])[0])),
  ...PODCASTS.map(([id, t, by, l, d, tp, last, img, c]) => mk('Podcast', 'p:' + id, t, 'https://open.spotify.com/show/' + id, by, l, d, tp, c, 0, { last, img: 'https://i.scdn.co/image/' + img })),
  ...STUDIES.map(([t, u, by, y, d, tp, c]) => mk('Studie', 's:' + u, t, u, by, 'en', d, tp, c, y)),
];
const TYPES = ['Video', 'Článek', 'Podcast', 'Studie', 'Kurz', 'Nápověda', 'Nástroj', 'Blog'];

/* Hvězdičky */
const mine = store.get('ppchub-stars') || {};
// Značky u zdrojů: klíč, název, název po zapnutí
const MARKS = [['fav', 'Oblíbené', '♥'], ['saved', 'Na později', '⚑'], ['seen', 'Hotovo', '✓']];
const marks = Object.fromEntries(MARKS.map(([k]) => [k, new Set(store.get('ppchub-' + k) || [])]));
const starRow = n => `<span class="stars" aria-hidden="true">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
const rating = x => `<details class="rate"><summary>${starRow(x.stars)}<span class="sr">Hodnocení PPChubu: </span>${x.stars} z 5</summary><ul>${Object.entries(CRITERIA).map(([k, v]) => `<li class="${x.codes.has(k) ? 'has' : ''}">${x.codes.has(k) ? '★' : '☆'} ${v}<span class="sr">${x.codes.has(k) ? ': ano' : ': ne'}</span></li>`).join('')}</ul></details>`;
const myStars = x => `<div class="my" role="group" aria-label="Moje hodnocení: ${esc(x.t)}"><span>Moje</span>${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-pressed="${mine[x.id] === n}" class="${n <= (mine[x.id] || 0) ? 'on' : ''}" aria-label="${n} z 5">★</button>`).join('')}</div>`;
const facts = x => [x.by, x.type === 'Video' || x.type === 'Studie' ? x.year : '', x.l === 'en' ? 'anglicky' : '', x.last ? `poslední díl ${x.last}` : '', x.type === 'Studie' && !x.codes.has('V') ? 'zdarma jen abstrakt' : x.codes.has('V') ? '' : 'placené'].filter(Boolean).map(esc).join(', ');
const media = x => x.img ? `<img src="${x.img}" alt="" loading="lazy">${x.len ? `<i>${x.len}</i>` : ''}` : `<b>${x.type}</b>`;
const row = x => `<li class="item" data-id="${esc(x.id)}"><a class="media ${x.type === 'Podcast' ? 'square' : ''} ${x.type === 'Studie' ? 'deep' : ''}" href="${esc(x.url)}" tabindex="-1" aria-hidden="true">${media(x)}</a>
  <div class="body"><p class="meta">${[x.type, ...x.systems.map(k => SYSTEMS[k])].join(', ')}</p><a class="title" href="${esc(x.url)}">${esc(x.t)}</a><p class="by">${facts(x)}</p>${x.d ? `<p>${esc(x.d)}</p>` : ''}</div>
  <div class="side">${rating(x)}${myStars(x)}<div class="marks">${MARKS.map(([k, t, i]) => `<button type="button" data-m="${k}" aria-pressed="${marks[k].has(x.id)}"><span aria-hidden="true">${i}</span> ${t}</button>`).join('')}</div></div></li>`;
// Kliknutí na hvězdičky a značky v seznamu zdrojů
const bindList = (ul, after = () => {}) => ul.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const li = b.closest('.item'), x = ITEMS.find(i => i.id === li.dataset.id), m = b.dataset.m;
  if (m) { marks[m].has(x.id) ? marks[m].delete(x.id) : marks[m].add(x.id); store.set('ppchub-' + m, [...marks[m]]); b.setAttribute('aria-pressed', marks[m].has(x.id)) }
  else { const n = +b.dataset.n; mine[x.id] === n ? delete mine[x.id] : mine[x.id] = n; store.set('ppchub-stars', mine); b.parentNode.outerHTML = myStars(x); li.querySelector(`.my [data-n="${n}"]`).focus() }
  after();
};
const card = x => `<li><a href="${esc(x.url)}"><span class="thumb ${x.type === 'Podcast' ? 'square' : ''}">${media(x)}</span>${esc(x.t)}</a><p class="by">${facts(x)}</p>${starRow(x.stars)}<span class="sr">${x.stars} z 5 hvězd</span></li>`;
const best = (a, b) => b.stars - a.stars || b.year - a.year || a.t.localeCompare(b.t, 'cs');

/* Úvodní stránka */
if (page === 'home') {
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
  $('systems').innerHTML = Object.entries(COURSES).map(([k, c]) => `<li><h3><a href="${FILES[k]}">${SYSTEMS[k]}</a></h3><p>${c.intro}</p><ol>${c.steps.map(s => `<li>${s[0]}</li>`).join('')}</ol></li>`).join('');
  $('common').innerHTML = ['start', 'mereni', 'praxe', 'rust'].map(k => `<a href="knihovna.html?tema=${k}">${TOPICS[k]}</a>`).join('');
  $('bestv').innerHTML = ITEMS.filter(x => x.type === 'Video' && x.l === 'cs').sort(best).slice(0, 4).map(card).join('');
  $('pods').innerHTML = ITEMS.filter(x => x.type === 'Podcast').sort(best).slice(0, 5).map(card).join('');
}

/* Doučení jednoho systému */
if (COURSES[page]) {
  const c = COURSES[page], done = new Set(store.get('ppchub-course') || []);
  const src = key => ITEMS.find(x => x.id.endsWith(key));
  $('intro').textContent = c.intro;
  $('steps').innerHTML = c.steps.map(([name, text, keys, task], i) => `<li><div class="what"><h2>${name}</h2><p>${text}</p></div>
    <div><ul class="picks">${keys.map(src).map(x => `<li><a href="${esc(x.url)}">${esc(x.t)}</a><span class="by">${x.type}${x.len ? ', ' + x.len : ''}${x.l === 'en' ? ', anglicky' : ''}</span>${starRow(x.stars)}<span class="sr">${x.stars} z 5 hvězd</span></li>`).join('')}</ul>
    <p class="task"><b>Zkus si:</b> ${task}</p><label class="check"><input type="checkbox" id="${page}-${i}" ${done.has(`${page}-${i}`) ? 'checked' : ''}> Mám hotovo</label></div></li>`).join('');
  const draw = () => { const n = $('steps').querySelectorAll('input:checked').length; $('fill').style.width = n / c.steps.length * 100 + '%'; $('count').textContent = `Hotovo ${n} z ${c.steps.length}` };
  $('steps').onchange = e => { e.target.checked ? done.add(e.target.id) : done.delete(e.target.id); store.set('ppchub-course', [...done]); draw() };
  draw();
  const used = new Set(c.steps.flatMap(s => s[2]).map(k => src(k).id));
  $('extra').innerHTML = ITEMS.filter(x => x.systems.includes(page) && x.img && !used.has(x.id)).sort(best).slice(0, 4).map(card).join('');
  $('all').href = 'knihovna.html?system=' + page;
  $('all').textContent = `Všechny zdroje (${ITEMS.filter(x => x.systems.includes(page)).length})`;
  if (page === 'google') $('strategy').innerHTML = STRATEGIES.map(([when, what, why, care, key]) => { const x = src(key); return `<li><p class="when">${when}</p><div><h3>${what}</h3><p>${why}</p><p class="care"><b>Pozor:</b> ${care}</p><a href="${esc(x.url)}">${esc(x.t)}</a></div></li>` }).join('');
}

/* Kurzy a certifikáty */
if (page === 'kurzy') {
  const all = ITEMS.filter(x => x.type === 'Kurz' && !/Sklik Akademie: (?!samo|škol)/.test(x.t)).map(x => { const k = Object.keys(COURSE_INFO).find(k => x.id.endsWith(k)); const [price, cert] = COURSE_INFO[k] || ['Placené, cena na webu', '']; return { ...x, price, cert } });
  const line = x => `<li><div><a class="title" href="${esc(x.url)}">${esc(x.t)}</a><p class="by">${esc(x.by)}${x.l === 'en' ? ', anglicky' : ''}</p><p>${esc(x.d)}</p></div><p class="price">${x.price}</p><p class="cert">${x.cert ? `<b>Certifikát</b>${x.cert}` : ''}</p></li>`;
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
  const done = new Set(store.get('ppchub-challenge') || []), id = (i, j) => `c${i}-${j}`;
  const full = i => CHALLENGE[i].tasks.every((_, j) => done.has(id(i, j)));
  $('challenge').innerHTML = CHALLENGE.map((s, i) => `<li><details><summary><span class="num"></span><span class="nm">${s.name}</span><span class="state"></span></summary><div class="in">
    <p class="why">${s.why}</p><ul class="tasks">${s.tasks.map((t, j) => `<li><label class="check"><input type="checkbox" id="${id(i, j)}" ${done.has(id(i, j)) ? 'checked' : ''}><span>${t}</span></label></li>`).join('')}</ul>
    <p><b>Pomůže ti:</b> ${s.help.map(k => ITEMS.find(x => x.id.endsWith(k))).map(x => `<a href="${esc(x.url)}">${esc(x.t)}</a>`).join(', ')}</p>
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
    const i = +e.target.id.slice(1).split('-')[0], was = full(i);
    e.target.checked ? done.add(e.target.id) : done.delete(e.target.id); store.set('ppchub-challenge', [...done]);
    const next = draw(); if (!was && full(i) && next >= 0) boxes[next].firstChild.open = true;
  };
}

/* Moje knihovna */
if (page === 'moje') {
  const has = k => (store.get(k) || []), course = has('ppchub-course');
  const ch = has('ppchub-challenge');
  const tracks = [['První výzva', 'vyzva.html', CHALLENGE.filter((s, i) => s.tasks.every((_, j) => ch.includes(`c${i}-${j}`))).length, CHALLENGE.length], ['Prvních 90 dní', 'plan.html', has('ppchub-plan').length, PLAN.reduce((n, p) => n + p.steps.length, 0)],
    ...Object.keys(COURSES).map(k => [SYSTEMS[k], FILES[k], course.filter(c => c.startsWith(k + '-')).length, COURSES[k].steps.length])];
  $('tracks').innerHTML = tracks.map(([t, u, n, all]) => `<li><a class="title" href="${u}">${n === all ? '✓ ' : ''}${t}</a><div class="track"><i style="width:${n / all * 100}%"></i></div><span>${n} z ${all}</span></li>`).join('');
  const SHELF = { ...Object.fromEntries(MARKS.map(([k, t]) => [k, [t, x => marks[k].has(x.id)]])), stars: ['Moje hodnocení', x => mine[x.id]] };
  let cur = SHELF[params.get('police')] ? params.get('police') : 'fav';
  const tabs = () => { $('shelves').innerHTML = Object.entries(SHELF).map(([k, [t, f]]) => `<button type="button" data-k="${k}" aria-pressed="${k === cur}">${t} ${ITEMS.filter(f).length}</button>`).join('') };
  const draw = () => {
    tabs();
    const list = ITEMS.filter(SHELF[cur][1]).sort((a, b) => (mine[b.id] || 0) - (mine[a.id] || 0) || best(a, b));
    $('list').innerHTML = list.map(row).join('');
    $('empty').hidden = list.length > 0;
  };
  $('shelves').onclick = e => { const b = e.target.closest('button'); if (!b) return; cur = b.dataset.k; draw(); $('shelves').querySelector(`[data-k="${cur}"]`).focus() };
  bindList($('list'), tabs);
  draw();
}

/* Knihovna s filtry */

if (page === 'knihovna') {
  const f = { system: SYSTEMS[params.get('system')] || params.get('system') === 'spolecne' ? params.get('system') : '', q: params.get('q') || '', tema: TOPICS[params.get('tema')] ? params.get('tema') : '', typ: new Set((params.get('typ') || '').split(',').filter(t => TYPES.includes(t))), jazyk: params.get('jazyk') || '', min: +params.get('min') || 0, urceni: params.get('pro') || '', moje: params.get('moje') || '', razeni: params.get('razeni') || 'hvezdy' };
  let shown = 20;
  $('find').value = f.q;
  const radio = (name, opts, v) => opts.map(([k, t]) => `<label><input type="radio" name="${name}" id="${name}-${k || 'vse'}" value="${k}" ${String(v) === String(k) ? 'checked' : ''}>${t}</label>`).join('');
  $('filters').innerHTML = `<fieldset><legend>Systém</legend>${radio('system', [['', 'Všechny'], ...Object.entries(SYSTEMS), ['spolecne', 'Společné']], f.system)}</fieldset>
    <fieldset><legend>Typ</legend>${TYPES.map(t => `<label><input type="checkbox" name="typ" id="typ-${plain(t)}" value="${t}" ${f.typ.has(t) ? 'checked' : ''}>${t}<span data-c="${t}"></span></label>`).join('')}</fieldset>
    <fieldset><legend>Hvězdičky</legend>${radio('min', [[0, 'Všechny'], [3, '3 a víc'], [4, '4 a víc'], [5, 'Jen 5']], f.min)}</fieldset>
    <fieldset><legend>Téma</legend>${radio('tema', [['', 'Všechna'], ...Object.entries(TOPICS)], f.tema)}</fieldset>
    <fieldset><legend>Jazyk</legend>${radio('jazyk', [['', 'Všechny'], ['cs', 'Česky'], ['en', 'Anglicky']], f.jazyk)}</fieldset>
    <fieldset><legend>Úroveň</legend>${radio('urceni', [['', 'Všechny'], ['zacatek', 'Začátečník'], ['dal', 'Pokročilejší']], f.urceni)}</fieldset>
    <fieldset><legend>Moje</legend>${radio('moje', [['', 'Všechno'], ...MARKS.map(([k, t]) => [k, t]), ['hodnocene', 'Moje hodnocené']], f.moje)}</fieldset>
    <button type="button" id="reset">Zrušit filtry</button>`;
  $('sort').value = f.razeni;
  const hits = skipType => { const words = plain(f.q).split(/\s+/).filter(Boolean); return ITEMS.filter(x =>
    (!f.system || (f.system === 'spolecne' ? !x.systems.length : x.systems.includes(f.system))) && (!f.tema || x.topics.includes(f.tema)) && (skipType || !f.typ.size || f.typ.has(x.type)) && (!f.jazyk || x.l === f.jazyk) && x.stars >= f.min
    && (!f.urceni || x.codes.has('Z') === (f.urceni === 'zacatek')) && (!f.moje || (marks[f.moje] ? marks[f.moje].has(x.id) : mine[x.id])) && words.every(w => x.hay.includes(w))) };
  const SORT = { hvezdy: best, nove: (a, b) => b.year - a.year || best(a, b), kratke: (a, b) => (a.min || 1e9) - (b.min || 1e9) || best(a, b), moje: (a, b) => (mine[b.id] || 0) - (mine[a.id] || 0) || best(a, b) };
  const plural = n => n === 1 ? 'zdroj' : n > 1 && n < 5 ? 'zdroje' : 'zdrojů';
  const draw = () => {
    const list = hits().sort(SORT[f.razeni] || best), all = hits(true);
    const name = [SYSTEMS[f.system], TOPICS[f.tema]].filter(Boolean).join(': ') || 'Knihovna';
    $('h').textContent = name;
    $('intro').textContent = f.tema ? INTRO[f.tema] : 'Všechno, z čeho se dá PPC učit. Vyber si systém, téma nebo typ.';
    document.title = name + ' | PPChub';
    for (const s of $('filters').querySelectorAll('[data-c]')) s.textContent = all.filter(x => x.type === s.dataset.c).length;
    $('found').textContent = list.length ? `${list.length} ${plural(list.length)}${f.q ? ` pro „${f.q}“` : ''}` : f.moje ? 'Zatím tu nic nemáš. Ulož si zdroj nebo mu dej hvězdičky.' : 'Nic jsme nenašli. Zkus zrušit některý filtr.';
    $('list').innerHTML = list.slice(0, shown).map(row).join('');
    $('more').hidden = list.length <= shown;
    const p = new URLSearchParams(Object.entries({ system: f.system, tema: f.tema, q: f.q, typ: [...f.typ].join(','), jazyk: f.jazyk, min: f.min || '', pro: f.urceni, moje: f.moje, razeni: f.razeni === 'hvezdy' ? '' : f.razeni }).filter(([, v]) => v));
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
  $('plan').innerHTML = PLAN.map((p, i) => `<article class="phase"><div><p class="when">${p.when}</p><h2>${p.name}</h2><p class="goal">Hotovo, když: ${p.goal}</p></div><ul>${p.steps.map(([s], j) => `<li><label><input type="checkbox" id="s${i}-${j}" ${done.has(`s${i}-${j}`) ? 'checked' : ''}><span>${s}</span></label></li>`).join('')}</ul></article>`).join('');
  const total = PLAN.reduce((n, p) => n + p.steps.length, 0);
  const draw = () => { const n = $('plan').querySelectorAll('input:checked').length; $('fill').style.width = n / total * 100 + '%'; $('count').textContent = `Hotovo ${n} z ${total}` };
  $('plan').onchange = e => { e.target.checked ? done.add(e.target.id) : done.delete(e.target.id); store.set('ppchub-plan', [...done]); draw() };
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
  $('gloss').innerHTML = GLOSS.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
}

/* Tipy a růst */
if (page === 'tipy') {
  $('tips').innerHTML = TIPS.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('');
  $('routine').innerHTML = ROUTINE.map(([a, b]) => `<div><h3>${a}</h3><ul>${b.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('');
  $('grow').innerHTML = GROW.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('');
}
