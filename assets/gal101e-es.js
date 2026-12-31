(function () {
  'use strict';
  var root = document.querySelector('[data-g101e-tool]');
  if (!root) return;
  var tool = root.getAttribute('data-g101e-tool');
  var out = root.querySelector('[data-g101e-out]');
  var msg = root.querySelector('[data-g101e-msg]');
  var head = '', items = [];
  var val = function (n) { return root.querySelector('[data-g101e="' + n + '"]').value; };
  var fmt = function (x) { return Math.round(x).toLocaleString('en-US'); };
  var calc = {
    'tofes-119': function () {
      var deg = val('deg'), len = +val('len'), end = +val('end');
      var name = { ba: 'Licenciatura', ma: 'Maestría', phd: 'Doctorado de vía directa o medicina' }[deg];
      var line = function (y, pts) {
        return 'Año ' + y + ': ' + pts + ' puntos de crédito fiscal' + (y === 2026 ? ', hasta ' + fmt(pts * 2904) + ' ₪' : '');
      };
      items = [];
      if (end >= 2023) {
        var years = Math.min(len, { ba: 3, ma: 2, phd: 5 }[deg]);
        for (var i = 0; i < years; i++) items.push(line(end + 1 + i, deg === 'ba' ? 1 : deg === 'ma' ? 0.5 : i < 3 ? 1 : 0.5));
        head = name + ', termina en ' + end + ': el beneficio es en ' + years + ' años fiscales';
      } else if (deg === 'phd') {
        head = name + ', termina en ' + end + ': un punto en el primer año y medio punto en el segundo';
        items = ['A partir de ' + (end + 1) + ' o en ' + (end + 2) + ', según elija.', 'Primer año: 1 punto, segundo año: 0.5 punto.'];
      } else {
        head = name + ', termina en ' + end + ': un año fiscal a su elección';
        items = ['Usted elige entre ' + (end + 1) + ' y ' + (end + 2) + '.', (deg === 'ba' ? '1' : '0.5') + ' puntos de crédito fiscal en el mismo año.'];
      }
    },
    'tofes-100': function () {
      var w = val('why');
      var what = { avt: 'Solicitud de subsidio por desempleo', lida: 'Solicitud de subsidio de maternidad', pgia: 'Solicitud de diferencias en el subsidio por accidente de trabajo', tium: 'Coordinación de aportes al seguro' }[w];
      head = 'Hola, necesito que transmita el Formulario 100 al Bituaj Leumi (Seguro Nacional) para ' + what + '. Nombre: ____ número de identidad: ____. Le agradecería una confirmación y la fecha de transmisión. Gracias.';
      items = [{
        avt: 'Puede presentar la solicitud por separado; el formulario llega directamente desde el empleador.',
        lida: 'También puede enviarse durante el embarazo si dejó de trabajar, no antes de 9 semanas previas a la fecha de parto.',
        pgia: 'La solicitud de diferencias debe presentarse dentro de los 12 meses posteriores al pago de las diferencias salariales.',
        tium: 'Para la coordinación, el Formulario 100 se acepta por transmisión electrónica, salvo en casos inusuales.'
      }[w]];
    },
    'halvaa-lelo-ribit': function () {
      var n2 = function (k) { return parseFloat(val(k).replace(/,/g, '')); };
      var s = n2('sum'), n = Math.round(n2('n')), fee = n2('fee'), rate = n2('rate');
      if (!(s > 0 && n > 0 && fee >= 0 && fee < 100 && rate >= 0)) {
        head = 'Ingrese un monto, número de pagos y porcentajes válidos'; items = []; return;
      }
      var r = rate / 1200, m = r ? s * r / (1 - Math.pow(1 + r, -n)) : s / n;
      var f = s * fee / 100, interest = m * n - s, diff = interest - f;
      head = 'Sin intereses: ' + fmt(s / n) + ' ₪ por mes';
      items = ['Comisión de apertura: ' + fmt(f) + ' ₪, en realidad recibe ' + fmt(s - f) + ' ₪',
        'En el banco: ' + fmt(m) + ' ₪ por mes, intereses totales ' + fmt(interest) + ' ₪',
        diff >= 0 ? 'Diferencia a favor de la opción sin intereses: ' + fmt(diff) + ' ₪' : 'Con estas cifras, el banco resulta más barato por ' + fmt(-diff) + ' ₪'];
    },
    'ikuv-yetzia': function () {
      var w = val('who');
      if (w === 'me') {
        head = 'Hay dos formas de consultar su propia situación';
        items = ['En línea: un servicio del gobierno, tras identificarse con la identificación nacional.', 'Por teléfono: *3450, respuesta automática las 24 horas.', '¿Conoce un caso en la Autoridad de Ejecución y Cobro? Consulte también al *35592.'];
      } else if (w === 'child') {
        head = 'Para un hijo menor, consulte por teléfono';
        items = ['*3450, el centro de atención de la Autoridad de Población, las 24 horas.', 'Se informa sobre hijos menores de 18 años.'];
      } else {
        head = 'No existe esa consulta para otro adulto';
        items = ['Cada uno consulta por sí mismo, en línea o al *3450.', 'Un acreedor en un caso de la Oficina de Ejecución (Hotza\'a LaPoal) que solicite una orden presenta el Formulario 506 con una declaración jurada.'];
      }
    }
  }[tool];
  var draw = function () {
    calc();
    out.textContent = '';
    var p = document.createElement('p'); p.className = 'g94-big'; p.textContent = head;
    var ul = document.createElement('ul');
    items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    out.appendChild(p); out.appendChild(ul);
    msg.textContent = '';
  };
  root.addEventListener('input', draw);
  root.addEventListener('change', draw);
  draw();
  root.querySelector('[data-g101e-copy]').addEventListener('click', function () {
    var fail = function () { msg.textContent = 'No pudimos copiarlo. Seleccione el texto y cópielo manualmente.'; };
    if (!navigator.clipboard) return fail();
    var text = tool === 'tofes-100' ? head : head + '\n' + items.join('\n') + '\n' + location.href;
    navigator.clipboard.writeText(text).then(function () { msg.textContent = 'Copiado.'; }, fail);
  });
})();
