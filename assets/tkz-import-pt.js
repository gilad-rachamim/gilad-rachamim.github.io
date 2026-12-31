// ניהול תקציב: זיהויים בייבוא (תשלומים, חיובי אשראי), מנויים והתייקרויות, כללי סיווג וכפולים.
// כל זיהוי אוטומטי מוצג לאישור, ואפשר לבטל.
(function () {
  'use strict';
  var T = window.TKZ; if (!T) return;
  var H = T.H, esc = T.esc, num = T.num, ils = T.ils, key = T.nameKey;
  var CARD = /ישראכרט|כרטיסי? ?אשראי|(^|\s)כאל(\s|$)|ויזה כ|מקס איט|לאומי קארד|מסטרקארד|אמריקן אקספרס|isracard|visa cal|max it/i;
  function instOf(x) {
    var m = (x.n + ' ' + (x.note || '')).match(/תשלו[םמ][^\d]{0,8}(\d{1,3})\s*(?:מתוך|מ-|מ |\/)\s*(\d{1,3})/);
    if (!m) return null;
    var k = +m[1], n = +m[2];
    return k >= 1 && n >= 2 && k <= n && n <= 120 ? { k: k, n: n } : null;
  }
  function baseName(n) { return String(n).replace(/[\s\-–(]*תשלו[םמ][^\d]{0,8}\d+\s*(?:מתוך|מ-|מ |\/)\s*\d+\)?/, '').trim() || n; }

  H.rows.push({
    prep: function (list) { list.forEach(function (x) { x.ip = x.t === 'out' ? instOf(x) : null; x.card = x.t === 'out' && CARD.test(x.n); }); },
    html: function (list) {
      var ins = list.filter(function (x) { return x.ip && !x.dup; }), cards = list.filter(function (x) { return x.card && !x.dup; });
      var h = '';
      if (ins.length) h += '<label class="tkz-check"><input type="checkbox" id="tkz-im-inst" checked> Encontramos ' + ins.length + ' cobranças de parcelamento (' + esc(baseName(ins[0].n)) + ' ' + ins[0].ip.k + ' de ' + ins[0].ip.n + (ins.length > 1 ? ' e mais' : '') + '). Acompanhar as parcelas restantes</label>';
      if (cards.length) h += '<label class="tkz-check"><input type="checkbox" id="tkz-im-card"> ' + cards.length + ' lançamentos parecem a cobrança mensal do cartão de crédito (' + esc(cards[0].n) + '). Se você também está importando a fatura do cartão, marque esta opção para não contar duas vezes</label>';
      return h;
    },
    apply: function (got, dlg) {
      var S = T.S(), made = [];
      var ci = dlg.querySelector('#tkz-im-card'), ii = dlg.querySelector('#tkz-im-inst');
      if (ci && ci.checked) got.forEach(function (x) { if (x.card) x.rec.skip = 1; });
      if (ii && ii.checked) got.forEach(function (x) {
        if (!x.ip) return;
        var name = baseName(x.n), first = T.addM(T.per(x.d), 1 - x.ip.k);
        var p = S.inst.filter(function (q) { return key(q.n) === key(name) && Math.round(num(q.count)) === x.ip.n && q.first === first && Math.abs(num(q.total) / x.ip.n - x.a) < 2; })[0];
        if (!p) { p = { id: T.uid(), n: name, total: String(T.r2(x.a * x.ip.n)), count: String(x.ip.n), first: first, day: String(+x.d.slice(8)) }; S.inst.push(p); made.push(p.id); }
        x.rec.inst = p.id;
      });
      return function () { var s = T.S(); s.inst = s.inst.filter(function (p) { return made.indexOf(p.id) < 0; }); };
    }
  });

  // ---------- מנויים והוראות קבע מתוך ההוצאות ----------
  function groups() {
    var S = T.S(), g = {};
    S.tx.forEach(function (t) { if (t.t === 'in' || t.inst || t.parts || !t.n) return; (g[key(t.n)] = g[key(t.n)] || []).push(t); });
    return g;
  }
  function median(a) { var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }
  function detect() {
    var S = T.S(), g = groups(), subs = [], ups = [];
    Object.keys(g).forEach(function (k) {
      var by = {}; g[k].forEach(function (t) { var m = T.per(t.d); (by[m] = by[m] || []).push(t); });
      var ms = Object.keys(by).sort();
      // פעם אחת בחודש, בלפחות 3 חודשים (או 2 עם אותו סכום בדיוק), וחדש מספיק
      if (ms.length < 2 || ms.some(function (m) { return by[m].length > 1; }) || T.monthsBetween(ms[ms.length - 1], T.nowM()) > 2) return;
      var am = ms.map(function (m) { return num(by[m][0].a); }), last = am[am.length - 1], prev = am[am.length - 2], med = median(am);
      var steady = am.every(function (v) { return Math.abs(v - med) <= med * 0.25; });
      if (!steady || (ms.length < 3 && last !== prev)) return;
      var days = ms.map(function (m) { return +by[m][0].d.slice(8); });
      if (days.some(function (d) { return Math.abs(d - median(days)) > 5; })) return;
      var name = by[ms[ms.length - 1]][0].n;
      var fx = S.fix.filter(function (f) { return (f.match || key(f.n)) === k; })[0];
      if (last - prev >= 2 && last > prev * 1.03 && !S.seen['up:' + k + ':' + last]) ups.push({ k: k, n: name, a: last, p: prev, fx: fx });
      if (!fx && !S.seen['sub:' + k]) subs.push({ k: k, n: name, a: last, day: median(days), times: ms.length });
    });
    return { subs: subs.slice(0, 5), ups: ups.slice(0, 5) };
  }
  function dups() {
    var S = T.S(), seen = {}, out = [];
    S.tx.forEach(function (t) { var k = t.d + '|' + num(t.a) + '|' + key(t.n); if (t.n && seen[k] && !S.seen['dup:' + t.id]) out.push(t); seen[k] = 1; });
    return out;
  }
  H.views.push({
    tab: 'home', order: 20, html: function () {
      if (T.isDemo() || T.month() !== T.nowM()) return '';
      var d = detect(), dp = dups(), h = '';
      if (d.ups.length) h += '<div class="tkz-card"><h2>📈 Aumentos de preço</h2>' + d.ups.map(function (u) { return '<div class="tkz-kv"><span>' + esc(u.n) + ': de ' + ils(u.p, true) + ' Para ' + ils(u.a, true) + '</span><button type="button" class="tkz-link" data-act="upok" data-v="' + esc(u.k + ':' + u.a) + '">Entendi</button></div>'; }).join('') + '</div>';
      if (d.subs.length) h += '<div class="tkz-card"><h2>🔁 Parece uma cobrança recorrente</h2><p class="tkz-hint">Se for, vamos passá-la para "Fixas" para você saber com antecedência que ela vai chegar.</p>' + d.subs.map(function (s) {
        return '<div class="tkz-kv"><span><b>' + esc(s.n) + '</b> · ' + ils(s.a, true) + ' por mês, por volta do dia ' + s.day + '</span><span><button type="button" class="tkz-link" data-act="subyes" data-v="' + esc(s.k) + '" style="display:inline-block">Sim, é fixa</button> <button type="button" class="tkz-link" data-act="subno" data-v="' + esc(s.k) + '" style="display:inline-block">Não</button></span></div>';
      }).join('') + '</div>';
      if (dp.length) h += '<div class="tkz-card"><h2>👯 ' + (dp.length === 1 ? 'Um registro parece duplicado' : dp.length + ' registros parecem duplicados') + '</h2>' + dp.slice(0, 4).map(function (t) { return '<div class="tkz-kv"><span>' + esc(t.n) + ' · <bdi dir="ltr">' + T.dShort(t.d) + '</bdi></span><b>' + ils(num(t.a), true) + '</b></div>'; }).join('') + '<div class="tkz-actions"><button type="button" class="btn btn-line" data-act="dupdel">Excluir duplicados</button><button type="button" class="btn btn-line" data-act="dupkeep">Não são duplicados</button></div></div>';
      return h;
    }
  });
  function undoable(msg, change) {
    var S = T.S(), before = JSON.stringify(S);
    change(S); T.save(); T.draw();
    T.toast(msg, function () { T.setState(T.normalize(JSON.parse(before))); });
  }
  T.undoable = undoable;
  H.actions.subyes = function (b, item, k) {
    var s = detect().subs.filter(function (x) { return x.k === k; })[0]; if (!s) return;
    undoable('Adicionada às despesas fixas ✓', function (S) {
      S.fix.push({ id: T.uid(), n: s.n, a: String(s.a), day: String(s.day), match: k });
      S.tx.forEach(function (t) { if (key(t.n) === k && T.per(t.d) >= T.nowM()) t.fixed = 1; });
    });
  };
  H.actions.subno = function (b, item, k) { undoable('Não vamos sugerir isso de novo', function (S) { S.seen['sub:' + k] = 1; }); };
  H.actions.upok = function (b, item, v) {
    undoable('Marcado ✓', function (S) {
      S.seen['up:' + v] = 1;
      var i = v.lastIndexOf(':'), k = v.slice(0, i);
      S.fix.forEach(function (f) { if (f.match === k) f.a = v.slice(i + 1); });
    });
  };
  H.actions.dupdel = function () { var ids = dups().map(function (t) { return t.id; }); undoable('Duplicados excluídos', function (S) { S.tx = S.tx.filter(function (t) { return ids.indexOf(t.id) < 0; }); }); };
  H.actions.dupkeep = function () { var list = dups(); undoable('Ok, vou manter', function (S) { list.forEach(function (t) { S.seen['dup:' + t.id] = 1; }); }); };
  // חיוב שמתאים להוצאה קבועה שזוהתה לא נספר פעמיים
  H.form.push({
    html: function () { return ''; },
    save: function (rec) { if (rec.t === 'out' && rec.n && T.S().fix.some(function (f) { return f.match === key(rec.n); })) rec.fixed = 1; }
  });

  // ---------- כללי סיווג ----------
  H.mods.push({ id: 'rules', name: 'Regras de categorização', desc: 'Se o nome do estabelecimento contiver… coloque na categoria…', has: function (S) { return S.rules.length > 0 || S.tx.length > 10; } });
  H.protos.rules = function () { return { q: '', c: 'food' }; };
  H.views.push({
    tab: 'more', order: 10, mod: 'rules', html: function () {
      var S = T.S();
      return T.sec('rules', '🏷️ Regras de categorização', S.rules.length ? S.rules.length + ' regras' : 'Deixe a ferramenta lembrar sozinha',
        '<p class="tkz-hint">Qualquer cobrança cujo nome do estabelecimento contenha essas palavras vai para a categoria escolhida.</p>' + S.rules.map(function (r, i) {
          return '<div class="tkz-item" data-id="' + esc(r.id) + '"><div class="tkz-cols">' + T.field('Se o nome do estabelecimento contiver', 'rules', 'q', r.q) + '<label class="tkz-field"><span>Colocar na categoria</span><select data-g="rules" data-k="c">' + S.cats.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === r.c ? ' selected' : '') + '>' + esc(c.n) + '</option>'; }).join('') + '</select></label></div><button type="button" class="tkz-link" data-act="del" data-g="rules">Excluir regra</button></div>';
        }).join('') + '<div class="tkz-stack"><button type="button" class="btn btn-line" data-act="new" data-g="rules">+ Nova regra</button>' + (S.rules.length ? '<button type="button" class="btn btn-line" data-act="applyrules">Aplicar também às despesas já registradas</button>' : '') + '</div>');
    }
  });
  H.actions.applyrules = function () {
    var n = 0;
    undoable('Regras aplicadas ✓', function (S) {
      S.tx.forEach(function (t) { S.rules.some(function (r) { if (r.q && String(t.n).toLowerCase().indexOf(r.q.toLowerCase()) > -1) { if (t.c !== r.c) { t.c = r.c; n++; } return true; } return false; }); });
    });
  };
})();
