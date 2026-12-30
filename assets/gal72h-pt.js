(function () {
  var root = document.querySelector('[data-g72]');
  if (!root) return;
  var kind = root.getAttribute('data-g72');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var status = function (t) { var e = $('[data-status]'); if (e) e.textContent = t; };
  var data = function () { return JSON.parse($('script[data-json]').textContent); };
  var rnd = function (n) { return Math.floor(Math.random() * n); };
  var shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ---------- משחקי חברה ---------- */
  if (kind === 'games') {
    var G = data(), num = $('[data-g72-n]'), age = $('[data-g72-age]'), gear = $('[data-g72-gear]'), list = $('[data-list]');
    var match = function () {
      var n = +num.value || 4, a = +age.value, g = gear.value;
      return G.filter(function (x) { return n >= x[1] && n <= x[2] && a >= x[3] && (g === 'all' || x[4] === g); });
    };
    var show = function (items, head) {
      list.textContent = '';
      items.forEach(function (x) {
        var c = el('p', 'g72-item');
        c.appendChild(el('b', '', x[0]));
        c.appendChild(document.createTextNode(' · ' + x[1] + ' a ' + x[2] + ' jogadores, idades ' + x[3] + '. ' + x[5]));
        list.appendChild(c);
      });
      status(head);
    };
    var all = function () { var m = match(); show(m, m.length === 1 ? 'Encontrado um jogo correspondente.' : m.length ? 'Encontrados ' + m.length + ' jogos correspondentes.' : 'Nenhum jogo encontrado. Tente outra idade ou número.'); };
    $('[data-g72-find]').addEventListener('click', all);
    $('[data-g72-random]').addEventListener('click', function () {
      var m = match();
      if (m.length) show([m[rnd(m.length)]], 'Escolhemos um jogo para você:'); else all();
    });
  }

  /* ---------- בניינים ---------- */
  if (kind === 'binyanim') {
    var B = data(), verbs = [];
    Object.keys(B.verbs).forEach(function (k) { B.verbs[k].split(' ').forEach(function (v) { verbs.push([v, k]); }); });
    var cur, right = 0, total = 0, done = false;
    var q = $('[data-q]'), opts = $('[data-opts]');
    var next = function () {
      var prev = cur;
      do { cur = verbs[rnd(verbs.length)]; } while (prev && cur[0] === prev[0]);
      done = false; q.textContent = cur[0];
      $$('[data-g72-b]').forEach(function (b) { b.disabled = false; b.setAttribute('aria-pressed', 'false'); });
      status('A que binyan pertence o verbo?');
    };
    opts.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-g72-b]');
      if (!b || done) return;
      done = true; total++;
      var ok = b.getAttribute('data-g72-b') === cur[1];
      if (ok) right++;
      b.setAttribute('aria-pressed', 'true');
      status((ok ? 'Correto! ' : 'Não. ') + '"' + cur[0] + '" está no binyan ' + cur[1] + '. Vocalizado: ' + right + ' de ' + total + '.');
    });
    $('[data-g72-next]').addEventListener('click', next);
    var sel = $('[data-g72-root]'), rows = $('[data-rows]');
    var fill = function () {
      rows.textContent = '';
      B.roots[sel.value].forEach(function (f, i) {
        var tr = el('tr'); tr.appendChild(el('th', '', B.order[i])); tr.appendChild(el('td', '', f || 'Nenhuma forma aceita')); rows.appendChild(tr);
      });
    };
    sel.addEventListener('change', fill); fill(); next();
  }

  /* ---------- טריוויה לילדים ---------- */
  if (kind === 'kids') {
    var K = data(), lv = $('[data-g72-level]'), deck = [], i = 0, score = 0, cur2, answered;
    var qq = $('[data-q]'), box = $('[data-opts]'), nx = $('[data-g72-next]');
    var ask = function () {
      if (i >= deck.length) {
        qq.textContent = 'Terminou! ' + score + ' de ' + deck.length; box.textContent = '';
        status(score > deck.length * 0.8 ? 'Ótimo trabalho, campeões!' : 'Muito bem! Tente de novo e melhore.'); nx.textContent = 'Nova rodada'; return;
      }
      cur2 = deck[i]; answered = false; qq.textContent = cur2[0]; box.textContent = '';
      shuffle(cur2[1]).forEach(function (a) { var b = el('button', 'g72-b', a); b.type = 'button'; b.setAttribute('data-g72-a', a); box.appendChild(b); });
      status('Pergunta ' + (i + 1) + ' de ' + deck.length); nx.textContent = 'Próxima pergunta';
    };
    var start = function () { deck = shuffle(K[lv.value]).slice(0, 10); i = 0; score = 0; ask(); };
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-g72-a]');
      if (!b || answered) return;
      answered = true;
      var ok = b.getAttribute('data-g72-a') === cur2[1][0];
      if (ok) score++;
      b.setAttribute('aria-pressed', 'true');
      status(ok ? 'Correto! 🎉' : 'A resposta correta: ' + cur2[1][0]);
    });
    nx.addEventListener('click', function () { if (i >= deck.length) return start(); i++; ask(); });
    lv.addEventListener('change', start); start();
  }

  /* ---------- רעיונות למתנה ---------- */
  if (kind === 'gifts') {
    var W = data(), who = $('[data-g72-who]'), budget = $('[data-g72-budget]'), out = $('[data-list]'), pool = [], last = '';
    var roll = function () {
      var key = who.value + budget.value;
      if (key !== last || !pool.length) {
        last = key;
        pool = shuffle(W.filter(function (g) { return g[1].split(' ').indexOf(who.value) >= 0 && (budget.value === '0' || String(g[2]) === budget.value); }));
      }
      out.textContent = '';
      var pick = pool.splice(0, 3);
      pick.forEach(function (g) { out.appendChild(el('p', 'g72-item', g[0] + ' · ' + ['Até 50 ₪', 'De 50 a 150 ₪', 'Acima de 150 ₪'][g[2] - 1])); });
      status(pick.length ? 'Aqui estão ' + pick.length + ' ideias. Clique de novo para mais.' : 'Nenhuma ideia nesse orçamento. Escolha outro.');
    };
    $('[data-g72-go]').addEventListener('click', roll);
    $('[data-g72-copy]').addEventListener('click', function () {
      var t = $$('[data-list] p').map(function (p) { return '• ' + p.textContent; }).join('\n');
      if (!t) { status('Primeiro clique em "Me dê ideias".'); return; }
      var fail = function () { status('Não foi possível copiar. Selecione o texto e copie.'); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { status('Ideias copiadas.'); }, fail); else fail();
    });
  }

  /* ---------- יום הולדת עברי ---------- */
  if (kind === 'hbd') {
    var opt = { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' };
    var en = new Intl.DateTimeFormat('en-u-ca-hebrew', opt), he = new Intl.DateTimeFormat('he-u-ca-hebrew', opt);
    var parts = function (d) {
      var o = {};
      en.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
      return { d: +o.day, m: o.month, y: +(o.year || o.relatedYear) };
    };
    var DAY = 864e5;
    var GEM = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30'];
    var month = function (d) { return he.formatToParts(d).filter(function (p) { return p.type === 'month'; })[0].value; };
    var yearName = function (y) {
      var v = y % 1000, s = '', H = [[400, 'Tav'], [300, 'Shin'], [200, 'R'], [100, 'Qof']];
      H.forEach(function (h) { while (v >= h[0]) { s += h[1]; v -= h[0]; } });
      if (v === 15) s += '15'; else if (v === 16) s += '16'; else { s += ['', 'Y', 'Kaf', 'Lamed', 'Mem', 'Nun', 'Samech', 'Ayin', 'Pe', 'Tsadi'][Math.floor(v / 10)] + ['', 'A', 'Bet', 'Gimel', 'Dalet', 'H', 'e o', 'Zayin', 'Chet', 'Tet'][v % 10]; }
      return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳';
    };
    var hdate = function (d) { var p = parts(d); return GEM[p.d] + ' de ' + month(d) + ' ' + yearName(p.y); };
    var greg = function (d) { return d.getUTCDate() + '.' + (d.getUTCMonth() + 1) + '.' + d.getUTCFullYear(); };
    var wd = function (d) { return ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Shabat'][d.getUTCDay()]; };
    /* כל ימי השנה העברית y */
    var yearDays = function (y) {
      var start = Date.UTC(y - 3761, 7, 15, 12), out = [];
      for (var t = start; t < start + 460 * DAY; t += DAY) { var p = parts(new Date(t)); if (p.y === y) out.push({ t: t, p: p }); else if (p.y > y) break; }
      return out;
    };
    var adar = function (m) { return /^Adar/.test(m); };
    var birthdayIn = function (y, b, leapBirth) {
      var days = yearDays(y), leap = days.some(function (x) { return x.p.m === 'Adar II'; });
      var m = b.m, d = b.d;
      if (adar(m)) {
        if (leap) m = (m === 'Adar I' && leapBirth) ? 'Adar I' : 'Adar II';
        else { if (m === 'Adar I' && d === 30) { m = 'Nisan'; d = 1; } else m = 'Adar'; }
      }
      for (var i = 0; i < days.length; i++) if (days[i].p.m === m && days[i].p.d === d) return new Date(days[i].t);
      /* ל׳ בחשוון או בכסלו בשנה חסרה: א׳ בחודש שאחריו */
      for (var j = 0; j < days.length; j++) if (days[j].p.m === m && days[j].p.d === d - 1) return new Date(days[j].t + DAY);
      return null;
    };
    var inp = $('[data-g72-date]'), eve = $('[data-g72-eve]'), rows = $('[data-rows]');
    var calc = function () {
      var v = inp.value;
      rows.textContent = ''; $('[data-out]').textContent = '';
      if (!v) { status('Escolha uma data de nascimento.'); return; }
      var born = new Date(v + 'T12:00:00Z');
      if (born.getUTCFullYear() < 1900 || born > new Date()) { status('Escolha uma data de nascimento entre 1900 e hoje.'); return; }
      if (eve.checked) born = new Date(born.getTime() + DAY);
      var b = parts(born), leapBirth = yearDays(b.y).some(function (x) { return x.p.m === 'Adar II'; });
      $('[data-out]').textContent = 'Você nasceu em ' + hdate(born);
      var now = new Date(); now = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12);
      var y = parts(new Date(now)).y, count = 0, note = '';
      for (; count < 10; y++) {
        var d = birthdayIn(y, b, leapBirth);
        if (!d || d.getTime() < now || y <= b.y) continue;
        var tr = el('tr');
        [String(y - b.y), greg(d), wd(d), yearName(y)].forEach(function (t) { tr.appendChild(el('td', '', t)); });
        rows.appendChild(tr);
        if (!count) note = d.getTime() === now ? 'Mazal tov! Hoje é o seu aniversário hebraico.' : 'Seu próximo aniversário hebraico: ' + wd(d) + ', ' + greg(d) + ', em ' + Math.round((d.getTime() - now) / DAY) + ' dias (começa na véspera à noite).';
        count++;
      }
      status(note);
    };
    $('[data-g72-go]').addEventListener('click', calc);
  }

  /* ---------- אינטגרלים ---------- */
  if (kind === 'integral') {
    var FN = ['sin', 'cos', 'tan', 'ln', 'log', 'sqrt', 'exp', 'abs'];
    var num = function (v) { return { t: 'n', v: v }; };
    var op = function (o, a, b) { return { t: o, a: a, b: b }; };
    var fn = function (f, a) { return { t: 'f', f: f, a: a }; };
    var X = { t: 'x' };
    var parse = function (s) {
      s = s.replace(/\s+/g, '').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/²/g, '^2').replace(/³/g, '^3').replace(/·|×/g, '*').replace(/−/g, '-').toLowerCase();
      if (!s) throw 'Digite uma função de x.';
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
        if (peek() === '(') { i++; var e = expr(); if (s[i++] !== ')') throw 'Falta um parêntese de fechamento.'; return e; }
        for (var k = 0; k < FN.length; k++) if (s.substr(i, FN[k].length) === FN[k]) {
          i += FN[k].length;
          var arg = peek() === '(' ? atom() : power();
          return fn(FN[k], arg);
        }
        if (s.substr(i, 2) === 'pi') { i += 2; return { t: 'c', n: 'π' }; }
        if (peek() === 'x') { i++; return X; }
        if (peek() === 'e') { i++; return { t: 'c', n: 'e' }; }
        throw 'Não conseguimos entender a expressão perto de "' + (s.slice(i, i + 4) || 'fim da linha') + '".';
      };
      var out = expr();
      if (i < s.length) throw 'Não conseguimos entender a expressão perto de "' + s.slice(i, i + 4) + '".';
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
      if (e.t === 'f') return e.f === 'abs' ? '|' + str(e.a) + '|' : (e.f === 'sqrt' ? '√' : e.f) + '(' + str(e.a) + ')';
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
    var ev = function (e, x) {
      if (e.t === 'n') return e.v;
      if (e.t === 'x') return x;
      if (e.t === 'c') return e.n === 'e' ? Math.E : Math.PI;
      if (e.t === 'f') {
        var u = ev(e.a, x);
        return { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, exp: Math.exp, abs: Math.abs }[e.f](u);
      }
      var a = ev(e.a, x), b = ev(e.b, x);
      return e.t === '+' ? a + b : e.t === '-' ? a - b : e.t === '*' ? a * b : e.t === '/' ? a / b : Math.pow(a, b);
    };
    var rules;
    var use = function (r) { if (rules.indexOf(r) < 0) rules.push(r); };
    /* מקדם של x כשהביטוי לינארי (ax+b), אחרת null */
    var slope = function (e) {
      if (!hasX(e)) return 0;
      if (e.t === 'x') return 1;
      var a = e.a, b = e.b, s;
      if (e.t === '+' || e.t === '-') { var p = slope(a), q = slope(b); return p === null || q === null ? null : e.t === '+' ? p + q : p - q; }
      if (e.t === '*') {
        if (!hasX(a)) { s = slope(b); return s === null ? null : ev(a, 0) * s; }
        if (!hasX(b)) { s = slope(a); return s === null ? null : ev(b, 0) * s; }
      }
      if (e.t === '/' && !hasX(b)) { s = slope(a); return s === null ? null : s / ev(b, 0); }
      return null;
    };
    var over = function (F, k) { if (k === 1) return F; use('Uma função de ax+b: divida o resultado por a.'); return op('/', F, num(k)); };
    var integ = function (e) {
      if (!hasX(e)) { use('∫c dx = c·x'); return op('*', e, X); }
      var a = e.a, b = e.b, k, F;
      if (e.t === '+' || e.t === '-') { use('Integral de uma soma: calcule cada termo separadamente.'); var l = integ(a), r = integ(b); return l && r ? op(e.t, l, r) : null; }
      if (e.t === 'x') { use('∫xⁿ dx = xⁿ⁺¹/(n+1)'); return op('/', op('^', X, num(2)), num(2)); }
      if (e.t === '*') {
        if (!hasX(a)) { use('Uma constante sai para fora da integral.'); F = integ(b); return F && op('*', a, F); }
        if (!hasX(b)) { use('Uma constante sai para fora da integral.'); F = integ(a); return F && op('*', b, F); }
        return null;
      }
      if (e.t === '/') {
        if (!hasX(b)) { F = integ(a); return F && op('/', F, b); }
        if (hasX(a)) return null;
        if (b.t === '^' && !hasX(b.b)) return integ(op('*', a, op('^', b.a, num(-ev(b.b, 0)))));
        k = slope(b); if (!k) return null;
        use('∫1/x dx = ln|x|');
        return op('*', a, over(fn('ln', fn('abs', b)), k));
      }
      if (e.t === '^') {
        if (!hasX(b)) {
          k = slope(a); if (!k) return null;
          var n = ev(b, 0);
          if (n === -1) { use('∫1/x dx = ln|x|'); return over(fn('ln', fn('abs', a)), k); }
          use('∫xⁿ dx = xⁿ⁺¹/(n+1)');
          return over(op('/', op('^', a, num(n + 1)), num(n + 1)), k);
        }
        if (!hasX(a)) {
          k = slope(b); if (!k) return null;
          use('∫aˣ dx = aˣ / ln a');
          return over(a.t === 'c' && a.n === 'e' ? e : op('/', e, fn('ln', a)), k);
        }
        return null;
      }
      k = slope(a); if (!k) return null;
      if (e.f === 'sin') { use('∫sin x dx = −cos x'); return over(op('*', num(-1), fn('cos', a)), k); }
      if (e.f === 'cos') { use('∫cos x dx = sin x'); return over(fn('sin', a), k); }
      if (e.f === 'exp') { use('∫eˣ dx = eˣ'); return over(e, k); }
      if (e.f === 'sqrt') { use('∫√x dx = (2/3)·x^1.5'); return over(op('*', num(2), op('/', op('^', a, num(1.5)), num(3))), k); }
      if (e.f === 'ln') { use('∫ln x dx = x·ln x − x'); return over(op('-', op('*', a, fn('ln', a)), a), k); }
      if (e.f === 'tan') { use('∫tan x dx = −ln|cos x|'); return over(op('*', num(-1), fn('ln', fn('abs', fn('cos', a)))), k); }
      return null;
    };
    var simpson = function (f, a, b) {
      var n = 2000, h = (b - a) / n, s = ev(f, a) + ev(f, b);
      for (var i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * ev(f, a + i * h);
      return s * h / 3;
    };
    var bound = function (s) { var v = ev(simp(parse(s)), NaN); if (!isFinite(v)) throw 'Os limites devem ser números.'; return v; };
    var run = function () {
      rules = [];
      var list = $('[data-rules]'), res = $('[data-out]'), def = $('[data-def]');
      list.textContent = ''; res.textContent = ''; def.textContent = '';
      try {
        var f = simp(parse($('[data-g72-f]').value)), F = integ(f);
        if (F) { res.textContent = '∫ = ' + str(simp(F)) + ' + C'; status('Esta é a primitiva. Confira: a derivada dela é f(x).'); }
        else { rules = []; status('Não há solução simbólica para esta expressão aqui. Você pode calcular uma integral definida com limites.'); }
        var a = $('[data-g72-a]').value.trim(), b = $('[data-g72-b]').value.trim();
        if (a && b) {
          var lo = bound(a), hi = bound(b), v = simpson(f, lo, hi), v2 = 0, m = 1000, h = (hi - lo) / m;
          for (var i = 0; i < m; i++) v2 += ev(f, lo + (i + 0.5) * h) * h;
          def.textContent = isFinite(v) && Math.abs(v - v2) <= 0.01 * Math.max(1, Math.abs(v)) ? 'Integral definida de ' + a + ' a ' + b + ' ≈ ' + (Math.round(v * 1e4) / 1e4) : 'A integral definida é indefinida ou não converge neste intervalo.';
        }
        rules.forEach(function (r) { list.appendChild(el('li', '', r)); });
      } catch (err) { status(typeof err === 'string' ? err : 'Não foi possível calcular. Confira o que você digitou.'); }
    };
    $('[data-g72-go]').addEventListener('click', run);
    $$('[data-g72-ex]').forEach(function (b) { b.addEventListener('click', function () { $('[data-g72-f]').value = b.getAttribute('data-g72-ex'); run(); }); });
    run();
  }
})();
