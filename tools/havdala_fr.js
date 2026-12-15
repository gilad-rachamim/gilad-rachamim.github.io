// Havdala en français : src/pages/kodesh/havdala/fr/index.html
// Lancer : node tools/havdala_fr.js  puis  python build.py
// Hébreu mot pour mot depuis tools/data/havdala-source.json (même découpage que tools/havdala_en.py).
// La phonétique est dérivée lettre par lettre de l'hébreu vocalisé (translit ci-dessous). Aucune traduction
// française des bénédictions : Sefaria n'en propose pas. La tête (CSS) vient de la page anglaise.
// Mots-clés : ~/.claude/skills/kelim-translate/state/research/gal3-fr/havdala-fr-spec.json
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'src/pages/kodesh/havdala');

const SF = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/data/havdala-source.json'), 'utf8'))['Siddur Sefard, Motzaei Shabbat , Havdala'].text;
const NAME = 'יְהֹוָה'.normalize('NFC');
const clean = s => {
  if (s.trimStart().startsWith('<small>')) s = s.replace(/<small>[\s\S]*?<\/small>/g, '');
  return s.replace(/<[^>]+>/g, '').trim().split('יְהֹוָה').join("ה'");
};
const HE = {};
[2, 3, 4, 5, 6, 7].forEach((n, i) => { HE['h' + (i + 1)] = clean(SF[n]); });
const bare = s => s.replace(/[֑-ׇ]/g, '');
assert(bare(HE.h1).startsWith('הנה אל') && bare(HE.h6).endsWith('לחול:'), 'source changed');
Object.values(HE).forEach(v => assert(v && !v.includes('<') && !v.includes('יְהֹוָה'), 'source not clean'));

// ---------------- phonétique ----------------
const SHEVA = 'ְ', DAGESH = 'ּ', SHIN_DOT = 'ׁ', SIN_DOT = 'ׂ', HOLAM = 'ֹ';
const VOWEL = { 'ֱ': 'è', 'ֲ': 'a', 'ֳ': 'o', 'ִ': 'i', 'ֵ': 'é', 'ֶ': 'è', 'ַ': 'a', 'ָ': 'a', 'ֹ': 'o', 'ֺ': 'o', 'ֻ': 'ou', 'ׇ': 'o' };
const CONS = { 'ב': 'v', 'ג': 'g', 'ד': 'd', 'ה': 'h', 'ו': 'v', 'ז': 'z', 'ח': 'kh', 'ט': 't', 'י': 'y', 'כ': 'kh', 'ך': 'kh', 'ל': 'l', 'מ': 'm', 'ם': 'm', 'נ': 'n', 'ן': 'n', 'ס': 's', 'פ': 'f', 'ף': 'f', 'צ': 'ts', 'ץ': 'ts', 'ק': 'k', 'ר': 'r', 'ש': 'ch', 'ת': 't', 'א': '', 'ע': '' };
const HARD = { 'ב': 'b', 'כ': 'k', 'ך': 'k', 'פ': 'p' };
const QAMATS_QATAN = ['עזי', 'קראנו']; // les deux seuls mots de ce texte où le kamats se lit « o »
const isVowel = c => /[aeiouéèï]/.test(c);

