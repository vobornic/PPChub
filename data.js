// Veškerý obsah, který budeš chtít časem doplňovat, je v tomhle souboru.
const U = 'https://www.ulab.rocks/blog/', P = 'https://proficio.cz/', D = 'https://digichef.cz/', G = 'https://support.google.com/google-ads/answer/';

// Témata pro filtr. Zdroj může mít víc témat oddělených mezerou.
const TOPICS = { start: 'Úplný začátek', search: 'Vyhledávání a shody', reklamy: 'Psaní reklam', bidding: 'Nabídky a rozpočty', shopping: 'Nákupy a Performance Max', sklik: 'Sklik', meta: 'Meta Ads', mereni: 'Měření a analytika', praxe: 'Práce s klientem', rust: 'Osobní růst' };

// VIDEA: id z YouTube, název, kanál, jazyk, délka, rok, témata
const VIDEOS = [
  ['HqJ_-tLrnek', '10 věcí, které bych si přál vědět, když jsem začínal s PPC', 'David Janoušek, PPC Restart (Taste)', 'cs', '39 min', 2026, 'start rust'],
  ['-Ur60_t4Yvc', 'Co je PPC reklama a úvod do placené reklamy', 'Jakub Zburník', 'cs', '8 min', 2024, 'start'],
  ['QUepdmBaKnk', 'Jak nastavit Google reklamu v roce 2026', 'Michal Ptak', 'cs', '29 min', 2026, 'start search'],
  ['bVxIqb-g8eE', 'Nastavení vyhledávací kampaně na Google', 'Jakub Zburník', 'cs', '27 min', 2023, 'search'],
  ['jdxVUGsw0vg', 'Nastavení vyhledávací kampaně na Sklik', 'Jakub Zburník', 'cs', '22 min', 2024, 'sklik search'],
  ['9AQ4DndfdWA', 'Jak nastavit obsahovou kampaň na Skliku', 'Michal Ptak', 'cs', '9 min', 2024, 'sklik'],
  ['uC07ijMTzVY', 'Vyhněte se největším chybám v PPC kampaních', 'Shoptet', 'cs', '64 min', 2022, 'start praxe'],
  ['LM7yhzTOHc4', 'RSA: jak je optimalizovat?', 'uLab PPC Camp', 'cs', '32 min', 2022, 'reklamy'],
  ['QQLLKy-ZZgc', 'Jak nastavit Performance Max', 'Michal Ptak', 'cs', '23 min', 2025, 'shopping'],
  ['BOeQbbNKdRU', 'Performance Max: rozdíly pro lead gen a e-shop', 'Martin Sattek, uLab', 'cs', '18 min', 2025, 'shopping'],
  ['_I-Ef_BQz0Q', 'GA4 tipy a triky pro PPCčkaře', 'Michal Blažek, uLab PPC Camp', 'cs', '21 min', 2023, 'mereni'],
  ['KmF4cMZT_Uo', 'Meta Ads Masterclass 2026', 'Milan Cidilo, uLab', 'cs', '33 min', 2026, 'meta'],
  ['Z5vXxWbuC4Y', 'Skripty pro PPC specialisty', 'Anna Bláhová a Jakub Huml, uLab', 'cs', '14 min', 2025, 'praxe'],
  ['hPUe-HfhW7I', 'Recept na kampaně šité na míru byznysu', 'Jan a David Janouškovi, PPC Restart (Taste)', 'cs', '32 min', 2025, 'praxe'],
  ['TmKSI3x1eUo', 'Výkonnostní vs. brandová reklama', 'Dominik Neckař (Proficio), Digisemestr', 'cs', '15 min', 2019, 'start'],
  ['16X5a0Ii7kg', 'Google Ads Beginners Tutorial for 2026', 'Grow My Ads', 'en', '42 min', 2025, 'start search'],
  ['h7xOSw1i7Jw', 'Google Ads Tutorial for Beginners', 'Aaron Young', 'en', '33 min', 2026, 'start search'],
  ['_47prikuh_I', 'Google Ads Course: 70+ lekcí s časovou osou', 'Darren Taylor', 'en', '5 h 48 min', 2023, 'start search'],
  ['qsHG3CnKNS0', 'Keyword Match Types Explained For Beginners', 'Surfside PPC', 'en', '13 min', 2023, 'search'],
  ['aKiMBHe_ZAI', 'Which bid strategy should you choose?', 'Jyll Saskin Gales', 'en', '12 min', 2024, 'bidding'],
  ['m6P6r2yQR3w', 'Google Ads Learning Period Explained', 'Jyll Saskin Gales', 'en', '9 min', 2026, 'bidding'],
  ['YNvOZVP3xcE', 'Google Ads Conversion Tracking with Google Tag Manager', 'Analytics Mania', 'en', '25 min', 2026, 'mereni'],
  ['mAQ_kTDZjSg', 'The Best Performance Max Setup (From a PMax Skeptic)', 'Andrew Lolk', 'en', '18 min', 2026, 'shopping'],
];

