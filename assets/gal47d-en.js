/* גל 47, קבוצה d: הפכים, טיימר לביצה קשה. */
(function (root) {
  'use strict';

  /* ========== 1. הפכים: "מילה-הפך" ========== */
  var GROUPS = [
    ['size', 'Size, measure and quantity', 'big-small long-short tall-low wide-narrow thick-thin deep-shallow heavy-light full-empty many-few much-little more-less whole-partial double-single majority-minority addition-reduction maximum-minimum rich-poor plenty-shortage crowded-spacious giant-tiny lengthen-shorten enlarge-shrink widen-narrow load-unload add-subtract'],
    ['place', 'Place and direction', 'up-down right-left front-back forward-backward inside-outside near-far here-there before-after above-below north-south east-west start-end first-last head-tail ceiling-floor peak-bottom entrance-exit internal-external upper-lower anterior-posterior center-edge rise-fall ascend-descend enter-exit approach-withdraw come-go arrive-depart'],
    ['time', 'Time', 'day-night morning-evening yesterday-tomorrow early-late always-never often-rarely past-future new-old young-elderly childhood-old_age quickly-slowly fast-sluggish sunrise-sunset summer-winter spring-autumn temporary-permanent momentary-lasting ancient-modern advance-delay begin-finish'],
    ['sense', 'Senses and nature', 'hot-cold light-darkness bright-gloomy wet-dry soft-hard smooth-rough sharp-blunt sweet-bitter fresh-spoiled quiet-noisy weak-strong clear-dim white-black clean-dirty transparent-murky fragrance-stench sea-land sky-earth fire-water ignite-extinguish heat-cool moisten-drain freeze-thaw'],
    ['feel', 'Feelings and traits', 'happy-sad joy-sorrow love-hatred adore-detest brave-cowardly courage-fear good-bad generous-stingy humble-proud humility-pride diligent-lazy diligence-laziness patient-impatient calm-nervous polite-rude honest-crooked straight-bent wise-foolish wisdom-folly shy-bold spendthrift-thrifty optimistic-pessimistic hope-despair gentle-coarse careful-hasty tidy-messy modest-showy merciful-cruel loyal-treacherous awake-asleep hungry-full thirsty-quenched healthy-sick tired-refreshed'],
    ['act', 'Actions', 'open-close buy-sell give-take ask-answer laugh-cry stand-sit stand_up-fall push-pull build-destroy remember-forget find-lose gather-scatter lift-lower connect-separate tie-untie dress-undress win-lose agree-object praise-condemn bless-curse succeed-fail speak-keep_silent work-rest wake_up-fall_asleep lend-borrow fill-drain hide-reveal plant-uproot deepen-flatten bring_close-push_away approve-reject permit-forbid guard-abandon rescue-endanger fix-break tighten-release advance-retreat log_in-log_out obligate-exempt'],
    ['idea', 'Concepts', 'truth-lie peace-war life-death blessing-curse success-failure victory-defeat profit-loss freedom-slavery permitted-forbidden correct-wrong justice-injustice right-duty advantage-disadvantage easy-complicated simple-complex possible-impossible certain-doubtful visible-hidden open-closed yes-no with-without there_is-there_is_not everything-nothing everyone-no_one similar-different identical-opposite friend-enemy sacred-secular pure-impure loan-repayment question-answer order-chaos safety-danger praise-blame male-female teacher-student seller-buyer guest-host winner-loser slave-free']
  ];

  function clean(s) { return String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/["'.,?!׳״]/g, '').replace(/[\s\-־]+/g, ' ').trim(); }

  var PAIRS = [];
  GROUPS.forEach(function (g) {
    g[2].split(' ').forEach(function (s) {
      var w = s.split('-');
      PAIRS.push({ g: g[0], a: w[0].replace(/_/g, ' '), b: w[1].replace(/_/g, ' ') });
    });
  });

  /* כל ההפכים של מילה. אם לא נמצא, מנסים בלי ה' הידיעה. */
  function find(q) {
    var w = clean(q);
    function get(x) {
      var out = [];
      PAIRS.forEach(function (p) {
        var o = p.a === x ? p.b : p.b === x ? p.a : null;
        if (o && out.indexOf(o) < 0) out.push(o);
      });
      return out;
    }
    var r = get(w);
    if (!r.length && w.length > 2 && w.charAt(0) === 'ה') { r = get(w.slice(1)); if (r.length) w = w.slice(1); }
    return { word: w, list: r };
  }

  function near(q) {
    var w = clean(q), out = [];
    if (w.length < 2) return out;
    PAIRS.forEach(function (p) {
      [p.a, p.b].forEach(function (x) {
        if (out.length < 8 && out.indexOf(x) < 0 && (x.indexOf(w) >= 0 || w.indexOf(x) >= 0 || (w.length > 3 && x.indexOf(w.slice(0, 3)) === 0))) out.push(x);
      });
    });
    return out;
  }

  /* n זוגות בלי שום מילה שחוזרת, כדי שלכל כרטיס יהיה בן זוג אחד בלבד */
  function deal(n, group, rnd) {
    rnd = rnd || Math.random;
    var pool = PAIRS.filter(function (p) { return !group || p.g === group; }), used = {}, out = [];
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    pool.forEach(function (p) {
      if (out.length >= n) return;
      var bad = used[p.a] || used[p.b] || PAIRS.some(function (q) {
        return out.some(function (o) {
          return (q.a === p.a || q.b === p.a || q.a === p.b || q.b === p.b) &&
            (q.a === o.a || q.b === o.a || q.a === o.b || q.b === o.b);
        });
      });
      if (!bad) { used[p.a] = used[p.b] = 1; out.push(p); }
    });
    return out;
  }

  /* ========== 2. ביצה: זמן בדקות, מהרגע שהביצה במים רותחים ========== */
  var BASE = { soft: 5, medium: 7.5, hard: 12 };
  var SIZE = { s: -1, m: -0.5, l: 0, xl: 1 };
  var NAMES = { soft: 'Soft-boiled egg', medium: 'Medium-boiled egg', hard: 'Hard-boiled egg' };
  function eggMinutes(kind, size, fromFridge) {
    var m = BASE[kind] + SIZE[size] + (fromFridge ? 1 : 0);
    /* ביצה קשה: לא פחות מ-12 דקות (הנחיית משרד הבריאות למוסדות אשפוז) */
    if (kind === 'hard' && m < 12) m = 12;
    return m;
  }
  function mmss(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  var api = { GROUPS: GROUPS, PAIRS: PAIRS, find: find, near: near, deal: deal, eggMinutes: eggMinutes, mmss: mmss };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  var doc = root.document;
  if (!doc) return;
  function $(el, sel) { return el.querySelector(sel); }
  function make(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- הפכים ---------- */
  function initOpp(box) {
    var input = $(box, '[data-g47-q]'), out = $(box, '[data-g47-res]'), sugg = $(box, '[data-g47-sugg]');
    function show() {
      var r = find(input.value);
      sugg.textContent = '';
      if (!clean(input.value)) { out.textContent = 'Type a word, for example: big'; return; }
      if (r.list.length) { out.textContent = 'The opposite of “' + r.word + '” is: ' + r.list.join(' / '); return; }
      out.textContent = 'The word “' + r.word + '” is not in the list yet. Try the basic form.';
      near(input.value).forEach(function (w) {
        var b = make('button', 'g47-b', w);
        b.type = 'button';
        b.addEventListener('click', function () { input.value = w; show(); });
        sugg.appendChild(b);
      });
    }
    input.addEventListener('input', show);
    $(box, '[data-g47-go]').addEventListener('click', show);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); show(); } });

    var board = $(box, '[data-g47-board]'), status = $(box, '[data-g47-status]'), level = $(box, '[data-g47-level]');
    var first = null, busy = false, found = 0, tries = 0, total = 0, timer = 0;
    function hidden() { return level.value === 'memory'; }
    function face(c, open) {
      c.textContent = open ? c.getAttribute('data-w') : '?';
      c.setAttribute('aria-label', open ? c.getAttribute('data-w') : 'Closed card');
    }
    function start() {
      clearTimeout(timer);
      var set = deal(6), cards = [];
      set.forEach(function (p, i) { cards.push([p.a, i], [p.b, i]); });
      for (var i = cards.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = cards[i]; cards[i] = cards[j]; cards[j] = t; }
      first = null; busy = false; found = 0; tries = 0; total = set.length;
      board.textContent = '';
      cards.forEach(function (c) {
        var b = make('button', 'g47-b hf-card');
        b.type = 'button';
        b.setAttribute('data-w', c[0]);
        b.setAttribute('data-k', c[1]);
        face(b, !hidden());
        b.addEventListener('click', function () { pick(b); });
        board.appendChild(b);
      });
      status.textContent = 'Tap a word and then its opposite. 6 pairs.';
    }
    function pick(c) {
      if (busy || c === first || c.classList.contains('hf-done')) return;
      face(c, true);
      c.classList.add('hf-sel');
      if (!first) { first = c; return; }
      var a = first; first = null; tries++;
      if (a.getAttribute('data-k') === c.getAttribute('data-k')) {
        [a, c].forEach(function (x) { x.classList.remove('hf-sel'); x.classList.add('hf-done'); x.disabled = true; });
        found++;
        status.textContent = found === total ? 'Well done! You found all the pairs in ' + tries + ' tries.' : 'Correct: ' + a.getAttribute('data-w') + ' ↔ ' + c.getAttribute('data-w') + '. Left: ' + (total - found) + '.';
      } else {
        busy = true;
        status.textContent = 'Not a pair. Try again.';
        timer = setTimeout(function () {
          [a, c].forEach(function (x) { x.classList.remove('hf-sel'); if (hidden()) face(x, false); });
          busy = false;
        }, 1100);
      }
    }
    level.addEventListener('change', start);
    $(box, '[data-g47-new]').addEventListener('click', start);

    var cat = $(box, '[data-g47-cat]'), list = $(box, '[data-g47-list]');
    function fill() {
      list.textContent = '';
      PAIRS.filter(function (p) { return cat.value === 'all' || p.g === cat.value; }).forEach(function (p) {
        list.appendChild(make('li', '', p.a + ' ↔ ' + p.b));
      });
    }
    cat.addEventListener('change', fill);
    $(box, '[data-g47-doprint]').addEventListener('click', function () {
      doc.body.classList.add('hf-print');
      root.print();
    });
    root.addEventListener('afterprint', function () { doc.body.classList.remove('hf-print'); });

    show(); start(); fill();
  }

  /* ---------- טיימר לביצה ---------- */
  function initEgg(box) {
    var kind = $(box, '[data-g47-kind]'), size = $(box, '[data-g47-size]'), temp = $(box, '[data-g47-temp]');
    var clock = $(box, '[data-g47-clock]'), info = $(box, '[data-g47-info]'), go = $(box, '[data-g47-start]');
    var ctx = null, tick = 0, end = 0, left = 0, title = doc.title;
    function total() { return Math.round(eggMinutes(kind.value, size.value, temp.value === 'fridge') * 60); }
    function draw(s) { clock.textContent = mmss(s); }
    function reset() {
      clearInterval(tick); tick = 0; left = total(); draw(left); doc.title = title;
      go.textContent = 'Start timer';
      info.textContent = NAMES[kind.value] + ': ' + String(eggMinutes(kind.value, size.value, temp.value === 'fridge')) + ' minutes from the moment the eggs go into boiling water.';
    }
    function sound() {
      if (!ctx) return;
      for (var i = 0; i < 9; i++) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.35 + Math.floor(i / 3) * 0.4;
        o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.5, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 0.3);
      }
    }
    function audio() {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!ctx && AC) ctx = new AC();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    }
    function step() {
      left = Math.max(0, Math.round((end - Date.now()) / 1000));
      draw(left);
      doc.title = mmss(left) + ' ' + NAMES[kind.value];
      if (left === 0) {
        clearInterval(tick); tick = 0;
        go.textContent = 'Start again';
        info.textContent = 'Time is up! Move the eggs into cold water now.';
        doc.title = 'Your egg is ready!';
        sound();
        if (root.navigator.vibrate) root.navigator.vibrate([300, 150, 300]);
      }
    }
    go.addEventListener('click', function () {
      audio();
      if (tick) { step(); if (!tick) return; clearInterval(tick); tick = 0; go.textContent = 'Resume'; return; }
      if (!left) left = total();
      end = Date.now() + left * 1000;
      tick = setInterval(step, 250);
      go.textContent = 'Pause';
      info.textContent = 'The timer is running. Keep the page open and the sound on.';
    });
    $(box, '[data-g47-reset]').addEventListener('click', reset);
    $(box, '[data-g47-test]').addEventListener('click', function () { audio(); sound(); });
    [kind, size, temp].forEach(function (s) { s.addEventListener('change', reset); });
    reset();
  }

  [['opp', initOpp], ['egg', initEgg]].forEach(function (x) {
    var el = doc.querySelector('[data-g47="' + x[0] + '"]');
    if (el) x[1](el);
  });
})(typeof window !== 'undefined' ? window : this);
