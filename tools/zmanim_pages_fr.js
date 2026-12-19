// Pages "Zmanim <Ville>" en français : src/pages/kodesh/zmanim/<ville>/fr/index.html (copie adaptée de tools/zmanim_pages.js).
// Le formulaire, le style et les scripts sont repris de la page relue à la main zmanim/akko/fr (traduction du formulaire hébreu, mêmes id/value).
// Lancement : node tools/zmanim_pages_fr.js
'use strict';
process.env.TZ = 'Asia/Jerusalem';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const H = vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js'), 'utf8') + ';hebcal');
const S = require(path.join(ROOT, 'assets/kodesh-shabat-fr.js'));
const LOCAL = require('./shabat_local_fr.js');
const C = S.core(H), CITIES = S.CITIES, HOME = '/kodesh/zmanim/', SHABAT = S.HOME;
const OUT = path.join(ROOT, 'src/pages/kodesh/zmanim');
const HAND = ['akko'];  // page relue à la main
const NOW = new Date(); NOW.setHours(12, 0, 0, 0);

const MODEL = fs.readFileSync(path.join(OUT, 'akko/fr/index.html'), 'utf8').split('\r').join('');
const MODEL_META = JSON.parse(MODEL.match(/<!--meta\s*(\{[\s\S]*?\})\s*-->/)[1]);
const STYLE = MODEL_META.head.match(/<style>[\s\S]*?<\/style>/)[0];
const TOOL = MODEL.match(/<div class="tool">[\s\S]*?\n<\/div>\n/)[0];
const HEAD = '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/kodesh-shabat.css">' + STYLE;
const FOOT = MODEL_META.foot;

