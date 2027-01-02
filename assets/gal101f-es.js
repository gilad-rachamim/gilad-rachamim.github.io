// גל 101f: בחירה, הדפסה ומחשבון משכנתא הפוכה
(function () {
  var box = document.querySelector('[data-g73="gal101f"]');
  if (!box) return;
  function val(k) { var s = box.querySelector('[data-f-pick="' + k + '"]'); return s ? s.value : ''; }
  function apply() {
    box.querySelectorAll('[data-f-show]').forEach(function (el) {
      var kv = el.getAttribute('data-f-show').split(':');
      el.hidden = val(kv[0]) !== kv[1];
    });
  }
  function num(k) { var i = box.querySelector('[data-f-' + k + ']'); return i ? Math.max(0, Number(i.value) || 0) : 0; }
  function fmt(x) { return Math.round(x).toLocaleString('en-US'); }
  function calc() {
    var out = box.querySelector('[data-f-debt]');
    if (!out) return;
    var loan = num('loan'), rate = num('rate') / 100, years = Math.min(40, Math.round(num('years'))), house = num('house');
    if (!loan || !years) { out.textContent = 'Ingrese un monto y un número de años'; return; }
    var balloon = val('mode') === 'balloon';
    var at = function (y) { return balloon ? loan * Math.pow(1 + rate, y) : loan; };
    var debt = at(years);
    out.textContent = 'La deuda después de ' + years + ' años: ' + fmt(debt) + ' shekels';
    var note = balloon ? 'Es decir, intereses de ' + fmt(debt - loan) + ' shekels sobre el capital'
      : 'Pago de intereses de ' + fmt(loan * rate / 12) + ' shekels por mes, ' + fmt(loan * rate * years) + ' en total';
    if (house) note += ', y la deuda equivale a ' + Math.round(debt / house * 100) + '% del valor actual de la vivienda';
    box.querySelector('[data-f-note]').textContent = note + '.';
    var tb = box.querySelector('[data-f-table]').tBodies[0];
    while (tb.rows.length > 1) tb.deleteRow(1);
    for (var y = 5; y < years + 5; y += 5) {
      var yy = Math.min(y, years), r = tb.insertRow();
      r.insertCell().textContent = yy;
      r.insertCell().textContent = fmt(at(yy));
      if (yy === years) break;
    }
  }
  box.addEventListener('change', function () { apply(); calc(); });
  box.addEventListener('input', calc);
  box.addEventListener('click', function (e) { if (e.target.closest('[data-f-print]')) window.print(); });
  apply();
  calc();
})();
