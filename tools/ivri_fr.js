// Calendrier hébraïque et fêtes juives en français :
//   src/pages/kodesh/luach-ivri/fr/index.html          – calendrier (diaspora par défaut, Israël au choix, convertisseur de date)
//   src/pages/kodesh/luach-ivri/fr/holidays/index.html – fêtes juives de l'année civile et de la suivante
// Lancer : node tools/ivri_fr.js  puis  python build.py  (rafraîchi chaque semaine par .github/workflows/ivri.yml).
// Les calculs sont ceux de assets/kodesh-ivri.js avec les mots de assets/kodesh-ivri-fr.js.
// Volontairement autonome : charger tools/ivri_pages.js réécrirait aussi les pages he/en/ru.
// Mots-clés : ~/.claude/skills/kelim-translate/state/research/gal3-fr/{luach,holidays}-fr-spec.json
'use strict';
process.env.TZ = 'Europe/Paris';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const H = vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js'), 'utf8') + ';hebcal');
const I = require(path.join(ROOT, 'assets/kodesh-ivri.js'));
const L = require(path.join(ROOT, 'assets/kodesh-ivri-fr.js'));
const C = I.core(H, L);                       // diaspora
const CI = I.core(H, L); CI.setCal(false);    // Israël, pour le tableau comparatif
const NOW = process.env.IVRI_NOW ? new Date(process.env.IVRI_NOW) : new Date();
const T = C.today(new Date(C.clean(NOW).getTime() - 5 * 3600e3), L.place(true));   // 07:00, toujours avant le coucher du soleil
const CIV = T.civ, HY = T.hdDay.getFullYear(), Y0 = C.yearInfo(HY), Y1 = C.yearInfo(HY + 1);
const GY = CIV.getFullYear(), NEXTG = GY + 1, TK = C.key(CIV);
const yrs = i => i.start.getFullYear() + '–' + i.end.getFullYear();
// en décembre, l'année qui vient passe en tête du titre
const YEARS = CIV.getMonth() === 11 ? NEXTG + ' et ' + GY : GY + ' et ' + NEXTG;
const CAL = '/kodesh/luach-ivri/fr/', HAG = '/kodesh/luach-ivri/fr/holidays/', CONV = '/kodesh/taarich-ivri/fr/';
const WA = '<svg class="ic"><use href="#wa"/></svg>';
const strip = s => s.replace(/<[^>]+>/g, '');
const he = s => '<span lang="he" dir="rtl">' + s + '</span>';
const HEAD = '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/kodesh-ivri.css">';
const HEBCAL = '<script src="/assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js" data-hebcal defer></script><script src="/assets/kodesh-ivri-fr.js" defer></script>';

function faqLd(qa) {
  return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) }) + '</script>';
}
function faqHtml(qa) {
  return '<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">\n  <h2 id="seo-faq-h">Questions fréquentes</h2>\n' +
    qa.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n') + '\n</section>';
}
function write(dir, meta, body) {
  fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
  fs.writeFileSync(path.join(ROOT, dir, 'index.html'), '<!--meta ' + JSON.stringify(meta, null, 2) + ' -->\n' + body, 'utf8');
}

// ---------------- dates communes ----------------
const grab = core => [HY - 1, HY, HY + 1, HY + 2].reduce((a, hy) => a.concat(core.holidays(hy)), []);
const all = grab(C), allIL = grab(CI);
const N = h => L.T[h];
const S = name => name.replace(/ \(.*\)$/, '');
const end = r => r.b || r.a;
const civ = y => all.filter(r => r.a.getFullYear() === y);
const inY = (y, h, src) => (src || all).filter(r => r.a.getFullYear() === y && r.name === N(h))[0];
const nextOf = h => all.filter(r => r.name === N(h) && C.key(end(r)) >= TK)[0];
const when = r => r ? L.greg(r.a) + (r.b && C.key(r.b) !== C.key(r.a) ? ' – ' + L.greg(r.b) : '') : '';
const eve = r => L.greg(C.add(r.a, -1));
const wdE = r => r ? C.wd(C.add(r.a, -1)) + ' ' + L.greg(C.add(r.a, -1)) + ' au soir' : '';

