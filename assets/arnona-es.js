(function () {
  'use strict';
  var root = document.querySelector('[data-g108b]');
  if (!root) return;
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var TABLES = JSON.parse($('[data-g108b-data]').textContent);
  var URL_ = 'https://hakelim.com/kesef/hanacha-bearnona/';
  var year = '2027';
  var fmt = function (n) { return Math.round(n).toLocaleString('es-ES'); };
  var num = function (s) {
    var raw = String($(s).value).replace(/[,\s₪]/g, '');
    var v = parseFloat(raw);
    return raw !== '' && isFinite(v) && v >= 0 ? v : NaN;
  };
  var ID = 'Cédula de identidad con su anexo (sefaj)';

  /* key: [שם, אחוז, תקרת מ"ר ('s' = 70 או 90 לפי נפשות), מסמכים] */
  var ITEMS = {
    old: ['Adultos mayores que reciben una prestación', 25, 100, 'Confirmación de prestación del Bituaj Leumi (Seguro Nacional)'],
    supp: ['Adultos mayores con complemento de ingresos', 100, 100, 'Confirmación de la prestación de apoyo a los ingresos'],
    gen: ['Subsidio completo por discapacidad, incapacidad del 75% o más', 80, 0, 'Confirmación de prestación y porcentaje de discapacidad laboral del Bituaj Leumi'],
    med: ['Discapacidad médica del 90% o más', 40, 0, 'Protocolo de la comisión médica o confirmación de discapacidad'],
    blind: ['Titulares de certificado de ceguera', 90, 0, 'Certificado de ceguera'],
    care: ['Beneficiarios de una prestación de cuidado a largo plazo', 70, 0, 'Confirmación de la prestación de cuidado a largo plazo'],
    child: ['Niño que recibe la prestación por hijo discapacitado', 33, 100, 'Confirmación de la prestación por hijo con discapacidad'],
    idf: ['Militares de las FDI, policías o víctimas del terror discapacitados, o familia de un caído', 200 / 3, 's', 'Confirmación de elegibilidad para pagos del organismo pagador'],
    shoah: ['Víctimas discapacitadas de la persecución nazi o prisioneros de Sion', 66, 's', 'Confirmación de la prestación'],
    righteous: ['Justos entre las Naciones', 66, 0, 'Certificado de Yad Vashem'],
    pow: ['Ex prisioneros de guerra', 20, 0, 'Confirmación de elegibilidad según la ley de pagos a excautivos rescatados'],
    soldier: ['Soldados en servicio obligatorio y hasta 4 meses después de la baja', 100, 's', 'Confirmación del servicio o certificado de baja'],
    national: ['Servicio nacional (Sherut Leumi)', 100, 's', 'Confirmación del organismo que administra el servicio'],
    res: ['Reservistas activos', 5, 0, 'Tarjeta de reservista activo o confirmación de las FDI (Fuerzas de Defensa de Israel)'],
    cmd: ['Comandantes de la reserva activa', 25, 100, 'Tarjeta de comandante de la reserva activa o confirmación de las FDI'],
    single: ['Familia monoparental', 20, 0, 'Confirmación de condición de familia monoparental'],
    oleh: ['Nuevos inmigrantes (12 de los primeros 24 meses)', 90, 100, 'Certificado de inmigrante y fecha de inscripción'],
    hard: ['Dificultad económica, por decisión de la comisión de descuentos', 70, 0, 'Recibos y comprobante del gasto o de la caída de ingresos, y formulario de solicitud por dificultad']
  };

  function on(k) { return $('[data-g108b-s="' + k + '"]').getAttribute('aria-pressed') === 'true'; }

  function incomePct(n, inc) {
    var table = TABLES[year], row = table[Math.min(n, 9) - 1], extra = Math.max(n - 9, 0);
    var pcts = [90, 70, 50, 30];
    for (var i = 0; i < 4; i++) if (inc <= row[i] + extra * TABLES.add[year][i]) return pcts[i];
    return 0;
  }

  var summary = '';

  function run() {
    var n = num('[data-g108b-n]'), inc = num('[data-g108b-inc]'), area = num('[data-g108b-area]'), bill = num('[data-g108b-bill]');
    n = n >= 1 ? Math.round(n) : NaN;
    var found = [], note = '';
    Object.keys(ITEMS).forEach(function (k) {
      if (on(k)) found.push({ name: ITEMS[k][0], pct: ITEMS[k][1], cap: ITEMS[k][2], docs: ITEMS[k][3] });
    });
    if (!isNaN(inc) && !isNaN(n)) {
      var p = incomePct(n, inc);
      if (p) found.push({ name: 'Prueba de ingresos: ' + n + ' personas, ingresos ' + fmt(inc) + ' ₪ (tabla ' + year + ')', pct: p, cap: 0, docs: '12 meses de recibos de sueldo o una declaración de impuestos, de todos los miembros del hogar' });
      else note = 'Los ingresos superan el umbral de la prueba de ingresos para ' + n + ' personas.';
      if (on('old') || on('supp')) {
        var limit = on('old2') ? 20434.5 : 13623;
        if (inc <= limit) found.push({ name: 'Adultos mayores con ingresos de hasta ' + fmt(Math.floor(limit)) + ' ₪', pct: 30, cap: 100, docs: 'Declaración de ingresos y comprobante de ingresos' });
      }
    }
    var sized = !isNaN(area) && area > 0;
    found.forEach(function (x) {
      x.sqm = x.cap === 's' ? (n > 4 ? 90 : 70) : x.cap;
      x.share = x.sqm && sized ? Math.min(area, x.sqm) / area : 1;
      x.value = x.pct * x.share;
    });
    found.sort(function (a, b) { return b.value - a.value; });

    var cap = $('[data-g108b-cap]'), res = $('[data-g108b-res]'), save = $('[data-g108b-save]'), list = $('[data-g108b-list]');
    var picked = all('[data-g108b-s][aria-pressed="true"]').length;
    list.textContent = '';
    save.textContent = '';
    var label = function (x) { return 'Al ' + Math.round(x.pct * 100) / 100 + '%' + (x.sqm ? ' en ' + x.sqm + ' m²' : ''); };
    var docs = [ID, 'Recibo de arnona (impuesto municipal) y contrato de alquiler o comprobante de propiedad'];
    if (!found.length) {
      cap.textContent = '';
      res.textContent = !picked && isNaN(inc) ? 'Todavía no marcó nada' : (isNaN(n) && !picked ? 'Ingrese cuántas personas viven en el departamento' : 'No se encontró ningún descuento según lo que marcó');
      save.textContent = !picked && isNaN(inc) ? 'Marque al menos una condición, o complete el número de personas y los ingresos.' : note + ' Verifique si existe una vía por dificultad o un descuento local adicional.';
      summary = 'Descuento de arnona: ' + res.textContent + '\n' + URL_;
    } else {
      var best = found[0];
      cap.textContent = 'El descuento más alto que puede solicitar (solo obtiene uno)';
      res.textContent = label(best);
      if (!isNaN(bill) && bill > 0) save.textContent = 'Ahorro posible: hasta ' + fmt(bill * best.value / 100) + ' ₪ por año. ';
      if (note) save.textContent += note;
      found.forEach(function (x, i) {
        var li = document.createElement('li'), b = document.createElement('strong'), d = document.createElement('span');
        b.textContent = (i === 0 ? '★ ' : '') + x.name + ': ' + label(x);
        d.textContent = 'Documentos: ' + x.docs;
        li.appendChild(b); li.appendChild(d); list.appendChild(li);
      });
      docs.push(best.docs);
      summary = 'Verificación de descuento de arnona para ' + year + '\n' + found.map(function (x) { return x.name + ': ' + label(x) + ' (documentos: ' + x.docs + ')'; }).join('\n')
        + (save.textContent ? '\n' + save.textContent : '') + '\nEn cualquier caso: ' + ID + '. Los porcentajes son un máximo, y la autoridad local decide.\n' + URL_;
    }
    var reason = found.length ? found[0].name + ' (' + label(found[0]) + ')' : '[Explique el motivo de la solicitud]';
    $('[data-g108b-letter]').value = 'A la Dirección de Cobranza y Arnona\n[Nombre de la autoridad] Municipalidad / Consejo\n\nAsunto: Solicitud de descuento de arnona para ' + year + '\n\n'
      + 'Nombre: [nombre completo]\nNúmero de identidad: [número]\nDirección de la propiedad: [calle, número, departamento]\nNúmero de cuenta o de propiedad en el recibo: [número]\n'
      + (isNaN(n) ? '' : 'Cantidad de personas que viven en la propiedad: ' + n + '\n')
      + '\nSolicito la aprobación de un descuento de arnona por el siguiente motivo: ' + reason + ', según el Reglamento de Disposiciones Económicas del Estado (Descuento de Arnona) y la resolución del consejo de la autoridad.\n'
      + 'Adjunto:\n- ' + docs.join('\n- ') + '\n\nSi falta algún documento, agradecería una notificación por escrito. Solicito recibir una respuesta fundamentada.\n\nAtentamente,\n[firma]\nFecha: [fecha]\nTeléfono: [teléfono]';
  }

  function copy(text) {
    var st = $('[data-g108b-status]');
    var fail = function () { st.textContent = 'No se pudo copiar en este navegador'; };
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(function () { st.textContent = 'Copiado'; }, fail);
  }

  all('[data-g108b-n],[data-g108b-inc],[data-g108b-area],[data-g108b-bill]').forEach(function (el) { el.addEventListener('input', run); });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-g108b-year')) {
      year = b.getAttribute('data-g108b-year');
      all('[data-g108b-year]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      run();
    } else if (b.hasAttribute('data-g108b-s')) {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      run();
    } else if (b.hasAttribute('data-g108b-copy')) {
      copy(b.getAttribute('data-g108b-copy') === 'letter' ? $('[data-g108b-letter]').value : summary);
    } else if (b.hasAttribute('data-g108b-print')) {
      window.print();
    }
  });
  run();
})();
