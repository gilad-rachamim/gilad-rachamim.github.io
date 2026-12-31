/* מחשבון נקודות זיכוי ממס הכנסה 2026 - הערכה בלבד. הכול מחושב בדפדפן, שום נתון לא נשלח.
   מקורות: פקודת מס הכנסה, לוח העזר של רשות המסים (נקודה = 242 ₪ לחודש, 2,904 ₪ לשנה), "דע זכויותיך וחובותיך" 2025
   (מדריך 2026 טרם פורסם), כל-זכות (נבדק בדצמבר 2026), הודעת רשות המסים מ-18.12.2025 על מילואים.
   עדכון שנתי = החלפת הקבועים בראש הקובץ. */
(function (root) {
  var YEAR = 2026, POINT = 2904, POINT_M = 242;
  var RESIDENT = 2.25, WOMAN = 0.5;
  /* ילדים לפי הגיל שימלאו בשנת המס: [אם/הורה שמקבל את קצבת הילדים, אב/ההורה השני] */
  function childPoints(age, col1) {
    if (age < 0) return 0;
    if (age === 0) return 2.5;
    if (age <= 2) return 4.5;
    if (age === 3) return 3.5;
    if (age <= 5) return 2.5;
    if (age <= 17) return col1 ? 2 : 1;
    if (age === 18) return col1 ? 0.5 : 0;
    return 0;
  }
  /* עולה חדש: נקודות בשנת המס, חודש העלייה הוא החודש הראשון. עלייה מ-2022: 54 חודשים; לפני כן 42 חודשים. */
  function olehMonthRate(k, ay) {
    if (k < 0) return 0;
    if (ay >= 2022) return k < 12 ? 1 / 12 : k < 30 ? 1 / 4 : k < 42 ? 1 / 6 : k < 54 ? 1 / 12 : 0;
    return k < 18 ? 1 / 4 : k < 30 ? 1 / 6 : k < 42 ? 1 / 12 : 0;
  }
  function olehPoints(a, year) {
    var s = 0, mo;
    if (!a || !a.y || !a.m) return 0;
    for (mo = 1; mo <= 12; mo++) s += olehMonthRate((year - a.y) * 12 + (mo - a.m), a.y);
    return s;
  }
  /* חייל משוחרר: 36 חודשים מהחודש שאחרי השחרור; שירות מלא (23 חודשים, חיילת 22): 1/6 לחודש, אחרת 1/12 */
  function soldierPoints(s, woman, year) {
    var rate, tot = 0, mo, k;
    if (!s || !s.y || !s.m) return 0;
    rate = s.months >= (woman ? 22 : 23) ? 1 / 6 : 1 / 12;
    for (mo = 1; mo <= 12; mo++) { k = (year - s.y) * 12 + (mo - s.m) - 1; if (k >= 0 && k < 36) tot += rate; }
    return tot;
  }
  /* תואר (מסיימים מ-1.1.2023): ראשון נקודה לשנה עד 3 שנים, שני חצי נקודה לשנה עד שנתיים, מהשנה שאחרי הסיום */
  function degreePoints(d, year) {
    if (!d || !d.y || d.y < 2023) return 0;
    var k = year - d.y;
    if (d.type === 'ba') return k >= 1 && k <= 3 ? 1 : 0;
    if (d.type === 'ma') return k >= 1 && k <= 2 ? 0.5 : 0;
    return 0;
  }
  /* מילואים כלוחם: ימי שירות בשנה הקודמת */
  function miluimPoints(days) {
    if (!isFinite(days) || days < 30) return 0;
    if (days < 40) return 0.5;
    if (days < 50) return 0.75;
    return Math.min(4, 1 + 0.25 * Math.floor((days - 50) / 5));
  }

  function round(x) { return Math.round(x * 1000) / 1000; }
  function calc(o) {
    var items = [], col1 = o.col1 !== false, total = 0, kids = o.kids || [], i, p, kp = 0;
    function add(id, label, pts) { if (pts > 0) { pts = round(pts); items.push({ id: id, label: label, points: pts }); total += pts; } }
    add('resident', 'Residente em Israel', RESIDENT);
    add('woman', 'Uma mulher', o.woman ? WOMAN : 0);
    for (i = 0; i < kids.length; i++) { p = childPoints(YEAR - kids[i], col1); kp += p; }
    add('kids', 'Filhos (' + kids.length + ')', kp);
    add('single', 'Mãe ou pai solo', o.single ? 1 : 0);
    add('oleh', 'Novo imigrante', olehPoints(o.aliyah, YEAR));
    add('soldier', 'Soldado dispensado', soldierPoints(o.soldier, !!o.woman, YEAR));
    add('degree', o.degree && o.degree.type === 'ma' ? 'Mestrado' : 'Bacharelado', degreePoints(o.degree, YEAR));
    add('miluim', 'Serviço de reserva como soldado de combate', miluimPoints(o.miluim));
    total = round(total);
    return { items: items, total: total, perYear: total * POINT, perMonth: total * POINT_M, year: YEAR };
  }

  var api = { calc: calc, childPoints: childPoints, olehPoints: olehPoints, soldierPoints: soldierPoints, degreePoints: degreePoints, miluimPoints: miluimPoints, POINT: POINT, POINT_M: POINT_M, YEAR: YEAR };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.KesefNekudotZikui = api;

  var doc = root.document;
  if (!doc.getElementById('nz-kids')) return;
  function $(i) { return doc.getElementById(i); }
  function nv(i) { var v = parseInt(String($(i).value).replace(/\D/g, ''), 10); return isFinite(v) ? v : 0; }
  function sh(v) { return '₪' + Math.round(v).toLocaleString('pt-BR'); }
  function pts(v) { return (Math.round(v * 100) / 100).toLocaleString('pt-BR'); }
  var KEY = 'kelim_nekudot_zikui', sent = {}, woman = false, col1 = true, summary = '';
  var FIELDS = ['nz-kids', 'nz-ay', 'nz-am', 'nz-sy', 'nz-sm', 'nz-smo', 'nz-dtype', 'nz-dy', 'nz-miluim'];
  function used(a) { if (sent[a]) return; sent[a] = 1; if (root.toolUsed) root.toolUsed('kesef_nekudot_zikui', { action: a }); }
  function press(group, attr, v) {
    [].forEach.call(doc.querySelectorAll('#' + group + ' button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute(attr) === v ? 'true' : 'false'); });
  }
  function kidsList() {
    var m = String($('nz-kids').value).match(/\d{4}/g) || [];
    return m.map(function (x) { return parseInt(x, 10); }).filter(function (y) { return y >= 1990 && y <= YEAR; });
  }

  function run() {
    var o = {
      woman: woman, col1: col1, kids: kidsList(), single: $('nz-single').checked,
      aliyah: { y: nv('nz-ay'), m: nv('nz-am') }, soldier: { y: nv('nz-sy'), m: nv('nz-sm'), months: nv('nz-smo') },
      degree: { type: $('nz-dtype').value, y: nv('nz-dy') }, miluim: nv('nz-miluim')
    };
    var r = calc(o), body = $('nz-rows');
    body.textContent = '';
    r.items.forEach(function (x) {
      var tr = doc.createElement('tr'), a = doc.createElement('th'), b = doc.createElement('td'), c = doc.createElement('td');
      a.setAttribute('scope', 'row'); a.textContent = x.label; b.textContent = pts(x.points); c.textContent = sh(x.points * POINT);
      tr.appendChild(a); tr.appendChild(b); tr.appendChild(c); body.appendChild(tr);
    });
    $('nz-total').textContent = pts(r.total);
    $('nz-year').textContent = sh(r.perYear);
    $('nz-month').textContent = sh(r.perMonth);
    summary = 'Pontos de crédito tributário 2026 (estimativa): ' + pts(r.total) + ' pontos, valendo ' + sh(r.perYear) + ' por ano, ' + sh(r.perMonth) + ' por mês.';
    try { root.localStorage.setItem(KEY, JSON.stringify({ w: woman, c: col1, s: $('nz-single').checked, v: FIELDS.map(function (i) { return $(i).value; }) })); } catch (e) {}
    used('calc');
  }

  try {
    var st = JSON.parse(root.localStorage.getItem(KEY) || 'null');
    if (st) { woman = !!st.w; col1 = st.c !== false; $('nz-single').checked = !!st.s; FIELDS.forEach(function (i, n) { if (st.v && st.v[n] !== undefined) $(i).value = st.v[n]; }); }
  } catch (e) {}
  press('nz-sex', 'data-w', woman ? '1' : '0'); press('nz-role', 'data-c', col1 ? '1' : '0');
  FIELDS.concat(['nz-single']).forEach(function (i) { $(i).addEventListener('input', run); $(i).addEventListener('change', run); });
  [].forEach.call(doc.querySelectorAll('#nz-sex button'), function (b) { b.addEventListener('click', function () { woman = b.getAttribute('data-w') === '1'; press('nz-sex', 'data-w', woman ? '1' : '0'); run(); }); });
  [].forEach.call(doc.querySelectorAll('#nz-role button'), function (b) { b.addEventListener('click', function () { col1 = b.getAttribute('data-c') === '1'; press('nz-role', 'data-c', col1 ? '1' : '0'); run(); }); });
  var copy = $('nz-copy');
  if (copy) copy.addEventListener('click', function () {
    var text = summary + ' https://hakelim.com/kesef/nekudot-zikui/';
    var done = function (m) { $('nz-copied').textContent = m; used('copy'); };
    if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { done('Copiado ✓'); }, function () { done('Não foi possível copiar'); });
    else done('Seu navegador não suporta cópia');
  });
  run();
})(typeof window !== 'undefined' ? window : this);
