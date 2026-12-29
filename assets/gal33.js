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
    if (window.kelimCopy) window.kelimCopy(t, btn, msg || 'הועתק ✓');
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
    var labels = { 1: ['הקלף שלך'], 3: ['עבר', 'הווה', 'עתיד'] };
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
        var h = el('h3', null, c.getAttribute('data-name') + (rev ? ' (הפוך)' : ''));
        t.appendChild(h);
        t.appendChild(el('p', null, c.querySelector(rev ? '[data-rev]' : '[data-up]').textContent));
        grid.appendChild(t);
      });
      out.appendChild(grid);
      out.appendChild(el('p', 'g25-note', 'לשעשוע ולהשראה בלבד. החלטות חשובות מקבלים לפי שיקול דעת ולא לפי קלף.'));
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
    $('[data-copyall]').addEventListener('click', function (e) { if (msg.value) copy(msg.value, e.currentTarget, 'הועתק ✓'); });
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
      if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100)) { res.appendChild(el('p', 'g25-no', 'בדקו את התאריך: יום 1 עד 31, חודש 1 עד 12, שנה 1900 עד 2100.')); return; }
      used('calc');
      var life = red(red(d) + red(m) + red(y));
      var bday = red(d);
      res.appendChild(card('מספר החיים', life, 'מחושב מתאריך הלידה המלא: ' + d + '.' + m + '.' + y));
      res.appendChild(card('מספר יום ההולדת', bday, 'מחושב מיום החודש שנולדתם בו.'));
      var letters = nm.split('').filter(function (c) { return GV[c]; });
      if (letters.length) {
        var sum = letters.reduce(function (a, c) { return a + GV[c]; }, 0);
        var nn = red(sum);
        res.appendChild(card('מספר השם', nn, 'סכום ערכי האותיות בשם ' + nm.trim() + ' הוא ' + sum + ' (גימטריה), ומצמצמים לספרה אחת.'));
      }
      var now = new Date(), py = redAll(red(d) + red(m) + red(now.getFullYear()));
      res.appendChild(card('השנה האישית ב-' + now.getFullYear(), py, 'מחושבת מיום ומחודש הלידה יחד עם השנה הנוכחית.'));
      res.appendChild(el('p', 'g25-note', 'נומרולוגיה היא מסורת של פרשנות ולא מדע. הפירושים להתבוננות ולהנאה בלבד.'));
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
    var fmtG = new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var fmtH; try { fmtH = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { fmtH = null; }
    var hands = { h: $('[data-hh]'), m: $('[data-hm]'), s: $('[data-hs]') };
    var tick = function () {
      var n = new Date(), h = n.getHours(), m = n.getMinutes(), s = n.getSeconds();
      var hh = st.h24 ? p2(h) : String(h % 12 || 12);
      dig.textContent = hh + ':' + p2(m) + (st.sec ? ':' + p2(s) : '') + (st.h24 ? '' : (h < 12 ? ' AM' : ' PM'));
      dt.textContent = st.date ? fmtG.format(n) : '';
      hd.textContent = st.date && fmtH ? hkH(fmtH, n) : '';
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
      ishi: ['{n} | {f}', '{f} ✨ {n}', '{n}\n{f}\nלמה לא?', 'פשוט {n} ✌️ {f}', '{f} | חיים שלמים | {n}', '{n} 🌿 {f} ☕ וקצת שקט'],
      esek: ['{f} 📍 {n}\nהזמנות בהודעה פרטית 💬', '{n} | {f}\nאיכות, שירות ויחס אישי ✨', '{f} שעושים באהבה 💛\n{n}\nלקביעת תור: הקישור למטה 👇', '{n} ✔️ {f}\n✔️ מקצועיות ✔️ אמינות ✔️ תוצאות', '{f} מהלב 🤍\n{n}\nשולחים הודעה ונחזור מהר', '{n}: {f}\nמשלוחים לכל הארץ 📦'],
      mazchik: ['{n} | {f} ועוד תירוצים לא לעבוד', 'בוס של {f}, מתלמד בכל השאר 😎 {n}', '{n}\n{f} בשעות הפנאי, קפה בשעות העבודה ☕', 'לא משפיען, פשוט {f} ביום חמישי 🤷 {n}', '{n} 🥲 {f} זה לא תחביב, זה סימפטום', 'בעולם מושלם הייתי {f}. בינתיים: {n}'],
      yofi: ['{n} 💄 {f}\nלוקים, טיפים והשראה 🌸', '{f} שמרגישים טוב בו ✨ {n}', '{n} | {f}\nיפה מבפנים, בולט בחוץ 💅', 'סטייל משלי 🖤 {f} | {n}', '{n} 🌷 {f} בכל יום מחדש', '{f} ❤️ {n} ❤️ קבלו השראה'],
      ochel: ['{n} 🍽️ {f}\nמתכונים שמצליחים תמיד', '{f} שמרגיש כמו בבית 🏡 {n}', '{n} | {f}\nטעים, פשוט ובלי סיבוכים 🍋', 'אוכל טוב = שמחה 🧁 {f} {n}', '{n}: {f} בכל יום\nרוצים מתכון? שולחים הודעה 📩', '{f} 🥘 מהמטבח שלי אליכם | {n}'],
      kosher: ['{n} 💪 {f}\nאימון שמתחיל מההחלטה', '{f} 🏃 {n} | קפיצה אחת בכל יום', '{n}\n{f} | רגע אחד אחרי השני 🔥', 'כל יום קצת יותר חזק 💪 {f} | {n}', '{n} | {f}\nבלי תירוצים, עם הרבה כיף ✔️', '{f} 🏋️ {n}\nהצעד הראשון הוא ההודעה'],
      tiyul: ['{n} 📷 {f}\nמרחפים בעולם, תופסים רגעים', '{f} 🌍 {n} | הדרך היא היעד', '{n}\nאוספים נופים, לא דברים 🏔️ {f}', '{n} ✈️ {f} | הכי אוהב להתאבד על נוף', '{f} בעין אחת, מפה בשנייה 🧭 {n}', '{n} | {f} בכל מקום ובכל אור'],
      ima: ['{n} 👶 {f}\nאמא, בשעות הפנאי עוד כמה דברים', '{f} 💕 {n}\nבין כביסה לקפה', '{n} | אמא של כוכבים ✨ {f}', '{n}\nלא מושלמת, כן אמיתית 🌼 {f}', '{f} 🧸 {n}\nהבית שלנו, הכללים שלנו', '{n} 💛 {f} ובית מלא אהבה'],
      yotzer: ['{n} 🎨 {f}\nיוצרים יחד, חולמים בגדול', '{f} 🖌️ {n} | עבודות בהזמנה אישית', '{n}\n{f} ויצירה מהלב ✨', 'ביד ובלב 💛 {f} | {n}', '{n} | {f}\nכל פרויקט הוא סיפור קטן', '{f} שנולד מרעיון 🌱 {n}']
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
      var n = $('[data-name]').value.trim() || 'השם שלך', f = $('[data-field]').value.trim() || 'מה שאוהבים';
      outb.textContent = '';
      var arr = T[cat].slice();
      for (var i = 0; i < 4 && arr.length; i++) {
        var t = arr.splice(rnd(arr.length), 1)[0].replace(/\{n\}/g, n).replace(/\{f\}/g, f);
        var row = el('div', 'g33-bio');
        row.appendChild(el('p', 'g33-bio-t', t));
        var cb = el('button', 'g25-btn', 'העתקה');
        cb.type = 'button';
        cb.addEventListener('click', (function (txt, b) { return function () { copy(txt, b, 'הועתק ✓'); }; })(t, cb));
        row.appendChild(cb);
        var len = el('span', 'g25-note', t.length + ' מתוך 150 תווים' + (t.length > 150 ? ' (ארוך מדי)' : ''));
        row.appendChild(len);
        outb.appendChild(row);
      }
    }
    $('[data-go]').addEventListener('click', function () { used('gen'); gen(); });
    gen();
    all('[data-idea]').forEach(function (li) { var tx = li.textContent; li.addEventListener('click', function () { copy(tx, li, 'הועתק ✓'); }); li.setAttribute('tabindex', '0'); li.addEventListener('keydown', function (e) { if (e.key === 'Enter') li.click(); }); });
  }
})();

/* תאריך עברי באותיות: היום והשנה (בלי האלפים) */
function hkH(f, d) {
  var g = function (n) { var o = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], t = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], h = ['', 'ק', 'ר', 'ש', 'ת'], s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    s += h[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += 'טו'; else if (n === 16) s += 'טז'; else s += t[Math.floor(n / 10)] + o[n % 10];
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1); };
  return f.formatToParts(d).map(function (p) { return p.type === 'day' ? g(+p.value) : p.type === 'year' ? g(+p.value % 1000) : p.value; }).join('');
}
