// Calculadora de embarazo (version en espanol de herayon.js).
// Formulas: ultima regla + 280 + (ciclo - 28); transferencia D5 + 261, D3 + 263 (ACOG 700).
(function () {
  'use strict';
  var KEY = 'hr1', DAY = 864e5;
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function diff(a, b) { return Math.round((b - a) / DAY); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function g(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function today() { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); }
  var WD = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  // fecha hebrea (calendario hebreo del navegador, nombres de meses en espanol)
  var fmt; try { fmt = new Intl.DateTimeFormat('es-419-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  function heb(d) { return fmt ? fmt.format(d).replace(/\s*A\.?\s*M\.?$/, '') : ''; }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // ultima regla efectiva: termino = esa fecha + 280
  function base(st) {
    var d = parse(st.d); if (!d) return null;
    if (st.m === 'edd') return add(d, -280);
    if (st.m === 'ivf') return add(d, (+st.e === 3 ? 263 : 261) - 280);
    var c = +st.c || 28; return add(d, c - 28);
  }
  function tri(w) { return w < 13 ? 'primer trimestre' : w < 28 ? 'segundo trimestre' : 'tercer trimestre'; }
  function wd(w, d) { return w + (d ? '+' + d : ''); }

  var form = document.getElementById('hr-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var mode = 'lmp';
  var LBL = { lmp: 'Primer día de la última regla', edd: 'Fecha probable de parto indicada por el médico', ivf: 'Fecha de la transferencia de embriones' };
  function setMode(m) {
    mode = m;
    [].forEach.call($('hr-mode').querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m ? 'true' : 'false'); });
    $('hr-date-l').textContent = LBL[m];
    [].forEach.call(form.querySelectorAll('[data-for]'), function (el) { el.hidden = el.getAttribute('data-for') !== m; });
  }
  $('hr-mode').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setMode(b.getAttribute('data-m')); });

  var MILES = [
    ['Translucencia nucal y cribado del primer trimestre', 77, 97],
    ['Fin del primer trimestre', 91],
    ['Ecografía morfológica temprana', 84, 118],
    ['Triple test', 112, 139],
    ['Ecografía morfológica tardía', 140, 174],
    ['Prueba de tolerancia a la glucosa', 168, 202],
    ['Comienzo del tercer trimestre', 196],
    ['Cultivo de estreptococo del grupo B (GBS)', 252, 265],
    ['Semana 37: desde aquí el parto es a término', 259],
    ['Fecha probable de parto (semana 40)', 280],
    ['Semana 42: el equipo médico le explicará cómo seguir', 294]
  ];
  MILES.sort(function (a, b) { return a[1] - b[1]; });

  // ---- calendario: recordatorio para pedir turno 21 dias antes, luego el periodo; preparativos
  var BOOK = 21;
  var TESTS = [
    ['Translucencia nucal y cribado del primer trimestre', 77, 97],
    ['Ecografía morfológica temprana', 84, 118],
    ['Triple test', 112, 139],
    ['Ecografía morfológica tardía', 140, 174],
    ['Prueba de tolerancia a la glucosa', 168, 202],
    ['Cultivo de estreptococo del grupo B (GBS)', 252, 265]
  ];
  var PREP = [
    ['Consultar al médico sobre los suplementos y sus medicamentos habituales', 42, 'Durante el embarazo, el Ministerio de Salud de Israel recomienda suplementos como ácido fólico, hierro, vitamina D y yodo: el médico decide la dosis y lo que le conviene. Nunca suspenda por su cuenta un medicamento habitual.'],
    ['Elegir la maternidad', 182, 'Conviene elegir con tiempo: verifique la distancia desde su casa y, en el sitio del hospital, cómo anotarse para la visita a la sala de partos.'],
    ['Anotarse para la visita a la sala de partos', 210, 'Algunas maternidades piden anotarse entre 6 y 8 semanas antes del parto. Las visitas suelen ser gratuitas.'],
    ['Comprar una silla para el auto e instalarla', 224, 'Hasta el año, el bebé viaja solo en una silla orientada hacia atrás, y la maternidad no lo deja salir sin ella. Instálela con anticipación según las instrucciones del fabricante.'],
    ['Preparar el bolso para la maternidad', 238, 'Los documentos de identidad de ambos padres, la credencial del seguro de salud, la libreta de control del embarazo y la carpeta de estudios, y ropa para el alta del bebé.']
  ];
  function events(L, t) {
    var out = [];
    function put(title, a, b, d) { if (diff(b || a, t) <= 0) out.push({ t: title, a: diff(a, t) > 0 ? t : a, b: b || a, d: d }); }
    TESTS.forEach(function (x) {
      var a = add(L, x[1]), b = add(L, x[2]);
      put('Pedir la orden y sacar turno: ' + x[0], add(a, -BOOK), null, 'El estudio se hace entre el ' + g(a) + ' y el ' + g(b) + '. Pida la orden al médico y saque turno en el lugar y horario que le convengan.');
      put(x[0] + ': el período indicado', a, b, 'La fecha exacta del estudio se fija con el médico o la enfermera.');
    });
    PREP.forEach(function (x) { put(x[0], add(L, x[1]), null, x[2]); });
    put('Fecha probable de parto: ¡mazal tov!', add(L, 280), null, 'La mayoría de los partos ocurren entre la semana 37 y la semana 42.');
    out.sort(function (x, y) { return x.a - y.a; });
    return out;
  }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function gcal(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.t)
      + '&dates=' + ymd(e.a) + '/' + ymd(add(e.b, 1)) + '&details=' + encodeURIComponent(e.d + '\nCalculadora de embarazo: https://hakelim.com/kelim/herayon/es/');
  }
  function esc(x) { return String(x).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function ics(ev) {
    var now = new Date(), st = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//herayon//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    ev.forEach(function (e, i) {
      L.push('BEGIN:VEVENT', 'UID:hr-' + ymd(e.a) + '-' + i + '-' + now.getTime() + '@hakelim.com', 'DTSTAMP:' + st,
        'DTSTART;VALUE=DATE:' + ymd(e.a), 'DTEND;VALUE=DATE:' + ymd(add(e.b, 1)),
        'SUMMARY:' + esc(e.t), 'DESCRIPTION:' + esc(e.d + '\nCalculadora de embarazo: https://hakelim.com/kelim/herayon/es/'), 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.t), 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }

  function render(st) {
    var L = base(st), err = $('hr-err'), res = $('hr-res');
    err.textContent = '';
    if (!L) { err.textContent = 'Elija una fecha.'; res.hidden = true; return; }
    if (st.m === 'lmp' && (+st.c < 21 || +st.c > 40)) { err.textContent = 'La duración del ciclo debe estar entre 21 y 40 días.'; res.hidden = true; return; }
    var t = today(), ga = diff(L, t), edd = add(L, 280);
    if (st.m !== 'edd' && parse(st.d) > t) { err.textContent = 'La fecha elegida todavía no llegó. Verifíquela.'; res.hidden = true; return; }
    if (ga > 300) { err.textContent = 'Según esta fecha, el embarazo ya terminó. Verifique la fecha.'; res.hidden = true; return; }
    var w = Math.floor(ga / 7), d = ga % 7, h = [];
    h.push('<div class="hr-big"><span class="lbl">Fecha probable de parto</span><strong>' + g(edd) + '</strong><span class="hd">' + WD[edd.getDay()] + ' · ' + heb(edd) + '</span></div>');
    if (ga >= 0) {
      var pct = Math.min(100, Math.round(ga / 280 * 100)), r = 280 - ga;
      h.push('<p class="hr-now">Usted está en la semana <b>' + w + '</b>' + (d === 1 ? ' y 1 día' : d ? ' y <b>' + d + '</b> días' : '') + ' · ' + tri(w) + '</p>');
      h.push('<div class="hr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>');
      h.push('<p class="hr-left">' + (r > 0 ? 'Faltan unas ' + Math.floor(r / 7) + ' semanas' + (r % 7 === 1 ? ' y 1 día' : r % 7 ? ' y ' + (r % 7) + ' días' : '') + ' para la fecha prevista.' : r === 0 ? 'Hoy es la fecha prevista. ¡Mazal tov!' : 'Pasaron ' + (-r) + ' días desde la fecha prevista. El equipo médico la sigue de cerca.') + '</p>');
    } else {
      h.push('<p class="hr-now">Según el cálculo, el embarazo comenzará dentro de ' + (-ga) + ' días.</p>');
    }
    var wk = Math.max(4, Math.min(42, w));
    h.push('<a class="hr-week" href="/kelim/herayon/shavua-' + wk + '/"><span class="lbl">Su semana</span><b>Semana ' + wk + ' de embarazo</b><span>' + (w < 4 ? 'Las páginas semanales empiezan en la semana 4: esta es la primera' : 'El bebé, lo que usted siente, un consejo, una palabra amable y una idea de Torá') + ' (en hebreo) →</span></a>');
    h.push('<h3 class="hr-h3">Las fechas importantes</h3><ul class="hr-miles">');
    MILES.forEach(function (m) {
      var a = add(L, m[1]), b = m[2] ? add(L, m[2]) : null, past = diff(b || a, t) > 0;
      var wlab = 'semana ' + wd(Math.floor(m[1] / 7), m[1] % 7) + (m[2] ? '–' + wd(Math.floor(m[2] / 7), m[2] % 7) : '');
      h.push('<li' + (past ? ' class="past"' : '') + '><b>' + m[0] + '</b><span>' + (b ? g(a) + ' – ' + g(b) : g(a) + ' · ' + heb(a)) + '</span><small>' + wlab + '</small></li>');
    });
    h.push('</ul><p class="note">Las fechas de los estudios se fijan con el médico o la enfermera. Los períodos siguen al Ministerio de Salud de Israel.</p>');
    var ev = events(L, t);
    if (ev.length) {
      h.push('<div class="hr-cal"><h3 class="hr-h3">Todo al calendario de una sola vez</h3>'
        + '<p>Todos los estudios y preparativos entran en su calendario con un recordatorio. Tres semanas antes de cada estudio, un aviso le recuerda pedir la orden y sacar turno: así tiene tiempo de elegir el lugar y el horario.</p>'
        + '<button type="button" class="btn btn-gold btn-block" id="hr-ics"><svg class="ic"><use href="#cal"/></svg> Agregar los recordatorios al calendario (' + ev.length + ')</button>'
        + '<p class="opt">Compatible con iPhone, Samsung, Outlook y Google Calendar en la computadora. El archivo se crea en su teléfono.</p>'
        + '<details class="hr-gl"><summary>O agregarlos uno por uno a Google Calendar</summary><ul>');
      ev.forEach(function (e) {
        h.push('<li><span>' + e.t + '<small>' + g(e.a) + '</small></span><a target="_blank" rel="noopener" href="' + gcal(e) + '">+ calendario</a></li>');
      });
      h.push('</ul></details></div>');
    }
    var txt = (ga >= 0 && w >= 1 ? '¡Vamos por la semana ' + w + ' de embarazo! ' : '') + 'Fecha probable de parto: ' + g(edd) + ' (' + heb(edd) + '). Calculadora de embarazo gratis: https://hakelim.com/kelim/herayon/es/';
    h.push('<div class="share-row"><a class="btn btn-gold btn-sm" id="hr-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '"><svg class="ic"><use href="#wa"/></svg> Compartir en WhatsApp</a></div>');
    h.push($('hr-mohel-tpl') ? $('hr-mohel-tpl').innerHTML : '');
    h.push('<p class="disclaimer">La fecha es una estimación. La mayoría de los partos ocurren entre la semana 37 y la semana 42, y es el médico quien determina la fecha exacta, generalmente según la ecografía.</p>');
    res.innerHTML = h.join('');
    res.hidden = false;
    var wa = $('hr-wa'); if (wa) wa.addEventListener('click', function () { if (window.toolUsed) window.toolUsed('herayon_es', { how: 'wa' }); });
    var ib = $('hr-ics');
    if (ib) ib.addEventListener('click', function () {
      var url = URL.createObjectURL(new Blob([ics(ev)], { type: 'text/calendar;charset=utf-8' }));
      if (/iP(hone|ad|od)/.test(navigator.userAgent)) { location.href = url; }
      else { var a = document.createElement('a'); a.href = url; a.download = 'herayon-yoman.ics'; document.body.appendChild(a); a.click(); a.remove(); }
      if (window.toolUsed) window.toolUsed('herayon_es', { how: 'ics', n: ev.length });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var st = { m: mode, d: $('hr-date').value, c: $('hr-cycle').value || 28, e: $('hr-emb').value };
    save(st); render(st);
    $('hr-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.toolUsed) window.toolUsed('herayon_es', { how: 'calc', mode: mode });
  });

  var sv0 = load();
  if (sv0 && sv0.d) {
    setMode(sv0.m || 'lmp'); $('hr-date').value = sv0.d; $('hr-cycle').value = sv0.c || 28; $('hr-emb').value = sv0.e || 5;
    render(sv0);
  } else setMode('lmp');
  window.hrCalc = { base: base, add: add, g: g, heb: heb, events: events, ics: ics };
})();
