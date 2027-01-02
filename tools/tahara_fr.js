// דף טהרת המשפחה בצרפתית: src/pages/kodesh/tahara/fr/index.html
// ביטויים: ~/.claude/skills/kelim-translate/state/research/gal3-fr/ (tahara-fr-spec.json: "calendrier mikvé").
// הרצה: node tools/tahara_fr.js  ואז  python build.py
// המקור: tools/tahara_en.js – תרגום מדויק, בלי פסיקה חדשה; כל שורות ההסתייגות ו"לשאול רב" נשמרות.
// החישוב: assets/tahara-core.js + assets/tahara-en.js (לפי <html lang="fr">, לוח חוץ לארץ ליום טוב).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'src/pages/kodesh/tahara/fr');

// טיפוגרפיה צרפתית: רווח קשיח לפני : ; ? ! » ואחרי «
const ty = s => s.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');
const tyHtml = s => s.replace(/>([^<]+)</g, (m, t) => '>' + ty(t) + '<');

const qa = [
  ['Qu’est-ce qu’un calendrier mikvé ?', 'Un calendrier mikvé est un calculateur qui détermine les dates clés des lois de la pureté familiale (taharat hamichpaha) : les jours où il faut être vigilante face à de nouvelles règles (le veset, ou onah), le jour le plus tôt pour le hefsek tahara, les sept jours propres et la nuit de l’immersion au mikvé. Cette page le fait gratuitement dans votre navigateur, pour cinq coutumes.'],
  ['Quand aller au mikvé ?', 'L’immersion a lieu la nuit, après la tombée de la nuit, à la suite du hefsek tahara et des sept jours propres. Si le premier jour des saignements est le jour 1, le hefsek tahara se fait au plus tôt le jour 4 ou 5 selon la coutume, les jours propres sont les sept jours qui suivent, et la nuit du mikvé est le soir qui suit le septième jour propre. Le calculateur ci-dessus indique le soir exact pour vos dates.'],
  ['Combien de jours attendre avant le hefsek tahara ?', 'Cela dépend de la coutume. Dans les sources utilisées ici, le hefsek tahara se fait au plus tôt le jour 4 pour les communautés séfarades qui suivent le Rav Ovadia Yossef, et le jour 5 pour les Marocains (selon le Rav Chaoul Azriel), les Ashkénazes, les Habad et selon le Ben Ich ‘Haï / Rav Mordekhaï Eliahou. Le premier jour des saignements compte comme jour 1. Quand une coutume n’a pas été vérifiée dans les sources écrites, la page affiche le chiffre le plus strict et indique de demander à un rav.'],
  ['Qu’est-ce que le veset (ou onah) ?', 'Un veset est un moment où une femme peut s’attendre à ses règles, et une onah est chaque demi-journée (le jour ou la nuit) pendant laquelle on les guette. Les principaux sont le 30e jour à partir des dernières règles (onah beinonit), la même date hébraïque le mois suivant (veset ha’hodech) et le même intervalle qu’entre les deux dernières règles (veset haflaga). Ce sont les jours où l’on évite les rapports, sauf instructions claires d’un rav.'],
  ['Que faire si le soir du mikvé tombe Chabbat ou Yom Kippour ?', 'Le calculateur signale ces cas. Si le septième jour propre se termine à Yom Kippour ou à Ticha Béav, l’immersion est repoussée à la nuit suivante. Si la nuit du mikvé tombe un vendredi soir, un soir de Yom Tov ou le samedi soir, la page affiche une remarque, et pour savoir précisément quoi faire, adressez-vous à votre rav ou à votre madrikhat kala (enseignante des futures mariées).'],
  ['Ce calculateur remplace-t-il la question au rav ?', 'Non. C’est une aide au calcul et à la mémoire, pas une décision de halakha. Partout où les sources ne donnent pas de réponse claire, ou si la situation est inhabituelle (un veset fixe, grossesse, allaitement, traitement hormonal, une tache douteuse), la page indique de demander à un rav ou à une madrikhat kala qualifiée.'],
  ['Mes données sont-elles enregistrées ou envoyées quelque part ?', 'Non. Les dates que vous saisissez servent uniquement, dans votre navigateur, à afficher le résultat. Rien n’est enregistré sur un serveur, il n’y a ni compte ni inscription, et la page n’a pas de publicité. Le site compte seulement combien de personnes ont ouvert la page ; il ne voit jamais une date.'],
  ['À quoi sert la date hébraïque ?', 'Les lois de la pureté familiale suivent le calendrier hébraïque. Un veset ha’hodech, par exemple, est le même jour du mois hébraïque, et non le même nombre de jours. Le calculateur affiche la date hébraïque à côté de chaque résultat et considère qu’un jour commence à la tombée de la nuit : les périodes de nuit et de jour restent ainsi distinctes.'],
  ['Qu’est-ce que le mikvé ?', 'Le mikvé (mikveh) est un bassin d’eau, en partie de pluie ou de source naturelle, construit selon les règles de la loi juive. Il est utilisé par les femmes mariées après les jours de nidda, par les personnes qui se convertissent au judaïsme, par certains hommes avant Chabbat et les fêtes, et aussi pour immerger la vaisselle neuve.'],
  ['Comment se passe le mikvé et comment s’y tremper ?', 'Avant l’immersion, la femme se lave, se lave les cheveux, nettoie ses ongles et retire tout ce qui pourrait faire écran entre elle et l’eau, comme les bijoux, le vernis et les pansements. Chaque mikvé a sa salle de préparation et ses consignes. La préparation et la manière de s’immerger s’apprennent auprès d’une enseignante : demandez à votre rav ou à votre madrikhat kala avant votre première visite.']
];
const faqLd = '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: ty(q), acceptedAnswer: { '@type': 'Answer', text: ty(a) } })) }) + '</script>';
const faqHtml = '<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">\n  <h2 id="seo-faq-h">Questions sur le calendrier mikvé</h2>\n' +
  qa.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n') + '\n</section>';