const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
const fmts = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
const t = d => fmt.format(d), ts = d => fmts.format(d);
const hdm = d => d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
const de = n => /^([AEIOUÉ]|Hébron)/.test(n) ? 'd’' + n : 'de ' + n;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const mn = m => m + (m > 1 ? ' minutes' : ' minute');
const num = x => x.toFixed(1).replace('.', ',');
const gl = c => new H.GeoLocation(c[1], c[3], c[4], 0, 'Asia/Jerusalem');
const Z = (c, d) => new H.Zmanim(gl(c), d, false);
const tod = d => d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
const url = slug => HOME + slug + '/fr/';
const ROWS = [
  ['Aube (alot hachahar)', z => z.alotHaShachar()], ['Heure des tsitsit et des téfilines (michéyakir)', z => z.misheyakir()], ['Lever du soleil (netz)', z => z.sunrise(), 1],
  ['Fin du temps du Chema', z => z.sofZmanShma(), 0, z => z.sofZmanShmaMGA()], ['Fin du temps de la prière', z => z.sofZmanTfilla(), 0, z => z.sofZmanTfillaMGA()],
  ['Mi-journée (hatsot)', z => z.chatzot()], ['Minha guedola', z => z.minchaGedola()], ['Minha ketana', z => z.minchaKetana()],
  ['Plag haMinha', z => z.plagHaMincha()], ['Coucher du soleil', z => z.sunset(), 1], ['Sortie des étoiles', z => z.tzeit(8.5)],
  ['Sortie des étoiles selon Rabbénou Tam (72 minutes)', z => new Date(z.sunset().getTime() + 72 * 60000)]
];
const DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Chabbat'];
// date hébraïque du jour : C.week(vendredi) donne la date du lendemain, on passe donc la veille
const hebToday = c => { const y = new Date(NOW); y.setDate(y.getDate() - 1); return C.week(c[3], c[4], y, c[5]).hdate; };
function table(c) {
  const z = Z(c, NOW);
  return `<h2>${DAYS[NOW.getDay()]} ${hebToday(c)} (${hdm(NOW)})</h2><p class="zm-st">${c[1]}, centre-ville</p><table class="zm-tbl">` +
    ROWS.map(r => `<tr${r[2] ? ' class="hl"' : ''}><td>${r[0]}${r[3] ? ' <small>Maguen Avraham : ' + t(r[3](z)) + '</small>' : ''}</td><td class="t">${t(r[1](z))}</td></tr>`).join('') + '</table>';
}
function year(c) {
  const out = [];
  for (let i = 0; i < 365; i++) { const d = new Date(NOW); d.setDate(d.getDate() + i); const z = Z(c, d); out.push({ d, rise: z.sunrise(), set: z.sunset(), shma: z.sofZmanShma() }); }
  const by = (k, f) => out.reduce((a, b) => f(tod(b[k]), tod(a[k])) ? b : a);
  const len = x => (x.set - x.rise) / 60000;
  const longD = out.reduce((a, b) => len(b) > len(a) ? b : a), shortD = out.reduce((a, b) => len(b) < len(a) ? b : a);
  return { riseE: by('rise', (x, y) => x < y), riseL: by('rise', (x, y) => x > y), setE: by('set', (x, y) => x < y), setL: by('set', (x, y) => x > y),
    shmaE: by('shma', (x, y) => x < y), shmaL: by('shma', (x, y) => x > y), longD, shortD, len };
}
function sunsets(c) {
  const rows = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(NOW); d.setDate(d.getDate() + i); const z = Z(c, d);
    rows.push(`<tr><td>${DAYS[d.getDay()]} ${hdm(d)}</td><td class="t">${t(z.sunset())}</td><td class="t">${t(z.tzeit(8.5))}</td></tr>`);
  }
  return '<table class="zm-tbl"><tr><th scope="col">Date</th><th scope="col">Coucher du soleil</th><th scope="col">Sortie des étoiles</th></tr>' + rows.join('') + '</table>';
}
function dur(m) { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h + ' heures' + (r ? ' et ' + r + (r === 1 ? ' minute' : ' minutes') : ''); }
function secTxt(n) {
  if (n === 0) return 'à la même seconde';
  const a = Math.abs(n), m = Math.floor(a / 60), s = a % 60;
  const sec = s + (s === 1 ? ' seconde' : ' secondes');
  return (m ? m + (m === 1 ? ' minute' : ' minutes') + (s ? ' et ' + sec : '') : sec) + (n < 0 ? ' plus tôt' : ' plus tard');
}
function dist(a, b) { const r = Math.PI / 180, x = (b[4] - a[4]) * r * Math.cos((a[3] + b[3]) / 2 * r), y = (b[3] - a[3]) * r; return Math.sqrt(x * x + y * y) * 6371; }
const secPerKm = c => 240 / (111.32 * Math.cos(c[3] * Math.PI / 180));
const ELEV = { yerushalaim: 800, 'beer-sheva': 260, dimona: 550, hevron: 900, tzfat: 900, afula: 60 };
const faqLd = qa => '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) + '</script>';
const faqHtml = qa => '<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">\n  <h2 id="seo-faq-h">Questions et réponses</h2>\n' +
  qa.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n') + '\n</section>';
const chips = cur => '<nav class="sb-chips" aria-label="Zmanim dans d\'autres villes">' + CITIES.map(c => `<a href="${url(c[0])}"${c[0] === cur ? ' aria-current="page"' : ''}>${c[1]}</a>`).join('') + '</nav>';
function write(dir, meta, body) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), '<!--meta ' + JSON.stringify(meta, null, 2) + ' -->\n' + body, 'utf8');
}

