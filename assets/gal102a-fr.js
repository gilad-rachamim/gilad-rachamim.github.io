(function () {
  var root = document.querySelector('[data-g102a]');
  if (!root) return;
  var kind = root.getAttribute('data-g102a');
  var $ = function (s) { return root.querySelector(s); };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };
  var el = function (tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  on('[data-print]', 'click', function () { window.print(); });

  if (kind === 'tikun') {
    var D = JSON.parse($('script[data-json]').textContent);
    var book = $('[data-book]'), par = $('[data-par]'), ali = $('[data-ali]'), out = $('[data-out]');
    var nik = true, taam = true, size = 1.7, verses = [], req = 0;
    var NIK = /[\u05B0-\u05BC\u05C1\u05C2\u05C4\u05C5\u05C7]/g, TAAM = /[\u0591-\u05AF\u05BD]/g;
    var gem = function (n) {
      var r = '', v = [[100, 'K'], [90, 'N'], [80, 'Pe'], [70, 'A'], [60, 'Samekh'], [50, 'N'], [40, 'M'], [30, 'L'], [20, 'Kaf'], [10, 'Y'], [9, 'Tet'], [8, 'C'], [7, 'Z'], [6, 'et'], [5, 'Un '], [4, 'D'], [3, 'C'], [2, 'Dans le '], [1, 'U']];
      v.forEach(function (p) {
        while (n >= p[0]) {
          if (n === 15) { r += '15'; n = 0; break; }
          if (n === 16) { r += '16'; n = 0; break; }
          r += p[1]; n -= p[0];
        }
      });
      return r;
    };
    var text = function (html, showN, showT) {
      var body = new DOMParser().parseFromString(html, 'text/html').body;
      var plain = !showN && !showT;
      [].slice.call(body.querySelectorAll(plain ? '.mam-kq-q' : '.mam-kq-k')).forEach(function (x) { x.remove(); });
      [].slice.call(body.querySelectorAll('.mam-kq-q, .mam-kq-k')).forEach(function (x) { x.textContent = x.textContent.replace(/[()\[\]]/g, ''); });
      [].slice.call(body.querySelectorAll('br')).forEach(function (x) { x.replaceWith(' '); });
      [].slice.call(body.querySelectorAll('.mam-spi-pe, .mam-spi-samekh')).forEach(function (x) { x.textContent = ' '; });
      var s = body.textContent.replace(/\u2009/g, '').replace(/\{[פס]\}/g, ' ');
      if (!showN) s = s.replace(NIK, '');
      if (!showT) s = s.replace(TAAM, '');
      if (plain) s = s.replace(/[\u05C0\u05C3\u034F]/g, '').replace(/\u05BE/g, ' ');
      return s;
    };
    var draw = function () {
      out.textContent = '';
      out.style.fontSize = size + 'rem';
      verses.forEach(function (v) {
        var s = el('span', undefined, 'g102a-v');
        s.tabIndex = 0;
        if (nik || taam) s.appendChild(el('sup', gem(v.n)));
        var t = el('span', text(v.h, nik, taam));
        s.appendChild(t);
        var open = false;
        var flip = function () {
          if (nik && taam) return;
          open = !open;
          t.textContent = text(v.h, open || nik, open || taam);
          s.classList.toggle('on', open);
        };
        s.addEventListener('click', flip);
        s.addEventListener('keydown', function (e) { if (e.key === 'Enter') flip(); });
        out.appendChild(s);
        out.appendChild(document.createTextNode(' '));
      });
      $('[data-nik]').setAttribute('aria-pressed', nik);
      $('[data-taam]').setAttribute('aria-pressed', taam);
      $('[data-sefer]').setAttribute('aria-pressed', !nik && !taam);
    };
    var cur = function () { return D[book.value].p[par.value]; };
    var load = function () {
      var p = cur(), ref = ali.value === 'all' ? p[1] : p[2][ali.value], my = ++req;
      status('Chargement du texte depuis Sefaria...');
      fetch('https://www.sefaria.org/api/v3/texts/' + encodeURIComponent(ref) + '?version=hebrew')
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) {
          if (my !== req) return;
          var t = d.versions[0].text, ch = +d.sections[0], first = +d.sections[1];
          if (typeof t === 'string') t = [t];
          if (typeof t[0] === 'string') t = [t];
          verses = [];
          t.forEach(function (c, i) { c.forEach(function (h, j) { verses.push({ h: h, n: (i ? 1 : first) + j, c: ch + i }); }); });
          draw();
          status(p[0] + ', ' + (ali.value === 'all' ? 'Parasha entière' : ali.options[ali.selectedIndex].text) + ': ' + verses.length + ' versets.');
        })
        .catch(function () { if (my !== req) return; out.textContent = ''; status('Impossible de charger depuis Sefaria. Vérifiez votre connexion et cliquez à nouveau sur « Charger ».'); });
    };
    var fillAli = function () {
      ali.textContent = '';
      var names = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Septième'];
      cur()[2].forEach(function (r, i) { var o = el('option', names[i] || 'Maftir'); o.value = i; ali.appendChild(o); });
      var all = el('option', 'Parasha entière'); all.value = 'all'; ali.appendChild(all);
    };
    var fillPar = function () {
      par.textContent = '';
      D[book.value].p.forEach(function (p, i) { var o = el('option', p[0]); o.value = i; par.appendChild(o); });
      fillAli();
    };
    D.forEach(function (b, i) { var o = el('option', b.b); o.value = i; book.appendChild(o); });
    fillPar();
    book.addEventListener('change', function () { fillPar(); load(); });
    par.addEventListener('change', function () { fillAli(); load(); });
    ali.addEventListener('change', load);
    on('[data-load]', 'click', load);
    on('[data-nik]', 'click', function () { nik = !nik; draw(); });
    on('[data-taam]', 'click', function () { taam = !taam; draw(); });
    on('[data-sefer]', 'click', function () { var back = !nik && !taam; nik = taam = back; draw(); });
    on('[data-plus]', 'click', function () { size = Math.min(3.2, size + 0.2); out.style.fontSize = size + 'rem'; });
    on('[data-minus]', 'click', function () { size = Math.max(1.1, size - 0.2); out.style.fontSize = size + 'rem'; });
    var norm = function (s) { return s.toLowerCase().replace(/[^a-z]/g, ''); };
    on('[data-week]', 'click', function () {
      status('Vérification de la parasha de la semaine...');
      fetch('https://www.sefaria.org/api/calendars?diaspora=0').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        var item = d.calendar_items.filter(function (x) { return x.title.en === 'Parashat Hashavua'; })[0];
        var want = norm(item.displayValue.en.split('-')[0]), found = false;
        D.forEach(function (b, i) {
          b.p.forEach(function (p, j) {
            if (found || (norm(p[3]) !== want && norm(p[3]) !== norm(item.displayValue.en))) return;
            found = true; book.value = i; fillPar(); par.value = j; fillAli();
          });
        });
        if (!found) throw 0;
        load();
      }).catch(function () { status('Impossible d\'identifier la parasha de la semaine. Choisissez-la manuellement.'); });
    });
    load();
  }

  if (kind === 'avel') {
    var date = $('[data-date]'), after = $('[data-after]'), res = $('[data-res]');
    var heb = new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
    var greg = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    var calc = function () {
      res.textContent = '';
      if (!date.value) { status('Choisissez la date de l\'enterrement.'); return; }
      var p = date.value.split('-'), base = new Date(+p[0], +p[1] - 1, +p[2], 12);
      if (after.checked) base.setDate(base.getDate() + 1);
      [['Premier jour de shiva (jour de l\'enterrement)', 0], ['Septième jour : fin de la shiva', 6], ['Trentième jour : fin des chloshim', 29]].forEach(function (x) {
        var d = new Date(base); d.setDate(d.getDate() + x[1]);
        var li = el('li'); li.appendChild(el('b', x[0] + ': '));
        li.appendChild(document.createTextNode(greg.format(d) + ' (' + heb.format(d) + ')'));
        res.appendChild(li);
      });
      status('Calcul de dates uniquement, sans fêtes ni cas particuliers. Confirmez auprès d\'un rav.');
    };
    date.addEventListener('change', calc);
    after.addEventListener('change', calc);
    on('[data-calc]', 'click', calc);
  }

  if (kind === 'geo') {
    var num = function (id) {
      var s = $('[data-' + id + ']').value.trim().replace(',', '.'), m = s.match(/^(-?\d+(?:\.\d+)?)(?:\/(-?\d+(?:\.\d+)?))?$/);
      if (!m) return NaN;
      return m[2] === undefined ? +m[1] : (+m[2] ? +m[1] / +m[2] : NaN);
    };
    var f = function (v) { return String(Math.round(v * 10000) / 10000); };
    var frac = function (v) {
      for (var d = 1; d <= 1000; d++) { var n = v * d; if (Math.abs(n - Math.round(n)) < 1e-9) return d === 1 ? String(Math.round(n)) : Math.round(n) + '/' + d; }
      return f(v);
    };
    var minus = function (a) { return a === 0 ? '' : (a > 0 ? ' - ' : ' + ') + frac(Math.abs(a)); };
    var svg = $('[data-svg]');
    var node = function (tag, a) { var e = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); }); svg.appendChild(e); return e; };
    var solve = function () {
      var x1 = num('x1'), y1 = num('y1'), x2 = num('x2'), y2 = num('y2'), res = $('[data-res]');
      res.textContent = ''; svg.textContent = '';
      if ([x1, y1, x2, y2].some(function (v) { return !isFinite(v) || Math.abs(v) > 1e6; })) { status('Saisissez quatre nombres, par exemple 3 ou -2,5 ou 3/4.'); return; }
      var dx = x2 - x1, dy = y2 - y1, R2 = dx * dx + dy * dy, R = Math.sqrt(R2);
      var add = function (label, val) { var li = el('li'); li.appendChild(el('b', label + ': ')); var s = el('bdi', val); s.dir = 'ltr'; li.appendChild(s); res.appendChild(li); };
      add('Distance AB', '√' + frac(R2) + ' ≈ ' + f(R));
      add('Milieu du segment', '(' + frac((x1 + x2) / 2) + ', ' + frac((y1 + y2) / 2) + ')');
      if (!R2) { status('Les deux points sont identiques : il n\'existe ni droite unique ni cercle.'); return; }
      if (!dx) { add('Pente', 'Aucune (droite verticale)'); add('Équation de la droite', 'x = ' + frac(x1)); }
      else {
        var m = dy / dx, b = y1 - m * x1;
        add('Pente', frac(m));
        add('Équation de la droite', 'y = ' + (m === 0 ? frac(b) : (m === 1 ? '' : m === -1 ? '-' : '(' + frac(m) + ')') + 'x' + minus(-b)));
      }
      add('Cercle de centre A passant par B', '(x' + minus(x1) + ')² + (y' + minus(y1) + ')² = ' + frac(R2));
      add('Rayon', f(R));
      var span = Math.max(R * 1.25, 1), W = 300, sc = W / (2 * span);
      var X = function (x) { return (x - x1) * sc + W / 2; }, Y = function (y) { return W / 2 - (y - y1) * sc; };
      node('line', { x1: 0, x2: W, y1: Y(0), y2: Y(0), stroke: '#8888' });
      node('line', { y1: 0, y2: W, x1: X(0), x2: X(0), stroke: '#8888' });
      node('circle', { cx: W / 2, cy: W / 2, r: R * sc, fill: 'none', stroke: '#0a5cff', 'stroke-width': 2 });
      if (!dx) node('line', { x1: X(x1), x2: X(x1), y1: 0, y2: W, stroke: '#e11d48', 'stroke-width': 2 });
      else { var lx = x1 - span, rx = x1 + span, k = dy / dx; node('line', { x1: X(lx), y1: Y(y1 + k * (lx - x1)), x2: X(rx), y2: Y(y1 + k * (rx - x1)), stroke: '#e11d48', 'stroke-width': 2 }); }
      [[x1, y1, 'A'], [x2, y2, 'B']].forEach(function (p) {
        node('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5, fill: '#ffd400', stroke: '#0b1330' });
        node('text', { x: X(p[0]) + 8, y: Y(p[1]) - 8, fill: 'currentColor', 'font-size': 14 }).textContent = p[2];
      });
      status('');
    };
    on('[data-calc]', 'click', solve);
    [].slice.call(root.querySelectorAll('input')).forEach(function (i) { i.addEventListener('input', solve); });
    solve();
  }
})();
