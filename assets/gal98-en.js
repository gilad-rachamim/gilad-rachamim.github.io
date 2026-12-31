/* גל 98: הכל נשאר בדפדפן, בלי שמירה */
(function () {
  var box = document.querySelector('[data-gal98]');
  if (!box) return;
  var q = function (n) { return box.querySelector('[data-gal98-' + n + ']'); };
  var val = function (n) { return q(n).value.trim(); };
  var out = q('out'), status = q('status');
  var say = function (t) { status.textContent = t; };
  var kind = box.getAttribute('data-gal98');
  var example = { since: 'About two weeks ago', what: 'Here, write in your own words what you\'ve noticed, when it happens and what affects it', meds: 'Name of the medication or supplement and when you take it', own: 'Are any tests needed?' };

  function visit() {
    var lines = ['Sheet for a visit to a professional – ' + box.getAttribute('data-topic'), ''];
    lines.push('Since when: ' + (val('since') || '—'));
    lines.push('What I\'ve noticed: ' + (val('what') || '—'));
    lines.push('Medications and supplements: ' + (val('meds') || '—'));
    lines.push('', 'Questions I want to ask:');
    var n = 0;
    box.querySelectorAll('[data-gal98-q]').forEach(function (c) { if (c.checked) lines.push(++n + '. ' + c.value); });
    if (val('own')) lines.push(++n + '. ' + val('own'));
    if (!n) lines.push('—');
    return lines.join('\n');
  }

  function cost() {
    var v = {}, bad = false;
    ['people', 'nights', 'bed', 'days', 'food', 'guide', 'extra'].forEach(function (k) {
      v[k] = Number(q(k).value || 0);
      if (!isFinite(v[k]) || v[k] < 0) bad = true;
    });
    if (bad || v.people < 1) return 'Enter a number of participants (at least 1) and amounts that aren\'t negative.';
    var bed = v.people * v.nights * v.bed, food = v.people * v.days * v.food, total = bed + food + v.guide + v.extra;
    var f = function (x) { return Math.round(x).toLocaleString('en-US') + ' ₪'; };
    return ['Lodging: ' + f(bed), 'Food: ' + f(food), 'Facilitation: ' + f(v.guide), 'Additional expenses: ' + f(v.extra), '',
      'Total: ' + f(total), 'Per participant (' + v.people + '): ' + f(total / v.people)].join('\n');
  }

  var make = kind === 'cost' ? cost : visit;
  q('make').addEventListener('click', function () { out.textContent = make(); say('The page is up to date.'); });
  q('copy').addEventListener('click', function () {
    var t = out.textContent;
    if (!navigator.clipboard) { say('You can select the text and copy it manually.'); return; }
    navigator.clipboard.writeText(t).then(function () { say('Copied.'); }, function () { say('You can select the text and copy it manually.'); });
  });
  q('print').addEventListener('click', function () {
    document.body.classList.add('g98-print');
    window.print();
    document.body.classList.remove('g98-print');
  });
  q('clear').addEventListener('click', function () {
    box.querySelectorAll('input, textarea').forEach(function (e) { if (e.type === 'checkbox') e.checked = false; else e.value = ''; });
    out.textContent = '';
    say('Cleared.');
  });
  var ex = q('example');
  ex.addEventListener('click', function () {
    if (kind === 'cost') {
      var d = { people: 20, nights: 2, bed: 250, days: 3, food: 120, guide: 4000, extra: 1000 };
      Object.keys(d).forEach(function (k) { q(k).value = d[k]; });
    } else {
      Object.keys(example).forEach(function (k) { q(k).value = example[k]; });
      box.querySelectorAll('[data-gal98-q]').forEach(function (c, i) { c.checked = i < 3; });
    }
    out.textContent = make();
    say('This is an example. Replace it with your own details.');
  });
  ex.click();
})();
