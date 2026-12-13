// Page gematria en français : src/pages/kodesh/gimatria/fr/index.html
// Lancer : node tools/gimatria_fr.js  puis  python build.py
// Même moteur que la page hébraïque et anglaise : assets/kodesh-gimatria.js ; les textes passent par window.GM_L
// (lang 'fr'), et assets/gematria-en.js fournit le clavier hébreu et les phrases françaises du moteur.
// Les tableaux (noms, mots, valeurs des lettres) sont calculés ici avec la même méthode.
// Mots-clés : ~/.claude/skills/kelim-translate/state/research/gal3-fr/gimatria-fr-spec.json
'use strict';
const fs = require('fs'), path = require('path'), assert = require('assert');
const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'src/pages/kodesh/gimatria/fr');

const heSrc = fs.readFileSync(path.join(ROOT, 'src/pages/kodesh/gimatria/index.html'), 'utf8');
const heMeta = JSON.parse(heSrc.match(/<!--meta ([\s\S]*?) -->/)[1]);
const style = heMeta.head.match(/<style>[\s\S]*?<\/style>/)[0];

const LET = 'אבגדהוזחטיכלמנסעפצקרשת';
const VAL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400];
const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
const BIG = { 'ך': 500, 'ם': 600, 'ן': 700, 'ף': 800, 'ץ': 900 };
const NM = ['Aleph', 'Beth', 'Guimel', 'Daleth', 'Hé', 'Vav', 'Zayin', '‘Heth', 'Teth', 'Youd', 'Kaf', 'Lamed', 'Mem', 'Noun', 'Samekh', 'Ayin', 'Pé', 'Tsadé', 'Qouf', 'Rèch', 'Chine', 'Tav'];
const FNM = { 'ך': 'Kaf final', 'ם': 'Mem final', 'ן': 'Noun final', 'ף': 'Pé final', 'ץ': 'Tsadé final' };
const LNAME = {}; LET.split('').forEach((c, i) => { LNAME[c] = NM[i]; }); Object.assign(LNAME, FNM);
function val(ch, m) {
  if (m === 'big' && BIG[ch]) return BIG[ch];
  const i = LET.indexOf(FIN[ch] || ch); if (i < 0) return 0;
  let v = VAL[i]; if (m === 'small') while (v >= 10) v /= 10; return v;
}
const gv = (w, m = 'reg') => [...w].reduce((t, c) => t + val(c, m), 0);
function hebNum(n) {
  let s = '', r = n;
  while (r >= 400) { s += 'ת'; r -= 400; }
  if (r >= 100) { s += 'קרש'[Math.floor(r / 100) - 1]; r %= 100; }
  if (r === 15) s += 'טו'; else if (r === 16) s += 'טז';
  else { if (r >= 10) { s += 'יכלמנסעפצ'[Math.floor(r / 10) - 1]; r %= 10; } if (r) s += 'אבגדהוזחט'[r - 1]; }
  return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
}
// même ordre que assets/kodesh-tanach.txt (le moteur les retrouve par leur numéro)
const BOOKS = ['Genèse', 'Exode', 'Lévitique', 'Nombres', 'Deutéronome', 'Josué', 'Juges', 'I Samuel', 'II Samuel', 'I Rois', 'II Rois',
  'Isaïe', 'Jérémie', 'Ézéchiel', 'Osée', 'Joël', 'Amos', 'Obadia', 'Jonas', 'Michée', 'Nahoum', 'Habacuc', 'Sophonie', 'Aggée', 'Zacharie', 'Malachie',
  'Psaumes', 'Proverbes', 'Job', 'Cantique des Cantiques', 'Ruth', 'Lamentations', 'Ecclésiaste', 'Esther', 'Daniel', 'Ezra', 'Néhémie', 'I Chroniques', 'II Chroniques'];
