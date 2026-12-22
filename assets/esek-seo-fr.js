/* בדיקת SEO לאתר (/esek/seo/) – PageSpeed Insights v5 מהדפדפן, דוח בעברית. קידומת sx-
   אין שרת שלנו: הכתובת נשלחת רק ל-Google PageSpeed Insights, וההיסטוריה נשמרת רק בדפדפן. */
(function () {
  'use strict';
  // מפתח דפדפן ציבורי, מוגבל ל-PageSpeed Insights ולכתובות hakelim.com / gilad-rachamim.github.io (לא סוד).
  var KEY = 'AIzaSyBrvmyCbWH8lnLFuRH37HLTiqVLqC8kdH8';
  var API = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
  var LS = 'esek-seo-v1';
  var WA = '972584049049';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('sx-form'), inp = $('sx-url'), out = $('sx-out'), msg = $('sx-msg'), go = $('sx-go');
  if (!form) return;
  var strategy = 'mobile', busy = false, last = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS) || '[]') || []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(LS, JSON.stringify(a.slice(0, 8))); } catch (e) {} }
  function used(how) { try { window.toolUsed && window.toolUsed('seo', { how: how }); } catch (e) {} }
  function d2(t) { var d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function pretty(u) { try { return decodeURI(u); } catch (e) { return u; } }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } }

  /* ---------- טקסטים בעברית לכל בדיקה ----------
     sev: 1 קריטי, 2 חשוב, 3 לשיפור. why = למה זה חשוב, fix = איך מתקנים, wix / wp = איפה זה בוויקס ובוורדפרס */
  var T = {
    'is-crawlable': [1, 'La page est bloquée pour Google (noindex)', 'Une page marquée noindex, ou bloquée par robots.txt, n’apparaîtra pas du tout sur Google. C’est parfois un reste oublié de la phase de construction.', 'Retirez la balise noindex (ainsi que X-Robots-Tag sur le serveur) de chaque page qui doit apparaître sur Google.', 'Dans les réglages SEO de la page : activez « Autoriser les moteurs de recherche à afficher la page ».', 'Réglages > Lecture : vérifiez que « Demander aux moteurs de recherche de ne pas indexer ce site » n’est pas coché, et dans le bloc Yoast / Rank Math de la page : « Autoriser l’affichage dans les résultats ».'],
    'http-status-code': [1, 'La page renvoie une erreur', 'Une page qui renvoie une erreur (4xx ou 5xx) sort de l’index de Google, et tous ceux qui y arrivent repartent.', 'Rétablissez la page, ou redirigez-la de façon permanente (301) vers la page au contenu le plus proche.', 'Réglages du site > SEO > Redirections 301.', 'L’extension Redirection ou les redirections de Rank Math.'],
    'document-title': [1, 'La page n’a pas de titre (title)', 'Le titre est le signal le plus fort pour indiquer à Google le sujet de la page, et c’est la ligne bleue dans les résultats de recherche.', 'Écrivez un titre unique de 30 à 60 caractères, qui commence par l’expression que les gens recherchent, suivie du nom de l’entreprise.', 'Menu Pages > Réglages de la page > SEO de base > « Titre de la page ».', 'Dans le bloc Yoast / Rank Math sous l’éditeur de la page > « Titre SEO ».'],
    'viewport': [1, 'La page n’est pas adaptée au téléphone', 'Google classe les sites d’après leur version mobile. Une page non adaptée au téléphone est fortement pénalisée.', 'Ajoutez <meta name="viewport" content="width=device-width, initial-scale=1"> et vérifiez que la mise en page s’adapte à l’écran.', 'Sur Wix, c’est automatique. Vérifiez l’affichage mobile dans l’éditeur.', 'Choisissez un thème responsive (presque tous les thèmes récents le sont).'],
    'meta-description': [2, 'La page n’a pas de description (meta description)', 'La description est le texte affiché sous le titre dans Google, et c’est elle qui donne envie de cliquer sur vous plutôt que sur un autre.', 'Écrivez une description de 120 à 155 caractères : l’expression recherchée, ce que l’on obtient, et un appel à l’action.', 'Réglages de la page > SEO de base > « Méta description ».', 'Dans le bloc Yoast / Rank Math > « Méta description ».'],
    'canonical': [2, 'Balise canonical incorrecte', 'La balise canonical indique à Google quelle adresse est l’« originale ». Un réglage erroné lui demande d’afficher une autre page à la place de celle-ci.', 'Vérifiez que la balise canonical de chaque page renvoie à l’adresse complète et propre de cette même page, en https.', 'Réglages de la page > SEO > Avancé > « URL canonique ».', 'Dans le bloc Yoast / Rank Math > Avancé > « URL canonique ».'],
    'robots-txt': [2, 'Fichier robots.txt non valide', 'Google lit ce fichier avant chaque exploration. Une ligne erronée peut bloquer des parties du site.', 'Ouvrez /robots.txt et corrigez les lignes signalées par l’analyse. Vérifiez qu’il n’y a pas de "Disallow: /" pour tout le site.', 'Réglages du site > SEO > éditeur robots.txt.', 'Yoast > Outils > Éditeur de fichiers, ou Rank Math > Réglages généraux > robots.txt.'],
    'crawlable-anchors': [2, 'Des liens que Google ne peut pas suivre', 'Google découvre les pages grâce aux liens ordinaires (<a href>). Les boutons qui ne fonctionnent qu’avec du code JavaScript ne lui ouvrent aucun passage.', 'Transformez chaque lien en balise <a> avec un vrai href vers l’adresse de la page.', 'Pour les boutons : choisissez « Lien vers une page » au lieu d’une action.', 'Vérifiez les boutons des extensions et les menus construits en JavaScript.'],
    'hreflang': [3, 'Déclaration des langues (hreflang) incorrecte', 'Sur un site en plusieurs langues, hreflang indique à Google quelle version montrer à quel public. Une erreur fait afficher la mauvaise langue.', 'Corrigez les codes de langue (he, en) et vérifiez que chaque version renvoie à toutes les autres.', 'Wix Multilingual le configure automatiquement.', 'L’extension WPML / Polylang le configure automatiquement.'],
    'link-text': [3, 'Liens au texte peu clair (« cliquez ici »)', 'Le texte d’un lien indique à Google et aux visiteurs où il mène. « Cliquez ici » ne dit rien.', 'Écrivez dans le lien ce que contient la page visée : « Nos tarifs », « Comment venir ».', '', ''],
    'image-alt': [3, 'Images sans texte alternatif (alt)', 'Google ne voit pas les images. Le texte alt les décrit, apporte des visites depuis la recherche d’images et est nécessaire à l’accessibilité.', 'Donnez à chaque image un texte alt court qui la décrit (sans y entasser des mots-clés).', 'Cliquez sur l’image > Réglages > « Que voit-on sur l’image ? ».', 'Médiathèque > l’image > « Texte alternatif ».'],
    'font-size': [3, 'Texte trop petit à lire sur téléphone', 'Un texte de moins de 12 pixels est difficile à lire sur téléphone, et les gens s’en vont.', 'Une taille de police d’au moins 16 pixels pour le texte courant.', '', ''],
    'tap-targets': [3, 'Boutons trop serrés sur téléphone', 'Des boutons petits et collés provoquent des clics par erreur.', 'Des boutons d’au moins 48 pixels, avec un espace entre eux.', '', ''],
    'structured-data': [3, 'Données structurées (Schema)', 'Schema aide Google à comprendre une entreprise, un produit ou un article.', 'Ajoutez un JSON-LD adapté et testez-le avec le Rich Results Test.', '', '']
  };
  /* ביצועים: מפתח בלי הסיומת -insight (Lighthouse 13 החליף חלק מהבדיקות ב"תובנות") */
  var P = {
    'render-blocking': ['Fichiers qui bloquent l’affichage de la page', 'Le navigateur attend les fichiers CSS et JavaScript avant d’afficher quoi que ce soit.', 'Chargez les scripts avec defer, et ne gardez en tête de page que le CSS indispensable.'],
    'render-blocking-resources': ['Fichiers qui bloquent l’affichage de la page', 'Le navigateur attend les fichiers CSS et JavaScript avant d’afficher quoi que ce soit.', 'Chargez les scripts avec defer, et ne gardez en tête de page que le CSS indispensable.'],
    'image-delivery': ['Images trop lourdes', 'Les images représentent généralement l’essentiel du poids de la page, et cela se sent beaucoup sur téléphone.', 'Réduisez les images à leur taille d’affichage, enregistrez-les en WebP ou AVIF et compressez-les.'],
    'uses-optimized-images': ['Images non compressées', 'Les images représentent généralement l’essentiel du poids de la page.', 'Compressez les images (avec Squoosh, par exemple) avant de les mettre en ligne.'],
    'modern-image-formats': ['Images dans un ancien format', 'WebP et AVIF pèsent beaucoup moins que JPG et PNG à qualité égale.', 'Enregistrez les images en WebP.'],
    'uses-responsive-images': ['Images plus grandes que leur emplacement', 'Le téléphone télécharge une image énorme pour l’afficher en petit.', 'Mettez en ligne des images à leur taille d’affichage, ou utilisez srcset.'],
    'offscreen-images': ['Images chargées avant d’être utiles', 'Les images du bas de page se chargent immédiatement et ralentissent ce que l’on voit en haut.', 'Ajoutez loading="lazy" aux images qui ne sont pas en haut de page.'],
    'document-latency': ['Le serveur répond lentement', 'Tout le reste attend la première réponse du serveur.', 'Cache, CDN et meilleur hébergement. Sur WordPress : une extension de cache.'],
    'server-response-time': ['Le serveur répond lentement', 'Tout le reste attend la première réponse du serveur.', 'Cache, CDN et meilleur hébergement. Sur WordPress : une extension de cache.'],
    'unused-javascript': ['Code JavaScript inutilisé', 'Le téléphone télécharge et analyse du code qui ne sert à rien sur cette page.', 'Retirez les extensions et scripts superflus, et ne chargez le code que sur les pages qui en ont besoin.'],
    'unused-css-rules': ['Code CSS inutilisé', 'De gros fichiers de style retardent l’affichage de la page.', 'Retirez le CSS superflu du thème et des extensions.'],
    'cache': ['Fichiers sans durée de cache', 'Un visiteur qui revient télécharge à nouveau tous les fichiers.', 'Définissez un Cache-Control long pour les images, le CSS et le JavaScript.'],
    'uses-long-cache-ttl': ['Fichiers sans durée de cache', 'Un visiteur qui revient télécharge à nouveau tous les fichiers.', 'Définissez un Cache-Control long pour les images, le CSS et le JavaScript.'],
    'lcp-discovery': ['L’image principale est découverte trop tard', 'Le plus gros élément du premier écran (LCP) doit se charger en premier.', 'Ne mettez pas loading="lazy" sur l’image principale, et ajoutez-lui fetchpriority="high".'],
    'lcp-lazy-loaded': ['L’image principale est chargée en différé', 'L’image la plus importante du premier écran doit attendre.', 'Retirez loading="lazy" de l’image principale.'],
    'cls-culprits': ['Des éléments qui sautent pendant le chargement', 'Quand le contenu bouge pendant le chargement, les gens cliquent au mauvais endroit.', 'Donnez à l’avance une largeur et une hauteur fixes aux images et aux publicités.'],
    'unsized-images': ['Images sans largeur ni hauteur', 'Sans dimensions définies à l’avance, le contenu saute au moment où l’image se charge.', 'Ajoutez width et height à chaque image.'],
    'third-parties': ['Scripts tiers', 'Les chats, pixels et widgets ralentissent la page.', 'Ne gardez que ce qui est vraiment nécessaire, et chargez-le après la page.'],
    'third-party-summary': ['Scripts tiers', 'Les chats, pixels et widgets ralentissent la page.', 'Ne gardez que ce qui est vraiment nécessaire, et chargez-le après la page.'],
    'font-display': ['Polices qui masquent le texte', 'Le texte n’apparaît pas tant que la police n’est pas chargée.', 'Ajoutez font-display: swap aux polices.'],
    'dom-size': ['Page contenant trop d’éléments', 'Une page énorme (créée avec un constructeur de pages, par exemple) est lourde pour un téléphone.', 'Simplifiez la structure de la page et retirez les éléments masqués.'],
    'uses-text-compression': ['Fichiers non compressés', 'Les fichiers texte sont envoyés sans gzip ni brotli.', 'Activez la compression sur le serveur ou le CDN.'],
    'redirects': ['Redirections inutiles', 'Chaque redirection ajoute une attente avant que la page ne commence à se charger.', 'Liez directement à l’adresse finale.'],
    'legacy-javascript': ['Code JavaScript ancien', 'Le code écrit pour les anciens navigateurs est plus lourd.', 'Mettez à jour les extensions, ou compilez le code pour les navigateurs modernes.'],
    'total-byte-weight': ['La page est très lourde', 'Un gros téléchargement ralentit et coûte aux visiteurs sur leur forfait de données.', 'Compressez les images et retirez les fichiers superflus.'],
    'mainthread-work-breakdown': ['Le téléphone peine à afficher la page', 'Beaucoup de traitement JavaScript retarde la réaction aux clics.', 'Moins de scripts et d’extensions.'],
    'bootup-time': ['Temps d’exécution du JavaScript trop long', 'Un code lourd retarde la réaction aux clics.', 'Moins de scripts, et chargez-les avec defer.']
  };
  var SEVN = { 1: 'Critique', 2: 'Important', 3: 'À améliorer' };
  var CATS = [['seo', 'SEO', 'Si la page est bien construite pour Google'], ['performance', 'Vitesse', 'La rapidité de chargement sur téléphone'], ['accessibility', 'Accessibilité', 'Si la page est facile à utiliser pour tous'], ['best-practices', 'Fiabilité et sécurité', 'Bonnes pratiques']];

  function plain(md) { return String(md || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/`/g, ''); }

  /* ---------- מתשובת PageSpeed למודל קטן ---------- */
  function model(j, url, strat) {
    var lr = j.lighthouseResult || {}, A = lr.audits || {}, C = lr.categories || {};
    var m = { url: url, final: lr.finalDisplayedUrl || lr.finalUrl || url, strategy: strat, t: Date.now(), lh: lr.lighthouseVersion || '', s: {}, issues: [], pass: [], field: null, lab: {}, shot: '', stack: [] };
    CATS.forEach(function (c) { var x = C[c[0]]; if (x && x.score != null) m.s[c[0]] = Math.round(x.score * 100); });
    ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'first-contentful-paint', 'speed-index'].forEach(function (k) {
      if (A[k]) m.lab[k] = { v: A[k].displayValue || '', sc: A[k].score };
    });
    var le = j.loadingExperience;
    if (le && le.metrics && (le.metrics.LARGEST_CONTENTFUL_PAINT_MS || le.metrics.INTERACTION_TO_NEXT_PAINT)) {
      var f = { origin: !!le.origin_fallback, all: le.overall_category || '' };
      [['lcp', 'LARGEST_CONTENTFUL_PAINT_MS'], ['inp', 'INTERACTION_TO_NEXT_PAINT'], ['cls', 'CUMULATIVE_LAYOUT_SHIFT_SCORE']].forEach(function (p) {
        var x = le.metrics[p[1]]; if (x) f[p[0]] = { p: x.percentile, c: x.category };
      });
      m.field = f;
    }
    try { m.shot = (A['final-screenshot'].details.data) || ''; } catch (e) {}
    (lr.stackPacks || []).forEach(function (s) { if (s && s.title) m.stack.push(s.title); });
    function items(a) {
      var d = a.details || {}, list = [];
      try {   // לפעמים items הוא אובייקט, או רשימה של טבלאות (type: list) – לא לתת לזה להפיל את הדוח
        var arr = Array.isArray(d.items) ? d.items : [];
        if (d.type === 'list') arr = arr.reduce(function (o, x) { return o.concat(x && Array.isArray(x.items) ? x.items : []); }, []);
        arr.slice(0, 4).forEach(function (it) {
          if (!it || typeof it !== 'object') return;
          var s = (it.node && (it.node.snippet || it.node.nodeLabel)) || it.url || (it.source && it.source.url) || it.label || '';
          if (typeof s === 'object') s = s.url || s.value || '';
          if (s) list.push(String(s).slice(0, 160));
        });
      } catch (e) {}
      return list;
    }
    var seen = {};
    function add(cat, a, sev, txt) {
      var key = cat + ':' + (txt ? txt[0] : a.id); if (seen[key]) return; seen[key] = 1;   // ישן + "תובנה" חדשה עם אותו נושא = פריט אחד
      m.issues.push({ id: a.id, cat: cat, sev: sev, ti: txt ? txt[0] : plain(a.title), why: txt ? txt[1] : '', fix: txt ? txt[2] : plain(a.description).split('. ')[0] + '.', wix: txt && txt[3] || '', wp: txt && txt[4] || '', dv: a.displayValue || '', it: items(a), lt: a.title });
    }
    function bad(a) { return a && a.score !== null && a.score < 0.9 && ['manual', 'notApplicable', 'informative', 'error'].indexOf(a.scoreDisplayMode) < 0; }
    ['seo', 'performance', 'accessibility', 'best-practices'].forEach(function (cat) {
      var c = C[cat]; if (!c) return;
      (c.auditRefs || []).forEach(function (r) { try { one(cat, r); } catch (e) {} });   // בדיקה אחת חריגה לא מפילה את הדוח
    });
    function one(cat, r) {
        var a = A[r.id]; if (!a) return;
        if (cat === 'performance') {
          if (r.group === 'metrics' || r.group === 'hidden' || r.weight > 0) return;   // מדדים מוצגים למעלה, לא כבעיות
          var sv = a.metricSavings, k0 = a.id.replace(/-insight$/, '');
          if (sv && Object.keys(sv).every(function (z) { return !sv[z]; }) && !(a.details && a.details.overallSavingsBytes > 0)) return;   // חיסכון אפסי
          if (!P[k0] && !P[a.id] && !(sv && Object.keys(sv).some(function (z) { return sv[z] > 0; }))) return;
        }
        if (bad(a)) {
          if (cat === 'seo') { var t = T[a.id]; add('seo', a, t ? t[0] : 2, t ? t.slice(1) : null); }
          else if (cat === 'performance') {
            var k = a.id.replace(/-insight$/, ''), p = P[k] || P[a.id];
            add('performance', a, (m.s.performance != null && m.s.performance < 50 && a.score < 0.5) ? 2 : 3, p ? [p[0], p[1], p[2]] : null);
          }
          else if (cat === 'accessibility') { if (a.id === 'image-alt' && T['image-alt']) add('accessibility', a, 3, T['image-alt'].slice(1)); else add('accessibility', a, 3, null); }
          else add('best-practices', a, a.id === 'is-on-https' ? 1 : 3, a.id === 'is-on-https' ? ['Le site n’est pas sécurisé (HTTPS)', 'Le navigateur affiche « Non sécurisé », et Google préfère les sites sécurisés.', 'Activez un certificat SSL et redirigez tout le http vers le https avec une redirection 301.', 'Sur Wix, c’est actif automatiquement.', 'Chez l’hébergeur : un certificat SSL gratuit (Let’s Encrypt).'] : null);
        } else if (cat === 'seo' && a.score === 1 && a.scoreDisplayMode !== 'manual') {
          m.pass.push(plain(a.title));   // ב-locale=he הכותרת של בדיקה שעברה היא הניסוח החיובי
        }
    }
    m.issues.sort(function (x, y) { var o = { seo: 0, performance: 1, accessibility: 2, 'best-practices': 3 }; return x.sev - y.sev || o[x.cat] - o[y.cat]; });
    var cnt = {};
    m.issues = m.issues.filter(function (x) { cnt[x.cat] = (cnt[x.cat] || 0) + 1; return x.cat === 'seo' || cnt[x.cat] <= 6; });   // לא להציף: עד 6 לכל תחום מלבד SEO
    return m;
  }

  /* ---------- תצוגה ---------- */
  function band(v) { return v == null ? 'na' : v >= 90 ? 'ok' : v >= 50 ? 'mid' : 'bad'; }
  function ring(v, name, sub) {
    var r = 34, c = 2 * Math.PI * r, off = c * (1 - (v || 0) / 100);
    return '<div class="sx-ring sx-' + band(v) + '"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="' + r + '" class="sx-rbg"/><circle cx="40" cy="40" r="' + r + '" class="sx-rfg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + (v == null ? '–' : v) + '</b><span>' + esc(name) + '</span><small>' + esc(sub) + '</small></div>';
  }
  var FCAT = { FAST: ['Bon', 'ok'], AVERAGE: ['À améliorer', 'mid'], SLOW: ['Lent', 'bad'] };
  function fieldRow(name, val, c, what) {
    var x = FCAT[c] || ['', 'na'];
    return '<li class="sx-' + x[1] + '"><b>' + esc(name) + '</b><span class="sx-v">' + esc(val) + '</span><span class="sx-c">' + esc(x[0]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function labRow(name, o, what) {
    if (!o) return '';
    var b = o.sc == null ? 'na' : o.sc >= 0.9 ? 'ok' : o.sc >= 0.5 ? 'mid' : 'bad';
    return '<li class="sx-' + b + '"><b>' + esc(name) + '</b><span class="sx-v" dir="auto">' + esc(o.v) + '</span><span class="sx-c">' + ({ ok: 'Bon', mid: 'À améliorer', bad: 'Lent', na: '' }[b]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function issueHtml(x, i) {
    var tip = '';
    if (x.wix) tip += '<p class="sx-tip"><b>Sur Wix :</b> ' + esc(x.wix) + '</p>';
    if (x.wp) tip += '<p class="sx-tip"><b>Sur WordPress :</b> ' + esc(x.wp) + '</p>';
    var its = x.it.length ? '<details class="sx-its"><summary>Où sur la page</summary><ul>' + x.it.map(function (s) { return '<li dir="ltr">' + esc(s) + '</li>'; }).join('') + '</ul></details>' : '';
    var cat = { seo: 'SEO', performance: 'Vitesse', accessibility: 'Accessibilité', 'best-practices': 'Fiabilité' }[x.cat];
    return '<li class="sx-is sx-s' + x.sev + '"><div class="sx-ih"><span class="sx-sev">' + SEVN[x.sev] + '</span><span class="sx-cat">' + cat + '</span>' + (x.dv ? '<span class="sx-dv" dir="auto">' + esc(x.dv) + '</span>' : '') + '</div>' +
      '<h4>' + (i + 1) + '. ' + esc(x.ti) + '</h4>' + (x.why ? '<p><b>Pourquoi c’est important :</b> ' + esc(x.why) + '</p>' : '') + '<p><b>Comment corriger :</b> ' + esc(x.fix) + '</p>' + tip + its + '</li>';
  }
  function render(m, demo) {
    var hist = load(), prev = null;
    hist.forEach(function (h) { if (!prev && h.url === m.url && h.strategy === m.strategy && h.t < m.t - 1000) prev = h; });
    var n1 = 0, n2 = 0, n3 = 0;
    m.issues.forEach(function (x) { if (x.sev === 1) n1++; else if (x.sev === 2) n2++; else n3++; });
    var h = '';
    if (demo) h += '<p class="sx-demo">👀 Ceci est un exemple : l’analyse de hakelim.com du' + d2(m.t) + '. Saisissez votre adresse en haut et cliquez sur « Analyser ».</p>';
    h += '<div class="sx-head"><div><h2 id="sx-rep-h">Rapport de ' + esc(host(m.final)) + '</h2><p class="sx-meta"><span dir="ltr">' + esc(pretty(m.final)) + '</span><br>' + (m.strategy === 'mobile' ? 'Sur téléphone' : 'Sur ordinateur') + ' · ' + d2(m.t) + (m.stack.length ? ' · construit avec' + esc(m.stack.join(', ')) : '') + '</p></div>' +
      (m.shot ? '<img class="sx-shot" src="' + m.shot + '" alt="Capture d’écran de la page ' + esc(host(m.final)) + ' telle que Google l’a vue">' : '') + '</div>';
    h += '<div class="sx-rings">' + CATS.map(function (c) { return ring(m.s[c[0]], c[1], c[2]); }).join('') + '</div>';
    if (prev && prev.s) {
      var dd = CATS.map(function (c) { var a = m.s[c[0]], b = prev.s[c[0]]; if (a == null || b == null || a === b) return ''; return '<span class="' + (a > b ? 'up' : 'dn') + '">' + c[1] + ' ' + (a > b ? '▲' : '▼') + Math.abs(a - b) + '</span>'; }).join('');
      if (dd) h += '<p class="sx-delta">Par rapport à l’analyse précédente (' + d2(prev.t) + '): ' + dd + '</p>';
    }
    h += '<p class="sx-sum">' + (m.issues.length ? 'Nous avons trouvé <b>' + m.issues.length + '</b> points à corriger : ' + [n1 ? n1 + ' critiques' : '', n2 ? n2 + ' importants' : '', n3 ? n3 + ' à améliorer' : ''].filter(Boolean).join(', ') + '. L’ordre ci-dessous est l’ordre de travail : de haut en bas.' : 'Les tests de Google n’ont trouvé aucun problème sur cette page. Bravo !') + '</p>';
    // מהירות לפי גוגל
    h += '<h3>Vitesse : ce que Google mesure (Core Web Vitals)</h3>';
    if (m.field && (m.field.lcp || m.field.inp)) {
      h += '<p class="sx-note">Données de visiteurs réels sur Chrome, 28 derniers jours' + (m.field.origin ? ' (pour l’ensemble du site, les données sont insuffisantes pour cette page seule)' : '') + '. Google les prend en compte dans l’expérience de page.</p><ul class="sx-cwv">' +
        (m.field.lcp ? fieldRow('LCP – chargement du contenu principal', (m.field.lcp.p / 1000).toFixed(1) + ' s', m.field.lcp.c, 'Bon : jusqu’à 2,5 secondes') : '') +
        (m.field.inp ? fieldRow('INP – réaction au clic', m.field.inp.p + ' ms', m.field.inp.c, 'Bon : jusqu’à 200 millisecondes') : '') +
        (m.field.cls ? fieldRow('CLS – sauts de mise en page', (m.field.cls.p / 100).toFixed(2), m.field.cls.c, 'Bon : jusqu’à 0,1') : '') + '</ul>';
    } else {
      h += '<p class="sx-note">Il n’y a pas encore assez de visiteurs sur Chrome pour que Google publie des données réelles sur ce site (c’est normal pour un petit site). Voici les mesures en laboratoire de Google, ' + (m.strategy === 'mobile' ? 'sur un téléphone moyen en réseau mobile' : 'Sur ordinateur') + ':</p>';
    }
    if (m.field && (m.field.lcp || m.field.inp)) h += '<p class="sx-note"><b>Et en laboratoire chez Google</b> (téléphone moyen sur un réseau mobile lent, les chiffres ici sont donc en général plus élevés) :</p>';
    h += '<ul class="sx-cwv sx-lab">' + labRow('LCP – chargement du contenu principal', m.lab['largest-contentful-paint'], 'Bon : jusqu’à 2,5 secondes') + labRow('CLS – sauts de mise en page', m.lab['cumulative-layout-shift'], 'Bon : jusqu’à 0,1') + labRow('TBT – durée pendant laquelle la page est « bloquée »', m.lab['total-blocking-time'], 'Lié à la réaction aux clics. Bon : jusqu’à 200 ms') + labRow('FCP – premier élément affiché à l’écran', m.lab['first-contentful-paint'], 'Bon : jusqu’à 1,8 seconde') + '</ul>';
    // רשימת התיקונים
    if (m.issues.length) h += '<h3>Quoi corriger, par ordre d’importance</h3><ol class="sx-list">' + m.issues.map(issueHtml).join('') + '</ol>';
    if (m.pass.length) h += '<details class="sx-pass"><summary>✓ Ce qui est déjà correct en SEO (' + m.pass.length + ')</summary><ul>' + m.pass.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></details>';
    h += '<div class="sx-limits"><h3>Ce que cette analyse ne vérifie pas</h3><p>Elle examine une seule page, sur le plan technique, avec les outils de Google. Elle ne vérifie pas ce que les gens recherchent dans votre domaine, qui apparaît avant vous sur Google et pourquoi, si le site a assez de contenu, ni qui fait des liens vers vous. C’est là que se joue l’essentiel de l’écart entre la dixième et la première place. <a class="gold" href="#sx-partner-h">C’est là que Gilad Rachamim peut vous aider</a>.</p></div>';
    h += '<div class="sx-acts no-print"><a class="btn btn-gold" id="sx-share" href="#" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Envoyer le résultat</a><button class="btn btn-line" type="button" id="sx-print">Imprimer / enregistrer en PDF</button><button class="btn btn-line" type="button" id="sx-again">Analyser une autre page</button></div>';
    out.innerHTML = h; out.hidden = false;
    var link = location.origin + '/esek/seo/?url=' + encodeURIComponent(m.url) + (m.strategy === 'desktop' ? '&d=1' : '');
    var txt = 'J’ai analysé ' + host(m.final) + ' avec un audit SEO gratuit en français : SEO ' + (m.s.seo != null ? m.s.seo : '–') + ', vitesse ' + (m.s.performance != null ? m.s.performance : '–') + ', accessibilité ' + (m.s.accessibility != null ? m.s.accessibility : '–') + '. Analysez aussi votre site :\n' + link;
    $('sx-share').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    $('sx-share').onclick = function () { used('wa'); };
    $('sx-print').onclick = function () { used('print'); window.print(); };
    $('sx-again').onclick = function () { inp.value = ''; inp.focus(); window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); };
    partnerLinks(demo ? '' : m.final);
  }

  function hist() {
    var a = load(), box = $('sx-hist');
    if (!box) return;
    if (!a.length) { box.hidden = true; return; }
    box.hidden = false;
    $('sx-hlist').innerHTML = a.map(function (h, i) {
      return '<li><button type="button" data-i="' + i + '"><b dir="ltr">' + esc(host(h.url)) + '</b><span>' + (h.strategy === 'mobile' ? 'Téléphone' : 'Ordinateur') + ' · ' + d2(h.t) + ' · SEO ' + (h.s.seo != null ? h.s.seo : '–') + ' · vitesse ' + (h.s.performance != null ? h.s.performance : '–') + '</span></button></li>';
    }).join('');
  }
  $('sx-hlist') && $('sx-hlist').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return;
    var h = load()[+b.getAttribute('data-i')]; if (!h) return;
    inp.value = h.url; setStrat(h.strategy); run();
  });
  $('sx-hclear') && $('sx-hclear').addEventListener('click', function () { save([]); try { localStorage.removeItem(LS); } catch (e) {} hist(); });

  function partnerLinks(u) {
    document.querySelectorAll('[data-sx-tier]').forEach(function (a) {
      var t = 'Bonjour Gilad Rachamim, ' + a.getAttribute('data-sx-tier') + (u ? '\nMon site : ' + u : '');
      a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
    });
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-sx-tier]'); if (a) used('partner'); });

  /* ---------- בדיקה ---------- */
  function norm(v) {
    v = String(v || '').trim().replace(/^[\s"'<]+|[\s"'>]+$/g, '');
    if (!v) return '';
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v.replace(/^\/+/, '');
    try {
      var u = new URL(v);
      if (!/\./.test(u.hostname) || /^(localhost|127\.|10\.|192\.168\.)/.test(u.hostname)) return '';
      return u.href;
    } catch (e) { return ''; }
  }
  var STEPS = ['Envoi de l’adresse à Google…', 'Google ouvre la page sur un téléphone virtuel…', 'Mesure de la vitesse de chargement…', 'Vérification du titre, de la description et des liens…', 'Vérification de l’accessibilité et de la sécurité…', 'Mise en forme du rapport en français…', 'Encore un instant. Les sites lourds peuvent prendre jusqu’à une minute…'];
  function setStrat(s) {
    strategy = s === 'desktop' ? 'desktop' : 'mobile';
    document.querySelectorAll('#sx-strat button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-s') === strategy)); });
  }
  document.querySelectorAll('#sx-strat button').forEach(function (b) { b.addEventListener('click', function () { setStrat(b.getAttribute('data-s')); }); });

  function fail(code, text, url) {
    var m = 'L’analyse a échoué.';
    if (code === 429) m = 'Trop d’analyses en ce moment (limite fixée par Google). Réessayez dans une minute.';
    else if (/FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS|NO_FCP|unreachable/i.test(text)) m = 'Google n’a pas réussi à ouvrir la page. Vérifiez que l’adresse est correcte et que le site s’affiche dans le navigateur.';
    else if (/NOT_HTML/i.test(text)) m = 'L’adresse ne mène pas à une page web (peut-être un fichier ou une image).';
    else if (/timeout|abort/i.test(text)) m = 'La page a mis trop de temps à se charger chez Google.';
    msg.innerHTML = esc(m) + ' <a class="gold" href="https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(url) + '&form_factor=' + strategy + '" target="_blank" rel="noopener">Vérifier directement dans PageSpeed de Google</a>, ou <a class="gold" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Bonjour Gilad Rachamim, l’analyse sur le site des outils n’a pas réussi à examiner mon site et j’aimerais de l’aide : ' + url) + '" target="_blank" rel="noopener">Écrire à Gilad Rachamim</a>.';
  }
  function run() {
    if (busy) return;
    var url = norm(inp.value);
    if (!url) { msg.textContent = 'Il faut l’adresse d’un site, par exemple : example.co.il'; inp.focus(); return; }
    inp.value = url; busy = true; go.disabled = true; msg.textContent = '';
    var prog = $('sx-prog'), i = 0;
    prog.hidden = false; $('sx-step').textContent = STEPS[0];
    var tick = setInterval(function () { i = Math.min(i + 1, STEPS.length - 1); $('sx-step').textContent = STEPS[i]; }, 6000);
    var q = API + '?url=' + encodeURIComponent(url) + '&strategy=' + strategy + '&locale=he&category=SEO&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES' + (KEY ? '&key=' + KEY : '');
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { ctl && ctl.abort(); }, 120000);
    used('check');
    fetch(q, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      return r.json().then(function (j) { return { st: r.status, j: j }; });
    }).then(function (x) {
      if (x.st !== 200 || !x.j.lighthouseResult) { fail(x.st, (x.j.error && x.j.error.message) || '', url); return; }
      var m = model(x.j, url, strategy), a = load();
      a.unshift({ url: m.url, strategy: m.strategy, t: m.t, s: m.s, n: m.issues.length });
      render(m, false);
      save(a); hist(); last = m;
      try { history.replaceState(null, '', location.pathname + '?url=' + encodeURIComponent(url) + (strategy === 'desktop' ? '&d=1' : '')); } catch (e) {}
      var t = $('sx-rep-h'); if (t) { t.setAttribute('tabindex', '-1'); window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); t.focus({ preventScroll: true }); }
    }).catch(function (e) { fail(0, String(e && (e.name + e.message)), url); })
      .then(function () { clearInterval(tick); clearTimeout(to); prog.hidden = true; busy = false; go.disabled = false; });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); run(); });

  /* ---------- כניסה לדף ---------- */
  hist(); partnerLinks('');
  var qs = new URLSearchParams(location.search), qu = qs.get('url');
  if (qs.get('d') === '1') setStrat('desktop');
  if (qu) { inp.value = qu; run(); }
  else {
    var dm = $('sx-demo-data');
    if (dm) { try { render(JSON.parse(dm.textContent), true); } catch (e) {} }
  }
  window.__sxModel = model; window.__sxRender = render; // לבדיקות
})();
