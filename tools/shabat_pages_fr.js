// Pages "Horaire Chabbat <Ville>" en français : src/pages/kodesh/shabat/<ville>/fr/index.html (copie adaptée de tools/shabat_pages.js).
// La page principale /kodesh/shabat/fr/ et les pages écrites à la main (HAND) ne sont pas touchées.
// Lancement : node tools/shabat_pages_fr.js
'use strict';
process.env.TZ = 'Asia/Jerusalem';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const H = vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js'), 'utf8') + ';hebcal');
const S = require(path.join(ROOT, 'assets/kodesh-shabat-fr.js'));
const LOCAL = require('./shabat_local_fr.js');
const C = S.core(H), CITIES = S.CITIES, HOME = S.HOME;
const OUT = path.join(ROOT, 'src/pages/kodesh/shabat');
const HAND = ['netanya', 'ramat-gan', 'ramla', 'tel-aviv', 'yerushalaim'];  // pages relues à la main
const NOW = new Date(), WEEKS = 26;
const CANDLE_RULE = '40 minutes avant le coucher du soleil à Jérusalem, 30 minutes à Haïfa et Beit Shemesh, et 20 minutes ailleurs';

const de = n => /^([AEIOUÉ]|Hébron)/.test(n) ? 'd’' + n : 'de ' + n;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const url = slug => HOME + slug + '/fr/';
// "Chabbat de la paracha Mikets" / "Chabbat Hol HaMoed Pessa’h"
const sh = w => /^Chabbat parachat /.test(w.title) ? 'Chabbat de la paracha ' + w.name : w.title;
const par = w => /^Chabbat parachat /.test(w.title) ? 'paracha ' + w.name : w.title;
const tod = d => d.getHours() * 60 + d.getMinutes();
const minsOf = d => Math.round(d.getTime() / 60000);
const hdm = d => d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
const dist = (a, b) => { const r = Math.PI / 180, x = (b[4] - a[4]) * r * Math.cos((a[3] + b[3]) / 2 * r), y = (b[3] - a[3]) * r; return Math.sqrt(x * x + y * y) * 6371; };
const dur = m => { const h = Math.floor(m / 60), r = m % 60; return h + ' heures' + (r ? ' et ' + r + (r === 1 ? ' minute' : ' minutes') : ''); };
function diffText(m) {
  if (m === 0) return 'à la même minute';
  const a = Math.abs(m);
  return (a === 1 ? 'une minute' : a + ' minutes') + ' ' + (m < 0 ? 'plus tôt' : 'plus tard');
}
const faqLd = qa => '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) + '</script>';
const faqHtml = qa => '<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">\n  <h2 id="seo-faq-h">Questions et réponses</h2>\n' +
  qa.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n') + '\n</section>';
const options = slug => CITIES.map(c => `<option value="${c[0]}"${c[0] === slug ? ' selected' : ''}>${c[1]}</option>`).join('');
const chips = cur => '<nav class="sb-chips" aria-label="Horaires de Chabbat dans d\'autres villes">' + CITIES.map(c => `<a href="${url(c[0])}"${c[0] === cur ? ' aria-current="page"' : ''}>${c[1]}</a>`).join('') + '</nav>';

