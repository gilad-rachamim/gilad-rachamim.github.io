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
    if (flour <= 0) { add('Informe uma quantidade de farinha maior que zero.'); return; }
    var sf = starter / (1 + sh / 100), sw = starter - sf;
    var totalFlour = flour + sf, totalWater = water + sw;
    add('Hidratação real: ' + round(totalWater / totalFlour * 100) + '%');
    add('Farinha total (incluindo a do fermento): ' + Math.round(totalFlour) + ' g');
    add('Água total (incluindo a do fermento): ' + Math.round(totalWater) + ' g');
    add('Sal em relação à farinha: ' + round(salt / totalFlour * 100) + '%');
    add('Peso da massa: ' + Math.round(flour + water + starter + salt) + ' g');
    if (target > 0) {
      var need = totalFlour * target / 100 - sw;
      add(need >= 0 ? 'Para chegar a ' + target + '%, adicione à farinha ' + Math.round(need) + ' g de água.' : 'A água que já está no fermento ultrapassa a meta. Reduza a quantidade de fermento.');
    }
  };
  box.addEventListener('input', draw);
  draw();
})();
