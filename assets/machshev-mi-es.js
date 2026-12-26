// זיהוי מספר טלפון (/kelim/machshev/mi-mitkasher/).
// הכול רץ בדפדפן: המספר לא נשלח לשום מקום. רק בלחיצה על כפתור חיפוש הוא נפתח בווטסאפ / טלגרם / גוגל.
// המנוע (MI.check) כתוב כך שאפשר לטעון אותו גם ב-node (module.exports בסוף) – לבוט.
(function (root) {
  'use strict';

  var MOBILE = { '50': 'Pelephone', '51': 'We4G (Xphone)', '52': 'Cellcom', '53': 'Hot Mobile', '54': 'Partner', '55': 'Operador pequeño (Rami Levy, Hot, etc.)', '58': 'Golan Telecom' };
  var PAL = { '56': 'Ooredoo (red palestina)', '59': 'Jawwal (red palestina)' };
  var AREA = { '2': 'Jerusalén y alrededores', '3': 'Tel Aviv y el Gush Dan', '4': 'Haifa y el Norte', '8': 'El Sur y la Shefela', '9': 'El Sharón' };
  var SHORT = { '100': 'Policía', '101': 'Maguén David Adom (emergencias médicas)', '102': 'Bomberos y rescate', '103': 'Compañía de Electricidad', '104': 'Comando del Frente Interno', '105': 'Centro de protección de menores en internet', '106': 'Centro de atención municipal' };
  var CC = {
    '1': 'Estados Unidos / Canadá', '7': 'Rusia / Kazajistán', '20': 'Egipto', '27': 'Sudáfrica', '30': 'Grecia', '31': 'Países Bajos', '32': 'Bélgica', '33': 'Francia', '34': 'España', '36': 'Hungría', '39': 'Italia',
    '40': 'Rumania', '41': 'Suiza', '43': 'Austria', '44': 'Reino Unido', '45': 'Dinamarca', '46': 'Suecia', '47': 'Noruega', '48': 'Polonia', '49': 'Alemania',
    '51': 'Perú', '52': 'México', '54': 'Argentina', '55': 'Brasil', '56': 'Chile', '57': 'Colombia', '58': 'Venezuela', '60': 'Malasia', '61': 'Australia', '62': 'Indonesia', '63': 'Filipinas', '64': 'Nueva Zelanda', '65': 'Singapur', '66': 'Tailandia',
    '81': 'Japón', '82': 'Corea del Sur', '84': 'Vietnam', '86': 'China', '90': 'Turquía', '91': 'India', '92': 'Pakistán', '93': 'Afganistán', '94': 'Sri Lanka', '95': 'Birmania', '98': 'Irán',
    '212': 'Marruecos', '213': 'Argelia', '216': 'Túnez', '218': 'Libia', '220': 'Gambia', '221': 'Senegal', '222': 'Mauritania', '223': 'Malí', '224': 'Guinea', '225': 'Costa de Marfil', '226': 'Burkina Faso', '227': 'Níger', '228': 'Togo', '229': 'Benín',
    '231': 'Liberia', '232': 'Sierra Leona', '233': 'Ghana', '234': 'Nigeria', '235': 'Chad', '237': 'Camerún', '241': 'Gabón', '242': 'Congo', '243': 'República Democrática del Congo', '247': 'Isla Ascensión', '249': 'Sudán', '251': 'Etiopía', '252': 'Somalia', '254': 'Kenia', '255': 'Tanzania', '256': 'Uganda', '260': 'Zambia', '263': 'Zimbabue', '269': 'Comoras',
    '351': 'Portugal', '352': 'Luxemburgo', '353': 'Irlanda', '355': 'Albania', '356': 'Malta', '357': 'Chipre', '358': 'Finlandia', '359': 'Bulgaria', '370': 'Lituania', '371': 'Letonia', '372': 'Estonia', '373': 'Moldavia', '374': 'Armenia', '375': 'Bielorrusia', '380': 'Ucrania', '381': 'Serbia', '385': 'Croacia', '386': 'Eslovenia',
    '420': 'Chequia', '421': 'Eslovaquia', '852': 'Hong Kong', '855': 'Camboya', '880': 'Bangladés', '881': 'Teléfono satelital', '882': 'Red internacional especial', '883': 'Red internacional especial',
    '960': 'Maldivas', '961': 'Líbano', '962': 'Jordania', '963': 'Siria', '964': 'Irak', '965': 'Kuwait', '966': 'Arabia Saudita', '967': 'Yemen', '968': 'Omán', '970': 'Autoridad Palestina', '971': 'Emiratos Árabes Unidos', '973': 'Baréin', '974': 'Catar', '976': 'Mongolia', '977': 'Nepal', '992': 'Tayikistán', '993': 'Turkmenistán', '994': 'Azerbaiyán', '995': 'Georgia', '996': 'Kirguistán', '998': 'Uzbekistán'
  };
  // מדינות ורשתות שמוכרות בעוקץ "צלצול אחד" (מחזירים שיחה ומשלמים הרבה)
  var WANGIRI = ['216', '222', '224', '225', '231', '232', '234', '247', '252', '269', '881', '882', '883', '243', '237', '373', '355'];
  // קידומות אזור בצפון אמריקה שנראות כמו ארה"ב אבל הן איים בקריביים (שיחה בתשלום גבוה)
  var CARIB = { '268': 'Antigua', '284': 'Islas Vírgenes Británicas', '345': 'Islas Caimán', '441': 'Bermudas', '473': 'Granada', '649': 'Islas Turcas y Caicos', '664': 'Montserrat', '758': 'Santa Lucía', '767': 'Dominica', '784': 'San Vicente', '809': 'República Dominicana', '829': 'República Dominicana', '849': 'República Dominicana', '868': 'Trinidad y Tobago', '869': 'San Cristóbal', '876': 'Jamaica' };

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
    var r = { input: s, facts: [], level: 'ok', levelText: 'No se encontraron señales de alerta', intl: '', local: '', display: '', kind: '', country: 'Israel', israeli: true };
    function warn(t) { warnOn(r, t); }
    function bad(t) { badOn(r, t); }

    if (star) {
      var n = s.replace(/\D/g, '');
      r.kind = 'Número de empresa con asterisco';
      r.display = '*' + n; r.local = '*' + n;
      r.facts.push('En Israel, los números con asterisco (*) pertenecen a empresas y centros de atención. Una búsqueda en Google mostrará de quién es el número.');
      return finish(r);
    }
    if (!plus && SHORT[digits]) {
      r.kind = SHORT[digits]; r.display = digits; r.local = digits;
      r.facts.push('Número de emergencia y servicio oficial.');
      return finish(r);
    }
    // ישראלי בצורה בינלאומית
    if ((plus || digits.length >= 11) && digits.indexOf('972') === 0) { digits = '0' + digits.slice(3).replace(/^0/, ''); plus = false; }
    if (plus) return intl(r, digits);
    if (digits.length >= 8 && digits[0] !== '0' && digits[0] !== '1') digits = '0' + digits; // שכחו את ה-0

    r.local = digits; r.display = fmtIL(digits); r.intl = digits[0] === '0' ? '972' + digits.slice(1) : '';
    var p2 = digits.slice(1, 3);
    if (/^05\d{8}$/.test(digits)) {
      if (PAL[p2]) { r.kind = 'Teléfono celular – ' + PAL[p2]; r.facts.push('Red móvil de la Autoridad Palestina.'); }
      else if (MOBILE[p2]) {
        r.kind = 'Teléfono celular';
        r.facts.push('Asignado originalmente por: ' + MOBILE[p2] + '. La gente traspasa su número de un operador a otro, así que es posible que hoy esté con otro.');
        if (p2 === '55') r.facts.push('El prefijo 055 también lo usan operadores de bajo costo, y parte de los centros de llamadas comerciales lo eligen.');
      } else { r.kind = 'Número que empieza con 05'; warn('El prefijo 0' + p2 + ' no se reconoce como un prefijo celular normal. El número podría ser falso.'); }
      r.mobile = true;
    } else if (/^0[2-489]\d{7}$/.test(digits)) {
      r.kind = 'Teléfono fijo – ' + AREA[digits[1]];
      r.facts.push('Línea de un domicilio o una empresa, región: ' + AREA[digits[1]] + '. Una llamada de un número fijo desconocido suele venir de una empresa, una institución o un centro de llamadas.');
    } else if (/^07[2-9]\d{7}$/.test(digits)) {
      r.kind = 'Número por internet (prefijo ' + digits.slice(0, 3) + ')';
      r.facts.push('Número que funciona por internet, sin relación con una región. Lo usan empresas, particulares y también muchos centros de llamadas y de spam.');
      warn('La mayoría de las llamadas de spam y de ventas en Israel vienen de números de este tipo. No necesariamente es spam, pero conviene verificar antes de devolver la llamada.');
    } else if (/^1(800|80\d)\d{6}$/.test(digits)) {
      r.kind = 'Número gratuito (1-800)'; r.local = digits; r.display = fmtIL(digits);
      r.facts.push('Número de atención de una empresa. La llamada a este número es gratuita.');
    } else if (/^1700\d{6}$/.test(digits)) {
      r.kind = 'Número de atención (1-700)'; r.display = fmtIL(digits);
      r.facts.push('Número de una empresa o institución. La llamada cuesta como una llamada normal.');
    } else if (/^1599\d{6}$/.test(digits)) {
      r.kind = 'Número comercial (1-599)'; r.display = fmtIL(digits);
      r.facts.push('Número de una empresa. La llamada a este número tiene costo.');
    } else if (/^19(00|01|19)\d{6}$/.test(digits)) {
      r.kind = 'Número con tarifa especial (' + digits.slice(0, 4) + ')'; r.display = fmtIL(digits);
      bad('Llamar a un número así cuesta mucho más que una llamada normal. No devuelva la llamada a un número de este tipo que no conozca.');
    } else {
      r.kind = 'Número con formato inusual'; r.display = s;
      warn('Este número tiene ' + digits.length + ' dígitos, a diferencia de un número israelí normal (celular: 10 dígitos, fijo: 9). Quizá falta un dígito, o el número está oculto o es falso.');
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
    if (!code) { r.kind = 'Número del extranjero'; r.country = 'No identificado'; warn('No se reconoce el código del país. El número podría ser falso.'); return finish(r); }
    r.country = CC[code]; r.cc = code;
    r.display = '+' + code + ' ' + d.slice(code.length);
    r.kind = 'Número del extranjero – ' + CC[code];
    if (code === '1' && CARIB[d.slice(1, 4)]) {
      r.country = CARIB[d.slice(1, 4)];
      r.kind = 'Número del extranjero – ' + r.country;
      bad('Parece un número estadounidense, pero el código ' + d.slice(1, 4) + ' corresponde a: ' + r.country + '. Es un método de estafa conocido: uno devuelve la llamada y paga muy caro.');
    } else if (WANGIRI.indexOf(code) > -1) {
      bad(CC[code] + ': este país aparece a menudo en las estafas de «llamada perdida» (un solo timbrazo): llaman y cuelgan para que usted devuelva la llamada a una tarifa alta. Si no conoce a nadie allí, no devuelva la llamada.');
    } else {
      warn('Llamada del extranjero de un número desconocido: si colgaron después de un solo timbrazo, no devuelva la llamada. Si conoce a alguien en ese país (' + CC[code] + '), probablemente sea esa persona.');
    }
    return finish(r);
  }

  function finish(r) {
    r.levelText = r.level === 'bad' ? 'Fuerte sospecha de estafa o spam' : r.level === 'warn' ? 'Tenga cuidado' : 'No se encontraron señales de alerta';
    r.links = links(r);
    return r;
  }

  function links(r) {
    var L = [], q;
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'wa', t: 'Abrir en WhatsApp', d: 'Verá la foto y el nombre que eligió el titular y, si es una empresa, su nombre. No se envía ningún mensaje.', u: 'https://wa.me/' + r.intl });
      L.push({ id: 'tg', t: 'Abrir en Telegram', d: 'Si el titular permite que lo encuentren por su número, aparecerán su nombre y su foto.', u: 'https://t.me/+' + r.intl });
    }
    // לא מצאתם בווטסאפ? אפליקציות זיהוי מתקשר. כל אחד מתחבר עם החשבון שלו ומשתמש בחיפושים החינמיים היומיים שלו.
    if (r.israeli && /^0\d{8,9}$/.test(r.local)) {
      L.push({ id: 'tc', t: 'Buscar en Truecaller', d: 'Muestra el nombre con el que otras personas guardaron el número. Hay que entrar con Google y hay algunas búsquedas gratis por día.', u: 'https://www.truecaller.com/search/il/' + r.local });
    }
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'sm', t: 'Buscar en Sync.ME', d: 'Otra base de nombres y reportes de spam. Aquí también hay un pequeño límite diario.', u: 'https://sync.me/search/?number=' + r.intl });
    }
    if (r.israeli && /^05\d{8}$/.test(r.local)) {
      L.push({ id: 'me', t: 'Verificar en la aplicación Me', d: 'Aplicación israelí de identificación de llamadas. Se instala una vez y luego se pega el número.', u: 'https://meapp.co.il/' });
    }
    var forms = [];
    if (r.israeli && /^0\d+$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"', '"+' + r.intl + '"'];
    else if (r.israeli && /^1\d{9}$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"'];
    else if (r.local) forms = ['"' + r.local + '"'];
    if (r.intl && !r.israeli) forms.push('"' + r.intl + '"');
    if (forms.length) {
      q = forms.join(' OR ');
      L.push({ id: 'g', t: 'Buscar en Google de quién es el número', d: 'Si es una empresa, o si alguien ya escribió sobre este número, aparecerá.', u: 'https://www.google.com/search?q=' + encodeURIComponent(q) });
      L.push({ id: 'gs', t: 'Buscar reportes de spam', d: '¿Otras personas escribieron que este número molesta o intenta estafar?', u: 'https://www.google.com/search?q=' + encodeURIComponent('(' + q + ') spam OR scam OR estafa OR ספאם OR עוקץ') });
    }
    if (r.israeli && /^0[2-489]\d{7}$|^07\d{8}$|^1\d{9}$/.test(r.local)) {
      L.push({ id: 'b144', t: 'Buscar en la guía 144 y las Páginas Amarillas', d: 'Allí figuran los números fijos y comerciales con nombre y dirección.', u: 'https://www.google.com/search?q=' + encodeURIComponent('(site:b144.co.il OR site:d.co.il) ("' + r.local + '" OR "' + fmtIL(r.local) + '")') });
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
    location.href = '/kelim/machshev/mi-mitkasher/es/' + (v ? '#' + encodeURIComponent(v) : '');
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
      (demo ? '<p class="note">Este es un ejemplo. Pegue en su lugar el número que lo llamó.</p>' : '') +
      '<div class="mi-num">' + esc(cur.display) + '</div>' +
      '<div class="mi-what">' + esc(cur.kind) + '</div>' +
      '<span class="mi-lvl ' + cur.level + '">' + esc(cur.levelText) + '</span>' +
      '<ul class="mi-facts">' + cur.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<div class="mi-mine">' + (m ? (m.t === 's' ? '🚫 Usted marcó este número como spam' : '✓ Usted marcó este número como conocido') + (m.n ? ': ' + esc(m.n) : '') : '') + '</div>';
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
    var txt = 'Atención: recibí una llamada del número ' + cur.display + (m && m.n ? ' (' + m.n + ')' : '') + (m && m.t === 'k' ? '.' : ' – parece spam. No conteste ni devuelva la llamada.') +
      '\nLo verifiqué con la herramienta «¿Quién me llamó?», gratis: ' + location.origin + '/kelim/machshev/mi-mitkasher/es/';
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
      return '<li><span class="mi-tag ' + m.t + '">' + (m.t === 's' ? 'Spam' : 'Conocido') + '</span><b>' + esc(m.d) + '</b><span>' + esc(m.n || '') + '</span>' +
        '<button type="button" data-open="' + esc(m.d) + '" aria-label="Verificar de nuevo">↺</button><button type="button" data-del="' + esc(k) + '" aria-label="Quitar la marca">✕</button></li>';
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
