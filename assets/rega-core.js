// rega-core – הליבה המשותפת ל"רגע קשה": נשימה, קרקוע, רעש רגוע, קווי תמיכה ומסך מלא. window.Rega.
// בלי תלות ב-nefesh.js או בתיק הרפואי, בלי רשת, בלי קבצים נוספים (עובד גם בלי אינטרנט). העיצוב: rega-core.css.
// כללי רוגע: שום צליל או רטט בלי בחירה, בלי הבהוב, בלי אדום, שום דבר לא מתחיל לבד.
(function (root) {
  'use strict';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function read(k, def) { try { var v = JSON.parse(root.localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } }
  function write(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function reduced() { return !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches); }

  // ---------- קווי תמיכה: מקור אחד, באותו ניסוח של /nefesh/rega/ (יש בדיקה שמשווה) ----------
  var LINES = [
    { id: '8944', num: '*8944', href: 'tel:*8944', name: 'נפש אחת', text: 'קו התמיכה לנכי צה"ל, ללוחמים ולהלומי קרב. 24 שעות.' },
    { id: '1201', num: '1201', href: 'tel:1201', name: 'ער"ן', text: 'עזרה ראשונה נפשית. 24 שעות.' },
    { id: '3362', num: '*3362', href: 'tel:*3362', name: 'נט"ל', text: 'סיוע נפשי לנפגעי טראומה על רקע לאומי, ולמשפחות.' },
    { id: '101', num: '101', href: 'tel:101', name: 'מד"א', text: 'אם יש סכנה עכשיו, לך או למישהו אחר.' }
  ];

  // ---------- מה שכבר נכתב ב"רגע קשה" (קריאה בלבד) ----------
  function mine() {
    var w = read('nefesh-words', []), p = read('nefesh-people', []);
    return {
      words: (Array.isArray(w) ? w : []).filter(function (x) { return typeof x === 'string' && x; }),
      people: (Array.isArray(p) ? p : []).filter(function (x) { return x && x.n && x.p; }).map(function (x) { return { n: String(x.n), p: String(x.p) }; })
    };
  }

  // ---------- התוכנית שלי לרגע קשה ----------
  var PLAN_Q = [
    ['signs', 'הסימנים המוקדמים שלי'],
    ['helps', 'מה עוזר לי'],
    ['place', 'לאן אני הולך'],
    ['call', 'למי אני מתקשר']
  ];
  var plan = {
    get: function () {
      var v = read('nefesh-plan', {}) || {}, out = {};
      PLAN_Q.forEach(function (q) { out[q[0]] = typeof v[q[0]] === 'string' ? v[q[0]] : ''; });
      return out;
    },
    set: function (patch) {
      var cur = plan.get();
      PLAN_Q.forEach(function (q) { if (patch && typeof patch[q[0]] === 'string') cur[q[0]] = patch[q[0]].slice(0, 600); });
      return write('nefesh-plan', cur);
    }
  };

  // ---------- העדפות ----------
  var prefs = {
    get: function () {
      var v = read('nefesh-rega-prefs', {}) || {};
      return { pattern: PATTERNS[v.pattern] ? v.pattern : 'slow', vibrate: v.vibrate === true, sound: v.sound === true };
    },
    set: function (patch) {
      var cur = prefs.get();
      for (var k in cur) if (patch && patch[k] !== undefined) cur[k] = patch[k];
      return write('nefesh-rega-prefs', cur);
    }
  };

  // ---------- נשימה ----------
  // כל שלב: [מה עושים, שניות, גודל העיגול]
  var IN = 'לשאוף באף', HOLD = 'להחזיק', OUT = 'לנשוף לאט מהפה', BIG = 2.15;
  var PATTERNS = {
    '478': { name: '4-7-8', phases: [[IN, 4, BIG], [HOLD, 7, BIG], [OUT, 8, 1]] },
    box: { name: 'קופסה 4-4-4-4', phases: [[IN, 4, BIG], [HOLD, 4, BIG], [OUT, 4, 1], [HOLD, 4, 1]] },
    slow: { name: 'איטי ופשוט', phases: [[IN, 4, BIG], [OUT, 6, 1]] }
  };

  // el: או סימון קיים עם .ball ו-.say (הדף /nefesh/rega/), או אלמנט ריק שנמלא בעצמנו.
  // opts: pattern, cycles, vibrate, voice, count (מספרי שניות בעיגול), caption, doneText, onStop({cycle, done})
  function breath(el, opts) {
    var o = opts || {};
    var ball = el.querySelector('.ball, .rg-ball'), say = el.querySelector('.say, .rg-say'), cap = o.caption;
    if (!ball) {
      el.classList.add('rg-box');
      el.innerHTML = '<div class="rg-breath" aria-hidden="true"><span class="rg-ring"></span><span class="rg-ball"></span><span class="rg-say"></span></div><p class="rg-cap" aria-live="polite"></p>';
      ball = el.querySelector('.rg-ball'); say = el.querySelector('.rg-say');
    }
    cap = cap || el.querySelector('.rg-cap'); // גם כשבונים מחדש אחרי החלפת קצב
    var PH = (PATTERNS[o.pattern] || PATTERNS['478']).phases, CYCLES = o.cycles || 4;
    var running = false, timer = null, cycle = 0, reduce = reduced();

    function speak(t) {
      if (!o.voice || !root.speechSynthesis) return;
      var u = new root.SpeechSynthesisUtterance(t);
      u.lang = 'he-IL'; u.rate = 0.8; u.volume = 0.6;
      root.speechSynthesis.cancel(); root.speechSynthesis.speak(u);
    }
    function stop(msg, done) {
      var was = running;
      running = false; clearTimeout(timer);
      ball.style.transitionDuration = reduce ? '0s' : '1.2s'; ball.style.transform = 'scale(1)';
      say.innerHTML = '';
      if (cap) cap.textContent = msg || '';
      if (was && o.voice && root.speechSynthesis) root.speechSynthesis.cancel();
      if (o.onStop) o.onStop({ cycle: cycle, done: !!done });
    }
    function phase(i, left) {
      if (!running) return;
      var p = PH[i], word = p[0].split(' ')[0];
      if (left === p[1]) {
        ball.style.transitionDuration = reduce ? '0s' : p[1] + 's';
        ball.style.transform = 'scale(' + p[2] + ')';
        if (cap) cap.textContent = p[0] + (o.count ? ' (' + p[1] + ')' : '') + '  ·  סבב ' + (cycle + 1) + ' מתוך ' + CYCLES;
        say.innerHTML = '<span>' + esc(word) + (o.count ? '<small>' + left + '</small>' : '') + '</span>';
        if (o.vibrate && root.navigator && root.navigator.vibrate) root.navigator.vibrate(40);
        speak(p[0]);
      } else if (o.count) say.innerHTML = '<span>' + esc(word) + '<small>' + left + '</small></span>';
      timer = setTimeout(function () {
        if (left > 1) return phase(i, left - 1);
        if (i < PH.length - 1) return phase(i + 1, PH[i + 1][1]);
        cycle++;
        if (cycle >= CYCLES) return stop(o.doneText || 'יפה. אפשר להמשיך לשבת רגע, או לנשום עוד סבב.', true);
        phase(0, PH[0][1]);
      }, 1000);
    }
    return {
      start: function () { if (running) return; running = true; cycle = 0; phase(0, PH[0][1]); },
      stop: function (msg) { stop(msg); },
      running: function () { return running; }
    };
  }

  // ---------- קרקוע 5-4-3-2-1 ----------
  var STEPS = [
    ['5', 'חמישה דברים שרואים', 'להסתכל מסביב, ולומר בלב חמישה דברים. כל דבר נחשב.'],
    ['4', 'ארבעה דברים שאפשר לגעת בהם', 'הבגד, הכיסא, הרצפה מתחת לרגליים.'],
    ['3', 'שלושה דברים ששומעים', 'קרוב או רחוק. גם שקט של מזגן נחשב.'],
    ['2', 'שני ריחות', 'אם אין ריח, אפשר להיזכר בריח אהוב.'],
    ['1', 'טעם אחד', 'לגימת מים, או פשוט הטעם שבפה עכשיו.']
  ];
  function ground(el, opts) {
    var o = opts || {}, i = 0;
    el.classList.add('rg-box');
    el.innerHTML = '<div class="rg-ground"><div class="rg-step" aria-live="polite"></div><button type="button" class="rg-btn rg-main-btn"></button></div>';
    var box = el.querySelector('.rg-step'), btn = el.querySelector('button');
    function draw() {
      var s = STEPS[i];
      box.innerHTML = s
        ? '<p class="rg-num" aria-hidden="true">' + s[0] + '</p><p class="rg-lead">' + esc(s[1]) + '</p><p class="rg-note">' + esc(s[2]) + '</p>'
        : '<p class="rg-lead">הגעת לסוף. אתה כאן.</p><p class="rg-note">אפשר להישאר ככה רגע, או לעבור על זה שוב.</p>';
      btn.textContent = s ? 'הבא' : 'עוד פעם';
    }
    btn.addEventListener('click', function () {
      i = i < STEPS.length ? i + 1 : 0;
      draw();
      if (i === STEPS.length && o.onDone) o.onDone();
    });
    draw();
    return { restart: function () { i = 0; draw(); } };
  }

  // ---------- רעש רגוע (Web Audio, בלי קבצים) ----------
  var NOISE_NAMES = { white: 'רעש לבן', brown: 'רעש חום', rain: 'גשם' };
  function noiseData(kind, len, rate) {
    var fade = Math.floor(rate / 2), raw = new Float32Array(len + fade), last = 0, drop = 0, i, w;
    for (i = 0; i < raw.length; i++) {
      w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; raw[i] = last * 3.5; }
      else if (kind === 'rain') {
        last = 0.6 * last + 0.4 * w;
        if (Math.random() < 25 / rate) drop = 0.25 + Math.random() * 0.25;
        drop *= 0.992;
        raw[i] = last * 0.45 + w * drop * 0.5;
      } else raw[i] = w * 0.35;
    }
    // תפר שקט בלולאה: ההתחלה מתמזגת עם ההמשך של הסוף
    var out = raw.slice(0, len);
    for (i = 0; i < fade; i++) out[i] = raw[i] * (i / fade) + raw[len + i] * (1 - i / fade);
    return out;
  }
  // start() חייב להיקרא מתוך לחיצה. העוצמה עולה בהדרגה, ודועכת בסוף הזמן.
  function noise(opts) {
    var o = opts || {}, kind = NOISE_NAMES[o.kind] ? o.kind : 'brown', minutes = o.minutes > 0 ? o.minutes : 30;
    var ctx = null, src = null, gain = null;
    function drop(c) { try { c.close(); } catch (e) {} }
    function stop() {
      if (!ctx) return;
      var c = ctx, s = src, g = gain;
      ctx = src = gain = null;
      try {
        var t = c.currentTime, v = g.gain.value;
        g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + 0.6);
        s.onended = null; s.stop(t + 0.7);
      } catch (e) {}
      setTimeout(function () { drop(c); }, 900);
    }
    function start() {
      if (ctx) return true;
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      if (ctx.resume) ctx.resume();
      var len = ctx.sampleRate * 8, buf = ctx.createBuffer(1, len, ctx.sampleRate);
      buf.getChannelData(0).set(noiseData(kind, len, ctx.sampleRate));
      src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      gain = ctx.createGain();
      var t = ctx.currentTime, end = t + minutes * 60, out = Math.min(20, minutes * 15), rise = Math.min(8, minutes * 15);
      // התזמון על שעון השמע, כדי שיעבוד גם כשהדפדפן מאט טיימרים ברקע
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.3, t + rise);
      gain.gain.setValueAtTime(0.3, end - out);
      gain.gain.linearRampToValueAtTime(0, end);
      src.connect(gain); gain.connect(ctx.destination);
      var mineCtx = ctx;
      src.onended = function () { ctx = src = gain = null; drop(mineCtx); if (o.onEnd) o.onEnd(); };
      src.start(); src.stop(end);
      return true;
    }
    return { start: start, stop: stop, playing: function () { return !!ctx; } };
  }

  // ---------- המסך המלא "קשה לי עכשיו" ----------
  var current = null;
  // opts: first ('breath'|'ground'|'mine'|'plan'|'noise'), hide (['mine','plan']), onLog(), used(action) – שם פעולה קבוע בלבד, לעולם לא תוכן
  function open(opts) {
    if (current) return current;
    var o = opts || {}, doc = root.document, back = doc.activeElement;
    var dlg = doc.createElement('dialog');
    dlg.className = 'rg-dialog';
    dlg.setAttribute('dir', 'rtl'); dlg.setAttribute('lang', 'he'); dlg.setAttribute('data-noread', '');
    dlg.setAttribute('aria-labelledby', 'rg-title');
    dlg.innerHTML = '<div class="rg-top"><button type="button" class="rg-btn rg-quiet" data-rg="menu">→ חזרה</button><button type="button" class="rg-btn rg-quiet" data-rg="close">לסגור</button></div>' +
      '<div class="rg-main"></div>' +
      '<nav class="rg-foot" aria-label="קווי תמיכה"><div class="rg-lines">' + LINES.map(function (l) {
        return '<a class="rg-line" href="' + esc(l.href) + '" data-rg="line"><b dir="ltr">' + esc(l.num) + '</b><span>' + esc(l.name) + '</span><span class="rg-sr">' + esc(l.text) + '</span></a>';
      }).join('') + '</div><p class="rg-foot-note">101: ' + esc(LINES[3].text) + '</p></nav>';
    doc.body.appendChild(dlg);
    var main = dlg.querySelector('.rg-main'), toMenu = dlg.querySelector('[data-rg=menu]');
    var br = null, player = null, visited = false, closed = false;
    var sound = { kind: 'brown', minutes: 30 };

    // hide: מסכים אישיים שלא מוצגים כשהתיק נעול בקוד
    function hidden(v) { return !!o.hide && o.hide.indexOf(v) >= 0; }
    function used(a) { try { if (o.used) o.used(a); } catch (e) {} }
    function btn(act, label, cls, extra) { return '<button type="button" class="rg-btn ' + (cls || '') + '" data-rg="' + act + '"' + (extra || '') + '>' + label + '</button>'; }
    function head(t) { return '<h2 class="rg-h" id="rg-title" tabindex="-1">' + t + '</h2>'; }
    function logBtn() { return o.onLog ? btn('log', 'לרשום מה קרה (רק אם רוצים)', 'rg-quiet') : ''; }
    function stopBreath() { if (br) { var b = br; br = null; if (b.running()) b.stop(); } }
    function playing() { return !!(player && player.playing()); }
    function show(html) {
      stopBreath();
      main.innerHTML = html;
      main.scrollTop = 0;
      var h = main.querySelector('.rg-h');
      if (h) h.focus();
    }

    var views = {
      menu: function () {
        show(head('אני כאן איתך') + '<p class="rg-note">לא צריך להספיק כלום. בוחרים דבר אחד.</p><div class="rg-stack">' +
          btn('go', 'לנשום איתי', 'rg-main-btn', ' data-v="breath"') +
          btn('go', 'לחזור לכאן', '', ' data-v="ground"') +
          (hidden('mine') ? '' : btn('go', 'המילים והאנשים שלי', '', ' data-v="mine"')) +
          (hidden('plan') ? '' : btn('go', 'התוכנית שלי לרגע קשה', '', ' data-v="plan"')) +
          btn('go', 'רעש רגוע לשינה', '', ' data-v="noise"') +
          (playing() ? btn('noise-off', 'להפסיק את הצליל', 'rg-quiet') : '') +
          (visited ? logBtn() : '') + '</div>');
      },
      breath: function () {
        var p = prefs.get();
        show(head('לנשום איתי') + '<div class="rg-breath-host"></div><div class="rg-stack">' + btn('breathe', 'להתחיל', 'rg-main-btn') +
          '<details class="rg-more"><summary>קצב, רטט וקול</summary><div class="rg-stack">' +
          Object.keys(PATTERNS).map(function (k) { return btn('pattern', esc(PATTERNS[k].name), '', ' data-v="' + k + '" aria-pressed="' + (p.pattern === k) + '"'); }).join('') +
          btn('toggle', 'רטט עדין', '', ' data-v="vibrate" aria-pressed="' + p.vibrate + '"') +
          btn('toggle', 'קול שמלווה', '', ' data-v="sound" aria-pressed="' + p.sound + '"') +
          '</div></details><div class="rg-after" hidden>' + logBtn() + '</div></div>');
        makeBreath();
      },
      ground: function () {
        show(head('לחזור לכאן') + '<div class="rg-ground-host"></div><div class="rg-after rg-stack" hidden>' + logBtn() + '</div>');
        ground(main.querySelector('.rg-ground-host'), { onDone: function () { var a = main.querySelector('.rg-after'); if (a) a.hidden = false; } });
      },
      mine: function () {
        var m = mine();
        show(head('המילים והאנשים שלי') +
          (m.words.length ? m.words.map(function (w) { return '<blockquote class="rg-quote">' + esc(w) + '</blockquote>'; }).join('')
            : '<p class="rg-note">עוד לא נכתבו כאן משפטים.</p>') +
          // כפתורים ולא קישורים: מעקב הלחיצות של האתר קורא טקסט של קישורים, ושם של אדם לא יוצא מהטלפון
          '<div class="rg-stack">' + m.people.map(function (x, i) { return btn('person', '<span>📞 ' + esc(x.n) + '</span><span dir="ltr">' + esc(x.p) + '</span>', 'rg-person', ' data-v="' + i + '"'); }).join('') + '</div>' +
          (m.words.length && m.people.length ? '' : '<p class="rg-note">ברגע טוב אפשר להוסיף משפטים ואנשים ב<a class="rg-link" href="/nefesh/rega/">מסך "רגע קשה"</a>.</p>'));
      },
      plan: function () {
        var p = plan.get(), filled = PLAN_Q.filter(function (q) { return p[q[0]].trim(); });
        show(head('התוכנית שלי') +
          (filled.length ? filled.map(function (q) { return '<h3 class="rg-sub">' + esc(q[1]) + '</h3><p class="rg-quote">' + esc(p[q[0]]) + '</p>'; }).join('')
            : '<p class="rg-note">כאן יחכה מה שכתבת לעצמך ביום טוב. ארבע שאלות קצרות, ואפשר לדלג על כל אחת.</p>') +
          '<div class="rg-stack">' + btn('edit', filled.length ? 'לעדכן' : 'לכתוב עכשיו') + '</div>');
      },
      noise: function () {
        function pick(act, v, label, on) { return btn(act, label, '', ' data-v="' + v + '" aria-pressed="' + on + '"'); }
        show(head('רעש רגוע לשינה') + '<div class="rg-row" role="group" aria-label="סוג הצליל">' +
          Object.keys(NOISE_NAMES).map(function (k) { return pick('kind', k, NOISE_NAMES[k], sound.kind === k); }).join('') +
          '</div><div class="rg-row" role="group" aria-label="לכמה זמן">' +
          [15, 30, 60].map(function (n) { return pick('minutes', n, n + ' דקות', sound.minutes === n); }).join('') +
          '</div><div class="rg-stack">' + btn(playing() ? 'noise-off' : 'noise-on', playing() ? 'להפסיק' : 'להשמיע', 'rg-main-btn') +
          '</div><p class="rg-note" role="status">העוצמה עולה לאט, ובסוף הזמן הצליל דועך.</p>');
      }
    };

    function makeBreath() {
      stopBreath();
      var p = prefs.get(), host = main.querySelector('.rg-breath-host');
      br = breath(host, {
        pattern: p.pattern, vibrate: p.vibrate, voice: p.sound, cycles: 4,
        onStop: function (r) {
          var b = main.querySelector('[data-rg=breathe]');
          if (b) b.textContent = r.cycle ? 'עוד סבב' : 'להתחיל';
          var a = main.querySelector('.rg-after');
          if (a && r.cycle) a.hidden = false;
        }
      });
    }
    function editPlan(i) {
      if (i >= PLAN_Q.length) { used('rega_plan_save'); return go('plan'); }
      var q = PLAN_Q[i];
      show(head(esc(q[1])) + '<p class="rg-note">שאלה ' + (i + 1) + ' מתוך ' + PLAN_Q.length + '. נשמר לבד.</p>' +
        '<textarea class="rg-input" rows="5" maxlength="600" aria-labelledby="rg-title">' + esc(plan.get()[q[0]]) + '</textarea>' +
        '<div class="rg-stack">' + btn('step', i === PLAN_Q.length - 1 ? 'לסיים' : 'הבא', 'rg-main-btn', ' data-v="' + (i + 1) + '"') + '</div>');
      var area = main.querySelector('textarea');
      area.addEventListener('input', function () { var patch = {}; patch[q[0]] = area.value; plan.set(patch); });
    }
    function go(name) {
      toMenu.hidden = name === 'menu';
      views[name]();
    }
    function visit(name) { visited = true; used('rega_' + name); go(name); }
    function redrawNoise() { if (main.querySelector('[data-rg=kind]')) go('noise'); else go('menu'); }

    function cleanup() {
      if (closed) return;
      closed = true; current = null;
      stopBreath();
      if (player) player.stop();
      dlg.remove();
      doc.documentElement.classList.remove('rg-lock');
      if (back && back.isConnected && back.focus) back.focus();
    }
    function close() { if (dlg.open && dlg.close) dlg.close(); cleanup(); }

    dlg.addEventListener('close', cleanup);
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.showModal) close(); });
    dlg.addEventListener('click', function (e) {
      var el = e.target.closest('[data-rg]');
      if (!el) return;
      var act = el.getAttribute('data-rg'), v = el.getAttribute('data-v');
      if (act === 'close') close();
      else if (act === 'menu') go('menu');
      else if (act === 'go') visit(v);
      else if (act === 'line') used('rega_call_line');
      else if (act === 'person') {
        var x = mine().people[+v];
        if (x) { used('rega_call_person'); root.location.href = 'tel:' + x.p.replace(/[^\d*#+]/g, ''); }
      } else if (act === 'breathe') {
        if (br.running()) br.stop('עצרנו. אפשר לחזור לזה בכל רגע.');
        else { el.textContent = 'לעצור'; br.start(); }
      } else if (act === 'pattern' || act === 'toggle') {
        var patch = {};
        if (act === 'pattern') patch.pattern = v; else patch[v] = !prefs.get()[v];
        prefs.set(patch);
        var p = prefs.get();
        Array.prototype.forEach.call(main.querySelectorAll('[data-rg=pattern], [data-rg=toggle]'), function (b) {
          var k = b.getAttribute('data-v');
          b.setAttribute('aria-pressed', String(b.getAttribute('data-rg') === 'pattern' ? p.pattern === k : p[k]));
        });
        main.querySelector('[data-rg=breathe]').textContent = 'להתחיל';
        makeBreath();
      } else if (act === 'edit') {
        var now = plan.get(), first = 0;
        for (var i = 0; i < PLAN_Q.length; i++) if (!now[PLAN_Q[i][0]].trim()) { first = i; break; }
        editPlan(first);
      } else if (act === 'step') editPlan(+v);
      else if (act === 'kind' || act === 'minutes') {
        sound[act] = act === 'kind' ? v : +v;
        if (playing()) player.stop();
        go('noise');
        var sel = main.querySelector('[data-rg=' + act + '][data-v="' + v + '"]');
        if (sel) sel.focus();
      } else if (act === 'noise-on') {
        player = noise({ kind: sound.kind, minutes: sound.minutes, onEnd: function () { if (!closed && main.querySelector('[data-rg=noise-off]')) redrawNoise(); } });
        if (player.start()) { used('rega_noise_play'); go('noise'); }
        else main.querySelector('[role=status]').textContent = 'הדפדפן הזה לא מאפשר להשמיע צליל.';
      } else if (act === 'noise-off') {
        if (player) player.stop();
        redrawNoise();
      } else if (act === 'log') {
        used('rega_log');
        close();
        o.onLog();
      }
    });

    doc.documentElement.classList.add('rg-lock');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    current = { el: dlg, close: close };
    used('rega_open');
    if (o.first && views[o.first] && !hidden(o.first)) visit(o.first); else go('menu');
    return current;
  }

  var Rega = { PATTERNS: PATTERNS, LINES: LINES, breath: breath, ground: ground, noise: noise, mine: mine, plan: plan, prefs: prefs, open: open };
  root.Rega = Rega;
  if (typeof module !== 'undefined' && module.exports) module.exports = Rega;
})(typeof window !== 'undefined' ? window : globalThis);