function tool(c) {
  const list = C.weeks(c[3], c[4], C.firstFriday(NOW, c[3], c[4]), c[5], WEEKS);
  return `<div class="tool" id="sb" data-city="${c[0]}">
  <form class="k-form" id="sb-form" novalidate>
    <div class="field"><label for="sb-place">Ville</label><select id="sb-place">${options(c[0])}</select></div>
    <div class="field"><span class="label">Votre emplacement exact ${c[2]}</span><div class="sb-loc"><button class="btn btn-line btn-sm" type="button" id="sb-gps">📍 Selon ma position exacte</button><button class="btn btn-line btn-sm" type="button" id="sb-center" hidden>Revenir au centre-ville</button><span class="sb-st" id="sb-st" role="status"></span></div></div>
    <div class="field"><label for="sb-candle">Allumage des bougies</label><select id="sb-candle"><option value="auto">Selon le lieu (20, 30 ou 40 min)</option><option value="18">18 minutes avant le coucher du soleil</option><option value="20">20 minutes</option><option value="30">30 minutes</option><option value="40">40 minutes</option></select></div>
  </form>
  <div class="res" id="sb-res">${C.heroHtml(list[0], c[1], null)}</div>
  <p class="sb-diff" id="sb-diff" hidden></p>
  <p class="vh" id="sb-live" role="status"></p>
  <div class="share-row">
    <a class="btn btn-gold btn-sm" href="#" id="sb-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Envoyer les horaires de Chabbat</a>
    <button class="btn btn-line btn-sm" type="button" id="sb-copy">Copier</button>
  </div>
  <p class="disclaimer">Entrée de Chabbat : heure d'allumage des bougies, ${CANDLE_RULE} (modifiable). Sortie de Chabbat : sortie des étoiles à 8,5° (comme dans la plupart des calendriers du pays), et à côté, selon Rabbénou Tam : 72 minutes après le coucher du soleil. Calcul au niveau de la mer, coucher de soleil à l'horizon plat. Pour les horaires halakhiques en un lieu précis, demandez à votre rav.</p>
  <p class="disclaimer">Les horaires ci-dessus sont ceux du centre ${de(c[1])}. Dans chaque quartier, le coucher du soleil diffère de quelques secondes, ce qui décale parfois la minute : « Selon ma position exacte » calcule pour l'endroit où vous êtes. La position reste sur le téléphone et n'est envoyée nulle part. <a class="gold" href="${HOME}fr/">Autre ville →</a></p>
</div>

<section class="k-sec" aria-labelledby="sb-weeks-h">
  <h2 id="sb-weeks-h">Horaires de Chabbat ${c[2]} pour les prochains Chabbat</h2>
  <div id="sb-weeks">${C.weeksHtml(list)}</div>
  <button class="btn btn-line btn-sm sb-more" type="button" id="sb-more">Autres Chabbat</button>
</section>
`;
}
function stats(c) {
  const list = C.weeks(c[3], c[4], C.firstFriday(NOW, c[3], c[4]), c[5], 52);
  const cs = list.map(w => C.t(w.candle)).sort(), hs = list.map(w => C.t(w.havdala)).sort();
  return { c0: cs[0], c1: cs[cs.length - 1], h0: hs[0], h1: hs[hs.length - 1] };
}
function write(dir, meta, body) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), '<!--meta ' + JSON.stringify(meta, null, 2) + ' -->\n' + body, 'utf8');
}
const HEAD = '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/kodesh-shabat.css">';
const FOOT = '<script src="/assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js" data-hebcal defer></script><script src="/assets/kodesh-shabat-fr.js" defer></script>';
const SHARE = '<div class="share-row"><a class="btn btn-line btn-sm" href="#" data-share-tool="wa" data-text="Quand Chabbat entre et sort, ville par ville. Mise à jour automatique chaque semaine, gratuit :" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Envoyer la page à un ami</a></div>';
const JER = CITIES[0], TLV = CITIES[1];
const CUSTOM = { 40: 'comme il est d’usage à Jérusalem', 30: 'selon l’usage local', 20: 'comme dans la plupart des calendriers du pays' };

