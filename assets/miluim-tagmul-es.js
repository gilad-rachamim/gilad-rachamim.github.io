/* מחשבון תגמולי מילואים 2026 - הערכה בלבד. הכול מחושב בדפדפן, שום נתון לא נשלח.
   מקור: המוסד לביטוח לאומי, "סכום התגמול - מילואים" (החל ב-1.1.2026) ו"פיצוי לעובד עצמאי", נבדק 3.12.2026.
   שכר יומי = ברוטו 3 החודשים שלפני השירות / 90; מינימום 328.76, מקסימום 1,730.33 ליום.
   תוספת 40% לפי שארית ימי השירות בחלוקה ל-7: 0, 0.4, 0.8, 1.2, 1.6, 2, 1 ימים.
   חצי יום = מחצית. עצמאי: פיצוי 25% נוסף, והתגמול והפיצוי יחד עד התגמול המקסימלי. */
(function (root) {
  var MIN = 328.76, MAX = 1730.33, EXTRA = [0, 0.4, 0.8, 1.2, 1.6, 2, 1], COMP = 0.25;
  function extra(days) { days = Math.floor(days); return days > 0 ? EXTRA[days % 7] : 0; }
  /* type: s שכיר, a עצמאי, m סטודנט או לא עובד; monthly = ממוצע חודשי ברוטו (לעצמאי: מקדמה חודשית) */
  function daily(type, monthly) {
    if (type === 'm') return MIN;
    return Math.min(MAX, Math.max(MIN, (monthly || 0) * 3 / 90));
  }
  function calc(type, monthly, days, half) {
    days = Math.max(0, Math.floor(days || 0)); half = Math.max(0, Math.floor(half || 0));
    var d = daily(type, monthly), x = extra(days), paid = days + x, units = paid + 0.5 * half;
    var tag = d * units, comp = type === 'a' ? Math.max(0, Math.min(tag * COMP, MAX * units - tag)) : 0;
    return { daily: d, extra: x, paid: paid, tagmul: tag, comp: comp, total: tag + comp,
             raw: type === 'm' ? MIN : (monthly || 0) / 30, min: MIN, max: MAX };
  }
  var api = { calc: calc, extra: extra, daily: daily, MIN: MIN, MAX: MAX };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.MiluimTagmul = api;
  var doc = root.document;
  if (!doc.getElementById('tg-tool')) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s₪]/g, '')); return isFinite(v) && v > 0 ? v : 0; }
  function sh(v) { return '₪' + (Math.round(v * 100) / 100).toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  function dn(v) { return (Math.round(v * 10) / 10).toLocaleString('es-MX'); }
  var type = 's', sent = false, KEY = 'kelim_miluim_tagmul', summary = '';
  var LBL = { s: 'Salario bruto mensual promedio de los 3 meses anteriores al servicio de reserva (₪)', a: 'Anticipo mensual al Bituaj Leumí: ingreso anual dividido entre 12 (₪)' };
  function setType(t) {
    type = t;
    [].forEach.call(doc.querySelectorAll('#tg-tool [data-type]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-type') === t ? 'true' : 'false'); });
    $('tg-inc-f').hidden = t === 'm';
    if (LBL[t]) $('tg-inc-l').textContent = LBL[t];
    run();
  }
  function run() {
    var inc = num('tg-inc'), days = num('tg-days'), half = num('tg-half'), out = $('tg-out');
    if ((!days && !half) || (type !== 'm' && !inc)) { out.hidden = true; return; }
    var r = calc(type, inc, days, half);
    out.hidden = false;
    $('tg-total').textContent = sh(r.total); $('tg-daily').textContent = sh(r.daily);
    $('tg-paid').textContent = dn(r.paid); $('tg-extra').textContent = dn(r.extra);
    $('tg-tag').textContent = sh(r.tagmul);
    $('tg-comp-r').hidden = type !== 'a'; $('tg-comp').textContent = sh(r.comp);
    var n = $('tg-note');
    if (type === 'm') n.textContent = 'Estudiante, sin empleo o salario bajo: la compensación se calcula sobre el monto mínimo, ' + sh(r.min) + ' por día.';
    else if (r.raw < r.min) n.textContent = 'Su salario diario (' + sh(r.raw) + ') es inferior al mínimo: por eso el Bituaj Leumí paga ' + sh(r.min) + ' por día.';
    else if (r.raw > r.max) n.textContent = 'Su salario diario (' + sh(r.raw) + ') supera el tope: por eso la compensación se limita a ' + sh(r.max) + ' por día.';
    else n.textContent = 'Salario diario = salario de 3 meses dividido entre 90 = ' + sh(r.daily) + '.';
    summary = 'Compensación de reserva estimada: ' + sh(r.total) + ' (calculadora 2026 de compensación de reserva, las herramientas de Gilad Rachamim)';
    if (!sent && root.toolUsed) { sent = true; root.toolUsed('miluim_tagmul', { how: type }); }
    try { localStorage.setItem(KEY, JSON.stringify({ t: type, i: $('tg-inc').value, d: $('tg-days').value, h: $('tg-half').value })); } catch (e) {}
  }
  try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) { $('tg-inc').value = s.i || ''; $('tg-days').value = s.d || ''; $('tg-half').value = s.h || '0'; type = s.t || 's'; } } catch (e) {}
  ['tg-inc', 'tg-days', 'tg-half'].forEach(function (i) { $(i).addEventListener('input', run); });
  [].forEach.call(doc.querySelectorAll('#tg-tool [data-type]'), function (b) { b.addEventListener('click', function () { setType(b.getAttribute('data-type')); }); });
  $('tg-copy').addEventListener('click', function () {
    try { navigator.clipboard.writeText(summary); $('tg-copied').textContent = 'Copiado'; } catch (e) { $('tg-copied').textContent = summary; }
  });
  setType(type);
})(this);
