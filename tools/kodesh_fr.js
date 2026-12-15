// דפי שבת, זמנים ואזכרה בצרפתית: src/pages/kodesh/{shabat,zmanim,yahrzeit}/fr/index.html
// הרצה: node tools/kodesh_fr.js  ואז  python build.py
// המבנה (ids, classes, meta, head) נלקח מדף האנגלית המקביל; הטבלאות הקבועות מחושבות באותו קוד שרץ בדפדפן.
// מילות החיפוש: ~/.claude/skills/kelim-translate/state/research/gal2-fr/keywords.md
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const H = vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js'), 'utf8') + ';hebcal');
const S = require(path.join(ROOT, 'assets/shabbat-en.js'));
const Z = require(path.join(ROOT, 'assets/zmanim-en.js'));
const SC = S.core(H, 'fr'), ZC = Z.core(H, 'fr');
const city = S.CITIES_FR[0];
const P = { name: city[1] + ', ' + city[2], lat: city[3], lon: city[4], tz: city[5], il: false };
const NOW = new Date();
const T = SC.fmt(P.tz, { hour: 'numeric', minute: '2-digit' }), D = SC.fmt(P.tz, { weekday: 'short', month: 'short', day: 'numeric' });
const L = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const options = S.CITIES_FR.map(c => '<option value="' + c[0] + '">' + c[1] + ', ' + c[2] + '</option>').join('');
const names = f => S.CITIES_FR.filter(f).map(c => c[1]).join(', ');
const h = d => T.format(d).replace(':', ' h ');

// טיפוגרפיה צרפתית: רווח קשיח לפני : ; ? ! ובתוך « »
const ty = s => s.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');
const tyHtml = s => s.replace(/>([^<]+)</g, (m, t) => '>' + ty(t) + '<');

function build(dir, meta, faq, body) {
  const raw = fs.readFileSync(path.join(ROOT, 'src/pages', dir, 'en/index.html'), 'utf8');
  const en = JSON.parse(raw.match(/^\s*<!--meta\s*(\{[\s\S]*?\})\s*-->/)[1]);
  delete en.alt;
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: ty(q), acceptedAnswer: { '@type': 'Answer', text: ty(a) } })) };
  let head = en.head.replace('<link rel="stylesheet" href="/assets/lang-switch.css">', '');
  head = head.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (m, a, b) => a + JSON.stringify(ld) + b);
  const out = Object.assign(en, { lang: 'fr', crumb_root: 'Outils juifs' }, meta, { head: head });
  ['title', 'description', 'og_title'].forEach(k => { out[k] = ty(out[k]); });
  const details = faq.map(([q, a]) => '  <details><summary>' + ty(q) + '</summary><p>' + ty(a) + '</p></details>').join('\n');
  const html = '<!--meta ' + JSON.stringify(out, null, 1) + ' -->\n' + tyHtml(body).replace('{{FAQ}}', () => details).trim() + '\n';
  const to = path.join(ROOT, 'src/pages', dir, 'fr');
  fs.mkdirSync(to, { recursive: true });
  fs.writeFileSync(path.join(to, 'index.html'), html.replace(/\r?\n/g, '\r\n'), 'utf8');
  console.log(dir, 'title', out.title.length, 'desc', out.description.length, 'faq', faq.length);
}

const WHY = 'Cette page fait partie des « Outils de Gilad Rachamim » : des outils simples, gratuits, sans inscription ni publicité, réalisés comme une œuvre de bienfaisance, sans but lucratif.';

