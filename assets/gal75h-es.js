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
    var fail = function () { status('No pudimos copiar. Seleccione el texto y cópielo manualmente.'); };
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
      if (!lines.length) return show(['Marque al menos una línea para recibir una lista.']);
      lines.push('Adjuntar: ' + (files.length ? files.join(', ') : 'Según las situaciones que marcó, no se requiere una autorización especial') + '.');
      lines.push('Al comenzar un trabajo, o si cambiaron los datos: también una copia del documento de identidad con el anexo (sefaj).');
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
      if (!age || !inc) return show(['Escriba la edad y el ingreso mensual promedio.']);
      var lines = [], range = null;
      if (has('estate') || has('relative')) {
        lines.push(has('estate') ? 'Quien haya tenido más del 50% de los derechos sobre un inmueble que no sea su única vivienda no tiene derecho.' : 'El sueldo de un empleador que es un pariente cercano no da derecho al subsidio. Si hubo además trabajo con otro empleador, revise los meses de ese trabajo.');
        return show(lines);
      }
      if (age < 21) return show(['El subsidio se paga a partir de los 21 años.']);
      if (woman) range = [920, 8930];
      else if (single) range = [1510, kids >= 3 ? 13660 : 11190];
      else if (kids >= 3) range = [2450, 8020];
      else if (kids >= 1 || age >= 55) range = [2450, 7289];
      if (!range) lines.push('Subsidio general: sin hijos, el subsidio se otorga a partir de los 55 años, o a personas con discapacidad en condiciones aparte.');
      else {
        var ok = inc > range[0] && inc < range[1];
        lines.push('Subsidio general: el ingreso está ' + (ok ? 'dentro del rango' : 'fuera del rango') + ' (más de ' + money(range[0]) + ' y menos de ' + money(range[1]) + ' al mes).');
        if (ok) lines.push('Los ingresos del o de la cónyuge y otros ingresos pueden reducir la suma.');
      }
      if (toddler) {
        var t = single ? [1500, kids >= 3 ? 13474 : 11063] : [2460, kids >= 3 ? 9462 : 8781];
        lines.push('Subsidio por hijo pequeño: el ingreso está ' + (inc > t[0] && inc < t[1] ? 'dentro del rango, hasta 500 ₪ por cada hijo pequeño' : 'fuera del rango') + ' (más de ' + money(t[0]) + ' y menos de ' + money(t[1]) + ').');
      }
      lines.push('Esta es una verificación preliminar. El derecho y el monto los determina la Autoridad de Impuestos.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', calc); i.addEventListener('change', calc); });
    calc();
  }

  if (kind === 'shevach') {
    var CEIL = 5008000;
    var run = function () {
      var sale = num('sale'), buy = num('buy'), exp = num('exp'), year = Math.floor(num('year')), now = Math.floor(num('now'));
      if (!sale || !buy) return show(['Escriba el precio de venta y el precio de compra.']);
      var gain = Math.max(0, sale - buy - exp), exempt = has('only') && has('months');
      var lines = ['Ganancia antes del ajuste por el índice: ' + money(gain) + '.'];
      if (exempt && sale <= CEIL) {
        lines.push('Según las dos respuestas y el precio de venta, usted cumple las condiciones principales para la exención de vivienda única. Igualmente es obligatorio declarar y solicitar la exención.');
        return show(lines);
      }
      var part = 1;
      if (year && now > year && year < 2014) {
        part = Math.max(0, now - 2014) / (now - year);
        lines.push('Cálculo lineal: solo alrededor del ' + Math.round(part * 100) + '% de la ganancia, la parte a partir de 2014, entra en el cálculo.');
      }
      if (exempt) {
        var over = (sale - CEIL) / sale;
        part *= over;
        lines.push('El precio supera el tope de la exención (' + money(CEIL) + '): se paga impuesto sobre aproximadamente el ' + Math.round(over * 100) + '% de la plusvalía.');
      }
      lines.push('Estimación aproximada del impuesto, 25%: ' + money(gain * part * 0.25) + '.');
      lines.push('No incluye el ajuste por el índice (que reduce el impuesto), el impuesto adicional (mas yesef), la depreciación ni las rebajas personales.');
      show(lines);
    };
    $$('input').forEach(function (i) { i.addEventListener('input', run); i.addEventListener('change', run); });
    run();
  }

  if (kind === 'chametz') {
    var days = Math.ceil((new Date(2027, 3, 21) - new Date()) / 86400000);
    $('[data-g75-days]').textContent = days > 0 ? 'Faltan ' + days + ' días para la víspera de Pésaj 5787, miércoles 21.4.2027.' : 'La víspera de Pésaj 5787 fue el 21.4.2027.';
    var signs = function () {
      var n = Math.min(24, Math.max(1, Math.floor(num('n')) || 6)), box = $('[data-g75-sheet]');
      box.textContent = '';
      for (var i = 0; i < n; i++) {
        var d = document.createElement('div');
        d.className = 'g75-sign';
        d.textContent = 'Jametz vendido · no tocar';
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
        'DTSTAMP:20260101T000000Z', 'DTSTART;VALUE=DATE:20270419', 'SUMMARY:Venta del jametz: verificar que completó la autorización',
        'DESCRIPTION:https://hakelim.com/kodesh/mechirat-chametz/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      a.download = 'mechirat-chametz.ics';
      document.body.appendChild(a);
      a.click();
      a.remove();
      status('El recordatorio se descargó. Abra el archivo para añadirlo al calendario.');
    });
    signs();
  }
})();
