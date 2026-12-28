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
    if (buyer === 'p') { r.need = false; r.why = 'Uma pessoa física ou um osek patur não deduz o IVA, então não precisa de número de alocação.'; return r; }
    if (lim == null) { r.need = false; r.why = 'Nessa data o número de alocação ainda não era obrigatório (é desde 5.5.2024).'; return r; }
    r.need = ex > lim;
    r.why = r.need ? 'O valor sem IVA (' + CH.money(ex) + ') supera o limite de ' + CH.money(lim, 0) + '.' : 'O valor sem IVA (' + CH.money(ex) + ') não supera o limite de ' + CH.money(lim, 0) + '.';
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
    if (!isFinite(n) || n <= 0) { res.innerHTML = '<p class="hint">Digite um valor, por exemplo 7500.</p>'; return; }
    var r = judge(n, d, st.vat === 'in', st.buy);
    var h = '<h3>' + (r.need ? '<span class="bad">É necessário número de alocação</span>' : '<span class="ok">Não é necessário número de alocação</span>') + '</h3>';
    h += '<p class="g" style="margin-top:.4rem">' + CH.esc(r.why) + '</p><div class="sum">';
    if (st.vat === 'in') h += '<div>Valor com IVA<b>' + CH.money(n) + '</b></div><div>IVA ' + Math.round(r.rate * 100) + '%<b>' + CH.money(CH.r2(n - r.ex)) + '</b></div>';
    h += '<div>Valor sem IVA<b>' + CH.money(r.ex) + '</b></div>';
    if (r.lim) h += '<div>Limite em ' + CH.heDate(d) + '<b>' + CH.money(r.lim, 0) + '</b></div>';
    h += '</div>';
    if (r.need) h += '<p class="hint">Quem emite a nota pede o número pelo seu software de faturamento ou pelo <a class="gold" href="https://www.gov.il/he/service/request-assignment-number-for-tax-invoice" target="_blank" rel="noopener">serviço da Autoridade Tributária</a>. Sem número de alocação, o cliente não poderá deduzir o IVA.</p>';
    else if (r.lim && st.buy === 'm') h += '<p class="hint">Até ' + CH.money(r.lim * (1 + r.rate), 0) + ' com IVA: não é necessário número de alocação.</p>';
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
      if (!d || !nums.length) { if (r.join('').trim() && !/תאריך|סכום|fecha|monto/i.test(r.join(' '))) skipped++; return; }
      var amt = nums[nums.length - 1][1];              // הסכום = המספר האחרון בשורה
      var other = nums.slice(0, -1).map(function (x) { return x[0]; }); // מספר חשבונית וכו'
      list.push({ d: d, amt: amt, note: other.concat(txt).join(' · '), r: judge(amt, d, st.mvat === 'in', 'm') });
    });
    if (!list.length) { msg.textContent = 'Não há nenhuma linha com data e valor. Cole do Excel: uma data e um valor por linha.'; out.innerHTML = ''; return; }
    st.list = $('hk-list').value.slice(0, 60000); CH.save(KEY, st);
    var need = list.filter(function (x) { return x.r.need; }), sum = 0;
    need.forEach(function (x) { sum += x.r.ex; });
    msg.textContent = skipped ? skipped + ' linhas ignoradas (sem data ou sem valor).' : '';
    var h = '<div class="res"><h3>' + list.length + ' notas fiscais · <span class="bad">' + need.length + ' exigem número de alocação</span> · <span class="ok">' + (list.length - need.length) + ' não exigem</span></h3>';
    if (need.length) h += '<p class="hint">Total das notas que exigem número de alocação: ' + CH.money(CH.r2(sum)) + ' sem IVA.</p>';
    h += '<div class="btns no-print"><button class="btn btn-gold btn-sm" type="button" id="hk-csv">Baixar para Excel</button><button class="btn btn-line btn-sm" type="button" onclick="window.print()">Imprimir</button></div>';
    h += '<div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Valor</th><th>Sem IVA</th><th>Limite</th><th>Exige número de alocação?</th><th>Detalhes</th></tr></thead><tbody>';
    var csv = [['Data', 'Valor', 'Sem IVA', 'Limite', 'Exige número de alocação', 'Detalhes']];
    list.forEach(function (x) {
      h += '<tr class="' + (x.r.need ? 'is-bad' : 'is-ok') + '"><td class="n">' + CH.heDate(x.d) + '</td><td class="n">' + CH.money(x.amt) + '</td><td class="n">' + CH.money(x.r.ex) + '</td><td class="n">' + (x.r.lim ? CH.money(x.r.lim, 0) : '—') + '</td><td>' + (x.r.need ? '<span class="bad">exigido</span>' : '<span class="ok">não</span>') + '</td><td>' + CH.esc(x.note) + '</td></tr>';
      csv.push([CH.heDate(x.d), x.amt, x.r.ex, x.r.lim || '', x.r.need ? 'sí' : 'no', x.note]);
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
  $('hk-list').value = st.list || '15/05/2026\t1040\tCliente A\t8,500\n03/06/2026\t1041\tCliente A\t8,500\n10/06/2026\t1042\tCliente B\t4,999\n21/06/2026\t1043\tCliente C\t5,000.01\n02/11/2026\t1044\tCliente D\t12,300';
  var qs = (location.search.match(/[?&]s=([\d.,]+)/) || [])[1];
  amtIn.value = qs ? decodeURIComponent(qs) : '7,500';
  showOne();
})();
