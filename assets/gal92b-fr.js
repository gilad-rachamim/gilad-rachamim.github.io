(function () {
  /* ---------- שברים מדויקים ומטריצות ---------- */
  var gcd = function (a, b) { if (a < 0n) a = -a; if (b < 0n) b = -b; while (b) { var t = a % b; a = b; b = t; } return a; };
  var Q = function (n, d) {
    if (d === 0n) throw new Error('Division par zéro');
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n, d) || 1n;
    return { n: n / g, d: d / g };
  };
  var ZERO = Q(0n, 1n), ONE = Q(1n, 1n);
  var add = function (a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); };
  var sub = function (a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); };
  var mul = function (a, b) { return Q(a.n * b.n, a.d * b.d); };
  var div = function (a, b) { return Q(a.n * b.d, a.d * b.n); };
  var str = function (q) { return q.d === 1n ? String(q.n) : q.n + '/' + q.d; };
  var par = function (q) { return q.n < 0n ? '(' + str(q) + ')' : str(q); };
  var parse = function (s) {
    s = String(s).trim().replace(/[\u2212\u2013]/g, '-').replace(/,/g, '.');
    if (s === '') return ZERO;
    if (s.length > 15) throw new Error('Le nombre est trop long : ' + s);
    var part = function (x) {
      var m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(x);
      if (!m || (m[2] + (m[3] || '')) === '') throw new Error('Valeur invalide : ' + s);
      var dec = m[3] || '';
      var n = BigInt(m[2] + dec);
      return Q(m[1] === '-' ? -n : n, 10n ** BigInt(dec.length));
    };
    var f = s.split('/');
    if (f.length > 2) throw new Error('Valeur invalide : ' + s);
    return f.length === 2 ? div(part(f[0]), part(f[1])) : part(f[0]);
  };
  var copyM = function (M) { return M.map(function (r) { return r.slice(); }); };
  var plusMinus = function (A, B, minus) {
    if (A.length !== B.length || A[0].length !== B[0].length) throw new Error('Pour l\'addition et la soustraction, les deux matrices doivent avoir la même taille.');
    var steps = [];
    var R = A.map(function (row, i) {
      return row.map(function (x, j) {
        var y = (minus ? sub : add)(x, B[i][j]);
        steps.push({ t: 'Cellule de la ligne ' + (i + 1) + ', colonne ' + (j + 1), f: str(x) + (minus ? ' − ' : ' + ') + par(B[i][j]) + ' = ' + str(y) });
        return y;
      });
    });
    return { result: R, steps: steps };
  };
  var times = function (A, B) {
    if (A[0].length !== B.length) throw new Error('Pour la multiplication, le nombre de colonnes de A doit être égal au nombre de lignes de B.');
    var steps = [];
    var R = A.map(function (row, i) {
      return B[0].map(function (_, j) {
        var s = ZERO, parts = [];
        row.forEach(function (x, k) { s = add(s, mul(x, B[k][j])); parts.push(par(x) + '·' + par(B[k][j])); });
        steps.push({ t: 'Ligne ' + (i + 1) + ' de A multipliée par la colonne ' + (j + 1) + ' de B', f: parts.join(' + ') + ' = ' + str(s) });
        return s;
      });
    });
    return { result: R, steps: steps };
  };
  var transpose = function (A) {
    return {
      result: A[0].map(function (_, j) { return A.map(function (r) { return r[j]; }); }),
      steps: A.map(function (r, i) { return { t: 'Ligne ' + (i + 1) + ' devient la colonne ' + (i + 1), f: r.map(str).join(' , ') }; })
    };
  };
  var square = function (A) { if (A.length !== A[0].length) throw new Error('Cette opération n\'est définie que pour une matrice carrée (même nombre de lignes et de colonnes).'); };
  var rowOp = function (i, f, k) {
    return 'R' + (i + 1) + ' ← R' + (i + 1) + (f.n < 0n ? ' + ' + str(Q(-f.n, f.d)) : ' − ' + str(f)) + '·R' + (k + 1);
  };
  var det = function (A) {
    square(A);
    var M = copyM(A), n = M.length, sign = 1, steps = [];
    for (var c = 0; c < n; c++) {
      var p = c;
      while (p < n && M[p][c].n === 0n) p++;
      if (p === n) {
        steps.push({ t: 'Dans la colonne ' + (c + 1) + ' il n\'y a aucun élément non nul sous la diagonale, donc le déterminant vaut 0.', f: '' });
        return { value: ZERO, steps: steps };
      }
      if (p !== c) {
        var tmp = M[p]; M[p] = M[c]; M[c] = tmp; sign = -sign;
        steps.push({ t: 'Échangez les lignes, et le signe du déterminant change', f: 'R' + (c + 1) + ' ↔ R' + (p + 1), m: copyM(M) });
      }
      for (var i = c + 1; i < n; i++) {
        if (M[i][c].n === 0n) continue;
        var f = div(M[i][c], M[c][c]);
        M[i] = M[i].map(function (x, j) { return sub(x, mul(f, M[c][j])); });
        steps.push({ t: 'Annulez les éléments sous la diagonale (le déterminant ne change pas)', f: rowOp(i, f, c), m: copyM(M) });
      }
    }
    var v = Q(BigInt(sign), 1n), diag = [];
    for (var k = 0; k < n; k++) { v = mul(v, M[k][k]); diag.push(par(M[k][k])); }
    steps.push({ t: 'Multipliez les éléments de la diagonale' + (sign < 0 ? ' avec un signe moins à cause des échanges de lignes' : ''), f: (sign < 0 ? '−' : '') + diag.join('·') + ' = ' + str(v) });
    if (n === 2) steps.push({ t: 'Vérifiez avec la formule 2 par 2 : ad − bc', f: par(A[0][0]) + '·' + par(A[1][1]) + ' − ' + par(A[0][1]) + '·' + par(A[1][0]) + ' = ' + str(v) });
    return { value: v, steps: steps };
  };
  var inverse = function (A) {
    square(A);
    var n = A.length, steps = [];
    var M = A.map(function (r, i) { return r.concat(r.map(function (_, j) { return i === j ? ONE : ZERO; })); });
    steps.push({ t: 'Écrivez A à côté de la matrice identité', f: '[A | I]', m: copyM(M), split: n });
    for (var c = 0; c < n; c++) {
      var p = c;
      while (p < n && M[p][c].n === 0n) p++;
      if (p === n) throw new Error('Cette matrice n\'a pas d\'inverse : son déterminant vaut 0.');
      if (p !== c) {
        var tmp = M[p]; M[p] = M[c]; M[c] = tmp;
        steps.push({ t: 'Échangez les lignes', f: 'R' + (c + 1) + ' ↔ R' + (p + 1), m: copyM(M), split: n });
      }
      var piv = M[c][c];
      if (!(piv.n === 1n && piv.d === 1n)) {
        M[c] = M[c].map(function (x) { return div(x, piv); });
        steps.push({ t: 'Transformez le premier élément en 1', f: 'R' + (c + 1) + ' ← R' + (c + 1) + ' ÷ ' + par(piv), m: copyM(M), split: n });
      }
      for (var i = 0; i < n; i++) {
        if (i === c || M[i][c].n === 0n) continue;
        var f = M[i][c];
        M[i] = M[i].map(function (x, j) { return sub(x, mul(f, M[c][j])); });
        steps.push({ t: 'Annulez le reste de la colonne', f: rowOp(i, f, c), m: copyM(M), split: n });
      }
    }
    return { result: M.map(function (r) { return r.slice(n); }), steps: steps };
  };

  /* ---------- השוואת טקסטים ---------- */
  var stripNikud = function (s) { return s.replace(/[\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7]/g, ''); };
  var keyOf = function (s, o) {
    s = s.normalize('NFC');
    if (o.nikud) s = stripNikud(s);
    if (o.spaces) s = s.replace(/\s+/g, ' ').trim();
    return s;
  };
  var tokens = function (text, mode, o) {
    var list;
    if (mode === 'line') list = text === '' ? [] : text.split(/\r?\n/).map(function (l) { return { text: l, raw: l }; });
    else if (o.spaces) list = (text.match(/\S+\s*/g) || []).map(function (t) { return { text: t, raw: t.trim() }; });
    else list = (text.match(/\s+|\S+/g) || []).map(function (t) { return { text: t, raw: t }; });
    list.forEach(function (x) { x.key = keyOf(x.raw, o); });
    if (mode === 'line' && o.spaces) list = list.filter(function (x) { return x.key !== ''; });
    return list;
  };
  var diff = function (a, b) {
    var s = 0, ea = a.length, eb = b.length, out = [], tail = [];
    while (s < ea && s < eb && a[s].key === b[s].key) { out.push({ op: '=', text: b[s].text }); s++; }
    while (ea > s && eb > s && a[ea - 1].key === b[eb - 1].key) { tail.unshift({ op: '=', text: b[eb - 1].text }); ea--; eb--; }
    var n = ea - s, m = eb - s, W = m + 1;
    if (n * m > 6e6) throw new Error('Les textes sont trop longs pour être comparés d\'un coup. Découpez-les en sections.');
    var L = new Uint32Array((n + 1) * W);
    for (var i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--) {
      L[i * W + j] = a[s + i].key === b[s + j].key ? L[(i + 1) * W + j + 1] + 1 : Math.max(L[(i + 1) * W + j], L[i * W + j + 1]);
    }
    var x = 0, y = 0;
    while (x < n || y < m) {
      if (x < n && y < m && a[s + x].key === b[s + y].key) { out.push({ op: '=', text: b[s + y].text }); x++; y++; }
      else if (x < n && (y === m || L[(x + 1) * W + y] >= L[x * W + y + 1])) { out.push({ op: '-', text: a[s + x].text }); x++; }
      else { out.push({ op: '+', text: b[s + y].text }); y++; }
    }
    return out.concat(tail);
  };
  var compare = function (ta, tb, mode, o) { return diff(tokens(ta, mode, o), tokens(tb, mode, o)); };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { parse: parse, str: str, plusMinus: plusMinus, times: times, transpose: transpose, det: det, inverse: inverse, compare: compare };
  }
  if (typeof document === 'undefined') return;

  /* ---------- ממשק ---------- */
  var root = document.querySelector('[data-gal92b]');
  if (!root) return;
  var kind = root.getAttribute('data-gal92b');
  var $ = function (k) { return root.querySelector('[data-gal92b-' + k + ']'); };
  var $$ = function (k) { return [].slice.call(root.querySelectorAll('[data-gal92b-' + k + ']')); };
  var on = function (k, ev, f) { var e = $(k); if (e) e.addEventListener(ev, f); };
  var say = function (k, t) { var e = $(k); if (e) e.textContent = t; };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  var copy = function (text) {
    var fail = function () { say('msg', 'Nous n\'avons pas pu copier. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { say('msg', 'Copié.'); }, fail);
  };

  if (kind === 'matrix') {
    var EX = { a: [[2, 1], [5, 3]], b: [[1, 0], [4, 2]] };
    var grid = function (name, keep) {
      var r = +$(name + 'r').value, c = +$(name + 'c').value, box = $(name);
      var old = [].slice.call(box.querySelectorAll('tr')).map(function (tr) { return [].map.call(tr.querySelectorAll('input'), function (i) { return i.value; }); });
      box.textContent = '';
      for (var i = 0; i < r; i++) {
        var tr = el('tr');
        for (var j = 0; j < c; j++) {
          var td = el('td'), inp = el('input', 'g92-cell');
          inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off';
          inp.setAttribute('aria-label', name.toUpperCase() + ' ligne ' + (i + 1) + ' colonne ' + (j + 1));
          inp.value = keep && old[i] && old[i][j] !== undefined ? old[i][j] : (EX[name][i] && EX[name][i][j] !== undefined ? EX[name][i][j] : 0);
          td.appendChild(inp); tr.appendChild(td);
        }
        box.appendChild(tr);
      }
    };
    var read = function (name) {
      return [].map.call($(name).querySelectorAll('tr'), function (tr) { return [].map.call(tr.querySelectorAll('input'), function (i) { return parse(i.value); }); });
    };
    var table = function (M, split) {
      var t = el('table', 'g92-m');
      M.forEach(function (r) {
        var tr = el('tr');
        r.forEach(function (x, j) { tr.appendChild(el('td', split === j ? 'g92-split' : '', str(x))); });
        t.appendChild(tr);
      });
      var w = el('div', 'g92-scroll'); w.appendChild(t); return w;
    };
    var needB = function () { return ['add', 'sub', 'mul'].indexOf($('op').value) > -1; };
    var run = function () {
      var res = $('result'), steps = $('steps'), op = $('op').value;
      $('bbox').hidden = !needB();
      res.textContent = ''; steps.textContent = ''; say('msg', '');
      try {
        var A = read('a'), B = needB() ? read('b') : null, r;
        if (op === 'add' || op === 'sub') r = plusMinus(A, B, op === 'sub');
        else if (op === 'mul') r = times(A, B);
        else if (op === 't') r = transpose(A);
        else if (op === 'det') r = det(A);
        else r = inverse(A);
        res.appendChild(el('p', 'g92-h', op === 'det' ? 'Déterminant : ' + str(r.value) : 'Résultat :'));
        if (r.result) res.appendChild(table(r.result));
        r.steps.forEach(function (s) {
          var li = el('li');
          li.appendChild(el('span', '', s.t));
          if (s.f) li.appendChild(el('bdi', 'g92-f', s.f)).dir = 'ltr';
          if (s.m) li.appendChild(table(s.m, s.split));
          steps.appendChild(li);
        });
      } catch (e) { say('msg', e.message); }
    };
    ['a', 'b'].forEach(function (n) {
      grid(n, false);
      ['r', 'c'].forEach(function (d) { on(n + d, 'change', function () { grid(n, true); run(); }); });
    });
    on('op', 'change', run);
    on('go', 'click', run);
    on('clear', 'click', function () { [].forEach.call(root.querySelectorAll('.g92-cell'), function (i) { i.value = '0'; }); run(); });
    run();
  }

  if (kind === 'diff') {
    var last = '';
    var go = function () {
      var out = $('result'), mode = $('mode').value, o = { spaces: $('spaces').checked, nikud: $('nikud').checked };
      out.textContent = ''; say('msg', '');
      try {
        var d = compare($('a').value, $('b').value, mode, o), plus = 0, minus = 0, report = [];
        d.forEach(function (x) {
          var blank = !/\S/.test(x.text);
          var tag = x.op === '+' ? 'ins' : x.op === '-' ? 'del' : 'span';
          var node = el(tag, '', mode === 'line' ? (x.op === '+' ? '+ ' : x.op === '-' ? '− ' : '  ') + x.text : x.text);
          if (mode === 'line') node.className = 'g92-line';
          out.appendChild(node);
          if (x.op !== '=' && (mode === 'line' || !blank)) {
            if (x.op === '+') plus++; else minus++;
            report.push(x.op + ' ' + x.text.trim());
          }
        });
        last = report.join('\n');
        var unit = mode === 'line' ? 'lignes' : 'Paroles';
        say('sum', plus || minus ? unit + ' ajouté : ' + plus + ' · ' + unit + ' supprimé : ' + minus : 'Aucune différence trouvée avec les réglages choisis.');
      } catch (e) { say('sum', ''); say('msg', e.message); }
    };
    on('go', 'click', go);
    ['mode', 'spaces', 'nikud'].forEach(function (k) { on(k, 'change', go); });
    ['a', 'b'].forEach(function (k) { var t; on(k, 'input', function () { clearTimeout(t); t = setTimeout(go, 400); }); });
    on('swap', 'click', function () { var v = $('a').value; $('a').value = $('b').value; $('b').value = v; go(); });
    on('clear', 'click', function () { $('a').value = ''; $('b').value = ''; go(); });
    on('copy', 'click', function () { if (last) copy(last); else say('msg', 'Il n\'y a aucune différence à copier.'); });
    go();
  }

  if (kind === 'acro') {
    var rows = $$('row');
    on('q', 'input', function () {
      var q = $('q').value.trim().toLowerCase().replace(/\./g, ''), n = 0;
      var isAbbr = /^[a-z0-9&\/]{1,3}$/.test(q);
      rows.forEach(function (r) {
        var key = r.getAttribute('data-gal92b-row').toLowerCase();
        var ok = !q || (isAbbr ? key.indexOf(q) === 0 : r.textContent.toLowerCase().indexOf(q) > -1);
        r.hidden = !ok; if (ok) n++;
      });
      say('count', n ? n + ' abréviations' : 'Introuvable. Essayez une ou deux lettres, ou un mot en hébreu.');
    });
  }

  if (kind === 'letters') {
    var W = JSON.parse(root.querySelector('script[data-json]').textContent), current = 'Un ';
    var draw = function () {
      var list = $('list');
      list.textContent = '';
      W[current].forEach(function (w) { list.appendChild(el('li', '', w)); });
      say('title', 'Mots sous la lettre ' + current);
      say('count', W[current].length + ' mots');
      say('msg', '');
      $$('letter').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-gal92b-letter') === current)); });
    };
    $$('letter').forEach(function (b) { b.addEventListener('click', function () { current = b.getAttribute('data-gal92b-letter'); draw(); }); });
    on('copy', 'click', function () { copy('Mots sous la lettre ' + current + '\n' + W[current].join('\n')); });
    on('print', 'click', function () {
      document.body.classList.add('g92-printing');
      window.print();
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('g92-printing'); });
    draw();
  }
})();
