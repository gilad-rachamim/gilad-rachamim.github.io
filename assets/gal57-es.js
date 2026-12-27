/* גל 57: מחשבון זמן טיסה – משך משוער ושעת נחיתה לפי שעון מקומי */
(function () {
  'use strict';
  var box = document.querySelector('[data-g57]');
  if (!box) return;
  function el(n) { return box.querySelector('[data-g57-' + n + ']'); }
  var dest = el('dest'), date = el('date'), time = el('time'), out = el('out'), back = false;
  var IL = 'Asia/Jerusalem';

  function offset(tz, ms) {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 60000) * 60000;
  }
  function toUtc(tz, wall) {
    var ms = wall - offset(tz, wall);
    return wall - offset(tz, ms);
  }
  function fmt(tz, ms, opt) {
    opt.timeZone = tz;
    return new Intl.DateTimeFormat('es-419', opt).format(new Date(ms));
  }
  function dur(m) {
    var h = Math.floor(m / 60), r = m % 60;
    var t = h === 1 ? '1 hora' : h === 2 ? '2 horas' : h + ' horas';
    if (!h) return r + ' minutos';
    return r ? t + ' y ' + r + ' minutos' : t;
  }
  function nearShabbat(tz, ms) {
    var d = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(ms));
    var w, h;
    d.forEach(function (x) { if (x.type === 'weekday') w = x.value; if (x.type === 'hour') h = Number(x.value); });
    return w === 'Sat' || (w === 'Fri' && h >= 13);
  }

  function calc() {
    var o = dest.options[dest.selectedIndex];
    var tz = o.getAttribute('data-tz'), go = Number(o.getAttribute('data-go')), ret = Number(o.getAttribute('data-back'));
    var m = back ? ret : go, name = o.textContent;
    var lines = ['Duración estimada del vuelo ' + (back ? 'desde ' + name + ' hasta Israel' : 'de Israel a ' + name) + ': ' + dur(m)];
    var warn = '';
    if (date.value && time.value) {
      var d = date.value.split('-'), t = time.value.split(':');
      var from = back ? tz : IL, to = back ? IL : tz;
      var dep = toUtc(from, Date.UTC(d[0], d[1] - 1, d[2], t[0], t[1]));
      var arr = dep + m * 60000;
      lines.push('Llegada estimada: ' + fmt(to, arr, { weekday: 'long', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) + ' (hora local: ' + (back ? 'Israel' : name) + ')');
      var diff = Math.round((offset(tz, dep) - offset(IL, dep)) / 60000);
      var gap = dur(Math.abs(diff));
      lines.push(diff === 0 ? 'No hay diferencia horaria con Israel' : 'Diferencia horaria: la hora en ' + name + (diff > 0 ? ' está adelantada respecto de Israel en ' : ' está atrasada respecto de Israel en ') + (/^\d/.test(gap) ? '-' : '') + gap);
      if (nearShabbat(from, dep) || nearShabbat(to, arr)) warn = 'Atención: el vuelo es cercano a Shabat. Verifique los horarios de entrada y salida de Shabat antes de reservar.';
    }
    out.textContent = lines.join('\n');
    el('warn').textContent = warn;
  }

  var n = new Date(Date.now() + 14 * 864e5);
  date.value = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
  time.value = '10:00';
  box.addEventListener('change', calc);
  box.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g57-dir')) {
      back = b.getAttribute('data-g57-dir') === 'back';
      [].forEach.call(box.querySelectorAll('[data-g57-dir]'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      calc();
    }
    if (b.hasAttribute('data-g57-copy') && navigator.clipboard) {
      navigator.clipboard.writeText(out.textContent + '\n' + location.href).then(function () { b.textContent = 'Copiado'; });
    }
  });
  calc();
})();
