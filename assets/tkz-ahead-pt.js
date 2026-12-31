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
    S.inc.forEach(function (r) { add(r.day, r.n, -num(r.a), 'Inserção'); });
    S.fix.forEach(function (r) { add(r.day, r.n, r.a, 'Fixo'); });
    S.debts.forEach(function (d) { if (num(d.bal) > 0 && num(d.pay) && k < debtEnd(d)) add(d.day, d.n || 'Empréstimo', d.pay, 'Empréstimo'); });
    S.inst.forEach(function (p) { var i = p.first ? T.monthsBetween(p.first, m) : -1, n = Math.round(num(p.count)); if (i >= 0 && i < n) add(p.day, (p.n || 'Parcelas') + ' (' + (i + 1) + ' de ' + n + ')', num(p.total) / n, 'Pagamento'); });
    S.annual.forEach(function (a) { if (+a.mo === calMonth(T.dayIn(m, num(a.day) || 1))) add(a.day || 1, a.n || 'Despesa anual', a.a, 'Anual'); });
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
      var S = T.S(), d = daily(), h = '<div class="tkz-card"><h2>📍 Dia do cheque especial</h2><label class="tkz-field"><span>Saldo atual da conta bancária (pode ser negativo)</span><input type="text" inputmode="text" class="tkz-num" data-set="flow.bal" value="' + esc(S.flow.bal === undefined ? '' : S.flow.bal) + '" placeholder="₪"></label>';
      if (!d) return h + '<p class="tkz-hint">Informe seu saldo para ver seu fluxo de caixa dia a dia até o fim do próximo mês.</p></div>';
      h += d.minus ? '<p class="tkz-note is-bad" role="status">⚠️ Em ' + dt(d.minus.d) + ' sua conta deve ficar no cheque especial. Ponto mais baixo: ' + ils(d.low.bal) + ' em ' + dt(d.low.d) + '.</p>' : '<p class="tkz-note is-good" role="status">✅ Não há previsão de cheque especial até ' + dt(d.days[d.days.length - 1].d) + '. Ponto mais baixo: ' + ils(d.low.bal) + ' em ' + dt(d.low.d) + '.</p>';
      h += chart(d.days.map(function (x) { return x.bal; }), 'Saldo previsto de cada dia');
      var ev = d.days.filter(function (x) { return x.ev.length; });
      h += '<details><summary class="tkz-link">O que acontece e quando</summary><div class="tkz-scroll" tabindex="0" role="region" aria-label="Detalhamento dia a dia">' + ev.map(function (x) { return x.ev.map(function (e) { return '<div class="tkz-kv"><span>' + dt(x.d) + ' ' + esc(e.n) + '</span><span>' + (e.a < 0 ? '+' : '') + ils(Math.abs(e.a)) + ' · saldo ' + ils(x.bal) + '</span></div>'; }).join(''); }).join('') + '</div></details>';
      return h + '<p class="tkz-hint">Inclui despesas do dia a dia, distribuídas igualmente. Para mais precisão, defina um dia para cada cobrança no "Calendário de cobranças".</p></div>';
    }
  });
  H.views.push({
    tab: 'ahead', order: 10, html: function () {
      var f = forecast(), bad = f.filter(function (x) { return x.net < 0; });
      if (!sum(T.S().inc)) return '<div class="tkz-card tkz-center"><h2>Os próximos 12 meses</h2><p>Quando você tiver renda e despesas regulares, poderá ver o ano que vem aqui.</p><button type="button" class="btn btn-gold" data-act="wizard">Criar um orçamento</button></div>';
      return '<div class="tkz-card"><h2>Os próximos 12 meses</h2><p class="tkz-note ' + (bad.length ? 'is-bad' : 'is-good') + '">' + (bad.length ? bad.length + ' meses devem ficar no vermelho; o primeiro é ' + mName(bad[0].m) + ' (' + ils(bad[0].net) + ')' : 'Todos os meses ficam no azul. Até o fim do ano você terá acumulado cerca de ' + ils(f[11].cum)) + '</p>' +
        chart(f.map(function (x) { return x.net; }), 'O que sobra em cada um dos 12 meses') + '<details><summary class="tkz-link">Detalhamento em tabela</summary>' + f.map(function (x) { return '<div class="tkz-kv"><span>' + mName(x.m) + '</span><span><b class="' + (x.net < 0 ? 'is-bad' : '') + '">' + ils(x.net) + '</b> · total acumulado ' + ils(x.cum) + '</span></div>'; }).join('') + '</details></div>';
    }
  });

  // ---------- לוח חיובים ו-ics ----------
  H.views.push({
    tab: 'ahead', order: 15, html: function () {
      var S = T.S(), m = T.month(), ch = charges(m);
      var rows = [['inc', S.inc], ['fix', S.fix], ['debts', S.debts]].map(function (g) {
        return g[1].map(function (r) { return '<label class="tkz-kv" data-id="' + esc(r.id) + '"><span>' + esc(r.n || 'Sem nome') + '</span><input type="text" inputmode="numeric" class="tkz-num" style="width:5em" data-g="' + g[0] + '" data-k="day" aria-label="Dia do mês: ' + esc(r.n) + '" placeholder="Dia" value="' + esc(r.day || '') + '"></label>'; }).join('');
      }).join('');
      return T.sec('cal', '🗓️ Calendário de cobranças', ch.length + ' de ' + mName(m),
        (ch.length ? ch.map(function (x) { return '<div class="tkz-kv"><span>' + (x.noDay ? '<small>Dia não definido</small>' : dt(x.d)) + ' ' + esc(x.n) + '</span><b class="' + (x.a < 0 ? 'is-good' : '') + '">' + (x.a < 0 ? '+' : '') + ils(Math.abs(x.a)) + '</b></div>'; }).join('') : '<p class="tkz-empty">Nenhuma cobrança recorrente ainda.</p>') +
        (rows ? '<details><summary class="tkz-link">Em que dia cada item sai ou entra</summary>' + rows + '</details>' : '') +
        '<div class="tkz-stack"><button type="button" class="btn btn-line" data-act="ics">Adicionar lembretes ao calendário do celular</button></div><p class="tkz-hint">Arquivo de calendário: os lembretes chegam um dia antes, mesmo com o site fechado.</p>');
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
    lines.push('BEGIN:VEVENT', 'UID:tkz-monthly@hakelim.com', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + first, 'RRULE:FREQ=MONTHLY', 'SUMMARY:Atualize seu orçamento e baixe um backup', 'DESCRIPTION:https://hakelim.com/kesef/taktziv/', 'END:VEVENT', 'END:VCALENDAR');
    // שורות ארוכות מקופלות לפי התקן
    return lines.map(function (l) { var out = '', n = 0; Array.from(l).forEach(function (ch) { var b = new TextEncoder().encode(ch).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += ch; n += b; }); return out; }).join('\r\n') + '\r\n';
  }
  H.actions.ics = function () { if (T.demoCheck()) return; T.download('Lembretes de orçamento.ics', icsText(), 'text/calendar;charset=utf-8'); T.used('ics'); T.toast('O arquivo de calendário foi baixado. Abra-o e confirme.'); };

  // ---------- תשלומים, ציר שחרור, לפני שקונים ----------
  H.protos.inst = function () { return { n: '', total: '', count: '', first: T.nowM(), day: '' }; };
  function instLine(p) {
    var n = Math.round(num(p.count)); if (!num(p.total) || n < 1 || !p.first) return 'Qual é o valor total e em quantas parcelas?';
    var last = addM(p.first, n - 1), left = Math.max(0, Math.min(n, n - T.monthsBetween(p.first, T.nowM())));
    return ils(num(p.total) / n, true) + ' por mês · ' + (left ? 'Tempo restante: ' + left + ', termina em ' + mName(last) : 'Concluído ✓');
  }
  H.views.push({
    tab: 'ahead', order: 20, html: function () {
      var S = T.S(), active = S.inst.filter(function (p) { return T.monthsBetween(p.first, T.nowM()) < num(p.count); });
      var months = []; for (var i = -12; i <= 3; i++) months.push(addM(T.nowM(), i));
      return T.sec('inst', '🧾 Compras parceladas', active.length ? ils(sum(active, function (p) { return num(p.total) / Math.max(1, num(p.count)); })) + ' por mês' : 'Geladeira, móveis, passagem',
        S.inst.map(function (p) {
          return '<div class="tkz-item" data-id="' + esc(p.id) + '">' + T.field('Para que', 'inst', 'n', p.n) + '<div class="tkz-cols">' + T.field('Valor total', 'inst', 'total', p.total, 1) + T.field('Número de parcelas', 'inst', 'count', p.count, 1) + '<label class="tkz-field"><span>Primeira parcela</span><select data-g="inst" data-k="first">' + months.concat(months.indexOf(p.first) < 0 && p.first ? [p.first] : []).sort().map(function (m) { return '<option value="' + m + '"' + (m === p.first ? ' selected' : '') + '>' + mName(m) + '</option>'; }).join('') + '</select></label>' + T.field('Dia da cobrança', 'inst', 'day', p.day, 1) + '</div><p class="tkz-hint">' + instLine(p) + '</p><button type="button" class="tkz-link" data-act="del" data-g="inst">Excluir</button></div>';
        }).join('') + '<button type="button" class="btn btn-line" data-act="new" data-g="inst">+ Compra parcelada</button><p class="tkz-hint">A parcela mensal é descontada do seu dinheiro disponível automaticamente. Não é preciso registrar também como despesa.</p>');
    }
  });
  H.views.push({
    tab: 'ahead', order: 22, html: function () {
      var S = T.S(), ev = [], now = T.nowM();
      S.inst.forEach(function (p) { var n = Math.round(num(p.count)), last = n && p.first ? addM(p.first, n - 1) : ''; if (last >= now && num(p.total)) ev.push({ m: addM(last, 1), n: p.n || 'Parcelas', a: num(p.total) / n }); });
      S.debts.forEach(function (d) { if (num(d.bal) > 0 && num(d.pay) && debtEnd(d) < 600) ev.push({ m: addM(now, debtEnd(d) + 1), n: d.n || 'Empréstimo', a: num(d.pay) }); });
      S.goals.forEach(function (g) { var l = num(g.target) - num(g.have), m = num(g.monthly); if (l > 0 && m && l / m < 600) ev.push({ m: addM(now, Math.ceil(l / m) + 1), n: 'A meta "' + (g.n || '') + '" foi concluída', a: m }); });
      if (!ev.length) return '';
      ev.sort(function (a, b) { return a.m < b.m ? -1 : 1; });
      var acc = 0;
      return T.sec('free', '🔓 O que se libera e quando', ils(sum(ev, function (e) { return e.a; })) + ' por mês', ev.map(function (e) { acc += e.a; return '<div class="tkz-kv"><span>A partir de ' + mName(e.m) + ': ' + esc(e.n) + '</span><span><b class="is-good">+' + ils(e.a) + '</b> · juntos ' + ils(acc) + '</span></div>'; }).join(''));
    }
  });
  H.views.push({
    tab: 'ahead', order: 24, html: function () {
      return T.sec('buy', '🤔 Antes de comprar parcelado', 'Veja se cabe no orçamento', '<div class="tkz-cols"><label class="tkz-field"><span>O quê</span><input id="tkz-bn" maxlength="40"></label><label class="tkz-field"><span>Preço</span><input id="tkz-bp" inputmode="decimal" class="tkz-num"></label><label class="tkz-field"><span>Parcelas</span><input id="tkz-bc" inputmode="numeric" class="tkz-num" value="12"></label></div><button type="button" class="btn btn-line" data-act="buy">Verificar</button><div id="tkz-br" role="status"></div>');
    }
  });
  var want = null;
  H.actions.buy = function () {
    var v = function (i) { return T.view.querySelector(i).value; }, price = num(v('#tkz-bp')), n = Math.max(1, Math.min(36, Math.round(num(v('#tkz-bc'))))), box = T.view.querySelector('#tkz-br');
    if (!price) { box.innerHTML = '<p class="tkz-err">Quanto custa?</p>'; return; }
    var a = price / n, base = forecast(), f = forecast({ a: a, n: n }), newBad = f.filter(function (x, i) { return x.cum < 0 && base[i].cum >= 0; }), neg = f.slice(0, n).filter(function (x) { return x.net < 0; });
    want = { n: v('#tkz-bn') || 'Compra', total: String(price), count: String(n) };
    box.innerHTML = '<p class="tkz-note ' + (neg.length || newBad.length ? 'is-bad' : 'is-good') + '">' + ils(a) + ' por mês. ' + (neg.length ? neg.length + ' meses ficariam no vermelho; o primeiro é ' + mName(neg[0].m) + '. Melhor esperar, dividir de outra forma ou juntar dinheiro antes.' : 'Todos os meses de pagamento ficam no azul.') + (n > 12 ? ' (Os próximos 12 meses foram verificados.)' : '') + '</p>' + f.slice(0, Math.min(n, 12)).map(function (x) { return '<div class="tkz-kv"><span>' + mName(x.m) + '</span><b class="' + (x.net < 0 ? 'is-bad' : '') + '">Restante ' + ils(x.net) + '</b></div>'; }).join('') + '<button type="button" class="tkz-link" data-act="bought">Comprei: adicionar às parcelas</button>';
  };
  H.actions.bought = function () { if (!want) return; T.undoable('Adicionado às parcelas ✓', function (S) { S.inst.push({ id: T.uid(), n: want.n, total: want.total, count: want.count, first: addM(T.nowM(), 1), day: '' }); }); };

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
      var line = function (name, r) { return '<div class="tkz-kv"><span>' + name + '</span><span>' + (r ? '<b>' + T.durText(r.m) + '</b> · juros ' + ils(r.int) : '<b class="is-bad">A parcela não é suficiente</b>') + '</span></div>'; };
      return T.sec('snow', '❄️ Quitar dívidas rápido', extra ? 'Com um extra de ' + ils(extra) : 'Bola de neve ou juros',
        '<label class="tkz-field"><span>Extra por mês além das parcelas</span><input type="text" inputmode="decimal" class="tkz-num" data-set="flow.extra" value="' + esc(S.flow.extra || '') + '" placeholder="₪"></label>' + line('Bola de neve (menor primeiro)', snow) + line('Juros mais altos primeiro', av) + '<p class="tkz-hint">Quando uma dívida é quitada, a parcela dela passa para a próxima da fila.</p>');
    }
  });
})();
