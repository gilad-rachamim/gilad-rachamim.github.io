(function () {
  var root = document.querySelector('[data-g71]');
  if (!root) return;
  var kind = root.getAttribute('data-g71');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };

  /* ---------- מסגרת לתמונה ---------- */
  if (kind === 'frame') {
    var cv = $('canvas'), ctx = cv.getContext('2d'), img = null;
    var style = $('[data-g71-style]'), size = $('[data-g71-size]'), color = $('[data-g71-color]'), cap = $('[data-g71-cap]'), save = $('[data-g71-save]');
    var draw = function () {
      var w = img ? img.width : 1200, h = img ? img.height : 800;
      var k = Math.min(1, 1600 / Math.max(w, h)); w = Math.round(w * k); h = Math.round(h * k);
      var b = Math.round(Math.min(w, h) * size.value / 100), st = style.value;
      var bottom = b, text = cap.value.trim();
      var fs = Math.max(20, Math.round(Math.min(w, h) * 0.06));
      if (st === 'polaroid') bottom = b + fs * 2.2; else if (text) bottom = b + fs * 1.8;
      cv.width = w + b * 2; cv.height = Math.round(h + b + bottom);
      var c = color.value;
      if (st === 'gold' || st === 'wood') {
        var g = ctx.createLinearGradient(0, 0, cv.width, cv.height);
        var stops = st === 'gold' ? ['#8a6a12', '#f6e08a', '#b58a1f', '#fff0a8', '#8a6a12'] : ['#4a2c14', '#8b5a2b', '#5c3519', '#a06a36', '#4a2c14'];
        stops.forEach(function (s, i) { g.addColorStop(i / 4, s); });
        ctx.fillStyle = g;
      } else ctx.fillStyle = st === 'polaroid' ? '#fdfdfb' : c;
      ctx.fillRect(0, 0, cv.width, cv.height);
      if (img) ctx.drawImage(img, b, b, w, h);
      else {
        ctx.fillStyle = '#cfd6e4'; ctx.fillRect(b, b, w, h);
        ctx.fillStyle = '#333'; ctx.font = '48px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Votre photo ici', cv.width / 2, b + h / 2);
      }
      if (st === 'double') {
        ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(3, b * 0.18);
        ctx.strokeRect(b * 0.5, b * 0.5, cv.width - b, h + b);
      }
      if (st === 'gold' || st === 'wood') {
        ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = Math.max(3, b * 0.12);
        ctx.strokeRect(b * 0.9, b * 0.9, w + b * 0.2, h + b * 0.2);
      }
      if (st === 'hearts' || st === 'stars') {
        var sym = st === 'hearts' ? '♥' : '★', s = Math.max(12, b * 0.7);
        ctx.fillStyle = '#fff'; ctx.font = s + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (var x = b / 2; x < cv.width; x += s * 1.6) { ctx.fillText(sym, x, b / 2); ctx.fillText(sym, x, cv.height - b / 2); }
        for (var y = b / 2 + s * 1.6; y < cv.height - b; y += s * 1.6) { ctx.fillText(sym, b / 2, y); ctx.fillText(sym, cv.width - b / 2, y); }
        ctx.textBaseline = 'alphabetic';
      }
      if (text) {
        ctx.fillStyle = (st === 'polaroid' || (st === 'solid' && c.toLowerCase() === '#ffffff')) ? '#1c1c1c' : '#fff';
        ctx.font = 'bold ' + fs + 'px sans-serif'; ctx.textAlign = 'center'; ctx.direction = 'rtl';
        ctx.fillText(text, cv.width / 2, b + h + (bottom - (st === 'hearts' || st === 'stars' ? b : 0)) / 2 + fs * 0.35, cv.width - b);
      }
    };
    var load = function (f) {
      if (!f || !/^image\//.test(f.type)) { status('Choisissez un fichier image.'); return; }
      var i = new Image(), u = URL.createObjectURL(f);
      i.onload = function () { img = i; URL.revokeObjectURL(u); save.disabled = false; draw(); status('C\'est prêt. Changez de style ou écrivez une légende, puis enregistrez.'); };
      i.onerror = function () { status('Impossible d\'ouvrir l\'image.'); };
      i.src = u;
    };
    $('[data-g71-file]').addEventListener('change', function (e) { load(e.target.files[0]); });
    var drop = $('[data-drop]');
    drop.addEventListener('dragover', function (e) { e.preventDefault(); });
    drop.addEventListener('drop', function (e) { e.preventDefault(); load(e.dataTransfer.files[0]); });
    [style, size, color, cap].forEach(function (e) { e.addEventListener('input', draw); });
    save.onclick = function () {
      cv.toBlob(function (bl) {
        var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'tmuna-misgeret.png'; a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      }, 'image/png');
    };
    draw();
  }

  /* ---------- יום כיפור ---------- */
  if (kind === 'kippur') {
    var data = JSON.parse($('[data-dates]').textContent), city = $('[data-g71-city]');
    var now = new Date(), next = null;
    data.some(function (d) { if (new Date(d.date + 'T23:59:00') >= now) { next = d; return true; } return false; });
    var heb = function (iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
    var show = function () {
      if (!next) { $('[data-next]').textContent = ''; return; }
      var t = next.times[city.value];
      var days = Math.round((new Date(next.date + 'T12:00:00') - new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)) / 864e5);
      $('[data-next]').textContent = 'Prochain Yom Kippour : ' + heb(next.date);
      $('[data-left]').textContent = days > 1 ? 'Encore ' + days + ' jours' : days === 1 ? 'Demain !' : 'C\'est aujourd\'hui. Gmar hatima tova';
      $('[data-times]').textContent = city.options[city.selectedIndex].text + ' : début du jeûne la veille à ' + t[0] + ', fin du jeûne à ' + t[1];
    };
    city.addEventListener('change', show); show();
  }

  /* ---------- דומינו ---------- */
  if (kind === 'domino') {
    var hand, cpu, pile, line, ends, turn, over, score = { me: 0, cpu: 0 };
    var dots = ['⁰', '1', '2', '3', '4', '5', '6'];
    var label = function (t) { return t[0] + '|' + t[1]; };
    var fits = function (t) { return !ends || t[0] === ends[0] || t[1] === ends[0] || t[0] === ends[1] || t[1] === ends[1]; };
    var place = function (t) {
      if (!ends) { line = [t.slice()]; ends = [t[0], t[1]]; return; }
      if (t[1] === ends[0]) { line.unshift([t[0], t[1]]); ends[0] = t[0]; }
      else if (t[0] === ends[0]) { line.unshift([t[1], t[0]]); ends[0] = t[1]; }
      else if (t[0] === ends[1]) { line.push([t[0], t[1]]); ends[1] = t[1]; }
      else { line.push([t[1], t[0]]); ends[1] = t[0]; }
    };
    var sum = function (h) { return h.reduce(function (a, t) { return a + t[0] + t[1]; }, 0); };
    var render = function (msg) {
      $('[data-line]').innerHTML = line.map(function (t) { return '<span>' + label(t) + '</span>'; }).join('');
      var box = $('[data-hand]'); box.innerHTML = '';
      hand.forEach(function (t, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'g71-tile' + (!over && turn === 'me' && fits(t) ? ' ok' : '');
        b.textContent = label(t); b.disabled = over || turn !== 'me' || !fits(t);
        b.setAttribute('aria-label', 'Domino ' + t[0] + ' et' + t[1]);
        b.onclick = function () { hand.splice(i, 1); place(t); after('me'); };
        box.appendChild(b);
      });
      $('[data-g71-draw]').disabled = over || turn !== 'me' || hand.some(fits) || !pile.length;
      $('[data-g71-pass]').disabled = over || turn !== 'me' || hand.some(fits) || pile.length > 0;
      $('[data-info]').textContent = 'Pour l\'ordinateur : ' + cpu.length + ' dominos · pioche : ' + pile.length + ' · victoires : vous ' + score.me + ', ordinateur ' + score.cpu;
      if (msg) status(msg);
    };
    var finish = function (w, why) {
      over = true; if (w) score[w]++;
      render(why);
    };
    var blocked = function () { return !pile.length && !hand.some(fits) && !cpu.some(fits); };
    var after = function (who) {
      if (who === 'me' && !hand.length) return finish('me', 'Gagné ! Vous avez posé tous vos dominos. 🎉');
      if (who === 'cpu' && !cpu.length) return finish('cpu', 'L\'ordinateur a fini le premier. Réessayez.');
      if (blocked()) {
        var a = sum(hand), b = sum(cpu);
        return finish(a < b ? 'me' : b < a ? 'cpu' : null, 'Le jeu est bloqué. Points restants : vous ' + a + ', ordinateur ' + b + '. ' + (a < b ? 'Vous avez gagné !' : b < a ? 'L\'ordinateur a gagné.' : 'Égalité.'));
      }
      if (who === 'me') { turn = 'cpu'; render('L\'ordinateur réfléchit…'); setTimeout(cpuMove, 700); }
      else { turn = 'me'; render(hand.some(fits) ? 'À vous : choisissez un domino surligné.' : pile.length ? 'Aucun domino ne convient. Piochez.' : 'Aucun domino ne convient et la pioche est vide. Passez.'); }
    };
    var cpuMove = function () {
      while (!cpu.some(fits) && pile.length) cpu.push(pile.pop());
      var can = cpu.filter(fits).sort(function (a, b) { return (b[0] + b[1] + (b[0] === b[1] ? 7 : 0)) - (a[0] + a[1] + (a[0] === a[1] ? 7 : 0)); });
      if (can.length) { cpu.splice(cpu.indexOf(can[0]), 1); place(can[0]); }
      after('cpu');
    };
    var start = function () {
      var all = [];
      for (var i = 0; i <= 6; i++) for (var j = i; j <= 6; j++) all.push([i, j]);
      for (var k = all.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)); var x = all[k]; all[k] = all[r]; all[r] = x; }
      hand = all.splice(0, 7); cpu = all.splice(0, 7); pile = all; line = []; ends = null; over = false; turn = 'me';
      render('Nouvelle partie. Vous commencez : choisissez un domino.');
    };
    $('[data-g71-new]').onclick = start;
    $('[data-g71-draw]').onclick = function () { hand.push(pile.pop()); render(hand.some(fits) ? 'À vous : choisissez un domino surligné.' : pile.length ? 'Toujours rien. Piochez encore.' : 'La pioche est vide. Passez.'); };
    $('[data-g71-pass]').onclick = function () { after('me'); };
    start();
  }

  /* ---------- מתכון לחלה ---------- */
  if (kind === 'challah') {
    var kg = $('[data-g71-kg]'), flour = $('[data-g71-flour]');
    var calc = function () {
      var k = Math.max(0.25, Math.min(10, parseFloat(kg.value) || 1));
      var r = function (x) { return Math.round(x * k); };
      var full = flour.value === 'full';
      var rows = [['Farine', (Math.round(k * 1000)) + ' g'], ['Eau tiède', r(full ? 640 : 560) + ' ml'], ['Levure sèche', r(11) + ' g'],
        ['Sucre', r(80) + ' g'], ['Huile', r(100) + ' ml'], ['Sel', r(16) + ' g'], ['Œufs (dans la pâte)', Math.max(1, Math.round(k * 2))], ['Hallot de taille moyenne', Math.max(1, Math.round(k * 2.5))]];
      $('[data-rows]').innerHTML = rows.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('');
      var lo = full ? 1.45 : 1.25, hi = full ? 1.65 : 1.55;
      $('[data-hafrasha]').textContent = k >= hi ? 'Prélèvement : oui, avec bénédiction.' : k >= lo ? 'Prélèvement : on prélève sans bénédiction.' : 'Prélèvement : pas pour cette quantité.';
    };
    kg.addEventListener('input', calc); flour.addEventListener('change', calc); calc();
  }

  /* ---------- נגזרות ---------- */
  if (kind === 'deriv') {
    var FN = ['sin', 'cos', 'tan', 'ln', 'log', 'sqrt', 'exp'];
    var num = function (v) { return { t: 'n', v: v }; };
    var op = function (o, a, b) { return { t: o, a: a, b: b }; };
    var fn = function (f, a) { return { t: 'f', f: f, a: a }; };
    var X = { t: 'x' };
    var parse = function (s) {
      s = s.replace(/\s+/g, '').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/²/g, '^2').replace(/³/g, '^3').replace(/·|×/g, '*').replace(/−/g, '-').toLowerCase();
      if (!s) throw 'Écrivez une fonction de x.';
      var i = 0, peek = function () { return s[i]; };
      var expr = function () { var a = term(); while (peek() === '+' || peek() === '-') { var o = s[i++]; a = op(o, a, term()); } return a; };
      var term = function () {
        var a = unary();
        for (;;) {
          if (peek() === '*' || peek() === '/') { var o = s[i++]; a = op(o, a, unary()); }
          else if (peek() && /[0-9a-z(.]/.test(peek())) a = op('*', a, power());
          else return a;
        }
      };
      var unary = function () { if (peek() === '-') { i++; return op('*', num(-1), unary()); } if (peek() === '+') i++; return power(); };
      var power = function () { var a = atom(); if (peek() === '^') { i++; return op('^', a, unary()); } return a; };
      var atom = function () {
        var m = /^\d*\.?\d+/.exec(s.slice(i));
        if (m) { i += m[0].length; return num(parseFloat(m[0])); }
        if (peek() === '(') { i++; var e = expr(); if (s[i++] !== ')') throw 'Il manque une parenthèse fermante.'; return e; }
        for (var k = 0; k < FN.length; k++) if (s.substr(i, FN[k].length) === FN[k]) {
          i += FN[k].length;
          var arg = peek() === '(' ? atom() : power();
          return fn(FN[k], arg);
        }
        if (s.substr(i, 2) === 'pi') { i += 2; return { t: 'c', n: 'π' }; }
        if (peek() === 'x') { i++; return X; }
        if (peek() === 'e') { i++; return { t: 'c', n: 'e' }; }
        throw 'Expression non comprise près de "' + (s.slice(i, i + 4) || 'fin de ligne') + '".';
      };
      var out = expr();
      if (i < s.length) throw 'Expression non comprise près de "' + s.slice(i, i + 4) + '".';
      return out;
    };
    var hasX = function (e) { return e.t === 'x' || (e.a ? hasX(e.a) : false) || (e.b ? hasX(e.b) : false); };
    var is = function (e, v) { return e.t === 'n' && e.v === v; };
    var simp = function (e) {
      if (e.t === 'f') return fn(e.f, simp(e.a));
      if (!e.a) return e;
      var a = simp(e.a), b = simp(e.b), o = e.t;
      if (a.t === 'n' && b.t === 'n') {
        var v = o === '+' ? a.v + b.v : o === '-' ? a.v - b.v : o === '*' ? a.v * b.v : o === '/' ? a.v / b.v : Math.pow(a.v, b.v);
        if (isFinite(v) && Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9) return num(v);
      }
      if (o === '+') { if (is(a, 0)) return b; if (is(b, 0)) return a; }
      if (o === '-') { if (is(b, 0)) return a; if (is(a, 0)) return simp(op('*', num(-1), b)); }
      if (o === '*') {
        if (is(a, 0) || is(b, 0)) return num(0);
        if (is(a, 1)) return b; if (is(b, 1)) return a;
        if (b.t === 'n') { var t = a; a = b; b = t; }
        if (a.t === 'n' && b.t === '*' && b.a.t === 'n') return simp(op('*', num(a.v * b.a.v), b.b));
        if (b.t === '/' && is(b.a, 1)) return op('/', a, b.b);
      }
      if (o === '/') { if (is(a, 0)) return num(0); if (is(b, 1)) return a; }
      if (o === '^') { if (is(b, 1)) return a; if (is(b, 0)) return num(1); }
      return op(o, a, b);
    };
    var prec = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
    var str = function (e) {
      if (e.t === 'n') return String(Math.round(e.v * 1000) / 1000);
      if (e.t === 'x') return 'x';
      if (e.t === 'c') return e.n;
      if (e.t === 'f') return (e.f === 'sqrt' ? '√' : e.f) + '(' + str(e.a) + ')';
      var p = prec[e.t];
      var w = function (c, right) {
        var s = str(c), cp = prec[c.t] || (c.t === 'n' && c.v < 0 ? 1 : 9);
        return cp < p || (cp === p && (right ? e.t === '-' || e.t === '/' || e.t === '^' : e.t === '^')) ? '(' + s + ')' : s;
      };
      if (e.t === '*') {
        if (is(e.a, -1)) return '-' + w(e.b, true);
        if (e.a.t === 'n' && (e.b.t === 'x' || e.b.t === 'f' || (e.b.t === '^' && e.b.a.t === 'x'))) return str(e.a) + str(e.b);
        return w(e.a) + '·' + w(e.b);
      }
      return w(e.a) + (e.t === '^' ? '^' : ' ' + e.t + ' ') + w(e.b, true);
    };
    var rules;
    var use = function (r) { if (rules.indexOf(r) < 0) rules.push(r); };
    var d = function (e) {
      if (!hasX(e)) { use('La dérivée d\'une constante est 0.'); return num(0); }
      var a = e.a, b = e.b;
      if (e.t === 'x') { use('La dérivée de x est 1.'); return num(1); }
      if (e.t === '+' || e.t === '-') { use('Dérivée d\'une somme ou d\'une différence : on dérive chaque terme séparément.'); return op(e.t, d(a), d(b)); }
      if (e.t === '*') {
        if (!hasX(a)) { use('Constante fois fonction : la constante reste.'); return op('*', a, d(b)); }
        if (!hasX(b)) { use('Constante fois fonction : la constante reste.'); return op('*', b, d(a)); }
        use('Règle du produit : (u·v)′ = u′·v + u·v′'); return op('+', op('*', d(a), b), op('*', a, d(b)));
      }
      if (e.t === '/') {
        if (!hasX(b)) { use('Division par une constante : on dérive le numérateur et on divise par la constante.'); return op('/', d(a), b); }
        use('Règle du quotient : (u/v)′ = (u′·v − u·v′) / v²');
        return op('/', op('-', op('*', d(a), b), op('*', a, d(b))), op('^', b, num(2)));
      }
      if (e.t === '^') {
        if (!hasX(b)) {
          use('Règle de la puissance : (uⁿ)′ = n·uⁿ⁻¹·u′');
          var n1 = simp(op('-', b, num(1)));
          return op('*', op('*', b, op('^', a, n1)), d(a));
        }
        if (!hasX(a)) {
          use('Fonction exponentielle : (aᵘ)′ = aᵘ·ln(a)·u′');
          var base = a.t === 'c' && a.n === 'e' ? num(1) : fn('ln', a);
          return op('*', op('*', e, base), d(b));
        }
        use('Base et exposant dépendent de x : dérivation logarithmique.');
        return op('*', e, op('+', op('*', d(b), fn('ln', a)), op('/', op('*', b, d(a)), a)));
      }
      var u = d(a);
      if (e.f !== 'x' && a.t !== 'x') use('Règle de la chaîne : on dérive la fonction extérieure et on multiplie par la dérivée intérieure.');
      if (e.f === 'sin') { use('(sin u)′ = cos u · u′'); return op('*', fn('cos', a), u); }
      if (e.f === 'cos') { use('(cos u)′ = −sin u · u′'); return op('*', num(-1), op('*', fn('sin', a), u)); }
      if (e.f === 'tan') { use('(tan u)′ = u′ / cos²u'); return op('/', u, op('^', fn('cos', a), num(2))); }
      if (e.f === 'ln') { use('(ln u)′ = u′ / u'); return op('/', u, a); }
      if (e.f === 'log') { use('(log u)′ = u′ / (u · ln 10), logarithme en base 10'); return op('/', u, op('*', a, fn('ln', num(10)))); }
      if (e.f === 'sqrt') { use('(√u)′ = u′ / (2√u)'); return op('/', u, op('*', num(2), fn('sqrt', a))); }
      use('(eᵘ)′ = eᵘ · u′'); return op('*', fn('exp', a), u);
    };
    var inp = $('[data-g71-f]');
    var run = function () {
      rules = [];
      try {
        var f = simp(parse(inp.value)), r = simp(d(f));
        $('[data-out]').textContent = "f′(x) = " + str(r);
        $('[data-f]').textContent = 'f(x) = ' + str(f);
        $('[data-rules]').innerHTML = rules.map(function (x) { var li = document.createElement('li'); li.textContent = x; return li.outerHTML; }).join('');
        status('');
      } catch (e) {
        $('[data-out]').textContent = ''; $('[data-f]').textContent = ''; $('[data-rules]').innerHTML = '';
        status(typeof e === 'string' ? e : 'Calcul impossible. Vérifiez la saisie.');
      }
    };
    $('[data-g71-go]').onclick = run;
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') run(); });
    $$('[data-g71-ex]').forEach(function (b) { b.onclick = function () { inp.value = b.getAttribute('data-g71-ex'); run(); }; });
    run();
  }
})();
