(function () {
  'use strict';
  var all = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };
  var $ = function (r, s) { return r.querySelector(s); };
  var press = function (btns, on) { btns.forEach(function (b) { b.setAttribute('aria-pressed', b === on ? 'true' : 'false'); }); };

  all(document, '[data-g106t]').forEach(function (t) {
    var btns = all(t, '[data-f]'), items = all(t, 'li'), count = $(t, '[data-count]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-f'), n = 0;
        press(btns, b);
        items.forEach(function (li) { li.hidden = f !== 'all' && li.getAttribute('data-c') !== f; if (!li.hidden) n++; });
        count.textContent = 'Affichage de ' + n + ' événements';
      });
    });
  });

  all(document, '[data-g106q]').forEach(function (z) {
    var qs = JSON.parse($(z, 'script').textContent), i = 0, right = 0, done = 0;
    var q = $(z, '[data-q]'), opts = $(z, '[data-opts]'), msg = $(z, '[data-msg]'), score = $(z, '[data-score]');
    function show() {
      var item = qs[i], answers = [item[1]].concat(item[2]);
      answers.sort(function () { return Math.random() - 0.5; });
      q.textContent = (i + 1) + '. ' + item[0]; msg.textContent = ''; opts.textContent = '';
      var answered = false;
      answers.forEach(function (a) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g73-b'; b.textContent = a;
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true; done++;
          if (a === item[1]) right++;
          all(opts, 'button').forEach(function (o) { if (o.textContent === item[1]) o.setAttribute('data-right', ''); });
          msg.textContent = (a === item[1] ? 'Correct. ' : 'Pas tout à fait. La réponse : ' + item[1] + '. ') + item[3];
          score.textContent = 'Bonnes réponses : ' + right + ' sur ' + done;
        });
        opts.appendChild(b);
      });
    }
    $(z, '[data-next]').addEventListener('click', function () { i = (i + 1) % qs.length; show(); });
    $(z, '[data-reset]').addEventListener('click', function () { i = 0; right = 0; done = 0; score.textContent = ''; show(); });
    show();
  });

  all(document, '[data-g106tree]').forEach(function (t) {
    var btns = all(t, '[data-who]'), out = $(t, '[data-info]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        press(btns, b);
        out.textContent = b.textContent + ': ' + b.getAttribute('data-who');
      });
    });
  });

  all(document, '[data-g106list]').forEach(function (l) {
    var boxes = all(l, 'input'), out = $(l, '[data-count]');
    l.addEventListener('change', function () {
      out.textContent = 'Vous avez marqué ' + boxes.filter(function (c) { return c.checked; }).length + ' sur ' + boxes.length;
    });
  });

  all(document, '[data-g106print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
})();
