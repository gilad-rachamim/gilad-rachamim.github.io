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
    var lab = { F: ['Masse en kg', 'Accélération en m/s²'], a: ['Force nette en newtons', 'Masse en kg'], m: ['Force nette en newtons', 'Accélération en m/s²'] }[m];
    $('[data-lx]').textContent = lab[0];
    $('[data-ly]').textContent = lab[1];
    var x = parseFloat($('[data-x]').value), y = parseFloat($('[data-y]').value);
    if (isNaN(x) || isNaN(y)) return say('Remplissez les deux champs.');
    if (m !== 'F' && y === 0) return say('Impossible de diviser par zéro.');
    if (m === 'F') say('F = m · a = ' + x + ' · ' + y + ' = ' + fmt(x * y) + ' newtons');
    else if (m === 'a') say('a = F / m = ' + x + ' / ' + y + ' = ' + fmt(x / y) + ' mètres par seconde carrée');
    else say('m = F / a = ' + x + ' / ' + y + ' = ' + fmt(x / y) + ' kilogrammes');
  }

  function matter(e) {
    var s = $('[data-sub]'), d = s.value.split(','), melt = +d[0], boil = +d[1], name = s.options[s.selectedIndex].text;
    if (e && e.target.hasAttribute('data-r')) $('[data-t]').value = e.target.value;
    else $('[data-r]').value = $('[data-t]').value;
    var t = parseFloat($('[data-t]').value), st;
    if (isNaN(t) || t < -273.15) return say('Saisissez une température supérieure au zéro absolu (moins 273,15).');
    if (d[2] === 'co2') st = t < melt ? 'Solide (neige carbonique)' : t > melt ? 'Gaz' : 'Décollage';
    else st = t < melt ? 'Solide' : t === melt ? 'Fusion ou solidification' : t < boil ? 'Liquide' : t === boil ? 'Ébullition ou condensation' : 'Gaz';
    say('Température ' + (t < 0 ? 'moins ' + -t : t) + ' degrés, ' + name + ': ' + st + '.');
  }

  function kalia() {
    var full = $('[data-plan]').value === 'all';
    var ad = val('[data-ad]'), kid = val('[data-kid]'), red = val('[data-red]'), sum;
    $('[data-extra]').hidden = full;
    if (full) sum = ad * 45 + (kid + red) * 35;
    else sum = (ad + red) * 20 + val('[data-car]') * 90 + val('[data-chair]') * 8 + val('[data-umb]') * 8 + val('[data-sh]') * (ad + kid + red) * 10;
    say('Total : ' + fmt(sum) + ' NIS (' + (full ? 'Tout compris' : 'entrée et suppléments uniquement') + '). Vérifiez le prix actuel avant de partir.');
  }

  function caes() {
    var sum = 0;
    all('[data-p]').forEach(function (i) { var v = parseFloat(i.value); if (v > 0) sum += v * +i.getAttribute('data-p'); });
    say('Billets : ' + fmt(sum) + ' NIS, hors stationnement.');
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
      $('[data-score]').textContent = (ok ? 'Correct ! ' : 'Pas tout à fait, réessayez. ') + 'Avec les points voyelles : ' + qs.filter(function (d) { return d.querySelector('.ok'); }).length + ' sur ' + qs.length;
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