// OSTATNÍ ZDROJE: skupina, název, adresa, autor, jazyk, popis, témata
const LINKS = [
  ['Články', 'Jak zaučujeme nováčky v uLabu, Proficiu, Kofeinu, 6clickz a Tastu', U + 'jak-zaucujeme-novacky-v-ulabu-proficiu-kofeinu-6clickz-a-tastu/', 'uLab, 2023', 'cs', 'Pět agentur popisuje svůj onboarding. Zjistíš, co se od juniora čeká v prvních měsících.', 'start rust'],
  ['Články', 'Jak (skutečně) fungují PPC reklamy', 'https://www.fakturoid.cz/almanach/marketing/ppc-reklama', 'Fakturoid', 'cs', 'Srozumitelný úvod bez žargonu. Hodí se i pro klienta, který začíná.', 'start'],
  ['Články', 'Poznejte reklamu ve vyhledávání', D + 'poznejte-reklamu-ve-vyhledavani', 'Digichef (magazín Tastu)', 'cs', 'Základní přehled reklamy ve vyhledávání.', 'start search'],
  ['Články', 'Jak přistupujeme ke struktuře kampaní ve vyhledávání', U + 'back-to-basics-jak-pristupujeme-ke-strukture-kampani-ve-vyhledavani/', 'uLab, 2020', 'cs', 'Od miniklíčovky přes myšlenkovou mapu po kampaně a sestavy.', 'search'],
  ['Články', 'Volná shoda: má cenu ji používat?', U + 'volna-shoda/', 'uLab, 2024', 'cs', 'Ukazuje i to, jak snadno se dá naletět na analýzu postavenou na špatných datech.', 'search'],
  ['Články', 'Mrkni se do vylučujících slov a seznamů', U + 'vylucujici-slova-a-seznamy/', 'uLab, 2026', 'cs', 'Kde vyloučení v účtu najdeš a jak poznat, že blokují něco dobrého.', 'search'],
  ['Články', 'Podívej se na skóre kvality', U + 'skore-kvality/', 'uLab, 2026', 'cs', 'Proč relevantní reklama platí za proklik méně.', 'search bidding'],
  ['Články', 'AI Max vs. klasická search kampaň', U + 'ai-max-vs-klasicka-search-kampan-jolana-zemankova/', 'uLab, 2025', 'cs', 'Konkrétní test s rozpočtem 50/50 a jeho výsledek.', 'search'],
  ['Články', 'Jaké podklady používáme pro psaní reklam', U + 'jake-podklady-pouzivame-pro-psani-reklam/', 'uLab, 2023', 'cs', 'Co si zjistit od firmy, než napíšeš první nadpis.', 'reklamy praxe'],
  ['Články', 'Rozšíření o popisky a 60 příkladů calloutů', U + 'back-to-basics-rozsireni-o-popisky-a-60-prikladu-skvelych-calloutu/', 'uLab', 'cs', 'Zásoba inspirace, když tě nenapadá nic lepšího než „doprava zdarma“.', 'reklamy'],
  ['Články', 'Bidovací strategie: čekat, nebo jednat?', U + 'bidovaci-strategie-cekat-vs-jednat/', 'uLab, 2024', 'cs', 'Kdy strategii nechat být, i když posledních sedm dní vypadá zle.', 'bidding'],
  ['Články', 'Jaké je ideální PNO a jak se o tom s firmou bavit', U + 'jake-je-idealni-pno-jak-se-o-tom-s-firmou-bavit/', 'uLab, 2024', 'cs', 'Proč je PNO limit, a ne cíl, ke kterému optimalizuješ.', 'bidding praxe'],
  ['Články', 'Cena za konverzi: kolik si můžu dovolit platit?', P + 'cena-za-konverzi', 'Proficio, starší', 'cs', 'Marže, hrubý zisk a rentabilita kampaní krok za krokem.', 'bidding mereni'],
  ['Články', 'Audit PPC kampaní v 15 minutách', P + 'audit-ppc-kampani', 'Proficio, starší', 'cs', 'Rychlá kontrola, ke které ti stačí výsledky vyhledávání.', 'praxe search'],
  ['Články', 'Kanibalizují PPC kampaně SEO?', P + 'kanibalizuji-ppc-kampane-seo', 'Proficio, starší', 'cs', 'Otázka, kterou dřív nebo později dostaneš od každého klienta.', 'praxe'],
  ['Články', 'Jakou zvolit strategii pro nákupní kampaně', P + 'jakou-zvolit-strategii-pro-nakupni-kampane-v-google-ads', 'Proficio', 'cs', 'Kdy dát přednost Performance Max a kdy klasickým nákupům.', 'shopping'],
  ['Články', 'pMax: kdy ji nespouštět?', U + 'pmax-kdy-ji-nespoustet/', 'uLab, 2023', 'cs', 'Pět situací, kdy je lepší začít jinou kampaní.', 'shopping'],
  ['Články', 'Sklik bidding: zefektivněte své kampaně na Seznamu', P + 'sklik-bidding-zefektivnete-sve-kampane-na-seznamu', 'Proficio', 'cs', 'Automatické nabídky v Skliku.', 'sklik bidding'],
  ['Články', 'Znáte klíčové metriky úspěšné Meta reklamy?', P + 'znate-klicove-metriky-uspesne-meta-reklamy', 'Proficio', 'cs', 'Která čísla na Metě sledovat.', 'meta mereni'],
  ['Články', 'Z jakých atribučních oken ti přicházejí konverze na Metě', U + 'atribucni-okna/', 'uLab, 2026', 'cs', 'Jak odlišit konverze po prokliku od konverzí po pouhém zobrazení.', 'meta mereni'],
  ['Články', 'Jak řídit akvizici a retenci v PPC kampaních', D + 'jak-ridit-akvizici-a-retenci-v-ppc-kampanich', 'Digichef (magazín Tastu)', 'cs', 'Noví zákazníci, nebo ti stávající? Každý si zaslouží jiný přístup.', 'praxe'],
  ['Články', 'Jak klienti opravdu hodnotí naši práci', U + 'jak-klienti-opravdu-hodnoti-nasi-praci/', 'uLab, 2023', 'cs', 'Kvalitu tvé práce posuzují hlavně podle komunikace.', 'praxe rust'],
  ['Články', 'Co dělat, když úkoly lítají ze všech stran', U + 'co-delat-kdyz-se-citite-zahlceni-a-ukoly-litaji-ze-vsech-stran/', 'uLab, 2023', 'cs', 'Jak si seřadit práci, když zadává každý.', 'rust'],
  ['Články', '10 rad, jak předcházet syndromu vyhoření', U + '10-rad-jak-muze-ppc-specialista-predchazet-syndromu-vyhoreni/', 'uLab, 2023', 'cs', 'Napsané přímo pro PPC specialisty.', 'rust'],

  ['Kurzy a certifikace', 'Google Skillshop', 'https://skillshop.withgoogle.com/', 'Google', 'en', 'Bezplatné kurzy a certifikace Google Ads. Začni certifikací na vyhledávání.', 'start search'],
  ['Kurzy a certifikace', 'Sklik Akademie: samostudium', 'https://www.sklikakademie.cz/cs/samostudium/', 'Seznam.cz', 'cs', 'Vyhledávací a obsahová síť, měřicí skripty, retargeting i Seznam Nákupy po kapitolách.', 'sklik start'],
  ['Kurzy a certifikace', 'Meta Blueprint', 'https://www.facebook.com/business/learn', 'Meta', 'cs', 'Bezplatné online školení na reklamu na Facebooku a Instagramu.', 'meta start'],
  ['Kurzy a certifikace', 'PPC Bootcamp', 'https://www.ulab.rocks/ppc-bootcamp/', 'uLab', 'cs', 'Kurz se 180 krátkými videi, 30 úkoly a checklisty. Vychází z interního zaučování uLabu.', 'start'],
  ['Kurzy a certifikace', 'Taste Academy', 'https://academy.taste.cz/', 'Taste', 'cs', 'Veřejná i individuální školení s lektorem.', 'start'],
  ['Kurzy a certifikace', 'Learn with Jyll', 'https://learn.jyll.ca/', 'Jyll Saskin Gales', 'en', 'Kurzy Google Ads od koučky, kterou najdeš i mezi videi.', 'start'],

  ['Oficiální nápověda', 'Možnosti shody klíčových slov', G + '7478529?hl=cs', 'Nápověda Google Ads', 'cs', 'Přesná definice volné, frázové a přesné shody.', 'search'],
  ['Oficiální nápověda', 'Vylučující klíčová slova', G + '2453972?hl=cs', 'Nápověda Google Ads', 'cs', 'Pozor, u vyloučení fungují shody jinak než u běžných slov.', 'search'],
  ['Oficiální nápověda', 'Skóre kvality', G + '6167118?hl=cs', 'Nápověda Google Ads', 'cs', 'Z čeho se skládá a jak ho číst.', 'search'],
  ['Oficiální nápověda', 'Responzivní reklamy ve vyhledávání', G + '7684791?hl=cs', 'Nápověda Google Ads', 'cs', 'Limity, skládání nadpisů a připínání.', 'reklamy'],
  ['Oficiální nápověda', 'Určení strategie nabídek na základě cílů', G + '2472725?hl=cs', 'Nápověda Google Ads', 'cs', 'Která strategie patří ke kterému cíli.', 'bidding'],
  ['Oficiální nápověda', 'Nápověda Sklik', 'https://napoveda.sklik.cz/', 'Seznam.cz', 'cs', 'Když nevíš, kde co v Skliku najít.', 'sklik'],

  ['Nástroje', 'Plánovač klíčových slov', 'https://business.google.com/cz/ad-tools/keyword-planner/', 'Google', 'cs', 'Hledanost a odhad ceny za proklik.', 'search'],
  ['Nástroje', 'Google Ads Editor', 'https://business.google.com/cz/ad-tools/google-ads-editor/', 'Google', 'cs', 'Hromadné úpravy offline. Nauč se ho brzo, ušetří hodiny.', 'praxe'],
  ['Nástroje', 'Centrum transparentnosti reklam', 'https://adstransparency.google.com/', 'Google', 'cs', 'Podívej se, jaké reklamy na Googlu běží konkurenci.', 'reklamy'],
  ['Nástroje', 'Knihovna reklam Meta', 'https://www.facebook.com/ads/library/', 'Meta', 'cs', 'Aktivní reklamy kterékoli značky na Facebooku a Instagramu.', 'meta reklamy'],
  ['Nástroje', 'Google Trends', 'https://trends.google.com/trends/', 'Google', 'cs', 'Sezónnost poptávky, než začneš hledat chybu v kampani.', 'search'],
  ['Nástroje', 'Google Ads Scripts', 'https://developers.google.com/google-ads/scripts/docs/start', 'Google', 'en', 'Automatizace kontrol pro chvíli, kdy už znáš základy.', 'praxe'],
  ['Nástroje', 'E-booky a checklisty Tastu', 'https://taste.cz/publikace', 'Taste', 'cs', 'Například KPI Kuchařka o výběru metrik pro každou fázi nákupní cesty.', 'mereni praxe'],

  ['Podcasty a blogy ke sledování', 'Blog a podcast uLab', U, 'uLab', 'cs', 'Praktické texty a pravidelné souhrny novinek ze světa PPC.', 'rust praxe'],
  ['Podcasty a blogy ke sledování', 'Blog Proficio: PPC', P + 'blog/ppc', 'Proficio', 'cs', 'Články a případové studie z agentury.', 'rust praxe'],
  ['Podcasty a blogy ke sledování', 'Digichef: PPC', D + 'stitek/ppc', 'Magazín Tastu', 'cs', 'Články, reporty z konferencí a vlastní podcast.', 'rust praxe'],
  ['Podcasty a blogy ke sledování', 'PPC Podcast CZ', 'https://vitousladislav.cz/ppc-podcast/', 'Ladislav Vitouš', 'cs', 'Český podcast přímo o PPC.', 'rust'],
  ['Podcasty a blogy ke sledování', 'Blog Lynt', 'https://lynt.cz/blog/', 'Lynt', 'cs', 'PPC, analytika a výkon webů.', 'mereni praxe'],
  ['Podcasty a blogy ke sledování', 'Jaké zdroje PPC novinek sleduji', U + 'jake-zdroje-ppc-novinek-sleduji-abych-byla-v-obraze/', 'uLab, 2023', 'cs', 'Upřímný seznam od člověka, který z novinek skládá newsletter.', 'rust'],
  ['Podcasty a blogy ke sledování', 'Optmyzr Blog', 'https://www.optmyzr.com/blog/', 'Optmyzr', 'en', 'Analýzy a studie nad větším objemem dat.', 'rust'],
  ['Podcasty a blogy ke sledování', 'SavvyRevenue', 'https://savvyrevenue.com/blog/', 'Andrew Lolk', 'en', 'Google Ads pro e-shopy, hlavně nákupní kampaně.', 'shopping'],
  ['Podcasty a blogy ke sledování', 'Analytics Mania', 'https://www.analyticsmania.com/blog/', 'Analytics Mania', 'en', 'Google Tag Manager a GA4 krok za krokem.', 'mereni'],
  ['Podcasty a blogy ke sledování', 'Oficiální blog Google Ads', 'https://blog.google/products/ads-commerce/', 'Google', 'en', 'Novinky z první ruky. Čti s vědomím, že je píše prodejce.', 'rust'],
];