const src = [
  ['Onah beinonit : le 30e jour à partir des règles', 'Choul’han Aroukh Yoré Déa 189:1 ; ‘Hokhmat Adam 112:5'],
  ['Veset ha’hodech : même date hébraïque le mois suivant', 'Choul’han Aroukh Yoré Déa 189:2, 6'],
  ['Veset haflaga : le même intervalle à nouveau', 'Choul’han Aroukh Yoré Déa 189:2 ; ‘Hokhmat Adam 112:7'],
  ['Or zaroua : l’onah qui précède le veset', 'Chakh Yoré Déa 184, note 7'],
  ['Jours d’attente avant le hefsek (Ashkénazes : 5)', 'Rema Yoré Déa 196:11'],
  ['Hefsek tahara et sept jours propres', 'Choul’han Aroukh Yoré Déa 196:1, 3, 4'],
  ['Immersion la nuit, et non le septième jour', 'Choul’han Aroukh Yoré Déa 197:3'],
  ['Yom Kippour et Ticha Béav : l’immersion est retardée', 'Choul’han Aroukh Ora’h ‘Haïm 613:12 ; 554:8']
];
const srcTbl = '<table class="tm-src"><thead><tr><th scope="col">Règle</th><th scope="col">Source</th></tr></thead><tbody>' +
  src.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('') + '</tbody></table>';

