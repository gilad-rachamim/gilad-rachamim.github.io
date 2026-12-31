(function () {
  'use strict';
  var root = document.querySelector('[data-g108b]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var TABLES = JSON.parse($('[data-g108b-data]').textContent);
  var URL_ = 'https://hakelim.com/kesef/hanacha-bearnona/';
  var year = '2027';
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var num = function (s) {
    var raw = String($(s).value).replace(/[,\s₪]/g, '');
    var v = parseFloat(raw);
    return raw !== '' && isFinite(v) && v >= 0 ? v : NaN;
  };
  var ID = 'ID card with its appendix (sefach)';

  /* key: [שם, אחוז, תקרת מ"ר ('s' = 70 או 90 לפי נפשות), מסמכים] */
  var ITEMS = {
    old: ['Senior citizens receiving a benefit', 25, 100, 'Benefit confirmation from Bituach Leumi'],
    supp: ['Senior citizens with income supplement', 100, 100, 'Confirmation of income support benefit'],
    gen: ['Full disability allowance, 75% incapacity or more', 80, 0, 'Confirmation of benefit and work disability percentage from Bituach Leumi'],
    med: ['Medical disability of 90% or more', 40, 0, 'Medical committee protocol or disability confirmation'],
    blind: ['Holders of a certificate of blindness', 90, 0, 'Certificate of blindness'],
    care: ['Recipients of a long-term care benefit', 70, 0, 'Confirmation of long-term care benefit'],
    child: ['Child receiving a disabled child benefit', 33, 100, 'Confirmation of disabled child benefit'],
    idf: ['Disabled IDF, police or terror victims, or a bereaved family', 200 / 3, 's', 'Confirmation of eligibility for payments from the paying body'],
    shoah: ['Disabled victims of Nazi persecution or Prisoners of Zion', 66, 's', 'Benefit confirmation'],
    righteous: ['Righteous Among the Nations', 66, 0, 'Certificate from Yad Vashem'],
    pow: ['Former prisoners of war', 20, 0, 'Confirmation of eligibility under the law on payments to redeemed captives'],
    soldier: ['Soldiers in compulsory service and up to 4 months after discharge', 100, 's', 'Service confirmation or discharge certificate'],
    national: ['National service (Sherut Leumi)', 100, 's', 'Confirmation from the body running the service'],
    res: ['Active reservists', 5, 0, 'Active reservist card or IDF confirmation'],
    cmd: ['Active reserve commanders', 25, 100, 'Active reserve commander card or IDF confirmation'],
    single: ['Single-parent family', 20, 0, 'Confirmation of single-parent status'],
    oleh: ['New immigrants (12 of the first 24 months)', 90, 100, 'Immigrant certificate and registration date'],
    hard: ['Financial hardship, by decision of the discounts committee', 70, 0, 'Receipts and proof of the expense or the drop in income, and a hardship application form']
  };

  function on(k) { return $('[data-g108b-s="' + k + '"]').getAttribute('aria-pressed') === 'true'; }

  function incomePct(n, inc) {
    var table = TABLES[year], row = table[Math.min(n, 9) - 1], extra = Math.max(n - 9, 0);
    var pcts = [90, 70, 50, 30];
    for (var i = 0; i < 4; i++) if (inc <= row[i] + extra * TABLES.add[year][i]) return pcts[i];
    return 0;
  }

  var summary = '';

  function run() {
    var n = num('[data-g108b-n]'), inc = num('[data-g108b-inc]'), area = num('[data-g108b-area]'), bill = num('[data-g108b-bill]');
    n = n >= 1 ? Math.round(n) : NaN;
    var found = [], note = '';
    Object.keys(ITEMS).forEach(function (k) {
      if (on(k)) found.push({ name: ITEMS[k][0], pct: ITEMS[k][1], cap: ITEMS[k][2], docs: ITEMS[k][3] });
    });
    if (!isNaN(inc) && !isNaN(n)) {
      var p = incomePct(n, inc);
      if (p) found.push({ name: 'Income test: ' + n + ' persons, income ' + fmt(inc) + ' ₪ (table ' + year + ')', pct: p, cap: 0, docs: '12 months of pay slips or a tax assessment, for all household members' });
      else note = 'The income is above the income test threshold for ' + n + ' persons.';
      if (on('old') || on('supp')) {
        var limit = on('old2') ? 20434.5 : 13623;
        if (inc <= limit) found.push({ name: 'Senior citizens with income up to ' + fmt(Math.floor(limit)) + ' ₪', pct: 30, cap: 100, docs: 'Income declaration and proof of income' });
      }
    }
    var sized = !isNaN(area) && area > 0;
    found.forEach(function (x) {
      x.sqm = x.cap === 's' ? (n > 4 ? 90 : 70) : x.cap;
      x.share = x.sqm && sized ? Math.min(area, x.sqm) / area : 1;
      x.value = x.pct * x.share;
    });
    found.sort(function (a, b) { return b.value - a.value; });

    var cap = $('[data-g108b-cap]'), res = $('[data-g108b-res]'), save = $('[data-g108b-save]'), list = $('[data-g108b-list]');
    var picked = all('[data-g108b-s][aria-pressed="true"]').length;
    list.textContent = '';
    save.textContent = '';
    var label = function (x) { return 'By ' + Math.round(x.pct * 100) / 100 + '%' + (x.sqm ? ' on ' + x.sqm + ' sq m' : ''); };
    var docs = [ID, 'Arnona (municipal tax) bill and a lease or proof of ownership'];
    if (!found.length) {
      cap.textContent = '';
      res.textContent = !picked && isNaN(inc) ? 'You haven\'t checked anything yet' : (isNaN(n) && !picked ? 'Enter how many people live in the apartment' : 'No discount was found based on what you checked');
      save.textContent = !picked && isNaN(inc) ? 'Check at least one status, or fill in the number of people and income.' : note + ' Check whether there is a hardship track or an additional local discount.';
      summary = 'Arnona discount: ' + res.textContent + '\n' + URL_;
    } else {
      var best = found[0];
      cap.textContent = 'The highest discount you can request (you get only one)';
      res.textContent = label(best);
      if (!isNaN(bill) && bill > 0) save.textContent = 'Possible savings: up to ' + fmt(bill * best.value / 100) + ' ₪ per year. ';
      if (note) save.textContent += note;
      found.forEach(function (x, i) {
        var li = document.createElement('li'), b = document.createElement('strong'), d = document.createElement('span');
        b.textContent = (i === 0 ? '★ ' : '') + x.name + ': ' + label(x);
        d.textContent = 'Documents: ' + x.docs;
        li.appendChild(b); li.appendChild(d); list.appendChild(li);
      });
      docs.push(best.docs);
      summary = 'Arnona discount check for ' + year + '\n' + found.map(function (x) { return x.name + ': ' + label(x) + ' (documents: ' + x.docs + ')'; }).join('\n')
        + (save.textContent ? '\n' + save.textContent : '') + '\nIn any case: ' + ID + '. The percentages are a maximum, and the local authority decides.\n' + URL_;
    }
    var reason = found.length ? found[0].name + ' (' + label(found[0]) + ')' : '[Explain the reason for the request]';
    $('[data-g108b-letter]').value = 'To the Collections and Arnona Department\n[Authority name] Municipality / Council\n\nSubject: Request for an arnona discount for ' + year + '\n\n'
      + 'Name: [full name]\nID number: [number]\nProperty address: [street, number, apartment]\nAccount or property number on the bill: [number]\n'
      + (isNaN(n) ? '' : 'Number of people living in the property: ' + n + '\n')
      + '\nI request approval of an arnona discount on the grounds of: ' + reason + ', under the State Economy Arrangements Regulations (Arnona Discount) and the decision of the authority\'s council.\n'
      + 'Attached:\n- ' + docs.join('\n- ') + '\n\nIf any document is missing, I would appreciate written notice. I ask to receive a reasoned reply.\n\nSincerely,\n[signature]\nDate: [date]\nPhone: [phone]';
  }

  function copy(text) {
    var st = $('[data-g108b-status]');
    var fail = function () { st.textContent = 'Copying didn\'t work in this browser'; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { st.textContent = 'Copied'; }, fail);
  }

  all('[data-g108b-n],[data-g108b-inc],[data-g108b-area],[data-g108b-bill]').forEach(function (el) { el.addEventListener('input', run); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g108b-year')) {
      year = b.getAttribute('data-g108b-year');
      all('[data-g108b-year]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      run();
    } else if (b.hasAttribute('data-g108b-s')) {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      run();
    } else if (b.hasAttribute('data-g108b-copy')) {
      copy(b.getAttribute('data-g108b-copy') === 'letter' ? $('[data-g108b-letter]').value : summary);
    } else if (b.hasAttribute('data-g108b-print')) {
      window.print();
    }
  });
  run();
})();
