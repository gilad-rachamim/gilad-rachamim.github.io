// גל 28: בודק פלינדרום, כתב סתרים, סולם ונחשים. הכול במכשיר, בלי שרת.
(function () {
  'use strict';
  var box = document.querySelector('[data-g28]');
  if (!box) return;
  var kind = box.getAttribute('data-g28');
  var $ = function (s) { return box.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(box.querySelectorAll(s)); };
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool'), { action: a }); }
  function copy(t, btn) {
    used('copy');
    if (window.kelimCopy) window.kelimCopy(t, btn, 'Copiado ✓');
    else if (navigator.clipboard) navigator.clipboard.writeText(t);
  }
  function wa(t) { used('wa'); window.open('https://wa.me/?text=' + encodeURIComponent(t + '\n\n' + location.href.split('#')[0]), '_blank', 'noopener'); }
  function on(sel, ev, fn) { all(sel).forEach(function (el) { el.addEventListener(ev, function (e) { fn(el, e); }); }); }
  function press(group, el) { all('[' + group + ']').forEach(function (x) { x.setAttribute('aria-pressed', String(x === el)); }); }

  var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var AB = 'אבגדהוזחטיכלמנסעפצקרשת';

  if (kind === 'palindrom') {
    var clean = function (s) {
      return String(s).toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[֑-ׇ̀-ͯ]/g, '').replace(/\u0001/g, 'ñ')
        .replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }).replace(/[^a-zñ0-9א-ת]/g, '');
    };
    var inp = $('[data-q]'), out = $('[data-res]');
    var check = function () {
      var c = clean(inp.value);
      out.textContent = '';
      var p = document.createElement('p');
      if (c.length < 2) p.textContent = 'Escriba al menos dos letras.';
      else {
        var r = c.split('').reverse().join('');
        var head = document.createElement('b');
        head.textContent = r === c ? '✅ ¡Es un palíndromo! ' : '❌ No es un palíndromo. ';
        p.appendChild(head);
        p.appendChild(document.createTextNode('De derecha a izquierda: ' + c + ' · Al revés: ' + r));
        if (r !== c) {
          var i = 0; while (c[i] === r[i]) i++;
          p.appendChild(document.createTextNode(' · Primera diferencia en la letra n.º ' + (i + 1) + '.'));
        }
      }
      out.appendChild(p);
    };
    inp.addEventListener('input', function () { used('type'); check(); });
    on('[data-try]', 'click', function (el) { inp.value = el.getAttribute('data-try'); used('try'); check(); });
  }

  if (kind === 'starim') {
    var st = { m: 'atbash', dir: 'enc', k: 3 };
    var ta = $('[data-q]'), res = $('[data-res]'), shift = $('[data-shift]'), dirs = $('[data-dirs]');
    var shiftLetter = function (c, k) {
      var i = AB.indexOf(FIN[c] || c);
      return i < 0 ? c : AB[(i + k + 22) % 22];
    };
    var atbash = function (c) { var i = AB.indexOf(FIN[c] || c); return i < 0 ? c : AB[21 - i]; };
    var finals = function (s) { return s.replace(/[כמנפצ](?![א-ת])/g, function (c) { return { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' }[c]; }); };
    var toNums = function (s) {
      return s.trim().split(/\s+/).map(function (w) {
        return w.split('').map(function (c) { var i = AB.indexOf(FIN[c] || c); return i < 0 ? '' : i + 1; }).filter(Boolean).join('-');
      }).filter(Boolean).join('   ');
    };
    var fromNums = function (s) {
      return s.trim().split(/\s{2,}|\n|\//).map(function (w) {
        return (w.match(/\d+/g) || []).map(function (n) { return AB[n - 1] || ''; }).join('');
      }).join(' ');
    };
    var run = function () {
      var s = ta.value.replace(/[֑-ׇ]/g, '');
      var o;
      if (st.m === 'atbash') o = finals(s.replace(/[א-ת]/g, atbash));
      else if (st.m === 'caesar') o = finals(s.replace(/[א-ת]/g, function (c) { return shiftLetter(c, st.dir === 'enc' ? st.k : -st.k); }));
      else if (st.m === 'nums') o = st.dir === 'enc' ? toNums(s) : finals(fromNums(s));
      else o = s.split('\n').map(function (l) { return l.split('').reverse().join(''); }).join('\n');
      res.textContent = s.trim() ? o : '';
      shift.hidden = st.m !== 'caesar';
      dirs.hidden = !(st.m === 'caesar' || st.m === 'nums');
    };
    ta.addEventListener('input', function () { used('type'); run(); });
    on('[data-m]', 'click', function (el) { st.m = el.getAttribute('data-m'); press('data-m', el); used('method'); run(); });
    on('[data-dir]', 'click', function (el) { st.dir = el.getAttribute('data-dir'); press('data-dir', el); run(); });
    shift.querySelector('input').addEventListener('input', function (e) { st.k = +e.target.value; shift.querySelector('output').textContent = st.k; run(); });
    on('[data-try]', 'click', function (el) { ta.value = el.getAttribute('data-try'); used('try'); run(); });
    on('[data-copy]', 'click', function (el) { if (res.textContent) copy(res.textContent, el); });
    on('[data-wa]', 'click', function () { if (res.textContent) wa('Descifre este mensaje en clave:\n' + res.textContent); });
    run();
  }

  if (kind === 'sulam') {
    var JUMP = { 3: 22, 8: 30, 20: 41, 28: 76, 50: 67, 71: 92, 17: 7, 46: 25, 62: 19, 87: 36, 95: 73, 98: 79 };
    var board = $('[data-board]'), msg = $('[data-msg]'), die = $('[data-die]'), roll = $('[data-roll]');
    var mode = 'cpu', players, turn, over, busy;
    var pos = function (n) { // מרכז המשבצת ביחידות 0–100
      var r = Math.floor((n - 1) / 10), c = (n - 1) % 10;
      return { x: (r % 2 ? c : 9 - c) * 10 + 5, y: 95 - r * 10 };
    };
    var draw = function () {
      var h = '';
      for (var n = 1; n <= 100; n++) {
        var p = pos(n);
        h += '<rect x="' + (p.x - 5) + '" y="' + (p.y - 5) + '" width="10" height="10" fill="' + ((n + Math.floor((n - 1) / 10)) % 2 ? '#fff4d6' : '#cfe3ff') + '"/>' +
          '<text x="' + p.x + '" y="' + (p.y - 1.4) + '" font-size="2.8" text-anchor="middle" fill="#14213d">' + n + '</text>';
      }
      Object.keys(JUMP).forEach(function (from) {
        var a = pos(+from), b = pos(JUMP[from]), up = JUMP[from] > +from;
        if (up) {
          var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy), ox = -dy / len * 1.7, oy = dx / len * 1.7;
          h += '<g stroke="#8a4b12" stroke-width="0.9" stroke-linecap="round"><path d="M' + (a.x + ox) + ' ' + (a.y + oy) + 'L' + (b.x + ox) + ' ' + (b.y + oy) + 'M' + (a.x - ox) + ' ' + (a.y - oy) + 'L' + (b.x - ox) + ' ' + (b.y - oy) + '"/>';
          for (var t = 0.08; t < 1; t += 3.2 / len) h += '<path d="M' + (a.x + dx * t + ox) + ' ' + (a.y + dy * t + oy) + 'L' + (a.x + dx * t - ox) + ' ' + (a.y + dy * t - oy) + '"/>';
          h += '</g>';
        } else {
          h += '<path d="M' + a.x + ' ' + a.y + ' C ' + (a.x + 12) + ' ' + (a.y + (b.y - a.y) * 0.3) + ', ' + (b.x - 12) + ' ' + (a.y + (b.y - a.y) * 0.7) + ', ' + b.x + ' ' + b.y + '" fill="none" stroke="#1f8a4c" stroke-width="2" stroke-linecap="round" opacity="0.85"/>' +
            '<circle cx="' + a.x + '" cy="' + a.y + '" r="2.1" fill="#1f8a4c"/><circle cx="' + (a.x - 0.7) + '" cy="' + (a.y - 0.5) + '" r="0.45" fill="#fff"/><circle cx="' + (a.x + 0.7) + '" cy="' + (a.y - 0.5) + '" r="0.45" fill="#fff"/>';
        }
      });
      players.forEach(function (pl, i) {
        var q = pl.at ? pos(pl.at) : { x: 3 + i * 7, y: 103 };
        h += '<circle cx="' + (q.x + (i ? 1.8 : -1.8)) + '" cy="' + (q.y + 2) + '" r="2.4" fill="' + (i ? '#1d4ed8' : '#d6231f') + '" stroke="#fff" stroke-width="0.6"/>';
      });
      board.innerHTML = h;
    };
    var reset = function () {
      players = [{ name: mode === 'cpu' ? 'Rojo (usted)' : 'Rojo', at: 0 }, { name: mode === 'cpu' ? 'Azul (computadora)' : 'Azul', at: 0 }];
      turn = 0; over = false; busy = false; roll.disabled = false; die.textContent = '🎲';
      msg.textContent = 'Turno de: ' + players[0].name + '. Toque «Tirar el dado».';
      draw();
    };
    var play = function () {
      if (over) return;
      var pl = players[turn], d = 1 + Math.floor(Math.random() * 6), to = pl.at + d, note = '';
      die.textContent = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][d - 1] + ' ' + d;
      if (to > 100) { to = pl.at; note = ' Hay que llegar exactamente a 100.'; }
      else if (JUMP[to]) { note = JUMP[to] > to ? ' ¡Escalera! Sube a la casilla ' + JUMP[to] + '.' : ' ¡Serpiente! Baja a la casilla ' + JUMP[to] + '.'; to = JUMP[to]; }
      pl.at = to;
      draw();
      if (to === 100) { over = true; roll.disabled = true; msg.textContent = '🏆 ¡' + pl.name + ' ganó la partida!'; used('win'); return; }
      var head = pl.name + ': dado ' + d + ', ahora en la casilla ' + to + '.' + note;
      if (d !== 6) turn = 1 - turn;
      msg.textContent = head + (d === 6 ? ' Salió 6: se tira otra vez.' : ' Turno de: ' + players[turn].name + '.');
      if (mode === 'cpu' && turn === 1) { busy = true; roll.disabled = true; setTimeout(function () { busy = false; play(); if (!over && !busy) roll.disabled = false; }, 1100); }
    };
    var timerSafe = function () { if (!busy) { used('roll'); play(); } };
    roll.addEventListener('click', timerSafe);
    on('[data-mode]', 'click', function (el) { if (busy) return; mode = el.getAttribute('data-mode'); press('data-mode', el); reset(); });
    on('[data-new]', 'click', function () { if (!busy) reset(); });
    reset();
  }
})();
