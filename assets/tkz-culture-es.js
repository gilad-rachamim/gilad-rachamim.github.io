// ניהול תקציב: מודולים לבית הישראלי. חגים לפי הלוח העברי, הכנסות עונתיות, גמ"ח והלוואות, מתנות בשמחות, החזרים, שווי נקי.
(function () {
  'use strict';
  var T = window.TKZ; if (!T) return;
  var H = T.H, esc = T.esc, num = T.num, ils = T.ils, sum = T.sum;
  function dt(d) { return '<bdi dir="ltr">' + (+d.slice(8)) + '.' + (+d.slice(5, 7)) + '.' + d.slice(0, 4) + '</bdi>'; }
  function field(label, g, k, v, type) { return '<label class="tkz-field"><span>' + label + '</span><input type="' + type + '" data-g="' + g + '" data-k="' + k + '" value="' + esc(v) + '"></label>'; }
  function sel(label, g, k, v, list) { return '<label class="tkz-field"><span>' + label + '</span><select data-g="' + g + '" data-k="' + k + '">' + list.map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function del(g) { return '<button type="button" class="tkz-link" data-act="del" data-g="' + g + '">Eliminar</button>'; }
  function add(g, label) { return '<button type="button" class="btn btn-line" data-act="new" data-g="' + g + '">' + label + '</button>'; }
  function item(r, body) { return '<div class="tkz-item" data-id="' + esc(r.id) + '">' + body + '</div>'; }
  var MONTHS = T.MON.map(function (n, i) { return [i + 1, n]; });

  H.mods.push({ id: 'holidays', name: 'Feriados y bein hazmanim', desc: 'Un presupuesto para cada fiesta del calendario hebreo, apartado con anticipación', has: function (S) { return Object.keys(S.flow).some(function (k) { return /^hol_/.test(k) && num(S.flow[k]); }); } });
  H.mods.push({ id: 'seasonal', name: 'Beneficios e ingresos de temporada', desc: 'Subsidio, pago de recuperación, decimotercer sueldo: incluidos en el pronóstico', has: function (S) { return S.seasonal.length > 0; } });
  H.mods.push({ id: 'loans', name: 'Gemaj y préstamos personales', desc: 'A quién le prestó, a quién le pidió prestado y cuándo devolver', has: function (S) { return S.loans.length > 0; } });
  H.mods.push({ id: 'gifts', name: 'Celebraciones y regalos', desc: 'Cuánto dimos y recibimos, persona por persona', has: function (S) { return S.gifts.length > 0; } });
  H.mods.push({ id: 'refunds', name: 'Dinero que está esperando', desc: 'Reembolsos, créditos y dinero que nos deben', has: function (S) { return S.refunds.length > 0; } });
  H.mods.push({ id: 'worth', name: 'Patrimonio neto', desc: 'Lo que tenemos menos lo que debemos', has: function (S) { return S.assets.length > 0; } });

  // ---------- חגים ----------
  var HOL = [['tishrei', 'Fiestas de Tishréi', 'Tishri', 1], ['chanuka', 'Janucá', 'Kislev', 25], ['purim', 'Purim', 'Adar', 14], ['pesach', 'Pésaj', 'Nisan', 15], ['shavuot', 'Shavuot', 'Sivan', 6], ['zmanim', 'Bein hazmanim / vacaciones', 'Av', 10]];
  var dates = null;
  function holDates() {
    if (dates) return dates;
    dates = {};
    try {
      var f = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
      var start = T.dnum(T.iso(new Date()));
      for (var n = start; n < start + 420; n++) {
        var p = {}; f.formatToParts(new Date(n * 864e5 + 432e5)).forEach(function (x) { p[x.type] = x.value; });
        HOL.forEach(function (h) {
          // בשנה מעוברת פורים באדר ב'
          var mon = p.month === 'Adar II' ? 'Adar' : p.month === 'Adar I' ? '' : p.month;
          if (!dates[h[0]] && mon === h[2] && +p.day === h[3]) dates[h[0]] = new Date(n * 864e5).toISOString().slice(0, 10);
        });
      }
    } catch (e) {}
    return dates;
  }
  function amt(id) { return num(T.S().flow['hol_' + id]); }
  H.calc.push(function (c) { if (T.on('holidays') && c.m >= T.nowM()) c.annual += sum(HOL, function (h) { return amt(h[0]) / 12; }); });
  H.charges.push(function (m, addCharge) {
    if (!T.on('holidays')) return;
    var d = holDates();
    // החג יורד בתקופה שבה הוא חל (קניות בשבועיים שלפניו)
    HOL.forEach(function (h) { var x = d[h[0]]; if (x && +x.slice(5, 7) === +m.slice(5)) addCharge(+x.slice(8), h[1], amt(h[0]), 'Festivo'); });
  });
  H.views.push({
    tab: 'ahead', order: 40, mod: 'holidays', html: function () {
      var d = holDates(), S = T.S(), today = T.dnum(T.iso(new Date()));
      var list = HOL.filter(function (h) { return d[h[0]]; }).sort(function (a, b) { return d[a[0]] < d[b[0]] ? -1 : 1; });
      return T.sec('hol', '🕎 Fiestas y bein hazmanim', sum(HOL, function (h) { return amt(h[0]); }) ? ils(sum(HOL, function (h) { return amt(h[0]) / 12; })) + ' por mes' : 'Apartar con anticipación',
        list.map(function (h) {
          var left = Math.max(1, Math.ceil((T.dnum(d[h[0]]) - today) / 30));
          return '<div class="tkz-item"><label class="tkz-field"><span>' + h[1] + ' · ' + dt(d[h[0]]) + '</span><input type="text" inputmode="decimal" class="tkz-num" data-set="flow.hol_' + h[0] + '" value="' + esc(S.flow['hol_' + h[0]] || '') + '" placeholder="Presupuesto ₪"></label>' + (amt(h[0]) ? '<p class="tkz-hint">Para llegar a tiempo: ' + ils(amt(h[0]) / left) + ' al mes, ' + left + ' meses.</p>' : '') + '</div>';
        }).join('') + '<p class="tkz-hint">Una doceava parte de todos los presupuestos de fiestas se descuenta de su dinero disponible cada mes. No liste también las mismas fiestas en "Gastos anuales".</p>');
    }
  });

  // ---------- הכנסות עונתיות ----------
  H.protos.seasonal = function () { return { n: '', a: '', mo: new Date().getMonth() + 1 }; };
  H.charges.push(function (m, addCharge) { if (T.on('seasonal')) T.S().seasonal.forEach(function (r) { if (+r.mo === +m.slice(5)) addCharge(T.startDay(), r.n || 'Ingresos de temporada', -num(r.a), 'Inserción'); }); });
  H.views.push({
    tab: 'ahead', order: 42, mod: 'seasonal', html: function () {
      var S = T.S();
      return T.sec('seasonal', '🌤️ Ingresos de temporada', S.seasonal.length ? ils(sum(S.seasonal)) + ' al año' : 'Beca, pago de recuperación, aguinaldo',
        S.seasonal.map(function (r) { return item(r, T.field('Concepto', 'seasonal', 'n', r.n) + '<div class="tkz-cols">' + T.field('Monto', 'seasonal', 'a', r.a, 1) + sel('Qué mes', 'seasonal', 'mo', r.mo, MONTHS) + '</div>' + del('seasonal')); }).join('') +
        '<div class="tkz-chips">' + [['Beca para útiles escolares', 8], ['pago de recuperación', 7], ['Ropa', 7], ['Devolución de impuestos', 6]].filter(function (x) { return !S.seasonal.some(function (r) { return r.n === x[0]; }); }).map(function (x) { return '<button type="button" data-act="season" data-v="' + x[0] + '|' + x[1] + '">+ ' + x[0] + '</button>'; }).join('') + '</div>' + add('seasonal', '+ Ingreso de temporada'));
    }
  });
  H.actions.season = function (b, i, v) { if (T.demoCheck()) return; var p = v.split('|'); T.S().seasonal.push({ id: T.uid(), n: p[0], a: '', mo: +p[1] }); T.save(); T.draw(); };

  // ---------- גמ"ח והלוואות ----------
  H.protos.loans = function () { return { who: '', dir: 'lent', a: '', due: '', paid: false }; };
  H.charges.push(function (m, addCharge) { if (T.on('loans')) T.S().loans.forEach(function (l) { if (!l.paid && l.due && T.per(l.due) === m) addCharge(+l.due.slice(8), (l.dir === 'lent' ? 'Devolución de ' : 'Devolver ') + (l.who || ''), l.dir === 'lent' ? -num(l.a) : num(l.a), l.dir === 'lent' ? 'Inserción' : 'Préstamo'); }); });
  H.views.push({
    tab: 'ahead', order: 44, mod: 'loans', html: function () {
      var S = T.S(), open = S.loans.filter(function (l) { return !l.paid; }), today = T.iso(new Date());
      return T.sec('loans', '🤲 Gemaj y préstamos', open.length ? 'Nos deben ' + ils(sum(open, function (l) { return l.dir === 'lent' ? l.a : 0; })) + ' · debemos ' + ils(sum(open, function (l) { return l.dir === 'lent' ? 0 : l.a; })) : 'Entre personas',
        S.loans.map(function (l) {
          return item(l, '<div class="tkz-cols">' + sel('Tipo', 'loans', 'dir', l.dir, [['lent', 'Presté'], ['borrowed', 'Pedí prestado']]) + T.field('Nombre', 'loans', 'who', l.who) + T.field('Monto', 'loans', 'a', l.a, 1) + field('Devolver antes del', 'loans', 'due', l.due, 'date') + '</div><label class="tkz-check"><input type="checkbox" data-g="loans" data-k="paid"' + (l.paid ? ' checked' : '') + '> Devuelto</label>' + (!l.paid && l.due && l.due < today ? '<p class="tkz-hint"><b class="is-bad">Vencido</b></p>' : '') + '<button type="button" class="tkz-link" data-act="loandoc">Imprimir constancia de préstamo</button>' + del('loans'));
        }).join('') + add('loans', '+ Préstamo'));
    }
  });
  H.actions.loandoc = function (b, it) {
    var l = T.S().loans.filter(function (x) { return x.id === it.dataset.id; })[0]; if (!l) return;
    var who = esc(l.who) || '____________';
    T.printHtml('<h1>Constancia de préstamo</h1><p>Yo, el abajo firmante, ' + (l.dir === 'lent' ? who : '____________') + ', confirmo que recibí en calidad de préstamo de ' + (l.dir === 'lent' ? '____________' : who) + ' la suma de ' + ils(num(l.a)) + '.</p><p>El préstamo será devuelto el ' + (l.due ? dt(l.due) : '____________') + '.</p><p>Fecha: ____________</p><p>Firma del prestatario: ____________</p><p>Testigo: ____________ &nbsp; Testigo: ____________</p><p class="pr-foot">Redacción general solamente. Para la validez halájica o legal, consulte con un especialista.</p>');
  };

  // ---------- שמחות ומתנות ----------
  H.protos.gifts = function () { return { who: '', ev: '', dir: 'gave', a: '', d: T.iso(new Date()) }; };
  H.views.push({
    tab: 'ahead', order: 46, mod: 'gifts', html: function () {
      var S = T.S();
      return T.sec('gifts', '🎁 Celebraciones y regalos', S.gifts.length ? S.gifts.length + ' registros' : 'Cuánto dar esta vez',
        (S.gifts.length ? '<label class="tkz-search"><span class="tkz-sr">Buscar por nombre</span><input type="search" data-giftq placeholder="Cuánto recibimos de..."></label><div data-giftr role="status"></div>' : '') +
        S.gifts.map(function (g) { return item(g, '<div class="tkz-cols">' + T.field('Nombre', 'gifts', 'who', g.who) + T.field('Ocasión', 'gifts', 'ev', g.ev) + sel('', 'gifts', 'dir', g.dir, [['gave', 'Dimos'], ['got', 'Recibimos']]).replace('<span></span>', '<span>Dirección</span>') + T.field('Monto', 'gifts', 'a', g.a, 1) + '</div>' + del('gifts')); }).join('') + add('gifts', '+ Regalo'));
    }
  });
  T.root.addEventListener('input', function (e) {
    if (!e.target.hasAttribute || !e.target.hasAttribute('data-giftq')) return;
    var q = e.target.value.trim(), list = q ? T.S().gifts.filter(function (g) { return String(g.who).indexOf(q) > -1; }) : [];
    T.view.querySelector('[data-giftr]').innerHTML = list.map(function (g) { return '<div class="tkz-kv"><span>' + esc(g.who) + ' · ' + esc(g.ev) + '</span><b>' + (g.dir === 'got' ? 'Recibimos ' : 'Dimos ') + ils(num(g.a)) + '</b></div>'; }).join('') || (q ? '<p class="tkz-hint">No encontrado.</p>' : '');
  });

  // ---------- כסף שמחכים לו ----------
  H.protos.refunds = function () { return { n: '', a: '', due: '' }; };
  H.views.push({
    tab: 'ahead', order: 48, mod: 'refunds', html: function () {
      var S = T.S();
      return T.sec('refunds', '⏳ Dinero que está esperando', S.refunds.length ? ils(sum(S.refunds)) : 'Reembolso, crédito',
        S.refunds.map(function (r) { return item(r, '<div class="tkz-cols">' + T.field('De quién y por qué', 'refunds', 'n', r.n) + T.field('Monto', 'refunds', 'a', r.a, 1) + field('Esperado para', 'refunds', 'due', r.due, 'date') + '</div><button type="button" class="tkz-link" data-act="got">Recibido ✓</button>' + del('refunds')); }).join('') + add('refunds', '+ Agregar'));
    }
  });
  H.actions.got = function (b, it) { T.undoable('Listo, registrado como ingreso', function (S) { var r = S.refunds.filter(function (x) { return x.id === it.dataset.id; })[0]; S.refunds.splice(S.refunds.indexOf(r), 1); if (num(r.a)) S.tx.push({ id: T.uid(), d: T.iso(new Date()), a: num(r.a), c: 'other', n: r.n, t: 'in' }); }); };

  // ---------- שווי נקי ----------
  H.protos.assets = function () { return { n: '', a: '' }; };
  H.views.push({
    tab: 'ahead', order: 50, mod: 'worth', html: function () {
      var S = T.S(), owe = sum(S.debts, function (d) { return d.bal; }) + sum(S.loans, function (l) { return !l.paid && l.dir === 'borrowed' ? l.a : 0; }), own = sum(S.assets);
      return T.sec('worth', '📊 Patrimonio neto', ils(own - owe),
        S.assets.map(function (r) { return item(r, '<div class="tkz-cols">' + T.field('Qué (cuenta, auto, fondo)', 'assets', 'n', r.n) + T.field('Valor hoy', 'assets', 'a', r.a, 1) + '</div>' + del('assets')); }).join('') + add('assets', '+ Activo') + '<div class="tkz-kv"><span>Tenemos</span><b>' + ils(own) + '</b></div><div class="tkz-kv"><span>Deudas y préstamos</span><b>' + ils(owe) + '</b></div><div class="tkz-kv"><span>Restante</span><b>' + ils(own - owe) + '</b></div>');
    }
  });
})();
