(function () {
  var root = document.querySelector('[data-g75]');
  if (!root) return;
  var kind = root.getAttribute('data-g75');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('[data-g75-status]'); if (e) e.textContent = t; };
  var out = $('[data-g75-out]');
  var show = function (lines) {
    out.textContent = '';
    lines.forEach(function (l) {
      var p = document.createElement('p');
      p.textContent = l;
      out.appendChild(p);
    });
  };
  on('[data-g73-print]', 'click', function () { window.print(); });
  var copy = function (text) {
    var fail = function () { status('We couldn\'t copy. Select the text and copy it manually.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copied.'); }, fail);
  };
  var money = function (v) { return Math.round(v).toLocaleString('en-US') + ' ₪'; };
  var num = function (k) { return Math.max(0, parseFloat($('[data-g75-' + k + ']').value) || 0); };
  var has = function (k) { return $('[data-g75-' + k + ']').checked; };

  if (kind === 'tofes') {
    var boxes = $$('[data-sec]');
    var draw = function () {
      var lines = [], files = [];
      boxes.forEach(function (b) {
        if (!b.checked) return;
        lines.push(b.parentNode.textContent.trim() + ' – ' + b.getAttribute('data-sec') + '.');
        var f = b.getAttribute('data-file');
        if (f && files.indexOf(f) < 0) files.push(f);
      });
      if (!lines.length) return show(['Check at least one line to get a list.']);
      lines.push('To attach: ' + (files.length ? files.join(', ') : 'Based on the situations you checked, no special document is required') + '.');
      lines.push('When starting a job, or if details have changed: also a copy of your ID card with its appendix (sefach).');
      show(lines);
    };
    boxes.forEach(function (b) { b.addEventListener('change', function () { status(''); draw(); }); });
    on('[data-g75-copy]', 'click', function () { copy(out.innerText); });
    draw();
  }

  if (kind === 'maanak') {
    var calc = function () {
      var age = num('age'), kids = Math.floor(num('kids')), inc = num('inc');
      var single = has('single') && kids > 0, woman = has('woman'), toddler = has('toddler') && kids > 0;
      if (!age || !inc) return show(['Enter your age and average monthly income.']);
      var lines = [], range = null;
      if (has('estate') || has('relative')) {
        lines.push(has('estate') ? 'Someone who had more than 50% of a right in real estate that is not their only home is not eligible.' : 'Wages from an employer who is a relative do not entitle you to the grant. If you also worked for another employer, check the months of that job.');
        return show(lines);
      }
      if (age < 21) return show(['The grant is paid from age 21.']);
      if (woman) range = [920, 8930];
      else if (single) range = [1510, kids >= 3 ? 13660 : 11190];
      else if (kids >= 3) range = [2450, 8020];
      else if (kids >= 1 || age >= 55) range = [2450, 7289];
      if (!range) lines.push('General grant: without children, the grant is given from age 55, or to people with disabilities under separate conditions.');
      else {
        var ok = inc > range[0] && inc < range[1];
        lines.push('General grant: the income ' + (ok ? 'is within the range' : 'is outside the range') + ' (more than ' + money(range[0]) + ' and less than ' + money(range[1]) + ' per month).');
        if (ok) lines.push('A spouse\'s income and additional income can reduce the amount.');
      }
      if (toddler) {
        var t = single ? [1500, kids >= 3 ? 13474 : 11063] : [2460, kids >= 3 ? 9462 : 8781];
        lines.push('Toddler grant: the income ' + (inc > t[0] && inc < t[1] ? 'is within the range, up to 500 ₪ for each toddler' : 'is outside the range') + ' (more than ' + money(t[0]) + ' and less than ' + money(t[1]) + ').');
      }
      lines.push('This is a preliminary check. Eligibility and the amount are determined by the Israel Tax Authority.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', calc); i.addEventListener('change', calc); });
    calc();
  }

  if (kind === 'shevach') {
    var CEIL = 5008000;
    var run = function () {
      var sale = num('sale'), buy = num('buy'), exp = num('exp'), year = Math.floor(num('year')), now = Math.floor(num('now'));
      if (!sale || !buy) return show(['Enter a sale price and a purchase price.']);
      var gain = Math.max(0, sale - buy - exp), exempt = has('only') && has('months');
      var lines = ['Profit before index linkage: ' + money(gain) + '.'];
      if (exempt && sale <= CEIL) {
        lines.push('Based on the two answers and the sale price, you meet the main conditions for the single-home exemption. You are still required to file a declaration and request the exemption.');
        return show(lines);
      }
      var part = 1;
      if (year && now > year && year < 2014) {
        part = Math.max(0, now - 2014) / (now - year);
        lines.push('Linear calculation: only about ' + Math.round(part * 100) + '% of the profit, the portion from 2014 on, enters the calculation.');
      }
      if (exempt) {
        var over = (sale - CEIL) / sale;
        part *= over;
        lines.push('The price exceeds the exemption ceiling (' + money(CEIL) + '): liable for approximately ' + Math.round(over * 100) + '% of the gain (shevach).');
      }
      lines.push('Rough estimate of the tax, 25%: ' + money(gain * part * 0.25) + '.');
      lines.push('Not including index linkage (which reduces the tax), surtax, depreciation and personal reliefs.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', run); i.addEventListener('change', run); });
    run();
  }

  if (kind === 'chametz') {
    var days = Math.ceil((new Date(2027, 3, 21) - new Date()) / 86400000);
    $('[data-g75-days]').textContent = days > 0 ? 'There are ' + days + ' days until Erev Pesach 5787, Wednesday, April 21, 2027.' : 'Erev Pesach 5787 was on April 21, 2027.';
    var signs = function () {
      var n = Math.min(24, Math.max(1, Math.floor(num('n')) || 6)), box = $('[data-g75-sheet]');
      box.textContent = '';
      for (var i = 0; i < n; i++) {
        var d = document.createElement('div');
        d.className = 'g75-sign';
        d.textContent = 'Sold chametz · Do not touch';
        box.appendChild(d);
      }
    };
    on('[data-g75-n]', 'input', signs);
    on('[data-g75-print]', 'click', function () {
      document.body.classList.add('g75-printing');
      window.print();
      document.body.classList.remove('g75-printing');
    });
    on('[data-g75-ics]', 'click', function () {
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//chametz//HE', 'BEGIN:VEVENT', 'UID:chametz-5787@hakelim.com',
        'DTSTAMP:20260101T000000Z', 'DTSTART;VALUE=DATE:20270419', 'SUMMARY:Selling chametz: make sure you filled out the authorization',
        'DESCRIPTION:https://hakelim.com/kodesh/mechirat-chametz/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'mechirat-chametz.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      status('The reminder was downloaded. Open the file to add it to your calendar.');
    });
    signs();
  }
})();
