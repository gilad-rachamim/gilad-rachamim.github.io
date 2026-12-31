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
      status('Prêt : ' + done.length + ' sur ' + boxes.length + ' éléments.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
    on('[data-copy]', function () {
      var left = boxes.filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.value; });
      if (!left.length) { status('Tout est prêt, rien à copier.'); return; }
      navigator.clipboard.writeText('Il manque encore pour le hamster :\n' + left.join('\n')).then(function () { status('Copié.'); }, function () { status('Le navigateur a bloqué la copie.'); });
    });
    on('[data-reset]', function () { boxes.forEach(function (c) { c.checked = false; }); upd(); });
  }

  if (kind === 'yachas') {
    var sel = $('[data-word]'), q = $('[data-q]'), ans = $('[data-ans]'), good = 0, total = 0;
    var table = function () {
      var f = d.forms[+sel.value][1];
      $('[data-table]').innerHTML = '<table><thead><tr><th>Pronom</th><th>Forme</th></tr></thead><tbody>' +
        d.pron.map(function (n, i) { return '<tr><th>' + n + '</th><td>' + f[i] + '</td></tr>'; }).join('') + '</tbody></table>';
    };
    var ask = function () {
      var f = d.forms[+sel.value], p = rnd(d.pron.length), right = f[1][p].split(' ')[0];
      var opts = [right];
      shuffle(f[1].map(function (x) { return x.split(' ')[0]; })).forEach(function (x) {
        if (opts.length < 3 && opts.indexOf(x) < 0) opts.push(x);
      });
      q.textContent = 'Comment conjuguer « ' + f[0] + ' » au pronom « ' + d.pron[p] + '"?';
      ans.textContent = '';
      var used = false;
      shuffle(opts).forEach(function (o) {
        ans.appendChild(button(o, function () {
          if (used) return;
          used = true; total++;
          if (o === right) good++;
          status((o === right ? 'Correct ! ' : 'Pas tout à fait. La réponse : ' + right + '. ') + 'Avec les points voyelles : ' + good + ' sur ' + total);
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
          status((i === item[2] ? 'Correct ! ' : 'La réponse : ' + item[1][item[2]] + '. ') + 'Avec les points voyelles : ' + score + ' sur ' + (idx + 1));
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
          if (it[1] !== next) { miss++; status('Pas encore. Essayez un autre nom. Erreurs : ' + miss); return; }
          var li = document.createElement('li');
          li.textContent = it[0];
          done.appendChild(li);
          b.remove();
          next++;
          status(next === d.names.length ? 'Bravo, vous avez terminé ! Erreurs : ' + miss : 'Correct.');
        }));
      });
      status('');
    };
    on('[data-reset]', start);
    start();
  }
})();