// ======================= 1. le calendrier =======================
(function () {
  const mo = C.month('g', GY, CIV.getMonth()), map = C.evMap(mo.days[0], mo.days[mo.days.length - 1]);
  const months = C.hmonths(HY).map(k => C.mon(k, HY)).join(', ');
  const HYJAN = new H.HDate(C.noon(GY, 0, 1)).getFullYear();
  const rh1 = inY(NEXTG, 'ראש השנה'), pe1 = inY(NEXTG, 'פסח'), ha0 = inY(GY, 'חנוכה');

  const qa = [
    ['Quelle date hébraïque sommes-nous aujourd’hui ?', 'La date hébraïque du jour est écrite au-dessus du calendrier, et le jour est encadré en doré. Le jour hébraïque commence au coucher du soleil : le soir, la page indique donc aussi la date qui a déjà commencé.'],
    ['Quels sont les 12 mois hébreux ?', 'À partir du nouvel an : Tichri, ‘Hechvan, Kislev, Tévet, Chevat, Adar, Nissan, Iyar, Sivan, Tamouz, Av et Eloul. Dans une année embolismique, Adar est doublé (Adar I et Adar II) et l’année compte 13 mois. Dans la Torah, les mois se comptent à partir de Nissan, le mois de la sortie d’Égypte.'],
    ['Quelle année pour les juifs en ' + GY + ' ?', 'L’année ' + GY + ' couvre deux années hébraïques : ' + HYJAN + ' jusqu’à Roch Hachana, puis ' + (HYJAN + 1) + '. L’année ' + HY + ' va du ' + L.greg(Y0.start) + ' au ' + L.greg(Y0.end) + '.'],
    ['Quand commence le calendrier hébraïque ?', 'Les années se comptent depuis la création du monde et changent à Roch Hachana, le 1er Tichri, en automne. La prochaine année, ' + (HY + 1) + ', commence le ' + L.greg(Y1.start) + '.'],
    ['Le calendrier juif est-il solaire ou lunaire ?', 'Il est luni-solaire : les mois suivent la lune, et certaines années reçoivent un treizième mois pour que les fêtes restent dans leur saison, qui dépend du soleil.'],
    ['Comment convertir une date de naissance en date hébraïque ?', 'Utilisez le convertisseur de cette page : choisissez la date et cochez « après le coucher du soleil » si la naissance a eu lieu le soir. La date hébraïque s’affiche aussitôt.'],
    ['Pourquoi Roch Hodech dure-t-il parfois deux jours ?', 'Quand le mois précédent a 30 jours, son 30e jour est le premier jour de Roch Hodech et le 1er du nouveau mois est le second. Quand le mois précédent a 29 jours, Roch Hodech dure un seul jour.'],
    ['Ce calendrier suit-il Israël ou la diaspora ?', 'Par défaut la diaspora (France, Belgique, Suisse…) : deux jours de Yom Tov et les parachiot lues hors d’Israël. Un bouton au-dessus du calendrier permet de passer au calendrier d’Israël.'],
    ['Le calendrier est-il gratuit ?', 'Oui. Le calendrier, le convertisseur et l’impression sont gratuits, sans inscription ni publicité.']
  ];
  const meta = {
    site: 'kodesh', lang: 'fr', crumb_root: 'Outils juifs', tool: 'luach_ivri_fr', no_hub: true,
    title: 'Calendrier hébraïque ' + HY + ' : date du jour et fêtes',
    description: 'Calendrier hébraïque en ligne : la date hébraïque d’aujourd’hui, les fêtes ' + GY + '-' + NEXTG + ', Roch Hodech et la paracha, mois par mois. Gratuit, sans publicité.',
    og_title: 'Calendrier hébraïque : date du jour, fêtes juives et paracha',
    priority: '0.8',
    crumbs: [['Calendrier hébraïque', null]],
    head: HEAD + faqLd(qa),
    foot: HEBCAL + '<script src="/assets/kodesh-taarich-l.js" defer></script><script src="/assets/kodesh-ivri.js" defer></script>'
  };
  const days = Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}"${i + 1 === T.hdDay.getDate() ? ' selected' : ''}>${i + 1}</option>`).join('');
  const hmons = C.hmonths(HY).map(k => `<option value="${k}"${k === T.hdDay.getMonth() ? ' selected' : ''}>${C.mon(k, HY)}</option>`).join('');
  const body = `<header class="k-hero no-print">
  <h1>Calendrier hébraïque : date du jour, mois, fêtes et parachiot</h1>
  <p class="sub">Chaque jour en date civile et en date hébraïque, avec les fêtes, les jeûnes, Roch Hodech et la paracha de la semaine. Parcourez les mois, choisissez une année, convertissez une date, imprimez.</p>
</header>
<p class="iv-today no-print"><span id="li-today"><b>Aujourd’hui :</b> ${C.todayLine(T)}</span><span class="iv-nh" id="li-nexthag">${strip(C.nextHolidayText(CIV))}</span></p>
<div class="tool iv-print" id="li">
  <div class="iv-bar">
    <button class="iv-nav" type="button" id="li-prev" aria-label="Mois précédent">←</button>
    <h2><span id="li-title">${mo.title}</span><small id="li-sub">${mo.sub}</small></h2>
    <button class="iv-nav" type="button" id="li-next" aria-label="Mois suivant">→</button>
  </div>
  <form class="k-form iv-ctl no-print" id="li-form" novalidate onsubmit="return false">
    <div class="radios" role="radiogroup" aria-label="Calendrier suivi"><label><input type="radio" name="li-reg" value="dia" checked> Diaspora</label><label><input type="radio" name="li-reg" value="il"> Israël</label></div>
    <div class="radios" role="radiogroup" aria-label="Affichage"><label><input type="radio" name="li-mode" value="g" checked> Par mois civil</label><label><input type="radio" name="li-mode" value="h"> Par mois hébraïque</label></div>
    <div class="field"><label for="li-month">Mois</label><select id="li-month">${L.GM.map((n, i) => `<option value="${i}"${i === CIV.getMonth() ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
    <div class="field"><label for="li-year" id="li-year-l">Année</label><input id="li-year" type="number" inputmode="numeric" min="${I.GY_MIN}" max="${I.GY_MAX}" value="${GY}"></div>
    <button class="btn btn-line btn-sm" type="button" id="li-now">Aujourd’hui</button>
    <p class="iv-msg" id="li-msg" role="status"></p>
  </form>
  <div id="li-grid">${C.gridHtml(mo, C.key(CIV), map)}</div>
  <ul class="iv-leg no-print" aria-label="Légende">
    <li><span style="background:var(--gold)"></span>fête</li><li><span style="background:rgba(212,176,98,.35)"></span>jours intermédiaires</li><li><span style="background:rgba(160,130,210,.5)"></span>jeûne</li><li><span style="background:rgba(110,180,130,.45)"></span>Roch Hodech</li><li><span style="background:rgba(127,167,224,.45)"></span>journée nationale</li>
  </ul>
  <p class="disclaimer no-print">Touchez un jour pour voir sa date hébraïque complète, la fête et la paracha.</p>
  <div class="res iv-day no-print" id="li-day" aria-live="polite" hidden></div>
  <div class="share-row no-print">
    <button class="btn btn-gold btn-sm" type="button" data-iv-print="m">Imprimer le mois</button>
    <a class="btn btn-line btn-sm" href="${HAG}">Fêtes juives ${NEXTG}</a>
    <button class="btn btn-line btn-sm" type="button" data-iv-print="y">Imprimer l’année <bdi data-iv-yr>${GY}</bdi></button>
    <a class="btn btn-line btn-sm" href="#" data-share-tool="wa" data-text="Calendrier hébraïque en français : fêtes, Roch Hodech et paracha. Gratuit, sans publicité :" target="_blank" rel="noopener">${WA} Partager</a>
  </div>
</div>
<div id="li-printbox" aria-hidden="true"></div>

<section class="k-sec tool no-print" id="li-cv" aria-labelledby="li-cv-t">
  <h2 id="li-cv-t">Convertisseur de date hébraïque</h2>
  <form class="k-form" novalidate onsubmit="return false">
    <div class="field"><label for="li-cv-g">Date civile</label><input id="li-cv-g" type="date" min="${I.GY_MIN}-01-01" max="${I.GY_MAX}-12-31" value="${C.key(CIV)}"></div>
    <div class="radios"><label><input type="checkbox" id="li-cv-after"> Après le coucher du soleil</label></div>
  </form>
  <div class="res" id="li-cv-g-res" aria-live="polite"></div>
  <h3>De la date hébraïque à la date civile</h3>
  <form class="k-form" novalidate onsubmit="return false">
    <div class="field"><label for="li-cv-hd">Jour</label><select id="li-cv-hd">${days}</select></div>
    <div class="field"><label for="li-cv-hm">Mois hébraïque</label><select id="li-cv-hm">${hmons}</select></div>
    <div class="field"><label for="li-cv-hy">Année hébraïque</label><input id="li-cv-hy" type="text" inputmode="text" autocomplete="off" value="${HY}"></div>
  </form>
  <div class="res" id="li-cv-h-res" aria-live="polite"></div>
</section>

<section class="k-sec iv-list-wrap" aria-labelledby="li-list-h">
  <h2 id="li-list-h">${C.tr('חגים ומועדים: ')}${mo.title}</h2>
  <div id="li-list">${C.listHtml(mo, map)}</div>
</section>

<section class="k-sec" aria-labelledby="li-hag0-h" id="chagim">
  <h2 id="li-hag0-h">${L.hagH(Y0.name, yrs(Y0), 1)}</h2>
  <p class="lead2">L’année ${HY} commence le <bdi>${L.greg(Y0.start)}</bdi> et se termine le <bdi>${L.greg(Y0.end)}</bdi>. ${Y0.leap ? 'C’est une année embolismique : ' + Y0.days + ' jours et 13 mois, avec Adar I et Adar II.' : 'C’est une année ordinaire : ' + Y0.days + ' jours et 12 mois.'} « Yom Tov » désigne un jour de fête où l’on ne travaille pas.</p>
  <div id="li-hag0">${C.holidaysHtml(HY, CIV)}</div>
</section>

<section class="k-sec" aria-labelledby="li-hag1-h">
  <h2 id="li-hag1-h">${L.hagH(Y1.name, yrs(Y1), 0)}</h2>
  <p class="lead2">L’année ${HY + 1} commence le <bdi>${L.greg(Y1.start)}</bdi>. ${Y1.leap ? 'C’est une année embolismique, avec Adar I et Adar II.' : 'C’est une année ordinaire, avec un seul mois d’Adar.'} Voyage, mariage ou bar-mitsva : voyez à l’avance quel jour tombe chaque fête.</p>
  <div id="li-hag1">${C.holidaysHtml(HY + 1, null)}</div>
</section>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Calendrier juif en ligne : toutes les dates au même endroit</h2>
  <p>Le calendrier montre chaque jour deux fois : la date civile en grand et la date hébraïque en dessous. À côté du jour, il signale les fêtes, les jeûnes, Roch Hodech et les journées nationales d’Israël, et chaque Chabbat affiche la paracha de la semaine. Les flèches passent d’un mois à l’autre, et un bouton ramène à aujourd’hui.</p>
  <h3>La date hébraïque d’aujourd’hui</h3>
  <p>Au-dessus du calendrier figure la date du jour, par exemple « ${C.todayLine(T)} ». Dans le calendrier juif, la journée commence le soir, au coucher du soleil, et non à minuit : le mercredi soir, on est déjà à la date hébraïque du jeudi. En lettres hébraïques, la date s’écrit ${he(C.hebHe(T.hdDay))}, comme sur les faire-part et les plaques commémoratives.</p>
  <h3>Calendrier hébraïque ${GY} et ${NEXTG}</h3>
  <p>L’année hébraïque ${HY} s’écrit ${he(C.gem(HY))}. Quelques repères : Hanoucca ${GY} (${when(ha0)}), Pessah ${NEXTG} (${when(pe1)}) et Roch Hachana ${NEXTG} (${when(rh1)}). Toutes les dates, avec le soir où chaque fête commence, sont sur la page <a href="${HAG}">fêtes juives ${YEARS}</a>.</p>
  <h3>Les mois hébreux</h3>
  <p>Un mois compte 29 ou 30 jours et commence à la nouvelle lune, Roch Hodech. En ${HY}, les mois sont : ${months}. ${Y0.leap ? 'C’est une année embolismique de 13 mois.' : 'C’est une année de 12 mois. Sept fois tous les dix-neuf ans, un treizième mois s’ajoute, et l’on a alors Adar I et Adar II.'} Choisissez « Par mois hébraïque » pour voir un mois juif entier avec la date civile de chaque jour.</p>
  <h3>Anniversaire hébraïque et conversion de date</h3>
  <p>Pour retrouver la date hébraïque d’un anniversaire ou d’un mariage, utilisez le convertisseur ci-dessus. Un événement qui a lieu après le coucher du soleil appartient au jour hébraïque suivant. Le calendrier fonctionne de ${I.GY_MIN} à ${I.GY_MAX}. Pour un décès, la page <a href="/kodesh/yahrzeit/fr/">calcul de la hazkara</a> donne la date de l’azkara des prochaines années. Pour la date de la bar-mitsva, voyez le <a href="${CONV}">convertisseur complet (en anglais)</a>.</p>
  <h3>Autres outils en français</h3>
  <p><a href="/kodesh/shabat/fr/">Horaires de Chabbat</a> et <a href="/kodesh/zmanim/fr/">zmanim du jour</a> pour votre ville, <a href="/kodesh/havdala/fr/">texte de la Havdala</a>, <a href="/kodesh/gimatria/fr/">calcul de guématria</a>, <a href="/kodesh/tahara/fr/">calendrier du mikvé</a> et <a href="/kodesh/mohalim/fr/">trouver un mohel</a>. La paracha de la semaine : <a href="/kodesh/parasha/en/">page de la paracha (en anglais)</a>.</p>
  <h3>Pourquoi c’est gratuit</h3>
  <p>Ce calendrier fait partie de hakelim.com, un projet de ‘hessed : des outils simples, gratuits, sans limite, sans inscription et sans publicité. Le calcul se fait sur votre appareil avec une bibliothèque libre utilisée par de nombreux calendriers juifs. Pour toute question de halakha, demandez à votre rav.</p>
</section>
${faqHtml(qa)}
<!--/seo-txt-->
`;
  write('src/pages/kodesh/luach-ivri/fr', meta, body);
})();

// ======================= 2. les fêtes =======================
(function () {
  const left = civ(GY).filter(r => C.key(end(r)) >= TK);
  const list = (y, hs) => hs.map(h => inY(y, h)).filter(Boolean).map(r => S(r.name) + ' : ' + when(r)).join(' ; ');

  function civHtml(y) {
    return '<table class="iv-tbl"><thead><tr><th scope="col">Fête</th><th scope="col">Date</th></tr></thead><tbody>' +
      civ(y).map(r => '<tr' + (C.key(end(r)) < TK ? ' class="past"' : '') + '><th scope="row">' + r.name + (r.sh ? ' <span class="iv-shb">Yom Tov</span>' : '') +
        (r.note ? '<small>' + r.note + '</small>' : '') + '</th><td><b>' + C.span(r.a, r.b) + '</b><small>' + (r.b ? C.wd(r.a) + ' – ' + C.wd(r.b) : C.wd(r.a)) + '</small></td></tr>').join('') +
      '</tbody></table>';
  }
  function cmpHtml(y) {
    const pairs = [['סוכות', 'סוכות', 'Souccot (premiers jours)'], ['שמיני עצרת', 'שמחת תורה ושמיני עצרת', 'Chemini Atséret'], ['שמחת תורה', 'שמחת תורה ושמיני עצרת', 'Sim’hat Torah'],
      ['פסח', 'פסח', 'Pessah (premiers jours)'], ['שביעי ואחרון של פסח', 'שביעי של פסח', 'Pessah (derniers jours)'], ['שבועות', 'שבועות', 'Chavouot']];
    const rows = pairs.map(([d, il, label]) => { const a = inY(y, d), b = inY(y, il, allIL); return a && b ? '<tr><th scope="row">' + label + '</th><td><b>' + C.span(a.a, a.b) + '</b></td><td><b>' + C.span(b.a, b.b) + '</b></td></tr>' : ''; }).join('');
    return '<table class="iv-tbl"><thead><tr><th scope="col">' + y + '</th><th scope="col">France et diaspora</th><th scope="col">En Israël</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }

  const MAIN = ['פורים', 'פסח', 'שבועות', 'ראש השנה', 'יום הכיפורים', 'סוכות', 'חנוכה'];
  const rhG = inY(GY, 'ראש השנה'), rhN = inY(NEXTG, 'ראש השנה'), ykG = inY(GY, 'יום הכיפורים'), ykN = inY(NEXTG, 'יום הכיפורים');
  const peG = inY(GY, 'פסח'), peN = inY(NEXTG, 'פסח'), haG = inY(GY, 'חנוכה'), haN = inY(NEXTG, 'חנוכה');

  const INFO = [
    ['ראש השנה', 'Roch Hachana – le nouvel an juif', 'Roch Hachana tombe les 1er et 2 Tichri et ouvre la nouvelle année juive. La fête dure deux jours partout, en Israël comme en diaspora. On sonne le chofar, la corne de bélier, à la synagogue, et beaucoup de familles mangent de la pomme trempée dans le miel pour une année douce. Roch Hachana ouvre les dix jours de pénitence, qui s’achèvent à Yom Kippour.'],
    ['יום הכיפורים', 'Yom Kippour – le jour du Grand Pardon', 'Yom Kippour, le 10 Tichri, est le jour le plus solennel de l’année juive. C’est un jeûne d’environ 25 heures, d’avant le coucher du soleil jusqu’à la nuit du lendemain, et l’essentiel de la journée se passe en prière à la synagogue. Il se termine par la prière de Néïla et une longue sonnerie du chofar.'],
    ['סוכות', 'Souccot – la fête des cabanes', 'Souccot commence le 15 Tichri. On prend ses repas dans la soucca, une cabane couverte de branchages, en souvenir des quarante années dans le désert après la sortie d’Égypte. On prend en main les quatre espèces : le loulav (branche de palmier), l’étrog (cédrat), le myrte et le saule. En diaspora, les deux premiers jours sont Yom Tov, suivis des jours de ‘Hol Hamoed.'],
    ['שמחת תורה', 'Chemini Atséret et Sim’hat Torah', 'Juste après les sept jours de Souccot vient Chemini Atséret. En diaspora, elle est suivie d’un second jour, Sim’hat Torah, où le cycle annuel de lecture de la Torah s’achève et recommence, avec des danses autour des rouleaux. En Israël, les deux sont célébrées le même jour.'],
    ['חנוכה', 'Hanoucca – la fête des lumières', 'Hanoucca (on écrit aussi Hanouka) commence le 25 Kislev et dure huit jours. Chaque soir on allume une bougie de plus, d’une le premier soir à huit le dernier. Elle rappelle la réinauguration du Temple de Jérusalem à l’époque des Maccabées. Ce n’est pas un Yom Tov : on travaille et l’école continue. On mange traditionnellement des beignets et des latkes.'],
    ['ט״ו בשבט', 'Tou Bichvat – le nouvel an des arbres', 'Tou Bichvat est le 15 Chevat. Beaucoup mangent les fruits pour lesquels la terre d’Israël est louée : raisins, figues, grenades, olives et dattes. En Israël, c’est un jour où l’on plante des arbres.'],
    ['פורים', 'Pourim', 'Pourim tombe le 14 Adar, ou le 14 Adar II lors d’une année embolismique. On lit le livre d’Esther (la Méguila), on envoie des mets à ses amis, on donne aux pauvres et l’on fait un repas de fête. Enfants et adultes se déguisent. À Jérusalem, Pourim est célébré le lendemain (Chouchan Pourim). La veille de Pourim est le jeûne d’Esther.'],
    ['פסח', 'Pessah', 'Pessah commence le 15 Nissan et célèbre la sortie d’Égypte. Le premier soir, et en diaspora aussi le deuxième, les familles se réunissent pour le Séder et lisent la Haggada. Pendant toute la fête, on mange de la matsa et l’on ne consomme aucun ‘hamets (aliment levé). En diaspora, Pessah dure huit jours : les deux premiers et les deux derniers sont Yom Tov, avec ‘Hol Hamoed au milieu.'],
    ['ל״ג בעומר', 'Lag Baomer', 'Lag Baomer est le 33e jour du compte de l’Omer, le 18 Iyar. On compte l’Omer pendant quarante-neuf jours, de Pessah à Chavouot. En Israël, on allume des feux de joie et beaucoup se rendent au mont Méron.'],
    ['שבועות', 'Chavouot – le don de la Torah', 'Chavouot tombe le 6 Sivan, sept semaines après Pessah, et marque le don de la Torah au mont Sinaï. Beaucoup étudient toute la première nuit, et l’usage est de manger des mets lactés. La fête dure deux jours en diaspora, un seul en Israël.'],
    ['תשעה באב', 'Ticha Béav et les autres jeûnes', 'Ticha Béav, le 9 Av, est un jour de deuil pour la destruction du Premier et du Second Temple. Le jeûne commence la veille avant le coucher du soleil et se termine à la nuit. Il y a quatre autres jeûnes, de l’aube à la nuit : Guedalia, le 10 Tévet, Esther et le 17 Tamouz. Quand un jeûne tombe Chabbat, il est déplacé, et les tableaux indiquent la date déplacée.'],
    ['יום העצמאות', 'Les journées nationales d’Israël', 'Au printemps, Israël marque Yom HaShoah (27 Nissan), Yom HaZikaron, jour du souvenir des soldats tombés (4 Iyar), Yom Haatsmaout, la fête de l’indépendance (5 Iyar), et Yom Yerouchalayim (28 Iyar). Ces dates sont parfois décalées d’un jour ou deux pour ne pas toucher Chabbat ; les tableaux donnent le jour effectivement observé.']
  ];
  const PG = { 'ראש השנה': 'rosh-hashanah', 'יום הכיפורים': 'yom-kippur', 'סוכות': 'sukkot', 'חנוכה': 'hanukkah', 'ט״ו בשבט': 'tu-bishvat', 'פורים': 'purim', 'פסח': 'passover', 'שבועות': 'shavuot' };
  const infoHtml = INFO.map(([k, h, p]) => { const r = nextOf(k), g = PG[k]; return `  <h3>${h}</h3>\n  <p>${p}${r ? ' Prochaine date : <b>' + when(r) + '</b>.' : ''}${g ? ' <a href="/kodesh/luach-ivri/en/holidays/' + g + '/">Les cinq prochaines années (en anglais)</a>.' : ''}</p>`; }).join('\n');

  const qa = [
    ['Quelles sont les dates des fêtes juives pour ' + NEXTG + ' ?', 'Les principales dates de ' + NEXTG + ' : ' + list(NEXTG, MAIN) + '. Toutes les autres, jeûnes compris, sont dans le tableau « Fêtes juives ' + NEXTG + ' ».'],
    ['Quelles fêtes juives reste-t-il en ' + GY + ' ?', left.length ? 'Il reste en ' + GY + ' : ' + left.map(r => S(r.name) + ' : ' + when(r)).join(' ; ') + '.' : 'Toutes les fêtes de ' + GY + ' sont passées.'],
    ['Quand est Yom Kippour en ' + NEXTG + ' ?', 'Yom Kippour ' + NEXTG + ' : ' + when(ykN) + '. Le jeûne commence le ' + wdE(ykN) + ', avant le coucher du soleil, et se termine à la nuit. En ' + GY + ' : ' + when(ykG) + '.'],
    ['Quand commence Pessah ' + NEXTG + ' ?', 'Le premier Séder a lieu le ' + wdE(peN) + '. Premiers jours de fête : ' + when(peN) + '. Pessah dure huit jours en diaspora.'],
    ['Quand sont Roch Hachana et Hanoucca ?', 'Roch Hachana : ' + when(rhG) + ' et ' + when(rhN) + '. Hanoucca : première bougie le soir du ' + eve(haG) + ', puis le soir du ' + eve(haN) + '.'],
    ['Quelles sont les 7 fêtes juives principales ?', 'On cite généralement Roch Hachana, Yom Kippour, Souccot, Hanoucca, Pourim, Pessah et Chavouot. Les fêtes écrites dans la Torah sont Roch Hachana, Yom Kippour et les trois fêtes de pèlerinage (Pessah, Chavouot et Souccot, avec Chemini Atséret). Hanoucca et Pourim sont venues plus tard.'],
    ['Pourquoi les fêtes commencent-elles la veille au soir ?', 'Parce que dans le calendrier hébraïque le jour commence au coucher du soleil. Chaque fête et chaque jeûne débute donc la veille au soir de la date du tableau, et se termine à la nuit.'],
    ['Quelle différence de dates entre Israël et la diaspora ?', 'Hors d’Israël, le premier et le dernier jour de Pessah, le premier jour de Souccot, Chemini Atséret et Chavouot sont célébrés sur deux jours. En Israël, sur un seul. Roch Hachana dure deux jours partout et Yom Kippour un jour partout.'],
    ['Pendant quelles fêtes ne travaille-t-on pas ?', 'Pendant les jours marqués Yom Tov dans les tableaux. ‘Hol Hamoed, Hanoucca et Pourim sont des jours de fête mais ne sont pas Yom Tov. Pour ce qui est permis un jour donné, demandez à votre rav.']
  ];
  const meta = {
    site: 'kodesh', lang: 'fr', crumb_root: 'Outils juifs', tool: 'chagim_fr', no_hub: true,
    title: 'Fêtes juives ' + YEARS + ' : dates et calendrier',
    description: 'Fêtes juives ' + YEARS + ' : dates de Roch Hachana, Kippour, Souccot, Hanoucca, Pourim, Pessah et Chavouot, veille au soir, Israël et diaspora.',
    og_title: 'Fêtes juives ' + YEARS + ' : toutes les dates',
    priority: '0.8',
    crumbs: [['Calendrier hébraïque', CAL], ['Fêtes juives', null]],
    head: HEAD + faqLd(qa),
    foot: HEBCAL + '<script src="/assets/kodesh-ivri.js" defer></script>'
  };
  const body = `<header class="k-hero no-print">
  <h1>Fêtes juives ${YEARS} : dates et calendrier</h1>
  <p class="sub">Toutes les fêtes juives et les jeûnes : la date, le jour de la semaine et le soir où ils commencent. Dates pour la France et la diaspora, avec celles d’Israël à côté.</p>
</header>
<p class="iv-today no-print"><span id="pr-today"><b>Aujourd’hui :</b> ${C.todayLine(T)}</span></p>
<div class="tool" id="pr" data-dia="1">
  <h2>Prochaines fêtes juives</h2>
  <div id="pr-up" aria-live="polite">${C.upcomingHtml(CIV, 6)}</div>
  <p class="disclaimer">Cette liste se met à jour toute seule : elle montre les six prochaines dates et les jours restants. Chaque fête commence la veille au soir.</p>
  <div class="share-row no-print">
    <a class="btn btn-gold btn-sm" href="${CAL}">Ouvrir le calendrier hébraïque</a>
    <button class="btn btn-line btn-sm" type="button" onclick="window.print()">Imprimer</button>
    <a class="btn btn-line btn-sm" href="#" data-share-tool="wa" data-text="Fêtes juives ${YEARS} : toutes les dates et le soir où elles commencent. Gratuit, sans publicité :" target="_blank" rel="noopener">${WA} Partager</a>
  </div>
</div>

<section class="k-sec" aria-labelledby="pr-y0-h" id="y${GY}">
  <h2 id="pr-y0-h">Fêtes juives ${GY}</h2>
  <p class="lead2">Toutes les dates de janvier à décembre ${GY}, dans l’ordre, pour la diaspora. Les dates passées sont plus claires. « Yom Tov » désigne un jour de fête où l’on ne travaille pas.</p>
  ${civHtml(GY)}
</section>

<section class="k-sec" aria-labelledby="pr-y1-h" id="y${NEXTG}">
  <h2 id="pr-y1-h">Fêtes juives ${NEXTG}</h2>
  <p class="lead2">Vacances, voyage ou fête de famille : voyez à l’avance la date et le jour de chaque fête de ${NEXTG}.</p>
  ${civHtml(NEXTG)}
</section>

<section class="k-sec" aria-labelledby="pr-il-h" id="israel">
  <h2 id="pr-il-h">Dates des fêtes en Israël et en diaspora</h2>
  <p class="lead2">Souccot, Pessah et Chavouot comptent un jour de Yom Tov de plus hors d’Israël. Si vous partez en Israël pour les fêtes, ou si vous y avez de la famille, voici les dates côte à côte.</p>
  ${cmpHtml(GY)}
  ${cmpHtml(NEXTG)}
</section>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Les fêtes juives : leur sens et leurs dates</h2>
  <p>Les fêtes juives suivent le cycle de l’année hébraïque. En automne, au mois de Tichri, se succèdent Roch Hachana, Yom Kippour, Souccot, Chemini Atséret et Sim’hat Torah. L’hiver apporte Hanoucca, Tou Bichvat et Pourim. Le printemps, Pessah, les journées nationales d’Israël, Lag Baomer et Chavouot. L’été, les jeûnes du 17 Tamouz et du 9 Av. Voici chaque fête avec sa prochaine date.</p>
${infoHtml}
  <h3>Pourquoi les dates changent chaque année</h3>
  <p>Le calendrier hébraïque est luni-solaire. Un mois correspond à un cycle de la lune, 29 ou 30 jours, et pour que les fêtes ne quittent pas leur saison, certaines années reçoivent un treizième mois, Adar II. Pessah est toujours le 15 Nissan, mais dans le calendrier civil il peut tomber fin mars comme fin avril. Voyez le <a href="${CAL}">calendrier hébraïque mois par mois</a> et son convertisseur de date.</p>
  <h3>Organiser travail et école autour des fêtes</h3>
  <p>Beaucoup utilisent cette page pour poser des congés pour Roch Hachana, Kippour, Souccot, Pessah et Chavouot, et pour éviter de fixer un examen ou un rendez-vous un jour de fête. Chaque fête commence la veille au soir : un événement prévu ce soir-là tombe aussi pendant la fête.</p>
  <h3>Autres outils en français</h3>
  <p><a href="/kodesh/shabat/fr/">Horaires d’allumage et de sortie de Chabbat</a>, <a href="/kodesh/zmanim/fr/">zmanim du jour</a>, <a href="/kodesh/havdala/fr/">texte de la Havdala</a>, <a href="/kodesh/yahrzeit/fr/">calcul de la hazkara</a> et <a href="/kodesh/gimatria/fr/">guématria</a>.</p>
  <h3>Pourquoi c’est gratuit</h3>
  <p>Cette page fait partie de hakelim.com, un projet de ‘hessed : des outils simples, gratuits, sans inscription ni publicité. Les dates sont calculées sur votre appareil avec une bibliothèque libre. La page donne des dates et des explications générales ; pour la pratique de la fête, demandez à votre rav.</p>
</section>
${faqHtml(qa)}
<!--/seo-txt-->
`;
  write('src/pages/kodesh/luach-ivri/fr/holidays', meta, body);
})();
console.log('écrit : luach-ivri/fr et fr/holidays ·', C.dmy(CIV), C.heb(T.hdDay));