// ---------------- Chabbat ----------------
(function () {
  const list = SC.occasions(P, 18, NOW, 13), w = list[0];
  const year = SC.occasions(P, 18, new Date(2027, 0, 1), 53).filter(o => o.shab);
  const near = (m, day) => year.find(o => o.lights[0] >= new Date(2027, m, day));
  const dec = near(11, 17), jun = near(5, 18);
  const rows = list.map((o, i) => '<tr' + (i === 0 ? ' class="now"' : '') + '><th scope="row">' + o.names.join(' · ') + '</th><td>' +
    o.lights.map(l => D.format(l) + ' <b>' + T.format(l) + '</b>').join('<br>') + '</td><td>' + D.format(o.havdala) + ' <b>' + T.format(o.havdala) + '</b></td><td>' + T.format(o.rt) + '</td></tr>').join('\n');
  const hero = '<p class="sh-where">' + P.name + ' · ' + w.names.join(' · ') + '</p><div class="sh-two"><div><strong>Allumage des bougies</strong><b>' + T.format(w.lights[0]) + '</b><span>' + D.format(w.lights[0]) +
    '<br>18 min avant le coucher du soleil</span></div><div><strong>Sortie de Chabbat (Havdala)</strong><b>' + T.format(w.havdala) + '</b><span>' + D.format(w.havdala) + '<br>nuit tombée, 3 étoiles</span><span class="sh-rt">Rabbénou Tam : ' + T.format(w.rt) + '</span></div></div>';
  const faq = [
    ['À quelle heure allumer les bougies de Chabbat ?', 'Avant le coucher du soleil du vendredi : en France, en Belgique et en Suisse, l’usage le plus répandu est 18 minutes avant. En Israël, cela dépend de la ville : 40 minutes à Jérusalem, 30 à Haïfa et 20 dans la plupart des autres villes. Choisissez votre ville en haut de la page pour voir l’heure de ce vendredi.'],
    ['Quelle est l’heure de sortie de Chabbat ce soir ?', 'Le Chabbat se termine le samedi soir à la tombée de la nuit, quand on peut voir trois petites étoiles. Cette page calcule ce moment avec le soleil à 8,5 degrés sous l’horizon et l’affiche dans la colonne « Sortie », à côté de l’heure de Rabbénou Tam.'],
    ['Pourquoi allumer 18 minutes avant le coucher du soleil ?', 'Allumer un peu avant le coucher du soleil permet d’être sûr que les bougies sont allumées avant l’entrée de Chabbat, car on n’allume pas de feu pendant Chabbat. Dix-huit minutes est devenu un usage très répandu, qui laisse une marge de sécurité.'],
    ['Quelle est la prière d’allumage des bougies de Chabbat ?', 'C’est une courte bénédiction, imprimée dans tout siddour (livre de prières), que l’on dit après avoir allumé, les yeux couverts. La page anglaise sur l’allumage des bougies la présente avec les horaires de toute l’année.'],
    ['Pourquoi les femmes se couvrent-elles les yeux en allumant les bougies ?', 'En général, on dit la bénédiction avant d’accomplir une mitsva. Pour les bougies de Chabbat, la bénédiction dite en premier pourrait être considérée comme l’acceptation du Chabbat, après quoi on ne pourrait plus allumer. On allume donc d’abord, on se couvre les yeux, on dit la bénédiction, puis on regarde la lumière.'],
    ['Qu’est-ce que l’heure de Rabbénou Tam ?', 'C’est 72 minutes après le coucher du soleil. Rabbénou Tam, grand maître français du XIIe siècle, considérait que la nuit commence à ce moment-là. Beaucoup attendent cette heure pour sortir Chabbat ou une fête.'],
    ['Comment sont calculés les horaires de Yom Tov ?', 'La première soirée, on allume avant le coucher du soleil, comme le vendredi. Hors d’Israël, la plupart des fêtes durent deux jours : la deuxième soirée, on allume après la tombée de la nuit, à partir d’une flamme déjà allumée. Quand on choisit une ville d’Israël, la page suit le calendrier d’Israël.'],
    ['L’heure d’été change-t-elle les horaires de Chabbat ?', 'Oui : l’heure affichée par la montre avance d’une heure au printemps et recule d’une heure en automne, et le coucher du soleil suit. Les horaires de cette page sont toujours dans l’heure locale de la ville, changement compris.'],
    ['Ces horaires sont-ils exacts pour mon adresse ?', 'Ils sont calculés pour le centre de la ville choisie. D’un bout à l’autre d’une grande agglomération, le coucher du soleil peut différer d’une ou deux minutes. Utilisez « Ma position » pour un calcul à l’endroit où vous êtes, et gardez toujours une petite marge.'],
    ['Cette page est-elle gratuite ?', 'Oui. Les horaires, le tableau, la copie et l’impression sont gratuits, sans inscription ni publicité. Tout est calculé dans votre navigateur.']
  ];
  const body = `
<header class="k-hero no-print">
  <h1>Horaire chabbat : allumage des bougies et sortie (havdala)</h1>
  <p class="sub">L’heure d’allumage des bougies de ce vendredi dans votre ville, la sortie de Chabbat le samedi soir, Rabbénou Tam et les prochaines fêtes. Choisissez votre ville ou utilisez votre position.</p>
</header>
<div class="tool" id="sh">
  <h2>Horaires de Chabbat cette semaine</h2>
  <div class="sh-pick no-print">
    <label for="sh-place">Ville<select id="sh-place">${options}</select></label>
    <label for="sh-mins">Allumage<select id="sh-mins"><option value="auto">Usage de la ville</option><option value="18">18 min avant</option><option value="20">20 min avant</option><option value="22">22 min avant</option><option value="30">30 min avant</option><option value="40">40 min avant</option></select></label>
    <button class="btn btn-line btn-sm" type="button" id="sh-gps">📍 Ma position</button>
    <p id="sh-gps-msg" aria-live="polite"></p>
  </div>
  <div class="sh-hero" id="sh-hero" aria-live="polite">${hero}</div>
  <div class="sh-wrap">
  <table class="iv-tbl sh-tbl">
    <caption class="sh-cap" id="sh-cap">Horaires de Chabbat et des fêtes pour ${P.name} (${P.tz})</caption>
    <thead><tr><th scope="col">Chabbat / fête</th><th scope="col">Allumage</th><th scope="col">Sortie (Havdala)</th><th scope="col">Rabbénou Tam</th></tr></thead>
    <tbody id="sh-rows">${rows}</tbody>
  </table>
  </div>
  <div class="share-row no-print">
    <button class="btn btn-gold btn-sm" type="button" id="sh-copy">Copier les horaires</button>
    <button class="btn btn-line btn-sm" type="button" onclick="window.print()">Imprimer</button>
    <a class="btn btn-line btn-sm" href="#" data-share-tool="wa" data-text="Horaires de Chabbat pour votre ville : allumage des bougies et havdala. Gratuit, sans publicité :" target="_blank" rel="noopener">Partager</a>
  </div>
</div>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Horaires de Chabbat : l’essentiel</h2>
  <p>Le Chabbat commence chaque vendredi au coucher du soleil et se termine le samedi soir, à l’apparition de trois étoiles. Comme le soleil se couche à une heure différente chaque jour et dans chaque ville, l’heure d’allumage des bougies change d’une semaine à l’autre : à Paris, elle est vers ${h(dec.lights[0])} à la mi-décembre et vers ${h(jun.lights[0])} à la mi-juin. Cette page calcule les heures d’après la position du soleil : vous voyez l’entrée de Chabbat de ce vendredi, la sortie de Chabbat et un tableau des semaines à venir, avec Roch Hachana, Yom Kippour, Souccot, Pessa’h et Chavouot.</p>
  <h3>Comment l’heure de Chabbat et de la havdala est calculée</h3>
  <p>L’<strong>allumage des bougies</strong> est le coucher du soleil moins le nombre de minutes choisi ; l’option « Usage de la ville » applique 18 minutes en France, en Belgique et en Suisse, 40 à Jérusalem, 30 à Haïfa et 20 dans les autres villes d’Israël de la liste. La <strong>havdala</strong>, fin du Chabbat, correspond à la tombée de la nuit (tset hakokhavim), calculée avec le soleil à 8,5 degrés sous l’horizon. L’heure de <strong>Rabbénou Tam</strong> est 72 minutes après le coucher du soleil. L’allumage est arrondi à la minute inférieure et la sortie à la minute supérieure, pour que l’arrondi reste toujours du côté de la prudence. Les calculs utilisent la bibliothèque libre Hebcal et se font entièrement dans votre navigateur.</p>
  <h3>Choisir 18, 20, 30 ou 40 minutes</h3>
  <p>Les communautés n’allument pas toutes au même moment. Dix-huit minutes avant le coucher du soleil est l’usage le plus courant en France ; Jérusalem a l’usage de 40 minutes et Haïfa de 30. Choisissez l’option de votre communauté : la page la retient sur votre appareil pour la prochaine fois.</p>
  <h3>Horaire chabbat Paris, Marseille, Lyon et en Israël</h3>
  <p>La liste comprend des villes de France : ${names(c => c[2] === 'France')} ; de Belgique et de Suisse : ${names(c => c[2] === 'Belgique' || c[2] === 'Suisse')} ; et d’Israël : ${names(c => c[2] === 'Israël')}. Chaque ville est calculée dans son propre fuseau horaire. Si la vôtre n’y figure pas, appuyez sur « Ma position » : les heures sont alors calculées pour l’endroit exact où vous êtes, dans le fuseau de votre appareil. Votre position reste sur votre appareil.</p>
  <h3>L’allumage des bougies de Chabbat</h3>
  <p>L’usage est d’allumer au moins deux bougies, pour les deux mots de la Torah au sujet du Chabbat : « souviens-toi » et « observe ». Beaucoup de familles ajoutent une bougie par enfant. On allume avant l’heure indiquée, on passe les mains au-dessus des flammes, on se couvre les yeux et on dit la bénédiction, imprimée dans tout siddour (livre de prières). En général ce sont les femmes qui allument, et un homme qui vit seul allume aussi. Si vous découvrez le Chabbat, la page <a href="/kodesh/giur/en/shabat-rishona/">votre premier Chabbat</a> (en anglais) vous guide pas à pas.</p>
  <h3>Bougies de Yom Tov et deuxième jour de fête</h3>
  <p>Hors d’Israël, Roch Hachana, les premiers et derniers jours de Souccot et de Pessa’h, et Chavouot durent deux jours. Le premier soir, les bougies s’allument avant le coucher du soleil ; le second soir, après la tombée de la nuit, à partir d’une flamme déjà allumée, car on ne crée pas de feu nouveau à Yom Tov. En Israël, ces fêtes durent un seul jour, sauf Roch Hachana. Quand une fête précède le Chabbat, le tableau montre toutes les heures d’allumage dans l’ordre. Les bougies de toute l’année figurent aussi sur la page <a href="/kodesh/shabat/en/candle-lighting/">allumage des bougies</a> (en anglais).</p>
  <h3>Sortie de Chabbat : la Havdala</h3>
  <p>Le samedi soir, à la tombée de la nuit, on clôt le Chabbat par la Havdala : des bénédictions sur le vin, les parfums et une bougie tressée à plusieurs mèches. Le tableau donne l’heure de la tombée de la nuit et celle de Rabbénou Tam. Si votre communauté ou votre rav suit une autre heure, suivez-la : cette page est un calendrier, pas une décision de halakha.</p>
  <h3>Été, hiver et heure d’été</h3>
  <p>En hiver, le Chabbat commence tôt le vendredi après-midi, et il faut souvent quitter le travail ou l’école plus tôt. En été, il commence tard et le repas du vendredi soir peut débuter après 22 h. À chaque passage à l’heure d’été ou d’hiver, toutes les heures de la page se décalent d’une heure avec l’horloge. Certaines familles font un « Chabbat anticipé » en été, en allumant après le plag hamin’ha ; demandez à votre rav l’heure exacte pour votre communauté.</p>
  <h3>Autres outils</h3>
  <p>Les heures du jour, de l’aube à la fin du Chema et à la tombée de la nuit : <a href="/kodesh/zmanim/fr/">zmanim du jour</a>. La date d’une azkara : <a href="/kodesh/yahrzeit/fr/">calcul de hazkara</a>. Pour la naissance d’un garçon : <a href="/mohel/fr/madrich/">le guide de la brit mila</a> et <a href="/kodesh/mohalim/fr/">les outils pour le mohel</a>. En anglais : <a href="/kodesh/luach-ivri/en/">le calendrier hébraïque</a> (en anglais), <a href="/kodesh/parasha/en/">la paracha de la semaine</a> (en anglais) et <a href="/kodesh/birkat-hamazon/en/">le Birkat Hamazon</a> (en anglais).</p>
  <h3>Pourquoi c’est gratuit</h3>
  <p>${WHY} Rien n’est envoyé à un serveur ; votre ville et votre choix de minutes sont gardés uniquement dans votre navigateur.</p>
</section>
<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">
  <h2 id="seo-faq-h">Questions sur les horaires de Chabbat</h2>
{{FAQ}}
</section>
<!--/seo-txt-->`;
  build('kodesh/shabat', {
    tool: 'shabbat_fr', crumbs: [['Horaire chabbat', null]],
    title: 'Horaire chabbat 2027 : allumage des bougies et havdala',
    description: 'Horaire chabbat de la semaine : allumage des bougies, sortie et havdala pour votre ville ou votre position. Gratuit, sans publicité ni inscription.',
    og_title: 'Horaire chabbat – allumage des bougies et havdala pour votre ville'
  }, faq, body);
})();

