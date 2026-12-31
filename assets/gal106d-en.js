/* גל 106ד: אוגר סיבירי, מילות יחס, סמלי המדינה, נשיאי ישראל. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g106]');
  if (!box) return;
  var kind = box.getAttribute('data-g106');
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  function on(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function button(t, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'g73-b'; b.textContent = t;
    b.addEventListener('click', function () { fn(b); });
    return b;
  }
  var json = $('[data-json]');
  var d = json ? JSON.parse(json.textContent) : {};
  on('[data-print]', function () { window.print(); });

  if (kind === 'oger') {
    var boxes = all('input[type=checkbox]'), KEY = 'g106-oger';
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || '[]');
      boxes.forEach(function (c) { c.checked = saved.indexOf(c.value) > -1; });
    } catch (e) {}
    var upd = function () {
      var done = boxes.filter(function (c) { return c.checked; });
      try { localStorage.setItem(KEY, JSON.stringify(done.map(function (c) { return c.value; }))); } catch (e) {}
      status('Ready: ' + done.length + ' of ' + boxes.length + ' items.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
    on('[data-copy]', function () {
      var left = boxes.filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; });
      if (!left.length) { status('Everything is ready, there\'s nothing to copy.'); return; }
      navigator.clipboard.writeText('Still missing for the hamster:\n' + left.join('\n')).then(function () { status('Copied.'); }, function () { status('The browser blocked copying.'); });
    });
    on('[data-reset]', function () { boxes.forEach(function (c) { c.checked = false; }); upd(); });
  }

  if (kind === 'yachas') {
    var sel = $('[data-word]'), q = $('[data-q]'), ans = $('[data-ans]'), good = 0, total = 0;
    var table = function () {
      var f = d.forms[+sel.value][1];
      $('[data-table]').innerHTML = '<table><thead><tr><th>Pronoun</th><th>Form</th></tr></thead><tbody>' +
        d.pron.map(function (n, i) { return '<tr><th>' + n + '</th><td>' + f[i] + '</td></tr>'; }).join('') + '</tbody></table>';
    };
    var ask = function () {
      var f = d.forms[+sel.value], p = rnd(d.pron.length), right = f[1][p].split(' ')[0];
      var opts = [right];
      shuffle(f[1].map(function (x) { return x.split(' ')[0]; })).forEach(function (x) {
        if (opts.length < 3 && opts.indexOf(x) < 0) opts.push(x);
      });
      q.textContent = 'How do you conjugate "' + f[0] + '" for the pronoun "' + d.pron[p] + '"?';
      ans.textContent = '';
      var used = false;
      shuffle(opts).forEach(function (o) {
        ans.appendChild(button(o, function () {
          if (used) return;
          used = true; total++;
          if (o === right) good++;
          status((o === right ? 'Correct! ' : 'Not quite. The answer: ' + right + '. ') + 'With vowel points: ' + good + ' of ' + total);
        }));
      });
    };
    sel.addEventListener('change', function () { table(); ask(); status(''); });
    on('[data-next]', function () { ask(); status(''); });
    table(); ask();
  }

  if (kind === 'simlei') {
    on('[data-flip]', function (e) {
      var b = e.currentTarget, s = b.querySelector('span');
      s.hidden = !s.hidden;
      b.setAttribute('aria-expanded', String(!s.hidden));
    });
    var idx = 0, score = 0, qq = $('[data-q]'), aa = $('[data-ans]');
    var show = function () {
      var item = d.quiz[idx], used = false;
      qq.textContent = (idx + 1) + '. ' + item[0];
      aa.textContent = '';
      item[1].forEach(function (o, i) {
        aa.appendChild(button(o, function () {
          if (used) return;
          used = true;
          if (i === item[2]) score++;
          status((i === item[2] ? 'Correct! ' : 'The answer: ' + item[1][item[2]] + '. ') + 'With vowel points: ' + score + ' of ' + (idx + 1));
        }));
      });
    };
    on('[data-next]', function () {
      idx = (idx + 1) % d.quiz.length;
      if (!idx) score = 0;
      status('');
      show();
    });
    show();
  }

  if (kind === 'nesiei') {
    var pool = $('[data-pool]'), done = $('[data-done]'), next = 0, miss = 0;
    var start = function () {
      next = 0; miss = 0;
      pool.textContent = ''; done.textContent = '';
      var items = d.names.map(function (n, i) { return [n, i]; });
      shuffle(items).forEach(function (it) {
        pool.appendChild(button(it[0], function (b) {
          if (it[1] !== next) { miss++; status('Not yet. Try another name. Mistakes: ' + miss); return; }
          var li = document.createElement('li');
          li.textContent = it[0];
          done.appendChild(li);
          b.remove();
          next++;
          status(next === d.names.length ? 'Well done, you finished! Mistakes: ' + miss : 'Correct.');
        }));
      });
      status('');
    };
    on('[data-reset]', start);
    start();
  }
})();
