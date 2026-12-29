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
    var fail = function () { status('La copie a échoué. Sélectionnez le texte et copiez-le manuellement.'); };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { status('Copié.'); }, fail);
  };
  var money = function (v) { return Math.round(v).toLocaleString('fr-FR') + ' ₪'; };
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
      if (!lines.length) return show(['Cochez au moins une ligne pour obtenir une liste.']);
      lines.push('À joindre : ' + (files.length ? files.join(', ') : 'd’après les situations que vous avez cochées, aucune attestation particulière n’est requise') + '.');
      lines.push('En début d’emploi, ou si des informations ont changé : joindre aussi une photocopie de la carte d’identité avec son annexe (sefah).');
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
      if (!age || !inc) return show(['Indiquez l’âge et le revenu mensuel moyen.']);
      var lines = [], range = null;
      if (has('estate') || has('relative')) {
        lines.push(has('estate') ? 'Celui qui détenait plus de 50 % d’un droit immobilier autre que son unique appartement n’y a pas droit.' : 'Un salaire versé par un employeur qui est un proche parent n’ouvre pas droit à la prime. Si vous avez aussi travaillé chez un autre employeur, vérifiez les mois correspondants.');
        return show(lines);
      }
      if (age < 21) return show(['La prime est versée à partir de 21 ans.']);
      if (woman) range = [920, 8930];
      else if (single) range = [1510, kids >= 3 ? 13660 : 11190];
      else if (kids >= 3) range = [2450, 8020];
      else if (kids >= 1 || age >= 55) range = [2450, 7289];
      if (!range) lines.push('Prime générale : sans enfants, la prime est accordée à partir de 55 ans, ou aux personnes handicapées sous des conditions distinctes.');
      else {
        var ok = inc > range[0] && inc < range[1];
        lines.push('Prime générale : le revenu est ' + (ok ? 'dans la fourchette' : 'hors de la fourchette') + ' (plus de ' + money(range[0]) + ' et moins de ' + money(range[1]) + ' par mois).');
        if (ok) lines.push('Les revenus du conjoint et les revenus supplémentaires peuvent réduire le montant.');
      }
      if (toddler) {
        var t = single ? [1500, kids >= 3 ? 13474 : 11063] : [2460, kids >= 3 ? 9462 : 8781];
        lines.push('Prime pour jeune enfant : le revenu est ' + (inc > t[0] && inc < t[1] ? 'dans la fourchette, jusqu’à 500 ₪ par jeune enfant' : 'hors de la fourchette') + ' (plus de ' + money(t[0]) + ' et moins de ' + money(t[1]) + ').');
      }
      lines.push('Il s’agit d’une première vérification. Le droit à la prime et son montant sont fixés par l’administration fiscale.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', calc); i.addEventListener('change', calc); });
    calc();
  }

  if (kind === 'shevach') {
    var CEIL = 5008000;
    var run = function () {
      var sale = num('sale'), buy = num('buy'), exp = num('exp'), year = Math.floor(num('year')), now = Math.floor(num('now'));
      if (!sale || !buy) return show(['Indiquez le prix de vente et le prix d’achat.']);
      var gain = Math.max(0, sale - buy - exp), exempt = has('only') && has('months');
      var lines = ['Gain avant indexation sur l’indice : ' + money(gain) + '.'];
      if (exempt && sale <= CEIL) {
        lines.push('D’après les deux réponses et le prix de vente, vous remplissez les principales conditions de l’exonération pour appartement unique. Il reste obligatoire de déclarer et de demander l’exonération.');
        return show(lines);
      }
      var part = 1;
      if (year && now > year && year < 2014) {
        part = Math.max(0, now - 2014) / (now - year);
        lines.push('Calcul linéaire : seulement environ ' + Math.round(part * 100) + ' % du gain, la part à partir de 2014, entre dans le calcul.');
      }
      if (exempt) {
        var over = (sale - CEIL) / sale;
        part *= over;
        lines.push('Le prix dépasse le plafond d’exonération (' + money(CEIL) + ') : est imposable environ ' + Math.round(over * 100) + ' % de la plus-value.');
      }
      lines.push('Estimation grossière de l’impôt, 25 % : ' + money(gain * part * 0.25) + '.');
      lines.push('Sans compter l’indexation sur l’indice (qui réduit l’impôt), la surtaxe (mas yessef), l’amortissement et les allègements personnels.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', run); i.addEventListener('change', run); });
    run();
  }

  if (kind === 'chametz') {
    var days = Math.ceil((new Date(2027, 3, 21) - new Date()) / 86400000);
    $('[data-g75-days]').textContent = days > 0 ? 'Encore ' + days + ' jours avant la veille de Pessah 5787, mercredi 21.4.2027.' : 'La veille de Pessah 5787 était le 21.4.2027.';
    var signs = function () {
      var n = Math.min(24, Math.max(1, Math.floor(num('n')) || 6)), box = $('[data-g75-sheet]');
      box.textContent = '';
      for (var i = 0; i < n; i++) {
        var d = document.createElement('div');
        d.className = 'g75-sign';
        d.textContent = 'Hamets vendu · ne pas toucher';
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
        'DTSTAMP:20260101T000000Z', 'DTSTART;VALUE=DATE:20270419', 'SUMMARY:Vente du hamets : vérifier que vous avez rempli la procuration',
        'DESCRIPTION:https://hakelim.com/kodesh/mechirat-chametz/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'mechirat-chametz.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      status('Le rappel a été téléchargé. Ouvrez le fichier pour l’ajouter à votre agenda.');
    });
    signs();
  }
})();
