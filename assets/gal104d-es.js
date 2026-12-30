/* גל 104ד: וירוס בטלפון, מענק חימום, ביוגרפיה, ברכה לחברה מהעבודה, פרידה. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g104]');
  if (!box) return;
  var kind = box.getAttribute('data-g104');
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function val(k) { var e = $('[data-f="' + k + '"]'); return e ? e.value.trim() : ''; }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  function out(t) { var d = $('[data-doc]'); if (d) d.textContent = t; }
  function on(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
  function copy(t) {
    if (!t) { status('Primero cree un texto.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('Copiado.'); }, function () { status('Se bloqueó la copia. Seleccione el texto y cópielo manualmente.'); });
  }
  on('[data-copy]', function () { var d = $('[data-doc]'); copy(d ? d.textContent : ''); });
  on('[data-print]', function () { window.print(); });
  on('[data-wa]', function () {
    var t = $('[data-doc]').textContent;
    if (!t) { status('Primero cree un texto.'); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  if (kind === 'virus') {
    var boxes = all('input[type=checkbox]');
    var upd = function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      status(n === boxes.length ? 'Ha completado todos los pasos. Si los síntomas continúan, comuníquese con el fabricante o con la línea 119.' : 'Completado: ' + n + ' de ' + boxes.length + ' pasos.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
  }

  if (kind === 'chimum') {
    on('[data-check]', function () {
      var age = val('age'), benefit = val('benefit'), supp = val('supp');
      if (!age || !benefit || !supp) { out(''); status('Responda las tres preguntas.'); return; }
      var r;
      if (age === 'no') r = 'Según sus respuestas: probablemente no. La ayuda es para personas que han alcanzado la edad de jubilación.';
      else if (benefit === 'none') r = 'Según sus respuestas: no es seguro. Hay otros grupos elegibles (como personas que reciben complemento de ingresos desde la edad de jubilación). Consulte por teléfono al *9696 o al *6050.';
      else if (benefit === 'disab' || supp === 'yes') r = 'Según sus respuestas: parece que está en el grupo elegible. La ayuda se paga automáticamente con la pensión de octubre. Si no llegó, comuníquese al *6050.';
      else if (supp === 'unsure') r = 'Revise su recibo de sueldo o su cuenta personal para ver si recibió un complemento de ingresos en octubre, noviembre o diciembre.';
      else r = 'Según sus respuestas: sin complemento de ingresos ni complemento por discapacidad, probablemente no es elegible. Si sus ingresos son bajos, revise si califica para un complemento de ingresos.';
      out(r + '\n\nEsta es solo una verificación general. La decisión corresponde al Instituto Nacional de Seguridad Social (Bituaj Leumi).');
      status('');
    });
  }

  if (kind === 'bio') {
    on('[data-make]', function () {
      var name = val('name');
      if (!name) { status('Ingrese un nombre.'); return; }
      var st = val('style'), first = st === 'personal' || st === 'school';
      var born = val('born'), place = val('place'), family = val('family'), study = val('study'), work = val('work'), hobby = val('hobby'), dream = val('dream');
      var p = [];
      var intro = first ? 'Me llamo ' + name + '.' : name + '.';
      if (born || place) intro += ' ' + (first ? 'Nací' : 'Año y lugar de nacimiento:') + (born ? ' en ' + born : '') + (place ? ' en ' + place : '') + '.';
      p.push(intro);
      if (family && st !== 'work') p.push((first ? 'Mi familia: ' : 'Familia: ') + family + '.');
      if (study) p.push((first ? 'Estudié ' : 'Estudios: ') + study + '.');
      if (work) p.push((first ? (st === 'school' ? 'En mi tiempo libre y mis estudios, participo en ' : 'Hoy participo en ') : 'Área de trabajo: ') + work + '.');
      if (hobby && st !== 'work') p.push((first ? 'Me encanta ' : 'Pasatiempos: ') + hobby + '.');
      if (dream) p.push((first ? 'Mi sueño: ' : 'Metas para el futuro: ') + dream + '.');
      out(p.join(st === 'work' ? ' ' : '\n\n'));
      status('Léala, corríjala y agregue un cuento corto.');
    });
  }

  if (kind === 'bday') {
    var W = {
      warm: ['¡Feliz cumpleaños, {n}! Entre las reuniones y los correos, usted es quien hace el día más agradable. Le deseo un año bueno, saludable y tranquilo.',
        '¡{n}, feliz cumpleaños! Es un gusto trabajar a su lado. Ojalá encuentre muchos motivos para sonreír este año, también fuera de la oficina.',
        'Querido/a {n}, feliz cumpleaños. Gracias por la ayuda, la paciencia y el corazón. Que todo lo que usted da le regrese.'],
      short: ['¡Feliz cumpleaños, {n}! Por un año de salud, alegría y éxito.', '¡Feliz cumpleaños, {n}! Es un gusto tenerlo/a en el equipo.', '{n}, que viva hasta los 120 años, y que su café siempre esté caliente.'],
      funny: ['¡Feliz cumpleaños, {n}! Hemos decidido que hoy queda exento/a de responder correos. La decisión no fue aprobada, pero lo intentaremos.',
        '¡{n}, feliz cumpleaños! Le deseamos un año en el que todas las reuniones terminen antes.',
        '¡Feliz cumpleaños, {n}! Que la impresora siempre funcione, que su lugar de estacionamiento lo espere y que el pastel de la cocina no se acabe antes de que llegue.'],
      formal: ['Querido/a {n}, reciba mis cálidos deseos en su cumpleaños. Le deseamos un año de salud, realización y éxito en todo lo que emprenda.',
        'Para {n}, feliz cumpleaños. Valoramos mucho su aporte y esperamos seguir trabajando juntos.',
        '{n}, le deseamos lo mejor en su cumpleaños. Que sea un año de trabajo gratificante y tiempo de calidad con la familia.'],
      team: ['{n}, de parte de todo el equipo: ¡feliz cumpleaños! Usted es una parte importante de nosotros, y nos alegra que esté aquí. ¡Que tenga un año excelente!',
        'Todos juntos: ¡feliz cumpleaños, {n}! Que su año esté lleno de éxitos, y que sigamos celebrándolos juntos.',
        'Feliz cumpleaños a {n} de parte de todos sus amigos del trabajo. Gracias por estar siempre dispuesto/a a ayudar. ¡Hasta los 120!']
    };
    var i = 0;
    var make = function () {
      var list = W[val('tone') || 'warm'];
      var t = list[i % list.length].split('{n}').join(val('name') || 'Querido/a amigo/a');
      if (val('extra')) t += '\n' + val('extra');
      if (val('from')) t += '\n\nCon cariño, ' + val('from');
      out(t); status('');
    };
    on('[data-make]', function () { i = 0; make(); });
    on('[data-next]', function () { i++; make(); });
  }

  if (kind === 'preda') {
    on('[data-check]', function () {
      var n = all('input[data-s]:checked').length, urgent = all('input[data-u]:checked').length;
      var r;
      if (urgent) r = 'Marcó algo que no puede esperar. Dolor en el pecho, falta de aire o desmayo: llame ahora a Magen David Adom (MDA) al 101. Pensamientos de hacerse daño: llame a ERAN al 1201 o al 101, o acuda a una sala de emergencias, y no se quede solo/a.';
      else if (n >= 5) r = 'Consultó ' + n + ' síntomas. Es mucho para cargar solo/a. Es buena idea consultar con su médico de cabecera o con un terapeuta, sobre todo si esto continúa o afecta su funcionamiento diario.';
      else if (n) r = 'Consultó ' + n + ' síntomas. Reacciones como estas son comunes después de una ruptura. Si no disminuyen con el tiempo o alteran su vida diaria, consulte con un profesional.';
      else r = 'No marcó ningún síntoma. Aun así, está bien sentirse triste.';
      out(r + '\n\nEsto no es un diagnóstico.');
      status('');
    });
  }
})();
