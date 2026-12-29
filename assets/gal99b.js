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
    if (flour <= 0) { add('כתבו כמות קמח גדולה מאפס.'); return; }
    var sf = starter / (1 + sh / 100), sw = starter - sf;
    var totalFlour = flour + sf, totalWater = water + sw;
    add('הידרציה אמיתית: ' + round(totalWater / totalFlour * 100) + '%');
    add('קמח בסך הכול (כולל מהמחמצת): ' + Math.round(totalFlour) + ' גרם');
    add('מים בסך הכול (כולל מהמחמצת): ' + Math.round(totalWater) + ' גרם');
    add('מלח ביחס לקמח: ' + round(salt / totalFlour * 100) + '%');
    add('משקל הבצק: ' + Math.round(flour + water + starter + salt) + ' גרם');
    if (target > 0) {
      var need = totalFlour * target / 100 - sw;
      add(need >= 0 ? 'כדי להגיע ל-' + target + '% מוסיפים לקמח ' + Math.round(need) + ' גרם מים.' : 'המים שבמחמצת לבדם כבר עוברים את היעד. הקטינו את כמות המחמצת.');
    }
  };
  box.addEventListener('input', draw);
  draw();
})();
