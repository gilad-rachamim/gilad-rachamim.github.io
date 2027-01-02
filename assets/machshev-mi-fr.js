// זיהוי מספר טלפון (/kelim/machshev/mi-mitkasher/).
// הכול רץ בדפדפן: המספר לא נשלח לשום מקום. רק בלחיצה על כפתור חיפוש הוא נפתח בווטסאפ / טלגרם / גוגל.
// המנוע (MI.check) כתוב כך שאפשר לטעון אותו גם ב-node (module.exports בסוף) – לבוט.
(function (root) {
  'use strict';

  var MOBILE = { '50': 'Pelephone', '51': 'We4G (Xphone)', '52': 'Cellcom', '53': 'Hot Mobile', '54': 'Partner', '55': 'Petit opérateur (Rami Levy, Hot, etc.)', '58': 'Golan Telecom' };
  var PAL = { '56': 'Ooredoo (réseau palestinien)', '59': 'Jawwal (réseau palestinien)' };
  var AREA = { '2': 'Jérusalem et environs', '3': 'Tel-Aviv et le Goush Dan', '4': 'Haïfa et le Nord', '8': 'Le Sud et la Shefela', '9': 'Le Sharon' };
  var SHORT = { '100': 'Police', '101': 'Magen David Adom (secours médicaux)', '102': 'Pompiers et secours', '103': 'Compagnie d\'électricité', '104': 'Commandement du front intérieur', '105': 'Centre de protection des enfants en ligne', '106': 'Centre d\'appels municipal' };
  var CC = {
    '1': 'États-Unis / Canada', '7': 'Russie / Kazakhstan', '20': 'Égypte', '27': 'Afrique du Sud', '30': 'Grèce', '31': 'Pays-Bas', '32': 'Belgique', '33': 'France', '34': 'Espagne', '36': 'Hongrie', '39': 'Italie',
    '40': 'Roumanie', '41': 'Suisse', '43': 'Autriche', '44': 'Royaume-Uni', '45': 'Danemark', '46': 'Suède', '47': 'Norvège', '48': 'Pologne', '49': 'Allemagne',
    '51': 'Pérou', '52': 'Mexique', '54': 'Argentine', '55': 'Brésil', '56': 'Chili', '57': 'Colombie', '58': 'Venezuela', '60': 'Malaisie', '61': 'Australie', '62': 'Indonésie', '63': 'Philippines', '64': 'Nouvelle-Zélande', '65': 'Singapour', '66': 'Thaïlande',
    '81': 'Japon', '82': 'Corée du Sud', '84': 'Vietnam', '86': 'Chine', '90': 'Turquie', '91': 'Inde', '92': 'Pakistan', '93': 'Afghanistan', '94': 'Sri Lanka', '95': 'Birmanie', '98': 'Iran',
    '212': 'Maroc', '213': 'Algérie', '216': 'Tunisie', '218': 'Libye', '220': 'Gambie', '221': 'Sénégal', '222': 'Mauritanie', '223': 'Mali', '224': 'Guinée', '225': 'Côte d\'Ivoire', '226': 'Burkina Faso', '227': 'Niger', '228': 'Togo', '229': 'Bénin',
    '231': 'Liberia', '232': 'Sierra Leone', '233': 'Ghana', '234': 'Nigeria', '235': 'Tchad', '237': 'Cameroun', '241': 'Gabon', '242': 'Congo', '243': 'République démocratique du Congo', '247': 'Île de l\'Ascension', '249': 'Soudan', '251': 'Éthiopie', '252': 'Somalie', '254': 'Kenya', '255': 'Tanzanie', '256': 'Ouganda', '260': 'Zambie', '263': 'Zimbabwe', '269': 'Comores',
    '351': 'Portugal', '352': 'Luxembourg', '353': 'Irlande', '355': 'Albanie', '356': 'Malte', '357': 'Chypre', '358': 'Finlande', '359': 'Bulgarie', '370': 'Lituanie', '371': 'Lettonie', '372': 'Estonie', '373': 'Moldavie', '374': 'Arménie', '375': 'Biélorussie', '380': 'Ukraine', '381': 'Serbie', '385': 'Croatie', '386': 'Slovénie',
    '420': 'Tchéquie', '421': 'Slovaquie', '852': 'Hong Kong', '855': 'Cambodge', '880': 'Bangladesh', '881': 'Téléphone satellite', '882': 'Réseau international spécial', '883': 'Réseau international spécial',
    '960': 'Maldives', '961': 'Liban', '962': 'Jordanie', '963': 'Syrie', '964': 'Irak', '965': 'Koweït', '966': 'Arabie saoudite', '967': 'Yémen', '968': 'Oman', '970': 'Autorité palestinienne', '971': 'Émirats arabes unis', '973': 'Bahreïn', '974': 'Qatar', '976': 'Mongolie', '977': 'Népal', '992': 'Tadjikistan', '993': 'Turkménistan', '994': 'Azerbaïdjan', '995': 'Géorgie', '996': 'Kirghizistan', '998': 'Ouzbékistan'
  };
  // מדינות ורשתות שמוכרות בעוקץ "צלצול אחד" (מחזירים שיחה ומשלמים הרבה)
  var WANGIRI = ['216', '222', '224', '225', '231', '232', '234', '247', '252', '269', '881', '882', '883', '243', '237', '373', '355'];
  // קידומות אזור בצפון אמריקה שנראות כמו ארה"ב אבל הן איים בקריביים (שיחה בתשלום גבוה)
  var CARIB = { '268': 'Antigua', '284': 'Îles Vierges britanniques', '345': 'Îles Caïmans', '441': 'Bermudes', '473': 'Grenade', '649': 'Îles Turques-et-Caïques', '664': 'Montserrat', '758': 'Sainte-Lucie', '767': 'Dominique', '784': 'Saint-Vincent', '809': 'République dominicaine', '829': 'République dominicaine', '849': 'République dominicaine', '868': 'Trinité-et-Tobago', '869': 'Saint-Kitts', '876': 'Jamaïque' };

  function fmtIL(d) { // d = מספר מקומי עם 0
    if (/^05\d{8}$/.test(d) || /^07\d{8}$/.test(d)) return d.slice(0, 3) + '-' + d.slice(3);
    if (/^0[2-489]\d{7}$/.test(d)) return d.slice(0, 2) + '-' + d.slice(2);
    if (/^1\d{9}$/.test(d)) return d.slice(0, 1) + '-' + d.slice(1, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7);
    return d;
  }

  // מקבל כל צורה של מספר, מחזיר אובייקט עם סוג, הסבר, רמת אזהרה וקישורי חיפוש
  function check(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    var star = /^\*\s*\d{3,5}$/.test(s.replace(/[\s-]/g, ''));
    var plus = /^\s*(\+|00)/.test(s);
    var digits = s.replace(/\D/g, '');
    if (/^\s*00/.test(s)) digits = digits.slice(2);
    if (!digits) return null;
    var r = { input: s, facts: [], level: 'ok', levelText: 'Aucun signe d\'alerte trouvé', intl: '', local: '', display: '', kind: '', country: 'Israël', israeli: true };
    function warn(t) { warnOn(r, t); }
    function bad(t) { badOn(r, t); }

    if (star) {
      var n = s.replace(/\D/g, '');
      r.kind = 'Numéro étoile d\'entreprise';
      r.display = '*' + n; r.local = '*' + n;
      r.facts.push('Les numéros étoile (*) appartiennent en Israël à des entreprises et à des centres de service. Une recherche Google montrera à qui est le numéro.');
      return finish(r);
    }
    if (!plus && SHORT[digits]) {
      r.kind = SHORT[digits]; r.display = digits; r.local = digits;
      r.facts.push('Numéro d\'urgence et service officiel.');
      return finish(r);
    }
    // ישראלי בצורה בינלאומית
    if ((plus || digits.length >= 11) && digits.indexOf('972') === 0) { digits = '0' + digits.slice(3).replace(/^0/, ''); plus = false; }
    if (plus) return intl(r, digits);
    if (digits.length >= 8 && digits[0] !== '0' && digits[0] !== '1') digits = '0' + digits; // שכחו את ה-0

    r.local = digits; r.display = fmtIL(digits); r.intl = digits[0] === '0' ? '972' + digits.slice(1) : '';
    var p2 = digits.slice(1, 3);
    if (/^05\d{8}$/.test(digits)) {
      if (PAL[p2]) { r.kind = 'Téléphone mobile – ' + PAL[p2]; r.facts.push('Réseau mobile de l\'Autorité palestinienne.'); }
      else if (MOBILE[p2]) {
        r.kind = 'Téléphone mobile';
        r.facts.push('Attribué à l\'origine par : ' + MOBILE[p2] + '. Les gens transfèrent leur numéro d\'un opérateur à l\'autre, il est donc possible qu\'il soit aujourd\'hui chez un autre.');
        if (p2 === '55') r.facts.push('Le préfixe 055 est aussi utilisé par des opérateurs à bas prix, et une partie des centres d\'appels commerciaux le choisit.');
      } else { r.kind = 'Numéro commençant par 05'; warn('Le préfixe 0' + p2 + ' n\'est pas reconnu comme un préfixe mobile ordinaire. Le numéro est peut-être falsifié.'); }
      r.mobile = true;
    } else if (/^0[2-489]\d{7}$/.test(digits)) {
      r.kind = 'Téléphone fixe – ' + AREA[digits[1]];
      r.facts.push('Ligne d\'un domicile ou d\'une entreprise, région : ' + AREA[digits[1]] + '. Un appel d\'un numéro fixe inconnu vient le plus souvent d\'une entreprise, d\'une institution ou d\'un centre d\'appels.');
    } else if (/^07[2-9]\d{7}$/.test(digits)) {
      r.kind = 'Numéro Internet (préfixe ' + digits.slice(0, 3) + ')';
      r.facts.push('Numéro qui fonctionne via Internet, sans lien avec une région. Il est utilisé par des entreprises, des particuliers, et aussi par beaucoup de centres d\'appels et de spam.');
      warn('La plupart des appels de spam et de vente en Israël viennent de numéros de ce type. Ce n\'est pas forcément du spam, mais mieux vaut vérifier avant de rappeler.');
    } else if (/^1(800|80\d)\d{6}$/.test(digits)) {
      r.kind = 'Numéro gratuit (1-800)'; r.local = digits; r.display = fmtIL(digits);
      r.facts.push('Numéro de service d\'une entreprise. L\'appel vers ce numéro est gratuit.');
    } else if (/^1700\d{6}$/.test(digits)) {
      r.kind = 'Numéro de service (1-700)'; r.display = fmtIL(digits);
      r.facts.push('Numéro d\'une entreprise ou d\'une institution. L\'appel coûte comme un appel ordinaire.');
    } else if (/^1599\d{6}$/.test(digits)) {
      r.kind = 'Numéro professionnel (1-599)'; r.display = fmtIL(digits);
      r.facts.push('Numéro d\'une entreprise. L\'appel vers ce numéro est payant.');
    } else if (/^19(00|01|19)\d{6}$/.test(digits)) {
      r.kind = 'Numéro surtaxé (' + digits.slice(0, 4) + ')'; r.display = fmtIL(digits);
      bad('Un appel vers un tel numéro coûte bien plus qu\'un appel ordinaire. Ne rappelez pas un numéro de ce type que vous ne connaissez pas.');
    } else {
      r.kind = 'Numéro au format inhabituel'; r.display = s;
      warn('Ce numéro compte ' + digits.length + ' chiffres, contrairement à un numéro israélien ordinaire (mobile : 10 chiffres, fixe : 9). Il manque peut-être un chiffre, ou le numéro est masqué ou falsifié.');
      r.intl = '';
    }
    return finish(r);
  }

  function warnOn(r, t) { r.facts.push('⚠️ ' + t); if (r.level === 'ok') r.level = 'warn'; }
  function badOn(r, t) { r.facts.push('🚫 ' + t); r.level = 'bad'; }

  function intl(r, d) {
    function warn(t) { warnOn(r, t); }
    function bad(t) { badOn(r, t); }
    var code = '';
    for (var len = 3; len >= 1; len--) { if (CC[d.slice(0, len)]) { code = d.slice(0, len); break; } }
    r.israeli = false; r.intl = d; r.display = '+' + d; r.local = '+' + d;
    if (!code) { r.kind = 'Numéro de l\'étranger'; r.country = 'Non identifié'; warn('L\'indicatif du pays n\'est pas reconnu. Le numéro est peut-être falsifié.'); return finish(r); }
    r.country = CC[code]; r.cc = code;
    r.display = '+' + code + ' ' + d.slice(code.length);
    r.kind = 'Numéro de l\'étranger – ' + CC[code];
    if (code === '1' && CARIB[d.slice(1, 4)]) {
      r.country = CARIB[d.slice(1, 4)];
      r.kind = 'Numéro de l\'étranger – ' + r.country;
      bad('On dirait un numéro américain, mais l\'indicatif ' + d.slice(1, 4) + ' correspond à :' + r.country + '. C\'est une méthode d\'arnaque connue : on rappelle et on paie très cher.');
    } else if (WANGIRI.indexOf(code) > -1) {
      bad(CC[code] + ' : ce pays apparaît souvent dans les arnaques au « ping call » (un seul bip) : on appelle et on raccroche pour que vous rappeliez à un tarif élevé. Si vous n\'y connaissez personne, ne rappelez pas.');
    } else {
      warn('Appel de l\'étranger d\'un numéro inconnu : si on a raccroché après une seule sonnerie, ne rappelez pas. Si vous connaissez quelqu\'un dans ce pays (' + CC[code] + '), c\'est probablement cette personne.');
    }
    return finish(r);
  }

  function finish(r) {
    r.levelText = r.level === 'bad' ? 'Forte suspicion d\'arnaque ou de spam' : r.level === 'warn' ? 'Soyez prudent' : 'Aucun signe d\'alerte trouvé';
    r.links = links(r);
    return r;
  }

  function links(r) {
    var L = [], q;
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'wa', t: 'Ouvrir sur WhatsApp', d: 'Vous voyez la photo et le nom choisis par le titulaire, et pour une entreprise son nom. Aucun message n\'est envoyé.', u: 'https://wa.me/' + r.intl });
      L.push({ id: 'tg', t: 'Ouvrir sur Telegram', d: 'Si le titulaire permet qu\'on le trouve par son numéro, son nom et sa photo apparaîtront.', u: 'https://t.me/+' + r.intl });
    }
    // לא מצאתם בווטסאפ? אפליקציות זיהוי מתקשר. כל אחד מתחבר עם החשבון שלו ומשתמש בחיפושים החינמיים היומיים שלו.
    if (r.israeli && /^0\d{8,9}$/.test(r.local)) {
      L.push({ id: 'tc', t: 'Chercher sur Truecaller', d: 'Montre le nom sous lequel d\'autres personnes ont enregistré le numéro. Il faut se connecter avec Google, et il y a quelques recherches gratuites par jour.', u: 'https://www.truecaller.com/search/il/' + r.local });
    }
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'sm', t: 'Chercher sur Sync.ME', d: 'Une autre base de noms et de signalements de spam. Ici aussi, il y a une petite limite quotidienne.', u: 'https://sync.me/search/?number=' + r.intl });
    }
    if (r.israeli && /^05\d{8}$/.test(r.local)) {
      L.push({ id: 'me', t: 'Vérifier dans l\'application Me', d: 'Application israélienne d\'identification de l\'appelant. On l\'installe une fois, puis on y colle le numéro.', u: 'https://meapp.co.il/' });
    }
    var forms = [];
    if (r.israeli && /^0\d+$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"', '"+' + r.intl + '"'];
    else if (r.israeli && /^1\d{9}$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"'];
    else if (r.local) forms = ['"' + r.local + '"'];
    if (r.intl && !r.israeli) forms.push('"' + r.intl + '"');
    if (forms.length) {
      q = forms.join(' OR ');
      L.push({ id: 'g', t: 'Chercher sur Google à qui est le numéro', d: 'S\'il s\'agit d\'une entreprise, ou si quelqu\'un a déjà écrit sur ce numéro, cela apparaîtra.', u: 'https://www.google.com/search?q=' + encodeURIComponent(q) });
      L.push({ id: 'gs', t: 'Chercher des signalements de spam', d: 'D\'autres personnes ont-elles écrit que ce numéro dérange ou tente d\'arnaquer ?', u: 'https://www.google.com/search?q=' + encodeURIComponent('(' + q + ') spam OR scam OR arnaque OR ספאם OR עוקץ') });
    }
    if (r.israeli && /^0[2-489]\d{7}$|^07\d{8}$|^1\d{9}$/.test(r.local)) {
      L.push({ id: 'b144', t: 'Chercher dans l\'annuaire 144 et les Pages d\'or', d: 'Les numéros fixes et professionnels y sont inscrits avec nom et adresse.', u: 'https://www.google.com/search?q=' + encodeURIComponent('(site:b144.co.il OR site:d.co.il) ("' + r.local + '" OR "' + fmtIL(r.local) + '")') });
    }
    return L;
  }

  var MI = { check: check, fmtIL: fmtIL, T: { MOBILE: MOBILE, PAL: PAL, AREA: AREA, SHORT: SHORT, CC: CC, WANGIRI: WANGIRI, CARIB: CARIB } };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MI; return; }
  root.MI = MI;

  // ---------- הדף ----------
  var $ = function (id) { return document.getElementById(id); };
  var go = $('mi-go');
  if (go) go.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = ($('mi-go-n').value || '').trim();
    if (window.toolUsed) window.toolUsed('mi', { how: 'go' });
    location.href = '/kelim/machshev/mi-mitkasher/fr/' + (v ? '#' + encodeURIComponent(v) : '');
  });
  var inp = $('mi-n');
  if (!inp) return;
  var KEY = 'kelim-machshev-mi';
  var DEMO = '+225 07 00 00 00 00';
  var cur = null, used = 0;
  var store = { marks: {}, last: '' };
  try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.marks) store = j; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function keyOf(r) { return r ? (r.intl || r.local || '') : ''; }
  function track(how) { var now = Date.now(); if (how === 'check' && now - used < 30000) return; if (how === 'check') used = now; if (window.toolUsed) window.toolUsed('mi', { how: how }); }

  function render() {
    var v = inp.value;
    cur = check(v);
    var box = $('mi-res');
    if (!cur) { box.innerHTML = ''; $('mi-lookbox').hidden = true; return; }
    var m = store.marks[keyOf(cur)];
    var demo = v.trim() === DEMO;
    box.innerHTML =
      (demo ? '<p class="note">Ceci est un exemple. Collez à la place le numéro qui vous a appelé.</p>' : '') +
      '<div class="mi-num">' + esc(cur.display) + '</div>' +
      '<div class="mi-what">' + esc(cur.kind) + '</div>' +
      '<span class="mi-lvl ' + cur.level + '">' + esc(cur.levelText) + '</span>' +
      '<ul class="mi-facts">' + cur.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<div class="mi-mine">' + (m ? (m.t === 's' ? '🚫 Vous avez marqué ce numéro comme spam' : '✓ Vous avez marqué ce numéro comme connu') + (m.n ? ': ' + esc(m.n) : '') : '') + '</div>';
    $('mi-look').innerHTML = cur.links.map(function (l) {
      return '<a href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer" data-l="' + l.id + '"><b>' + esc(l.t) + ' →</b><span>' + esc(l.d) + '</span></a>';
    }).join('');
    $('mi-lookbox').hidden = !cur.links.length && !keyOf(cur);
    $('mi-note').value = m && m.n ? m.n : '';
    warnLink();
    if (!demo) { store.last = v; save(); track('check'); }
  }

  function warnLink() {
    if (!cur) return;
    var m = store.marks[keyOf(cur)];
    var txt = 'Attention : j\'ai reçu un appel du numéro ' + cur.display + (m && m.n ? ' (' + m.n + ')' : '') + (m && m.t === 'k' ? '.' : ' – cela ressemble à du spam. Ne répondez pas et ne rappelez pas.') +
      '\nJ\'ai vérifié avec l\'outil « Qui m\'a appelé », gratuit : ' + location.origin + '/kelim/machshev/mi-mitkasher/fr/';
    $('mi-warn').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
  }

  function mark(t) {
    if (!cur || !keyOf(cur)) return;
    store.marks[keyOf(cur)] = { t: t, n: $('mi-note').value.trim().slice(0, 60), d: cur.display, at: Date.now() };
    save(); render(); list(); track(t === 's' ? 'spam' : 'known');
  }

  function list() {
    var ks = Object.keys(store.marks).sort(function (a, b) { return store.marks[b].at - store.marks[a].at; });
    $('mi-mybox').hidden = !ks.length;
    $('mi-list').innerHTML = ks.map(function (k) {
      var m = store.marks[k];
      return '<li><span class="mi-tag ' + m.t + '">' + (m.t === 's' ? 'Spam' : 'Connu') + '</span><b>' + esc(m.d) + '</b><span>' + esc(m.n || '') + '</span>' +
        '<button type="button" data-open="' + esc(m.d) + '" aria-label="Vérifier à nouveau">↺</button><button type="button" data-del="' + esc(k) + '" aria-label="Supprimer la marque">✕</button></li>';
    }).join('');
  }

  inp.addEventListener('input', render);
  $('mi-paste').addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(function (t) { inp.value = t.trim(); render(); }, function () { inp.focus(); });
    } else inp.focus();
  });
  $('mi-spam').addEventListener('click', function () { mark('s'); });
  $('mi-known').addEventListener('click', function () { mark('k'); });
  $('mi-look').addEventListener('click', function (e) { var a = e.target.closest('a[data-l]'); if (a) track(a.getAttribute('data-l')); });
  $('mi-warn').addEventListener('click', function () { track('wa'); });
  $('mi-list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { delete store.marks[b.getAttribute('data-del')]; save(); list(); render(); }
    else { inp.value = b.getAttribute('data-open'); render(); window.scrollTo({ top: inp.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }
  });

  // מספר בכתובת (#050...) – לקיצור דרך מהבוט או מסימנייה; אחרת המספר האחרון, ואחרת דוגמה
  // the inline head script moves the number out of the address bar first, so analytics never sees it
  var h = (typeof window !== 'undefined' && window.__miNum) || decodeURIComponent((location.hash || '').slice(1));
  inp.value = /^[+\d*][\d\s()+*-]{2,}$/.test(h) ? h : (store.last || DEMO);
  render(); list();
})(typeof window !== 'undefined' ? window : this);
