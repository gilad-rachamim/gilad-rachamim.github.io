(function () {
  var box = document.querySelector('[data-g99b]');
  if (!box) return;
  var get = function (k) { return box.querySelector('[data-g99b-' + k + ']'); };
  var out = get('out');
  var num = function (k) { var v = parseFloat(get(k).value); return isFinite(v) && v >= 0 ? v : 0; };
  var round = function (v) { return Math.round(v * 10) / 10; };
  var draw = function () {
    var flour = num('flour'), water = num('water'), starter = num('starter'), sh = num('sh'), salt = num('salt'), target = num('target');
    out.textContent = '';
    var add = function (t) { var li = document.createElement('li'); li.textContent = t; out.appendChild(li); };
    if (flour <= 0) { add('Saisissez une quantité de farine supérieure à zéro.'); return; }
    var sf = starter / (1 + sh / 100), sw = starter - sf;
    var totalFlour = flour + sf, totalWater = water + sw;
    add('Hydratation réelle : ' + round(totalWater / totalFlour * 100) + '%');
    add('Farine totale (y compris celle du levain) : ' + Math.round(totalFlour) + ' g');
    add('Eau totale (y compris celle du levain) : ' + Math.round(totalWater) + ' g');
    add('Sel par rapport à la farine : ' + round(salt / totalFlour * 100) + '%');
    add('Poids de la pâte : ' + Math.round(flour + water + starter + salt) + ' g');
    if (target > 0) {
      var need = totalFlour * target / 100 - sw;
      add(need >= 0 ? 'Pour atteindre ' + target + '%, ajoutez à la farine ' + Math.round(need) + ' g d\'eau.' : 'L\'eau contenue dans le levain seul dépasse déjà la cible. Réduisez la quantité de levain.');
    }
  };
  box.addEventListener('input', draw);
  draw();
})();