assert.strictEqual(BOOKS.length, (fs.readFileSync(path.join(ROOT, 'assets/kodesh-tanach.txt'), 'utf8').match(/^#/gm) || []).length, 'books');

const he = s => `<span lang="he" class="gx-he">${s}</span>`;
// typographie française : espace insécable avant : ; ? ! » et après «
const nb = s => s.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« ');

const letterTbl = '<table class="iv-tbl gx-tbl"><thead><tr><th scope="col">Lettre</th><th scope="col">Nom</th><th scope="col">Standard</th><th scope="col">Petite</th></tr></thead><tbody>' +
  LET.split('').map((c, i) => `<tr><th scope="row">${he(c)}</th><td>${NM[i]}</td><td>${VAL[i]}</td><td>${val(c, 'small')}</td></tr>`).join('') +
  Object.keys(BIG).map(c => `<tr><th scope="row">${he(c)}</th><td>${FNM[c]}</td><td>${val(c)} <small>(grande : ${BIG[c]})</small></td><td>${val(c, 'small')}</td></tr>`).join('') + '</tbody></table>';

// [hébreu, phonétique, sens]
const WORDS = [['חי', '‘haï', 'vie'], ['אחד', 'é‘had', 'un'], ['אהבה', 'ahava', 'amour'], ['שלום', 'chalom', 'paix'], ['אמת', 'émet', 'vérité'],
  ['חסד', '‘hessed', 'bonté'], ['צדקה', 'tsedaka', 'charité'], ['יין', 'yayin', 'vin'], ['סוד', 'sod', 'secret'], ['תורה', 'Torah', 'la Torah'],
  ['שבת', 'Chabbat', 'le repos du septième jour'], ['ישראל', 'Israël', 'Israël'], ['משיח', 'Machia‘h', 'Messie'], ['נחש', 'na‘hach', 'serpent'], ['ציצית', 'tsitsit', 'franges'],
  ['מזל טוב', 'mazal tov', 'félicitations'], ['ירושלים', 'Yerouchalayim', 'Jérusalem'], ['ברכה', 'berakha', 'bénédiction']];
const NAMES = [['אברהם', 'Avraham (Abraham)'], ['יצחק', 'Yits‘hak (Isaac)'], ['יעקב', 'Yaakov (Jacob)'], ['שרה', 'Sarah'], ['רבקה', 'Rivka (Rébecca)'],
  ['רחל', 'Ra‘hel (Rachel)'], ['לאה', 'Léa'], ['משה', 'Moché (Moïse)'], ['אהרן', 'Aharon (Aaron)'], ['מרים', 'Myriam'], ['דוד', 'David'], ['שלמה', 'Chlomo (Salomon)'],
  ['יוסף', 'Yossef (Joseph)'], ['בנימין', 'Binyamin (Benjamin)'], ['יהודה', 'Yehouda (Juda)'], ['דניאל', 'Daniel'], ['שמואל', 'Chmouel (Samuel)'], ['אליהו', 'Éliyahou (Élie)'],
  ['אסתר', 'Esther'], ['רות', 'Ruth'], ['חנה', '‘Hanna (Anne)'], ['נח', 'Noa‘h (Noé)'], ['מיכאל', 'Mikhaël (Michel)'], ['נתן', 'Nathan']];
const wsum = (w, m) => w.split(' ').reduce((t, x) => t + gv(x, m), 0);
const rowsOf = (list, withMeaning) => list.map(r => `<tr><th scope="row"><button type="button" class="gx-try" data-w="${r[0]}">${he(r[0])}</button></th><td>${r[1]}${withMeaning ? ' – ' + r[2] : ''}</td><td><b>${wsum(r[0], 'reg')}</b></td><td>${wsum(r[0], 'big')}</td><td>${wsum(r[0], 'small')}</td></tr>`).join('');
const head5 = first => `<thead><tr><th scope="col">Hébreu</th><th scope="col">${first}</th><th scope="col">Standard</th><th scope="col">Grandes<br>finales</th><th scope="col">Petite</th></tr></thead>`;
const wordTbl = '<div class="gx-scr"><table class="iv-tbl gx-tbl">' + head5('Mot') + '<tbody>' + rowsOf(WORDS, true) + '</tbody></table></div>';
const nameTbl = '<div class="gx-scr"><table class="iv-tbl gx-tbl">' + head5('Prénom') + '<tbody>' + rowsOf(NAMES, false) + '</tbody></table></div>';

const V = w => wsum(w, 'reg');
const ex = (w, tr) => `${he(w)} (${tr}) = ${[...w.replace(/ /g, '')].map(c => val(c)).join(' + ')} = ${V(w)}`;
assert(V('יין') === V('סוד') && V('אחד') === V('אהבה') && V('משיח') === V('נחש') && V('חי') === 18 && V('אליעזר') === 318 && V('ציצית') === 600, 'gematria check failed');

const qa = [
  ['Qu’est-ce que la guématria ?', `La guématria (on écrit aussi gematria ou gématrie) est la méthode juive qui additionne la valeur numérique des lettres hébraïques d’un mot. Chaque lettre est aussi un nombre : Aleph vaut 1, Beth vaut 2, jusqu’à Tav, qui vaut 400. La guématria d’un mot est la somme de ses lettres : ${he('חי')} (‘haï, « vie ») vaut 8 + 10 = 18.`],
  ['Comment calculer la gematria ?', 'Écrivez le mot en lettres hébraïques et additionnez la valeur de chaque lettre. Avec ce calculateur, il suffit de taper le mot dans la case, ou de toucher les lettres du clavier hébreu placé en dessous. Le total s’affiche pendant la saisie, selon trois méthodes, avec la valeur de chaque lettre.'],
  ['Comment calculer la gematria d’un nom ou d’un prénom ?', 'Écrivez votre prénom en hébreu, tel qu’il figure sur votre ketouba, sur vos documents hébraïques ou sur un certificat de bar ou bat-mitsva, puis tapez-le dans la case. Si vous n’êtes pas sûr de l’orthographe, demandez à votre rav : des orthographes différentes donnent des valeurs différentes. Le tableau des prénoms de cette page donne des exemples courants.'],
  ['Quelle est la signification de gématrie ?', 'La gématrie désigne le calcul par les lettres : on rapproche des mots qui ont la même valeur pour y voir une allusion. La Michna des Pirké Avot (chapitre 3) appelle les guématriot des « desserts de la sagesse » : elles ajoutent de la saveur à l’étude sans remplacer le sens simple du texte.'],
  ['Quelle est la valeur numérique des lettres hébraïques ?', 'Aleph à Teth valent de 1 à 9, Youd à Tsadé de 10 à 90 de dix en dix, et Qouf, Rèch, Chine et Tav valent 100, 200, 300 et 400. Les cinq lettres finales (ך ם ן ף ץ) ont la même valeur que les lettres ordinaires dans la méthode standard, et de 500 à 900 dans la méthode des grandes finales.'],
  ['Quelle différence entre valeur standard, grandes finales et petite valeur ?', 'La valeur standard (mispar hekhré’hi) compte les lettres finales comme les autres. Les grandes finales (mispar gadol) poursuivent le compte après Tav : Kaf final 500, Mem final 600, Noun final 700, Pé final 800, Tsadé final 900. La petite valeur (mispar katan) supprime les zéros : Youd vaut 1, Qouf 1 et Rèch 2. Le calculateur affiche les trois.'],
  ['Pourquoi donne-t-on des multiples de 18 ?', `Parce que 18 est la guématria de ${he('חי')} (‘haï), « vie ». Un don ou un cadeau de 18, 36 ou 180 porte un souhait de vie. Beaucoup portent un pendentif « ‘Haï » pour la même raison.`],
  ['Que signifie 666 en gematria ?', `En lettres hébraïques, 666 s’écrit ${he(hebNum(666))} : Tav 400 + Rèch 200 + Samekh 60 + Vav 6. Saisissez 666 dans la case des nombres de cette page pour voir les mots et expressions du Tanakh dont les lettres font 666.`],
  ['Peut-on saisir des lettres françaises ?', 'La guématria est un système hébraïque : le résultat principal ne compte que les lettres hébraïques. Si vous tapez des lettres latines, le calculateur affiche à part la valeur simple (A = 1 à Z = 26), et vous propose le clavier hébreu pour écrire le mot en hébreu.'],
  ['Les voyelles (nikoud) comptent-elles ?', 'Non. Les points-voyelles, les signes de cantillation, le guèrech et les guerchayim sont retirés avant le calcul : vous pouvez donc coller un verset depuis un siddour ou un site de la Bible. Les espaces et les traits d’union séparent les mots ; les lettres latines et les chiffres ne sont pas comptés.'],
  ['Comment trouver des mots de même valeur ?', 'Une fois le total affiché, le calculateur cherche dans une liste de mots et de prénoms connus, puis dans tout le Tanakh, des mots seuls et des suites de mots de même valeur, avec le livre, le chapitre et le verset. Touchez un résultat pour le calculer. Les Noms de D.ieu ne sont pas affichés dans les résultats.'],
  ['Ce calculateur de guématria est-il gratuit ?', 'Oui. Il est gratuit, sans limite, sans publicité et sans inscription. Il fonctionne sur téléphone et sur ordinateur, et ce que vous tapez reste sur votre appareil.']
].map(([q, a]) => [nb(q), nb(a)]);
const faqLd = '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }) + '</script>';
const faqHtml = '<section class="k-sec seo-faq" aria-labelledby="seo-faq-h">\n  <h2 id="seo-faq-h">Guématria\u00a0: questions et réponses</h2>\n' +
  qa.map(([q, a]) => `  <details><summary>${q}</summary><p>${a}</p></details>`).join('\n') + '\n</section>';

const L = { lang: 'fr', locale: 'fr-FR', names: { reg: 'Standard', big: 'Grandes finales', small: 'Petite valeur' }, link: 'https://hakelim.com/kodesh/gimatria/fr/', key: 'gematria-fr',
  def: { t: 'שלום', m: 'reg', n: '' }, share: nb('Calculateur de gematria hébraïque gratuit, sans inscription :'), books: BOOKS, lname: LNAME };
const kb = '<div class="gx-kb no-print" id="gx-kb" dir="rtl" lang="he" role="group" aria-label="Clavier hébreu">' +
  LET.split('').map((c, i) => `<button type="button" data-k="${c}" aria-label="${NM[i]}">${c}</button>`).join('') +
  Object.keys(FNM).map(c => `<button type="button" data-k="${c}" class="gx-fin" aria-label="${FNM[c]}">${c}</button>`).join('') +
  '<button type="button" data-k=" " class="gx-sp" aria-label="Espace" lang="fr">espace</button><button type="button" data-k="bk" class="gx-bk" aria-label="Effacer la dernière lettre" lang="fr">⌫</button></div>';

// lien vers la page française si elle existe, sinon vers l’anglaise, avec la mention
const link = (p, label) => fs.existsSync(path.join(ROOT, 'src/pages', p, 'fr/index.html'))
  ? `<a href="/${p}/fr/">${label}</a>` : `<a href="/${p}/en/">${label}</a> (en anglais)`;

const meta = {
  site: 'kodesh', nav: 'rabanim', lang: 'fr', crumb_root: 'Outils juifs', tool: 'gimatria_fr', no_hub: true,
  title: nb('Gematria hébraïque : calculateur de guématria en ligne'),
  description: nb('Gematria hébraïque gratuite : tapez un mot, un prénom ou un verset, lisez sa valeur lettre par lettre et les mots de même valeur. Sans inscription.'),
  og_title: nb('Gematria : calculateur de guématria des mots et prénoms hébreux'),
  priority: '0.8',
  crumbs: [['Guématria', null]],
  head: '<link rel="stylesheet" href="/assets/seo-txt.css"><link rel="stylesheet" href="/assets/kodesh-ivri.css"><link rel="stylesheet" href="/assets/gematria-en.css">' + style + faqLd,
  foot: '<script>window.GM_L=' + JSON.stringify(L) + ';</script><script src="/assets/gematria-en.js" defer></script><script src="/assets/kodesh-gimatria.js" defer></script>'
};

const body = nb(`<header class="k-hero">
  <h1>Gematria : calculateur de guématria des mots et prénoms hébreux</h1>
  <p class="sub">Tapez ou touchez un mot, un prénom ou un verset en hébreu et voyez sa gematria au fil de la saisie : la valeur de chaque lettre, trois méthodes de calcul, et des mots et versets de même valeur. Calcul hébraïque, gratuit, sans publicité ni inscription.</p>
</header>

<div class="tool" id="gimatria">
  <section class="k-sec" aria-labelledby="gm-q" style="margin-top:.6rem">
    <label class="gm-lbl" for="gm-t" id="gm-q">Mot, prénom ou verset en hébreu</label>
    <textarea id="gm-t" dir="rtl" lang="he" rows="2" placeholder="שלום" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
    <div class="gm-tacts"><button type="button" id="gm-clear">Vider la case</button></div>
    <p class="gx-kbh no-print">Pas de clavier hébreu ? Touchez les lettres :</p>
    ${kb}
    <p class="gx-enl" id="gx-enl" hidden></p>
    <div class="gm-seg" id="gm-m" role="group" aria-label="Méthode de calcul">
      <button type="button" data-v="reg" aria-pressed="true">Standard<small>mispar hekhré’hi</small></button>
      <button type="button" data-v="big" aria-pressed="false">Grandes finales<small>ך = 500 · ץ = 900</small></button>
      <button type="button" data-v="small" aria-pressed="false">Petite<small>sans zéros · י = 1</small></button>
    </div>

    <div class="gm-res" aria-live="polite">
      <div class="lbl" id="gm-l"></div>
      <div class="big" id="gm-b"></div>
      <div class="heb" id="gm-h" lang="he"></div>
      <dl class="gm-rows">
        <div><dt>Standard (mispar hekhré’hi)</dt><dd id="gm-reg"></dd></div>
        <div><dt>Grandes finales (mispar gadol)</dt><dd id="gm-big"></dd></div>
        <div><dt>Petite (mispar katan)</dt><dd id="gm-small"></dd></div>
        <div><dt>Longueur</dt><dd id="gm-cnt"></dd></div>
      </dl>
    </div>
    <p class="gm-skip" id="gm-skip" hidden></p>
    <div class="gm-acts no-print">
      <button type="button" id="gm-copy">📋 Copier</button>
      <a href="#" id="gm-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> WhatsApp</a>
    </div>
    <div class="gm-same" id="gm-same" aria-live="polite" hidden></div>
    <ul class="gm-words" id="gm-words" aria-label="Détail lettre par lettre"></ul>
  </section>

  <section class="k-sec" aria-labelledby="gm-nh">
    <label class="gm-lbl" for="gm-n" id="gm-nh">Vous avez un nombre ? Voyez quels mots hébreux le valent</label>
    <div class="gm-nin"><input id="gm-n" type="text" inputmode="numeric" placeholder="26" autocomplete="off"></div>
    <div id="gm-nr" aria-live="polite"></div>
  </section>

  <div class="gm-note"><span>ℹ️</span><span>Tout est calculé sur votre appareil ; rien de ce que vous tapez n’est envoyé. Les voyelles, les signes de cantillation et les guillemets ne comptent pas, et une espace ou un trait d’union sépare les mots. Les mots et expressions de même valeur viennent d’une liste de prénoms et de notions et de tout le Tanakh (texte de Sefaria, domaine public). Les Noms de D.ieu ne sont pas affichés dans les résultats.</span></div>
  <div class="gm-data"><button type="button" id="gm-reset">Revenir à l’exemple</button><button type="button" data-wipe="gimatria">Effacer les données enregistrées</button></div>
</div>

<section class="k-sec" aria-labelledby="gx-lt-h" id="letter-values">
  <h2 id="gx-lt-h">Valeur numérique des lettres hébraïques</h2>
  <p class="lead2">Les 22 lettres et les 5 lettres finales avec leur valeur standard et leur petite valeur. Dans la méthode des grandes finales, les lettres finales comptent de 500 à 900.</p>
  ${letterTbl}
</section>

<section class="k-sec" aria-labelledby="gx-w-h" id="famous-words">
  <h2 id="gx-w-h">Gematria de mots hébreux célèbres</h2>
  <p class="lead2">Touchez un mot pour l’ouvrir dans le calculateur avec le détail lettre par lettre.</p>
  ${wordTbl}
</section>

<section class="k-sec" aria-labelledby="gx-n-h" id="names">
  <h2 id="gx-n-h">Gématrie : calcul du nom et du prénom</h2>
  <p class="lead2">Des prénoms hébreux courants dans leur orthographe habituelle. Une autre orthographe (par exemple avec ou sans Youd ou Vav) donne une autre valeur : vérifiez donc votre propre prénom dans le calculateur.</p>
  ${nameTbl}
</section>
<!--seo-txt-->
<section class="k-sec seo-txt" aria-labelledby="seo-h">
  <h2 id="seo-h">Qu’est-ce que la gematria hébraïque ?</h2>
  <p>La guématria (en hébreu ${he('גימטריה')}) consiste à lire les lettres hébraïques comme des nombres et à les additionner. Dans son écriture traditionnelle, l’hébreu n’a pas de chiffres à part : ce sont les lettres qui comptent, d’Aleph = 1 à Tav = 400. C’est pourquoi les dates hébraïques, les années et les numéros de chapitres s’écrivent encore avec des lettres, et pourquoi chaque mot hébreu a aussi un nombre. Par exemple : ${ex('שלום', 'chalom')}.</p>
  <p>La tradition juive voit dans ces nombres une façon de remarquer des liens entre les mots. Les sages du Talmud et du Midrach ont utilisé la guématria pour signaler des allusions dans la Torah, et des commentateurs classiques comme Rachi les citent souvent. La Michna des Pirké Avot les appelle des « desserts de la sagesse » : elles apportent de la profondeur et de la saveur à l’étude, à côté du sens simple du texte.</p>

  <h2>Calcul de la guématria : mode d’emploi</h2>
  <h3>1. Tapez ou touchez le mot hébreu</h3>
  <p>Saisissez un mot, un prénom ou un verset entier dans la case. Si votre téléphone ou votre ordinateur n’a pas de clavier hébreu, touchez les lettres du clavier affiché juste sous la case : les cinq lettres finales sont à la fin, avec une touche espace et une touche effacer. Vous pouvez aussi coller un verset avec voyelles depuis n’importe quel site de la Bible : les voyelles sont retirées automatiquement.</p>
  <h3>2. Lisez le total et le détail</h3>
  <p>Le grand nombre est la gematria selon la méthode choisie, et juste en dessous le même nombre est écrit en lettres hébraïques. Sous le total, vous voyez les trois méthodes côte à côte, le nombre de mots et de lettres, et une fiche pour chaque mot avec le nom et la valeur de chaque lettre, pour vérifier la somme vous-même.</p>
  <h3>3. Trouvez les mots de même valeur</h3>
  <p>Sous le résultat, le calculateur affiche des mots et expressions de même gématrie : d’abord des mots et prénoms connus, puis des mots seuls du Tanakh, puis des suites de mots, chacune avec son livre, son chapitre et son verset. Touchez-en une pour la calculer. Ou bien saisissez un nombre dans la seconde case pour voir quels mots hébreux le valent.</p>

  <h2>Calculateur de gematria : trois méthodes de calcul</h2>
  <h3>Valeur standard (mispar hekhré’hi)</h3>
  <p>C’est la méthode habituelle, celle que l’on désigne quand on dit simplement « guématria ». Chaque lettre a sa valeur de 1 à 400, et les lettres finales comptent comme les lettres ordinaires : le Mem final (${he('ם')}) vaut 40, comme le Mem (${he('מ')}).</p>
  <h3>Grandes finales (mispar gadol)</h3>
  <p>Ici, les cinq lettres finales poursuivent le compte après Tav : Kaf final 500, Mem final 600, Noun final 700, Pé final 800 et Tsadé final 900. Les mots sans lettre finale ont la même valeur dans les deux méthodes.</p>
  <h3>Petite valeur (mispar katan)</h3>
  <p>On supprime les zéros, chaque lettre vaut donc de 1 à 9 : Youd vaut 1, Kaf 2, Qouf 1, Rèch 2, Chine 3 et Tav 4. Cette méthode donne de petits nombres faciles à comparer.</p>

  <h2>Exemples célèbres de guématria</h2>
  <p><strong>‘Haï, la vie :</strong> ${ex('חי', '‘haï')}. C’est pourquoi l’on fait des dons et des cadeaux par multiples de 18.</p>
  <p><strong>Un et amour :</strong> ${ex('אחד', 'é‘had')}, et ${ex('אהבה', 'ahava')}. Les deux font 13.</p>
  <p><strong>Vin et secret :</strong> ${he('יין')} (yayin, vin) et ${he('סוד')} (sod, secret) valent tous deux ${V('יין')}. Le Talmud dit que lorsque le vin entre, le secret sort.</p>
  <p><strong>Éliézer et les 318 hommes :</strong> la Torah dit qu’Abraham partit en guerre avec 318 hommes ; le Talmud remarque que ${he('אליעזר')} (Éliézer, le serviteur d’Abraham) a pour guématria ${V('אליעזר')}.</p>
  <p><strong>Tsitsit et les 613 commandements :</strong> ${he('ציצית')} (tsitsit) vaut ${V('ציצית')} ; Rachi explique qu’avec les 8 fils et les 5 nœuds de chaque frange on arrive à 613, le nombre des commandements de la Torah.</p>
  <p><strong>Machia‘h et na‘hach :</strong> ${he('משיח')} (Machia‘h, Messie) et ${he('נחש')} (na‘hach, serpent) valent tous deux ${V('משיח')}, une paire souvent commentée dans l’enseignement ‘hassidique.</p>

  <h2>La guématria de votre prénom hébreu</h2>
  <p>Beaucoup cherchent la guématria de leur prénom hébreu, ou du prénom d’un bébé avant une brit mila ou l’attribution du prénom. Utilisez l’orthographe hébraïque de vos documents en hébreu. Une orthographe française n’a pas de guématria au sens juif, et un même prénom français peut s’écrire de plusieurs façons en hébreu : Michel peut s’écrire ${he('מיכאל')} (${V('מיכאל')}), et un prénom écrit avec un Youd ou un Vav en plus gagne 10 ou 6. Si vous n’êtes pas sûr de l’orthographe, demandez à votre rav.</p>

  <h2>Écrire les nombres en lettres hébraïques</h2>
  <p>La gematria fonctionne aussi dans l’autre sens : tout nombre s’écrit en lettres hébraïques en additionnant d’abord les plus grandes. 613 s’écrit ${he(hebNum(613))}, et l’année hébraïque 5787 s’écrit ${he('תשפ״ז')}, en général sans les milliers. Par usage, 15 et 16 s’écrivent ${he('טו')} et ${he('טז')} (9 + 6 et 9 + 7) au lieu de Youd-Hé et Youd-Vav, car ces lettres forment une partie du Nom de D.ieu. La case des nombres de cette page écrit chaque nombre en lettres hébraïques.</p>

  <h2>Gematria hébraïque et « gematria » en lettres latines</h2>
  <p>Certains sites proposent une « gematria anglaise » ou française, qui attribue des valeurs aux lettres de A à Z. C’est une invention moderne : la guématria classique est une tradition hébraïque, fondée sur un alphabet dont les lettres ont toujours été des nombres. Ce calculateur est un calculateur hébraïque. Si vous tapez des lettres latines, il affiche à part leur valeur simple (A = 1 à Z = 26), mais pour le sens traditionnel écrivez le mot en hébreu.</p>

  <h2>Autres outils juifs gratuits</h2>
  <p>Apprenez les lettres et leurs nombres avec ${link('kodesh/alefbet', 'le tableau de l’alphabet hébreu')}. Convertissez des dates avec ${link('kodesh/taarich-ivri', 'le convertisseur de date hébraïque')}, consultez ${link('kodesh/luach-ivri', 'le calendrier hébraïque')}, lisez ${link('kodesh/parasha', 'la paracha de la semaine')}. Voyez les <a href="/kodesh/shabat/fr/">horaires de Chabbat</a>, les <a href="/kodesh/zmanim/fr/">zmanim du jour</a> et le <a href="/kodesh/yahrzeit/fr/">calcul de la hazkara</a>. Pour la naissance d’un garçon : <a href="/mohel/fr/madrich/">le guide de la brit mila</a>. Priez avec la phonétique : ${link('kodesh/shema-israel', 'le Chema')} et ${link('kodesh/birkat-hamazon', 'le Birkat Hamazon')}. Le calculateur d’origine est <a href="/kodesh/gimatria/" hreflang="he">ici</a> (en hébreu).</p>

  <h2>Pourquoi c’est gratuit</h2>
  <p>Ce calculateur fait partie des outils de Gilad Rachamim : des outils simples, gratuits et sans limite, sans inscription ni publicité, par désir de faire le bien (‘hessed). Tout fonctionne dans votre navigateur, et le texte que vous tapez reste sur votre appareil.</p>
</section>
`) + faqHtml + '\n<!--/seo-txt-->\n';

fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(path.join(DIR, 'index.html'), '<!--meta ' + JSON.stringify(meta, null, 2) + ' -->\n' + body.replace(/\r\n/g, '\n'), 'utf8');
console.log('gimatria fr: ok', V('שלום'), V('אליעזר'));
