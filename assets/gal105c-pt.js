(function () {
  var root = document.querySelector('[data-g105c]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var kind = root.getAttribute('data-g105c');
  var say = function (t) { $('[data-status]').textContent = t; };
  var fmt = function (x) { return String(Math.round(x * 1000) / 1000); };
  var val = function (s) { var v = parseFloat($(s).value); return v >= 0 ? v : 0; };

  function newton() {
    var m = $('[data-mode]').value;
    var lab = { F: ['Massa em kg', 'Aceleração em m/s²'], a: ['Força resultante em newtons', 'Massa em kg'], m: ['Força resultante em newtons', 'Aceleração em m/s²'] }[m];
    $('[data-lx]').textContent = lab[0];
    $('[data-ly]').textContent = lab[1];
    var x = parseFloat($('[data-x]').value), y = parseFloat($('[data-y]').value);
    if (isNaN(x) || isNaN(y)) return say('Preencha os dois campos.');
    if (m !== 'F' && y === 0) return say('Não é possível dividir por zero.');
    if (m === 'F') say('F = m · a = ' + x + ' · ' + y + ' = ' + fmt(x * y) + ' newtons');
    else if (m === 'a') say('a = F / m = ' + x + ' / ' + y + ' = ' + fmt(x / y) + ' metros por segundo ao quadrado');
    else say('m = F / a = ' + x + ' / ' + y + ' = ' + fmt(x / y) + ' quilogramas');
  }

  function matter(e) {
    var s = $('[data-sub]'), d = s.value.split(','), melt = +d[0], boil = +d[1], name = s.options[s.selectedIndex].text;
    if (e && e.target.hasAttribute('data-r')) $('[data-t]').value = e.target.value;
    else $('[data-r]').value = $('[data-t]').value;
    var t = parseFloat($('[data-t]').value), st;
    if (isNaN(t) || t < -273.15) return say('Digite uma temperatura acima do zero absoluto (menos 273,15).');
    if (d[2] === 'co2') st = t < melt ? 'Sólido (gelo seco)' : t > melt ? 'Gás' : 'Sublimação';
    else st = t < melt ? 'Sólido' : t === melt ? 'Derretimento ou congelamento' : t < boil ? 'Líquido' : t === boil ? 'Ebulição ou condensação' : 'Gás';
    say('Temperatura ' + (t < 0 ? 'menos ' + -t : t) + ' graus, ' + name + ': ' + st + '.');
  }

  function kalia() {
    var full = $('[data-plan]').value === 'all';
    var ad = val('[data-ad]'), kid = val('[data-kid]'), red = val('[data-red]'), sum;
    $('[data-extra]').hidden = full;
    if (full) sum = ad * 45 + (kid + red) * 35;
    else sum = (ad + red) * 20 + val('[data-car]') * 90 + val('[data-chair]') * 8 + val('[data-umb]') * 8 + val('[data-sh]') * (ad + kid + red) * 10;
    say('Total: ' + fmt(sum) + ' NIS (' + (full ? 'Tudo incluso' : 'somente entrada e extras') + '). Confira o preço atual antes de sair.');
  }

  function caes() {
    var sum = 0;
    all('[data-p]').forEach(function (i) { var v = parseFloat(i.value); if (v > 0) sum += v * +i.getAttribute('data-p'); });
    say('Ingressos: ' + fmt(sum) + ' NIS, sem contar o estacionamento.');
  }

  var run = { newton: newton, matter: matter, kalia: kalia, caes: caes }[kind];
  root.addEventListener('input', run);
  root.addEventListener('change', run);

  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.i !== undefined) {
      var q = b.parentNode, ok = b.dataset.i === q.dataset.q;
      [].forEach.call(q.querySelectorAll('button'), function (x) { x.classList.remove('ok', 'no'); });
      b.classList.add(ok ? 'ok' : 'no');
      b.setAttribute('aria-pressed', 'true');
      var qs = all('[data-q]');
      $('[data-score]').textContent = (ok ? 'Correto! ' : 'Não exatamente, tente de novo. ') + 'Com pontos vocálicos: ' + qs.filter(function (d) { return d.querySelector('.ok'); }).length + ' de ' + qs.length;
    } else if (b.dataset.print) {
      var old = document.getElementById('g36-print');
      if (old) old.remove();
      var holder = document.createElement('div'), sheet = document.createElement('div'), h = document.createElement('h1'), ul = document.createElement('ul');
      holder.id = 'g36-print';
      sheet.className = 'g105c-sheet';
      h.textContent = b.dataset.print;
      all('.g105c-list input:checked').forEach(function (c) { var li = document.createElement('li'); li.textContent = c.parentNode.textContent.trim(); ul.appendChild(li); });
      var foot = document.createElement('p');
      foot.textContent = 'hakelim.com';
      sheet.appendChild(h); sheet.appendChild(ul); sheet.appendChild(foot);
      holder.appendChild(sheet);
      document.body.appendChild(holder);
      document.body.classList.add('g36-printing');
      window.print();
    }
  });
  window.addEventListener('afterprint', function () { document.body.classList.remove('g36-printing'); });
})();
