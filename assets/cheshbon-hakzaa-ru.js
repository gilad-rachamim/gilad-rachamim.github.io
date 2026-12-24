// בודק מספר הקצאה (חשבוניות ישראל): לפי תאריך החשבונית, הסכום לפני מע"מ וסוג הלקוח.
// הרפים: הודעת רשות המסים 24.5.2026 (gov.il/he/pages/pa240525-1). "עולה על" = יותר מהרף.
(function () {
  'use strict';
  var CH = window.CH; if (!CH || !CH.$('hakzaa')) return;
  var $ = CH.$, TOOL = 'cheshbon_hakzaa', KEY = 'kelim-cheshbon-hakzaa';
  var STEPS = [ // [מתאריך, רף לפני מע"מ]
    ['2026-06-01', 5000], ['2026-01-01', 10000], ['2025-01-01', 20000], ['2024-05-05', 25000]
  ];
  function limit(d) { var s = CH.iso(d); for (var i = 0; i < STEPS.length; i++) if (s >= STEPS[i][0]) return STEPS[i][1]; return null; }
  function vat(d) { return CH.iso(d) >= '2025-01-01' ? 0.18 : 0.17; }
  function judge(amt, d, incl, buyer) {
    var rate = vat(d), ex = incl ? CH.r2(amt / (1 + rate)) : amt, lim = limit(d);
    var r = { ex: ex, lim: lim, rate: rate };
    if (buyer === 'p') { r.need = false; r.why = 'Частный клиент или осек патур не засчитывает НДС, поэтому номер распределения не нужен.'; return r; }
    if (lim == null) { r.need = false; r.why = 'На эту дату обязательного номера распределения ещё не было (он введён с 5.5.2024).'; return r; }
    r.need = ex > lim;
    r.why = r.need ? 'Сумма без НДС (' + CH.money(ex) + ') выше порога ' + CH.money(lim, 0) + '.' : 'Сумма без НДС (' + CH.money(ex) + ') не выше порога ' + CH.money(lim, 0) + '.';
    return r;
  }

  // ---------- חשבונית אחת ----------
  var amtIn = $('hk-amt'), dateIn = $('hk-date'), res = $('hk-res');
  var st = CH.load(KEY, null) || { vat: 'ex', buy: 'm', mvat: 'ex', list: '' };
  function pickedAmt() {
    var v = amtIn.value, n = CH.num(v);
    if (isNaN(n)) { var m = String(v).match(/-?\d[\d,]*(\.\d+)?/); n = m ? CH.num(m[0]) : NaN; }
    return n;
  }
  var lastKey = '';
  function showOne() {
    var n = pickedAmt(), d = dateIn.value ? CH.date(dateIn.value) : new Date();
    if (!isFinite(n) || n <= 0) { res.innerHTML = '<p class="hint">Введите сумму, например 7,500.</p>'; return; }
    var r = judge(n, d, st.vat === 'in', st.buy);
    var h = '<h3>' + (r.need ? '<span class="bad">Нужен номер распределения</span>' : '<span class="ok">Номер распределения не нужен</span>') + '</h3>';
    h += '<p class="g" style="margin-top:.4rem">' + CH.esc(r.why) + '</p><div class="sum">';
    if (st.vat === 'in') h += '<div>Сумма с НДС<b>' + CH.money(n) + '</b></div><div>НДС ' + Math.round(r.rate * 100) + '%<b>' + CH.money(CH.r2(n - r.ex)) + '</b></div>';
    h += '<div>Без НДС<b>' + CH.money(r.ex) + '</b></div>';
    if (r.lim) h += '<div>Порог на дату ' + CH.heDate(d) + '<b>' + CH.money(r.lim, 0) + '</b></div>';
    h += '</div>';
    if (r.need) h += '<p class="hint">Тот, кто выставляет счёт, запрашивает номер из программы для счетов или в <a class="gold" href="https://www.gov.il/he/service/request-assignment-number-for-tax-invoice" target="_blank" rel="noopener">сервисе Налогового управления (на иврите)</a>. Без номера распределения клиент не сможет зачесть НДС.</p>';
    else if (r.lim && st.buy === 'm') h += '<p class="hint">До ' + CH.money(r.lim * (1 + r.rate), 0) + ' с НДС — без номера распределения.</p>';
    res.innerHTML = h;
    var k = [n, dateIn.value, st.vat, st.buy].join('|'); if (k !== lastKey) { lastKey = k; CH.used(TOOL, 'check'); }
  }
  var t; amtIn.addEventListener('input', function () { clearTimeout(t); t = setTimeout(showOne, 200); });
  dateIn.addEventListener('change', showOne);
  CH.seg($('hk-vat'), function (v) { st.vat = v; CH.save(KEY, st); showOne(); });
  CH.seg($('hk-buy'), function (v) { st.buy = v; CH.save(KEY, st); showOne(); });
  $('hk-one').addEventListener('submit', function (e) { e.preventDefault(); showOne(); });

  // ---------- רשימה ----------
  var out = $('hk-out'), msg = $('hk-msg');
  function runMany() {
    var rows = CH.rows($('hk-list').value).slice(0, 5000), list = [], skipped = 0;
    rows.forEach(function (r) {
      var d = null, nums = [], txt = [];
      r.forEach(function (c) {
        var dd = !d && /[./\-]/.test(c) ? CH.date(c) : null;
        if (dd) { d = dd; return; }
        var n = CH.num(c); if (isFinite(n) && c !== '') nums.push([c, n]); else if (c) txt.push(c);
      });
      if (!d || !nums.length) { if (r.join('').trim() && !/תאריך|סכום/.test(r.join(' '))) skipped++; return; }
      var amt = nums[nums.length - 1][1];              // הסכום = המספר האחרון בשורה
      var other = nums.slice(0, -1).map(function (x) { return x[0]; }); // מספר חשבונית וכו'
      list.push({ d: d, amt: amt, note: other.concat(txt).join(' · '), r: judge(amt, d, st.mvat === 'in', 'm') });
    });
    if (!list.length) { msg.textContent = 'Не найдено строк с датой и суммой. Вставьте из Excel: в каждой строке дата и сумма.'; out.innerHTML = ''; return; }
    st.list = $('hk-list').value.slice(0, 60000); CH.save(KEY, st);
    var need = list.filter(function (x) { return x.r.need; }), sum = 0;
    need.forEach(function (x) { sum += x.r.ex; });
    msg.textContent = skipped ? skipped + ' строк пропущено (без даты или суммы).' : '';
    var h = '<div class="res"><h3>' + list.length + ' счетов · <span class="bad">' + need.length + ' требуют номер</span> · <span class="ok">' + (list.length - need.length) + ' не требуют</span></h3>';
    if (need.length) h += '<p class="hint">Общая сумма счетов, требующих номер: ' + CH.money(CH.r2(sum)) + ' без НДС.</p>';
    h += '<div class="btns no-print"><button class="btn btn-gold btn-sm" type="button" id="hk-csv">Скачать в Excel</button><button class="btn btn-line btn-sm" type="button" onclick="window.print()">Распечатать</button></div>';
    h += '<div class="tbl-wrap"><table><thead><tr><th>Дата</th><th>Сумма</th><th>Без НДС</th><th>Порог</th><th>Нужен номер?</th><th>Детали</th></tr></thead><tbody>';
    var csv = [['Дата', 'Сумма', 'Без НДС', 'Порог', 'Нужен номер распределения', 'Детали']];
    list.forEach(function (x) {
      h += '<tr class="' + (x.r.need ? 'is-bad' : 'is-ok') + '"><td class="n">' + CH.heDate(x.d) + '</td><td class="n">' + CH.money(x.amt) + '</td><td class="n">' + CH.money(x.r.ex) + '</td><td class="n">' + (x.r.lim ? CH.money(x.r.lim, 0) : '—') + '</td><td>' + (x.r.need ? '<span class="bad">нужен</span>' : '<span class="ok">нет</span>') + '</td><td>' + CH.esc(x.note) + '</td></tr>';
      csv.push([CH.heDate(x.d), x.amt, x.r.ex, x.r.lim || '', x.r.need ? 'да' : 'нет', x.note]);
    });
    h += '</tbody></table></div></div>';
    out.innerHTML = h;
    $('hk-csv').onclick = function () { CH.csv('mispar-hakzaa-' + CH.iso(new Date()) + '.csv', csv); CH.used(TOOL, 'csv'); };
    CH.used(TOOL, 'batch');
  }
  $('hk-go').addEventListener('click', runMany);
  CH.seg($('hk-mvat'), function (v) { st.mvat = v; CH.save(KEY, st); if ($('hk-list').value.trim()) runMany(); });

  function setMode(m) {
    CH.pick($('hk-mode'), m);
    $('hk-one').hidden = res.hidden = m !== 'one';
    $('hk-many').hidden = out.hidden = m !== 'many';
    if (m === 'many' && !out.innerHTML) runMany();
  }
  CH.seg($('hk-mode'), setMode);

  // ---------- כניסה: דוגמה מלאה ----------
  CH.pick($('hk-vat'), st.vat); CH.pick($('hk-buy'), st.buy); CH.pick($('hk-mvat'), st.mvat);
  dateIn.value = CH.iso(new Date());
  $('hk-list').value = st.list || '15/05/2026\t1040\tКлиент А\t8,500\n03/06/2026\t1041\tКлиент А\t8,500\n10/06/2026\t1042\tКлиент Б\t4,999\n21/06/2026\t1043\tКлиент В\t5,000.01\n02/11/2026\t1044\tКлиент Г\t12,300';
  var qs = (location.search.match(/[?&]s=([\d.,]+)/) || [])[1];
  amtIn.value = qs ? decodeURIComponent(qs) : '7,500';
  showOne();
})();