// ---------------- Zmanim ----------------
(function () {
  const today = ZC.localDay(P.tz, NOW), z = ZC.day(P, today);
  const t = d => d ? T.format(d) : '—';
  const iso = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
  const hero = '<p class="sh-where">' + P.name + ' · ' + L.format(today) + ' · ' + z.hdate + '</p><div class="sh-two"><div><strong>Lever du soleil</strong><b>' + t(z.sunrise) + '</b><span>Fin du Chema : ' + t(z.shmaMGA) + ' / ' + t(z.shmaGRA) +
    '</span></div><div><strong>Coucher du soleil</strong><b>' + t(z.sunset) + '</b><span>Nuit : ' + t(z.tzeit) + '</span></div></div>';
  const rows = '\n' + Z.ZMANIM_FR.map(r => '<tr><th scope="row">' + r[1] + '<span>' + r[2] + '</span></th><td><b>' + t(z[r[0]]) + '</b></td></tr>').join('\n');
  const week = '\n' + [0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i, 12), y = ZC.day(P, d);
    return '<tr><th scope="row">' + D.format(d) + '</th>' + ['alot', 'sunrise', 'shmaMGA', 'shmaGRA', 'chatzot', 'plag', 'sunset', 'tzeit'].map(k => '<td>' + t(y[k]) + '</td>').join('') + '</tr>';
  }).join('\n');
  const jun = ZC.day(P, new Date(2027, 5, 21, 12)), dec = ZC.day(P, new Date(2027, 11, 21, 12));
  const hourMin = y => Math.round((y.sunset - y.sunrise) / 12 / 60000);
  const gaps = [];
  for (let i = 0; i < 365; i += 5) { const y = ZC.day(P, new Date(2027, 0, 1 + i, 12)); gaps.push(Math.round((y.tzeit - y.sunset) / 60000)); }
  const faq = [
    ['Quels sont les horaires halakhiques pour Paris ?', 'Paris est la ville affichée par défaut : le tableau en haut de la page donne tous les zmanim du jour, de l’aube à la tombée de la nuit, avec le prochain zman mis en évidence. Vous pouvez choisir une autre ville ou une autre date.'],
    ['Comment trouver les zmanim de l’endroit où je suis ?', 'Appuyez sur « Ma position » et autorisez votre navigateur à la partager. Les heures sont alors calculées pour l’endroit exact où vous êtes, dans le fuseau horaire de votre appareil. Votre position reste sur votre appareil. Vous pouvez aussi choisir une des ' + S.CITIES_FR.length + ' villes de la liste.'],
    ['Jusqu’à quelle heure dire le Chema ?', 'Deux heures sont affichées. Le Maguen Avraham compte le jour de 72 minutes avant le lever à 72 minutes après le coucher du soleil, sa limite est donc plus tôt. Le Gra (Gaon de Vilna) compte du lever au coucher, sa limite est plus tard. Demandez à votre rav laquelle suivre.'],
    ['À partir de quelle heure peut-on mettre le talit et les téfilines ?', 'À partir de michéyakir, quand la lumière suffit pour reconnaître quelqu’un à courte distance. Cette page prend le calcul courant, le soleil à 11,5 degrés sous l’horizon, et affiche l’heure dans le tableau. Pour un cas particulier, demandez à votre rav.'],
    ['Qu’est-ce qu’une heure halakhique (chaa zmanit) ?', 'C’est un douzième du jour. En été le jour est long, et à Paris une heure halakhique dépasse 75 minutes ; en hiver elle descend sous 45 minutes. La fin du Chema (3 heures) et le plag hamin’ha (10¾ heures) se comptent en heures de ce type.'],
    ['Quelle différence entre le Maguen Avraham et le Gaon de Vilna ?', 'Ils ne placent pas de la même façon le début et la fin du jour. Le Maguen Avraham va de l’aube à la nuit (ici 72 minutes avant le lever et après le coucher) ; le Gra va du lever au coucher du soleil. Les limites du matin sont plus tôt selon le Maguen Avraham.'],
    ['Qu’est-ce que le plag hamin’ha ?', 'C’est 10¾ heures halakhiques après le début du jour, environ une heure un quart halakhique avant le coucher du soleil. Certaines communautés s’en servent pour un Chabbat anticipé en été, et il intervient aussi pour l’allumage de Hanoucca.'],
    ['Peut-on calculer les zmanim pour n’importe quelle date ?', 'Oui. Choisissez une date dans la case, ou utilisez les boutons du jour précédent et du jour suivant : tous les zmanim sont recalculés pour ce jour et cette ville, dans le passé comme dans le futur.'],
    ['Jusqu’à quand peut-on prier Min’ha ?', 'Min’ha se prie à partir de Min’ha Guedola, une demi-heure halakhique après le milieu du jour. La limite à viser est le coucher du soleil. Min’ha Ketana et plag hamin’ha sont affichés car certains usages préfèrent prier après Min’ha Ketana. Pour les cas limites, demandez à votre rav.'],
    ['L’heure d’été change-t-elle les zmanim ?', 'Toutes les heures affichées se décalent d’une heure au passage à l’heure d’été puis à l’heure d’hiver, parce que le soleil se lève et se couche à une autre heure de la montre. Les heures sont toujours dans l’heure locale de la ville.'],
    ['Cette page de zmanim est-elle gratuite ?', 'Oui. Tous les horaires, le tableau de 7 jours, la copie et l’impression sont gratuits, sans inscription ni publicité. Tout est calculé dans votre navigateur.']
  ];
  const body = `
<header class="k-hero no-print">
  <h1>Zmanim du jour : les horaires halakhiques</h1>
  <p class="sub">Les zmanim d’aujourd’hui pour votre ville : aube, lever du soleil, fin du Chema et de la prière, milieu du jour, Min’ha, plag hamin’ha, coucher du soleil et tombée de la nuit. Choisissez votre ville ou votre position, et la date voulue.</p>
</header>
<div class="tool" id="zm">
  <h2>Zmanim d’aujourd’hui</h2>
  <div class="sh-pick no-print">
    <label for="zm-place">Ville<select id="zm-place">${options}</select></label>
    <button class="btn btn-line btn-sm" type="button" id="zm-gps">📍 Ma position</button>
    <div class="zm-day">
      <button class="btn btn-line btn-sm" type="button" id="zm-prev" aria-label="Jour précédent">‹ Préc.</button>
      <label for="zm-date">Date<input type="date" id="zm-date" value="${iso}"></label>
      <button class="btn btn-line btn-sm" type="button" id="zm-next" aria-label="Jour suivant">Suiv. ›</button>
      <button class="btn btn-line btn-sm" type="button" id="zm-today">Aujourd’hui</button>
    </div>
    <p id="zm-gps-msg" aria-live="polite"></p>
  </div>
  <div class="sh-hero" id="zm-hero" aria-live="polite">${hero}</div>
  <div class="sh-wrap">
  <table class="iv-tbl sh-tbl zm-tbl">
    <caption class="sh-cap" id="zm-cap">Zmanim pour ${P.name}, ${L.format(today)} (${P.tz})</caption>
    <thead><tr><th scope="col">Zman</th><th scope="col">Heure</th></tr></thead>
    <tbody id="zm-rows">${rows}</tbody>
  </table>
  </div>
  <h3>Les 7 prochains jours</h3>
  <div class="sh-wrap">
  <table class="iv-tbl sh-tbl zm-week">
    <thead><tr><th scope="col">Jour</th><th scope="col">Aube</th><th scope="col">Lever</th><th scope="col">Chema MA</th><th scope="col">Chema Gra</th><th scope="col">‘Hatsot</th><th scope="col">Plag</th><th scope="col">Coucher</th><th scope="col">Nuit</th></tr></thead>
    <tbody id="zm-week">${week}</tbody>
  </table>
  </div>
  <div class="share-row no-print">
    <button class="btn btn-gold btn-sm" type="button" id="zm-copy">Copier les zmanim</button>
    <button class="btn btn-line btn-sm" type="button" onclick="window.print()">Imprimer</button>
    <a class="btn btn-line btn-sm" href="#" data-share-tool="wa" data-text="Les zmanim du jour pour votre ville. Gratuit, sans publicité :" target="_blank" rel="noopener">Partager</a>
  </div>
</div>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Horaires halakhiques : à quoi servent les zmanim</h2>
  <p>Les zmanim sont les heures de la journée juive. La halakha lie de nombreuses mitsvot au soleil : le Chema du matin a une heure limite, la Amida de Cha’harit aussi, Min’ha a une heure de début, et le jour s’achève au coucher du soleil puis à la tombée de la nuit. Comme le soleil se lève et se couche à une heure différente chaque jour et en chaque lieu, ces heures changent sans cesse : à Paris, la fin du Chema selon le Gra est vers ${h(jun.shmaGRA)} en juin et vers ${h(dec.shmaGRA)} en décembre. Cette page calcule chaque zman pour votre ville et la date de votre choix : vous voyez les horaires du jour, ce qui vient ensuite et la semaine à venir.</p>
  <h3>Les zmanim du matin : aube, michéyakir et nets ha’hama</h3>
  <p>L’<strong>aube</strong> (alot hacha’har) est la première lueur du matin. Elle est calculée ici avec le soleil à 16,1 degrés sous l’horizon, et l’heure fixe de 72 minutes avant le lever est aussi donnée. <strong>Michéyakir</strong> est le moment où la lumière suffit pour reconnaître une connaissance toute proche ; c’est l’heure la plus tôt pour le talit et les téfilines, calculée avec le soleil à 11,5 degrés sous l’horizon. Le <strong>lever du soleil</strong> (nets ha’hama) est le moment préféré pour commencer la Amida pour ceux qui prient « vatikin ». Le lever et le coucher sont calculés au niveau de la mer, comme dans la plupart des calendriers.</p>
  <h3>Fin du Chema et de Cha’harit</h3>
  <p>Le Chema doit être dit dans le premier quart du jour, soit trois heures halakhiques, et la Amida de Cha’harit dans le premier tiers, soit quatre heures. Il y a deux grandes façons de compter le jour. Le <strong>Maguen Avraham</strong> compte de l’aube à la nuit, ici de 72 minutes avant le lever à 72 minutes après le coucher, ce qui donne des heures plus tôt. Le <strong>Gra</strong>, le Gaon de Vilna, compte du lever au coucher du soleil, ce qui donne des heures plus tardives. La page montre les deux côte à côte. Laquelle s’applique à vous : c’est une question pour votre rav.</p>
  <h3>‘Hatsot, heure de Min’ha et plag hamin’ha</h3>
  <p><strong>‘Hatsot</strong> est le milieu du jour, à mi-chemin entre le lever et le coucher. <strong>Min’ha Guedola</strong>, une demi-heure halakhique après ‘hatsot, est l’heure la plus tôt pour prier Min’ha. <strong>Min’ha Ketana</strong> tombe à neuf heures et demie halakhiques du jour, et le <strong>plag hamin’ha</strong> à dix heures trois quarts. <strong>‘Hatsot halayla</strong>, le milieu de la nuit, est à mi-chemin entre le coucher et le lever suivant ; il sert par exemple de limite pour l’afikoman de Pessa’h.</p>
  <h3>Chkia, tombée de la nuit et Rabbénou Tam</h3>
  <p>Le <strong>coucher du soleil</strong> (chkia) termine le jour. La <strong>tombée de la nuit</strong> (tset hakokhavim) est le moment où trois petites étoiles sont visibles ; la page prend le soleil à 8,5 degrés sous l’horizon, soit à Paris entre ${Math.min(...gaps)} et ${Math.max(...gaps)} minutes environ après le coucher selon la saison. Selon <strong>Rabbénou Tam</strong>, la nuit commence 72 minutes après le coucher, et beaucoup attendent cette heure pour sortir Chabbat et les jeûnes. Les heures d’allumage et de Havdala de chaque semaine sont sur la page <a href="/kodesh/shabat/fr/">horaire chabbat</a>.</p>
  <h3>Qu’est-ce qu’une heure halakhique ?</h3>
  <p>Les zmanim se comptent en heures halakhiques, chaot zmaniot : le jour est divisé en douze parties égales, quelle que soit sa longueur. À Paris, selon le Gra, une de ces heures dure environ ${hourMin(jun)} minutes fin juin et ${hourMin(dec)} minutes fin décembre. C’est pourquoi la fin du Chema se déplace au fil de l’année et qu’un calculateur est utile.</p>
  <h3>Comment les zmanim sont calculés</h3>
  <p>Les heures viennent de la position du soleil pour la latitude, la longitude et le fuseau horaire de votre ville, calculée avec la bibliothèque libre Hebcal. Les heures qui marquent un début (aube, lever, tombée de la nuit) sont arrondies à la minute supérieure, et celles qui marquent une limite (fin du Chema, coucher) à la minute inférieure, pour que l’arrondi reste du côté de la prudence. En pratique, n’attendez pas la dernière minute : les montres diffèrent et l’horizon n’est pas plat. Cette page est un calendrier, pas une décision de halakha ; pour appliquer ces heures, demandez à votre rav.</p>
  <h3>Zmanim Paris, Jérusalem et autres villes</h3>
  <p>La liste comprend des villes de France : ${names(c => c[2] === 'France')} ; de Belgique et de Suisse : ${names(c => c[2] === 'Belgique' || c[2] === 'Suisse')} ; et d’Israël : ${names(c => c[2] === 'Israël')}. Chaque ville est calculée dans son propre fuseau horaire. Si la vôtre n’y figure pas, appuyez sur « Ma position ». La ville choisie peut se partager avec un lien, et la page la retient sur votre appareil.</p>
  <h3>Imprimer le calendrier des zmanim</h3>
  <p>Le tableau de 7 jours montre les principaux zmanim de la semaine à partir de la date choisie : aube, lever, les deux fins du Chema, ‘hatsot, plag hamin’ha, coucher et nuit. « Imprimer » donne une page nette pour le réfrigérateur ou le panneau de la synagogue, et « Copier » permet de coller les heures dans un message.</p>
  <h3>Autres outils</h3>
  <p><a href="/kodesh/shabat/fr/">Horaire chabbat et havdala</a> pour la semaine, et <a href="/kodesh/yahrzeit/fr/">calcul de hazkara</a> pour la date d’une azkara. Pour une naissance : <a href="/mohel/fr/madrich/">le guide de la brit mila</a>, <a href="/mohel/fr/hachana/">le déroulement de la brit mila</a> et <a href="/kodesh/mohalim/fr/">les outils pour le mohel</a>. En anglais : <a href="/kodesh/luach-ivri/en/">le calendrier hébraïque</a> (en anglais), <a href="/kodesh/shema-israel/en/">le Chema</a> (en anglais) et <a href="/kodesh/tefilat-haderech/en/">la prière du voyageur</a> (en anglais).</p>
  <h3>Pourquoi c’est gratuit</h3>
  <p>${WHY} Rien n’est envoyé à un serveur ; votre ville est gardée uniquement dans votre navigateur.</p>
</section>
<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">
  <h2 id="seo-faq-h">Questions sur les zmanim</h2>
{{FAQ}}
</section>
<!--/seo-txt-->`;
  build('kodesh/zmanim', {
    tool: 'zmanim_fr', crumbs: [['Zmanim', null]],
    title: 'Zmanim : horaires halakhiques du jour dans votre ville',
    description: 'Zmanim du jour : aube, lever du soleil, fin du Chema, hatsot, minha, chkia et tombée de la nuit, avec tableau sur 7 jours. Gratuit et sans publicité.',
    og_title: 'Zmanim – les horaires halakhiques du jour dans votre ville'
  }, faq, body);
})();