const yt = id => 'https://www.youtube.com/watch?v=' + id;
const PLAN = [
  { when: 'Týden 1 a 2', name: 'Pochopit, o co jde', goal: 'Umíš vlastními slovy vysvětlit rozdíl mezi klíčovým slovem a vyhledávacím dotazem.', steps: [
    ['Přečti si, <a href="https://www.fakturoid.cz/almanach/marketing/ppc-reklama">jak fungují PPC reklamy</a>'],
    [`Podívej se na <a href="${yt('HqJ_-tLrnek')}">10 věcí, které bych si přál vědět na začátku</a>`],
    ['Spočítej v <a href="#zaklady">kalkulačce</a> CTR, CPC, konverzní poměr, CPA, PNO a ROAS, pak totéž zkus z hlavy'],
    ['Pochop <a href="' + G + '7478529?hl=cs">shody</a> a <a href="' + G + '2453972?hl=cs">vylučující slova</a>'],
    ['Najdi na Googlu a Seznamu deset reklam a u každé si zapiš, co slibuje a kam vede'] ] },
  { when: 'Týden 3 a 4', name: 'Postavit první kampaň nanečisto', goal: 'Máš hotovou vyhledávací kampaň pro vymyšlenou firmu a senior ti ji zkontroloval.', steps: [
    ['Sesbírej klíčová slova v <a href="https://business.google.com/cz/ad-tools/keyword-planner/">Plánovači</a> a roztřiď je podle záměru'],
    ['Navrhni <a href="' + U + 'back-to-basics-jak-pristupujeme-ke-strukture-kampani-ve-vyhledavani/">strukturu kampaní a sestav</a>'],
    ['Napiš pro každou sestavu <a href="' + G + '7684791?hl=cs">responzivní reklamu</a>'],
    ['Nahraj všechno přes <a href="https://business.google.com/cz/ad-tools/google-ads-editor/">Google Ads Editor</a> a nech kampaň pozastavenou'],
    ['Udělej si certifikaci na vyhledávání ve <a href="https://skillshop.withgoogle.com/">Skillshopu</a>'] ] },
  { when: 'Měsíc 2', name: 'Pomáhat na skutečných účtech', goal: 'Děláš pravidelné kontroly sám a senior už v nich opravuje jen drobnosti.', steps: [
    ['Projdi vyhledávací dotazy a navrhni vylučující slova. Nasaď je až po kontrole'],
    ['Nasaď časově omezenou akci: bannery, texty, začátek i konec'],
    ['Projdi <a href="https://www.sklikakademie.cz/cs/samostudium/">samostudium Sklik Akademie</a>'],
    [`Zjisti, jak se <a href="${yt('YNvOZVP3xcE')}">měří konverze</a>, a ověř je na jednom účtu testovací objednávkou`],
    ['Nauč se, <a href="' + G + '2472725?hl=cs">která strategie nabídek</a> patří ke kterému cíli'] ] },
  { when: 'Měsíc 3', name: 'Převzít první malý účet', goal: 'Vedeš malý účet a umíš klientovi říct, co se stalo, proč a co uděláš dál.', steps: [
    ['Napiš měsíční report se třemi větami: co se stalo, proč, co s tím'],
    ['Porovnej <a href="' + P + 'jakou-zvolit-strategii-pro-nakupni-kampane-v-google-ads">Performance Max a klasické nákupy</a>'],
    ['Spusť jeden test s předem napsanou hypotézou a datem vyhodnocení'],
    ['Domluv se s klientem na <a href="' + U + 'jake-je-idealni-pno-jak-se-o-tom-s-firmou-bavit/">PNO, které dává smysl vzhledem k marži</a>'],
    ['Požádej seniora o zpětnou vazbu a vyber dvě věci na další čtvrtletí'] ] },
];

