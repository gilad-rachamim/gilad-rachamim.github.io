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
    if (flour <= 0) { add('Введите количество муки больше нуля.'); return; }
    var sf = starter / (1 + sh / 100), sw = starter - sf;
    var totalFlour = flour + sf, totalWater = water + sw;
    add('Реальная гидратация: ' + round(totalWater / totalFlour * 100) + '%');
    add('Всего муки (включая муку из закваски): ' + Math.round(totalFlour) + ' г');
    add('Всего воды (включая воду из закваски): ' + Math.round(totalWater) + ' г');
    add('Соль относительно муки: ' + round(salt / totalFlour * 100) + '%');
    add('Вес теста: ' + Math.round(flour + water + starter + salt) + ' г');
    if (target > 0) {
      var need = totalFlour * target / 100 - sw;
      add(need >= 0 ? 'Чтобы получить ' + target + '% добавьте к муке ' + Math.round(need) + ' г воды.' : 'Одна только вода из закваски уже превышает цель. Уменьшите количество закваски.');
    }
  };
  box.addEventListener('input', draw);
  draw();
})();
