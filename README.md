# PPChub

Podklady pro PPC juniory: plán na prvních 90 dní, základy s kalkulačkou, články, videa, kurzy a tipy z praxe.

Čisté HTML, CSS a JavaScript, bez instalace a bez buildu. Stránky: úvod, `google-ads.html`, `sklik.html`, `meta-ads.html`, `kurzy.html`, `knihovna.html`, `vyzva.html`, `moje.html`, `plan.html`, `checklisty.html`, `slovnicek.html`, `zaklady.html`, `tipy.html`, `eventy.html`, `cesta.html`, `temata.html`, `novinky.html`, `nastroje.html`, `apka.html` a `o-webu.html`.

## Jak přidat obsah

Všechno je v `data.js`:

- `VIDEOS`: videa z YouTube (id videa, název, kanál, jazyk, délka, rok, témata)
- `LINKS`: články, kurzy, nápověda, nástroje a blogy
- `PODCASTS`: podcasty na Spotify
- `STUDIES`: odborné studie
- `SYSTEMS` a `COURSES`: Google Ads, Sklik a Meta Ads a kroky jejich doučení
- `TOPICS` a `INTRO`: témata a jejich úvody
- `CHALLENGE`: první výzva a její úkoly
- `COURSE_INFO`: ceny a certifikáty kurzů, `STRATEGIES`: kdy kterou strategii v Google Ads
- `EVENTS` a `EVENTS_TBA`: akce s datem a akce, které na termín čekají. Proběhlé se schovají samy.
- `TOOL_GROUPS`: skupiny na stránce nástrojů
- `PLAN`, `GLOSS`, `TIPS`, `ROUTINE`, `GROW`: plán, slovníček, tipy, kontroly a růst

## Hvězdičky

Každý zdroj má na konci řádku kódy. Jeden kód je jedna hvězda: `A` aktuální, `Z` pro začátečníky, `P` hned použitelné, `D` podložené daty. Hvězdu za cenu má vše, co nemá `$`.

## Úrovně

Junior, lehce pokročilý a pokročilý. Zdroj s kódem `Z` je pro juniora, studie pro pokročilé, ostatní pro lehce pokročilé. Výjimky jsou v `LEVEL_KEYS` (id videa nebo konec adresy).

`PATHS` jsou kroky cest podle úrovně, `CHANGES` seznam toho, co na webu přibylo.

## Novinky

`news.js` píše `scripts/novinky.pl` z RSS kanálů. Na GitHubu ho třikrát denně (a po každé úpravě skriptu) pouští `.github/workflows/novinky.yml`, ručně jde spustit v záložce Actions. Kanály a filtry jsou na začátku skriptu.

## Tento týden a tmavý režim

Stejný workflow spouští i `scripts/akce.pl`. Ten hledá nové akce v kalendářích Tuesday.cz a Holek z Marketingu, hlídá nové termíny každoročních konferencí a píše `akce.js`. Akce vedené ručně v `data.js` mají přednost, prošlé se nezobrazují.

`scripts/kurzy.pl` načítá ceny placených kurzů do `kurzy.js`. Kurz, jehož stránka třikrát po sobě chybí, se přestane zobrazovat.

Souhrn na úvodu vybírá `app.js` z `news.js` podle seznamu `THEMES` (výraz v názvu, téma, vysvětlení, váha). Barvy obou režimů jsou v `style.css` jako proměnné, volbu drží `theme.js`.

## Kontrola odkazů

`.github/workflows/odkazy.yml` každé pondělí pustí `scripts/odkazy.pl`. Když najde nefunkční odkaz, založí o tom Issue, a po opravě ho zase zavře.

## Zdroje

Ikonka zeměkoule ukazuje autora a web z údajů u položky, nic navíc se nevyplňuje. U akcí s termínem odjinud než od pořadatele doplň `EVENT_SOURCE`.

## Písmo

Schibsted Grotesk je uložené ve složce `fonts` pod licencí SIL OFL 1.1 (`fonts/OFL.txt`). Web kvůli písmu nic nenačítá z Googlu.

## Nasazení

Na Vercelu importuj tento repozitář, jako Framework Preset nech „Other“ a build command nech prázdný.

## Aplikace

Web se dá nainstalovat (`manifest.webmanifest`, `icons/`) a funguje offline přes `sw.js`. Ten bere nejdřív verzi ze sítě. Když neodpoví do 3 sekund nebo chybí internet, použije uloženou. **Při každé změně stránek, stylů nebo skriptů zvyš číslo v `CACHE`.** Když přibude stránka, doplň ji do seznamu v `sw.js`, do `sitemap.xml` a do patičky ostatních stránek.

## Ukládání postupu

Odškrtnuté úkoly se poznají podle textu úkolu, ne podle pořadí. Úkoly tak můžeš přidávat a přesouvat. Když změníš znění úkolu, bude se brát jako nový a nesplněný.

## Měření a vyhledávače

Návštěvnost měří Google Analytics 4 (služba PPChub, `G-MCBM96HJ7E`) přes značku `GTM-P5XMSDP3`, kód je na konci `app.js`. Běží jen na https://ppchub.vercel.app a do prohlížeče nic neukládá. Každé načtení stránky se proto počítá jako nový návštěvník: sleduj zobrazení stránek a kliknutí ven, ne počet lidí. V nastavení datového streamu musí zůstat zapnuté Redact data s parametrem `q` (hledané výrazy se neposílají) a vypnuté Site search, Form interactions a změny podle historie prohlížeče. Když změníš, co se měří, uprav i text v `o-webu.html`.

Soubor `google36c1d2046b4e9b6f.html` ověřuje web v Google Search Console, nemaž ho.

## Učení po tématech

Pořadí zdrojů pro `temata.html` je v `ROUTES` v `data.js`. Klíč kroku je konec adresy zdroje (nebo id videa), zdroj musí být v seznamu nahoře. „Hotovo“ je stejná značka jako v knihovně. Podcast na konci odkazuje na celý pořad, ne na díl.

Video na stránce Google Ads je v `video/` i s titulky. Aplikace ho kvůli velikosti neukládá. Když Google změní rozhraní, je potřeba ho vyrobit znovu.
