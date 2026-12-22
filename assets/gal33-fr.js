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
    if (window.kelimCopy) window.kelimCopy(t, btn, msg || 'Copié ✓');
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
    var labels = { 1: ['Votre carte'], 3: ['Passé', 'Présent', 'Avenir'] };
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
        var h = el('h3', null, c.getAttribute('data-name') + (rev ? ' (renversée)' : ''));
        t.appendChild(h);
        t.appendChild(el('p', null, c.querySelector(rev ? '[data-rev]' : '[data-up]').textContent));
        grid.appendChild(t);
      });
      out.appendChild(grid);
      out.appendChild(el('p', 'g25-note', 'Pour le divertissement et l’inspiration uniquement. Les décisions importantes se prennent avec discernement, pas avec une carte.'));
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* ---------- אימוג'י ---------- */
  if (kind === 'emoji') {
    var norm = function (s) { return String(s).toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’׳'"״]/g, '').trim(); };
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
    $('[data-copyall]').addEventListener('click', function (e) { if (msg.value) copy(msg.value, e.currentTarget, 'Copié ✓'); });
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
      if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100)) { res.appendChild(el('p', 'g25-no', 'Vérifiez la date : jour de 1 à 31, mois de 1 à 12, année de 1900 à 2100.')); return; }
      used('calc');
      var life = red(red(d) + red(m) + red(y));
      var bday = red(d);
      res.appendChild(card('Chemin de vie', life, 'Calculé à partir de la date de naissance complète : ' + d + '.' + m + '.' + y));
      res.appendChild(card('Nombre du jour de naissance', bday, 'Calculé à partir du jour du mois de votre naissance.'));
      var letters = nm.split('').filter(function (c) { return GV[c]; });
      if (letters.length) {
        var sum = letters.reduce(function (a, c) { return a + GV[c]; }, 0);
        var nn = red(sum);
        res.appendChild(card('Nombre du nom', nn, 'Somme des valeurs des lettres du nom ' + nm.trim() + ' : ' + sum + ' (guématria), réduite à un seul chiffre.'));
      }
      var now = new Date(), py = redAll(red(d) + red(m) + red(now.getFullYear()));
      res.appendChild(card('Année personnelle ' + now.getFullYear(), py, 'Calculée à partir du jour et du mois de naissance et de l’année en cours.'));
      res.appendChild(el('p', 'g25-note', 'La numérologie est une tradition d’interprétation, pas une science. Les interprétations servent à la réflexion et au plaisir.'));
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
    var fmtG = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var fmtH; try { fmtH = new Intl.DateTimeFormat('fr-FR-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { fmtH = null; }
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
      ishi: ['{n} | {f}', '{f} ✨ {n}', '{n}\n{f}\nPourquoi pas ?', 'Juste {n} ✌️ {f}', '{f} | une vie entière | {n}', '{n} 🌿 {f} ☕ et un peu de calme'],
      esek: ['{f} 📍 {n}\nCommandes en message privé 💬', '{n} | {f}\nQualité, service et attention ✨', '{f} fait avec amour 💛\n{n}\nRendez-vous : lien ci-dessous 👇', '{n} ✔️ {f}\n✔️ Sérieux ✔️ Fiabilité ✔️ Résultats', '{f} avec le cœur 🤍\n{n}\nÉcrivez-nous, réponse rapide', '{n} : {f}\nLivraison dans tout le pays 📦'],
      mazchik: ['{n} | {f} et autres excuses pour ne pas travailler', 'Boss en {f}, stagiaire en tout le reste 😎 {n}', '{n}\n{f} à mes heures perdues, café aux heures de bureau ☕', 'Pas d’influence, juste {f} un jeudi 🤷 {n}', '{n} 🥲 {f}, ce n’est pas un loisir, c’est un symptôme', 'Dans un monde parfait, ce serait {f} à plein temps. En attendant : {n}'],
      yofi: ['{n} 💄 {f}\nLooks, astuces et inspiration 🌸', '{f} qui fait du bien ✨ {n}', '{n} | {f}\nBeau dedans, éclatant dehors 💅', 'Mon style à moi 🖤 {f} | {n}', '{n} 🌷 {f}, chaque jour à nouveau', '{f} ❤️ {n} ❤️ Faites le plein d’inspiration'],
      ochel: ['{n} 🍽️ {f}\nDes recettes toujours réussies', '{f} comme à la maison 🏡 {n}', '{n} | {f}\nBon, simple et sans complication 🍋', 'Bien manger = joie 🧁 {f} {n}', '{n} : {f} chaque jour\nEnvie d’une recette ? Écrivez-moi 📩', '{f} 🥘 de ma cuisine à la vôtre | {n}'],
      kosher: ['{n} 💪 {f}\nL’entraînement commence par une décision', '{f} 🏃 {n} | un bond chaque jour', '{n}\n{f} | un instant après l’autre 🔥', 'Chaque jour un peu plus fort 💪 {f} | {n}', '{n} | {f}\nSans excuses, avec beaucoup de plaisir ✔️', '{f} 🏋️ {n}\nLe premier pas, c’est un message'],
      tiyul: ['{n} 📷 {f}\nÀ travers le monde, à saisir des instants', '{f} 🌍 {n} | le chemin est le but', '{n}\nJe collectionne les paysages, pas les objets 🏔️ {f}', '{n} ✈️ {f} | accro aux panoramas', '{f} d’un œil, la carte de l’autre 🧭 {n}', '{n} | {f} partout et sous toutes les lumières'],
      ima: ['{n} 👶 {f}\nMaman, et à mes heures libres bien d’autres choses', '{f} 💕 {n}\nEntre la lessive et le café', '{n} | maman de petites étoiles ✨ {f}', '{n}\nPas parfaite, mais vraie 🌼 {f}', '{f} 🧸 {n}\nNotre maison, nos règles', '{n} 💛 {f} et une maison pleine d’amour'],
      yotzer: ['{n} 🎨 {f}\nCréer ensemble, rêver en grand', '{f} 🖌️ {n} | créations sur commande', '{n}\n{f} et création avec le cœur ✨', 'Fait main, fait cœur 💛 {f} | {n}', '{n} | {f}\nChaque projet est une petite histoire', '{f} né d’une idée 🌱 {n}']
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
      var n = $('[data-name]').value.trim() || 'Votre nom', f = $('[data-field]').value.trim() || 'ce que vous aimez';
      outb.textContent = '';
      var arr = T[cat].slice();
      for (var i = 0; i < 4 && arr.length; i++) {
        var t = arr.splice(rnd(arr.length), 1)[0].replace(/\{n\}/g, n).replace(/\{f\}/g, f);
        var row = el('div', 'g33-bio');
        row.appendChild(el('p', 'g33-bio-t', t));
        var cb = el('button', 'g25-btn', 'Copier');
        cb.type = 'button';
        cb.addEventListener('click', (function (txt, b) { return function () { copy(txt, b, 'Copié ✓'); }; })(t, cb));
        row.appendChild(cb);
        var len = el('span', 'g25-note', t.length + ' sur 150 caractères' + (t.length > 150 ? ' (trop long)' : ''));
        row.appendChild(len);
        outb.appendChild(row);
      }
    }
    $('[data-go]').addEventListener('click', function () { used('gen'); gen(); });
    gen();
    all('[data-idea]').forEach(function (li) { var tx = li.textContent; li.addEventListener('click', function () { copy(tx, li, 'Copié ✓'); }); li.setAttribute('tabindex', '0'); li.addEventListener('keydown', function (e) { if (e.key === 'Enter') li.click(); }); });
  }
})();
