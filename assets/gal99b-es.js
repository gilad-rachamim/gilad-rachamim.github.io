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
    if (flour <= 0) { add('Ingrese una cantidad de harina mayor que cero.'); return; }
    var sf = starter / (1 + sh / 100), sw = starter - sf;
    var totalFlour = flour + sf, totalWater = water + sw;
    add('Hidratación real: ' + round(totalWater / totalFlour * 100) + '%');
    add('Harina total (incluida la de la masa madre): ' + Math.round(totalFlour) + ' g');
    add('Agua total (incluida la de la masa madre): ' + Math.round(totalWater) + ' g');
    add('Sal en relación con la harina: ' + round(salt / totalFlour * 100) + '%');
    add('Peso de la masa: ' + Math.round(flour + water + starter + salt) + ' g');
    if (target > 0) {
      var need = totalFlour * target / 100 - sw;
      add(need >= 0 ? 'Para llegar a ' + target + '%, agregue a la harina ' + Math.round(need) + ' g de agua.' : 'Solo el agua de la masa madre ya supera la meta. Reduzca la cantidad de masa madre.');
    }
  };
  box.addEventListener('input', draw);
  draw();
})();
