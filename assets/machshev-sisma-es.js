// בודק סיסמה ומחולל סיסמה (/kelim/machshev/sisma/).
// הכול רץ בדפדפן בלבד: הסיסמה לא נשלחת, לא נשמרת ולא נכנסת למדידה. נשמרים רק סוג הסיסמה והאורך שבחרו.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var pw = $('ss-pw');
  if (!pw) return;
  var KEY = 'kelim-machshev-sisma';
  var RATE = 1e10; // ניחושים בשנייה: מחשב חזק עם כרטיס מסך
  // סיסמאות נפוצות (בלי מספרים בסוף), כולל כאלה שנפוצות בישראל
  var COMMON = ('123456 1234567 12345678 123456789 1234567890 12345 1234 111111 000000 0000 123123 654321 666666 121212 112233 123321 7777777 159753 ' +
    'password passw0rd qwerty qwertyuiop qwerty123 abc abcd abcdef abc123 iloveyou admin welcome letmein contrasena contraseña hola teamo tequiero amor bienvenido mariposa barcelona madrid mexico futbol monkey dragon master sunshine princess football ' +
    'shalom israel yisrael maccabi hapoel beitar telaviv jerusalem yerushalaim ahava love baby hello hallo freedom secret 1q2w3e4r 1qaz2wsx zaq12wsx asdfgh asdfghjkl zxcvbnm ' +
    'q1w2e3r4 aa123456 a123456 qazwsx michael david daniel moshe yosef').split(' ');
  var ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890', 'abcdefghijklmnopqrstuvwxyz', '1qaz2wsx3edc', 'asdfghjklñ'];

  function log2(n) { return Math.log(n) / Math.LN2; }
  function analyze(s) {
    var tips = [], soft = [], low = /[a-z]/.test(s), up = /[A-Z]/.test(s), dig = /[0-9]/.test(s), heb = /[֐-׿]/.test(s);
    var sym = /[^a-zA-Z0-9֐-׿]/.test(s);
    var cs = (low ? 26 : 0) + (up ? 26 : 0) + (dig ? 10 : 0) + (sym ? 33 : 0) + (heb ? 27 : 0);
    // אורך "אמיתי": תו שחוזר על הקודם, או ממשיך רצף (abc, 123), שווה מעט
    var eff = 0;
    for (var i = 0; i < s.length; i++) {
      if (i === 0) { eff += 1; continue; }
      var d = s.charCodeAt(i) - s.charCodeAt(i - 1);
      eff += (d === 0 || d === 1 || d === -1) ? 0.25 : 1;
    }
    var lowS = s.toLowerCase(), seq = false;
    ROWS.forEach(function (r) { for (var k = 0; k + 4 <= r.length; k++) if (lowS.indexOf(r.substr(k, 4)) > -1) seq = true; });
    if (seq) { eff -= 2; tips.push('Contiene una secuencia del teclado o del alfabeto (como qwerty o 1234). Los atacantes prueban estas secuencias primero.'); }
    var bits = Math.max(0, eff) * log2(cs || 1);
    var core = lowS.replace(/[0-9!@#$%^&*.?_\-]+$/, '').replace(/^[0-9]+/, '');
    if (COMMON.indexOf(lowS) > -1 || (core.length >= 3 && COMMON.indexOf(core) > -1)) {
      bits = Math.min(bits, 12); tips.unshift('Es una de las contraseñas más comunes del mundo, o deriva de una. Se prueba desde el primer segundo.');
    }
    if (/^\d+$/.test(s)) {
      if (/^0?5\d{8}$/.test(s)) { bits = Math.min(bits, 18); tips.push('Parece un número de teléfono. Un número de teléfono es fácil de averiguar.'); }
      else if (/^(0?[1-9]|[12]\d|3[01])(0?[1-9]|1[0-2])(19|20)?\d{2}$/.test(s)) { bits = Math.min(bits, 18); tips.push('Parece una fecha (quizá un cumpleaños). Las fechas se adivinan rápido.'); }
      tips.push('Solo números. Agregue letras: eso multiplica enormemente la dificultad.');
    } else if (/(19[4-9]\d|20[0-3]\d)/.test(s)) bits -= 7, tips.push('Contiene un año. Un año de nacimiento o de un evento es de lo primero que se prueba.');
    if (/(.)\1\1/.test(s)) tips.push('Un carácter se repite varias veces seguidas. Las repeticiones casi no aportan seguridad.');
    if (s.length < 12) tips.push('Es corta. Apunte a por lo menos 12 caracteres, de preferencia 16.');
    if (!heb && s.length >= 6 && !(low && up) && !/^\d+$/.test(s)) soft.push('Puede combinar mayúsculas y minúsculas.');
    if (!sym && !heb && s.length >= 6 && !/^\d+$/.test(s)) soft.push('Uno o dos símbolos (! ? -) la refuerzan todavía más.');
    if (heb) tips.push('Contiene letras hebreas. Algunos sitios no las aceptan, y en otra computadora o en el extranjero son difíciles de escribir.');
    return { bits: Math.max(0, bits), tips: tips, soft: soft };
  }
  function when(sec) {
    if (sec < 1) return 'menos de un segundo';
    var U = [[1, 'segundo', 'segundos'], [60, 'minuto', 'minutos'], [3600, 'hora', 'horas'], [86400, 'día', 'días'], [2629800, 'mes', 'meses'], [31557600, 'año', 'años']];
    var u = U[0];
    U.forEach(function (x) { if (sec >= x[0]) u = x; });
    var n = Math.round(sec / u[0]);
    if (u[0] === 31557600) {
      if (n >= 1e9) return 'más de mil millones de años';
      if (n >= 1e6) return 'aproximadamente ' + Math.round(n / 1e6).toLocaleString('es-419') + (Math.round(n / 1e6) < 2 ? ' millón de años' : ' millones de años');
      if (n >= 1e3) return 'aproximadamente ' + Math.round(n / 1e3).toLocaleString('es-419') + (Math.round(n / 1e3) < 2 ? ' mil años' : ' mil años');
    }
    return 'aproximadamente ' + (n === 1 ? '1 ' + u[1] : n.toLocaleString('es-419') + ' ' + u[2]);
  }
  var LEVELS = [
    [30, 'muy débil', '#d9534f', 12],
    [45, 'débil', '#e8833a', 30],
    [64, 'media', '#e0b84a', 55],
    [80, 'fuerte', '#8fbf5a', 80],
    [1e9, 'muy fuerte', '#4caf6e', 100]
  ];
  var used = 0, timer;
  function check() {
    var s = pw.value, bar = $('ss-bar');
    if (!s) { bar.style.width = '0'; $('ss-verdict').textContent = 'Esperando una contraseña'; $('ss-time').textContent = ''; $('ss-tips').innerHTML = ''; return; }
    var a = analyze(s), L = LEVELS.filter(function (l) { return a.bits < l[0]; })[0], lvl = LEVELS.indexOf(L);
    bar.style.width = L[3] + '%'; bar.style.background = L[2];
    $('ss-verdict').textContent = 'Contraseña ' + L[1];
    $('ss-time').textContent = 'Tiempo para descubrirla: ' + when(Math.pow(2, a.bits) / 2 / RATE);
    var tips = a.tips.concat(lvl < 4 ? a.soft : []);
    if (lvl >= 3 && !tips.length) tips.push('Excelente. Solo revise que no la use también en otro sitio.');
    $('ss-tips').innerHTML = tips.map(function (t) { var li = document.createElement('li'); li.textContent = t; return li.outerHTML; }).join('');
    clearTimeout(timer);
    timer = setTimeout(function () { if (!used && window.toolUsed) { used = 1; window.toolUsed('machshev_sisma', { how: 'check', level: lvl }); } }, 1500);
  }
  pw.addEventListener('input', check);
  $('ss-eye').addEventListener('click', function () {
    var show = pw.type === 'password'; pw.type = show ? 'text' : 'password';
    this.textContent = show ? 'Ocultar' : 'Mostrar'; this.setAttribute('aria-pressed', String(show));
  });

  // ---------- מחולל ----------
  var MODES = {
    strong: { min: 12, max: 32, def: 16, note: 'Letras, números y símbolos. No necesita memorizarla: guárdela en el administrador de contraseñas de Google o de Apple.' },
    phone: { min: 12, max: 24, def: 16, note: 'Solo minúsculas y números, en grupos de cuatro: fácil de escribir también en el teclado de un teléfono o de un televisor. Los guiones forman parte de la contraseña.' },
    pin: { min: 4, max: 12, def: 6, note: 'Un código numérico sirve para bloquear un teléfono o para una tarjeta. Para una cuenta en línea es mejor una contraseña normal.' }
  };
  var st = { mode: 'strong', len: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && MODES[sv.mode]) { st.mode = sv.mode; st.len = sv.len || {}; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function rnd(n) { // מספר אקראי הוגן 0..n-1 מתוך crypto
    var max = Math.floor(4294967296 / n) * n, b = new Uint32Array(1);
    do { crypto.getRandomValues(b); } while (b[0] >= max);
    return b[0] % n;
  }
  function pick(chars, n) { var o = ''; for (var i = 0; i < n; i++) o += chars.charAt(rnd(chars.length)); return o; }
  var LO = 'abcdefghijkmnopqrstuvwxyz', UP = 'ABCDEFGHJKLMNPQRSTUVWXYZ', DG = '23456789', SY = '!@#$%&*-_=+?';
  function gen() {
    var m = st.mode, n = st.len[m] || MODES[m].def, out;
    if (m === 'strong') {
      do { out = pick(LO + UP + DG + SY, n); } while (!(/[a-z]/.test(out) && /[A-Z]/.test(out) && /\d/.test(out) && /[^a-zA-Z0-9]/.test(out)));
    } else if (m === 'phone') {
      do { out = pick('abcdefghijkmnpqrstuvwxyz23456789', n); } while (!/\d/.test(out) || !/[a-z]/.test(out));
      out = out.match(/.{1,4}/g).join('-');
    } else {
      do { out = pick('0123456789', n); } while (/(\d)\1\1/.test(out) || '01234567890 9876543210'.indexOf(out.substr(0, 4)) > -1);
    }
    return out;
  }
  var cur = '';
  function draw() {
    var m = MODES[st.mode], n = st.len[st.mode] || m.def;
    [].forEach.call($('ss-mode').children, function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-mode') === st.mode)); });
    $('ss-n').min = m.min; $('ss-n').max = m.max; $('ss-n').value = n; $('ss-nv').textContent = n;
    $('ss-mnote').textContent = m.note;
    cur = gen(); $('ss-out').textContent = cur;
  }
  $('ss-mode').addEventListener('click', function (e) { var b = e.target.closest('[data-mode]'); if (!b) return; st.mode = b.getAttribute('data-mode'); save(); draw(); });
  $('ss-n').addEventListener('input', function () { st.len[st.mode] = +this.value; save(); draw(); });
  $('ss-new').addEventListener('click', function () { draw(); if (window.toolUsed) window.toolUsed('machshev_sisma', { how: 'gen', mode: st.mode }); });
  $('ss-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(cur) : Promise.reject()).then(function () {
      b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = 'Copiar'; }, 1800);
    }).catch(function () { var r = document.createRange(); r.selectNodeContents($('ss-out')); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); b.textContent = 'Seleccionada: cópiela manualmente'; });
    if (window.toolUsed) window.toolUsed('machshev_sisma', { how: 'copy', mode: st.mode });
  });
  $('ss-test').addEventListener('click', function () { pw.value = cur; check(); pw.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  draw();
})();