const JER = CITIES[0], TLV = CITIES[1];
let n = 0;
CITIES.forEach(function (c, ci) {
  if (HAND.includes(c[0])) return;
  const name = c[1], loc = c[2], L = LOCAL[c[0]];
  if (!L) throw new Error('Faits locaux manquants pour ' + c[0]);
  const code = (ci * 37 + 11) % 243, v = k => Math.floor(code / Math.pow(3, k)) % 3;
  const z = Z(c, NOW), Y = year(c), date = hdm(NOW);
  const rise = t(z.sunrise()), set = t(z.sunset()), shma = t(z.sofZmanShma()), shmaM = t(z.sofZmanShmaMGA()), tzeit = t(z.tzeit(8.5)), plag = t(z.plagHaMincha());
  const cmp = [JER, TLV].filter(o => o[0] !== c[0]).map(o => {
    const oz = Z(o, NOW);
    return { o, set: Math.round((z.sunset() - oz.sunset()) / 1000), rise: Math.round((z.sunrise() - oz.sunrise()) / 1000) };
  });
  const cmpTxt = cmp.map(x => `le coucher du soleil ${loc} a lieu ${secTxt(x.set)} qu’${x.o[2]}, et le lever ${secTxt(x.rise)}`).join(' ; ');
  const near = CITIES.filter(o => o[0] !== c[0]).map(o => [o, dist(c, o)]).sort((a, b) => a[1] - b[1]).slice(0, 3);
  const nearHtml = near.map(x => `<a href="${url(x[0][0])}">Zmanim ${x[0][2]}</a> (env. ${Math.round(x[1])} km, coucher du soleil <bdi>${ts(Z(x[0], NOW).sunset())}</bdi>)`).join(', ');
  const spk = num(secPerKm(c)), el = ELEV[c[0]];
  const elevTxt = el ? (() => { const ze = new H.Zmanim(new H.GeoLocation('', c[3], c[4], el, 'Asia/Jerusalem'), NOW, true);
    return ` À environ ${el} mètres d’altitude, on voit le soleil se coucher environ ${mn(Math.round((ze.sunset() - z.sunset()) / 60000))} plus tard qu’au niveau de la mer (le ${date} : <bdi>${t(ze.sunset())}</bdi> au lieu de <bdi>${set}</bdi>).`; })() : '';

  const intro = [
    `Voici tous les zmanim ${loc} : aube, lever du soleil (netz), fin du temps du Chema et de la prière, hatsot, minha, plag haMinha, coucher du soleil et sortie des étoiles. Par exemple le ${date} : netz à <bdi>${rise}</bdi>, fin du temps du Chema à <bdi>${shma}</bdi>, et coucher du soleil à <bdi>${set}</bdi>. Sur le téléphone, la page calcule les horaires du jour, et vous pouvez choisir n’importe quelle date.`,
    `Les zmanim ${loc} changent chaque jour. Le ${date}, le lever du soleil (netz) ${loc} est à <bdi>${rise}</bdi>, la fin du temps du Chema selon le Gra à <bdi>${shma}</bdi>, le coucher du soleil à <bdi>${set}</bdi> et la sortie des étoiles à <bdi>${tzeit}</bdi>. L’outil ci-dessus calcule les horaires pour aujourd’hui ou pour la date de votre choix.`,
    `À quelle heure le soleil se couche-t-il aujourd’hui ${loc} ? Jusqu’à quand peut-on lire le Chema ? Le tableau ci-dessus répond à tout, pour aujourd’hui ou pour toute date. Par exemple le ${date} : aube à <bdi>${t(z.alotHaShachar())}</bdi>, netz à <bdi>${rise}</bdi>, plag haMinha à <bdi>${plag}</bdi>, coucher du soleil à <bdi>${set}</bdi>.`
  ][v(0)];
  const exactP = [
    `Les horaires du tableau sont ceux du centre ${de(name)}. Mais le coucher du soleil dépend du lieu exact : ${loc}, chaque kilomètre vers l’est avance le coucher d’environ ${spk} secondes, et chaque kilomètre vers l’ouest le retarde. Dans un quartier en bordure de ville, l’écart peut donc aller de quelques secondes à quelques dizaines de secondes. Un clic sur « Ma position actuelle » donne l’heure de l’endroit où vous vous trouvez, à la seconde près, avec l’écart par rapport au centre-ville.`,
    `Un calendrier ordinaire donne pour ${name} une seule heure, selon le centre-ville. En réalité, chaque rue a son coucher de soleil : un kilomètre vers l’est l’avance d’environ ${spk} secondes, et un kilomètre vers l’ouest le retarde. Vous voulez l’heure de votre maison ? Cliquez sur « Ma position actuelle » : sous le tableau apparaît le coucher du soleil à la seconde près, avec l’écart par rapport au centre ${de(name)}.`,
    `Même à l’intérieur ${de(name)}, il n’y a pas qu’un seul coucher de soleil. L’écart entre l’est et l’ouest de la ville est d’environ ${spk} secondes par kilomètre, et d’un point élevé on voit le soleil quelques minutes de plus. Le bouton « Ma position actuelle » calcule d’après le point exact du téléphone et affiche le coucher du soleil à la seconde près, à côté de celui du centre-ville.`
  ][v(1)] + elevTxt;
  const yearP = [
    `Dans l’année à venir, le lever du soleil ${loc} varie entre <bdi>${t(Y.riseE.rise)}</bdi> (${hdm(Y.riseE.d)}) et <bdi>${t(Y.riseL.rise)}</bdi> (${hdm(Y.riseL.d)}), et le coucher du soleil entre <bdi>${t(Y.setE.set)}</bdi> (${hdm(Y.setE.d)}) et <bdi>${t(Y.setL.set)}</bdi> (${hdm(Y.setL.d)}). Le jour le plus long est le ${hdm(Y.longD.d)}, ${dur(Y.len(Y.longD))} du lever au coucher, et le plus court le ${hdm(Y.shortD.d)}, ${dur(Y.len(Y.shortD))}.`,
    `Dans l’année à venir, le coucher du soleil le plus précoce ${loc} aura lieu le ${hdm(Y.setE.d)}, à <bdi>${t(Y.setE.set)}</bdi>, et le plus tardif le ${hdm(Y.setL.d)}, à <bdi>${t(Y.setL.set)}</bdi>. Le lever du soleil le plus précoce : <bdi>${t(Y.riseE.rise)}</bdi>, et le plus tardif : <bdi>${t(Y.riseL.rise)}</bdi>. Le jour le plus long de l’année compte ${dur(Y.len(Y.longD))} de lumière, et le plus court ${dur(Y.len(Y.shortD))}.`,
    `Au fil de l’année, les zmanim ${loc} varient beaucoup : le jour le plus court (${hdm(Y.shortD.d)}) dure ${dur(Y.len(Y.shortD))}, et le plus long (${hdm(Y.longD.d)}) ${dur(Y.len(Y.longD))}. Le coucher du soleil varie entre <bdi>${t(Y.setE.set)}</bdi> et <bdi>${t(Y.setL.set)}</bdi>, et le lever entre <bdi>${t(Y.riseE.rise)}</bdi> et <bdi>${t(Y.riseL.rise)}</bdi>. Au passage à l’heure d’été et à l’heure d’hiver, tout se décale d’une heure, et la page en tient compte toute seule.`
  ][v(2)];
  const shmaP = [
    `La fin du temps du Chema est la fin de la troisième heure de la journée, en heures saisonnières. Selon le Gra, on compte du lever au coucher du soleil, et selon le Maguen Avraham de l’aube à la sortie des étoiles : la limite tombe donc plus tôt. Le ${date} ${loc} : <bdi>${shma}</bdi> selon le Gra, et <bdi>${shmaM}</bdi> selon le Maguen Avraham. Dans l’année à venir, l’heure selon le Gra varie entre <bdi>${t(Y.shmaE.shma)}</bdi> et <bdi>${t(Y.shmaL.shma)}</bdi>.`,
    `La fin du temps du Chema ${loc} est calculée en heures saisonnières (chaot zmaniot) : la journée est divisée en 12 parts égales, et la limite est la fin de la troisième part. Le ${date}, c’est <bdi>${shma}</bdi> selon le Gra, et <bdi>${shmaM}</bdi> selon le Maguen Avraham. Au fil de l’année, l’heure selon le Gra varie entre <bdi>${t(Y.shmaE.shma)}</bdi> et <bdi>${t(Y.shmaL.shma)}</bdi>, il vaut donc mieux la vérifier le jour même.`,
    `Le tableau indique la fin du temps du Chema ${loc} selon les deux avis : le Gra, du lever au coucher du soleil, et le Maguen Avraham, de l’aube à la sortie des étoiles, en petits caractères. Le ${date} : <bdi>${shma}</bdi> selon le Gra, <bdi>${shmaM}</bdi> selon le Maguen Avraham. La limite tombe plus tôt en hiver et plus tard en été ; cette année elle varie entre <bdi>${t(Y.shmaE.shma)}</bdi> et <bdi>${t(Y.shmaL.shma)}</bdi>.`
  ][v(3)];
  const calcP = [
    'Le calcul est astronomique : à partir de la latitude, de la longitude et de la date, on calcule la position du soleil. Le coucher a lieu quand le bord supérieur du soleil atteint l’horizon, au niveau de la mer. La sortie des étoiles correspond à 8,5 degrés sous l’horizon, comme dans la plupart des calendriers du pays. Pour les horaires halakhiques en un lieu précis, demandez à votre rav.',
    'Les horaires sont calculés sur le téléphone, selon la position de la ville et la date, avec un coucher à l’horizon plat (niveau de la mer), comme dans la plupart des calendriers. La sortie des étoiles est calculée quand le soleil est 8,5 degrés sous l’horizon. D’un calendrier à l’autre, il y a parfois une minute d’écart. Pour une question halakhique, demandez à votre rav.',
    'C’est la formule astronomique qu’utilisent la plupart des calendriers : la position du soleil selon la latitude, la longitude et la date, avec un coucher au niveau de la mer. D’un point élevé, on voit le soleil quelques minutes de plus, et certains calendriers calculent le coucher visible en tenant compte des montagnes. Quant à l’horaire à suivre, chacun selon sa coutume et son rav.'
  ][v(4)];

  const qa = [
    [[`À quelle heure se couche le soleil aujourd’hui ${loc} ?`, `La page calcule automatiquement le coucher du soleil du jour ${loc}. Par exemple, le ${date}, le coucher au centre-ville était à ${set}. Pour l’heure exacte de l’endroit où vous êtes, cliquez sur « Ma position actuelle ».`],
     [`À quelle heure se couche le soleil ${loc} ?`, `Cela dépend de la date. Le ${date}, le coucher au centre ${de(name)} était à ${set}, et au cours de l’année il varie entre ${t(Y.setE.set)} et ${t(Y.setL.set)}. La page affiche le coucher du soleil du jour.`],
     [`Quand le soleil se couche-t-il ${loc} aujourd’hui ?`, `Le coucher du soleil du jour figure en haut de la page, et sous le tableau à la seconde près. Le ${date}, par exemple : ${ts(z.sunset())}.`]][v(0)],
    [[`Quand est le netz ${loc} ?`, `Le ${date}, le netz (lever du soleil) ${loc} était à ${rise}. Au cours de l’année il varie entre ${t(Y.riseE.rise)} et ${t(Y.riseL.rise)}. La page affiche le netz du jour.`],
     [`Quand le soleil se lève-t-il ${loc} ?`, `Le lever du soleil (netz) ${loc} le ${date} était à ${rise}. Chaque jour, la page le recalcule.`],
     [`À quelle heure est le lever du soleil ${loc} ?`, `Le ${date} : ${rise}. Le plus précoce de l’année est à ${t(Y.riseE.rise)}, et le plus tardif à ${t(Y.riseL.rise)}.`]][v(1)],
    [[`Quand finit le temps du Chema ${loc} ?`, `Le ${date} : ${shma} selon le Gra, et ${shmaM} selon le Maguen Avraham. La page affiche les deux avis pour toute date.`],
     [`Jusqu’à quelle heure peut-on lire le Chema ${loc} ?`, `Jusqu’à la fin de la troisième heure de la journée. Le ${date} ${loc} : ${shma} selon le Gra et ${shmaM} selon le Maguen Avraham. En cas de doute sur votre coutume, retenez l’horaire le plus précoce.`],
     [`Fin du temps du Chema ${loc} selon le Gra et le Maguen Avraham ?`, `Le ${date} : ${shma} selon le Gra, ${shmaM} selon le Maguen Avraham. L’écart entre les deux avis est d’environ 35 à 40 minutes.`]][v(2)],
    [[`Quand est la sortie des étoiles ${loc} ?`, `Le ${date}, la sortie des étoiles ${loc} était à ${tzeit}, quand le soleil est 8,5 degrés sous l’horizon, comme dans la plupart des calendriers du pays.`],
     [`Quand commence la nuit ${loc} ?`, `À la sortie des étoiles. Le ${date}, ${loc}, c’était à ${tzeit}. Le calcul : soleil 8,5 degrés sous l’horizon.`],
     [`À quelle heure sortent les étoiles ${loc} aujourd’hui ?`, `La page le calcule pour chaque jour. Le ${date}, par exemple, ${tzeit}. Selon la plupart des calendriers, c’est le moment où le jour se termine d’après la halakha.`]][v(3)],
    [[`Les horaires valent-ils pour toute la ville ${de(name)} ?`, `Le tableau est celui du centre-ville. Chaque kilomètre vers l’est avance le coucher du soleil d’environ ${spk} secondes, et d’un point élevé on voit le soleil plus longtemps. « Ma position actuelle » donne l’heure exacte de l’endroit où vous êtes.`],
     [`Les horaires varient-ils d’un quartier à l’autre ${loc} ?`, `Oui, un peu. Environ ${spk} secondes par kilomètre vers l’est ou l’ouest, et quelques minutes en altitude. Un clic sur « Ma position actuelle » calcule pour votre maison.`],
     [`Peut-on obtenir les zmanim selon mon adresse ${loc} ?`, `Oui. Cliquez sur « Ma position actuelle » : les horaires sont calculés d’après l’emplacement exact du téléphone, avec le coucher du soleil à la seconde près et l’écart par rapport au centre-ville.`]][v(4)],
    [[`Y a-t-il une différence entre ${name} et les autres villes ?`, `${cap(cmpTxt)}. La différence vient de la longitude et de la latitude de chaque ville.`],
     [`${name} ou ${cmp[0].o[1]} : qui est en avance ?`, `${cap(cmpTxt)}.`],
     [`Pourquoi le coucher du soleil ${loc} diffère-t-il d’une autre ville ?`, `À cause de la situation : une ville plus à l’est voit le soleil se coucher plus tôt, et le nord et le sud jouent aussi. ${cap(cmpTxt)}.`]][v(0)],
    [`Les zmanim ${loc} sont-ils mis à jour chaque jour ?`, 'Oui. À chaque visite, la page recalcule les zmanim selon la date du jour, et vous pouvez aussi choisir toute autre date.'],
    [`Le tableau des zmanim ${de(name)} est-il gratuit ?`, 'Oui. Gratuit, sans inscription ni publicité, et sans installer d’application. Vous ouvrez la page et voyez les horaires.']
  ];

  let title = `Zmanim ${name} : coucher du soleil et horaires du jour`;
  if (title.length > 65) title = `Zmanim ${name} : coucher du soleil, horaires`;
  let description = `Zmanim ${name} : coucher du soleil, netz, fin du Chema et de la prière, minha, sortie des étoiles. Pour toute date ou votre position. Gratuit.`;
  if (description.length > 160) description = `Zmanim ${name} : coucher du soleil, netz, fin du Chema, minha, sortie des étoiles. Pour toute date ou votre position. Gratuit.`;
  const meta = {
    site: 'kodesh', lang: 'fr', crumb_root: 'Outils juifs', tool: 'zmanim_ir_fr',
    title, description,
    head: HEAD + faqLd(qa), foot: FOOT,
    og_title: `Zmanim ${name} : horaires du jour`,
    priority: '0.6',
    crumbs: [['Zmanim', HOME + 'fr/'], [name, null]]
  };
  const tool = TOOL.replace('data-city="akko"', `data-city="${c[0]}"`)
    .replace(/(<div class="res" id="zm-res" aria-live="polite">)[\s\S]*?(<\/div>\n  <div class="share-row">)/, (all, a, b) => a + table(c) + b);
  if (tool.indexOf(`data-city="${c[0]}"`) < 0 || tool.indexOf(`${name}, centre-ville`) < 0) throw new Error('Le formulaire modèle a changé : mettre à jour zmanim_pages_fr.js');
  const body = `<header class="k-hero">
  <h1>Zmanim ${name} : coucher du soleil, lever et sortie des étoiles</h1>
  <p class="sub">Lever du soleil, fin du temps du Chema, minha, coucher du soleil et sortie des étoiles ${loc}, pour aujourd’hui ou pour toute date. Selon le centre-ville ou votre emplacement exact.</p>
</header>
${tool}
<section class="k-sec" aria-labelledby="zm-sun-h">
  <h2 id="zm-sun-h">Coucher du soleil ${loc} : les 30 prochains jours</h2>
  <p class="lead2">${[`Coucher du soleil et sortie des étoiles au centre ${de(name)}, jour après jour à partir du ${date}.`, `Un tableau court pour prévoir : à quelle heure le soleil se couche ${loc} les prochains jours.`, `${name}, un mois à l’avance : coucher du soleil et sortie des étoiles par date.`][v(2)]} Pour Chabbat : <a href="${SHABAT}fr/">Horaires d'entrée et de sortie de Chabbat dans tout le pays</a>.</p>
  ${sunsets(c)}
</section>
<section class="k-sec" aria-labelledby="zm-other-h">
  <h2 id="zm-other-h">Zmanim dans d'autres villes</h2>
  ${chips(c[0])}
</section>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">${[`Les zmanim ${loc} aujourd’hui`, `Tous les zmanim ${loc}`, `Zmanim ${loc} : netz, Chema et coucher du soleil`][v(0)]}</h2>
  <p>${intro}</p>
  <h3>${[`Le coucher du soleil ${loc} selon le lieu exact`, `Chaque quartier ${de(name)} a son propre coucher de soleil`, 'Centre-ville ou votre position'][v(1)]}</h3>
  <p>${exactP}</p>
  <h3>${name} : le lieu</h3>
  <p>${L.geo}</p>
  <h3>${[`Les zmanim ${loc} au fil de l’année`, `Lever et coucher du soleil ${loc} tout au long de l’année`, `Le jour le plus long et le plus court ${loc}`][v(2)]}</h3>
  <p>${yearP}</p>
  <h3>${[`Fin du temps du Chema ${loc}`, `Le Chema ${loc} : Gra et Maguen Avraham`, `Jusqu’à quand lire le Chema ${loc}`][v(3)]}</h3>
  <p>${shmaP}</p>
  <h3>${name} : comparaison avec ${cmp.map(x => x.o[1]).join(' et ')}</h3>
  <p>Le ${date} : ${cmpTxt}. Les villes proches : ${nearHtml}.</p>
  <h3>${['Comment sont calculés les horaires', 'D’où viennent les horaires', 'La précision des horaires'][v(4)]}</h3>
  <p>${calcP} ${[`Aussi : <a href="${SHABAT}${c[0]}/fr/">Entrée et sortie de Chabbat ${loc}</a>, <a href="${HOME}fr/">Zmanim selon la position, même sur une base ou sur le terrain</a>, et <a href="/kodesh/luach-shana/en/">Calendrier hébraïque à imprimer (en anglais)</a>. Le tout gratuitement, sans inscription et sans publicité.`,
    `Pour Chabbat : <a href="${SHABAT}${c[0]}/fr/">à quelle heure entre Chabbat ${loc}</a>. Pour toute l’année : <a href="/kodesh/luach-shana/en/">calendrier hébraïque (en anglais)</a>. Et pour la base ou la randonnée : <a href="${HOME}fr/">zmanim selon le GPS</a>. Gratuit et sans inscription.`,
    `Voir aussi : <a href="${SHABAT}${c[0]}/fr/">horaires d’entrée et de sortie de Chabbat ${loc}</a>, <a href="/kodesh/luach-shana/en/">le calendrier à imprimer (en anglais)</a>, et <a href="${HOME}fr/">les zmanim partout dans le monde selon le téléphone</a>. Aucune publicité et aucune inscription.`][v(2)]}</p>
</section>
${faqHtml(qa)}
<!--/seo-txt-->
`;
  write(path.join(OUT, c[0], 'fr'), meta, body);
  n++;
});
console.log(n, 'pages écrites dans', path.relative(ROOT, OUT));
