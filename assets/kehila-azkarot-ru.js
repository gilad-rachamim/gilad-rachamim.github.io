// יארצייטים של הקהילה: שם + תאריך עברי של הפטירה -> מתי חל השנה, השבת שלפני, הודעה למשפחה, יומן ודף לתלייה.
// הלוח העברי מחושב בטלפון בעזרת Intl (בלי ספרייה ובלי שרת). הכול נשמר בטלפון (localStorage).
// לא מכריעים מנהג: בשנה מעוברת ובחודש בלי ל׳ – מציגים הערה "שואלים את הרב".
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('az-form');
  if (!form) return;
  var KEY = 'kelim-kehila-azkarot', TOOL = 'kehila_azkarot';
  var MK = ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Adar I', 'Adar II', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'];
  var HM = { Tishri: 'Тишрей', Heshvan: 'Хешван', Kislev: 'Кислев', Tevet: 'Тевет', Shevat: 'Шват', Adar: 'Адар', 'Adar I': 'Адар I', 'Adar II': 'Адар II', Nisan: 'Нисан', Iyar: 'Ияр', Sivan: 'Сиван', Tamuz: 'Тамуз', Av: 'Ав', Elul: 'Элул' };
  var WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'Шаббат'];
  function iso(d) { return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
  function dm(s) { var p = s.split('-'); return +p[2] + '.' + +p[1]; }
  function addDays(s, n) { var p = s.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)); return iso(d); }
  var HF;
  try { HF = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', timeZone: 'UTC' }); } catch (e) { HF = null; }
  function hparts(s) {
    var p = s.split('-'), o = {};
    HF.formatToParts(new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]))).forEach(function (x) { o[x.type] = x.value; });
    return { d: +o.day, m: o.month };
  }
  function hlabel(d, m) { return d + ' ' + HM[m]; }
  // טבלה של 390 הימים הבאים (שנה עברית ארוכה היא 385 ימים)
  var now = new Date(), T0 = iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))), TAB = [];
  if (HF) for (var i = 0; i < 390; i++) { var s = addDays(T0, i), hp = hparts(s); TAB.push({ s: s, d: hp.d, m: hp.m, wd: new Date(s + 'T12:00:00Z').getUTCDay() }); }
  function mm(stored, m) {
    if (stored === m) return true;
    if (stored === 'Adar') return m === 'Adar I' || m === 'Adar II';
    if (stored === 'Adar I' || stored === 'Adar II') return m === 'Adar';
    return false;
  }
  function occ(r) {
    var e = -1, f = -1;
    for (var i = 0; i < TAB.length; i++) {
      var x = TAB[i];
      if (mm(r.m, x.m) && x.d === r.d) { e = i; break; }
      if (r.d === 30 && f < 0 && mm(r.m, x.m) && x.d === 29 && TAB[i + 1] && TAB[i + 1].m !== x.m) f = i;
    }
    if (e < 0 && f < 0) return null;
    var o = { i: e, note: '' };
    if (f >= 0 && (e < 0 || f < e)) { o.i = f; o.note = 'В этом году нет 30-го числа, месяц ' + HM[r.m] + ' – спросите раввина, в какой день. 29-го числа:'; }
    var x0 = TAB[o.i];
    o.s = x0.s; o.wd = x0.wd; o.hm = x0.m;
    if (r.m === 'Adar' && x0.m === 'Adar I') {
      for (var j = o.i + 1; j < TAB.length; j++) if (TAB[j].m === 'Adar II' && TAB[j].d === r.d) { o.s2 = TAB[j].s; break; }
    }
    if (r.m === 'Adar' && (x0.m === 'Adar I' || x0.m === 'Adar II')) o.note = 'Год високосный – спросите раввина, в адаре I или в адаре II.';
    o.sat = x0.wd === 6 ? '' : addDays(x0.s, -(x0.wd + 1));
    return o;
  }
  function pick(i) { var x = TAB[Math.min(i, TAB.length - 1)]; return { d: x.d, m: x.m }; }
  // בכניסה הראשונה: דוגמה עם שמות בדויים, בתאריכים שנופלים השבוע, החודש ובהמשך השנה
  function demo() {
    var a = pick(3), b = pick(12), c = pick(26), d = pick(95), e = pick(210);
    return { demo: 1, shul: 'Синагога «Оэль Моше»', sig: 'Габай', theme: 'lavan', items: [
      { id: 'd1', name: 'Яаков бен Сара', d: a.d, m: a.m, fam: 'Сын, Моше', phone: '' },
      { id: 'd2', name: 'Мазаль бат Рахель', d: b.d, m: b.m, fam: 'Дочь, Орит', phone: '' },
      { id: 'd3', name: 'Авраам бен Масуда', d: c.d, m: c.m, fam: 'Внук, Элия', phone: '' },
      { id: 'd4', name: 'Симха бат Якут', d: d.d, m: d.m, fam: '', phone: '' },
      { id: 'd5', name: 'Хаим бен Эстер', d: e.d, m: e.m, fam: 'Брат, Шалом', phone: '' }
    ] };
  }
  var st = null;
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && sv.items) st = sv; } catch (e) {}
  if (!st) st = HF ? demo() : { demo: 0, shul: '', sig: '', theme: 'lavan', items: [] };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  function waNum(p) { var d = String(p || '').replace(/\D/g, ''); if (!d) return ''; if (d[0] === '0') d = '972' + d.slice(1); return d; }
  function when(o) { return '' + WD[o.wd] + ' ' + dm(o.s); }
  function msg(r, o) {
    var t = 'Здравствуйте' + (r.fam ? ' ' + r.fam.replace(/^(сын|дочь|внук|внучка|брат|сестра|жена|муж|отец|мать),?\s*/i, '') : '') + ',\n' +
      'Дата: ' + when(o) + ' (' + hlabel(r.d, r.m) + ') годовщина смерти: ' + r.name + ', благословенной памяти. День начинается накануне вечером, ' + dm(addDays(o.s, -1)) + '.\n' +
      (st.shul || 'Синагога') + ' будет рада удостоить вас алии' + (o.sat && o.sat >= T0 ? ' в шаббат перед этим (' + dm(o.sat) + ')' : '') + ', и помочь во всём, что нужно для возвышения души.\nТолько дайте мне знать.' + (st.sig ? '\n' + st.sig : '');
    var n = waNum(r.phone);
    return (n ? 'https://wa.me/' + n : 'https://api.whatsapp.com/send') + '?text=' + encodeURIComponent(t);
  }
  function gcal(r, o) {
    var a = o.s.replace(/-/g, ''), b = addDays(o.s, 1).replace(/-/g, '');
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Йорцайт: ' + r.name) + '&dates=' + a + '/' + b +
      '&details=' + encodeURIComponent(hlabel(r.d, r.m) + (r.fam ? '\nСемья: ' + r.fam + (r.phone ? ' ' + r.phone : '') : '') + '\nНачинается накануне вечером.');
  }
  function card(x) {
    var r = x.r, o = x.o;
    if (!o) return '<div class="kh-item"><div class="top"><b>' + esc(r.name) + '</b><span>' + hlabel(r.d, r.m) + '</span></div><p class="warn">Дата в этом году не найдена. Проверьте число и месяц.</p><div class="acts"><button type="button" data-del="' + r.id + '">Удалить</button></div></div>';
    var days = o.i === 0 ? 'Сегодня' : o.i === 1 ? 'Завтра' : 'Через ' + o.i + ' дн.';
    return '<div class="kh-item' + (o.i <= 7 ? ' soon' : '') + '"><div class="top"><b>' + esc(r.name) + '</b><span>' + hlabel(r.d, r.m) + ' · ' + days + '</span></div>' +
      (o.note ? '<p class="warn">' + o.note + '</p>' : '') +
      '<p><span class="lbl">В этом году:</span> ' + when(o) + (o.s2 ? ' или ' + dm(o.s2) + ' (адар II)' : '') + ' · начинается вечером ' + dm(addDays(o.s, -1)) + '</p>' +
      '<p><span class="lbl">Шаббат перед этим:</span> ' + (o.sat ? dm(o.sat) + (o.sat < T0 ? ' (уже прошёл)' : '') : 'Йорцайт выпадает на шаббат') + (r.fam ? ' · <span class="lbl">Семья:</span> ' + esc(r.fam) : '') + '</p>' +
      '<div class="acts"><a href="' + msg(r, o) + '" target="_blank" rel="noopener" data-wa1="1">Сообщение семье</a><a href="' + gcal(r, o) + '" target="_blank" rel="noopener" data-cal="1">В календарь</a><button type="button" data-del="' + r.id + '">Удалить</button></div></div>';
  }
  function list() {
    return st.items.map(function (r) { return { r: r, o: HF ? occ(r) : null }; }).sort(function (a, b) { return (a.o ? a.o.i : 999) - (b.o ? b.o.i : 999); });
  }
  function draw() {
    $('az-demo').hidden = !st.demo;
    var L = list(), wk = L.filter(function (x) { return x.o && x.o.i <= 7; }), mo = L.filter(function (x) { return x.o && x.o.i > 7 && x.o.i <= 31; });
    $('az-week').innerHTML = wk.length ? wk.map(card).join('') : '<p class="kh-empty">На ближайшей неделе нет йорцайтов.</p>';
    $('az-month').innerHTML = mo.length ? mo.map(card).join('') : '<p class="kh-empty">В ближайший месяц больше нет йорцайтов.</p>';
    $('az-all').innerHTML = L.length ? L.map(card).join('') : '<p class="kh-empty">Имён пока нет. Добавьте первое выше.</p>';
    var th = st.theme || 'lavan';
    [].forEach.call($('az-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === th); });
    var c = $('az-card'); c.className = 'kh-card t-' + th;
    c.innerHTML = '<h3>Календарь йорцайтов' + (st.shul ? ' – ' + esc(st.shul) : '') + '</h3><p class="s2">По порядку с сегодняшнего дня, на год вперёд</p>' +
      '<table><thead><tr><th>Имя</th><th>Еврейская дата</th><th>В этом году</th><th>Шаббат перед этим</th></tr></thead><tbody>' +
      L.filter(function (x) { return x.o; }).map(function (x) { return '<tr><td class="rl">' + esc(x.r.name) + ' (бл. п.)</td><td>' + hlabel(x.r.d, x.r.m) + '</td><td>' + when(x.o) + (x.o.s2 ? ' / ' + dm(x.o.s2) : '') + '</td><td>' + (x.o.sat ? dm(x.o.sat) : 'в шаббат') + '</td></tr>'; }).join('') +
      '</tbody></table><p class="ft">У вас есть йорцайт, а здесь его нет? Подойдите к габаю.</p>';
    var mt = 'Йорцайты в ближайший месяц' + (st.shul ? ' – ' + st.shul : '') + '\n\n' + wk.concat(mo).map(function (x) { return '• ' + x.r.name + ' (бл. п.) – ' + hlabel(x.r.d, x.r.m) + ' (' + when(x.o) + ')'; }).join('\n');
    $('az-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(mt);
  }
  // בחירת יום וחודש
  var ds = ''; for (var k = 1; k <= 30; k++) ds += '<option value="' + k + '">' + k + '</option>';
  $('az-d').innerHTML = ds;
  $('az-m').innerHTML = MK.map(function (m) { return '<option value="' + m + '">' + HM[m] + '</option>'; }).join('');
  if (HF) { var t0 = hparts(T0); $('az-d').value = String(t0.d); $('az-m').value = t0.m; }
  $('az-conv').addEventListener('click', function () {
    var v = $('az-greg').value, m = $('az-msg');
    if (!v || !HF) { m.textContent = 'Сначала выберите гражданскую дату.'; return; }
    var h = hparts($('az-night').checked ? addDays(v, 1) : v);
    $('az-d').value = String(h.d); $('az-m').value = h.m;
    m.textContent = 'Еврейская дата: ' + hlabel(h.d, h.m) + ' ✓';
  });
  function fill() { $('az-shul').value = st.shul || ''; $('az-sig').value = st.sig || ''; }
  ['shul', 'sig'].forEach(function (k) { $('az-' + k).addEventListener('input', function () { st[k] = this.value.trim(); save(); draw(); }); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('az-name').value.trim(), m = $('az-msg');
    if (!name) { m.textContent = 'Не указано имя умершего.'; $('az-name').focus(); return; }
    if (st.demo) { st.items = []; st.demo = 0; }
    st.items.push({ id: 'z' + Date.now(), name: name, d: +$('az-d').value, m: $('az-m').value, fam: $('az-fam').value.trim(), phone: $('az-phone').value.trim() });
    save(); draw();
    m.textContent = 'Добавлено в список ✓';
    ['az-name', 'az-fam', 'az-phone', 'az-greg'].forEach(function (id) { $(id).value = ''; });
    used('add');
  });
  $('az-demo-x').addEventListener('click', function () { st.items = []; st.demo = 0; save(); draw(); });
  $('az-theme').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; st.theme = b.getAttribute('data-t'); save(); draw(); });
  document.querySelector('.tool').addEventListener('click', function (e) {
    var t = e.target.closest('[data-del],[data-wa1],[data-cal]'); if (!t) return;
    if (t.hasAttribute('data-wa1')) { used('wa'); return; }
    if (t.hasAttribute('data-cal')) { used('calendar'); return; }
    var id = t.getAttribute('data-del'), r = st.items.filter(function (x) { return x.id === id; })[0]; if (!r) return;
    if (!confirm('Удалить ' + r.name + ' из списка?')) return;
    st.items = st.items.filter(function (x) { return x !== r; }); save(); draw();
  });
  $('az-print').addEventListener('click', function () { used('print'); window.print(); });
  $('az-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
