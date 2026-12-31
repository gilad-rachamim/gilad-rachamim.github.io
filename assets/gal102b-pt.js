(function () {
  'use strict';
  var root = document.querySelector('[data-g102b-tool]');
  if (!root) return;
  var tool = root.getAttribute('data-g102b-tool');
  var out = root.querySelector('[data-g102b-out]');
  var msg = root.querySelector('[data-g102b-msg]');
  var head = '', items = [];
  var el = function (n) { return root.querySelector('[data-g102b="' + n + '"]'); };
  var val = function (n) { return el(n).value; };
  var num = function (n) { var v = val(n).replace(/,/g, '').trim(); return v === '' ? NaN : Number(v); };
  var fmt = function (x) { return (Math.round(x * 100) / 100).toLocaleString('en-US'); };
  var bad = function (t) { head = t; items = []; };
  var calc = {
    'yemei-chufsha': function () {
      var week = +val('week'), year = +val('year'), d = num('days'), part = val('part') === 'part';
      if (!(d >= 0 && d <= 366)) return bad('Digite um número de dias de trabalho entre 0 e 366');
      var gross = [16, 16, 16, 16, 16, 18, 21, 22, 23, 24, 25, 26, 27, 28][year - 1];
      var base = part ? 240 : 200;
      var share = function (g) { return d < base ? Math.floor(g * d / base) : g; };
      var net = function (g) { return Math.floor(g / 7) * week + Math.min(g % 7, week); };
      var law = share(gross), best = net(law);
      items = ['Pela lei: ' + law + ' dias brutos, ' + net(law) + ' dias de trabalho.'];
      if (d < base) items.push('Proporcional: você trabalhou ' + d + ' dias de ' + base + '.');
      if (week === 5 && val('order') === 'yes') {
        var o = share(year <= 5 ? 16 : year <= 8 ? 23 : 31);
        best = Math.max(best, net(o));
        items.push('Pela ordem de prorrogação: ' + o + ' dias brutos, ' + net(o) + ' dias de trabalho' + (d < base ? ' (estimado na mesma proporção).' : '.'));
        items.push('Vale o maior dos dois.');
      }
      head = 'Você tem direito a ' + best + ' dias de férias efetivos';
    },
    'yemei-machala': function () {
      var m = num('months'), used = num('used'), n = num('sick'), w = num('wage');
      if (!(m >= 0 && used >= 0 && n >= 0 && w >= 0)) return bad('Digite números válidos em todos os campos');
      n = Math.floor(n);
      var bal = Math.max(0, Math.min(90, 1.5 * m - used));
      var pay = 0.5 * w * Math.min(Math.max(n - 1, 0), 2) + w * Math.max(n - 3, 0);
      head = 'Saldo: ' + fmt(bal) + ' dias de doença';
      if (n > bal) {
        items = ['Você digitou ' + n + ' dias, mais que o seu saldo. A lei não garante pagamento pelos dias além do saldo.'];
        return;
      }
      items = ['Para ' + n + ' dias, pela lei você recebe: ' + fmt(pay) + ' ₪',
        'Primeiro dia não remunerado, dias 2 e 3 com meio salário, salário integral a partir do quarto dia.'];
    },
    'chufshat-leida-lagever': function () {
      var m = val('birth').match(/^(\d{4})-(\d\d)-(\d\d)$/);
      if (!m) return bad('Escolha uma data de nascimento');
      var start = Date.UTC(+m[1], +m[2] - 1, +m[3]) + (val('time') === 'eve' ? 2 : 1) * 864e5;
      var week = +val('week'), done = 0, last;
      var names = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Shabat'];
      var p2 = function (x) { return (x < 10 ? '0' : '') + x; };
      items = [];
      for (var i = 0; i < 5; i++) {
        var t = new Date(start + i * 864e5), day = t.getUTCDay();
        last = p2(t.getUTCDate()) + '/' + p2(t.getUTCMonth() + 1);
        if (day === 6 || (week === 5 && day === 5)) continue;
        done++;
        items.push('Dia ' + names[day] + ' ' + last + ': ' + (done <= 3 ? 'Licença' : 'Doença'));
      }
      var end = new Date(start + 4 * 864e5);
      head = 'Afastamento após o parto: até ' + last + '/' + end.getUTCFullYear();
      var s3 = num('s3'), s6 = num('s6');
      if (s3 >= 0 && s6 >= 0) {
        var daily = Math.min(Math.max(s3 / 90, s6 / 180), 1752.33);
        items.push('Pagamento de maternidade por semana (7 dias), se elegível: ' + fmt(Math.round(daily * 7)) + ' ₪');
      }
    }
  }[tool];
  var draw = function () {
    calc();
    out.textContent = '';
    var p = document.createElement('p'); p.className = 'g94-big'; p.textContent = head;
    var ul = document.createElement('ul');
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    out.appendChild(p); out.appendChild(ul);
    msg.textContent = '';
  };
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  draw();
  root.querySelector('[data-g102b-copy]').addEventListener('click', function () {
    var fail = function () { msg.textContent = 'Não foi possível copiar. Selecione o texto e copie manualmente.'; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(head + '\n' + items.join('\n') + '\n' + location.href).then(function () { msg.textContent = 'Copiado.'; }, fail);
  });
})();
