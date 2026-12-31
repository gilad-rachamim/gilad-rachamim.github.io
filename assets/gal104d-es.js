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
      status(n === boxes.length ? 'Recorrió todos los pasos. Si los síntomas continúan, comuníquese con el fabricante o con la línea 119.' : 'Completados ' + n + ' de ' + boxes.length + ' pasos.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
  }

  if (kind === 'chimum') {
    on('[data-check]', function () {
      var age = val('age'), benefit = val('benefit'), supp = val('supp');
      if (!age || !benefit || !supp) { out(''); status('Responda las tres preguntas.'); return; }
      var r;
      if (age === 'no') r = 'Según sus respuestas: probablemente no. La ayuda está destinada a personas que alcanzaron la edad de jubilación.';
      else if (benefit === 'none') r = 'Según sus respuestas: no es seguro. Existen grupos adicionales (por ejemplo, beneficiarios de apoyo de ingresos a partir de la edad de jubilación). Consulte por teléfono al *9696 o al *6050.';
      else if (benefit === 'disab' || supp === 'yes') r = 'Según sus respuestas: parece que está en el grupo elegible. La ayuda se paga automáticamente con la prestación de octubre. Si no llegó, comuníquese con *6050.';
      else if (supp === 'unsure') r = 'Vale la pena revisar su recibo de sueldo o su cuenta personal en línea para ver si recibió un suplemento de ingreso en octubre, noviembre o diciembre.';
      else r = 'Según sus respuestas: sin suplemento de ingreso y sin adicional por discapacidad, probablemente no es elegible. Si sus ingresos son bajos, revise si tiene derecho al suplemento de ingreso.';
      out(r + '\n\nEsta es solo una verificación general. La decisión la toma Bituach Leumi (Seguro Nacional).');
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
      var intro = first ? 'Mi nombre es ' + name + '.' : name + '.';
      if (born || place) intro += ' ' + (first ? 'Nací' : 'Año y lugar de nacimiento:') + (born ? ' en ' + born : '') + (place ? ' de ' + place : '') + '.';
      p.push(intro);
      if (family && st !== 'work') p.push((first ? 'Mi familia: ' : 'Familia: ') + family + '.');
      if (study) p.push((first ? 'Estudié ' : 'Estudios: ') + study + '.');
      if (work) p.push((first ? (st === 'school' ? 'En mi tiempo libre y en mis estudios, me dedico a ' : 'Hoy trabajo en ') : 'Área de trabajo: ') + work + '.');
      if (hobby && st !== 'work') p.push((first ? 'Me encanta ' : 'Pasatiempos: ') + hobby + '.');
      if (dream) p.push((first ? 'Mi sueño: ' : 'Metas a futuro: ') + dream + '.');
      out(p.join(st === 'work' ? ' ' : '\n\n'));
      status('Léalo, haga correcciones y agregue una historia corta.');
    });
  }

  if (kind === 'bday') {
    var W = {
      warm: ['¡Feliz cumpleaños, {n}! Entre las reuniones y los correos, eres quien hace más agradable el día. Te deseo un año bueno, sano y tranquilo.',
        '¡{n}, mazal tov! Es un placer trabajar a tu lado. Que encuentres muchos motivos para sonreír este año, también fuera de la oficina.',
        'Querido/a {n}, mazal tov en tu cumpleaños. Gracias por tu ayuda, tu paciencia y tu corazón. Que todo lo que das te regrese.'],
      short: ['¡Mazal tov, {n}! Te deseo un año de salud, alegría y éxito.', '¡Feliz cumpleaños, {n}! Es genial tenerte en el equipo.', '{n}, que cumplas 120 años, y que tu café siempre esté caliente.'],
      funny: ['¡Mazal tov, {n}! Hoy queda decidido que estás exenta de responder correos. La decisión no fue aprobada, pero vamos a intentarlo.',
        '¡{n}, feliz cumpleaños! Te deseo un año en el que todas las reuniones terminen temprano.',
        '¡Mazal tov, {n}! Que la impresora siempre funcione, que siempre haya un lugar para estacionar esperándote y que la torta de la cocina nunca se acabe antes de que llegues.'],
      formal: ['Hola {n}, te envío mis mejores deseos en tu cumpleaños. Que tengas un año de salud, realización y éxito en todo lo que hagas.',
        'Para {n}, mazal tov en tu cumpleaños. Valoramos mucho tu aporte y esperamos seguir trabajando juntos.',
        '{n}, mis mejores deseos en tu cumpleaños. Que sea un año de trabajo gratificante y tiempo de calidad con la familia.'],
      team: ['{n}, de parte de todo el equipo: ¡mazal tov! Eres una parte importante de nosotros y nos alegra que estés aquí. ¡Que tengas un excelente año!',
        'Todos juntos: ¡feliz cumpleaños, {n}! Que tu año esté lleno de logros, y que sigamos celebrándolos juntos.',
        '¡Mazal tov a {n} de parte de todos tus amigos del trabajo! Gracias por estar siempre dispuesta a ayudar. ¡Hasta los 120!']
    };
    var i = 0;
    var make = function () {
      var list = W[val('tone') || 'warm'];
      var t = list[i % list.length].split('{n}').join(val('name') || 'Querido amigo');
      if (val('extra')) t += '\n' + val('extra');
      if (val('from')) t += '\n\nCon mis mejores deseos, ' + val('from');
      out(t); status('');
    };
    on('[data-make]', function () { i = 0; make(); });
    on('[data-next]', function () { i++; make(); });
  }

  if (kind === 'preda') {
    on('[data-check]', function () {
      var n = all('input[data-s]:checked').length, urgent = all('input[data-u]:checked').length;
      var r;
      if (urgent) r = 'Marcó algo que no debe esperar. Dolor en el pecho, falta de aire o desmayo: llame ya a Magen David Adom al 101. Pensamientos de hacerse daño: llame a ERAN al 1201 o al 101, o acuda a una sala de emergencias, y no se quede solo.';
      else if (n >= 5) r = 'Marcó ' + n + ' síntomas. Es mucho para llevar solo. Vale la pena consultar a su médico de cabecera o a un terapeuta, sobre todo si esto continúa o afecta su funcionamiento.';
      else if (n) r = 'Marcó ' + n + ' síntomas. Reacciones como estas son comunes después de una ruptura. Si no disminuyen con el tiempo o alteran su vida diaria, consulte a un profesional.';
      else r = 'No marcó ningún síntoma. Aun así, puede sentirse triste.';
      out(r + '\n\nEsto no es un diagnóstico.');
      status('');
    });
  }
})();
