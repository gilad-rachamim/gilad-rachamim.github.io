// הודעה ראשונה (/kelim/shiduchim/hodaa-rishona/): 3 נוסחים לפי 3 דברים מהכרטיס ו-2 על עצמי, ו"איך אומרים לא בכבוד".
// תבניות בלבד, בדפדפן. שום טקסט לא נשלח לשרת.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hodaa', { how: how }); }
  var st = { to: 'f', me: 'm', variant: 0, no: 'f' };
  function v(id) { return $(id).value.trim().replace(/[.!?,]+$/, ''); }
  function g(who, m, f) { return who === 'f' ? f : m; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; }

  function build() {
    var name = v('sm-name'), things = [v('sm-a'), v('sm-b'), v('sm-c')].filter(Boolean), mine = [v('sm-d'), v('sm-e')].filter(Boolean), myName = v('sm-my');
    if (!things.length) return null;
    var T = st.to, M = st.me, first = things[0], all = list(things), me = list(mine), n = st.variant % 3;
    var hi = name ? 'Hola ' + name : 'Hola', sign = myName ? '\n' + myName : '';
    var q = g(T, ['¿Qué es lo que más le atrae de eso?', '¿Cómo empezó con eso?', '¿Tiene alguna buena anécdota sobre eso?'], ['¿Qué es lo que más le atrae de eso?', '¿Cómo empezó con eso?', '¿Tiene alguna buena anécdota sobre eso?'])[n];
    var warm = [
      hi + '.\nLeí su tarjeta, y lo que vi sobre esto: ' + first + ' me llegó.' + (me ? '\nUn poco sobre mí: ' + me + '.' : '') + '\nSería un gusto conocernos, si a usted también le parece. ' + q + sign,
      hi + ' :)\nUn detalle de su tarjeta me sacó una sonrisa, en especial: ' + first + '.' + (me ? '\nDe mi parte: ' + me + '.' : '') + '\n¿Le gustaría que nos conociéramos? ' + q + sign,
      hi + ', que tenga buena semana.\nLo que leí sobre usted me llegó, en especial: ' + '"' + first + '".' + (me ? '\nEn breve sobre mí: ' + me + '.' : '') + '\nSi a usted también le parece bien, ' + g(T, 'sería un gusto leerlo', 'sería un gusto leerla') + '. ' + q + sign
    ][n];
    var light = [
      hi + '! Vi: ' + first + ', y pensé que tenía que preguntar: ' + q + (me ? '\n(a cambio, le contaré sobre: ' + me + ')' : '') + sign,
      hi + ', una pregunta importante para empezar: ' + first + ': ¿pasión de toda la vida o descubrimiento reciente?' + (me ? '\nLo mío es: ' + me + '.' : '') + sign,
      hi + '! Tenemos de qué hablar: ' + all + '.' + (me ? '\nY ' + g(M, 'agrego', 'agrego') + ' a la lista: ' + me + '.' : '') + '\n¿Por dónde empezamos?' + sign
    ][n];
    var direct = [
      hi + ', ' + (myName ? 'me llamo ' + myName + '. ' : '') + 'leí su tarjeta y ' + g(M, 'me gustaría', 'me gustaría') + ' conocerle con miras a una relación seria.\nLo que me llamó la atención: ' + all + '.' + (me ? '\nSobre mí: ' + me + '.' : '') + '\n¿Estaría de acuerdo en conversar?',
      hi + '. Le escribo porque vi un rumbo en común: ' + all + '.' + (me ? '\nEn breve sobre mí: ' + me + '.' : '') + '\nSi le parece bien, podemos empezar con una llamada corta esta semana.' + sign,
      hi + ', me gustaría conocerle. Me fijé en: ' + all + '.' + (me ? '\nDe mi parte: ' + me + '.' : '') + '\n' + g(T, 'Dígame', 'Dígame') + ' si le parece bien; si no, no hay problema, y que le vaya muy bien.' + sign
    ][n];
    return [['cálido', warm], ['ligero', light], ['directo', direct]];
  }

  function card(title, text, how) {
    var d = document.createElement('div'); d.className = 'sh-msgcard';
    var h = document.createElement('h3'); h.textContent = title; var p = document.createElement('p'); p.textContent = text;
    var row = document.createElement('div'); row.className = 'sh-row';
    var c = document.createElement('button'); c.type = 'button'; c.className = 'btn btn-line btn-sm'; c.textContent = 'Copiar';
    c.onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(p.textContent) : Promise.reject()).then(function () { c.textContent = 'Copiado ✓'; setTimeout(function () { c.textContent = 'Copiar'; }, 2000); }).catch(function () { window.prompt('Copie esto:', p.textContent); });
      used(how);
    };
    row.appendChild(c); d.appendChild(h); d.appendChild(p); d.appendChild(row); return d;
  }
  function show() {
    var box = $('sm-out'), r = build(); box.textContent = '';
    if (!r) { var p = document.createElement('p'); p.className = 'sh-msg'; p.textContent = 'Anote al menos una cosa que figure en la tarjeta.'; box.appendChild(p); return; }
    r.forEach(function (x) { box.appendChild(card('Estilo ' + x[0], x[1], 'copy')); });
  }

  var NOS = [
    ['Después de una llamada o mensajes', function (t, m) { return 'Hola, gracias por ' + 'la conversación y por su sinceridad. Lo pensé y siento que no es el rumbo adecuado para mí. ' + g(t, 'Usted es una buena persona', 'Usted es una buena persona') + ', y le deseo que muy pronto encuentre su zivug.'; }],
    ['Después de una cita', function (t, m) { return 'Hola, gracias por la cita y por su tiempo. Fue agradable conocerle, pero no sentí la conexión que busco, así que prefiero no continuar. Mucho éxito y buenas noticias.'; }],
    ['Cuando no hay interés desde el principio', function (t, m) { return 'Hola, gracias por su mensaje, no es algo que se dé por sentado. No creo que pueda funcionar, y ' + g(m, 'prefiero', 'prefiero') + ' decírselo con sinceridad en vez de dejar' + g(t, 'lo esperando', 'la esperando') + '. ¡Que le vaya muy bien!'; }],
    ['Terminar una relación que ya duró un tiempo', function (t, m) { return 'Hola, para mí es importante ser ' + g(m, 'honesto', 'honesta') + ' con usted. A pesar de los buenos momentos, tomé la decisión de terminar. No es fácil escribirlo. Gracias por todo lo que aportó, y ' + g(t, 'usted merece', 'usted merece') + ' una relación plena. Si quiere hablarlo una vez, ' + 'estoy para eso.'; }]
  ];
  function showNo() {
    var box = $('sm-no-out'); box.textContent = '';
    NOS.forEach(function (x) {
      var text = x[1](st.no, st.no === 'f' ? 'm' : 'f');
      if (st.no === 'f') text = text.replace('Si quiere hablarlo', 'Si quiere hablarlo');
      box.appendChild(card(x[0], text, 'copy_no'));
    });
  }

  function chips(id, key, then) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[key] = b.value;
      if (key === 'to') st.me = b.value === 'f' ? 'm' : 'f';
      then();
    });
  }
  chips('sm-to', 'to', show); chips('sm-no', 'no', showNo);
  $('sm-form').addEventListener('submit', function (e) { e.preventDefault(); show(); used('build'); $('sm-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('sm-more').addEventListener('click', function () { st.variant++; show(); used('variant'); });
  // הדוגמה מוחלפת בלחיצה הראשונה על שדה
  var cleared = false;
  $('sm-form').addEventListener('focusin', function (e) {
    if (cleared || e.target.tagName !== 'INPUT') return; cleared = true;
    Array.prototype.forEach.call(this.querySelectorAll('input'), function (i) { i.placeholder = i.value; i.value = ''; });
  });
  show(); showNo();
})();
