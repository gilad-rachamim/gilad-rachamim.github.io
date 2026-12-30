(function () {
  'use strict';
  var root = document.querySelector('[data-gal93]');
  if (!root) return;
  var kind = root.getAttribute('data-gal93');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var el = function (name) { return $('[data-gal93-' + name + ']'); };
  var on = function (name, ev, f) { var e = el(name); if (e) e.addEventListener(ev, f); };
  var say = function (t, name) { var e = el(name || 'msg'); if (e) e.textContent = t; };
  var make = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var copy = function (text, where) {
    var fail = function () { say('Impossible de copier. Sélectionnez le texte et copiez-le manuellement.', where); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { say('Copié.', where); }, fail);
  };
  var load = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var printOnly = function (node) {
    node.classList.add('g93-printme');
    document.body.classList.add('g93-printing');
    window.print();
    document.body.classList.remove('g93-printing');
  };

  if (kind === 'shabat') {
    var big = el('big'), cat = el('cat'), i = 0;
    var group = function () { return $$('[data-gal93-group]')[+cat.value]; };
    var items = function () { return [].slice.call(group().querySelectorAll('li span')).map(function (s) { return s.textContent; }); };
    var full = function (t) { var n = el('name').value.trim(); return n ? n + ', ' + t : t; };
    var draw = function () { big.textContent = full(items()[i % items().length]); say(''); };
    cat.addEventListener('change', function () { $$('[data-gal93-group]').forEach(function (g, k) { g.hidden = k !== +cat.value; }); i = 0; draw(); });
    on('name', 'input', draw);
    on('next', 'click', function () { i = (i + 1) % items().length; draw(); });
    on('copy', 'click', function () { copy(big.textContent); });
    on('wa', 'click', function () { window.open('https://wa.me/?text=' + encodeURIComponent(big.textContent), '_blank', 'noopener'); });
    $$('[data-gal93-one]').forEach(function (btn) {
      btn.addEventListener('click', function () { big.textContent = full(btn.parentNode.querySelector('span').textContent); copy(big.textContent); });
    });
  }

  if (kind === 'africa') {
    var data = JSON.parse($('script[data-json]').textContent), img = el('flag'), answers = el('answers'), right = 0, total = 0, queue = [];
    var ask = function () {
      if (!queue.length) queue = shuffle(data);
      var cur = queue.pop(), byCap = el('mode').value === 'cap', col = byCap ? 2 : 1;
      var opts = shuffle(data.filter(function (d) { return d !== cur; })).slice(0, 3).concat([cur]);
      img.hidden = false;
      img.src = 'https://flagcdn.com/' + cur[0] + '.svg';
      el('q').textContent = byCap ? 'Quelle est la capitale du pays dont voici le drapeau ?' : 'À quel pays appartient ce drapeau ?';
      answers.textContent = '';
      shuffle(opts).forEach(function (o) {
        var btn = make('button', 'g73-b', o[col]);
        btn.type = 'button';
        btn.addEventListener('click', function () {
          total++;
          var ok = o === cur;
          if (ok) right++;
          say((ok ? 'Bravo ! ' : 'Non. C\'est ') + cur[1] + ', capitale : ' + cur[2] + '. Vocalisé : ' + right + ' sur ' + total, 'score');
          [].forEach.call(answers.children, function (c) { c.disabled = true; });
          var nx = make('button', 'g73-b g73-main', 'Drapeau suivant');
          nx.type = 'button';
          nx.setAttribute('data-gal93-nextflag', '');
          nx.addEventListener('click', ask);
          answers.appendChild(nx);
        });
        answers.appendChild(btn);
      });
    };
    on('start', 'click', function () { right = total = 0; queue = []; say('', 'score'); ask(); });
    on('mode', 'change', function () { if (!img.hidden) ask(); });
    on('find', 'input', function () {
      var q = el('find').value.trim(), n = 0;
      $$('[data-gal93-card]').forEach(function (c) { var ok = c.getAttribute('data-gal93-card').indexOf(q) > -1; c.hidden = !ok; if (ok) n++; });
      say(n === 1 ? 'Un pays' : n + ' pays', 'count');
    });
  }

  if (kind === 'barcode') {
    var C128 = ('212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 ' +
      '221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 ' +
      '231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 ' +
      '314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 ' +
      '111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 ' +
      '114131 311141 411131 211412 211214 211232 2331112').split(' ');
    var L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
    var PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
    var comp = function (s) { return s.replace(/./g, function (c) { return c === '1' ? '0' : '1'; }); };
    var code128 = function (text) {
      if (!/^[ -~]+$/.test(text)) throw new Error('Le code 128 n\'accepte que les lettres latines, les chiffres et les symboles.');
      var values = [104];
      for (var i = 0; i < text.length; i++) values.push(text.charCodeAt(i) - 32);
      var sum = values.reduce(function (s, v, k) { return s + v * (k || 1); }, 0);
      values.push(sum % 103, 106);
      var bits = values.map(function (v) {
        return C128[v].split('').map(function (w, k) { return new Array(+w + 1).join(k % 2 ? '0' : '1'); }).join('');
      }).join('');
      return { bits: bits, label: text };
    };
    var ean13 = function (text) {
      if (!/^\d{12,13}$/.test(text)) throw new Error('L\'EAN-13 demande 12 ou 13 chiffres.');
      var d = text.split('').map(Number), s = 0;
      for (var i = 0; i < 12; i++) s += d[i] * (i % 2 ? 3 : 1);
      var chk = (10 - s % 10) % 10;
      if (d.length === 13 && d[12] !== chk) throw new Error('Le chiffre de contrôle est incorrect. Il devrait être ' + chk + '.');
      d[12] = chk;
      var bits = '101';
      for (var k = 1; k <= 6; k++) bits += PARITY[d[0]][k - 1] === 'L' ? L[d[k]] : comp(L[d[k]]).split('').reverse().join('');
      bits += '01010';
      for (var m = 7; m <= 12; m++) bits += comp(L[d[m]]);
      return { bits: bits + '101', label: d.join('') };
    };
    var canvas = el('canvas'), ready = false;
    var draw = function () {
      var t = el('text').value, type = el('type').value, w = +el('size').value;
      ready = false;
      try {
        var r = type === '13' ? ean13(t.trim()) : code128(t);
        var quiet = 11, width = (r.bits.length + quiet * 2) * w, h = 40 * w;
        canvas.width = width;
        canvas.height = h + 10 * w;
        var c = canvas.getContext('2d');
        c.fillStyle = '#fff';
        c.fillRect(0, 0, canvas.width, canvas.height);
        c.fillStyle = '#000';
        for (var i = 0; i < r.bits.length; i++) if (r.bits[i] === '1') c.fillRect((quiet + i) * w, 3 * w, w, h - 3 * w);
        c.font = (6 * w) + 'px monospace';
        c.textAlign = 'center';
        c.direction = 'ltr';
        c.fillText(r.label, width / 2, h + 7 * w, width - 4 * w);
        canvas.hidden = false;
        ready = true;
        say('Le code-barres est prêt : ' + r.label);
      } catch (e) { canvas.hidden = true; say(e.message); }
    };
    on('type', 'change', function () { el('text').value = el('type').value === '13' ? '400638133393' : 'HAKELIM-2026'; draw(); });
    on('text', 'input', draw);
    on('size', 'change', draw);
    on('png', 'click', function () {
      if (!ready) return;
      var a = document.createElement('a');
      a.download = 'barcode.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
    });
    on('print', 'click', function () { if (ready) printOnly(canvas.parentNode); });
    draw();
  }

  if (kind === 'pack') {
    var KEY = 'g93-pack', state = load(KEY, { on: {}, mine: [] }), mine = el('mine');
    var boxes = function () { return $$('input[type="checkbox"]'); };
    var keyOf = function (c) { return c.getAttribute('data-gal93-item'); };
    var count = function () {
      var all = boxes(), done = all.filter(function (c) { return c.checked; }).length;
      say('Vous avez rangé ' + done + ' sur ' + all.length);
    };
    var addRow = function (text, k) {
      var lab = make('label', 'g93-item'), c = make('input');
      c.type = 'checkbox';
      c.setAttribute('data-gal93-item', 'm' + k);
      c.checked = !!state.on['m' + k];
      lab.appendChild(c);
      lab.appendChild(make('span', '', text));
      mine.appendChild(lab);
    };
    var redraw = function () {
      mine.textContent = '';
      state.mine.forEach(addRow);
      boxes().forEach(function (c) { c.checked = !!state.on[keyOf(c)]; });
      count();
    };
    root.addEventListener('change', function (e) {
      if (e.target.type !== 'checkbox') return;
      state.on[keyOf(e.target)] = e.target.checked;
      save(KEY, state);
      count();
    });
    on('addbtn', 'click', function () {
      var t = el('add').value.trim();
      if (!t) return say('Saisissez le nom d\'un objet.', 'note');
      state.mine.push(t);
      save(KEY, state);
      el('add').value = '';
      redraw();
      say('Ajouté : ' + t, 'note');
    });
    on('copy', 'click', function () {
      var left = boxes().filter(function (c) { return !c.checked; }).map(function (c) { return '- ' + c.parentNode.textContent; });
      copy('Reste à ranger :\n' + left.join('\n'), 'note');
    });
    on('print', 'click', function () { printOnly(root.firstElementChild || root); });
    on('reset', 'click', function () { state = { on: {}, mine: [] }; save(KEY, state); redraw(); say('La liste a été réinitialisée.', 'note'); });
    redraw();
  }

  if (kind === 'cal') {
    var last = '', sum = 0;
    var calc = function () {
      var kg = +el('kg').value, min = +el('min').value, act = el('act'), met = +act.value;
      if (!(kg >= 20 && kg <= 300 && min >= 1 && min <= 600)) { el('result').textContent = ''; last = ''; return say('Saisissez un poids de 20 à 300 et une durée de 1 à 600 minutes.'); }
      var k = Math.round(met * kg * min / 60);
      last = act.options[act.selectedIndex].text + ', ' + min + ' minutes, ' + kg + ' kg : environ ' + k + ' calories';
      el('result').textContent = 'Environ ' + k + ' calories';
      el('result').setAttribute('data-k', k);
      say('');
    };
    ['kg', 'min'].forEach(function (n) { on(n, 'input', calc); });
    on('act', 'change', calc);
    on('copy', 'click', function () { if (last) copy(last); });
    on('add', 'click', function () {
      if (!last) return;
      sum += +el('result').getAttribute('data-k');
      el('list').appendChild(make('li', '', last));
      say('Total : ' + sum + ' calories', 'total');
    });
    on('reset', 'click', function () { sum = 0; el('list').textContent = ''; say('', 'total'); });
    calc();
  }

  if (kind === 'frac') {
    var list = el('ex'), ex = [];
    var gcd = function (a, b) { while (b) { var t = a % b; a = b; b = t; } return a; };
    var one = function (k) {
      var d = 3 + rnd(10), a, b;
      if (k === 'cmp') {
        var d2 = Math.random() < 0.5 ? d : 3 + rnd(10);
        a = 1 + rnd(d - 1);
        b = d2 === d ? 1 + rnd(d - 1) : Math.min(a, d2 - 1);
        var diff = a * d2 - b * d;
        return { q: a + '/' + d + '  ?  ' + b + '/' + d2, a: diff > 0 ? '>' : diff < 0 ? '<' : '=', sign: true };
      }
      if (k === 'add') { a = 1 + rnd(d - 1); b = 1 + rnd(d - 1); return { q: a + '/' + d + ' + ' + b + '/' + d + ' =', a: (a + b) + '/' + d, n: a + b, d: d }; }
      if (k === 'sub') { a = 2 + rnd(d - 2); b = 1 + rnd(a - 1); return { q: a + '/' + d + ' − ' + b + '/' + d + ' =', a: (a - b) + '/' + d, n: a - b, d: d }; }
      if (k === 'mix') {
        var w = 1 + rnd(4);
        a = 1 + rnd(d - 1);
        return { q: (w * d + a) + '/' + d + ' =', a: w + ' ' + a + '/' + d, n: w * d + a, d: d, mixed: true };
      }
      a = 1 + rnd(d - 1);
      var m = 2 + rnd(8);
      return { q: a + '/' + d + ' sur ' + (d * m) + ' =', a: String(a * m), n: a * m, d: 1, of: a + '/' + d, whole: d * m };
    };
    var value = function (s) {
      var m = /^\s*(?:(\d+)\s+)?(\d+)\s*(?:\/\s*(\d+))?\s*$/.exec(s);
      if (!m) return null;
      var w = +(m[1] || 0), n = +m[2], d = +(m[3] || 1);
      return d ? [w * d + n, d] : null;
    };
    var draw = function () {
      var k = el('kind').value, n = +el('n').value, seen = {};
      ex = [];
      for (var guard = 0; ex.length < n && guard < 500; guard++) { var x = one(k); if (!seen[x.q]) { seen[x.q] = 1; ex.push(x); } }
      list.textContent = '';
      ex.forEach(function (x, i) {
        var li = make('li'), q = make('bdi', 'g93-q', x.q);
        q.dir = x.of ? 'rtl' : 'ltr';
        if (x.of) { q.textContent = ''; var f = make('bdi', '', x.of); f.dir = 'ltr'; q.appendChild(f); q.appendChild(document.createTextNode(' sur ' + x.whole + ' =')); }
        li.appendChild(q);
        var input;
        if (x.sign) {
          input = make('select');
          ['', '<', '>', '='].forEach(function (s) { var o = make('option', '', s || 'Marquer'); o.value = s; input.appendChild(o); });
          input.dir = 'ltr';
        } else {
          input = make('input');
          input.type = 'text';
          input.dir = 'ltr';
          input.autocomplete = 'off';
        }
        input.setAttribute('aria-label', 'Réponse à l\'exercice ' + (i + 1));
        li.appendChild(input);
        li.appendChild(make('span', 'g93-mark'));
        list.appendChild(li);
      });
      say('', 'score');
    };
    var check = function () {
      var good = 0;
      ex.forEach(function (x, i) {
        var li = list.children[i], v = li.querySelector('input,select').value.trim(), ok;
        if (x.sign) ok = v === x.a;
        else {
          var p = value(v);
          ok = !!p && p[0] * x.d === x.n * p[1];
          if (ok && x.mixed) ok = /^\d+\s+\d+\s*\/\s*\d+$/.test(v) && +v.split(/\s+/)[1].split('/')[0] < x.d;
        }
        if (ok) good++;
        li.querySelector('.g93-mark').textContent = v ? (ok ? '✓ Correct' : '✗ Réessayez') : '';
      });
      say('Vous avez répondu correctement : ' + good + ' sur ' + ex.length, 'score');
    };
    on('new', 'click', draw);
    on('kind', 'change', draw);
    on('n', 'change', draw);
    on('check', 'click', check);
    on('answers', 'click', function () {
      ex.forEach(function (x, i) {
        var m = list.children[i].querySelector('.g93-mark');
        m.textContent = 'Réponse : ';
        var b = make('bdi', '', x.a);
        b.dir = 'ltr';
        m.appendChild(b);
      });
    });
    on('print', 'click', function () {
      $$('.g93-mark').forEach(function (m) { m.textContent = ''; });
      printOnly(list);
    });
    draw();
  }
})();