// ה-head וה-foot נלקחים מדף האנגלית, בלי מתג השפה
const en = JSON.parse(fs.readFileSync(path.join(DIR, '../en/index.html'), 'utf8').match(/^\s*<!--meta\s*(\{[\s\S]*?\})\s*-->/)[1]);
delete en.alt;
const meta = Object.assign(en, {
  lang: 'fr', crumb_root: 'Outils juifs', tool: 'tahara_fr',
  title: ty('Calendrier mikvé gratuit : soir du mikvé et jours de veset'),
  description: ty('Calendrier mikvé gratuit : hefsek tahara, sept jours propres, soir du mikvé et jours de veset (taharat hamichpaha). Sans inscription ni publicité.'),
  og_title: 'Calendrier mikvé et calcul nidda – gratuit, en français',
  crumbs: [['Calendrier mikvé', null]],
  head: en.head.replace('<link rel="stylesheet" href="/assets/lang-switch.css">', '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => faqLd)
});

const body = `<header class="k-hero no-print">
  <h1>Calendrier mikvé : calcul nidda et taharat hamichpaha</h1>
  <p class="sub">Calculez votre soir du mikvé, le hefsek tahara, les sept jours propres et les jours de vigilance pour les prochaines règles (veset), selon votre coutume. Gratuit, sans inscription, rien n’est enregistré.</p>
</header>
<div class="tool" id="tm">
  <section class="tm-card" aria-labelledby="tm-h">
    <h2 id="tm-h">Quand tombe mon soir du mikvé ?</h2>
    <p class="tm-lead">Saisissez le premier jour des saignements. Le résultat affiche le hefsek tahara au plus tôt, les sept jours propres et la nuit du mikvé.</p>
    <div class="tm-form">
      <label for="tm-start">Premier jour des saignements<input type="date" id="tm-start"></label>
      <label for="tm-method">Votre coutume<select id="tm-method"></select></label>
      <label for="tm-hefsek">Hefsek tahara, s’il a été fait après la date au plus tôt <span class="opt">(facultatif)</span><input type="date" id="tm-hefsek"></label>
    </div>
    <div id="tm-out" aria-live="polite"><p class="tm-hint">Choisissez le jour où les règles ont commencé, et le résultat s’affiche ici.</p></div>
    <p class="no-print"><button class="btn btn-line btn-sm" type="button" id="tm-reset">Effacer</button> <button class="btn btn-line btn-sm" type="button" onclick="window.print()">Imprimer</button></p>
  </section>
  <section class="tm-card" aria-labelledby="tv-h">
    <h2 id="tv-h">Calcul des vestot : quels jours être vigilante ?</h2>
    <p class="tm-lead">Saisissez le début des dernières règles et, si possible, celui des précédentes. Le résultat affiche le 30e jour, la même date hébraïque le mois suivant et le même intervalle à nouveau.</p>
    <div class="tm-form">
      <label for="tv-last">Début des dernières règles<input type="date" id="tv-last"></label>
      <label for="tv-last-onah">Elles ont commencé<select id="tv-last-onah"><option value="day">De jour</option><option value="night">De nuit</option></select></label>
      <label for="tv-prev">Début des règles précédentes <span class="opt">(facultatif)</span><input type="date" id="tv-prev"></label>
      <label for="tv-prev-onah">Celles-là ont commencé<select id="tv-prev-onah"><option value="day">De jour</option><option value="night">De nuit</option></select></label>
      <label for="tv-method">Votre coutume<select id="tv-method"></select></label>
    </div>
    <div id="tv-out" aria-live="polite"><p class="tm-hint">Saisissez le début des dernières règles, et les jours de vigilance s’affichent ici.</p></div>
    <p class="no-print"><button class="btn btn-line btn-sm" type="button" id="tv-reset">Effacer</button></p>
  </section>
  <noscript><p class="tm-note">Les calculateurs nécessitent JavaScript. Les explications ci-dessous fonctionnent sans.</p></noscript>
  <p class="disclaimer">Une aide au calcul, pas une décision de halakha. Au moindre doute, demandez à un rav ou à une madrikhat kala (enseignante des futures mariées). Les dates saisies restent dans votre navigateur.</p>
</div>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Calendrier mikvé : les lois de nidda, étape par étape</h2>
  <p>La taharat hamichpaha, la « pureté familiale », est la tradition juive des lois conjugales qui suivent le cycle mensuel de la femme. Le couple se sépare dès le début des règles et jusqu’à ce qu’elle s’immerge au mikvé, un bassin rituel d’eau naturelle, la nuit qui suit sept jours propres. Beaucoup de femmes tiennent un calendrier mikvé pour savoir à l’avance quelles dates comptent : quand les prochaines règles peuvent arriver, quand le hefsek tahara peut être fait et quelle nuit aller au mikvé. Cette page est un calendrier mikvé et un calculateur de nidda gratuit en français. Elle repose sur le même module de calcul que les outils en hébreu de ce site et suit les sources écrites indiquées dans le tableau ci-dessous.</p>
  <h3>Nidda, hefsek tahara et sept jours propres : le cycle</h3>
  <p>Les étapes se suivent. D’abord viennent les règles elles-mêmes, pendant lesquelles la femme est <em>nidda</em> (niddah). Ensuite, une fois les saignements arrêtés et après au moins quatre ou cinq jours, selon la coutume, vient le <strong>hefsek tahara</strong>, un examen interne fait peu avant le coucher du soleil, qui montre que les saignements ont cessé. Puis viennent les <strong>sept jours propres</strong>, chacun contrôlé comme l’enseigne un rav ou une madrikhat kala. À la fin du septième jour, après la tombée de la nuit, vient l’<strong>immersion au mikvé</strong> : c’est pourquoi on l’appelle la nuit du mikvé. Le couple peut alors être de nouveau réuni, jusqu’aux règles suivantes.</p>
  <h3>Comment se calcule le soir du mikvé</h3>
  <p>Si le premier jour des saignements est compté comme jour 1, le hefsek tahara se fait au plus tôt le jour 4 dans les communautés séfarades qui suivent le Rav Ovadia Yossef, et le jour 5 chez les Marocains, les Ashkénazes, les Habad et selon la coutume du Ben Ich ‘Haï. Les sept jours propres commencent le lendemain. L’immersion a lieu la nuit qui suit le septième jour propre, et non pendant la journée du septième. Ainsi, un hefsek tahara fait un lundi donne des jours propres du mardi au lundi suivant, et une nuit du mikvé le lundi soir, après la tombée de la nuit. Le premier calculateur ci-dessus fait exactement cela, affiche la date hébraïque à côté de chaque résultat et repousse l’immersion quand le septième jour se termine à Yom Kippour ou à Ticha Béav.</p>
  <h3>Vestot et onah : quand attendre les prochaines règles ?</h3>
  <p>Une femme qui n’a pas de cycle fixe observe trois principaux moments de vigilance, chacun étant une <em>onah</em>, une demi-journée (jour ou nuit). D’abord, l’<strong>onah beinonit</strong>, le 30e jour compté à partir du jour où elle a vu, le premier jour étant le jour 1. Ensuite, le <strong>veset ha’hodech</strong>, le même jour du mois hébraïque le mois suivant. Enfin, le <strong>veset haflaga</strong>, le même nombre de jours qu’entre les deux dernières règles. Le second calculateur affiche ces trois vestot, avec la date hébraïque et l’onah (jour ou nuit) à laquelle chacun s’applique.</p>
  <h3>Quelle coutume choisir</h3>
  <p>Les coutumes diffèrent, le calculateur ne choisit donc pas à votre place. Les options sont : séfarade selon le Rav Ovadia Yossef, la coutume marocaine, le Ben Ich ‘Haï et le Rav Mordekhaï Eliahou, ashkénaze (Choul’han Aroukh avec le Rema et le Chakh) et Habad (Choul’han Aroukh HaRav). La pratique ashkénaze observe le 31e jour en plus du 30e. Habad observe les vingt-quatre heures entières du 30e jour. Si votre rav vous a dit autre chose, suivez votre rav. Pour un point qui n’a pas été vérifié dans les sources écrites pour une coutume, la page affiche le chiffre le plus strict et indique de demander.</p>
  <h3>Qu’est-ce que le mikvé, le bain rituel juif ?</h3>
  <p>Un mikvé (ou mikveh) est un bassin d’eau, en partie de pluie ou de source naturelle, construit selon les prescriptions de la loi juive. Il sert à plusieurs usages : aux femmes mariées après les jours de nidda, à ceux qui se convertissent au judaïsme et à certains hommes avant Chabbat et les fêtes. On y immerge aussi la vaisselle neuve.</p>
  <h3>Mikvé femme à Paris, en France ou en Israël : où aller</h3>
  <p>Presque chaque communauté juive a un mikvé, supervisé par un rav, et un rav local ou le bureau de la communauté peut vous dire où il se trouve et quand il est ouvert. Beaucoup de préposées au mikvé (balaniyot) sont des femmes chaleureuses et discrètes qui aident à ce que la visite se passe bien. Demandez à votre rav ou à votre madrikhat kala avant votre première visite.</p>
  <h3>Se préparer au mikvé</h3>
  <p>Avant l’immersion, la femme se lave, se lave les cheveux, nettoie ses ongles et retire tout ce qui pourrait faire écran entre elle et l’eau, comme les bijoux, le vernis et les pansements. Chaque mikvé a sa propre salle de préparation et ses propres consignes, et une madrikhat kala peut en revoir les détails avec vous. Le calculateur donne uniquement des dates ; la préparation et la manière de s’immerger s’apprennent auprès d’une enseignante.</p>
  <h3>Les sources du calculateur</h3>
  <p>Chaque règle utilisée ici a été vérifiée sur le texte de sa source. Une règle sans source écrite claire n’a pas été ajoutée au calcul ; la page indique alors « demandez à un rav ». Les principales sont :</p>
  ${srcTbl}
  <h3>Vie privée : ce qui est enregistré, et où</h3>
  <p>Les dates que vous tapez servent uniquement, dans votre navigateur, à afficher le résultat. Elles ne sont ni enregistrées ni envoyées à un serveur, et le site compte seulement combien de personnes ont ouvert la page. Il n’y a ni compte, ni inscription, ni publicité. Vous pouvez imprimer le résultat et effacer le formulaire d’un seul geste.</p>
  <h3>D’autres outils gratuits</h3>
  <p>Ces lois suivent le calendrier hébraïque : pour vérifier une date, vous pouvez utiliser le <a href="/kodesh/luach-ivri/fr/">calendrier hébraïque</a> ou le <a href="/kodesh/taarich-ivri/en/">convertisseur de date hébraïque</a> (en anglais). Pour l’heure exacte de la tombée de la nuit dans votre ville, voyez les <a href="/kodesh/zmanim/fr/">zmanim du jour</a>, et pour le vendredi soir les <a href="/kodesh/shabat/fr/">horaires de Chabbat et l’allumage des bougies</a>. Si vous préparez une conversion, voyez <a href="/kodesh/giur/en/">se préparer à la conversion en Israël</a> (en anglais). L’ensemble des outils en hébreu, dont un calendrier de pureté personnel enregistré uniquement sur votre appareil, se trouve sur la page des <a href="/kodesh/tahara/" hreflang="he">outils de pureté familiale</a> (en hébreu).</p>
  <h3>Pourquoi c’est gratuit</h3>
  <p>Cette page fait partie des « Outils de Gilad Rachamim » : des outils simples, gratuits, sans inscription ni publicité, réalisés comme une œuvre de bienfaisance. Elle ne promet pas de décision de halakha ; elle vous épargne les calculs pour que vous puissiez apporter des dates claires à votre rav.</p>
</section>
${faqHtml}
<!--/seo-txt-->
`;
const html = '<!--meta ' + JSON.stringify(meta, null, 2) + ' -->\n' + tyHtml(body);
fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(path.join(DIR, 'index.html'), html.replace(/\r?\n/g, '\r\n'), 'utf8');
console.log('tahara fr: ok', body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length, 'words; title', meta.title.length, 'desc', meta.description.length, 'faq', qa.length);