function word(w) {
  if (w === "ה'") return 'A-donaï';
  if (bare(w).endsWith('יהוה')) { assert(bare(w) === 'ליהוה', w); return 'LA-donaï'; }
  const L = [];
  for (const c of w) {
    if (/[א-ת]/.test(c)) L.push({ c, m: '' });
    else if (c !== 'ֽ') { assert(L.length, w); L[L.length - 1].m += c; }
  }
  const vow = x => [...x.m].find(m => VOWEL[m]);
  let out = '', prevSheva = false;
  L.forEach((x, i) => {
    const prev = L[i - 1], next = L[i + 1], last = i === L.length - 1;
    const dag = x.m.includes(DAGESH), sheva = x.m.includes(SHEVA);
    let v = vow(x), cons = CONS[x.c];
    assert(cons !== undefined, w);
    if (dag && HARD[x.c]) cons = HARD[x.c];
    if (x.c === 'ש') cons = x.m.includes(SIN_DOT) ? 's' : 'ch';
    // la source porte un point de chin sur le second chin de « sassone » (שָׂשׂוֹן) : on lit « s », l'hébreu reste tel quel
    if (x.c === 'ש' && prev && prev.c === 'ש' && bare(w).endsWith('ששון')) cons = 's';
    // voyelles portées par le vav ; apostrophe si la syllabe précédente est déjà ouverte par un alef ou un ayin muet
    const hiatus = prev && (prev.c === 'א' || prev.c === 'ע') && !vow(prev) && isVowel(out.slice(-1)) ? "'" : '';
    if (x.c === 'ו' && dag && !v && !sheva) { out += hiatus + 'ou'; prevSheva = false; return; }
    if (x.c === 'ו' && v === HOLAM) { out += hiatus + 'o'; prevSheva = false; return; }
    // lettres muettes
    if (!v && !sheva) {
      if (x.c === 'י') { const p = prev && vow(prev); if (p === 'ַ' || p === 'ָ') out += 'ï'; else if (!(p === 'ִ' || p === 'ֵ' || p === 'ֶ')) out += 'y'; return; }
      if (x.c === 'א' || (x.c === 'ה' && last && !dag)) return;
    }
    let s = v ? VOWEL[v] : '';
    if (v === 'ָ' && QAMATS_QATAN.includes(bare(w))) s = 'o';
    // holam fondu avec le point du chin (חשֶׁךְ)
    if (!v && !sheva && next && next.c === 'ש' && next.m.includes(SHIN_DOT) && x.c === 'ח') s = 'o';
    if (sheva && !last && (i === 0 || (dag && i > 0) || prevSheva)) s = 'e';
    prevSheva = sheva && s === '';
    if (last && x.c === 'ח' && v === 'ַ') { out += 'a' + cons; return; } // patah furtif
    if ((x.c === 'א' || x.c === 'ע') && s && out) out += "'";
    if (cons === 'g' && /^[eéèi]/.test(s)) cons = 'gu';
    out += cons + s;
  });
  out = out.replace(/([aeiouéè])s(?=[aeiouéè])/g, '$1ss').replace(/n$/, 'ne');
  return out;
}

function translit(he) {
  let cap = true;
  return he.split(/\s+/).map(tok => {
    const m = tok.match(/^([\s\S]*?)([.:]*)$/);
    let t = word(m[1]);
    if (cap) t = t.charAt(0).toUpperCase() + t.slice(1);
    cap = m[2] !== '';
    return t + (m[2].includes(':') ? '.' : m[2] ? ',' : '');
  }).join(' ').replace(/,$/, '.');
}
const TR = {};
Object.keys(HE).forEach(k => { TR[k] = translit(HE[k]); });

// ---------------- page ----------------
const ty = s => s.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');
const tyHtml = s => s.replace(/>([^<]+)</g, (m, t) => '>' + ty(t) + '<');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const ROWS = [
  ['h1', 'En tenant la coupe – les versets de la délivrance', '',
    'Des versets d’Isaïe (12:2-3), des Psaumes et du livre d’Esther (8:16). Dans de nombreuses familles, on dit ensemble la phrase « ' + TR.h1.match(/LaYe[^.]*/i)[0] + ' », puis celui qui récite la répète.'],
  ['h2', 'Appeler l’attention', '',
    'Cette ligne figure dans le siddour du rite séfarade (Noussah Sefard) ; le siddour Daat du rite achkénaze ne l’a pas.'],
  ['h3', 'Bénédiction sur le vin', 'Amen', 'On tient la coupe sans boire encore : le vin se boit à la fin de la Havdala.'],
  ['h4', 'Sur les épices (bessamim)', 'Amen', 'Après la bénédiction, on respire les épices et on les fait passer autour de la table.'],
  ['h5', 'Sur la bougie', 'Amen', 'Pour cette bénédiction, on allume une bougie à plusieurs mèches, ou l’on tient deux bougies ensemble.'],
  ['h6', 'La bénédiction de la Havdala', 'Amen', 'Après cette bénédiction, celui qui a fait la Havdala boit le vin.']
];
const block = ([id, who, resp, note]) => [
  `<div class="kd-b" id="${id}">`, `<p class="kd-who">${who}</p>`,
  `<p class="kd-he" lang="he" dir="rtl">${HE[id]}</p>`,
  `<p class="kd-tr"><span class="kd-k">Dites :</span> ${esc(TR[id])}</p>`,
  `<p class="kd-note">${esc(note)}</p>`,
  resp ? `<p class="kd-resp"><span class="kd-k">Tous répondent :</span> <b>${resp}</b></p>` : '',
  '</div>'
].filter(Boolean).join('\n');

