{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } };

/* Shody: [dotaz, přesná, frázová, volná, vysvětlení] */
const QUERIES = [
  ['běžecké boty', 1, 1, 1, 'Dotaz je stejný jako klíčové slovo, takže zabere každá shoda.'],
  ['boty na běhání', 1, 1, 1, 'Jiná slova, stejný význam. I přesná shoda dnes bere dotazy se stejným záměrem.'],
  ['dámské běžecké boty výprodej', 0, 1, 1, 'Dotaz obsahuje význam klíčového slova a něco navíc. To přesná shoda nepustí.'],
  ['tenisky na maraton', 0, 0, 1, 'Jen souvisí s tématem. Na takové dotazy dosáhne pouze volná shoda.'],
  ['jak vyčistit běžecké boty', 0, 1, 1, 'Tenhle člověk nenakupuje, ale proklik zaplatíš. Přidej vylučující slovo.'],
];
const KINDS = [['Přesná', '[běžecké boty]'], ['Frázová', '"běžecké boty"'], ['Volná', 'běžecké boty']];
let q = 4;
const drawMatch = () => {
  const [text, ...r] = QUERIES[q], blocked = $('neg').checked && text.includes('vyčistit');
  $('queries').innerHTML = QUERIES.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === q}">${x[0]}</button>`).join('');
  $('query').textContent = text;
  $('matches').innerHTML = KINDS.map(([n, c], i) => { const on = r[i] && !blocked; return `<li class="${on ? 'yes' : 'no'}"><span>${n} shoda</span><code>${c}</code><b>${on ? 'Ano' : 'Ne'}</b></li>` }).join('');
  $('why').textContent = blocked ? 'Vyloučeno. Reklama se neukáže a za zbytečný proklik nezaplatíš.' : r[3];
};
$('queries').onclick = e => { const b = e.target.closest('button'); if (!b) return; q = +b.dataset.i; drawMatch(); $('queries').children[q].focus() };
$('neg').onchange = drawMatch;
drawMatch();

/* Plán */
const done = new Set(store.get('ppchub-plan') || []);
$('plan').innerHTML = PLAN.map((p, i) => `<article class="phase"><div><p class="when">${p.when}</p><h3>${p.name}</h3><p class="goal">Hotovo, když: ${p.goal}</p></div><ul>${p.steps.map(([s], j) => `<li><label><input type="checkbox" id="s${i}-${j}" ${done.has(`s${i}-${j}`) ? 'checked' : ''}><span>${s}</span></label></li>`).join('')}</ul></article>`).join('');
const total = PLAN.reduce((n, p) => n + p.steps.length, 0);
const drawPlan = () => { const n = $('plan').querySelectorAll('input:checked').length; $('fill').style.width = n / total * 100 + '%'; $('count').textContent = `Hotovo ${n} z ${total}` };
$('plan').onchange = e => { e.target.checked ? done.add(e.target.id) : done.delete(e.target.id); store.set('ppchub-plan', [...done]); drawPlan() };
drawPlan();

