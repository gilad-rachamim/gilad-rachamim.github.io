// הכנה לוועדה: טופס → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ. נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('va-form'), card = $('va-card');
  if (!form || !card) return;
  var KEY = 'kelim-shikum-vaada', TOOL = 'shikum_vaada';
  var F = [['what', ''], ['name', ''], ['sheina', 'Sueño'], ['avoda', 'Trabajo o estudios'], ['bait', 'En casa y en la familia'], ['yetzia', 'Salir de casa, conducir, lugares concurridos'],
    ['rikuz', 'Concentración y memoria'], ['guf', 'Cuerpo y dolores'], ['yom', 'Un día normal mío'], ['ozer', 'Qué y quién me ayuda'], ['q', 'Preguntas para hacer'], ['lehavi', 'Lo que llevé']];
  var HARD = ['sheina', 'avoda', 'bait', 'yetzia', 'rikuz', 'guf'];
  // בכניסה הראשונה: דוגמה מלאה, כדי שיהיה ברור איך הדף נראה. מוחקים וכותבים במקום.
  var EX = { demo: 1, theme: 'lavan', what: 'Comisión médica, lunes 9:00', name: '',
    sheina: 'Me despierto tres o cuatro veces por noche. Casi todas las mañanas amanezco cansado.',
    avoda: 'Me cuesta aguantar una jornada completa de trabajo. Después de dos horas necesito un descanso largo.',
    bait: 'Un ruido fuerte me sobresalta. A veces pierdo la paciencia con los niños y después me arrepiento.',
    yetzia: 'Evito los centros comerciales y los eventos grandes. Solo conduzco por caminos que conozco.',
    rikuz: 'Olvido las citas si no las anoto. Me cuesta leer una carta larga hasta el final.',
    guf: 'Dolor de espalda después de más de una hora sentado.',
    yom: 'Me levanto después de una mala noche, intento trabajar unas horas y vuelvo a casa a descansar. Por la noche no tengo fuerzas para salir.',
    ozer: 'Un tratamiento una vez por semana. Una caminata por la mañana. Un familiar me recuerda las citas.',
    q: '¿Cuál es el paso después de la comisión y cuándo llegará la respuesta?\n¿Se puede recibir la decisión por escrito?\n¿A quién acudir si hay dudas sobre la decisión?',
    lehavi: 'La citación, las cartas de los médicos, la lista de medicamentos' };
  var st = {};
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); st = sv || JSON.parse(JSON.stringify(EX)); } catch (e) { st = JSON.parse(JSON.stringify(EX)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(k) { return v(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  var text = '';
  function draw() {
    $('va-demo').hidden = !st.demo;
    card.className = 'sk-card t-' + (st.theme || 'lavan');
    [].forEach.call($('va-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === (st.theme || 'lavan')); });
    var title = 'Preparación para la comisión' + (v('name') ? ' – ' + v('name') : '');
    var hard = HARD.filter(function (k) { return v(k); });
    var rest = F.slice(8).filter(function (f) { return v(f[0]); });
    var html = '<h3>' + esc(title) + '</h3><p class="s2">' + (v('what') ? esc(v('what')) : 'Lo que es importante para mí contar y preguntar') + '</p>';
    if (hard.length) html += '<h4>Lo que me cuesta en el día a día</h4><ul>' + hard.map(function (k) { var f = F.filter(function (x) { return x[0] === k; })[0]; return '<li><b>' + f[1] + ':</b> ' + esc(v(k)) + '</li>'; }).join('') + '</ul>';
    html += rest.map(function (f) {
      if (f[0] === 'q') return '<h4>' + f[1] + '</h4><ol>' + lines('q').map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
      return '<h4>' + f[1] + '</h4><p class="nt">' + esc(v(f[0])) + '</p>';
    }).join('');
    if (!hard.length && !rest.length) html += '<p class="s2">Complete arriba y la hoja se arma aquí.</p>';
    html += '<p class="ft">Escribí esto en casa, para no olvidar nada en la comisión.</p>';
    card.innerHTML = html;
    text = title + (v('what') ? '\n' + v('what') : '') +
      (hard.length ? '\n\n*Lo que me cuesta en el día a día*\n' + hard.map(function (k) { var f = F.filter(function (x) { return x[0] === k; })[0]; return '▫️ ' + f[1] + ': ' + v(k); }).join('\n') : '') +
      rest.map(function (f) { return '\n\n*' + f[1] + '*\n' + (f[0] === 'q' ? lines('q').map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : v(f[0])); }).join('');
    $('va-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { F.forEach(function (f) { form.querySelector('[name=' + f[0] + ']').value = st[f[0]] || ''; }); }
  form.addEventListener('input', function () {
    F.forEach(function (f) { st[f[0]] = form.querySelector('[name=' + f[0] + ']').value; });
    st.demo = 0; save(); draw();
  });
  $('va-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { var t = st.theme; st = { demo: 0, theme: t }; save(); fill(); draw(); }
  $('va-clear').addEventListener('click', clear);
  $('va-new').addEventListener('click', function () { if (st.demo || confirm('¿Borrar toda la hoja?')) clear(); });
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  $('va-print').addEventListener('click', function () { used('print'); window.print(); });
  $('va-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
