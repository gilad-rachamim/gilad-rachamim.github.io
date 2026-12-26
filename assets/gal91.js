(function () {
  var root = document.querySelector('[data-gal91]');
  if (!root) return;
  var kind = root.getAttribute('data-gal91');
  var $ = function (k) { return root.querySelector('[data-gal91-' + k + ']'); };
  var $$ = function (k) { return [].slice.call(root.querySelectorAll('[data-gal91-' + k + ']')); };
  var on = function (k, ev, f) { var e = $(k); if (e) e.addEventListener(ev, f); };
  var say = function (k, t) { var e = $(k); if (e) e.textContent = t; };
  var fmt = function (v, d) { return v.toLocaleString('he-IL', { maximumFractionDigits: d === undefined ? 0 : d }); };
  var copy = function (text) {
    var fail = function () { say('msg', 'לא הצלחנו להעתיק. סמנו את הטקסט והעתיקו ידנית.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { say('msg', 'הועתק.'); }, fail);
  };

  if (kind === 'pesach') {
    var D = JSON.parse(root.querySelector('script[data-json]').textContent);
    var pick = $('year');
    var day = function (s) { var a = s.split('-'); return Date.UTC(+a[0], a[1] - 1, +a[2]); };
    var long = function (s) {
      return new Date(day(s)).toLocaleDateString('he-IL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    };
    var now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    var next = 0;
    while (next < D.length - 1 && day(D[next].end) < today) next++;
    pick.selectedIndex = next;
    var line = '';
    var draw = function () {
      var x = D[pick.selectedIndex], left = Math.round((day(x.first) - today) / 864e5), t;
      if (left > 1) t = 'עוד ' + fmt(left) + ' ימים';
      else if (left === 1) t = 'הלילה ליל הסדר';
      else if (left === 0) t = 'היום החג הראשון של פסח';
      else if (day(x.end) >= today) t = 'עכשיו פסח';
      else t = 'החג עבר';
      say('left', t);
      line = 'ליל הסדר ' + x.year + ': בערב ' + long(x.erev) + '. כניסת החג בירושלים ' + x.in + '. יום טוב ראשון: ' + long(x.first) + '. שביעי של פסח: ' + long(x.end) + '. צאת החג: ' + x.out + '.';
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
      if (done < qs.length) { say('out', 'סומנו ' + done + ' מתוך ' + qs.length + '. סמנו תשובה בכל שורה.'); return; }
      var band = Q.filter(function (b) { return sum >= b[0]; }).pop();
      say('out', 'סכום: ' + sum + ' מתוך ' + qs.length * 3 + '\n' + band[1]);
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
      if (!(w > 0) || !(pr > 0)) { out = ''; say('out', 'כתבו משקל בגרמים ומחיר לגרם זהב טהור.'); say('pure', ''); return; }
      if (!(pay > 0) || pay > 100) pay = 100;
      var pure = w * k / 1000, full = pure * pr;
      out = 'שווי הזהב שבפריט: ' + fmt(full, 2) + ' ₪';
      if (pay < 100) out += '\nתמורה לפי ' + fmt(pay, 1) + '% מהשווי: ' + fmt(full * pay / 100, 2) + ' ₪';
      say('out', out);
      say('pure', 'זהב טהור בפריט: ' + fmt(pure, 2) + ' גרם (' + fmt(k / 10, 1) + '%)');
      say('msg', '');
    };
    ['weight', 'price', 'pay'].forEach(function (k) { on(k, 'input', calc); });
    on('karat', 'change', calc);
    on('copy', 'click', function () { if (out) copy(out); else say('msg', 'אין עדיין תוצאה להעתקה.'); });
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
      say('out', 'היקף המעגל בקו רוחב ' + fmt(a, 1) + '°: בערך ' + fmt(c) + ' ק"מ\nהקפה במהירות ' + fmt(v) + ' קמ"ש: ' + fmt(h, 1) + ' שעות (כ-' + fmt(h / 24, 1) + ' ימים בלי עצירה)');
    };
    lat.addEventListener('input', run);
    speed.addEventListener('change', run);
    $$('set').forEach(function (b) { b.addEventListener('click', function () { lat.value = b.getAttribute('data-gal91-set'); run(); }); });
    run();
    var rad = $('radius');
    var circ = function () {
      var r = parseFloat(rad.value);
      say('circ', r > 0 ? 'היקף: ' + fmt(2 * Math.PI * r, 2) + ' · קוטר: ' + fmt(2 * r, 2) + ' (באותה יחידה שכתבתם)' : 'כתבו רדיוס גדול מאפס.');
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
      say('score', 'קבוצה א: ' + score[0] + ' · קבוצה ב: ' + score[1]);
      say('turn', 'עכשיו תור קבוצה ' + (team ? 'ב' : 'א'));
    };
    var next = function () {
      if (!bag.length) {
        bag = cat.value === 'all' ? [].concat.apply([], Object.keys(W).map(function (k) { return W[k]; })) : W[cat.value].slice();
      }
      say('word', bag.splice(Math.floor(Math.random() * bag.length), 1)[0]);
    };
    cat.addEventListener('change', function () { bag = []; say('word', 'לחצו "מילה חדשה"'); });
    on('next', 'click', next);
    on('hide', 'click', function () { var w = $('word'); w.style.visibility = w.style.visibility ? '' : 'hidden'; });
    on('start', 'click', function () {
      stop();
      var end = Date.now() + +sec.value * 1000;
      var tick = function () {
        var left = Math.ceil((end - Date.now()) / 1000);
        if (left <= 0) {
          stop();
          clock('נגמר הזמן');
          if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
          return;
        }
        clock(left + ' שניות');
      };
      tick();
      timer = setInterval(tick, 250);
    });
    on('win', 'click', function () {
      stop();
      score[team]++;
      team = 1 - team;
      clock('נקודה');
      board();
    });
    on('skip', 'click', function () { stop(); team = 1 - team; clock('התור עבר'); board(); });
    on('reset', 'click', function () { stop(); score = [0, 0]; team = 0; bag = []; clock(''); say('word', 'לחצו "מילה חדשה"'); $('word').style.visibility = ''; board(); });
    board();
  }
})();
