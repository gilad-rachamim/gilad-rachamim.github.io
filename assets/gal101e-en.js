(function () {
  'use strict';
  var root = document.querySelector('[data-g101e-tool]');
  if (!root) return;
  var tool = root.getAttribute('data-g101e-tool');
  var out = root.querySelector('[data-g101e-out]');
  var msg = root.querySelector('[data-g101e-msg]');
  var head = '', items = [];
  var val = function (n) { return root.querySelector('[data-g101e="' + n + '"]').value; };
  var fmt = function (x) { return Math.round(x).toLocaleString('en-US'); };
  var calc = {
    'tofes-119': function () {
      var deg = val('deg'), len = +val('len'), end = +val('end');
      var name = { ba: 'Bachelor\'s degree', ma: 'Master\'s degree', phd: 'Direct-track doctorate or medicine' }[deg];
      var line = function (y, pts) {
        return 'Year ' + y + ': ' + pts + ' tax credit points' + (y === 2026 ? ', until ' + fmt(pts * 2904) + ' ₪' : '');
      };
      items = [];
      if (end >= 2023) {
        var years = Math.min(len, { ba: 3, ma: 2, phd: 5 }[deg]);
        for (var i = 0; i < years; i++) items.push(line(end + 1 + i, deg === 'ba' ? 1 : deg === 'ma' ? 0.5 : i < 3 ? 1 : 0.5));
        head = name + ', finished in ' + end + ': the benefit is in ' + years + ' tax years';
      } else if (deg === 'phd') {
        head = name + ', finished in ' + end + ': one point in the first year and half a point in the second';
        items = ['Starting in ' + (end + 1) + ' or in ' + (end + 2) + ', as you choose.', 'First year: 1 point, second year: 0.5 point.'];
      } else {
        head = name + ', finished in ' + end + ': one tax year of your choice';
        items = ['You choose between ' + (end + 1) + ' and ' + (end + 2) + '.', (deg === 'ba' ? '1' : '0.5') + ' tax credit points in the same year.'];
      }
    },
    'tofes-100': function () {
      var w = val('why');
      var what = { avt: 'Unemployment benefit claim', lida: 'Maternity pay claim', pgia: 'Request for work injury allowance differences', tium: 'Insurance contribution coordination' }[w];
      head = 'Hello, I need you to transmit Form 100 to Bituach Leumi (National Insurance) for ' + what + '. Name: ____ ID number: ____. I\'d appreciate a confirmation and the transmission date. Thank you.';
      items = [{
        avt: 'You can file the claim separately; the form arrives directly from the employer.',
        lida: 'It can also be sent during pregnancy if you stopped working, no earlier than 9 weeks before the due date.',
        pgia: 'The request for differences must be filed within 12 months of the payment of the salary differences.',
        tium: 'For coordination, Form 100 is accepted by electronic transmission, except in unusual cases.'
      }[w]];
    },
    'halvaa-lelo-ribit': function () {
      var n2 = function (k) { return parseFloat(val(k).replace(/,/g, '')); };
      var s = n2('sum'), n = Math.round(n2('n')), fee = n2('fee'), rate = n2('rate');
      if (!(s > 0 && n > 0 && fee >= 0 && fee < 100 && rate >= 0)) {
        head = 'Enter a valid amount, number of payments and percentages'; items = []; return;
      }
      var r = rate / 1200, m = r ? s * r / (1 - Math.pow(1 + r, -n)) : s / n;
      var f = s * fee / 100, interest = m * n - s, diff = interest - f;
      head = 'Interest-free: ' + fmt(s / n) + ' ₪ per month';
      items = ['Setup fee: ' + fmt(f) + ' ₪, you actually receive ' + fmt(s - f) + ' ₪',
        'At the bank: ' + fmt(m) + ' ₪ per month, total interest ' + fmt(interest) + ' ₪',
        diff >= 0 ? 'Difference in favor of the interest-free option: ' + fmt(diff) + ' ₪' : 'With these figures the bank is cheaper by ' + fmt(-diff) + ' ₪'];
    },
    'ikuv-yetzia': function () {
      var w = val('who');
      if (w === 'me') {
        head = 'There are two ways to check on yourself';
        items = ['Online: a government service after national identification.', 'By phone: *3450, automated answering 24 hours a day.', 'Know of a case at the Enforcement and Collection Authority? Also check at *35592.'];
      } else if (w === 'child') {
        head = 'For a minor child, check by phone';
        items = ['*3450, the Population Authority service center, 24 hours a day.', 'Information is given about children under age 18.'];
      } else {
        head = 'There is no such check for another adult';
        items = ['They check for themselves, online or at *3450.', 'A creditor in an Execution Office (Hotza\'a LaPoal) case who requests an order files Form 506 with an affidavit.'];
      }
    }
  }[tool];
  var draw = function () {
    calc();
    out.textContent = '';
    var p = document.createElement('p'); p.className = 'g94-big'; p.textContent = head;
    var ul = document.createElement('ul');
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    out.appendChild(p); out.appendChild(ul);
    msg.textContent = '';
  };
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  draw();
  root.querySelector('[data-g101e-copy]').addEventListener('click', function () {
    var fail = function () { msg.textContent = 'We couldn\'t copy it. Select the text and copy it manually.'; };
    if (!navigator.clipboard) return fail();
    var text = tool === 'tofes-100' ? head : head + '\n' + items.join('\n') + '\n' + location.href;
    navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copied.'; }, fail);
  });
})();
