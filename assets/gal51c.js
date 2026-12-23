/* גל 51, קבוצה c: סטופר לפסיכומטרי ורשימת ציוד לגיוס. */
(function (root) {
  'use strict';

  function fmt(sec) {
    sec = Math.max(0, Math.ceil(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* תוכנית הפרקים: {name, min, q} . q=0 אומר שאין שאלות (מטלת כתיבה) */
  function plan(mode, min, q) {
    var W = { name: 'מטלת כתיבה', min: 30, q: 0 };
    var V = { name: 'חשיבה מילולית', min: 20, q: 23 };
    var Q = { name: 'חשיבה כמותית', min: 20, q: 20 };
    var X = { name: 'פרק נוסף (מילולי או כמותי)', min: 20, q: 20 };
    function copy(o) { return { name: o.name, min: o.min, q: o.q }; }
    if (mode === 'writing') return [copy(W)];
    if (mode === 'verbal') return [copy(V)];
    if (mode === 'quant') return [copy(Q)];
    if (mode === 'custom') {
      min = Number(min); q = Math.floor(Number(q));
      if (!(min >= 1 && min <= 240)) min = 20;
      if (!(q >= 0 && q <= 100)) q = 20;
      return [{ name: 'תרגול אישי', min: min, q: q }];
    }
    return [W, V, Q, V, Q, X].map(copy);
  }

  /* שניות לשאלה כשמשאירים reserve שניות לסוף הפרק */
  function perQuestion(min, q, reserve) {
    if (!(q > 0)) return 0;
    reserve = Math.max(0, Number(reserve) || 0);
    return Math.max(0, Math.floor((min * 60 - reserve) / q));
  }

  function totalMin(p) { return p.reduce(function (a, s) { return a + s.min; }, 0); }

  function shareText(title, items) {
    return title + '\n' + items.map(function (t) { return '▫ ' + t; }).join('\n') +
      '\n\nמתוך https://hakelim.com/kelim/miluim/tziud-giyus/';
  }

  var api = { fmt: fmt, plan: plan, perQuestion: perQuestion, totalMin: totalMin, shareText: shareText };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.gal51c = api;

  var doc = root.document;
  function $(s, el) { return el.querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call(el.querySelectorAll(s)); }

  /* ---------- סטופר לפסיכומטרי ---------- */
  function shaon(box) {
    var mode = 'full', P, idx, running = false, endAt = 0, left = 0, qNum, qSpent, flags, log, timer = null, warned, done, lock = null;
    var clock = $('[data-g51-clock]', box), stage = $('[data-g51-stage]', box), pace = $('[data-g51-pace]', box),
      res = $('[data-g51-res]', box), startB = $('[data-g51-start]', box), nextQ = $('[data-g51-nextq]', box),
      flagB = $('[data-g51-flag]', box), sound = $('[data-g51-sound]', box), list = $('[data-g51-plan]', box),
      inMin = $('[data-g51-min]', box), inQ = $('[data-g51-q]', box), inRes = $('[data-g51-reserve]', box),
      custom = $('[data-g51-custom]', box), card = box, qStart = 0, ac = null;

    function now() { return Date.now(); }
    function secsLeft() { return running ? (endAt - now()) / 1000 : left; }
    function qElapsed() { return qSpent + (running ? (now() - qStart) / 1000 : 0); }

    function beep() {
      if (!sound.checked) return;
      var C = root.AudioContext || root.webkitAudioContext;
      if (!C) return;
      ac = ac || new C();
      var o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = 660; g.gain.value = 0.08; o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.25);
    }
    function flash(msg) {
      stage.textContent = msg;
      card.style.borderColor = '#ff7a00';
      root.setTimeout(function () { card.style.borderColor = ''; }, 4000);
      beep();
    }
    function wake(on) {
      if (on && root.navigator.wakeLock) {
        root.navigator.wakeLock.request('screen').then(function (l) { lock = l; }).catch(function () {});
      } else if (!on && lock) { lock.release().catch(function () {}); lock = null; }
    }
    function stageName() { return 'פרק ' + (idx + 1) + ' מתוך ' + P.length + ': ' + P[idx].name; }

    function paint() {
      var s = P[idx], t = secsLeft();
      clock.textContent = fmt(t);
      var per = perQuestion(s.min, s.q, inRes.value);
      if (!s.q) pace.textContent = 'כתיבה: לפחות 25 שורות. תכננו, כתבו והשאירו זמן להגהה.';
      else {
        var e = qElapsed();
        pace.textContent = 'שאלה ' + Math.min(qNum, s.q) + ' מתוך ' + s.q + (flags[qNum] ? ' (מסומנת)' : '') +
          ' · על השאלה: ' + Math.floor(e) + ' שניות · יעד: ' + per;
        pace.style.color = e > per && per ? '#b00020' : '';
      }
      nextQ.disabled = !running || !s.q || qNum > s.q;
      flagB.disabled = !running || !s.q || qNum > s.q;
      startB.textContent = done ? 'התחלה מחדש' : running ? 'השהיה' : (left < s.min * 60 ? 'המשך' : 'התחילו');
    }
    function drawPlan() {
      list.innerHTML = P.map(function (s, i) {
        return '<tr' + (i === idx ? ' style="background:#ffe9a8"' : '') + '><td>' + (i + 1) + '</td><td>' + s.name +
          '</td><td>' + s.min + ' דק׳</td><td>' + (s.q ? perQuestion(s.min, s.q, inRes.value) + ' שנ׳' : '-') + '</td></tr>';
      }).join('');
      $('[data-g51-total]', box).textContent = 'סך הזמן: ' + totalMin(P) + ' דקות';
    }
    function closeQ() {
      var s = P[idx];
      if (s.q && qNum <= s.q) log.push({ sec: idx, q: qNum, t: Math.round(qElapsed()), flag: !!flags[qNum] });
    }
    function report() {
      if (!log.length) { res.innerHTML = ''; return; }
      var over = log.filter(function (r) { return r.t > perQuestion(P[r.sec].min, P[r.sec].q, inRes.value); });
      var avg = Math.round(log.reduce(function (a, r) { return a + r.t; }, 0) / log.length);
      var fl = log.filter(function (r) { return r.flag; });
      function name(r) { return (P.length > 1 ? 'פ' + (r.sec + 1) + ' ' : '') + 'ש' + r.q + ' (' + r.t + ' שנ׳)'; }
      res.innerHTML = '<p>נמדדו ' + log.length + ' שאלות, ממוצע ' + avg + ' שניות לשאלה.</p>' +
        (over.length ? '<p>מעל היעד: ' + over.map(name).join(', ') + '</p>' : '<p>כל השאלות בתוך היעד.</p>') +
        (fl.length ? '<p>סומנו לחזרה: ' + fl.map(name).join(', ') + '</p>' : '');
    }
    function setSection(i) {
      idx = i; left = P[i].min * 60; qNum = 1; qSpent = 0; flags = {}; warned = {};
      if (running) { endAt = now() + left * 1000; qStart = now(); }
      drawPlan();
    }
    function stop() {
      running = false; if (timer) { root.clearInterval(timer); timer = null; } wake(false);
    }
    function reset() {
      stop(); P = plan(mode, inMin.value, inQ.value); log = []; done = false; res.innerHTML = '';
      setSection(0);
      stage.textContent = stageName() + '. לחצו "התחילו".';
      paint();
    }
    function advance(auto) {
      closeQ(); report();
      if (idx + 1 >= P.length) {
        left = 0; stop(); done = true; flash('הזמן נגמר. הניחו את העפרון.');
      } else {
        var carry = auto ? Math.max(0, now() - endAt) : 0;
        setSection(idx + 1);
        if (running) { endAt -= carry; qStart -= carry; }
        flash((auto ? 'תם הזמן. עוברים אל ' : '') + stageName());
      }
      paint();
    }
    function tick() {
      var t = secsLeft();
      if (t <= 0) { advance(true); return; }
      if (t <= 300 && !warned.five && P[idx].min > 5) { warned.five = 1; flash('נשארו 5 דקות. ' + stageName()); }
      if (t <= 60 && !warned.one) { warned.one = 1; flash('נשארה דקה: סמנו ניחוש בכל שאלה ריקה.'); }
      paint();
    }
    startB.addEventListener('click', function () {
      if (done) reset();
      if (running) {
        left = Math.max(0, (endAt - now()) / 1000); qSpent = qElapsed(); stop();
        stage.textContent = 'בהשהיה. ' + stageName();
      } else {
        running = true; endAt = now() + left * 1000; qStart = now(); wake(true);
        stage.textContent = stageName(); timer = root.setInterval(tick, 250);
      }
      paint();
    });
    nextQ.addEventListener('click', function () {
      closeQ(); qNum++; qSpent = 0; qStart = now(); report();
      if (qNum > P[idx].q) flash('סיימתם את השאלות. חזרו אל המסומנות.');
      paint();
    });
    flagB.addEventListener('click', function () { flags[qNum] = !flags[qNum]; paint(); });
    $('[data-g51-nextsec]', box).addEventListener('click', function () { if (!done) advance(false); });
    $('[data-g51-reset]', box).addEventListener('click', reset);
    $$('[data-g51-mode]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.getAttribute('data-g51-mode');
        $$('[data-g51-mode]', box).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        custom.hidden = mode !== 'custom';
        reset();
      });
    });
    [inMin, inQ].forEach(function (el) { el.addEventListener('change', reset); });
    inRes.addEventListener('change', function () { drawPlan(); paint(); report(); });
    reset();
  }

  /* ---------- רשימת ציוד לגיוס ---------- */
  function tziud(box) {
    var KEY = 'g51-tziud', sex = 'm', track = 'kravi';
    var rows = $$('[data-g51-for]', box), out = $('[data-g51-count]', box);
    function shown(li) {
      return li.getAttribute('data-g51-for').split(' ').every(function (t) {
        return t === 'all' || t === sex || t === track;
      });
    }
    function save() {
      try {
        root.localStorage.setItem(KEY, JSON.stringify({
          sex: sex, track: track,
          on: rows.filter(function (r) { return $('input', r).checked; }).map(function (r) { return r.getAttribute('data-g51-item'); })
        }));
      } catch (e) { /* גלישה פרטית */ }
    }
    function paint() {
      var n = 0, d = 0;
      rows.forEach(function (r) {
        var v = shown(r); r.hidden = !v;
        if (v) { n++; if ($('input', r).checked) d++; }
      });
      $$('[data-g51-group]', box).forEach(function (g) {
        g.hidden = !$$('[data-g51-for]', g).some(function (r) { return !r.hidden; });
      });
      $$('[data-g51-sex]', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g51-sex') === sex)); });
      $$('[data-g51-track]', box).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-g51-track') === track)); });
      out.textContent = 'ארוזים ' + d + ' מתוך ' + n + (n && d === n ? '. התיק מוכן!' : '');
    }
    try {
      var s = JSON.parse(root.localStorage.getItem(KEY) || 'null');
      if (s) {
        sex = s.sex === 'f' ? 'f' : 'm'; track = s.track === 'oref' ? 'oref' : 'kravi';
        rows.forEach(function (r) { $('input', r).checked = s.on.indexOf(r.getAttribute('data-g51-item')) > -1; });
      }
    } catch (e) { /* אין שמירה */ }
    box.addEventListener('change', function () { save(); paint(); });
    $$('[data-g51-sex]', box).forEach(function (b) { b.addEventListener('click', function () { sex = b.getAttribute('data-g51-sex'); save(); paint(); }); });
    $$('[data-g51-track]', box).forEach(function (b) { b.addEventListener('click', function () { track = b.getAttribute('data-g51-track'); save(); paint(); }); });
    $('[data-g51-share]', box).addEventListener('click', function () {
      var items = rows.filter(function (r) { return !r.hidden && !$('input', r).checked; })
        .map(function (r) { return r.getAttribute('data-g51-item'); });
      var t = items.length ? shareText('ציוד לגיוס, מה עוד חסר:', items) : 'התיק לגיוס ארוז!';
      root.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
    });
    $('[data-g51-print]', box).addEventListener('click', function () { root.print(); });
    $('[data-g51-clear]', box).addEventListener('click', function () {
      rows.forEach(function (r) { $('input', r).checked = false; }); save(); paint();
    });
    paint();
  }

  $$('[data-g51="shaon"]', doc).forEach(shaon);
  $$('[data-g51="tziud"]', doc).forEach(tziud);
})(typeof window !== 'undefined' ? window : globalThis);
