(function () {
  var root = document.querySelector('[data-g75]');
  if (!root) return;
  var kind = root.getAttribute('data-g75');
  var $ = function (s) { return root.querySelector(s); };
  var $$ = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var on = function (s, ev, f) { var e = $(s); if (e) e.addEventListener(ev, f); };
  var status = function (t) { var e = $('[data-g75-status]'); if (e) e.textContent = t; };
  var out = $('[data-g75-out]');
  var show = function (lines) {
    out.textContent = '';
    lines.forEach(function (l) {
      var p = document.createElement('p');
      p.textContent = l;
      out.appendChild(p);
    });
  };
  on('[data-g73-print]', 'click', function () { window.print(); });
  var copy = function (text) {
    var fail = function () { status('Não conseguimos copiar. Selecione o texto e copie manualmente.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copiado.'); }, fail);
  };
  var money = function (v) { return Math.round(v).toLocaleString('he-IL') + ' ₪'; };
  var num = function (k) { return Math.max(0, parseFloat($('[data-g75-' + k + ']').value) || 0); };
  var has = function (k) { return $('[data-g75-' + k + ']').checked; };

  if (kind === 'tofes') {
    var boxes = $$('[data-sec]');
    var draw = function () {
      var lines = [], files = [];
      boxes.forEach(function (b) {
        if (!b.checked) return;
        lines.push(b.parentNode.textContent.trim() + ' – ' + b.getAttribute('data-sec') + '.');
        var f = b.getAttribute('data-file');
        if (f && files.indexOf(f) < 0) files.push(f);
      });
      if (!lines.length) return show(['Marque pelo menos uma linha para receber uma lista.']);
      lines.push('Anexar: ' + (files.length ? files.join(', ') : 'Pelas situações que você marcou, não é necessário nenhum comprovante especial') + '.');
      lines.push('No início de um trabalho, ou se os dados mudaram: também uma cópia do documento de identidade (teudat zehut) com o anexo (sefach).');
      show(lines);
    };
    boxes.forEach(function (b) { b.addEventListener('change', function () { status(''); draw(); }); });
    on('[data-g75-copy]', 'click', function () { copy(out.innerText); });
    draw();
  }

  if (kind === 'maanak') {
    var calc = function () {
      var age = num('age'), kids = Math.floor(num('kids')), inc = num('inc');
      var single = has('single') && kids > 0, woman = has('woman'), toddler = has('toddler') && kids > 0;
      if (!age || !inc) return show(['Digite a idade e a renda média mensal.']);
      var lines = [], range = null;
      if (has('estate') || has('relative')) {
        lines.push(has('estate') ? 'Quem teve mais de 50% de direito sobre um imóvel que não é sua única moradia não tem direito.' : 'Salário de um empregador que é parente não dá direito ao benefício. Se houve também trabalho para outro empregador, verifique os meses desse trabalho.');
        return show(lines);
      }
      if (age < 21) return show(['O benefício é pago a partir dos 21 anos.']);
      if (woman) range = [920, 8930];
      else if (single) range = [1510, kids >= 3 ? 13660 : 11190];
      else if (kids >= 3) range = [2450, 8020];
      else if (kids >= 1 || age >= 55) range = [2450, 7289];
      if (!range) lines.push('Benefício geral: sem filhos, o benefício é concedido a partir dos 55 anos, ou a pessoas com deficiência em condições específicas.');
      else {
        var ok = inc > range[0] && inc < range[1];
        lines.push('Benefício geral: a renda ' + (ok ? 'está dentro da faixa' : 'está fora da faixa') + ' (mais de ' + money(range[0]) + ' e menos de ' + money(range[1]) + ' por mês).');
        if (ok) lines.push('A renda do cônjuge e outras rendas podem reduzir o valor.');
      }
      if (toddler) {
        var t = single ? [1500, kids >= 3 ? 13474 : 11063] : [2460, kids >= 3 ? 9462 : 8781];
        lines.push('Benefício por criança pequena: a renda ' + (inc > t[0] && inc < t[1] ? 'está dentro da faixa, até 500 ₪ por criança pequena' : 'está fora da faixa') + ' (mais de ' + money(t[0]) + ' e menos de ' + money(t[1]) + ').');
      }
      lines.push('Esta é uma verificação preliminar. O direito e o valor são determinados pela Autoridade Fiscal de Israel.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', calc); i.addEventListener('change', calc); });
    calc();
  }

  if (kind === 'shevach') {
    var CEIL = 5008000;
    var run = function () {
      var sale = num('sale'), buy = num('buy'), exp = num('exp'), year = Math.floor(num('year')), now = Math.floor(num('now'));
      if (!sale || !buy) return show(['Digite o preço de venda e o preço de compra.']);
      var gain = Math.max(0, sale - buy - exp), exempt = has('only') && has('months');
      var lines = ['Lucro antes da correção pelo índice: ' + money(gain) + '.'];
      if (exempt && sale <= CEIL) {
        lines.push('Pelas duas respostas e pelo preço de venda, você cumpre as principais condições para a isenção de moradia única. Ainda assim, é obrigatório declarar e pedir a isenção.');
        return show(lines);
      }
      var part = 1;
      if (year && now > year && year < 2014) {
        part = Math.max(0, now - 2014) / (now - year);
        lines.push('Cálculo linear: apenas cerca de ' + Math.round(part * 100) + '% do lucro, a parte a partir de 2014, entra no cálculo.');
      }
      if (exempt) {
        var over = (sale - CEIL) / sale;
        part *= over;
        lines.push('O preço ultrapassa o teto da isenção (' + money(CEIL) + '): é tributável cerca de ' + Math.round(over * 100) + '% do ganho imobiliário (shevach).');
      }
      lines.push('Estimativa aproximada do imposto, 25%: ' + money(gain * part * 0.25) + '.');
      lines.push('Não inclui a correção pelo índice (que reduz o imposto), o imposto adicional (mas yasaf), a depreciação e os benefícios pessoais.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', run); i.addEventListener('change', run); });
    run();
  }

  if (kind === 'chametz') {
    var days = Math.ceil((new Date(2027, 3, 21) - new Date()) / 86400000);
    $('[data-g75-days]').textContent = days > 0 ? 'Faltam ' + days + ' dias para a véspera de Pessach de 5787, quarta-feira, 21/04/2027.' : 'A véspera de Pessach de 5787 foi em 21/04/2027.';
    var signs = function () {
      var n = Math.min(24, Math.max(1, Math.floor(num('n')) || 6)), box = $('[data-g75-sheet]');
      box.textContent = '';
      for (var i = 0; i < n; i++) {
        var d = document.createElement('div');
        d.className = 'g75-sign';
        d.textContent = 'Chamets vendido · não tocar';
        box.appendChild(d);
      }
    };
    on('[data-g75-n]', 'input', signs);
    on('[data-g75-print]', 'click', function () {
      document.body.classList.add('g75-printing');
      window.print();
      document.body.classList.remove('g75-printing');
    });
    on('[data-g75-ics]', 'click', function () {
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//chametz//HE', 'BEGIN:VEVENT', 'UID:chametz-5787@hakelim.com',
        'DTSTAMP:20260101T000000Z', 'DTSTART;VALUE=DATE:20270419', 'SUMMARY:Venda de chametz: conferir se você preencheu a autorização',
        'DESCRIPTION:https://hakelim.com/kodesh/mechirat-chametz/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'mechirat-chametz.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      status('O lembrete foi baixado. Abra o arquivo para adicioná-lo à agenda.');
    });
    signs();
  }
})();
