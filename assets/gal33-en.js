// גל 33: טארוט, אימוג'י להעתקה, נומרולוגיה, שעון דיגיטלי, ביו לאינסטגרם. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g33]');
  if (!box) return;
  var kind = box.getAttribute('data-g33');
  var $ = function (s) { return box.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function copy(t, btn, msg) {
    used('copy');
    if (window.kelimCopy) window.kelimCopy(t, btn, msg || 'Copied ✓');
    else if (navigator.clipboard) navigator.clipboard.writeText(t);
  }
  function rnd(n) {
    if (window.crypto && crypto.getRandomValues) { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
    return Math.floor(Math.random() * n);
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  /* ---------- טארוט ---------- */
  if (kind === 'tarot') {
    var cards = all('[data-card]');
    var mode = 1, out = $('[data-res]');
    all('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        mode = +b.getAttribute('data-mode');
        all('[data-mode]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        used('mode');
      });
    });
    var labels = { 1: ['Your card'], 3: ['Past', 'Present', 'Future'] };
    $('[data-go]').addEventListener('click', function () {
      used('draw');
      var pool = cards.map(function (_, i) { return i; }), pick = [];
      for (var i = 0; i < mode; i++) pick.push(pool.splice(rnd(pool.length), 1)[0]);
      out.textContent = '';
      var grid = el('div', 'g33-grid g33-n' + mode);
      pick.forEach(function (idx, k) {
        var c = cards[idx], rev = rnd(10) < 3;
        var t = el('div', 'g33-tc');
        t.appendChild(el('div', 'g33-lab', labels[mode][k]));
        var face = el('div', 'g33-face' + (rev ? ' g33-rev' : ''));
        face.appendChild(el('span', 'g33-num', c.getAttribute('data-n')));
        face.appendChild(el('span', 'g33-glyph', c.getAttribute('data-glyph')));
        face.appendChild(el('span', 'g33-nm', c.getAttribute('data-name')));
        t.appendChild(face);
        var h = el('h3', null, c.getAttribute('data-name') + (rev ? ' (reversed)' : ''));
        t.appendChild(h);
        t.appendChild(el('p', null, c.querySelector(rev ? '[data-rev]' : '[data-up]').textContent));
        grid.appendChild(t);
      });
      out.appendChild(grid);
      out.appendChild(el('p', 'g25-note', 'For fun and inspiration only. Make important decisions with your own judgment, not by a card.'));
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* ---------- אימוג'י ---------- */
  if (kind === 'emoji') {
    var norm = function (s) { return String(s).toLowerCase().replace(/[׳'"״]/g, '').trim(); };
    var btns = all('[data-e]'), q = $('[data-q]'), msg = $('[data-msg]'), empty = $('[data-empty]');
    var secs = all('[data-cat]');
    var filter = function () {
      var v = norm(q.value), any = false;
      btns.forEach(function (b) {
        var ok = !v || norm(b.getAttribute('data-k')).indexOf(v) > -1;
        b.hidden = !ok; if (ok) any = true;
      });
      secs.forEach(function (s) { s.hidden = !s.querySelector('[data-e]:not([hidden])'); });
      empty.hidden = any;
    };
    q.addEventListener('input', function () { used('search'); filter(); });
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        used('pick');
        var em = b.getAttribute('data-e');
        msg.value += em;
        copy(em, b, '✓');
      });
    });
    $('[data-copyall]').addEventListener('click', function (e) { if (msg.value) copy(msg.value, e.currentTarget, 'Copied ✓'); });
    $('[data-clear]').addEventListener('click', function () { msg.value = ''; });
    all('[data-try]').forEach(function (b) { b.addEventListener('click', function () { q.value = b.getAttribute('data-try'); used('try'); filter(); }); });
  }

  /* ---------- נומרולוגיה ---------- */
  if (kind === 'numerologia') {
    var red = function (n) { while (n > 9 && n !== 11 && n !== 22 && n !== 33) { n = String(n).split('').reduce(function (a, d) { return a + +d; }, 0); } return n; };
    var redAll = function (n) { while (n > 9) { n = String(n).split('').reduce(function (a, d) { return a + +d; }, 0); } return n; };
    var GV = { 'א': 1, 'ב': 2, 'ג': 3, 'ד': 4, 'ה': 5, 'ו': 6, 'ז': 7, 'ח': 8, 'ט': 9, 'י': 10, 'כ': 20, 'ך': 20, 'ל': 30, 'מ': 40, 'ם': 40, 'נ': 50, 'ן': 50, 'ס': 60, 'ע': 70, 'פ': 80, 'ף': 80, 'צ': 90, 'ץ': 90, 'ק': 100, 'ר': 200, 'ש': 300, 'ת': 400 };
    var meaning = function (n) { var m = document.querySelector('[data-num="' + n + '"]'); return m ? m.textContent : ''; };
    var res = $('[data-res]');
    var card = function (title, n, sub) {
      var c = el('div', 'g25-card');
      c.appendChild(el('h3', null, title + ': ' + n));
      c.appendChild(el('p', 'g25-note', sub));
      c.appendChild(el('p', null, meaning(n)));
      return c;
    };
    var calc = function () {
      var d = +$('[data-d]').value, m = +$('[data-m]').value, y = +$('[data-y]').value, nm = $('[data-name]').value;
      res.textContent = '';
      if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100)) { res.appendChild(el('p', 'g25-no', 'Check the date: day 1 to 31, month 1 to 12, year 1900 to 2100.')); return; }
      used('calc');
      var life = red(red(d) + red(m) + red(y));
      var bday = red(d);
      res.appendChild(card('Life path number', life, 'Calculated from your full date of birth: ' + d + '.' + m + '.' + y));
      res.appendChild(card('Birthday number', bday, 'Calculated from the day of the month you were born.'));
      var letters = nm.split('').filter(function (c) { return GV[c]; });
      if (letters.length) {
        var sum = letters.reduce(function (a, c) { return a + GV[c]; }, 0);
        var nn = red(sum);
        res.appendChild(card('Name number', nn, 'The sum of the letter values in the name ' + nm.trim() + ' is ' + sum + ' (gematria), reduced to a single digit.'));
      }
      var now = new Date(), py = redAll(red(d) + red(m) + red(now.getFullYear()));
      res.appendChild(card('Personal year ' + now.getFullYear(), py, 'Calculated from your birth day and month together with the current year.'));
      res.appendChild(el('p', 'g25-note', 'Numerology is a tradition of interpretation, not a science. The readings are for reflection and enjoyment only.'));
    };
    $('[data-go]').addEventListener('click', calc);
    box.addEventListener('keydown', function (e) { if (e.key === 'Enter') calc(); });
    calc();
  }

  /* ---------- שעון דיגיטלי ---------- */
  if (kind === 'shaon') {
    var st = { h24: true, sec: true, date: true, analog: false, theme: 'dark' };
    var face = $('[data-face]'), dig = $('[data-dig]'), ana = $('[data-ana]'), dt = $('[data-date]'), hd = $('[data-hdate]');
    var p2 = function (n) { return n < 10 ? '0' + n : '' + n; };
    var fmtG = new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var fmtH; try { fmtH = new Intl.DateTimeFormat('en-US-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { fmtH = null; }
    var hands = { h: $('[data-hh]'), m: $('[data-hm]'), s: $('[data-hs]') };
    var tick = function () {
      var n = new Date(), h = n.getHours(), m = n.getMinutes(), s = n.getSeconds();
      var hh = st.h24 ? p2(h) : String(h % 12 || 12);
      dig.textContent = hh + ':' + p2(m) + (st.sec ? ':' + p2(s) : '') + (st.h24 ? '' : (h < 12 ? ' AM' : ' PM'));
      dt.textContent = st.date ? fmtG.format(n) : '';
      hd.textContent = st.date && fmtH ? fmtH.format(n) : '';
      var set = function (e, deg) { e.setAttribute('transform', 'rotate(' + deg + ' 100 100)'); };
      set(hands.h, (h % 12) * 30 + m * 0.5); set(hands.m, m * 6 + s * 0.1); set(hands.s, s * 6);
      hands.s.style.display = st.sec ? '' : 'none';
    };
    var apply = function () {
      face.setAttribute('data-theme', st.theme);
      dig.hidden = st.analog; ana.hidden = !st.analog;
      ['h24', 'sec', 'date', 'analog'].forEach(function (k) { var b = $('[data-t="' + k + '"]'); if (b) b.setAttribute('aria-pressed', String(st[k])); });
      all('[data-theme-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-btn') === st.theme)); });
      tick();
    };
    all('[data-t]').forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-t'); st[k] = !st[k]; used(k); apply(); }); });
    all('[data-theme-btn]').forEach(function (b) { b.addEventListener('click', function () { st.theme = b.getAttribute('data-theme-btn'); used('theme'); apply(); }); });
    var fs = $('[data-fs]');
    fs.addEventListener('click', function () {
      used('fullscreen');
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      var r = face.requestFullscreen || face.webkitRequestFullscreen;
      if (r) r.call(face);
    });
    apply(); setInterval(tick, 1000);
  }

  /* ---------- ביו לאינסטגרם ---------- */
  if (kind === 'bio') {
    var T = {
      ishi: ['{n} | {f}', '{f} ✨ {n}', '{n}\n{f}\nWhy not?', 'Just {n} ✌️ {f}', '{f} | Living fully | {n}', '{n} 🌿 {f} ☕ and some quiet'],
      esek: ['{f} 📍 {n}\nOrders by DM 💬', '{n} | {f}\nQuality, service and a personal touch ✨', '{f} made with love 💛\n{n}\nBook now: link below 👇', '{n} ✔️ {f}\n✔️ Professional ✔️ Reliable ✔️ Results', '{f} from the heart 🤍\n{n}\nSend a message, we reply fast', '{n}: {f}\nNationwide delivery 📦'],
      mazchik: ['{n} | {f} and other excuses not to work', 'Boss of {f}, intern at everything else 😎 {n}', '{n}\n{f} in my free time, coffee during work hours ☕', 'Not an influencer, just {f} on a Thursday 🤷 {n}', '{n} 🥲 {f} isn\'t a hobby, it\'s a symptom', 'In a perfect world I\'d be {f}. Meanwhile: {n}'],
      yofi: ['{n} 💄 {f}\nLooks, tips and inspiration 🌸', '{f} you feel good in ✨ {n}', '{n} | {f}\nPretty inside, bold outside 💅', 'My own style 🖤 {f} | {n}', '{n} 🌷 {f}, fresh every day', '{f} ❤️ {n} ❤️ Get inspired'],
      ochel: ['{n} 🍽️ {f}\nRecipes that always work', '{f} that feels like home 🏡 {n}', '{n} | {f}\nTasty, simple, no fuss 🍋', 'Good food = joy 🧁 {f} {n}', '{n}: {f} every day\nWant a recipe? Send a message 📩', '{f} 🥘 from my kitchen to you | {n}'],
      kosher: ['{n} 💪 {f}\nTraining that starts with a decision', '{f} 🏃 {n} | One jump every day', '{n}\n{f} | One moment after another 🔥', 'A bit stronger every day 💪 {f} | {n}', '{n} | {f}\nNo excuses, lots of fun ✔️', '{f} 🏋️ {n}\nThe first step is a message'],
      tiyul: ['{n} 📷 {f}\nFloating around the world, catching moments', '{f} 🌍 {n} | The road is the goal', '{n}\nCollecting views, not things 🏔️ {f}', '{n} ✈️ {f} | Crazy about a great view', '{f} in one eye, a map in the other 🧭 {n}', '{n} | {f} anywhere, in any light'],
      ima: ['{n} 👶 {f}\nMom, and a few more things in my spare time', '{f} 💕 {n}\nBetween laundry and coffee', '{n} | Mom of little stars ✨ {f}', '{n}\nNot perfect, but real 🌼 {f}', '{f} 🧸 {n}\nOur home, our rules', '{n} 💛 {f} and a home full of love'],
      yotzer: ['{n} 🎨 {f}\nCreating together, dreaming big', '{f} 🖌️ {n} | Custom work', '{n}\n{f} and art from the heart ✨', 'By hand and by heart 💛 {f} | {n}', '{n} | {f}\nEvery project is a little story', '{f} born from an idea 🌱 {n}']
    };
    var cat = 'ishi';
    all('[data-cat-btn]').forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.getAttribute('data-cat-btn'); used('cat');
        all('[data-cat-btn]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        gen();
      });
    });
    var outb = $('[data-res]');
    function gen() {
      var n = $('[data-name]').value.trim() || 'Your name', f = $('[data-field]').value.trim() || 'What you love';
      outb.textContent = '';
      var arr = T[cat].slice();
      for (var i = 0; i < 4 && arr.length; i++) {
        var t = arr.splice(rnd(arr.length), 1)[0].replace(/\{n\}/g, n).replace(/\{f\}/g, f);
        var row = el('div', 'g33-bio');
        row.appendChild(el('p', 'g33-bio-t', t));
        var cb = el('button', 'g25-btn', 'Copy');
        cb.type = 'button';
        cb.addEventListener('click', (function (txt, b) { return function () { copy(txt, b, 'Copied ✓'); }; })(t, cb));
        row.appendChild(cb);
        var len = el('span', 'g25-note', t.length + ' of 150 characters' + (t.length > 150 ? ' (too long)' : ''));
        row.appendChild(len);
        outb.appendChild(row);
      }
    }
    $('[data-go]').addEventListener('click', function () { used('gen'); gen(); });
    gen();
    all('[data-idea]').forEach(function (li) { var tx = li.textContent; li.addEventListener('click', function () { copy(tx, li, 'Copied ✓'); }); li.setAttribute('tabindex', '0'); li.addEventListener('keydown', function (e) { if (e.key === 'Enter') li.click(); }); });
  }
})();
