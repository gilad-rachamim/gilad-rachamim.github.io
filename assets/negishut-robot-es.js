/* אני לא רובוט: אשף, תרגול ומכתב. הכול בדפדפן, שום דבר לא נשלח ולא נשמר. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var out = $('nr-out');
  if (!out) return;

  /* ---------- א. אשף ---------- */
  var Core = window.NegishutRobotCore;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var lastText = '';
  function steps(dev, sit) {
    var s = Core.steps(dev, sit);
    var h = '<h3>' + esc(s.title) + '</h3><p>Dispositivo: ' + esc(s.device) + '.</p><ol>';
    for (var i = 0; i < s.items.length; i++) h += '<li>' + esc(s.items[i]) + '</li>';
    h += '</ol>';
    if (s.extra) h += '<h3>Un consejo de Apple que le ahorra verificaciones</h3><p>' + esc(s.extra) + '</p>';
    h += '<p><button type="button" class="btn btn-line" id="nr-say">Leer los pasos en voz alta</button> <button type="button" class="btn btn-line" id="nr-stop" hidden>Detener la lectura</button></p>';
    lastText = s.title + '. ' + s.items.map(function (x, i) { return 'Paso ' + (i + 1) + '. ' + x; }).join(' ') + (s.extra ? ' ' + s.extra : '');
    return h;
  }

  function wiz(move) {
    var d = document.querySelector('input[name=nr-dev]:checked');
    var s = document.querySelector('input[name=nr-sit]:checked');
    if (!d || !s) return;
    out.innerHTML = steps(d.value, s.value);
    bindSay();
    if (move) out.focus();
  }
  /* הקראת הצעדים בקול המכשיר (עברית), עם כפתור עצירה. לקורא מסך יש את הרשימה כטקסט, וזה לשאר האנשים. */
  function bindSay() {
    var go = $('nr-say'), stop = $('nr-stop');
    if (!go) return;
    if (!('speechSynthesis' in window)) { go.hidden = true; return; }
    function end() { stop.hidden = true; go.hidden = false; }
    go.addEventListener('click', function () {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(lastText);
      u.lang = 'es-ES';
      u.onend = u.onerror = end;
      window.speechSynthesis.speak(u);
      go.hidden = true; stop.hidden = false; stop.focus();
    });
    stop.addEventListener('click', function () { window.speechSynthesis.cancel(); end(); go.focus(); });
  }
  var radios = document.querySelectorAll('input[name=nr-dev],input[name=nr-sit]');
  for (var r = 0; r < radios.length; r++) {
    radios[r].addEventListener('change', function () { wiz(false); });
  }

  /* ---------- ב. תרגול ---------- */
  var cb = $('nr-cb');
  function toggleCb() {
    var on = cb.getAttribute('aria-checked') === 'true';
    cb.setAttribute('aria-checked', on ? 'false' : 'true');
    $('nr-pr-msg').className = 'nr-msg ok';
    $('nr-pr-msg').textContent = on ? 'La casilla no está marcada' : 'La casilla está marcada. Es solo una práctica.';
  }
  cb.addEventListener('click', toggleCb);
  cb.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') { e.preventDefault(); toggleCb(); }
  });

  var code = '';
  function newCode() {
    var a = new Uint32Array(4), s = '';
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < 4; i++) s += (a[i] % 10);
    code = s;
    $('nr-show').textContent = s.split('').join(' ');
    $('nr-ans').value = '';
  }
  function speak() {
    var msg = $('nr-pr-msg');
    if (!('speechSynthesis' in window)) {
      msg.className = 'nr-msg bad';
      msg.textContent = 'Este navegador no lee en voz alta. Abra la sección «No tengo sonido» para ver los dígitos.';
      return;
    }
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(code.split('').join(', '));
    u.lang = 'es-ES';
    u.rate = 0.8;
    window.speechSynthesis.speak(u);
  }
  $('nr-play').addEventListener('click', speak);
  $('nr-new').addEventListener('click', function () {
    newCode();
    $('nr-pr-msg').className = 'nr-msg';
    $('nr-pr-msg').textContent = 'Hay un reto nuevo listo. Pulse Reproducir.';
    $('nr-ans').focus();
  });
  $('nr-ans').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); verify(); }
    if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); speak(); }
  });
  $('nr-ans').addEventListener('input', function () {
    this.value = this.value.replace(/[^0-9]/g, '').slice(0, 4);
  });
  function verify() {
    var m = $('nr-pr-msg'), v = $('nr-ans').value;
    if (v === code) {
      m.className = 'nr-msg ok';
      m.textContent = 'Correcto. Ha superado la práctica. En un sitio real, esto marcaría la casilla.';
    } else {
      m.className = 'nr-msg bad';
      m.textContent = 'Incorrecto. No pasa nada; aquí tiene un reto nuevo. Pulse Reproducir.';
      newCode();
    }
  }
  $('nr-verify').addEventListener('click', verify);
  newCode();

  /* ---------- ג. מכתב ---------- */
  var WHAT = {
    img: 'el sitio exige una verificación seleccionando imágenes y no hay ninguna alternativa que funcione con lector de pantalla',
    aud: 'el reto de audio de la verificación está bloqueado o no funciona, y no puedo continuar',
    slid: 'el sitio exige una verificación arrastrando una pieza o girando una imagen, algo imposible de hacer sin ver',
    loop: 'la verificación se repite una y otra vez y no me permite continuar'
  };
  function letter() {
    var site = $('nr-site').value.trim() || '[nombre del sitio]';
    var name = $('nr-name').value.trim();
    var t = 'Buenos días:\n\n' +
      'Soy una persona ciega y utilizo un lector de pantalla. Intenté usar el sitio «' + site + '» y me encontré con un problema: ' + WHAT[$('nr-what').value] + '.\n\n' +
      'Por ello, no puedo completar la gestión por mi cuenta.\n\n' +
      'Solicito:\n' +
      '1. Una alternativa accesible a la verificación, por ejemplo un reto de audio que funcione o una verificación no visual.\n' +
      '2. Mientras no exista una alternativa, una vía humana para completar la gestión, por ejemplo por teléfono.\n' +
      '3. Acuse de recibo y aviso de la fecha en que se corregirá.\n\n' +
      'Un sitio abierto al público debe ser accesible según la norma israelí 5568, y la declaración de accesibilidad incluye los datos del coordinador de accesibilidad; por eso les escribo.\n\n' +
      'Gracias de antemano por su ayuda.\n' + (name || '[nombre]');
    $('nr-letter').value = t;
    var enc = encodeURIComponent(t);
    $('nr-mail').href = 'mailto:?subject=' + encodeURIComponent('Solicitud de una alternativa accesible a la verificación del sitio') + '&body=' + enc;
    $('nr-wa').href = 'https://wa.me/?text=' + enc;
  }
  var fields = ['nr-site', 'nr-what', 'nr-name'];
  for (var f = 0; f < fields.length; f++) {
    $(fields[f]).addEventListener('input', letter);
    $(fields[f]).addEventListener('change', letter);
  }
  $('nr-letter').addEventListener('input', function () {
    var enc = encodeURIComponent(this.value);
    $('nr-mail').href = 'mailto:?subject=' + encodeURIComponent('Solicitud de una alternativa accesible a la verificación del sitio') + '&body=' + enc;
    $('nr-wa').href = 'https://wa.me/?text=' + enc;
  });
  $('nr-copy').addEventListener('click', function () {
    var m = $('nr-lt-msg'), ta = $('nr-letter');
    function ok() { m.className = 'nr-msg ok'; m.textContent = 'La carta se ha copiado.'; }
    function bad() { ta.focus(); ta.select(); m.className = 'nr-msg bad'; m.textContent = 'La copia automática no ha funcionado. El texto está seleccionado; pulse Ctrl+C.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(ok, bad);
    } else { bad(); }
  });
  letter();
})();
