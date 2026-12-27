// לוח 40 יום – מעקב הרגל אחד. הכול נשמר רק במכשיר (localStorage), בלי שרת.
// הימים ממוספרים לפי תאריך ההתחלה. יום שלא סומן נשאר ריק, והלוח לא נמחק.
(function () {
  'use strict';
  var KEY = 'luach40-v1-es', TOOL = 'kelim_maakav_hergelim', PAGE = 'https://hakelim.com/kelim/maakav-hergelim/es/';
  var root = document.getElementById('lh-app');
  if (!root) return;
  var mem = null;
  var SEFER = /[?&]utm_source=sefer(&|$)/.test(location.search);
  var AREAS = ['Salud del cuerpo', 'Salud del alma', 'Pareja y familia', 'Sustento', 'Estudio y mente', 'Misión y servicio'];
  var EXAMPLES = ['10 minutos de caminata', 'Apagar el teléfono a las 23:00', '10 minutos de estudio', 'Un cuarto de hora sin teléfono con mis seres queridos', 'Un vaso de agua al despertar'];
  var Q = [['good', '¿Qué salió bien esta semana?'], ['stop', '¿Qué me detuvo?'], ['fix', '¿Qué puedo corregir yo mismo?'], ['help', '¿A quién le voy a pedir ayuda?']];

  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && valid(s)) return s; } catch (e) {} return mem; }
  function save(s) { mem = s; try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; } }
  function valid(s) { return !!(s && typeof s.task === 'string' && /^\d{4}-\d\d-\d\d$/.test(s.start || '') && s.days && typeof s.days === 'object'); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(x) { var p = x.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function dayDate(s, n) { var d = parse(s.start); d.setDate(d.getDate() + n - 1); return d; }
  function short(d) { return d.getDate() + '.' + (d.getMonth() + 1); }
  function today(s) { return Math.round((parse(iso(new Date())) - parse(s.start)) / 864e5) + 1; }
  function count(s) { var full = 0, small = 0; for (var n = 1; n <= 40; n++) { if (s.days[n] === 1) full++; else if (s.days[n] === 2) small++; } return { full: full, small: small, all: full + small }; }
  function stage(n) { return n <= 7 ? 'a' : n <= 19 ? 'b' : n === 20 ? 'm' : n < 40 ? 'c' : 'z'; }

  // ---------- גיבוי בקישור: כל הלוח אחרי ה-# (לא נשלח לשרת) ----------
  function pack(s) { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unpack(t) { try { var s = JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/'))))); return valid(s) ? s : null; } catch (e) { return null; } }
  function backupLink(s) { var c = JSON.parse(JSON.stringify(s)); delete c.past; return PAGE + '#b=' + pack(c); }

  // ---------- ציור ----------
  function grid(s, t, demo) {
    var h = '<ol class="lh-grid" aria-label="Tabla de los cuarenta días">';
    for (var n = 1; n <= 40; n++) {
      var v = s.days[n] || 0, cls = 'lh-c s-' + stage(n) + (v === 1 ? ' on' : v === 2 ? ' small' : '') + (n === t ? ' now' : '') + (n > t ? ' later' : '');
      var label = 'Día ' + n + ', ' + short(dayDate(s, n)) + (v === 1 ? ', hecho' : v === 2 ? ', versión pequeña hecha' : ', sin marcar');
      h += '<li><button type="button" class="' + cls + '"' + (demo ? ' tabindex="-1"' : ' data-day="' + n + '"') + ' aria-label="' + label + '"><b>' + n + '</b><span>' + (v === 1 ? '✓' : v === 2 ? '½✓' : short(dayDate(s, n))) + '</span></button></li>';
    }
    return h + '</ol><p class="lh-key"><span class="k-a">1–7 empezar en pequeño</span><span class="k-b">8–19 la conquista</span><span class="k-m">20 paramos a observar</span><span class="k-c">21–39 el hábito lo lleva</span><span class="k-z">40 balance y gracias</span></p>';
  }

  function demo() {
    var d = new Date(); d.setDate(d.getDate() - 12);
    var s = { task: '10 minutos de caminata después de la cena', start: iso(d), days: {} };
    [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12].forEach(function (n) { s.days[n] = n === 9 ? 2 : 1; });
    root.innerHTML = '<div class="lh-box"><p class="lh-tag">Ejemplo</p><p class="lh-task">' + esc(s.task) + '</p>' +
      '<p class="lh-sub">Día 13 de 40 · 11 hechos. El día 6 quedó vacío, y seguimos.</p>' + grid(s, 13, true) +
      '<button type="button" class="btn btn-gold lh-big" data-act="new">Empiezo mis 40 días</button></div>';
  }

  function form(s, note) {
    var x = s || { area: '', task: '', time: '', place: '', why: '', small: '' };
    var tm = new Date(); tm.setDate(tm.getDate() + 1);
    var opts = '<option value="">Elegir (opcional)</option>' + AREAS.map(function (a) { return '<option' + (x.area === a ? ' selected' : '') + '>' + a + '</option>'; }).join('');
    root.innerHTML = '<form class="lh-box lh-form" novalidate><h2>La ficha de la tarea</h2>' + (note ? '<p class="lh-sub">' + note + '</p>' : '') +
      '<label>El área<select name="area">' + opts + '</select></label>' +
      '<label>Mi tarea, en una frase<input name="task" maxlength="90" required value="' + esc(x.task) + '" placeholder="Algo que por la noche se pueda responder: hecho o no hecho"></label>' +
      '<div class="lh-chips">' + EXAMPLES.map(function (e) { return '<button type="button" data-ex="' + esc(e) + '">' + esc(e) + '</button>'; }).join('') + '</div>' +
      '<label>La versión pequeña para un día difícil<input name="small" maxlength="90" value="' + esc(x.small) + '" placeholder="Por ejemplo: 2 minutos en lugar de 10"></label>' +
      '<div class="lh-two"><label>A qué hora<input type="time" name="time" value="' + esc(x.time) + '"></label><label>Dónde<input name="place" maxlength="40" value="' + esc(x.place) + '"></label></div>' +
      '<label>Mi porqué<textarea name="why" rows="3" maxlength="400" placeholder="¿Por qué es importante para mí? ¿Quién saldrá ganando si lo logro?">' + esc(x.why) + '</textarea></label>' +
      (x.start ? '' : '<label>Cuándo empezar<select name="from"><option value="0">Hoy</option><option value="1">Mañana (' + short(tm) + ')</option></select></label>') +
      '<p class="lh-err" role="alert"></p><button type="submit" class="btn btn-gold lh-big">' + (x.start ? 'Guardar' : 'Crear mi tabla') + '</button>' +
      '<p class="lh-sub">Se guarda solo en su teléfono. Sin registro.</p></form>';
    var f = root.querySelector('form');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var task = f.task.value.trim();
      if (!task) { f.querySelector('.lh-err').textContent = 'Escriba una tarea en una frase corta.'; f.task.focus(); return; }
      var n = x.start ? JSON.parse(JSON.stringify(x)) : { days: {}, refl: {}, past: (load() || {}).past || [] };
      ['area', 'task', 'small', 'time', 'place', 'why'].forEach(function (k) { n[k] = f[k].value.trim(); });
      if (!x.start) { var d = new Date(); d.setDate(d.getDate() + +f.from.value); n.start = iso(d); }
      var ok = save(n);
      used('add');
      board(x.start ? 'Guardado.' : 'Su tabla está lista. Envíese un enlace de respaldo (más abajo).' + (ok ? '' : ' Atención: este navegador no guarda los datos.'));
      root.scrollIntoView({ block: 'start' });
    });
  }

  function message(s, t) {
    if (t < 1) return 'Comienza el ' + short(parse(s.start)) + '. Ya puede tener su porqué a la vista.';
    if (t > 40) return 'Pasaron los cuarenta días. Es momento de hacer el balance.';
    if (t > 1 && !s.days[t - 1] && !s.days[t]) return (t > 2 && !s.days[t - 2]) ? 'Qué bueno verlo de nuevo. La tabla no se borró. Seguimos desde hoy, aunque sea con la versión pequeña.' : 'Ayer quedó vacío, y no pasa nada. Hoy es el día siguiente: seguimos.';
    if (s.days[t]) return 'Marcó el día. ¡Muy bien!';
    return t <= 7 ? 'Empezamos en pequeño.' : t <= 19 ? 'Los días de conquista. En un día difícil: la versión pequeña.' : t === 20 ? 'La mitad del camino. Paramos a observar.' : t < 40 ? 'El hábito empieza a llevarlo.' : '¡El día cuarenta!';
  }

  function refl(s, key, title, open) {
    var v = (s.refl || {})[key] || {};
    return '<details class="lh-box lh-refl"' + (open ? ' open' : '') + '><summary>' + title + '</summary>' + Q.map(function (q) {
      return '<label>' + q[1] + '<textarea rows="2" maxlength="300" data-refl="' + key + '" data-q="' + q[0] + '">' + esc(v[q[0]]) + '</textarea></label>';
    }).join('') + '<p class="lh-sub">Se guarda mientras escribe.</p></details>';
  }

  function board(note) {
    var s = load();
    if (!s) return SEFER ? form(null, '¿Viene del libro? Complete la ficha de la tarea y la tabla se abre.') : demo();
    var t = today(s), c = count(s), live = t >= 1 && t <= 40, over = t > 40;
    var h = '<div class="lh-box">' + (note ? '<p class="lh-note" role="status">' + esc(note) + '</p>' : '') +
      '<p class="lh-task">' + esc(s.task) + '</p><p class="lh-sub">' + (live ? 'Día ' + t + ' de 40 · ' : '') + 'Hechos: ' + c.all + (c.small ? ' (de ellos ' + c.small + ' en versión pequeña)' : '') + ' · Día 40: ' + short(dayDate(s, 40)) + '</p>' +
      '<p class="lh-msg">' + message(s, t) + '</p>';
    if (live) h += '<div class="lh-today"><button type="button" class="btn btn-gold lh-big" data-mark="1" aria-pressed="' + (s.days[t] === 1) + '">' + (s.days[t] === 1 ? '✓ Hecho hoy' : 'Hoy lo hice') + '</button>' +
      '<button type="button" class="btn btn-line" data-mark="2" aria-pressed="' + (s.days[t] === 2) + '">' + (s.days[t] === 2 ? '✓ ' : '') + 'Hice la versión pequeña' + (s.small ? ': ' + esc(s.small) : '') + '</button></div>';
    h += grid(s, t) + '<p class="lh-sub">¿Olvidó marcar? Toque la casilla de ese día.</p>';
    if (s.why) h += '<p class="lh-why"><b>Mi porqué:</b> ' + esc(s.why) + '</p>';
    h += '</div>';
    if (over || t === 40 && s.days[40]) h += '<div class="lh-box lh-end"><h2>Día 40: hacemos el balance y damos las gracias</h2><p>Usted hizo ' + c.all + ' de 40. Cada uno de esos días es suyo. ¿Y ahora?</p>' +
      '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="again">Continuar: 40 más</button><button type="button" class="btn btn-line" data-act="grow">Ampliar la tarea</button><button type="button" class="btn btn-line" data-act="other">Otra tarea</button></div></div>';
    if (t >= 20) h += refl(s, 'd20', 'Día 20: ¿qué funciona y qué hay que corregir?', t < 27 && !(s.refl || {}).d20);
    var w = Math.min(5, Math.max(1, Math.floor((Math.max(t, 1) - 1) / 7)));
    h += refl(s, 'w' + w, 'Balance de la semana – semana ' + w, false);
    h += '<div class="lh-box lh-tools"><h2>Guardar sin perder nada</h2><p class="lh-sub">La tabla se guarda solo en este navegador. Envíese un enlace de respaldo: al abrirlo se restaura la tabla en cualquier dispositivo. El enlace contiene lo que usted escribió, así que envíelo solo a sí mismo.</p>' +
      '<div class="lh-row"><a class="btn btn-gold" data-act="bwa" href="https://wa.me/?text=' + encodeURIComponent('Enlace de respaldo de mi tabla de 40 días (para guardar):\n' + backupLink(s)) + '" target="_blank" rel="noopener">Respaldo en WhatsApp</a>' +
      '<button type="button" class="btn btn-line" data-act="copy">Copiar el enlace de respaldo</button>' +
      '<button type="button" class="btn btn-line" data-act="ics">Recordatorio diario en el calendario</button>' +
      '<button type="button" class="btn btn-line" data-act="print">Imprimir y colgar</button>' +
      '<a class="btn btn-line" data-act="swa" href="https://wa.me/?text=' + encodeURIComponent('Voy en el día ' + Math.min(40, Math.max(1, t)) + ' de 40 de un hábito. ¿Quiere acompañarme? ' + PAGE) + '" target="_blank" rel="noopener">Compartir con un amigo y pedir apoyo</a></div>' +
      '<div class="lh-row lh-quiet"><button type="button" data-act="edit">Editar la ficha</button><button type="button" data-act="other">Empezar una tabla nueva</button></div><p class="lh-copied" role="status"></p></div>';
    root.innerHTML = h;
  }

  function archive(s) { var p = (s.past || []).slice(-9), c = JSON.parse(JSON.stringify(s)); delete c.past; p.push(c); return p; }

  function newRound(s, mode) {
    var keep = { area: '', task: '', time: '', place: '', why: '', small: '' };
    if (mode !== 'other') ['area', 'task', 'time', 'place', 'why', 'small'].forEach(function (k) { keep[k] = s[k] || ''; });
    var past = archive(s);
    if (mode === 'again') {
      var n = keep; n.start = iso(new Date()); n.days = {}; n.refl = {}; n.past = past; save(n); used('add'); return board('Hoy empieza un ciclo nuevo.');
    }
    form(keep, 'La tabla anterior se conserva aparte y solo se reemplazará al crear la nueva.');
  }

  function ics(s) {
    var tm = (s.time || '20:00').split(':'), d = dayDate(s, 1);
    var stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(+tm[0]) + pad(+tm[1]) + '00';
    var txt = function (v) { return String(v).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\r?\n/g, '\\n'); };
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim//luach40//HE', 'BEGIN:VEVENT', 'UID:luach40-' + s.start + '@hakelim.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + stamp, 'DURATION:PT10M', 'RRULE:FREQ=DAILY;COUNT=40',
      'SUMMARY:' + txt(s.task), 'DESCRIPTION:' + txt('Marcar en la tabla: ' + PAGE), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(s.task), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'luach-40.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  function printSheet() {
    var s = load(), box = document.getElementById('lh-print'), rows = '';
    for (var r = 0; r < 5; r++) {
      rows += '<tr>';
      for (var i = 1; i <= 8; i++) { var n = r * 8 + i; rows += '<td><b>' + n + '</b><small>' + short(dayDate(s, n)) + '</small><i>' + (s.days[n] ? '✓' : '') + '</i></td>'; }
      rows += '</tr>';
    }
    box.innerHTML = '<h2>Mi tabla de 40 días</h2><p><b>La tarea:</b> ' + esc(s.task) + '</p><p><b>La versión pequeña:</b> ' + esc(s.small) + '</p><p><b>Cuándo y dónde:</b> ' + esc([s.time, s.place].join(' ')) + '</p><p><b>Mi porqué:</b> ' + esc(s.why) + '</p>' +
      '<p>Inicio: ' + short(dayDate(s, 1)) + ' · Día 40: ' + short(dayDate(s, 40)) + '</p><table>' + rows + '</table><p>¿Se cayó? La tabla no se borró. Seguimos desde la casilla siguiente.</p><p>hakelim.com/kelim/maakav-hergelim/es/</p>';
    window.print();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-day],[data-mark],[data-act],[data-ex]');
    if (!b) return;
    var s = load();
    if (b.hasAttribute('data-ex')) { var f = root.querySelector('form'); f.task.value = b.getAttribute('data-ex'); f.task.focus(); return; }
    if (b.hasAttribute('data-mark') || b.hasAttribute('data-day')) {
      var t = today(s), n = b.hasAttribute('data-day') ? +b.getAttribute('data-day') : t;
      if (n > t) { var m = root.querySelector('.lh-msg'); if (m) m.textContent = 'Ese día todavía no llegó.'; return; }
      var cur = s.days[n] || 0, to = b.hasAttribute('data-mark') ? (cur === +b.getAttribute('data-mark') ? 0 : +b.getAttribute('data-mark')) : (cur + 1) % 3;
      if (to) s.days[n] = to; else delete s.days[n];
      var sel = b.hasAttribute('data-day') ? '[data-day="' + n + '"]' : '[data-mark="' + b.getAttribute('data-mark') + '"]';
      save(s); if (to) used('mark'); board();
      var again = root.querySelector(sel); if (again) again.focus({ preventScroll: true });
      return;
    }
    var act = b.getAttribute('data-act');
    if (act === 'new') { form(); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'edit') { form(s); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'again' || act === 'grow' || act === 'other') { newRound(s, act === 'grow' ? 'grow' : act); root.scrollIntoView({ block: 'start' }); }
    else if (act === 'bwa' || act === 'swa') used('wa');
    else if (act === 'ics') { ics(s); used('ics'); }
    else if (act === 'print') { used('print'); printSheet(); }
    else if (act === 'copy') {
      var out = root.querySelector('.lh-copied'), link = backupLink(s);
      var fail = function () { out.innerHTML = 'Copie desde aquí:<textarea rows="3" readonly></textarea>'; out.querySelector('textarea').value = link; out.querySelector('textarea').select(); };
      if (navigator.clipboard) navigator.clipboard.writeText(link).then(function () { out.textContent = 'Enlace copiado. Guárdelo.'; }, fail); else fail();
      used('copy');
    }
    else if (act === 'take' || act === 'keep') {
      if (act === 'take') { var inc = incoming; if (s) inc.past = archive(s); save(inc); used('restore'); }
      incoming = null; board(act === 'take' ? 'La tabla del enlace se cargó.' : 'Se conserva la tabla de este dispositivo.');
    }
  });
  root.addEventListener('input', function (e) {
    var a = e.target.closest('[data-refl]'); if (!a) return;
    var s = load(); s.refl = s.refl || {}; var k = a.getAttribute('data-refl');
    s.refl[k] = s.refl[k] || {}; s.refl[k][a.getAttribute('data-q')] = a.value; save(s);
  });

  // דפדפן פנימי (וואטסאפ, פייסבוק, אינסטגרם): השמירה שם לא אמינה
  if (/FBAN|FBAV|Instagram|WhatsApp|; wv\)/.test(navigator.userAgent) && !window.HakelimApp) document.getElementById('lh-inapp').hidden = false;

  var incoming = window.lhBackup ? unpack(window.lhBackup) : null;
  function start() {
    var s = load();
    if (incoming) {
      if (!s) { save(incoming); incoming = null; used('restore'); return board('La tabla se restauró desde el enlace.'); }
      var a = count(s), b = count(incoming);
      root.innerHTML = '<div class="lh-box"><h2>Ya hay una tabla en este dispositivo</h2><p>En el dispositivo: ' + esc(s.task) + ' (' + a.all + ' días)</p><p>En el enlace: ' + esc(incoming.task) + ' (' + b.all + ' días)</p>' +
        '<div class="lh-row"><button type="button" class="btn btn-gold" data-act="take">Cargar la del enlace</button><button type="button" class="btn btn-line" data-act="keep">Conservar la del dispositivo</button></div></div>';
      return;
    }
    board();
  }
  window.addEventListener('hashchange', function () { if (location.hash.indexOf('#b=') === 0) { incoming = unpack(location.hash.slice(3)); history.replaceState(null, '', location.pathname + location.search); start(); } });
  if (navigator.storage && navigator.storage.persist && load()) navigator.storage.persist().catch(function () {});
  start();
})();