const GLOSS = [
  ['Klíčové slovo', 'Výraz, který zadáváš do kampaně ty.'],
  ['Vyhledávací dotaz', 'To, co člověk skutečně napsal do vyhledávače.'],
  ['CTR', 'Podíl prokliků na zobrazeních. Říká, jestli reklama zaujala.'],
  ['CPC', 'Průměrná cena za jeden proklik.'],
  ['Konverze', 'Akce, o kterou stojíš: objednávka, poptávka, telefonát.'],
  ['CPA', 'Kolik tě stála jedna konverze.'],
  ['PNO', 'Podíl nákladů na obratu. Útrata děleno tržby. Čím nižší, tím úspornější.'],
  ['ROAS', 'Návratnost výdajů na reklamu, tedy obrácené PNO. PNO 25 % je ROAS 400 %.'],
  ['Skóre kvality', 'Známka 1 až 10 pro klíčové slovo. Hodnotí očekávané CTR, relevanci reklamy a vstupní stránku.'],
  ['Podíl zobrazení', 'Kolik z dostupných zobrazení jsi získal. Ukazuje, jestli je kam růst.'],
  ['RSA', 'Responzivní reklama ve vyhledávání. Systém skládá tvoje nadpisy a popisky.'],
  ['Performance Max', 'Kampaň, která běží napříč všemi plochami Googlu a hodně rozhoduje za tebe.'],
  ['Feed', 'Soubor s produkty e-shopu. Základ nákupních kampaní.'],
  ['Remarketing', 'Oslovení lidí, kteří už na webu byli. Sklik mu říká retargeting.'],
  ['Atribuce', 'Pravidlo, podle kterého se konverze připíše reklamám.'],
  ['Consent Mode', 'Předává Googlu informaci, jestli návštěvník souhlasil s cookies.'],
];