const END = TR.h6.slice(TR.h6.lastIndexOf('Baroukh')).replace(/\.$/, '');
const tail = k => { const i = TR[k].indexOf('Boré'); assert(i >= 0, k); return TR[k].slice(i).replace(/^B/, 'b').replace(/\.$/, ''); };

const FAQ = [
  ['Comment s’appelle la prière de la Havdala en français ?',
    'Elle s’appelle simplement la Havdala, mot qui signifie « séparation » ou « distinction ». Elle marque la fin du saint Chabbat et le début des six jours de travail. Cette page la donne en hébreu et en phonétique ; elle ne propose pas de traduction française du texte lui-même.'],
  ['Comment dit-on la Havdala en phonétique ?',
    'Lisez la ligne « Dites » sous chaque ligne d’hébreu : ce sont les mêmes mots en lettres latines. La dernière bénédiction se termine par « ' + END + ' ». Touchez « Phonétique seule » et « Gros caractères » pour la suivre sur le téléphone.'],
  ['Quand faire la Havdala ?',
    'Le samedi soir, une fois Chabbat terminé, quand on peut voir trois étoiles. L’heure exacte dans votre ville est sur la page des horaires de Chabbat ; suivez le rav de votre communauté pour l’heure à retenir.'],
  ['Jusqu’à quand peut-on faire la Havdala ?',
    'L’habitude est de la faire le samedi soir, à la sortie de Chabbat. Si vous l’avez oubliée ou n’avez pas pu la faire, c’est une question de halakha (loi juive) : demandez à votre rav jusqu’à quand et de quelle manière.'],
  ['De quoi a-t-on besoin pour la Havdala ?',
    'D’une coupe de vin ou de jus de raisin, d’épices odorantes comme le clou de girofle ou le myrte, et d’une bougie à plusieurs mèches, souvent une bougie de Havdala tressée. S’il vous manque quelque chose, demandez à un rav orthodoxe.'],
  ['Peut-on faire la Havdala sans vin ?',
    'Cela dépend de ce que vous avez sous la main et de l’usage de votre famille : c’est une question de halakha. Cette page ne tranche pas ; demandez à votre rav.'],
  ['Comment faire la Havdala après Yom Tov ou Kippour ?',
    'L’ordre n’est pas le même que le samedi soir. Cette page donne la Havdala de la sortie de Chabbat ; après une fête ou après Yom Kippour, utilisez le siddour de votre synagogue.'],
  ['Pourquoi regarder ses ongles pendant la Havdala ?',
    'Après la bénédiction sur la bougie, beaucoup lèvent les mains vers la flamme et regardent la lumière sur leurs ongles, pour profiter de la lumière du feu qu’ils viennent de bénir.'],
  ['Pourquoi éteindre la bougie dans le vin ?',
    'C’est un usage très répandu : après la Havdala, on verse un peu de vin dans une coupelle et on y éteint la bougie. Les usages diffèrent d’une famille à l’autre.'],
  ['Quelle différence entre Sefard et Achkénaze ?',
    'Pour la Havdala, la différence est petite : le siddour Noussah Sefard contient l’appel « ' + TR.h2.replace(/\.$/, '') + ' » avant la bénédiction sur le vin, le siddour Daat du rite achkénaze ne l’a pas. Les versets et les quatre bénédictions sont les mêmes.'],
  ['Puis-je avoir la Havdala en PDF ?',
    'Oui : touchez « Imprimer », puis choisissez « Enregistrer au format PDF » dans la fenêtre d’impression de votre téléphone ou de votre ordinateur.'],
  ['Cette page est-elle gratuite ?',
    'Oui. Sans paiement, sans inscription et sans publicité. Le site est une œuvre de bienfaisance bénévole. L’hébreu vient du siddour Torat Emet sur Sefaria (domaine public).']
];
const faqHtml = FAQ.map(([q, a]) => `  <details><summary>${ty(q)}</summary><p>${ty(a)}</p></details>`).join('\n');

