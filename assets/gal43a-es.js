/* גל 43, קבוצה a: לוח לועזי, שעון קיץ/חורף, ראש חודש */
(function () {
  'use strict';
  var MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var ES_M = { tishri: 'Tishrei', heshvan: 'Jeshván', nisan: 'Nisán', sivan: 'Siván' };
  function esMonth(m) { m = String(m).toLowerCase(); return ES_M[m] || m.replace(/^./, function (c) { return c.toUpperCase(); }).replace(/ i+$/i, function (r) { return r.toUpperCase(); }); }
  var WD = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'Shabat'];
  var DAY = 86400000;
  var heFmt = null;

  // כל התאריכים כאן הם 12:00 UTC, כדי שמעבר שעון לא יזיז יום
  function mk(y, m, d) { var x = new Date(Date.UTC(2000, m, d, 12)); x.setUTCFullYear(y, m, d); return x; }
  function add(dt, n) { return new Date(dt.getTime() + n * DAY); }
  function today() { var n = new Date(); return mk(n.getFullYear(), n.getMonth(), n.getDate()); }
  function fmtDate(dt) { return dt.getUTCDate() + ' de ' + MONTHS[dt.getUTCMonth()] + ' de ' + dt.getUTCFullYear(); }
  function num(dt) { return dt.getUTCDate() + '/' + (dt.getUTCMonth() + 1) + '/' + dt.getUTCFullYear(); }
  function dayName(dt) { var w = dt.getUTCDay(); return w === 6 ? 'Shabat' : '' + WD[w]; }
  function heb(dt) {
    if (!heFmt) heFmt = new Intl.DateTimeFormat('es-u-ca-hebrew', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
    var o = {};
    heFmt.formatToParts(dt).forEach(function (p) { o[p.type] = p.value; });
    return { d: parseInt(o.day, 10), m: esMonth(o.month), y: parseInt(o.year, 10) };
  }
  function gem(n) { return String(n);
    if (n === 15) return 'ט״ו';
    if (n === 16) return 'ט״ז';
    var t = ['', 'י', 'כ', 'ל'][Math.floor(n / 10)], u = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'][n % 10];
    var s = t + u;
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
  }

  function heYear(y) { return String(y);
    var n = y % 1000, s = '', H = [['ת', 400], ['ש', 300], ['ר', 200], ['ק', 100]], i;
    for (i = 0; i < H.length; i++) while (n >= H[i][1]) { s += H[i][0]; n -= H[i][1]; }
    if (n === 15) s += 'טו';
    else if (n === 16) s += 'טז';
    else s += ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'][Math.floor(n / 10)] + ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'][n % 10];
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
  }

  /* ---- לוח לועזי ---- */
  function monthTable(y, m, now, withHeb) {
    var first = mk(y, m, 1), len = mk(y, m + 1, 0).getUTCDate(), start = first.getUTCDay(), i, cells = [], rows = '';
    for (i = 0; i < start; i++) cells.push('<td></td>');
    for (i = 1; i <= len; i++) {
      var dt = mk(y, m, i), cls = [], sm = '';
      if (now && dt.getTime() === now.getTime()) cls.push('g43-today');
      if (dt.getUTCDay() === 6) cls.push('g43-shabat');
      if (withHeb) {
        var h = heb(dt);
        sm = '<small>' + gem(h.d) + (h.d === 1 || i === 1 ? ' ' + h.m : '') + '</small>';
      }
      cells.push('<td' + (cls.length ? ' class="' + cls.join(' ') + '"' : '') + (cls.indexOf('g43-today') > -1 ? ' aria-current="date"' : '') + '>' + i + sm + '</td>');
    }
    while (cells.length % 7) cells.push('<td></td>');
    for (i = 0; i < cells.length; i += 7) rows += '<tr>' + cells.slice(i, i + 7).join('') + '</tr>';
    return '<table class="g43-cal"><caption><b>' + MONTHS[m].charAt(0).toUpperCase() + MONTHS[m].slice(1) + ' ' + y + '</b></caption><tr>' +
      ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Shab'].map(function (d) { return '<th scope="col">' + d + '</th>'; }).join('') + '</tr>' + rows + '</table>';
  }
  function yearTables(y, now, withHeb) {
    var out = '';
    for (var m = 0; m < 12; m++) out += monthTable(y, m, now, withHeb);
    return out;
  }

  /* ---- שעון קיץ וחורף ---- */
  function lastSunday(y, m) { var end = mk(y, m + 1, 0); return add(end, -end.getUTCDay()); }
  function clockYear(y) {
    var spring = add(lastSunday(y, 2), -2), autumn = lastSunday(y, 9);
    // קיץ: שישי 02:00 לפי UTC+2 = 00:00 UTC. חורף: ראשון 02:00 לפי UTC+3 = 23:00 UTC ביום הקודם
    return {
      spring: { date: spring, at: spring.getTime() - 12 * 3600000, kind: 'summer' },
      autumn: { date: autumn, at: autumn.getTime() - 13 * 3600000, kind: 'winter' }
    };
  }
  function nextChange(ms, kind) {
    var y = new Date(ms).getUTCFullYear();
    for (var i = y; i < y + 3; i++) {
      var c = clockYear(i), list = [c.spring, c.autumn];
      for (var j = 0; j < 2; j++) if (list[j].at > ms && (!kind || list[j].kind === kind)) return list[j];
    }
  }
  function changeText(c) {
    return c.kind === 'winter'
      ? 'Se cambia al horario de invierno en la noche del sábado al domingo, ' + fmtDate(c.date) + ', a las 2:00. Se atrasa el reloj una hora, a la 1:00.'
      : 'Se cambia al horario de verano en la noche del jueves al viernes, ' + fmtDate(c.date) + ', a las 2:00. Se adelanta el reloj una hora, a las 3:00.';
  }
  function leftText(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    return 'Tiempo restante · días: ' + Math.floor(s / 86400) + ' · horas: ' + Math.floor(s % 86400 / 3600) + ' · minutos: ' + Math.floor(s % 3600 / 60) + ' · segundos: ' + (s % 60);
  }

  /* ---- ראש חודש ---- */
  function roshList(from, count) {
    var out = [], d = add(from, -2);
    while (out.length < count) {
      var h = heb(d);
      if (h.d === 1 && h.m !== 'Tishrei') {
        var prev = add(d, -1), dates = heb(prev).d === 30 ? [prev, d] : [d];
        if (d.getTime() >= from.getTime()) out.push({ month: h.m, year: h.y, dates: dates });
      }
      d = add(d, 1);
    }
    return out;
  }
  function daysWord(n) { return n === 1 ? 'Mañana' : n === 2 ? 'Pasado mañana' : 'En ' + n + ' días'; }
  function roshSummary(r, now) {
    var n = Math.round((r.dates[0] - now) / DAY), two = r.dates.length === 2;
    var when = n <= 0 ? '¡Hoy es Rosh Jodesh!' : daysWord(n);
    var list = r.dates.map(function (x) { return dayName(x) + ', ' + fmtDate(x); }).join(' y ');
    var eve = add(r.dates[0], -1);
    return '<p class="g43-out">Rosh Jodesh ' + r.month + ' ' + heYear(r.year) + ': ' + list + '</p>' +
      '<p class="g43-note"><b>' + when + '</b>. ' + (two ? 'Rosh Jodesh de dos días.' : 'Rosh Jodesh de un día.') +
      ' Comienza ' + (eve.getUTCDay() === 6 ? 'al terminar Shabat' : 'la noche del ' + dayName(eve)) + ', ' + num(eve) + (eve.getUTCDay() === 6 ? '.' : ', al ponerse el sol.') + '</p>';
  }
  function roshRows(list) {
    return list.map(function (r) {
      return ['Rosh Jodesh ' + r.month + ' ' + heYear(r.year), r.dates.map(num).join(' y '), r.dates.map(function (x) { var w = x.getUTCDay(); return w === 6 ? 'Shabat' : WD[w]; }).join(' y '), r.dates.length === 2 ? 'dos' : 'uno'];
    });
  }
  function roshTable(list) {
    return '<table><tr><th scope="col">Rosh Jodesh</th><th scope="col">Fecha civil</th><th scope="col">Día de la semana</th><th scope="col">Días</th></tr>' +
      roshRows(list).map(function (r) { return '<tr><td>' + r.join('</td><td>') + '</td></tr>'; }).join('') + '</table>';
  }

  var api = {
    mk: mk, add: add, heb: heb, gem: gem, num: num, fmtDate: fmtDate, dayName: dayName, MONTHS: MONTHS, monthTable: monthTable, clockYear: clockYear,
    nextChange: nextChange, changeText: changeText, leftText: leftText, roshList: roshList, roshSummary: roshSummary, roshRows: roshRows, roshTable: roshTable
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  function q(root, name) { return root.querySelector('[data-g43-' + name + ']'); }

  // הדפסה של הלוח בלבד: מסתירים זמנית את כל מה שמסביב
  function printOnly(el) {
    var hidden = [];
    var st = document.createElement('style');
    st.textContent = '@media print{.g43a-hide{display:none!important}.g43-card{border:0!important}.g43-card .g43-cal{break-inside:avoid}}';
    document.head.appendChild(st);
    for (var n = el; n && n !== document.body; n = n.parentNode) {
      Array.prototype.forEach.call(n.parentNode.children, function (s) {
        if (s !== n) { s.classList.add('g43a-hide'); hidden.push(s); }
      });
    }
    function back() {
      hidden.forEach(function (s) { s.classList.remove('g43a-hide'); });
      if (st.parentNode) st.parentNode.removeChild(st);
      window.removeEventListener('afterprint', back);
    }
    window.addEventListener('afterprint', back);
    window.print();
  }

  function initCal(root) {
    var now = today(), y = now.getUTCFullYear(), m = now.getUTCMonth(), whole = false;
    var view = q(root, 'view'), selM = q(root, 'month'), inY = q(root, 'year'), heCb = q(root, 'heb'), info = q(root, 'info');
    function draw() {
      view.innerHTML = whole ? yearTables(y, now, heCb.checked) : monthTable(y, m, now, heCb.checked);
      selM.value = String(m);
      inY.value = String(y);
      var h = heb(now);
      info.textContent = 'Hoy: ' + dayName(now) + ', ' + fmtDate(now) + ' · ' + gem(h.d) + ' ' + h.m;
    }
    function step(d) {
      whole = false;
      var x = mk(y, m + d, 1);
      if (x.getUTCFullYear() < 1900 || x.getUTCFullYear() > 2200) return;
      y = x.getUTCFullYear(); m = x.getUTCMonth(); draw();
    }
    function jump() {
      var v = parseInt(inY.value, 10);
      if (!(v >= 1900 && v <= 2200)) { info.textContent = 'Escriba un año entre 1900 y 2200'; return; }
      y = v; m = parseInt(selM.value, 10); draw();
    }
    q(root, 'prev').addEventListener('click', function () { step(-1); });
    q(root, 'next').addEventListener('click', function () { step(1); });
    q(root, 'now').addEventListener('click', function () { whole = false; y = now.getUTCFullYear(); m = now.getUTCMonth(); draw(); });
    q(root, 'all').addEventListener('click', function () { whole = true; y = 2027; draw(); });
    q(root, 'print').addEventListener('click', function () { printOnly(root); });
    selM.addEventListener('change', function () { whole = false; jump(); });
    inY.addEventListener('change', jump);
    heCb.addEventListener('change', draw);
    draw();
  }

  function initClock(root) {
    var out = q(root, 'next'), left = q(root, 'left'), other = q(root, 'other'), cur = null;
    function tick() {
      var ms = Date.now(), c = nextChange(ms);
      if (!cur || cur !== c.at) {
        cur = c.at;
        out.textContent = changeText(c);
        var second = nextChange(c.at + 1000);
        other.textContent = 'Después: ' + changeText(second);
      }
      left.textContent = leftText(c.at - ms);
    }
    tick();
    setInterval(tick, 1000);
  }

  function initRosh(root) {
    var now = today(), list = roshList(now, 14);
    q(root, 'next').innerHTML = roshSummary(list[0], now);
    var t = document.querySelector('[data-g43-table]');
    if (t) t.innerHTML = roshTable(list);
  }

  var init = { lz: initCal, sh: initClock, rc: initRosh };
  Array.prototype.forEach.call(document.querySelectorAll('[data-g43]'), function (el) {
    var f = init[el.getAttribute('data-g43')];
    if (f) f(el);
  });
})();
