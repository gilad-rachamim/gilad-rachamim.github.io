// הכנה לגיבוש – שלושה כלים קטנים שמשלימים את התוכנית היומית (miluim-gibush.js):
// 1. בדיקת מוכנות מנטלית (#gx-check): 10 משפטים על חמשת הדברים שמפילים בגיבוש, ציון לכל תחום והמלצה לימים בתוכנית.
// 2. נשימה להרגעה (#gx-breath): נשימת קופסה 4-4-4-4 או נשיפה ארוכה 4-6, עם עיגול, טיימר ורטט.
// 3. מה לקחת לגיבוש (#gx-pack): רשימה לסמן בטלפון, פריטים משלכם, הדפסה ושליחה.
// כל כלי נדלק רק אם יש לו מקום בדף. הכול נשמר רק בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var used = {};
  function track(tool, how, extra) { var k = tool + how; if (used[k]) return; used[k] = 1; if (window.toolUsed) window.toolUsed(tool, Object.assign({ how: how }, extra || {})); }
  var PLAN = '/kelim/miluim/gibush/';
  function wa(text) { return 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text); }

  // ================= 1. בדיקת מוכנות מנטלית =================
  var AREAS = [
    { id: 'lama', n: 'My "why"', days: [2, 32], f: 1, tip: 'Build a personal "why": ask "why?" five times until you hit bedrock, write it in one sentence and hang it by your bed.' },
    { id: 'yeda', n: 'Know what\'s coming', days: [8, 9], f: 2, tip: 'Learn about the gibush: from the IDF\'s Mitgaisim site, a talk with someone who\'s been through it, a serious coach. What doesn\'t surprise you won\'t break you.' },
    { id: 'hergel', n: 'Daily habit', days: [1, 10, 14], f: 3, tip: 'Pick just one habit and tick it every day. Don\'t add a second before the first one sticks.' },
    { id: 'nefila', n: 'Bouncing back', days: [22, 24, 12], f: 4, tip: 'Decide in advance: never two days in a row. And at the gibush – only the next task, not the whole gibush.' },
    { id: 'zrizut', n: 'Sharpness and sleep', days: [4, 15, 18], f: 5, tip: 'Get up without bargaining with the mattress, be first to move, and sleep 7–8 hours. The body pulls the mind.' }
  ];
  var QS = [
    ['lama', 'I can say in one sentence why I want this gibush – for myself, not to impress anyone.'],
    ['lama', 'My "why" is written down and hanging where I see it every day.'],
    ['yeda', 'I know how long my gibush lasts, roughly how much sleep there is and what they assess.'],
    ['yeda', 'I\'ve talked to someone who went through this gibush and asked what was hardest for them.'],
    ['hergel', 'I have one habit I\'ve been doing every day for at least two weeks.'],
    ['hergel', 'Even in a busy week (exams, an event, winter) I don\'t miss more than one day.'],
    ['nefila', 'When I fail at training or miss a day, I come back the next day and don\'t drop the whole plan.'],
    ['nefila', 'I have a sentence ready to tell myself the moment I feel like quitting.'],
    ['zrizut', 'I get up in the morning without snoozing the alarm.'],
    ['zrizut', 'I sleep 7–8 hours most nights.']
  ];
  var ANS = [['No', 0], ['Partly', 1], ['Yes', 2]];
  function check() {
    var box = $('gx-check'); if (!box) return;
    var KEY = 'kelim-gibush-check', a = {};
    try { a = JSON.parse(get(KEY) || '{}') || {}; } catch (e) {}
    box.innerHTML = '<ol class="gx-qs">' + QS.map(function (q, i) {
      return '<li><p id="gx-q' + i + '">' + esc(q[1]) + '</p><div class="gx-opts" role="radiogroup" aria-labelledby="gx-q' + i + '">' +
        ANS.map(function (o) { return '<label><input type="radio" name="gx' + i + '" value="' + o[1] + '"' + (a[i] === o[1] ? ' checked' : '') + '><span>' + o[0] + '</span></label>'; }).join('') + '</div></li>';
    }).join('') + '</ol><p class="gx-left" id="gx-left" aria-live="polite"></p><div class="gx-res" id="gx-res" aria-live="polite" hidden></div>';
    box.addEventListener('change', function (e) {
      if (!e.target.name) return;
      a[+e.target.name.slice(2)] = +e.target.value; set(KEY, JSON.stringify(a));
      show(true);
    });
    function show(fresh) {
      var n = Object.keys(a).length, res = $('gx-res');
      $('gx-left').textContent = n < QS.length ? 'You\'ve answered ' + n + ' of ' + QS.length + '. Your result will appear when you finish.' : '';
      if (n < QS.length) { res.hidden = true; return; }
      var sc = {}, tot = 0;
      AREAS.forEach(function (ar) { sc[ar.id] = 0; });
      QS.forEach(function (q, i) { sc[q[0]] += a[i]; tot += a[i]; });
      var pct = Math.round(100 * tot / (QS.length * 2));
      var sorted = AREAS.slice().sort(function (x, y) { return sc[x.id] - sc[y.id]; });
      var weak = sorted[0], strong = sorted[sorted.length - 1];
      var level = pct >= 80 ? 'High readiness. Now just keep up what you\'ve built until the gibush.' : pct >= 55 ? 'A good base. One or two areas are worth strengthening in the coming weeks.' : 'There\'s work to do – and now is the time. Mental preparation is built day by day, and you can start today.';
      res.hidden = false;
      res.innerHTML = '<div class="gx-score"><b>' + pct + '%</b><span>mental readiness</span></div><p class="gx-level">' + level + '</p>' +
        '<ul class="gx-bars">' + AREAS.map(function (ar) {
          var p = Math.round(100 * sc[ar.id] / 4);
          return '<li' + (ar === weak && sc[weak.id] < 4 ? ' class="weak"' : '') + '><span>' + ar.n + '</span><i aria-hidden="true"><em style="width:' + p + '%"></em></i><b>' + p + '%</b></li>';
        }).join('') + '</ul>' +
        (sc[weak.id] < 4 ? '<div class="gx-focus"><p><b>Work on this first: ' + weak.n + '.</b> ' + weak.tip + '</p><p>In the daily plan it\'s ' + weak.days.map(function (d) { return 'day ' + d; }).join(', ') + ' · <a class="gold" href="' + PLAN + '#gb-f' + weak.f + '">In the guide: how not to fall here</a></p></div>' : '') +
        (sc[strong.id] >= 3 && strong !== weak ? '<p class="gx-strong">Your strength: ' + strong.n + '. Lean on it on the hard day.</p>' : '') +
        '<div class="actions"><a class="btn btn-gold btn-sm" href="' + PLAN + '#gb-form">Build a daily plan up to the gibush</a>' +
        '<a class="btn btn-line btn-sm" target="_blank" rel="noopener" href="' + wa('I took a mental readiness check for the gibush: ' + pct + '%. My strongest: ' + strong.n + '. To work on: ' + weak.n + '. Try it too:\n' + location.origin + PLAN + '#gx-check') + '"><svg class="ic"><use href="#wa"/></svg> Send my result</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-again">Answer again</button></div>' +
        '<p class="note">This check helps you see what to strengthen. It is not a psychological test and doesn\'t predict whether you\'ll pass.</p>';
      $('gx-again').addEventListener('click', function () { a = {}; set(KEY, null); check(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      if (fresh) { track('miluim_gibush', 'check', { pct: pct, weak: weak.id }); res.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    }
    show(false);
  }

  // ================= 2. נשימה להרגעה =================
  var MODES = {
    box: { n: 'Box breathing 4-4-4-4', ph: [['Breathe in through your nose', 4, 1], ['Hold', 4, 1], ['Breathe out slowly through your mouth', 4, 0], ['Hold', 4, 0]] },
    long: { n: 'Long exhale 4-6', ph: [['Breathe in through your nose', 4, 1], ['Breathe out slowly, long', 6, 0]] }
  };
  function breath() {
    var box = $('gx-breath'); if (!box) return;
    var mode = 'box', mins = 2, timer = null, endAt = 0, pi = 0, left = 0;
    box.innerHTML = '<div class="gx-bmode" role="radiogroup" aria-label="Breathing type">' +
      Object.keys(MODES).map(function (k) { return '<label><input type="radio" name="gxm" value="' + k + '"' + (k === mode ? ' checked' : '') + '><span>' + MODES[k].n + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-bmode" role="radiogroup" aria-label="How long">' + [1, 2, 4].map(function (m) { return '<label><input type="radio" name="gxt" value="' + m + '"' + (m === mins ? ' checked' : '') + '><span>' + m + (m === 1 ? ' minute' : ' minutes') + '</span></label>'; }).join('') + '</div>' +
      '<div class="gx-orb-wrap"><div class="gx-orb" id="gx-orb"><b id="gx-ph">Ready?</b><span id="gx-cnt"></span></div></div>' +
      '<p class="gx-btime" id="gx-btime" aria-live="off"></p>' +
      '<button class="btn btn-gold btn-block" type="button" id="gx-bgo">Start breathing</button>' +
      '<p class="gx-sr" id="gx-blive" aria-live="assertive"></p>';
    var orb = $('gx-orb');
    box.addEventListener('change', function (e) {
      if (e.target.name === 'gxm') mode = e.target.value;
      if (e.target.name === 'gxt') mins = +e.target.value;
      if (timer) stop();
    });
    function stop(done) {
      clearInterval(timer); timer = null;
      orb.className = 'gx-orb'; orb.style.transitionDuration = '';
      $('gx-ph').textContent = done ? 'Well done ❤' : 'Ready?'; $('gx-cnt').textContent = '';
      $('gx-btime').textContent = done ? 'Now – just the next task.' : '';
      $('gx-bgo').textContent = done ? 'Another round' : 'Start breathing';
    }
    function phase() {
      var ph = MODES[mode].ph[pi % MODES[mode].ph.length];
      left = ph[1];
      $('gx-ph').textContent = ph[0]; $('gx-cnt').textContent = left;
      $('gx-blive').textContent = ph[0];
      orb.style.transitionDuration = ph[1] + 's';
      orb.className = 'gx-orb on ' + (ph[2] ? 'big' : 'small');
      if (navigator.vibrate) try { navigator.vibrate(ph[2] ? 40 : [20, 60, 20]); } catch (e) {}
    }
    $('gx-bgo').addEventListener('click', function () {
      if (timer) { stop(); return; }
      endAt = Date.now() + mins * 60000; pi = 0; phase();
      $('gx-bgo').textContent = 'Stop';
      track(box.getAttribute('data-tool') || 'miluim_gibush', 'breath', { mode: mode, mins: mins });
      timer = setInterval(function () {
        var rest = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        $('gx-btime').textContent = 'Time left: ' + Math.floor(rest / 60) + ':' + ('0' + rest % 60).slice(-2);
        left--;
        if (left > 0) { $('gx-cnt').textContent = left; return; }
        pi++;
        if (Date.now() >= endAt && pi % MODES[mode].ph.length === 0) { stop(true); return; }
        phase();
      }, 1000);
    });
    // המשפט לרגע הקשה
    var m = $('gx-mishpat');
    if (m) {
      m.value = get('kelim-gibush-mishpat');
      m.addEventListener('input', function () { set('kelim-gibush-mishpat', m.value); });
      var big = $('gx-big');
      $('gx-show').addEventListener('click', function () {
        if (!m.value.trim()) { m.focus(); return; }
        big.querySelector('p').textContent = m.value.trim(); big.hidden = false; big.focus();
        track('miluim_gibush_pachad', 'mishpat');
      });
      big.addEventListener('click', function () { big.hidden = true; });
      big.addEventListener('keydown', function (e) { if (e.key === 'Escape' || e.key === 'Enter') big.hidden = true; });
    }
  }

  // ================= 3. מה לקחת לגיבוש =================
  var PACK = [
    ['Documents', ['ID card', 'Gibush summons (printed or on your phone)', 'Medical clearances, if the summons asked for them', 'List of regular medications, if any']],
    ['Shoes and clothing', ['Running shoes you\'ve already run in (not new!)', 'A spare pair of shoes', 'Lots of pairs of socks', 'Spare sportswear', 'Warm clothes for the night', 'Hat']],
    ['For your body', ['Large water bottle', 'Sunscreen', 'Regular medications, if any', 'Blister plasters', 'A small snack for the way']],
    ['Sleeping and washing', ['Toiletries and a towel', 'Plastic bags for wet and dirty clothes', 'Phone charger']],
    ['For your head', ['My "why" page, folded in the bag', 'My sentence for the hard moment', 'Parents\' phone number written on paper']]
  ];
  function pack() {
    var box = $('gx-pack'); if (!box) return;
    var KEY = 'kelim-gibush-pack', s = { c: {}, mine: [] };
    try { s = JSON.parse(get(KEY) || 'null') || s; } catch (e) {}
    s.c = s.c || {}; s.mine = s.mine || [];
    function save() { set(KEY, JSON.stringify(s)); }
    function all() { return PACK.concat(s.mine.length ? [['Added by me', s.mine]] : []); }
    function draw() {
      var tot = 0, got = 0;
      box.innerHTML = '<div class="gx-pprog"><b id="gx-pn"></b><i aria-hidden="true"><em id="gx-pbar"></em></i></div>' +
        all().map(function (g, gi) {
          return '<fieldset class="gx-pg"><legend>' + esc(g[0]) + '</legend>' + g[1].map(function (it) {
            var k = it, on = !!s.c[k]; tot++; if (on) got++;
            return '<label class="gx-pi' + (on ? ' on' : '') + '"><input type="checkbox" data-k="' + esc(k) + '"' + (on ? ' checked' : '') + '><span>' + esc(it) + '</span>' +
              (g[0] === 'Added by me' ? '<button type="button" class="gx-del" data-del="' + esc(k) + '" aria-label="Delete ' + esc(it) + '">✕</button>' : '') + '</label>';
          }).join('') + '</fieldset>';
        }).join('') +
        '<form class="gx-add" id="gx-add"><label for="gx-new" class="gx-sr">Add an item</label><input id="gx-new" type="text" maxlength="60" placeholder="Add my own item (e.g. glasses)"><button class="btn btn-line btn-sm" type="submit">Add</button></form>' +
        '<div class="actions"><button class="btn btn-gold btn-sm" type="button" id="gx-pprint">🖨 Print the list</button>' +
        '<a class="btn btn-line btn-sm" id="gx-pwa" target="_blank" rel="noopener" href="#"><svg class="ic"><use href="#wa"/></svg> Send the list</a>' +
        '<button class="btn btn-line btn-sm" type="button" id="gx-pclear">Clear ticks</button></div>';
      $('gx-pn').textContent = got === tot ? '✓ Everything\'s packed. Good luck ❤' : 'Packed ' + got + ' of ' + tot;
      $('gx-pbar').style.width = Math.round(100 * got / tot) + '%';
      var txt = 'Selection course packing list – my list:\n' + all().map(function (g) { return '\n' + g[0] + ':\n' + g[1].map(function (it) { return (s.c[it] ? '✅ ' : '⬜ ') + it; }).join('\n'); }).join('\n') + '\n\nThe summons letter decides. List from: ' + location.origin + '/kelim/miluim/gibush/ma-lakachat/';
      $('gx-pwa').href = wa(txt);
      $('gx-add').addEventListener('submit', function (e) {
        e.preventDefault(); var v = $('gx-new').value.trim(); if (!v) return;
        if (s.mine.indexOf(v) < 0) s.mine.push(v); save(); draw(); $('gx-new').focus(); track('miluim_gibush_pack', 'add_item');
      });
      $('gx-pprint').addEventListener('click', function () { track('miluim_gibush_pack', 'print'); window.print(); });
      $('gx-pclear').addEventListener('click', function () { s.c = {}; save(); draw(); });
      $('gx-pwa').addEventListener('click', function () { track('miluim_gibush_pack', 'share'); });
    }
    box.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-k'); if (k == null) return;
      if (e.target.checked) s.c[k] = 1; else delete s.c[k];
      save(); track('miluim_gibush_pack', 'check');
      var y = window.scrollY; draw(); window.scrollTo(0, y);
      var el = box.querySelector('input[data-k="' + k.replace(/"/g, '\\"') + '"]'); if (el) el.focus();
    });
    box.addEventListener('click', function (e) {
      var d = e.target.getAttribute('data-del'); if (d == null) return;
      e.preventDefault(); s.mine = s.mine.filter(function (x) { return x !== d; }); delete s.c[d]; save(); draw();
    });
    draw();
  }

  check(); breath(); pack();
})();
