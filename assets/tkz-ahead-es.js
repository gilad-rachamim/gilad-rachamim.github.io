// ניהול תקציב: קדימה. מנוע החיובים החוזרים, תזרים לפי ימים ו"יום המינוס", 12 חודשים, לוח חיובים ו-ics,
// תשלומים בפריסה, ציר "מה משתחרר", "לפני שקונים בתשלומים" וכדור שלג.
(function () {
  'use strict';
  var T = window.TKZ; if (!T) return;
  var H = T.H, esc = T.esc, num = T.num, ils = T.ils, sum = T.sum, mName = T.mName, addM = T.addM;
  function calMonth(m) { return +m.slice(5); }

  // ---------- חיובים והכנסות בתקופה m, לפי תאריך. a חיובי = יוצא, שלילי = נכנס ----------
  function debtEnd(d) { var p = T.payoff(num(d.bal), num(d.rate), num(d.pay)); return p ? p.m : 600; }
  function charges(m) {
    var S = T.S(), out = [], k = T.monthsBetween(T.nowM(), m);
    function add(day, n, a, kind) { if (num(a)) out.push({ d: T.dayIn(m, num(day) || T.startDay()), n: n, a: num(a), kind: kind, noDay: !num(day) }); }
    S.inc.forEach(function (r) { add(r.day, r.n, -num(r.a), 'Inserción'); });
    S.fix.forEach(function (r) { add(r.day, r.n, r.a, 'Fijo'); });
    S.debts.forEach(function (d) { if (num(d.bal) > 0 && num(d.pay) && k < debtEnd(d)) add(d.day, d.n || 'Préstamo', d.pay, 'Préstamo'); });
    S.inst.forEach(function (p) { var i = p.first ? T.monthsBetween(p.first, m) : -1, n = Math.round(num(p.count)); if (i >= 0 && i < n) add(p.day, (p.n || 'Cuotas') + ' (' + (i + 1) + ' de ' + n + ')', num(p.total) / n, 'Pago'); });
    S.annual.forEach(function (a) { if (+a.mo === calMonth(T.dayIn(m, num(a.day) || 1))) add(a.day || 1, a.n || 'Gasto anual', a.a, 'Anual'); });
    H.charges.forEach(function (f) { f(m, add); });
    return out.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.a - b.a; });
  }
  T.charges = charges;
  function variable() {
    var S = T.S(), b = sum(S.cats, function (c) { return c.b; });
    if (b) return b;
    var l = [1, 2, 3].map(function (i) { return T.calc(addM(T.nowM(), -i)).spent; }).filter(Boolean);
    return l.length ? sum(l, function (x) { return x; }) / l.length : 0;
  }
  // 12 חודשים קדימה: מה נשאר בכל חודש, ובמצטבר
  function forecast(extra) {
    var S = T.S(), v = variable(), cum = 0, list = [], goals = S.goals.map(function (g) { return Math.max(0, num(g.target) - num(g.have)); });
    for (var i = 1; i <= 12; i++) {
      var m = addM(T.nowM(), i), ch = charges(m), inc = -sum(ch, function (x) { return x.a < 0 ? x.a : 0; }), out = sum(ch, function (x) { return x.a > 0 ? x.a : 0; });
      var gs = 0; S.goals.forEach(function (g, j) { var a = Math.min(goals[j], num(g.monthly)); goals[j] -= a; gs += a; });
      var net = inc - out - num(S.save) - gs - v - (extra && i <= extra.n ? extra.a : 0);
      cum += net; list.push({ m: m, net: net, cum: cum, inc: inc, out: out });
    }
    return list;
  }
  function chart(vals, label) {
    var max = Math.max.apply(null, vals.map(Math.abs).concat(1)), neg = vals.some(function (v) { return v < 0; }), h = 120, zero = neg ? 60 : h - 2, sc = (neg ? 56 : h - 8) / max, w = 320 / vals.length;
    return '<svg class="tkz-chart" viewBox="0 0 320 ' + h + '" role="img" aria-label="' + esc(label) + '" direction="ltr">' + vals.map(function (v, i) {
      var bh = Math.max(1, Math.abs(v) * sc), x = 320 - (i + 1) * w; // מימין לשמאל
      return '<rect x="' + (x + 1).toFixed(1) + '" y="' + (v < 0 ? zero : zero - bh).toFixed(1) + '" width="' + Math.max(1, w - 2).toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2" style="fill:var(' + (v < 0 ? '--tkz-bad' : '--tkz-good') + ')"/>';
    }).join('') + '<line x1="0" x2="320" y1="' + zero + '" y2="' + zero + '" style="stroke:var(--muted)"/></svg>';
  }

  // ---------- תזרים לפי ימים ----------
  function daily() {
    var S = T.S(); if (S.flow.bal === undefined || S.flow.bal === '') return null;
    var today = T.iso(new Date()), m = T.nowM(), end = T.range(addM(m, 1))[1], c = T.calc(m);
    var ch = charges(m).concat(charges(addM(m, 1))), bal = num(S.flow.bal), days = [], minus = null, low = null;
    var leftNow = Math.max(0, variable() - c.spent), restDays = T.dnum(T.range(m)[1]) - T.dnum(today) + 1, nextDays = T.dnum(end) - T.dnum(T.range(m)[1]);
    for (var n = T.dnum(today); n <= T.dnum(end); n++) {
      var d = new Date(n * 864e5).toISOString().slice(0, 10), ev = d > today ? ch.filter(function (x) { return x.d === d; }) : [];
      bal -= sum(ev, function (x) { return x.a; });
      bal -= d <= T.range(m)[1] ? leftNow / restDays : variable() / nextDays;
      var p = { d: d, bal: bal, ev: ev }; days.push(p);
      if (!minus && bal < 0) minus = p;
      if (!low || bal < low.bal) low = p;
    }
    return { days: days, minus: minus, low: low };
  }
  function dt(d) { return '<bdi dir="ltr">' + T.dShort(d) + '</bdi>'; }
  H.views.push({
    tab: 'ahead', order: 5, html: function () {
      var S = T.S(), d = daily(), h = '<div class="tkz-card"><h2>📍 Día de descubierto</h2><label class="tkz-field"><span>Saldo actual de la cuenta bancaria (puede ser negativo)</span><input type="text" inputmode="text" class="tkz-num" data-set="flow.bal" value="' + esc(S.flow.bal === undefined ? '' : S.flow.bal) + '" placeholder="₪"></label>';
      if (!d) return h + '<p class="tkz-hint">Ingrese su saldo para ver su flujo de caja día a día hasta el fin del próximo mes.</p></div>';
      h += d.minus ? '<p class="tkz-note is-bad" role="status">⚠️ El ' + dt(d.minus.d) + ' se prevé que su cuenta quede en descubierto. Punto más bajo: ' + ils(d.low.bal) + ' en ' + dt(d.low.d) + '.</p>' : '<p class="tkz-note is-good" role="status">✅ No se prevé descubierto hasta el ' + dt(d.days[d.days.length - 1].d) + '. Punto más bajo: ' + ils(d.low.bal) + ' en ' + dt(d.low.d) + '.</p>';
      h += chart(d.days.map(function (x) { return x.bal; }), 'Saldo previsto cada día');
      var ev = d.days.filter(function (x) { return x.ev.length; });
      h += '<details><summary class="tkz-link">Qué pasa y cuándo</summary><div class="tkz-scroll" tabindex="0" role="region" aria-label="Desglose día por día">' + ev.map(function (x) { return x.ev.map(function (e) { return '<div class="tkz-kv"><span>' + dt(x.d) + ' ' + esc(e.n) + '</span><span>' + (e.a < 0 ? '+' : '') + ils(Math.abs(e.a)) + ' · saldo ' + ils(x.bal) + '</span></div>'; }).join(''); }).join('') + '</div></details>';
      return h + '<p class="tkz-hint">Incluye gastos diarios, distribuidos de forma uniforme. Para mayor precisión, asigne un día a cada cargo en el "Calendario de cargos".</p></div>';
    }
  });
  H.views.push({
    tab: 'ahead', order: 10, html: function () {
      var f = forecast(), bad = f.filter(function (x) { return x.net < 0; });
      if (!sum(T.S().inc)) return '<div class="tkz-card tkz-center"><h2>Los próximos 12 meses</h2><p>Cuando tenga ingresos y gastos regulares, podrá ver el año próximo aquí.</p><button type="button" class="btn btn-gold" data-act="wizard">Crear un presupuesto</button></div>';
      return '<div class="tkz-card"><h2>Los próximos 12 meses</h2><p class="tkz-note ' + (bad.length ? 'is-bad' : 'is-good') + '">' + (bad.length ? bad.length + ' meses se prevén en rojo; el primero es ' + mName(bad[0].m) + ' (' + ils(bad[0].net) + ')' : 'Todos los meses están en positivo. Al final del año habrá acumulado unos ' + ils(f[11].cum)) + '</p>' +
        chart(f.map(function (x) { return x.net; }), 'Lo que queda en cada uno de los 12 meses') + '<details><summary class="tkz-link">Desglose en tabla</summary>' + f.map(function (x) { return '<div class="tkz-kv"><span>' + mName(x.m) + '</span><span><b class="' + (x.net < 0 ? 'is-bad' : '') + '">' + ils(x.net) + '</b> · total acumulado ' + ils(x.cum) + '</span></div>'; }).join('') + '</details></div>';
    }
  });

  // ---------- לוח חיובים ו-ics ----------
  H.views.push({
    tab: 'ahead', order: 15, html: function () {
      var S = T.S(), m = T.month(), ch = charges(m);
      var rows = [['inc', S.inc], ['fix', S.fix], ['debts', S.debts]].map(function (g) {
        return g[1].map(function (r) { return '<label class="tkz-kv" data-id="' + esc(r.id) + '"><span>' + esc(r.n || 'Sin nombre') + '</span><input type="text" inputmode="numeric" class="tkz-num" style="width:5em" data-g="' + g[0] + '" data-k="day" aria-label="Día del mes: ' + esc(r.n) + '" placeholder="Día" value="' + esc(r.day || '') + '"></label>'; }).join('');
      }).join('');
      return T.sec('cal', '🗓️ Calendario de cargos', ch.length + ' de ' + mName(m),
        (ch.length ? ch.map(function (x) { return '<div class="tkz-kv"><span>' + (x.noDay ? '<small>Sin día asignado</small>' : dt(x.d)) + ' ' + esc(x.n) + '</span><b class="' + (x.a < 0 ? 'is-good' : '') + '">' + (x.a < 0 ? '+' : '') + ils(Math.abs(x.a)) + '</b></div>'; }).join('') : '<p class="tkz-empty">Todavía no hay cargos recurrentes.</p>') +
        (rows ? '<details><summary class="tkz-link">Qué día sale o entra cada concepto</summary>' + rows + '</details>' : '') +
        '<div class="tkz-stack"><button type="button" class="btn btn-line" data-act="ics">Agregar recordatorios al calendario del celular</button></div><p class="tkz-hint">Archivo de calendario: los recordatorios llegan un día antes, aunque el sitio esté cerrado.</p>');
    }
  });
  function icsText() {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//taktziv//HE', 'CALSCALE:GREGORIAN'];
    var stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), seen = {};
    var m = T.nowM();
    for (var i = 0; i < 12; i++) charges(addM(m, i)).forEach(function (x, j) {
      if (x.a <= 0 || x.noDay || x.d < T.iso(new Date())) return;
      var title = x.n + ' ₪' + Math.round(x.a);
      var uid = x.d + '-' + j + '-' + Math.abs(x.n.split('').reduce(function (h, c) { return (h * 31 + c.charCodeAt(0)) | 0; }, 0)) + '@hakelim.com';
      if (seen[uid]) return; seen[uid] = 1;
      var d = x.d.replace(/-/g, ''), t = title.replace(/([\\;,])/g, '\\$1').replace(/\n/g, ' ');
      lines.push('BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + d, 'SUMMARY:' + t, 'BEGIN:VALARM', 'TRIGGER:-PT15H', 'ACTION:DISPLAY', 'DESCRIPTION:' + t, 'END:VALARM', 'END:VEVENT');
    });
    // תזכורת חודשית לעדכן את התקציב
    var first = T.range(addM(m, 1))[0].replace(/-/g, '');
    lines.push('BEGIN:VEVENT', 'UID:tkz-monthly@hakelim.com', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + first, 'RRULE:FREQ=MONTHLY', 'SUMMARY:Actualice su presupuesto y descargue una copia de seguridad', 'DESCRIPTION:https://hakelim.com/kesef/taktziv/', 'END:VEVENT', 'END:VCALENDAR');
    // שורות ארוכות מקופלות לפי התקן
    return lines.map(function (l) { var out = '', n = 0; Array.from(l).forEach(function (ch) { var b = new TextEncoder().encode(ch).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += ch; n += b; }); return out; }).join('\r\n') + '\r\n';
  }
  H.actions.ics = function () { if (T.demoCheck()) return; T.download('Recordatorios de presupuesto.ics', icsText(), 'text/calendar;charset=utf-8'); T.used('ics'); T.toast('El archivo de calendario se ha descargado. Ábralo y confirme.'); };

  // ---------- תשלומים, ציר שחרור, לפני שקונים ----------
  H.protos.inst = function () { return { n: '', total: '', count: '', first: T.nowM(), day: '' }; };
  function instLine(p) {
    var n = Math.round(num(p.count)); if (!num(p.total) || n < 1 || !p.first) return '¿Cuál es el total y en cuántas cuotas?';
    var last = addM(p.first, n - 1), left = Math.max(0, Math.min(n, n - T.monthsBetween(p.first, T.nowM())));
    return ils(num(p.total) / n, true) + ' al mes · ' + (left ? 'Tiempo restante: ' + left + ', termina en ' + mName(last) : 'Terminado ✓');
  }
  H.views.push({
    tab: 'ahead', order: 20, html: function () {
      var S = T.S(), active = S.inst.filter(function (p) { return T.monthsBetween(p.first, T.nowM()) < num(p.count); });
      var months = []; for (var i = -12; i <= 3; i++) months.push(addM(T.nowM(), i));
      return T.sec('inst', '🧾 Pagos en cuotas', active.length ? ils(sum(active, function (p) { return num(p.total) / Math.max(1, num(p.count)); })) + ' por mes' : 'Refrigerador, muebles, vuelo',
        S.inst.map(function (p) {
          return '<div class="tkz-item" data-id="' + esc(p.id) + '">' + T.field('Para qué', 'inst', 'n', p.n) + '<div class="tkz-cols">' + T.field('Monto total', 'inst', 'total', p.total, 1) + T.field('Número de cuotas', 'inst', 'count', p.count, 1) + '<label class="tkz-field"><span>Primer pago</span><select data-g="inst" data-k="first">' + months.concat(months.indexOf(p.first) < 0 && p.first ? [p.first] : []).sort().map(function (m) { return '<option value="' + m + '"' + (m === p.first ? ' selected' : '') + '>' + mName(m) + '</option>'; }).join('') + '</select></label>' + T.field('Día de cargo', 'inst', 'day', p.day, 1) + '</div><p class="tkz-hint">' + instLine(p) + '</p><button type="button" class="tkz-link" data-act="del" data-g="inst">Eliminar</button></div>';
        }).join('') + '<button type="button" class="btn btn-line" data-act="new" data-g="inst">+ Compra en cuotas</button><p class="tkz-hint">La cuota mensual se descuenta automáticamente de su dinero disponible. No es necesario registrarla también como gasto.</p>');
    }
  });
  H.views.push({
    tab: 'ahead', order: 22, html: function () {
      var S = T.S(), ev = [], now = T.nowM();
      S.inst.forEach(function (p) { var n = Math.round(num(p.count)), last = n && p.first ? addM(p.first, n - 1) : ''; if (last >= now && num(p.total)) ev.push({ m: addM(last, 1), n: p.n || 'Cuotas', a: num(p.total) / n }); });
      S.debts.forEach(function (d) { if (num(d.bal) > 0 && num(d.pay) && debtEnd(d) < 600) ev.push({ m: addM(now, debtEnd(d) + 1), n: d.n || 'Préstamo', a: num(d.pay) }); });
      S.goals.forEach(function (g) { var l = num(g.target) - num(g.have), m = num(g.monthly); if (l > 0 && m && l / m < 600) ev.push({ m: addM(now, Math.ceil(l / m) + 1), n: 'La meta "' + (g.n || '') + '" está completa', a: m }); });
      if (!ev.length) return '';
      ev.sort(function (a, b) { return a.m < b.m ? -1 : 1; });
      var acc = 0;
      return T.sec('free', '🔓 Qué se libera y cuándo', ils(sum(ev, function (e) { return e.a; })) + ' por mes', ev.map(function (e) { acc += e.a; return '<div class="tkz-kv"><span>Desde ' + mName(e.m) + ': ' + esc(e.n) + '</span><span><b class="is-good">+' + ils(e.a) + '</b> · juntos ' + ils(acc) + '</span></div>'; }).join(''));
    }
  });
  H.views.push({
    tab: 'ahead', order: 24, html: function () {
      return T.sec('buy', '🤔 Antes de comprar en cuotas', 'Revise si le alcanza', '<div class="tkz-cols"><label class="tkz-field"><span>Qué</span><input id="tkz-bn" maxlength="40"></label><label class="tkz-field"><span>Precio</span><input id="tkz-bp" inputmode="decimal" class="tkz-num"></label><label class="tkz-field"><span>Cuotas</span><input id="tkz-bc" inputmode="numeric" class="tkz-num" value="12"></label></div><button type="button" class="btn btn-line" data-act="buy">Revisar</button><div id="tkz-br" role="status"></div>');
    }
  });
  var want = null;
  H.actions.buy = function () {
    var v = function (i) { return T.view.querySelector(i).value; }, price = num(v('#tkz-bp')), n = Math.max(1, Math.min(36, Math.round(num(v('#tkz-bc'))))), box = T.view.querySelector('#tkz-br');
    if (!price) { box.innerHTML = '<p class="tkz-err">¿Cuánto cuesta?</p>'; return; }
    var a = price / n, base = forecast(), f = forecast({ a: a, n: n }), newBad = f.filter(function (x, i) { return x.cum < 0 && base[i].cum >= 0; }), neg = f.slice(0, n).filter(function (x) { return x.net < 0; });
    want = { n: v('#tkz-bn') || 'Compra', total: String(price), count: String(n) };
    box.innerHTML = '<p class="tkz-note ' + (neg.length || newBad.length ? 'is-bad' : 'is-good') + '">' + ils(a) + ' al mes. ' + (neg.length ? neg.length + ' meses quedarían en rojo; el primero es ' + mName(neg[0].m) + '. Mejor espere, divida de otra forma o ahorre primero.' : 'Todos los meses de pago quedan en positivo.') + (n > 12 ? ' (Se revisaron los próximos 12 meses.)' : '') + '</p>' + f.slice(0, Math.min(n, 12)).map(function (x) { return '<div class="tkz-kv"><span>' + mName(x.m) + '</span><b class="' + (x.net < 0 ? 'is-bad' : '') + '">Disponible ' + ils(x.net) + '</b></div>'; }).join('') + '<button type="button" class="tkz-link" data-act="bought">Lo compré: agregar a cuotas</button>';
  };
  H.actions.bought = function () { if (!want) return; T.undoable('Agregado a cuotas ✓', function (S) { S.inst.push({ id: T.uid(), n: want.n, total: want.total, count: want.count, first: addM(T.nowM(), 1), day: '' }); }); };

  // ---------- כדור שלג מול ריבית ----------
  function simulate(order, extra) {
    var l = order.map(function (d) { return { bal: num(d.bal), r: num(d.rate) / 1200, pay: num(d.pay) }; }), pool = sum(l, function (d) { return d.pay; }) + extra, m = 0, int = 0;
    while (l.some(function (d) { return d.bal > 0.5; }) && m < 600) {
      var free = pool;
      l.forEach(function (d) { if (d.bal <= 0.5) return; var i = d.bal * d.r; int += i; d.bal += i; var p = Math.min(d.pay, d.bal, free); d.bal -= p; free -= p; });
      l.forEach(function (d) { var p = Math.min(Math.max(0, d.bal), free); d.bal -= p; free -= p; });
      m++;
    }
    return m < 600 ? { m: m, int: int } : null;
  }
  H.views.push({
    tab: 'ahead', order: 35, html: function () {
      var S = T.S(), l = S.debts.filter(function (d) { return num(d.bal) > 0 && num(d.pay) > 0; });
      if (!l.length) return '';
      var extra = num(S.flow.extra), snow = simulate(l.slice().sort(function (a, b) { return num(a.bal) - num(b.bal); }), extra), av = simulate(l.slice().sort(function (a, b) { return num(b.rate) - num(a.rate); }), extra);
      var line = function (name, r) { return '<div class="tkz-kv"><span>' + name + '</span><span>' + (r ? '<b>' + T.durText(r.m) + '</b> · interés ' + ils(r.int) : '<b class="is-bad">El pago no alcanza</b>') + '</span></div>'; };
      return T.sec('snow', '❄️ Pague deudas rápido', extra ? 'Con un extra de ' + ils(extra) : 'Bola de nieve o interés',
        '<label class="tkz-field"><span>Extra por mes además de los pagos</span><input type="text" inputmode="decimal" class="tkz-num" data-set="flow.extra" value="' + esc(S.flow.extra || '') + '" placeholder="₪"></label>' + line('Bola de nieve (primero la más pequeña)', snow) + line('Primero el interés más alto', av) + '<p class="tkz-hint">Cuando se paga una deuda, su pago pasa a la siguiente en la lista.</p>');
    }
  });
})();