const body = `
<header class="k-hero">
  <h1>Havdala : texte, phonétique et bénédictions du samedi soir</h1>
  <p class="lead">La Havdala de la sortie de Chabbat, ligne par ligne : l’hébreu avec les voyelles et, juste en dessous, la phonétique pour la dire à voix haute devant la coupe. Les versets de la délivrance et les quatre bénédictions : vin, épices, bougie et séparation.</p>
</header>

<section class="k-sec kd-box no-print" aria-labelledby="kd-view-h">
  <h2 id="kd-view-h">Choisissez l’affichage</h2>
  <div class="kd-mode" id="kd-mode" role="group" aria-label="Ce qu’il faut afficher">
    <button type="button" data-m="all" aria-pressed="true">Les deux</button>
    <button type="button" data-m="tr" aria-pressed="false">Phonétique seule</button>
    <button type="button" data-m="he" aria-pressed="false">Hébreu seul</button>
  </div>
  <div class="kd-acts">
    <button class="btn btn-gold" type="button" id="kd-big" aria-pressed="false">Gros caractères</button>
    <a class="btn btn-line" href="#" id="kd-wa" target="_blank" rel="noopener">Envoyer sur WhatsApp</a>
    <button class="btn btn-line" type="button" id="kd-print">Imprimer</button>
  </div>
</section>

<section class="k-sec" aria-labelledby="kd-txt-h">
  <h2 id="kd-txt-h">Havdala samedi soir : le texte en hébreu et en phonétique</h2>
  <p>Celui qui fait la Havdala tient de la main droite une coupe de vin pleine et dit le texte à voix haute ; ceux qui écoutent répondent Amen après chaque bénédiction.</p>
${ROWS.map(block).join('\n')}
  <p class="kd-src">Hébreu : siddour Torat Emet, rite Noussah Sefard, via Sefaria (domaine public), vérifié avec le siddour Daat, rite achkénaze (domaine public). Le Nom divin est écrit sous forme abrégée. La phonétique est tirée lettre par lettre de l’hébreu vocalisé : c’est une aide à la lecture, pas une traduction. Sefaria ne propose pas de traduction française de la Havdala, cette page n’en donne donc pas.</p>
</section>

<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Comment faire la Havdala, étape par étape</h2>
  <h3>1. Attendre la fin de Chabbat</h3>
  <p>La Havdala se dit après la sortie de Chabbat, quand trois étoiles sont visibles. L’heure change selon la ville et la saison : consultez les <a href="/kodesh/shabat/fr/">horaires de Chabbat de votre ville</a> ou demandez au rav de votre communauté.</p>
  <h3>2. Préparer le vin, les épices et la bougie havdala</h3>
  <p>Posez sur la table une coupe remplie de vin ou de jus de raisin, des épices odorantes et une bougie à plusieurs mèches. Beaucoup de familles ont un kit Havdala avec bougie tressée et boîte à épices, mais des objets simples conviennent aussi : deux bougies tenues ensemble pour que les flammes se rejoignent, et des clous de girofle de la cuisine.</p>
  <h3>3. Dire les versets et les bénédictions</h3>
  <p>La coupe en main, dites les versets de la délivrance, puis les bénédictions sur le vin, les épices et le feu, et enfin la bénédiction de la Havdala. Tout le monde répond Amen. Si c’est votre première fois, touchez « Phonétique seule » et « Gros caractères » : les mots restent lisibles sur le téléphone pendant qu’une main tient la coupe.</p>
  <h3>4. Boire le vin et éteindre la bougie</h3>
  <p>Après la bénédiction de la Havdala, celui qui l’a dite boit le vin. Beaucoup éteignent la bougie avec quelques gouttes du vin de la coupe. La nouvelle semaine commence.</p>
  <h3>Questions de halakha</h3>
  <p>Qui peut faire la Havdala pour les autres, que faire sans vin, sans épices ou sans bougie, et peut-on manger avant la Havdala : ce sont des questions de loi juive, et les usages diffèrent. Demandez à un rav orthodoxe ce qui vaut pour votre famille.</p>

  <h2>Le sens du vin, des épices et du feu</h2>
  <h3>Le vin : la joie</h3>
  <p>Chabbat commence avec le <a href="/kodesh/kiddush/en/">Kiddouch</a> (en anglais) sur une coupe de vin, et il se termine sur une coupe de vin. Les versets d’ouverture parlent de délivrance, de lumière et de joie : des mots que l’on emporte dans la semaine.</p>
  <h3>Les épices : le réconfort</h3>
  <p>La tradition enseigne que pendant Chabbat chacun reçoit une « âme supplémentaire », qui le quitte à la sortie de Chabbat. La bonne odeur des épices nous ranime et nous console à ce moment-là.</p>
  <h3>Le feu : le premier travail de la semaine</h3>
  <p>On n’allume pas de feu pendant Chabbat ; la bénédiction sur le feu se dit donc à sa sortie. La flamme allumée après Chabbat marque le début de la semaine de travail. Beaucoup lèvent les mains vers la bougie et regardent la lumière sur leurs ongles.</p>
  <h3>Séparer le saint du quotidien</h3>
  <p>La dernière bénédiction énumère ce que Dieu a séparé : le saint du profane, la lumière des ténèbres, Israël des nations, le septième jour des six jours de travail. En la disant, nous reconnaissons que tous les temps ne se valent pas et que la sainteté de Chabbat est à part.</p>

  <h2>Havdala phonétique : comment la lire</h2>
  <p>Les mots sont écrits comme on les prononce dans la plupart des synagogues en Israël, à la manière française. « kh » est le son guttural de la jota espagnole (les lettres <span lang="he" dir="rtl">ח</span> et <span lang="he" dir="rtl">כ</span>) ; « ch » se lit comme dans « chat » ; « ou » comme dans « nous » ; « gu » est toujours dur ; « h » se prononce en soufflant légèrement. Toutes les consonnes finales se prononcent et il n’y a pas de voyelle nasale : « an », « èm » se lisent « ane », « ème ». « aï » se prononce comme le mot « ail ». L’apostrophe sépare deux sons. Le Nom de Dieu est écrit avec un trait d’union (A-donaï) par respect. Dans beaucoup de communautés achkénazes, certains mots se prononcent autrement, par exemple « boroukh » au lieu de « baroukh » : les deux sont justes. Les quatre bénédictions finissent par « boré peri hagafène » (vin), « ${tail('h4')} » (épices), « ${tail('h5')} » (feu) et « hamavdil béne kodèch lekhol » (séparation).</p>

  <h2>Autres outils juifs gratuits</h2>
  <ul>
    <li><a href="/kodesh/shabat/fr/">Horaires de Chabbat</a> : allumage des bougies et sortie de Chabbat dans votre ville.</li>
    <li><a href="/kodesh/zmanim/fr/">Zmanim</a> : les horaires halakhiques du jour.</li>
    <li><a href="/kodesh/yahrzeit/fr/">Azkara (yahrzeit)</a> : la date hébraïque anniversaire d’un proche.</li>
    <li><a href="/kodesh/mohalim/fr/">Trouver un mohel</a> pour une brit mila.</li>
    <li><a href="/kodesh/birkat-hamazon/en/">Birkat Hamazon</a> (en anglais) : les actions de grâce après le repas.</li>
    <li><a href="/kodesh/parasha/en/">La paracha de la semaine</a> (en anglais).</li>
    <li><a href="/kodesh/shema-israel/en/">Le Chema Israël</a> (en anglais) et la <a href="/kodesh/tefilat-haderech/en/">prière du voyageur</a> (en anglais).</li>
  </ul>

  <h2>Questions fréquentes sur la prière Havdala</h2>
{{FAQ}}
</section>
<!--/seo-txt-->
`;

