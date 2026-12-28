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
    if (window.kelimCopy) window.kelimCopy(t, btn, msg || 'Copiado ✓');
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
    var labels = { 1: ['Sua carta'], 3: ['Passado', 'Presente', 'Futuro'] };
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
        var h = el('h3', null, c.getAttribute('data-name') + (rev ? ' (invertida)' : ''));
        t.appendChild(h);
        t.appendChild(el('p', null, c.querySelector(rev ? '[data-rev]' : '[data-up]').textContent));
        grid.appendChild(t);
      });
      out.appendChild(grid);
      out.appendChild(el('p', 'g25-note', 'Só para entretenimento e inspiração. As decisões importantes são tomadas com critério, não com uma carta.'));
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
    $('[data-copyall]').addEventListener('click', function (e) { if (msg.value) copy(msg.value, e.currentTarget, 'Copiado ✓'); });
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
      if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100)) { res.appendChild(el('p', 'g25-no', 'Revise a data: dia de 1 a 31, mês de 1 a 12, ano de 1900 a 2100.')); return; }
      used('calc');
      var life = red(red(d) + red(m) + red(y));
      var bday = red(d);
      res.appendChild(card('Caminho de vida', life, 'Calculado a partir da data de nascimento completa: ' + d + '.' + m + '.' + y));
      res.appendChild(card('Número do dia de nascimento', bday, 'Calculado a partir do dia do mês em que você nasceu.'));
      var letters = nm.split('').filter(function (c) { return GV[c]; });
      if (letters.length) {
        var sum = letters.reduce(function (a, c) { return a + GV[c]; }, 0);
        var nn = red(sum);
        res.appendChild(card('Número do nome', nn, 'Soma dos valores das letras do nome ' + nm.trim() + ': ' + sum + ' (guematria), reduzida a um só algarismo.'));
      }
      var now = new Date(), py = redAll(red(d) + red(m) + red(now.getFullYear()));
      res.appendChild(card('Ano pessoal ' + now.getFullYear(), py, 'Calculado a partir do dia e do mês de nascimento e do ano em curso.'));
      res.appendChild(el('p', 'g25-note', 'A numerologia é uma tradição de interpretação, não uma ciência. As interpretações servem para refletir e se divertir.'));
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
    var fmtG = new Intl.DateTimeFormat('es-419', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var fmtH; try { fmtH = new Intl.DateTimeFormat('es-419-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { fmtH = null; }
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
      ishi: ['{n} | {f}', '{f} ✨ {n}', '{n}\n{f}\nPor que não?', 'Só {n} ✌️ {f}', '{f} | a vida toda | {n}', '{n} 🌿 {f} ☕ e um pouco de calma'],
      esek: ['{f} 📍 {n}\nPedidos por mensagem privada 💬', '{n} | {f}\nQualidade, serviço e atenção ✨', '{f} feito com amor 💛\n{n}\nAgendamentos: link abaixo 👇', '{n} ✔️ {f}\n✔️ Seriedade ✔️ Confiança ✔️ Resultados', '{f} com o coração 🤍\n{n}\nEscreva para nós, respondemos rápido', '{n}: {f}\nEnvios para todo o país 📦'],
      mazchik: ['{n} | {f} e outras desculpas para não trabalhar', 'Chefe em {f}, estagiário(a) em todo o resto 😎 {n}', '{n}\n{f} nas horas vagas, café no horário de trabalho ☕', 'Sem ser influencer, só {f} numa quinta-feira 🤷 {n}', '{n} 🥲 {f} não é um passatempo, é um sintoma', 'Em um mundo perfeito seria {f} em tempo integral. Enquanto isso: {n}'],
      yofi: ['{n} 💄 {f}\nLooks, dicas e inspiração 🌸', '{f} que faz bem ✨ {n}', '{n} | {f}\nLindo por dentro, radiante por fora 💅', 'Meu próprio estilo 🖤 {f} | {n}', '{n} 🌷 {f}, a cada dia de novo', '{f} ❤️ {n} ❤️ Encha-se de inspiração'],
      ochel: ['{n} 🍽️ {f}\nReceitas que sempre dão certo', '{f} como em casa 🏡 {n}', '{n} | {f}\nGostoso, simples e sem complicações 🍋', 'Comer bem = alegria 🧁 {f} {n}', '{n}: {f} todos os dias\nQuer uma receita? Me escreva 📩', '{f} 🥘 da minha cozinha para a sua | {n}'],
      kosher: ['{n} 💪 {f}\nO treino começa com uma decisão', '{f} 🏃 {n} | um salto a cada dia', '{n}\n{f} | um momento após outro 🔥', 'Cada dia um pouco mais forte 💪 {f} | {n}', '{n} | {f}\nSem desculpas, com prazer ✔️', '{f} 🏋️ {n}\nO primeiro passo é uma mensagem'],
      tiyul: ['{n} 📷 {f}\nPelo mundo, capturando momentos', '{f} 🌍 {n} | o caminho é a meta', '{n}\nColeciono paisagens, não objetos 🏔️ {f}', '{n} ✈️ {f} | viciado em vistas', '{f} com um olho, o mapa no outro 🧭 {n}', '{n} | {f} em todos os lugares e com toda luz'],
      ima: ['{n} 👶 {f}\nMamãe, e nas horas livres muitas outras coisas', '{f} 💕 {n}\nEntre a roupa e o café', '{n} | mãe de pequenas estrelas ✨ {f}', '{n}\nNão perfeita, mas real 🌼 {f}', '{f} 🧸 {n}\nNossa casa, nossas regras', '{n} 💛 {f} e uma casa cheia de amor'],
      yotzer: ['{n} 🎨 {f}\nCriar juntos, sonhar grande', '{f} 🖌️ {n} | criações sob encomenda', '{n}\n{f} e criação com o coração ✨', 'Feito à mão, feito com carinho 💛 {f} | {n}', '{n} | {f}\nCada projeto é uma pequena história', '{f} nascido de uma ideia 🌱 {n}']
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
      var n = $('[data-name]').value.trim() || 'Seu nome', f = $('[data-field]').value.trim() || 'o que você gosta';
      outb.textContent = '';
      var arr = T[cat].slice();
      for (var i = 0; i < 4 && arr.length; i++) {
        var t = arr.splice(rnd(arr.length), 1)[0].replace(/\{n\}/g, n).replace(/\{f\}/g, f);
        var row = el('div', 'g33-bio');
        row.appendChild(el('p', 'g33-bio-t', t));
        var cb = el('button', 'g25-btn', 'Copiar');
        cb.type = 'button';
        cb.addEventListener('click', (function (txt, b) { return function () { copy(txt, b, 'Copiado ✓'); }; })(t, cb));
        row.appendChild(cb);
        var len = el('span', 'g25-note', t.length + ' de 150 caracteres' + (t.length > 150 ? ' (longo demais)' : ''));
        row.appendChild(len);
        outb.appendChild(row);
      }
    }
    $('[data-go]').addEventListener('click', function () { used('gen'); gen(); });
    gen();
    all('[data-idea]').forEach(function (li) { var tx = li.textContent; li.addEventListener('click', function () { copy(tx, li, 'Copiado ✓'); }); li.setAttribute('tabindex', '0'); li.addEventListener('keydown', function (e) { if (e.key === 'Enter') li.click(); }); });
  }
})();
