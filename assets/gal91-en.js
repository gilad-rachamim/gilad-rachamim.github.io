(function () {
  var root = document.querySelector('[data-gal91]');
  if (!root) return;
  var kind = root.getAttribute('data-gal91');
  var $ = function (k) { return root.querySelector('[data-gal91-' + k + ']'); };
  var $$ = function (k) { return [].slice.call(root.querySelectorAll('[data-gal91-' + k + ']')); };
  var on = function (k, ev, f) { var e = $(k); if (e) e.addEventListener(ev, f); };
  var say = function (k, t) { var e = $(k); if (e) e.textContent = t; };
  var fmt = function (v, d) { return v.toLocaleString('en-US', { maximumFractionDigits: d === undefined ? 0 : d }); };
  var copy = function (text) {
    var fail = function () { say('msg', 'We couldn\'t copy it. Select the text and copy it manually.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { say('msg', 'Copied.'); }, fail);
  };

  if (kind === 'pesach') {
    var D = JSON.parse(root.querySelector('script[data-json]').textContent);
    var pick = $('year');
    var day = function (s) { var a = s.split('-'); return Date.UTC(+a[0], a[1] - 1, +a[2]); };
    var long = function (s) {
      return new Date(day(s)).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    };
    var now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var next = 0;
    while (next < D.length - 1 && day(D[next].end) < today) next++;
    pick.selectedIndex = next;
    var line = '';
    var draw = function () {
      var x = D[pick.selectedIndex], left = Math.round((day(x.first) - today) / 864e5), t;
      if (left > 1) t = 'In ' + fmt(left) + ' days';
      else if (left === 1) t = 'Tonight is Seder night';
      else if (left === 0) t = 'Today is the first festival day of Passover';
      else if (day(x.end) >= today) t = 'It\'s Passover now';
      else t = 'The holiday has passed';
      say('left', t);
      line = 'Seder night ' + x.year + ': on the evening of ' + long(x.erev) + '. Holiday begins in Jerusalem ' + x.in + '. First festival day: ' + long(x.first) + '. Seventh day of Passover: ' + long(x.end) + '. Holiday ends: ' + x.out + '.';
      say('text', line);
      say('msg', '');
    };
    pick.addEventListener('change', draw);
    on('copy', 'click', function () { copy(line); });
    draw();
  }

  if (kind === 'quiz') {
    var Q = JSON.parse(root.querySelector('script[data-json]').textContent);
    var qs = $$('q');
    var result = function () {
      var sum = 0, done = 0;
      qs.forEach(function (q) {
        var c = q.querySelector('input:checked');
        if (c) { sum += +c.value; done++; }
      });
      if (done < qs.length) { say('out', 'Checked ' + done + ' of ' + qs.length + '. Mark an answer in every row.'); return; }
      var band = Q.filter(function (b) { return sum >= b[0]; }).pop();
      say('out', 'Amount: ' + sum + ' of ' + qs.length * 3 + '\n' + band[1]);
    };
    on('go', 'click', result);
    on('reset', 'click', function () {
      $$('q').forEach(function (q) { [].forEach.call(q.querySelectorAll('input'), function (i) { i.checked = false; }); });
      say('out', '');
    });
  }

  if (kind === 'gold') {
    var out = '';
    var num = function (k) { return parseFloat(String($(k).value).replace(',', '.')); };
    var calc = function () {
      var w = num('weight'), pr = num('price'), pay = num('pay'), k = +$('karat').value;
      if (!(w > 0) || !(pr > 0)) { out = ''; say('out', 'Enter a weight in grams and a price per gram of pure gold.'); say('pure', ''); return; }
      if (!(pay > 0) || pay > 100) pay = 100;
      var pure = w * k / 1000, full = pure * pr;
      out = 'Value of the gold in the item: ' + fmt(full, 2) + ' ₪';
      if (pay < 100) out += '\nPayment at ' + fmt(pay, 1) + '% of the value: ' + fmt(full * pay / 100, 2) + ' ₪';
      say('out', out);
      say('pure', 'Pure gold in the item: ' + fmt(pure, 2) + ' g (' + fmt(k / 10, 1) + '%)');
      say('msg', '');
    };
    ['weight', 'price', 'pay'].forEach(function (k) { on(k, 'input', calc); });
    on('karat', 'change', calc);
    on('copy', 'click', function () { if (out) copy(out); else say('msg', 'There\'s no result to copy yet.'); });
    on('reset', 'click', function () {
      ['weight', 'price', 'pay'].forEach(function (k) { $(k).value = ''; });
      $('karat').value = '750';
      calc();
    });
    calc();
  }

  if (kind === 'earth') {
    var lat = $('lat'), speed = $('speed');
    var run = function () {
      var a = Math.abs(parseFloat(lat.value)) || 0, v = +speed.value;
      if (a > 90) a = 90;
      var c = 40075 * Math.cos(a * Math.PI / 180), h = c / v;
      say('out', 'Circumference of the circle at latitude ' + fmt(a, 1) + '°: about ' + fmt(c) + ' km\nGoing around at a speed of ' + fmt(v) + ' km/h: ' + fmt(h, 1) + ' hours (about ' + fmt(h / 24, 1) + ' days nonstop)');
    };
    lat.addEventListener('input', run);
    speed.addEventListener('change', run);
    $$('set').forEach(function (b) { b.addEventListener('click', function () { lat.value = b.getAttribute('data-gal91-set'); run(); }); });
    run();
    var rad = $('radius');
    var circ = function () {
      var r = parseFloat(rad.value);
      say('circ', r > 0 ? 'Circumference: ' + fmt(2 * Math.PI * r, 2) + ' · Diameter: ' + fmt(2 * r, 2) + ' (in the same unit you entered)' : 'Enter a radius greater than zero.');
    };
    rad.addEventListener('input', circ);
    circ();
  }

  if (kind === 'panto') {
    var W = JSON.parse(root.querySelector('script[data-json]').textContent);
    var cat = $('cat'), sec = $('sec'), bag = [], timer = null, score = [0, 0], team = 0;
    var clock = function (t) { say('clock', t); };
    var stop = function () { clearInterval(timer); timer = null; };
    var board = function () {
      say('score', 'Team A: ' + score[0] + ' · Team B: ' + score[1]);
      say('turn', 'Now it\'s the turn of team ' + (team ? 'B' : 'A'));
    };
    var next = function () {
      if (!bag.length) {
        bag = cat.value === 'all' ? [].concat.apply([], Object.keys(W).map(function (k) { return W[k]; })) : W[cat.value].slice();
      }
      say('word', bag.splice(Math.floor(Math.random() * bag.length), 1)[0]);
    };
    cat.addEventListener('change', function () { bag = []; say('word', 'Press "New word"'); });
    on('next', 'click', next);
    on('hide', 'click', function () { var w = $('word'); w.style.visibility = w.style.visibility ? '' : 'hidden'; });
    on('start', 'click', function () {
      stop();
      var end = Date.now() + +sec.value * 1000;
      var tick = function () {
        var left = Math.ceil((end - Date.now()) / 1000);
        if (left <= 0) {
          stop();
          clock('Time\'s up');
          if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
          return;
        }
        clock(left + ' seconds');
      };
      tick();
      timer = setInterval(tick, 250);
    });
    on('win', 'click', function () {
      stop();
      score[team]++;
      team = 1 - team;
      clock('Point');
      board();
    });
    on('skip', 'click', function () { stop(); team = 1 - team; clock('Turn passed'); board(); });
    on('reset', 'click', function () { stop(); score = [0, 0]; team = 0; bag = []; clock(''); say('word', 'Press "New word"'); $('word').style.visibility = ''; board(); });
    board();
  }
})();