let n = 0;
CITIES.forEach(function (c, ci) {
  if (HAND.includes(c[0])) return;
  const name = c[1], loc = c[2], s = stats(c), m = c[5];
  const fri = C.firstFriday(NOW, c[3], c[4]);
  const yr = C.weeks(c[3], c[4], fri, m, 52), w0 = yr[0];
  const early = yr.reduce((a, b) => tod(b.candle) < tod(a.candle) ? b : a), late = yr.reduce((a, b) => tod(b.candle) > tod(a.candle) ? b : a);
  const lens = yr.map(w => minsOf(w.havdala) - minsOf(w.candle));
  const shortW = yr[lens.indexOf(Math.min(...lens))], longW = yr[lens.indexOf(Math.max(...lens))];
  const jumps = [];
  for (let i = 1; i < yr.length; i++) { const d = tod(yr[i].candle) - tod(yr[i - 1].candle); if (Math.abs(d) >= 40) jumps.push([yr[i], d > 0 ? 'd’été' : 'd’hiver']); }
  const cmp = [JER, TLV].filter(o => o[0] !== c[0]).map(o => ({ o, h: minsOf(w0.havdala) - minsOf(C.week(o[3], o[4], fri, o[5]).havdala) }));
  const near = CITIES.filter(o => o[0] !== c[0]).map(o => [o, dist(c, o)]).sort((a, b) => a[1] - b[1]).slice(0, 3);
  const nearHtml = near.map(([o, k]) => { const ow = C.week(o[3], o[4], fri, o[5]); return `<a href="${url(o[0])}">${o[1]}</a> (env. ${Math.round(k)} km : entrée <bdi>${C.t(ow.candle)}</bdi>, sortie <bdi>${C.t(ow.havdala)}</bdi>)`; }).join(', ');
  const cT = C.t(w0.candle), hT = C.t(w0.havdala), rT = C.t(w0.rt), T = sh(w0), P = par(w0);
  const intro = [
    `Voici quand Chabbat entre et sort ${loc}, pour ce Chabbat et les suivants. Il s’agit du ${T} (${w0.hdate}) : allumage des bougies ${loc} vendredi à <bdi>${cT}</bdi>, et sortie de Chabbat samedi soir à <bdi>${hT}</bdi>.`,
    `${cap(P)} (${w0.hdate}) ${loc} : l’entrée de Chabbat, c’est-à-dire l’allumage des bougies, est vendredi à <bdi>${cT}</bdi>, et la sortie de Chabbat à <bdi>${hT}</bdi>. La page se met à jour toute seule chaque semaine, et le tableau ci-dessus donne les horaires des Chabbat suivants avec la paracha.`,
    `Vous cherchez à quelle heure sort Chabbat ${loc} ? Ce Chabbat, ${P} (${w0.hdate}), Chabbat entre à <bdi>${cT}</bdi> et sort à <bdi>${hT}</bdi>. Les horaires sont calculés automatiquement chaque semaine : la page affiche donc toujours le Chabbat qui vient.`
  ][ci % 3];
  const L = LOCAL[c[0]];
  if (!L) throw new Error('Faits locaux manquants pour ' + c[0]);
  const code = (ci * 37) % 243, v = k => Math.floor(code / Math.pow(3, k)) % 3;
  const cmpTxt = `la sortie de Chabbat ${loc} a lieu ` + cmp.map(x => `${diffText(x.h)} qu’${x.o[2]}`).join(', et ');
  const qa = [
    [[`À quelle heure entre Chabbat ${loc} cette semaine ?`, `Ce Chabbat, ${P}, l’allumage des bougies ${loc} est à ${cT}, ${m} minutes avant le coucher du soleil. La page se met à jour toute seule chaque semaine.`],
     [`À quelle heure allumer les bougies de Chabbat ${loc} cette semaine ?`, `Le vendredi du ${T}, on allume ${loc} à ${cT}. C’est ${m} minutes avant le coucher du soleil, et la page passe toute seule au Chabbat suivant.`],
     [`Quand commence Chabbat ${loc} ?`, `Ce Chabbat, ${P}, commence ${loc} à ${cT} (allumage des bougies, ${m} minutes avant le coucher du soleil). Les horaires des Chabbat suivants figurent dans le tableau.`]][v(3)],
    L.q,
    [[`Quand sort Chabbat ${loc} ?`, `Ce Chabbat, la sortie de Chabbat ${loc} est à ${hT}. Le calcul suit la sortie des étoiles, quand le soleil est 8,5 degrés sous l’horizon.`],
     [`À quelle heure est la sortie de Chabbat ${loc} cette semaine ?`, `Pour le ${T}, Chabbat sort ${loc} à ${hT}, à la sortie des étoiles. Ceux qui suivent Rabbénou Tam attendent jusqu’à ${rT}.`],
     [`Quand sort Chabbat ${loc} cette semaine ?`, `Sortie de Chabbat ${loc} ce Chabbat : ${hT}. C’est le moment où le soleil descend à 8,5 degrés sous l’horizon, comme dans la plupart des calendriers.`]][v(4)],
    [[`Quand sort Chabbat ${loc} selon Rabbénou Tam ?`, `Ce Chabbat, selon Rabbénou Tam, Chabbat sort ${loc} à ${rT}, 72 minutes après le coucher du soleil, comme dans les calendriers courants.`],
     [`Quel est l’horaire de Rabbénou Tam ${loc} ?`, `Selon Rabbénou Tam, Chabbat sort 72 minutes après le coucher du soleil. ${cap(loc)}, ce Chabbat, c’est à ${rT} ; l’heure figure en haut de la page et dans la colonne « R. T. » du tableau.`],
     [`Jusqu’à quelle heure attend-on ${loc} selon Rabbénou Tam ?`, `Jusqu’à ${rT} ce Chabbat : 72 minutes après le coucher du soleil ${loc}. Cette heure figure chaque semaine à côté de la sortie de Chabbat habituelle.`]][v(3)],
    [[`Combien de minutes avant le coucher du soleil allume-t-on les bougies ${loc} ?`, `Sur cette page, l’allumage ${loc} est calculé ${m} minutes avant le coucher du soleil, ${CUSTOM[m]}. Vous pouvez aussi choisir 18, 20, 30 ou 40 minutes. En cas de doute sur votre coutume, demandez à votre rav.`],
     [`J’ai l’habitude d’allumer 18 minutes avant le coucher du soleil. Est-ce possible ?`, `Oui. Choisissez 18 minutes dans la liste « Allumage des bougies », et tous les horaires ${loc} s’actualisent. Le réglage par défaut est ici de ${m} minutes, ${CUSTOM[m]}.`],
     [`Pourquoi allume-t-on ${loc} ${m} minutes avant le coucher du soleil ?`, `Parce que c’est ${m === 20 ? 'l’usage de la plupart des calendriers du pays' : m === 40 ? 'l’usage à Jérusalem' : 'l’usage local'}. Certains font autrement : vous pouvez choisir sur la page 18, 20, 30 ou 40 minutes. En cas de doute, demandez à votre rav.`]][v(4)],
    [[`Quel Chabbat commence le plus tôt ${loc} ?`, `Dans l’année à venir, l’allumage le plus tôt ${loc} a lieu le ${sh(early)}, le ${hdm(early.fri)}, à ${C.t(early.candle)}. Le plus tardif : le ${sh(late)}, le ${hdm(late.fri)}, à ${C.t(late.candle)}.`],
     [`Quel est le Chabbat le plus long ${loc} ?`, `Dans l’année à venir, le Chabbat le plus long ${loc} est le ${sh(longW)}, et le plus court le ${sh(shortW)}. En hiver on allume tôt, et l’allumage le plus tôt tombe le ${hdm(early.fri)}, à ${C.t(early.candle)}.`],
     [`Quel Chabbat allume-t-on le plus tard ${loc} ?`, `Le ${sh(late)}, le ${hdm(late.fri)}, à ${C.t(late.candle)}. L’allumage le plus tôt de l’année a lieu le ${sh(early)}, à ${C.t(early.candle)}.`]][v(3)],
    [[`Y a-t-il une différence entre ${name} et les autres villes ?`, `Ce Chabbat, ${cmpTxt}. La différence vient de la situation géographique : plus une ville est à l’est, plus le soleil s’y couche tôt.`],
     [`Les horaires de Chabbat ${loc} sont-ils les mêmes qu’à Jérusalem ?`, `Ce Chabbat, ${cmpTxt}. Chaque ville a son propre horaire selon sa situation.`],
     [`Pourquoi les horaires ${de(name)} diffèrent-ils de ceux d’une autre ville ?`, `À cause de la longitude et de la latitude de la ville, et de la coutume d’allumage. Ce Chabbat : ${cmpTxt}.`]][v(4)],
    [[`Peut-on obtenir les horaires de Chabbat pour ma maison ${loc} ?`, `Oui. Cliquez sur « Selon ma position exacte », et les horaires sont calculés pour l’endroit où vous êtes, avec l’écart en secondes par rapport au centre ${de(name)}. Dans la ville l’écart est petit, mais il décale parfois d’une minute l’allumage ou la sortie. La position est enregistrée uniquement sur le téléphone.`],
     [`Les horaires de Chabbat varient-ils d’un quartier à l’autre ${loc} ?`, `Un peu. Le coucher du soleil se décale de quelques secondes par kilomètre vers l’est ou l’ouest, ce qui peut changer la minute de l’allumage ou de la sortie. Le bouton « Selon ma position exacte » calcule pour chez vous et montre l’écart avec le centre ${de(name)}.`],
     [`Comment savoir exactement quand Chabbat entre chez moi ${loc} ?`, `Cliquez sur « Selon ma position exacte ». Le téléphone donne la position, la page calcule en conséquence, et sous les horaires elle indique si chez vous la minute diffère de celle du centre-ville. La position n’est envoyée nulle part.`]][v(2)],
    [['Peut-on envoyer les horaires par WhatsApp ?', 'Oui. Le bouton « Envoyer les horaires de Chabbat » ouvre un message prêt avec la paracha, l’entrée et la sortie de Chabbat.'],
     [`Comment envoyer les horaires de Chabbat ${de(name)} à un groupe ?`, 'Cliquez sur « Envoyer les horaires de Chabbat » : un message WhatsApp s’ouvre, prêt, avec la paracha, l’heure d’allumage et l’heure de sortie. Vous pouvez aussi « Copier » et coller où vous voulez.'],
     ['Faut-il télécharger une application ?', `Non. C’est une page web ordinaire. Enregistrez le lien ou ajoutez-le à l’écran d’accueil, et à chaque visite vous avez les horaires du prochain Chabbat ${loc}.`]][v(0)]
  ];
  // pas deux fois la même question (la question locale peut recouper une question générale)
  qa.forEach(function (x, i) {
    if (i !== 1 && x[0] === L.q[0]) qa[i] = [`J’ai l’habitude d’allumer 18 minutes avant le coucher du soleil. Est-ce possible ?`, `Oui. Choisissez 18 minutes dans la liste « Allumage des bougies », et tous les horaires ${loc} s’actualisent. Le réglage par défaut est ici de ${m} minutes, ${CUSTOM[m]}.`];
  });
  let title = `Horaire Chabbat ${name} : entrée et sortie cette semaine`;
  if (title.length > 65) title = `Horaire Chabbat ${name} : entrée et sortie`;
  let description = `Horaire Chabbat ${name} : allumage des bougies (${m} min avant le coucher du soleil), sortie de Chabbat, paracha et semaines à venir. Gratuit.`;
  if (description.length > 160) description = `Horaire Chabbat ${name} : allumage des bougies (${m} min avant le coucher), sortie, paracha et semaines à venir. Gratuit.`;
  const meta = {
    site: 'kodesh', lang: 'fr', crumb_root: 'Outils juifs', tool: 'shabat_ir_fr',
    title, description,
    head: HEAD + faqLd(qa), foot: FOOT,
    og_title: `Horaire Chabbat ${name} : entrée et sortie de Chabbat`,
    priority: '0.7',
    crumbs: [['Horaire chabbat', HOME + 'fr/'], [name, null]],
    og_image: 'og/kodesh-shabat.jpg?v=4'
  };
  const body = `<header class="k-hero">
  <h1>Horaire Chabbat ${name} : entrée et sortie de Chabbat</h1>
  <p class="sub">Quand Chabbat entre et sort cette semaine ${loc}. Mise à jour automatique chaque semaine.</p>
</header>
${tool(c)}
<section class="k-sec" aria-labelledby="sb-other-h">
  <h2 id="sb-other-h">Horaires de Chabbat dans d'autres villes</h2>
  ${chips(c[0])}
  ${SHARE}
</section>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Quand Chabbat entre et sort ${loc}</h2>
  <p>${intro}</p>
  <h3>${name} : le lieu et Chabbat</h3>
  <p>${L.geo}</p>
  <p>${L.fact}</p>
  <h3>${[`Entrée de Chabbat ${loc} : allumage ${m} minutes avant le coucher du soleil`, `Quand allumer les bougies de Chabbat ${loc}`, `L’heure d’allumage ${loc} au fil de l’année`][v(0)]}</h3>
  <p>${[
    `L’heure d’allumage ${loc} est calculée ici ${m} minutes avant le coucher du soleil, ${CUSTOM[m]}. Sur cette page : ${CANDLE_RULE}. Si votre coutume est différente, choisissez 18, 20, 30 ou 40 minutes, et l’heure s’actualise aussitôt.`,
    `La page calcule l’allumage ${loc} ${m} minutes avant le coucher du soleil, ${CUSTOM[m]}. Certaines familles font autrement : vous pouvez choisir un autre nombre de minutes dans la liste ci-dessus, et tout le tableau est recalculé.`,
    `Selon ce calendrier, les bougies de Chabbat s’allument ${loc} ${m} minutes avant le coucher du soleil, ${CUSTOM[m]}. Si vous suivez l’usage des 18 minutes ou un autre usage, changez le choix ci-dessus et les horaires se décalent en conséquence.`
  ][v(0)]} ${[
    `Dans l’année à venir, l’entrée de Chabbat ${loc} varie entre <bdi>${s.c0}</bdi> et <bdi>${s.c1}</bdi> : l’allumage le plus tôt a lieu le ${sh(early)} (${hdm(early.fri)}), et le plus tardif le ${sh(late)} (${hdm(late.fri)}).`,
    `L’amplitude cette année : de <bdi>${s.c0}</bdi> les Chabbat d’hiver à <bdi>${s.c1}</bdi> en été. Le plus tôt tombe le ${sh(early)} (${hdm(early.fri)}), et le plus tard le ${sh(late)} (${hdm(late.fri)}).`,
    `Le ${sh(early)} (${hdm(early.fri)}) aura l’allumage le plus tôt de l’année, à <bdi>${s.c0}</bdi>, et le ${sh(late)} (${hdm(late.fri)}) le plus tardif, à <bdi>${s.c1}</bdi>.`
  ][v(1)]}</p>
  <h3>${[`Sortie de Chabbat ${loc} à la sortie des étoiles`, `Quand sort Chabbat ${loc}`, `Samedi soir ${loc} : sortie des étoiles et Rabbénou Tam`][v(1)]}</h3>
  <p>${[
    `La sortie de Chabbat est calculée selon la sortie des étoiles, quand le soleil est 8,5 degrés sous l’horizon, comme dans la plupart des calendriers du pays. Selon Rabbénou Tam, Chabbat sort 72 minutes après le coucher du soleil, soit ce Chabbat ${loc} à <bdi>${rT}</bdi>.`,
    `Chabbat sort quand apparaissent trois étoiles moyennes, ce qui correspond dans le calcul au moment où le soleil descend à 8,5 degrés sous l’horizon. C’est l’heure affichée en haut de la page. Ceux qui suivent l’avis plus strict de Rabbénou Tam attendent 72 minutes après le coucher du soleil, soit ce Chabbat ${loc} <bdi>${rT}</bdi>.`,
    `En haut de la page figurent deux horaires pour la sortie de Chabbat. Le premier est la sortie des étoiles (soleil 8,5 degrés sous l’horizon), comme dans les calendriers courants. Le second suit l’avis de Rabbénou Tam, 72 minutes après le coucher du soleil, et ce Chabbat ${loc} il tombe à <bdi>${rT}</bdi>.`
  ][v(1)]} ${[
    `Dans l’année à venir, la sortie de Chabbat ${loc} varie entre <bdi>${s.h0}</bdi> et <bdi>${s.h1}</bdi>.`,
    `Cette année, la sortie de Chabbat ${loc} va de <bdi>${s.h0}</bdi> en hiver jusqu’à <bdi>${s.h1}</bdi> en été.`,
    `La sortie de Chabbat la plus précoce ${loc} cette année est à <bdi>${s.h0}</bdi>, et la plus tardive à <bdi>${s.h1}</bdi>.`
  ][v(2)]} Le Chabbat le plus court ${loc} cette année est le ${sh(shortW)} (${dur(Math.min(...lens))} de l’allumage à la sortie), et le plus long le ${sh(longW)} (${dur(Math.max(...lens))}).${jumps.map(j => ` Le ${sh(j[0])} (${hdm(j[0].fri)}), les horaires se décalent d’un coup d’environ une heure, à cause du passage à l’heure ${j[1]}.`).join('')}</p>
  <h3>${[`${name} comparée à d’autres villes`, `La différence entre ${name} et les villes voisines`, `Chabbat ${loc} par rapport à ${cmp.map(x => x.o[1]).join(' et ')}`][v(2)]}</h3>
  <p>Ce Chabbat, ${cmpTxt}. ${[
    'La raison est géographique : plus une ville est à l’est, plus le soleil s’y couche tôt, et la distance vers le nord ou le sud joue aussi un peu.',
    'Chaque degré de longitude décale le coucher du soleil d’environ quatre minutes : une ville située plus à l’est reçoit donc Chabbat plus tôt.',
    'La différence vient de la longitude de la ville, mais aussi de sa latitude : en hiver, la nuit tombe un peu plus tard dans les villes du sud, et en été c’est l’inverse.'
  ][v(2)]} Les villes proches ${de(name)} : ${nearHtml}.</p>
  <h3>${['Comment sont calculés les horaires', 'D’où viennent les horaires', 'La précision des horaires'][v(0)]}</h3>
  <p>${[
    'Le coucher du soleil est calculé au niveau de la mer (horizon plat) : des écarts d’une à deux minutes avec d’autres calendriers sont donc possibles. L’heure d’allumage est arrondie à la minute inférieure, et la sortie de Chabbat à la minute supérieure.',
    'Les horaires sont calculés sur le téléphone, à partir de la position de la ville et de la date du Chabbat, avec un coucher du soleil au niveau de la mer. L’allumage est arrondi à la minute la plus tôt et la sortie à la plus tardive, afin de toujours pencher du côté de la rigueur.',
    'Le calcul est astronomique, d’après la latitude et la longitude de la ville et un coucher du soleil au niveau de la mer. D’un calendrier à l’autre il y a parfois une ou deux minutes d’écart : mieux vaut donc ne pas laisser l’allumage à la dernière minute.'
  ][v(0)]} Tous les zmanim ${loc}, du lever du soleil à la sortie des étoiles : <a href="/kodesh/zmanim/${c[0]}/fr/">Zmanim ${loc}</a>. Pour les horaires halakhiques, demandez à votre rav. Autres villes, ou selon votre position : <a href="${HOME}fr/">Entrée et sortie de Chabbat par ville</a>. Et pour ceux qui reçoivent : <a href="/bait/shabat/">Menu de Chabbat et organisation des invités (en hébreu)</a>.</p>
</section>
${faqHtml(qa)}
<!--/seo-txt-->
`;
  write(path.join(OUT, c[0], 'fr'), meta, body);
  n++;
});
console.log(n, 'pages écrites dans', path.relative(ROOT, OUT));