/* Kalkulačka */
const nf = (n, d = 0) => n.toLocaleString('cs-CZ', { maximumFractionDigits: d });
const drawCalc = () => {
  const [cost, impr, click, conv, rev, mar] = ['cost', 'impr', 'click', 'conv', 'rev', 'mar'].map(k => Math.max(0, +$('c-' + k).value || 0));
  const f = (a, b, unit, m = 1, d = 1) => b ? nf(a / b * m, d) + '\u00a0' + unit : '–';
  $('figs').innerHTML = [
    ['CTR', f(click, impr, '%', 100, 2), 'prokliky ÷ zobrazení'], ['CPC', f(cost, click, 'Kč'), 'útrata ÷ prokliky'], ['Konverzní poměr', f(conv, click, '%', 100, 2), 'objednávky ÷ prokliky'],
    ['CPA', f(cost, conv, 'Kč', 1, 0), 'útrata ÷ objednávky'], ['PNO', f(cost, rev, '%', 100), 'útrata ÷ tržby'], ['ROAS', f(rev, cost, '%', 100, 0), 'tržby ÷ útrata'],
  ].map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}</dd><dd>${c}</dd></div>`).join('');
  const profit = rev * mar / 100 - cost;
  $('verdict').textContent = `Po zaplacení reklamy ${profit >= 0 ? 'zbývá' : 'chybí'} ${nf(Math.abs(profit))} Kč. Při marži ${nf(mar, 1)} % je hranice zisku PNO ${nf(mar, 1)} %.`;
};
$('calc').oninput = drawCalc;
drawCalc();

/* Psaní reklamy */
const FIELDS = [['Nadpis 1', 30, 'Běžecké boty pro začátečníky'], ['Nadpis 2', 30, 'Vrácení do 90 dnů zdarma'], ['Nadpis 3', 30, 'Poradíme s výběrem velikosti'], ['Popisek', 90, 'Vyber si z 200 modelů skladem. Změř si nohu podle návodu a boty máš zítra doma.']];
$('writer').innerHTML = FIELDS.map(([n, m, v], i) => `<label for="w${i}">${n} <span></span><input id="w${i}" type="text" value="${esc(v)}" autocomplete="off"></label>`).join('');
const drawAd = () => {
  const v = FIELDS.map(([, m], i) => { const el = $('w' + i), n = [...el.value].length; el.parentNode.classList.toggle('over', n > m); el.parentNode.querySelector('span').textContent = n > m ? `${n} / ${m}, zkrať` : `${n} / ${m}`; return el.value.trim() });
  $('adh').textContent = v.slice(0, 3).filter(Boolean).join(' | ') || 'Sem přijde nadpis';
  $('add').textContent = v[3];
};
$('writer').oninput = drawAd;
drawAd();

/* Statické seznamy */
$('gloss').innerHTML = GLOSS.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
$('tips').innerHTML = TIPS.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('');
$('routine').innerHTML = ROUTINE.map(([a, b]) => `<div><h4>${a}</h4><ul>${b.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('');
$('grow').innerHTML = GROW.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('');

/* Zdroje */
$('topic').innerHTML = '<option value="">Všechna témata</option>' + Object.entries(TOPICS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
const ITEMS = [
  ...VIDEOS.map(([id, t, by, l, len, y, tp]) => ({ g: 'Videa', t, by, l, tp, html: `<li><a href="https://www.youtube.com/watch?v=${id}"><span class="thumb"><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" loading="lazy" width="320" height="180"><i>${len}</i></span>${esc(t)}</a><p class="meta">${esc(by)}, ${y}${l === 'en' ? ', anglicky' : ''}</p></li>` })),
  ...LINKS.map(([g, t, u, by, l, d, tp]) => ({ g, t, by, l, tp, d, html: `<li><p class="meta">${esc(by)}${l === 'en' ? ', anglicky' : ''}</p><a href="${esc(u)}">${esc(t)}</a><p>${esc(d)}</p></li>` })),
].map(x => ({ ...x, hay: plain([x.t, x.by, x.d || '', x.g, ...x.tp.split(' ').map(k => TOPICS[k])].join(' ')) }));
let lang = '';
const plural = n => n === 1 ? 'zdroj' : n > 1 && n < 5 ? 'zdroje' : 'zdrojů';
const drawSources = () => {
  const words = plain($('search').value).split(/\s+/).filter(Boolean), tp = $('topic').value;
  const hit = ITEMS.filter(x => (!lang || x.l === lang) && (!tp || x.tp.split(' ').includes(tp)) && words.every(w => x.hay.includes(w)));
  $('found').textContent = hit.length ? `${hit.length} ${plural(hit.length)}` : 'Nic jsme nenašli. Zkus kratší slovo nebo zruš filtr.';
  $('sources').innerHTML = [...new Set(hit.map(x => x.g))].map(g => `<h3>${g}</h3><ul class="${g === 'Videa' ? 'vids' : 'links'}">${hit.filter(x => x.g === g).map(x => x.html).join('')}</ul>`).join('');
};
$('search').oninput = $('topic').onchange = drawSources;
$('lang').onclick = e => { const b = e.target.closest('button'); if (!b) return; lang = b.dataset.l; for (const x of $('lang').children) x.setAttribute('aria-pressed', x === b); drawSources() };
drawSources();
}