// ---------------- Azkara (yahrzeit) ----------------
(function () {
  const faq = [
    ['Comment calculer la date d’une hazkara ?', 'La hazkara est l’anniversaire du décès selon le calendrier hébraïque. Saisissez la date civile du décès dans le calculateur, cochez « après le coucher du soleil » si le décès a eu lieu le soir ou la nuit : il trouve la date hébraïque et affiche les azkarot des 30 prochaines années. Si vous connaissez déjà la date hébraïque, saisissez-la directement.'],
    ['L’azkara suit-elle la date hébraïque ou la date civile ?', 'La date hébraïque. C’est pourquoi la date civile de l’azkara change d’une année à l’autre, parfois de trois semaines ou plus.'],
    ['Que veut dire yahrzeit ?', 'Yahrzeit est un mot yiddish qui signifie « temps de l’année ». C’est l’anniversaire annuel d’un décès selon le calendrier hébraïque. On dit aussi azkara ou hazkara.'],
    ['Le décès a eu lieu la nuit : quelle date hébraïque compte ?', 'Le jour hébraïque commence au coucher du soleil. Si le décès a eu lieu après le coucher du soleil, la date hébraïque est celle du lendemain. Cochez « après le coucher du soleil » et le calculateur avance la date.'],
    ['Quand allumer la bougie de la hazkara ?', 'La veille au soir de la date civile de l’azkara, avant le coucher du soleil, et elle brûle toute la journée suivante. Quand l’azkara tombe pendant Chabbat, on allume le vendredi avant les bougies de Chabbat. Le calculateur indique le soir pour chaque année.'],
    ['Quand allumer la bougie de l’azkara en 2027 ?', 'Cela dépend de la date hébraïque du décès. Saisissez la date dans le calculateur : il affiche l’azkara des 30 prochaines années, dont 2027, avec le soir d’allumage à côté de chaque date.'],
    ['La première année, compte-t-on depuis le décès ou l’enterrement ?', 'Dans la plupart des cas, l’azkara est fixée par le jour du décès, la première année aussi. Quand l’enterrement a eu lieu trois jours ou plus après le décès, certains ont l’usage de marquer la première azkara seulement d’après le jour de l’enterrement. Demandez à votre rav.'],
    ['Quelles prières dit-on le jour d’une azkara ?', 'On dit le Kaddich aux offices du soir, du matin et de l’après-midi. Le Chabbat précédent, beaucoup montent à la Torah, et dans de nombreuses communautés on dit El Malé Ra’hamim ou la Hachkava pour le défunt.'],
    ['Quels psaumes lit-on pour une azkara ?', 'Un usage répandu : les psaumes 33, 16, 17, 72, 91, 104 et 130, puis les versets du psaume 119 qui commencent par les lettres du nom du défunt et les lettres du mot nechama. Les usages diffèrent selon les communautés.'],
    ['Le décès a eu lieu en Adar : quand marquer l’azkara en année embolismique ?', 'Les avis diffèrent : selon le Choul’han Aroukh en Adar II, selon le Rema en Adar I, et certains marquent les deux. Le calculateur affiche une date avec une remarque, et la décision revient à votre rav.'],
    ['Que faire si le décès a eu lieu le 30 ‘Hechvan ou le 30 Kislev ?', '‘Hechvan et Kislev ont 30 jours certaines années et 29 les autres. Une année sans 30, les usages diffèrent. Indiquez l’année du décès : le calculateur suit la règle courante et signale que la date a été déplacée.'],
    ['Comment calculer les 11 mois de Kaddich ?', 'Les mois se comptent selon le calendrier hébraïque, et le moment exact de l’arrêt du Kaddich dépend de l’usage de la famille ; ce calculateur ne le calcule pas. Quand la première année est embolismique, elle a treize mois et le Kaddich se termine avant l’azkara. Demandez à votre rav.'],
    ['Peut-on garder les azkarot de toute la famille ?', 'Oui. Après chaque résultat, touchez « Ajouter à ma liste ». La liste se classe selon la prochaine azkara et met en évidence celles de la semaine à venir. Elle est gardée uniquement sur votre appareil.'],
    ['Peut-on ajouter l’azkara à Google Agenda ou à l’iPhone ?', 'Oui. Touchez « Ajouter au calendrier (.ics) » pour les 30 prochaines azkarot d’une personne, ou « Tout ajouter au calendrier » sous votre liste. Google Agenda, le Calendrier d’Apple et Outlook ouvrent ce fichier.'],
    ['Ce calculateur de hazkara est-il gratuit ?', 'Oui. Gratuit, sans limite, sans inscription ni publicité, et rien de ce que vous saisissez n’est envoyé. Cela fait partie d’un projet de bienfaisance.']
  ];
  const body = `
<header class="k-hero">
  <h1>Calcul hazkara : date hébraïque et azkara des prochaines années</h1>
  <p class="sub">Trouvez la date de la hazkara : saisissez la date du décès, civile ou hébraïque, et voyez quand tombe l’azkara cette année, quel soir allumer la bougie du souvenir et les dates des 30 prochaines années. Toute la famille tient dans une seule liste.</p>
</header>
<section class="k-sec tool" id="yz-calc" aria-labelledby="yz-h">
  <h2 id="yz-h">Trouver la date de l’azkara</h2>
  <div class="ns-chips" role="group" aria-label="Que connaissez-vous ?">
    <button type="button" data-yzmode="greg" aria-pressed="true">Je connais la date du décès</button>
    <button type="button" data-yzmode="hebrew" aria-pressed="false">Je connais la date hébraïque</button>
  </div>
  <form class="k-form" novalidate onsubmit="return false">
    <div class="field"><label for="yz-name">Nom du défunt (facultatif)</label><input id="yz-name" type="text" maxlength="60" autocomplete="off"></div>
  </form>
  <div id="yz-m1">
    <form class="k-form" novalidate onsubmit="return false">
      <div class="field"><label for="yz-date">Date du décès</label><input id="yz-date" type="date" min="1300-01-01" max="2200-12-31"></div>
      <label class="check"><input type="checkbox" id="yz-after"> <span>Après le coucher du soleil (le soir ou la nuit)</span></label>
    </form>
  </div>
  <div id="yz-m2" hidden>
    <form class="k-form" novalidate onsubmit="return false">
      <div class="field"><label for="yz-hd">Jour</label><select id="yz-hd"></select></div>
      <div class="field"><label for="yz-hm">Mois hébraïque</label><select id="yz-hm"></select></div>
      <div class="field"><label for="yz-hy">Année hébraïque (facultative, par ex. 5780)</label><input id="yz-hy" type="number" inputmode="numeric" min="5000" max="6000" step="1"></div>
    </form>
  </div>
  <div id="yz-res" aria-live="polite"><p class="iv-ex">Exemple : décès le <bdi dir="ltr">3 mars 2020</bdi>, avant le coucher du soleil. Saisissez votre date et le résultat se met à jour.</p><div class="res"><h3>Date hébraïque du décès</h3><p class="iv-big">7 Adar 5780</p><p class="iv-he"><span lang="he" dir="rtl">ז׳ אדר תש״פ</span></p></div><div class="res"><h3>Prochaine azkara</h3><p class="iv-big"><bdi dir="ltr">dimanche 14 février 2027</bdi></p><p class="iv-g">7 Adar I 5787 · allumez la bougie samedi soir 13 févr., après Chabbat</p></div></div>
  <div class="share-row"><button class="btn btn-gold btn-sm" type="button" id="yz-save" hidden>Ajouter à ma liste</button><a class="btn btn-line btn-sm" href="#" id="yz-ics" hidden>Ajouter au calendrier (.ics)</a><a class="btn btn-line btn-sm" href="#" id="yz-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Envoyer à la famille</a><button class="btn btn-line btn-sm" type="button" id="yz-copy">Copier</button></div>
  <h3 id="yz-lh">Ma liste d’azkarot</h3>
  <div id="yz-list" aria-live="polite"></div>
  <div class="share-row"><a class="btn btn-line btn-sm" href="#" id="yz-ics-all" hidden>Tout ajouter au calendrier (.ics)</a></div>
  <p class="disclaimer">Les dates sont calculées sur votre appareil selon le calendrier hébraïque fixe, et la liste est gardée uniquement sur cet appareil. En Adar d’une année embolismique, quand le mois n’a pas de 30 cette année, la première année et pour toute question d’usage, demandez à votre rav.</p>
</section>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Calcul de la date hazkara : comment ça marche</h2>
  <p>La hazkara, anniversaire annuel d’un décès, est fixée par la date hébraïque et non par la date civile. Elle tombe donc chaque année à une date civile différente, parfois à trois semaines d’écart ou plus. Ce calculateur part de la date hébraïque du décès et montre quand elle tombe pour chacune des 30 prochaines années : la date civile, le jour de la semaine, le nombre de jours restants et le soir où allumer la bougie du souvenir. Si vous ne connaissez que la date civile, saisissez-la et le calculateur la convertit. Indiquez si le décès a eu lieu après le coucher du soleil, car le jour hébraïque commence le soir : la date hébraïque est alors déjà celle du lendemain.</p>
  <h3>Azkara, hazkara, yahrzeit : le même jour</h3>
  <p>Ces noms désignent le même jour : le jour du décès dans le calendrier hébraïque, qui revient chaque année. « Yahrzeit » est un mot yiddish qui signifie « temps de l’année » ; « azkara » et « hazkara » viennent de l’hébreu, et dans certaines communautés séfarades on dit « na’hala ». Ce jour-là, la famille se réunit, dit le Kaddich et étudie la Torah à la mémoire du défunt (lé’ilouï nichmat).</p>
  <h3>Quand allumer la bougie de la hazkara</h3>
  <p>Le jour hébraïque commence le soir. La bougie du souvenir s’allume donc la veille au soir de la date civile affichée, avant le coucher du soleil, et elle brûle jusqu’à la fin du jour suivant. Quand l’azkara tombe pendant Chabbat, on l’allume le vendredi avant les bougies de Chabbat. Pour l’heure dans votre ville, voyez l’<a href="/kodesh/shabat/fr/">horaire chabbat</a> et les <a href="/kodesh/zmanim/fr/">zmanim du jour</a>.</p>
  <h3>Ce qu’on fait le jour d’une azkara</h3>
  <p>Les usages diffèrent d’une communauté à l’autre ; voici l’ordre courant :</p>
  <ul>
    <li><b>La veille au soir :</b> allumer une bougie du souvenir et dire le Kaddich à la prière du soir (Arvit). Le texte, avec translittération, est sur la page <a href="/kodesh/kaddish/en/">Kaddich des endeuillés</a> (en anglais).</li>
    <li><b>Le Chabbat précédent :</b> beaucoup montent à la Torah, et dans de nombreuses communautés on dit El Malé Ra’hamim ou la Hachkava pour le défunt.</li>
    <li><b>Le jour même :</b> dire le Kaddich aux trois prières ; certains conduisent l’office.</li>
    <li><b>La visite au cimetière :</b> dire des psaumes ; beaucoup lisent dans le psaume 119 les versets qui commencent par les lettres du nom du défunt, puis par les lettres du mot nechama. Pour reconnaître les lettres, voyez la page <a href="/kodesh/alefbet/en/">alphabet hébreu</a> (en anglais).</li>
    <li><b>Étude et repas :</b> étudier la Michna à la mémoire de l’âme, partager des paroles de Torah et des souvenirs ; certains font un repas et disent les bénédictions à l’intention de l’âme du défunt.</li>
    <li><b>Tsedaka :</b> il est d’usage de donner à la mémoire du défunt.</li>
  </ul>
  <p>Certains ont l’usage de jeûner le jour de l’azkara d’un père ou d’une mère, d’autres non. Pour toute question de ce genre, demandez au rav de la famille.</p>
  <h3>Une semaine avant : quoi organiser</h3>
  <p>Une azkara se prépare quelques jours à l’avance. Prévenez la famille du jour et de l’heure, assurez-vous d’un minian pour le Kaddich au cimetière, et convenez avec le gabbaï d’une montée à la Torah le Chabbat précédent. Sous chaque résultat, un bouton envoie à la famille un rappel WhatsApp avec la date.</p>
  <h3>Yahrzeit en Adar et année embolismique</h3>
  <p>Une année embolismique a deux mois d’Adar, et la question est de savoir quand marquer l’azkara d’une personne décédée en Adar d’une année ordinaire. Selon le Choul’han Aroukh, en Adar II ; selon le Rema, en Adar I ; certains sont stricts et marquent les deux. Pour un décès en Adar I ou Adar II d’une année embolismique, l’azkara se marque, les années embolismiques, dans ce même Adar. Le calculateur affiche une date selon les règles du calendrier et ajoute une remarque ; la décision revient à votre rav.</p>
  <h3>Décès le 30 du mois</h3>
  <p>‘Hechvan et Kislev ont des années de trente jours et des années de vingt-neuf. Pour un décès le 30 ‘Hechvan ou le 30 Kislev, une année où le mois est court, les usages diffèrent : le 29 du mois ou le 1er du mois suivant. Quand vous indiquez aussi l’année du décès, le calculateur suit la règle courante et signale que la date a été déplacée. Là encore, la décision revient au rav.</p>
  <h3>La première année : décès ou enterrement ?</h3>
  <p>Dans la plupart des cas, l’azkara est fixée par le jour du décès, la première année aussi. Quand l’enterrement a été retardé de trois jours ou plus, certains ont l’usage, la première année seulement, de la marquer d’après le jour de l’enterrement. Si la première année est embolismique, elle a treize mois et le Kaddich se termine avant l’azkara. Le calculateur signale la première année par une remarque.</p>
  <h3>Une liste pour toute la famille</h3>
  <p>Une famille a souvent plusieurs dates à retenir : parents, grands-parents, parfois frères, sœurs, oncles et tantes. Au lieu de les chercher chaque année dans un calendrier, ajoutez chaque nom une fois. La liste se classe selon la prochaine azkara, et les noms de la semaine à venir sont mis en évidence. « Tout ajouter au calendrier » place d’un coup les cinq prochaines azkarot de chaque personne dans votre agenda. Tout est gardé sur votre appareil, sans inscription ni serveur.</p>
  <h3>Pourquoi la date civile change</h3>
  <p>Les mois hébraïques suivent la lune : une année hébraïque de douze mois est plus courte d’environ 11 jours qu’une année solaire. Pour que Pessa’h reste au printemps, sept années sur dix-neuf reçoivent un treizième mois, Adar II. Résultat : l’azkara tombe toujours à la même date hébraïque, mais dans le calendrier civil elle recule d’environ 11 jours après une année ordinaire et avance d’environ 19 jours après une année embolismique. Pour convertir une autre date, utilisez le <a href="/kodesh/taarich-ivri/en/">convertisseur de date hébraïque</a> (en anglais).</p>
  <h3>Autres outils juifs gratuits</h3>
  <p><a href="/kodesh/zmanim/fr/">Zmanim</a>, <a href="/kodesh/shabat/fr/">horaires de Chabbat</a>, <a href="/mohel/fr/madrich/">guide de la brit mila</a> et <a href="/kodesh/mohalim/fr/">outils pour le mohel</a>. En anglais : <a href="/kodesh/taarich-ivri/en/hebrew-birthday/">l’anniversaire hébraïque</a> (en anglais) et <a href="/kodesh/luach-ivri/en/holidays/">les fêtes juives 2026 et 2027</a> (en anglais). En hébreu, le même calculateur est sur la page <a href="/kodesh/yahrzeit/" hreflang="he" lang="he">מחשבון אזכרה</a> (en hébreu).</p>
  <h3>Gratuit, sans inscription ni publicité</h3>
  <p>Le calculateur ne coûte rien : sans limite, sans inscription et sans publicité, et rien de ce que vous saisissez n’est envoyé. Le site est un projet de bienfaisance, sans but lucratif. S’il vous a aidé, envoyez-le à votre famille.</p>
</section>
<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">
  <h2 id="seo-faq-h">Questions et réponses</h2>
{{FAQ}}
</section>
<!--/seo-txt-->`;
  build('kodesh/yahrzeit', {
    tool: 'yahrzeit_fr', crumbs: [['Calcul hazkara', null]],
    title: 'Calcul hazkara (azkara, yahrzeit) : la date du défunt',
    description: 'Calcul hazkara gratuit : saisissez la date du décès et obtenez la date de l’azkara (yahrzeit) des 30 prochaines années et l’allumage de la bougie.',
    og_title: 'Calcul hazkara – date de l’azkara et bougie du souvenir, gratuit'
  }, faq, body);
})();