const TIPS = [
  ['Před spuštěním zkontroluj pět věcí', 'Denní rozpočet, lokalitu, jazyk, cílovou adresu a měření konverzí. Nejdražší chyby bývají právě tady.'],
  ['Denní rozpočet není strop na den', 'Google může v jednom dni utratit až dvojnásobek průměrného denního rozpočtu. Za měsíc se drží zhruba 30,4násobku.'],
  ['Neměň všechno najednou', 'Když upravíš nabídky, texty i cílení v jeden den, nepoznáš, co zabralo. Měň jednu věc a zapiš si datum.'],
  ['Sedm špatných dní ještě není problém', 'Podívej se na posledních 30 dní, na sezónu a na zpoždění konverzí. Teprve pak zasahuj.'],
  ['Malá čísla lžou', 'Dvě konverze z deseti prokliků nejsou 20% konverzní poměr, ale náhoda. Počkej na víc dat.'],
  ['Když výkon spadne, začni u měření', 'Nejdřív ověř, že se konverze vůbec počítají. Potom web, sklad a ceny. Kampaň až nakonec.'],
  ['Vylučující slova dávej s rozmyslem', 'Jedno příliš obecné vyloučení umí tiše vypnout dobré dotazy. Kontroluj, kam je sdílený seznam připojený.'],
  ['Doporučení v systému nejsou úkoly', 'Skóre optimalizace neměří zisk klienta. U každého doporučení se ptej, komu pomůže.'],
  ['Projdi si nákup jako zákazník', 'Klikni na reklamu z mobilu a dojdi až do košíku. Často najdeš větší problém než v kampani.'],
  ['Chybu nahlas hned', 'Napiš, co se stalo, kolik to stálo a jak to opravuješ. Zamlčená chyba je vždycky horší než přiznaná.'],
];
const ROUTINE = [
  ['Každé ráno', ['Utrácejí kampaně podle plánu?', 'Počítají se konverze?', 'Neběží něco, co mělo skončit?', 'Nejsou zamítnuté reklamy nebo produkty?']],
  ['Každý týden', ['Vyhledávací dotazy a vyloučení', 'Čerpání měsíčního rozpočtu', 'Porovnání výkonu s cílem za 30 dní', 'Stav běžících testů']],
  ['Každý měsíc', ['Report s vysvětlením a dalším krokem', 'Nové texty a kreativy', 'Podíl zobrazení a prostor k růstu', 'Kontrola cílů a marže s klientem']],
];
const GROW = [
  ['Rozjeď vlastní projekt', 'Malý web nebo pomoc známému s rozpočtem pár stovek tě naučí víc než další kurz. Poznáš, jaké to je, když jsou to tvoje peníze.'],
  ['Piš si deník změn', 'Datum, co jsi změnil, co jsi čekal a jak to dopadlo. Za půl roku máš vlastní případové studie a argumenty k platu.'],
  ['Uč se číst firmu', 'Zjisti marži, nejziskovější produkty a sezónu. Bez toho optimalizuješ čísla, na kterých klientovi nezáleží.'],
  ['Používej AI, ale ověřuj', 'Pomůže s návrhy textů, tříděním dotazů a skripty. Čísla a tvrzení vždycky zkontroluj a nevkládej do ní data klienta bez svolení.'],
  ['Vyber si směr', 'Po prvním roce zkus jít do hloubky: e-shopy a feedy, B2B a leady, analytika, sociální sítě nebo automatizace.'],
  ['Chraň si hlavu', 'Vypni notifikace, pracuj v delších blocích a řekni si o pomoc včas. Cizí rozpočty umí být velký tlak.'],
];
