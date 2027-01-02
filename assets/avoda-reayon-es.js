// הכנה לראיון עבודה: שאלות נפוצות + התשובות שלי + מה אני רוצה לשאול → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ.
// נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('re-form'), card = $('re-card');
  if (!form || !card) return;
  var KEY = 'kelim-avoda-reayon', TOOL = 'avoda_reayon';
  var QS = [
    ['q1', 'Cuénteme un poco sobre usted'],
    ['q2', '¿Por qué quiere trabajar precisamente aquí?'],
    ['q3', '¿Qué hacía en su último trabajo?'],
    ['q4', '¿Cuáles son sus fortalezas?'],
    ['q5', '¿Qué le cuesta más, y cómo lo maneja?'],
    ['q6', 'Cuente una vez en que resolvió un problema en el trabajo'],
    ['q7', '¿Cómo trabaja con otras personas y con un jefe?'],
    ['q8', '¿Por qué dejó su trabajo anterior?'],
    ['q9', '¿Cuándo puede empezar, y en qué horarios?'],
    ['q10', '¿Por qué deberíamos elegirlo a usted?']
  ];
  var FIELDS = ['at', 'when', 'where', 'ask', 'bring'].concat(QS.map(function (q) { return q[0]; }));
  var EX = { demo: 1, theme: 'lavan', blank: 0, at: 'Centro logístico, puesto de bodeguero', when: 'Martes, 10:00', where: 'Zona industrial, 2.º piso. Preguntar por Sarit, de recursos humanos.',
    q1: 'Tengo 27 años y vivo en Ashkelon. Trabajé tres años como repartidor y dos en una bodega. Me gusta el trabajo ordenado y físico.',
    q2: 'Un amigo que trabaja aquí me contó que hay organización y buen trato a los empleados. Busco un puesto estable, a largo plazo.',
    q3: 'Recepción de mercancía, inventario y orden de la bodega. En el último año también capacité a los empleados nuevos.',
    q4: 'La responsabilidad y la precisión. Cuando digo que voy, voy.',
    q5: 'A veces el mucho ruido y el desorden me pesan. Trabajo con una lista y ordeno el lugar para que todo esté tranquilo y claro.',
    q6: 'Una vez llegó un camión con un pedido equivocado. Detuve todo, revisé la factura y llamé al proveedor antes de que entrara la mercancía.',
    q7: 'Bien. Escucho, pregunto cuando algo no está claro y no me ofendo con una observación.',
    q8: 'La bodega se mudó a otra ciudad, y yo quería trabajar cerca de casa.',
    q9: 'Puedo en dos semanas. Mañana y tarde, menos las noches.',
    q10: 'Porque tengo justo esa experiencia, y vengo a trabajar a largo plazo.',
    ask: '¿Cómo es un día normal en este puesto?\n¿Quién será mi jefe directo?\n¿Cómo es la capacitación al principio?\n¿Cuándo puedo esperar una respuesta?',
    bring: 'CV impreso, licencia de montacargas, carta de recomendación' };
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  var st;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null') || copy(EX); } catch (e) { st = copy(EX); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(k) { return v(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  $('re-qs').innerHTML = QS.map(function (q) {
    return '<div class="field"><label for="re-' + q[0] + '">' + q[1] + '</label><textarea id="re-' + q[0] + '" name="' + q[0] + '" maxlength="500"></textarea></div>';
  }).join('');
  var text = '';
  function draw() {
    $('re-demo').hidden = !st.demo;
    var th = st.theme || 'lavan';
    card.className = 'av-card t-' + th;
    [].forEach.call($('re-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === th); });
    var shown = QS.filter(function (q) { return v(q[0]) || st.blank; });
    var ask = lines('ask');
    var h = '<h3>Preparación para la entrevista</h3><p class="s2">' + esc(v('at') || 'Dónde y para qué puesto') + '</p>' +
      ((v('when') || v('where')) ? '<p class="ct">' + [v('when'), v('where')].filter(Boolean).map(esc).join(' · ') + '</p>' : '');
    if (shown.length) h += '<h4>Lo que quiero decir</h4>' + shown.map(function (q) {
      return '<div class="qa"><b>' + q[1] + '</b><p class="ans' + (v(q[0]) ? '' : ' blank') + '">' + esc(v(q[0])) + '</p></div>';
    }).join('');
    if (ask.length) h += '<h4>Lo que quiero preguntar</h4><ol>' + ask.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if (v('bring')) h += '<h4>Qué llevar</h4><p class="nt">' + esc(v('bring')) + '</p>';
    if (!shown.length && !ask.length) h += '<p class="s2">Complete arriba, y la hoja se arma aquí.</p>';
    h += '<p class="ft">Respirar, sonreír y hablar con mis palabras.</p>';
    card.innerHTML = h;
    text = '*Preparación para la entrevista*' + (v('at') ? '\n' + v('at') : '') + (v('when') ? '\n' + v('when') : '') + (v('where') ? '\n' + v('where') : '') +
      QS.filter(function (q) { return v(q[0]); }).map(function (q) { return '\n\n*' + q[1] + '*\n' + v(q[0]); }).join('') +
      (ask.length ? '\n\n*Lo que quiero preguntar*\n' + ask.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : '') +
      (v('bring') ? '\n\n*Qué llevar*\n' + v('bring') : '');
    $('re-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { FIELDS.forEach(function (k) { form.querySelector('[name=' + k + ']').value = st[k] || ''; }); $('re-blank').checked = !!st.blank; }
  form.addEventListener('input', function (e) {
    if (e.target.id === 're-blank') { st.blank = e.target.checked ? 1 : 0; save(); draw(); return; }
    FIELDS.forEach(function (k) { st[k] = form.querySelector('[name=' + k + ']').value; });
    st.demo = 0; save(); draw();
  });
  $('re-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { st = { demo: 0, theme: st.theme, blank: 1 }; save(); fill(); draw(); }
  $('re-clear').addEventListener('click', clear);
  $('re-new').addEventListener('click', function () { if (st.demo || confirm('¿Borrar toda la hoja?')) clear(); });
  $('re-print').addEventListener('click', function () { used('print'); window.print(); });
  $('re-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