const enRaw = fs.readFileSync(path.join(DIR, 'en/index.html'), 'utf8');
const en = JSON.parse(enRaw.match(/^\s*<!--meta\s*(\{[\s\S]*?\})\s*-->/)[1]);
delete en.alt;
const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: ty(q), acceptedAnswer: { '@type': 'Answer', text: ty(a) } })) };
const head = en.head.replace('<link rel="stylesheet" href="/assets/lang-switch.css">', '')
  .replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (m, a, b) => a + JSON.stringify(ld) + b);
const meta = Object.assign(en, {
  lang: 'fr', crumb_root: 'Outils juifs', tool: 'havdala_fr',
  title: ty('Havdala : texte en hébreu, phonétique et mode d’emploi'),
  description: ty('Havdala du samedi soir : les bénédictions en hébreu avec voyelles, la phonétique, le vin, les épices et la bougie. En gros caractères, à imprimer, gratuit.'),
  og_title: ty('Havdala : hébreu et phonétique'),
  crumbs: [['Havdala', null]],
  head
});
const html = '<!--meta ' + JSON.stringify(meta, null, 1) + ' -->\n' + tyHtml(body).replace('{{FAQ}}', () => faqHtml).trim() + '\n';
fs.mkdirSync(path.join(DIR, 'fr'), { recursive: true });
fs.writeFileSync(path.join(DIR, 'fr/index.html'), html.replace(/\r?\n/g, '\r\n'), 'utf8');
Object.entries(TR).forEach(([k, v]) => console.log(k, v));
console.log('title', meta.title.length, 'desc', meta.description.length, 'faq', FAQ.length, 'words', body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length);
