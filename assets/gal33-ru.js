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
    if (window.kelimCopy) window.kelimCopy(t, btn, msg || 'Скопировано ✓');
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
    var labels = { 1: ['Ваша карта'], 3: ['Прошлое', 'Настоящее', 'Будущее'] };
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
        var h = el('h3', null, c.getAttribute('data-name') + (rev ? ' (перевёрнутая)' : ''));
        t.appendChild(h);
        t.appendChild(el('p', null, c.querySelector(rev ? '[data-rev]' : '[data-up]').textContent));
        grid.appendChild(t);
      });
      out.appendChild(grid);
      out.appendChild(el('p', 'g25-note', 'Только для развлечения и вдохновения. Важные решения принимают, взвесив всё, а не по карте.'));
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
    $('[data-copyall]').addEventListener('click', function (e) { if (msg.value) copy(msg.value, e.currentTarget, 'Скопировано ✓'); });
    $('[data-clear]').addEventListener('click', function () { msg.value = ''; });
    all('[data-try]').forEach(function (b) { b.addEventListener('click', function () { q.value = b.getAttribute('data-try'); used('try'); filter(); }); });
  }

  /* ---------- נומרולוגיה ---------- */
  if (kind === 'numerologia') {
    var red = function (n) { while (n > 9 && n !== 11 && n !== 22 && n !== 33) { n = String(n).split('').reduce(function (a, d) { return a + +d; }, 0); } return n; };
    var redAll = function (n) { while (n > 9) { n = String(n).split('').reduce(function (a, d) { return a + +d; }, 0); } return n; };
    var GV = { 'А': 1, 'Б': 2, 'В': 3, 'Г': 4, 'Д': 5, 'Е': 6, 'Ё': 7, 'Ж': 8, 'З': 9, 'И': 1, 'Й': 2, 'К': 3, 'Л': 4, 'М': 5, 'Н': 6, 'О': 7, 'П': 8, 'Р': 9, 'С': 1, 'Т': 2, 'У': 3, 'Ф': 4, 'Х': 5, 'Ц': 6, 'Ч': 7, 'Ш': 8, 'Щ': 9, 'Ъ': 1, 'Ы': 2, 'Ь': 3, 'Э': 4, 'Ю': 5, 'Я': 6 };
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
      if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100)) { res.appendChild(el('p', 'g25-no', 'Проверьте дату: день от 1 до 31, месяц от 1 до 12, год от 1900 до 2100.')); return; }
      used('calc');
      var life = red(red(d) + red(m) + red(y));
      var bday = red(d);
      res.appendChild(card('Число жизненного пути', life, 'Рассчитано по полной дате рождения: ' + d + '.' + m + '.' + y));
      res.appendChild(card('Число дня рождения', bday, 'Рассчитано по дню месяца, в который вы родились.'));
      var letters = nm.toUpperCase().split('').filter(function (c) { return GV[c]; });
      if (letters.length) {
        var sum = letters.reduce(function (a, c) { return a + GV[c]; }, 0);
        var nn = red(sum);
        res.appendChild(card('Число имени', nn, 'Сумма значений букв в имени ' + nm.trim() + ' равна ' + sum + '; затем сводим к одной цифре.'));
      }
      var now = new Date(), py = redAll(red(d) + red(m) + red(now.getFullYear()));
      res.appendChild(card('Личный год: ' + now.getFullYear(), py, 'Рассчитывается по дню и месяцу рождения вместе с текущим годом.'));
      res.appendChild(el('p', 'g25-note', 'Нумерология – это традиция толкования, а не наука. Толкования предназначены только для размышлений и удовольствия.'));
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
    var fmtG = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var fmtH; try { fmtH = new Intl.DateTimeFormat('ru-RU-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { fmtH = null; }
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
      ishi: ['{n} | {f}', '{f} ✨ {n}', '{n}\n{f}\nПочему бы и нет?', 'Просто {n} ✌️ {f}', '{f} | Целая жизнь | {n}', '{n} 🌿 {f} ☕ и немного тишины'],
      esek: ['{f} 📍 {n}\nЗаказы – в личные сообщения 💬', '{n} | {f}\nКачество, сервис и личный подход ✨', '{f}, сделано с любовью 💛\n{n}\nЗапись: ссылка ниже 👇', '{n} ✔️ {f}\n✔️ Профессионализм ✔️ Надёжность ✔️ Результат', '{f} от души 🤍\n{n}\nНапишите нам – ответим быстро', '{n}: {f}\nДоставка по всей стране 📦'],
      mazchik: ['{n} | {f} и ещё отговорки, чтобы не работать', 'Босс в теме «{f}», во всём остальном – стажёр 😎 {n}', '{n}\n{f} в свободное время, кофе в рабочее ☕', 'Не блогер, просто {f} по четвергам 🤷 {n}', '{n} 🥲 {f} – это не хобби, это симптом', 'В идеальном мире: {f}. А пока: {n}'],
      yofi: ['{n} 💄 {f}\nОбразы, советы и вдохновение 🌸', '{f}, в котором хорошо ✨ {n}', '{n} | {f}\nКрасиво внутри, заметно снаружи 💅', 'Мой стиль 🖤 {f} | {n}', '{n} 🌷 {f} каждый день заново', '{f} ❤️ {n} ❤️ Вдохновляйтесь'],
      ochel: ['{n} 🍽️ {f}\nРецепты, которые всегда получаются', '{f}, как дома 🏡 {n}', '{n} | {f}\nВкусно, просто и без сложностей 🍋', 'Вкусная еда = радость 🧁 {f} {n}', '{n}: {f} каждый день\nНужен рецепт? Напишите 📩', '{f} 🥘 с моей кухни к вам | {n}'],
      kosher: ['{n} 💪 {f}\nТренировка начинается с решения', '{f} 🏃 {n} | один прыжок каждый день', '{n}\n{f} | шаг за шагом 🔥', 'Каждый день чуть сильнее 💪 {f} | {n}', '{n} | {f}\nБез отговорок, но с удовольствием ✔️', '{f} 🏋️ {n}\nПервый шаг – написать сообщение'],
      tiyul: ['{n} 📷 {f}\nПарим по миру, ловим мгновения', '{f} 🌍 {n} | дорога и есть цель', '{n}\nСобираю пейзажи, а не вещи 🏔️ {f}', '{n} ✈️ {f} | обожаю зависать над видом', '{f} одним глазом, карта – другим 🧭 {n}', '{n} | {f} в любом месте и при любом свете'],
      ima: ['{n} 👶 {f}\nМама, а в свободное время ещё кое-что', '{f} 💕 {n}\nМежду стиркой и кофе', '{n} | мама звёздочек ✨ {f}', '{n}\nНе идеальная, зато настоящая 🌼 {f}', '{f} 🧸 {n}\nНаш дом – наши правила', '{n} 💛 {f} и дом, полный любви'],
      yotzer: ['{n} 🎨 {f}\nТворим вместе, мечтаем по-крупному', '{f} 🖌️ {n} | работы на заказ', '{n}\n{f} и творчество от души ✨', 'Руками и сердцем 💛 {f} | {n}', '{n} | {f}\nКаждый проект – маленькая история', '{f}, рождённое из идеи 🌱 {n}']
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
      var n = $('[data-name]').value.trim() || 'Ваше имя', f = $('[data-field]').value.trim() || 'то, что вы любите';
      outb.textContent = '';
      var arr = T[cat].slice();
      for (var i = 0; i < 4 && arr.length; i++) {
        var t = arr.splice(rnd(arr.length), 1)[0].replace(/\{n\}/g, n).replace(/\{f\}/g, f);
        var row = el('div', 'g33-bio');
        row.appendChild(el('p', 'g33-bio-t', t));
        var cb = el('button', 'g25-btn', 'Скопировать');
        cb.type = 'button';
        cb.addEventListener('click', (function (txt, b) { return function () { copy(txt, b, 'Скопировано ✓'); }; })(t, cb));
        row.appendChild(cb);
        var len = el('span', 'g25-note', t.length + ' из 150 знаков' + (t.length > 150 ? ' (слишком длинно)' : ''));
        row.appendChild(len);
        outb.appendChild(row);
      }
    }
    $('[data-go]').addEventListener('click', function () { used('gen'); gen(); });
    gen();
    all('[data-idea]').forEach(function (li) { var tx = li.textContent; li.addEventListener('click', function () { copy(tx, li, 'Скопировано ✓'); }); li.setAttribute('tabindex', '0'); li.addEventListener('keydown', function (e) { if (e.key === 'Enter') li.click(); }); });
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
