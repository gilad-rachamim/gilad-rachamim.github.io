/* מחשבון דמי לידה 2026 - הערכה בלבד לשכירות. הכול מחושב בדפדפן, שום נתון לא נשלח.
   מקור: אתר המוסד לביטוח לאומי, דפי דמי לידה (סכום החל מ-1.1.2026, תנאי זכאות, תקופת זכאות), נבדק 3.12.2026.
   עדכון שנתי = החלפת הקבועים בראש הקובץ. */
(function (root) {
  var CAP = 1752.33;            /* תקרה יומית */
  var FULL_DAYS = 105, PART_DAYS = 56;      /* 15 ו-8 שבועות */
  var EXTRA_FULL = 21, EXTRA_PART = 14;     /* לכל ילד נוסף: 3 ו-2 שבועות */
  /* סכום יומי = הגבוה מבין שכר 3 חודשים / 90 ושכר 6 חודשים / 180 */
  function dailyWage(sum3, sum6) { return Math.max(sum3 / 90, sum6 / 180); }
  /* אכשרה: מלא = 10 מתוך 14 או 15 מתוך 22; חלקי = 6 מתוך 14 */
  function kind(m14, m22) { return (m14 >= 10 || m22 >= 15) ? 'full' : (m14 >= 6 ? 'part' : 'none'); }
  function calc(o) {
    var s3 = o.sum3, s6 = o.sum6;
    if (!(s3 >= 0) || !(s6 >= 0) || (s3 === 0 && s6 === 0)) return null;
    var w = dailyWage(s3, s6), daily = Math.min(w, CAP), k = kind(o.m14, o.m22), kids = Math.max(1, o.kids || 1) - 1;
    var days = k === 'full' ? FULL_DAYS + kids * EXTRA_FULL : k === 'part' ? PART_DAYS + kids * EXTRA_PART : 0;
    return { wage: w, daily: daily, capped: w > CAP, kind: k, days: days, weeks: days / 7, total: daily * days, month: daily * 30 };
  }
  var api = { calc: calc, dailyWage: dailyWage, kind: kind, CAP: CAP };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.KesefDmeyLeida = api;
  var doc = root.document;
  if (!doc.getElementById('dl-m3')) return;
  function $(i) { return doc.getElementById(i); }
  function num(i) { var v = parseFloat(String($(i).value).replace(/[,\s₪]/g, '')); return isFinite(v) && v >= 0 ? v : 0; }
  function sh(v) { return '₪' + (Math.round(v * 100) / 100).toLocaleString('es-419', { minimumFractionDigits: 0, maximumFractionDigits: 2 }); }
  var KEY = 'kelim_dmey_leida', sent = {}, summary = '';
  function used(a) { if (sent[a]) return; sent[a] = 1; if (root.toolUsed) root.toolUsed('kesef_dmey_leida', { action: a }); }
  function run() {
    var m3 = num('dl-m3'), m6 = $('dl-m6').value === '' ? m3 : num('dl-m6'), out = $('dl-out'), w = $('dl-warn');
    var r = m3 || m6 ? calc({ sum3: m3 * 3, sum6: m6 * 6, m14: num('dl-m14'), m22: num('dl-m22'), kids: num('dl-kids') || 1 }) : null;
    if (!r) { out.hidden = true; return; }
    out.hidden = false;
    if (r.kind === 'none') { w.hidden = false; w.textContent = 'Pelos requisitos (pelo menos 6 meses de trabalho nos últimos 14), você não tem direito. Os valores abaixo são apenas um exemplo.'; r = calc({ sum3: m3 * 3, sum6: m6 * 6, m14: 10, m22: 15, kids: num('dl-kids') || 1 }); }
    else if (r.kind === 'part') { w.hidden = false; w.textContent = 'Direito parcial: 8 semanas em vez de 15, conforme os meses de trabalho informados.'; }
    else { w.hidden = true; w.textContent = ''; }
    $('dl-day').textContent = sh(r.daily);
    $('dl-daysub').textContent = r.capped ? 'Foi atingido o teto diário. Pelo salário, o valor seria de ' + sh(r.wage) + ' por dia.' : 'Bruto, antes de descontar o imposto e as contribuições, por dia.';
    $('dl-days').textContent = String(r.days) + ' (' + Math.round(r.weeks) + ' semanas)';
    $('dl-total').textContent = sh(r.total);
    $('dl-month').textContent = sh(r.month);
    summary = 'Auxílio-maternidade 2026 (estimativa, bruto): ' + sh(r.daily) + ' por dia, ' + r.days + ' dias, no total ' + sh(r.total) + '.';
    try { root.localStorage.setItem(KEY, JSON.stringify({ a: $('dl-m3').value, b: $('dl-m6').value, c: $('dl-m14').value, d: $('dl-m22').value, k: $('dl-kids').value })); } catch (x) {}
    used('calc');
  }
  try { var st = JSON.parse(root.localStorage.getItem(KEY) || 'null'); if (st) { $('dl-m3').value = st.a; $('dl-m6').value = st.b; $('dl-m14').value = st.c; $('dl-m22').value = st.d; $('dl-kids').value = st.k; } } catch (x) {}
  ['dl-m3', 'dl-m6', 'dl-m14', 'dl-m22', 'dl-kids'].forEach(function (i) { $(i).addEventListener('input', run); });
  var copy = $('dl-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = summary + ' https://hakelim.com/kesef/dmey-leida/', done = function (m) { $('dl-copied').textContent = m; used('copy'); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done('Copiado ✓'); }, function () { done('Não foi possível copiar'); });
    else done('Seu navegador não permite copiar');
  });
  run();
})(typeof window !== 'undefined' ? window : this);
