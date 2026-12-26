// הודעות מוכנות: מצבים × נוסחים, עם מילוי שם ({n}). שליחה בווטסאפ או העתקה. הבחירה האחרונה נשמרת בטלפון.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('hd-msgs');
  if (!box) return;
  var KEY = 'kelim-hodaot';
  var M = [
    ['late', 'Retraso', [
      'Hola{ ,n}, voy un poco atrasado; llego en unos quince minutos. Disculpe la espera 🙏',
      '{n}, solo para avisarle: voy unos minutos tarde. ¡Ya estoy en camino!',
      'Hola{ ,n}, tuve un contratiempo y voy a llegar como media hora tarde. Si no le conviene, podemos fijar otro momento. Mil disculpas.']],
    ['cancel', 'Cancelar o posponer', [
      'Hola{ ,n}, lo siento mucho, pero hoy no podré ir. ¿Podemos fijar otro día esta semana?',
      '{n}, lamentablemente tengo que cancelar lo que teníamos planeado y me apena mucho. ¿Cuándo podríamos volver a quedar?',
      'Hola{ ,n}, me surgió un imprevisto que no puedo aplazar. Disculpe el aviso tan tarde. Con gusto fijamos otra cita cuando le quede bien.']],
    ['yes', 'Confirmar', [
      'Hola{ ,n}, ¡con mucho gusto asistiremos! Gracias por la invitación 😊',
      '{n}, confirmamos nuestra asistencia; ahí estaremos, con la ayuda de Dios. ¡Lo esperamos con ilusión!',
      'Muchas gracias por la invitación{ ,n}. Lamentablemente no podremos ir, pero compartimos su alegría y le enviamos nuestros mejores deseos.']],
    ['thanks', 'Gracias', [
      'Hola{ ,n}, quería darle las gracias de todo corazón. Me ayudó de verdad ❤',
      '{n}, ¡muchísimas gracias! No es algo que se dé por sentado. Si necesita cualquier cosa, aquí estoy.',
      'Gracias{ ,n} por una velada tan agradable. Fue un verdadero placer; nos vemos pronto en ocasiones alegres 🙂']],
    ['shalom', 'Saber de usted', [
      'Hola{ ,n}, ¡cuánto tiempo! Hoy pensé en usted y quería saber cómo está 🙂',
      '{n}, ¿cómo está? Se le extraña. ¿Qué tal si hablamos esta semana, o tomamos un café?',
      'Hola{ ,n}, solo quería decirle que pienso en usted. Espero que todo vaya bien.']],
    ['refua', 'Refuá shlemá', [
      'Hola{ ,n}, supe que no se ha sentido bien. Le deseo refuá shlemá, una pronta recuperación 🙏 ¿Necesita algo?',
      '{n}, pensamos en usted y rezamos por su salud. Si podemos ayudar (compras, traslados, niños), solo díganos.',
      '¡Refuá shlemá{ ,n}! Que recupere pronto todas sus fuerzas. Aquí estoy para lo que necesite.']],
    ['nichum', 'Condolencias', [
      '{n}, comparto su dolor de todo corazón. Hamakom yenajem etjem betoj shear avelei Tzion vIrushalayim.',
      'Hola{ ,n}, me enteré de la noticia y lo siento profundamente. Aquí estoy para lo que necesite, a cualquier hora.',
      '{n}, me faltan las palabras. Pienso en usted y en su familia. Que Dios los consuele y que no conozcan más penas.']],
    ['mazal', 'Mazal tov', [
      '¡Mazal tov{ ,n}! Qué gran alegría; que les traiga mucha felicidad 🎉',
      '{n}, ¡mazal tov de todo corazón! Nos alegramos con ustedes ❤',
      '¡Mazal tov{ ,n}! Que todo salga de la mejor manera y que solo escuchemos buenas noticias.']],
    ['sorry', 'Perdón', [
      'Hola{ ,n}, siento que le he ofendido y de verdad no fue mi intención. Perdón. Me importa que todo esté bien entre nosotros.',
      '{n}, me equivoqué y le pido perdón. Me gustaría hablarlo cuando le quede bien.']],
    ['ezra', 'Pedir ayuda', [
      'Hola{ ,n}, tengo que pedirle un pequeño favor, y si no puede, no hay problema: ¿podría ayudarme esta semana?',
      '{n}, no me gusta pedir, pero necesito un poco de ayuda. ¿Tendría unos minutos para hablarlo?']]
  ];
  var st = { k: 'late', n: '' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // {n} = השם; {,n} = ", השם"; { ,n} = " השם". בלי שם: כולם נעלמים, ו-{n} בתחילת משפט הופך ל"היי".
  function fill(t, n) {
    n = (n || '').trim();
    if (!n) return t.replace(/^\{n\}, /, 'Hola, ').replace(/\{n\}, /g, '').replace(/\{,n\}|\{ ,n\}|\{n\}/g, '');
    return t.replace(/\{,n\}/g, ', ' + n).replace(/\{ ,n\}/g, ' ' + n).replace(/\{n\}/g, n);
  }
  $('hd-name').value = st.n || '';
  function draw() {
    $('hd-tabs').innerHTML = M.map(function (m) { return '<button type="button" role="tab" data-k="' + m[0] + '" aria-selected="' + (m[0] === st.k) + '">' + m[1] + '</button>'; }).join('');
    var m = M.filter(function (x) { return x[0] === st.k; })[0] || M[0];
    box.innerHTML = m[2].map(function (t, i) {
      var txt = fill(t, st.n);
      return '<div class="hd-msg"><p>' + esc(txt) + '</p><div class="share-row"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" data-i="' + i + '" href="https://api.whatsapp.com/send?text=' + encodeURIComponent(txt) + '"><svg class="ic"><use href="#wa"/></svg> Enviar</a><button class="btn btn-line btn-sm" type="button" data-copy="' + i + '">Copiar</button></div></div>';
    }).join('');
  }
  $('hd-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; st.k = b.getAttribute('data-k'); save(); draw(); });
  $('hd-name').addEventListener('input', function () { st.n = this.value; save(); draw(); });
  box.addEventListener('click', function (e) {
    var c = e.target.closest('[data-copy]');
    if (c) {
      var p = c.closest('.hd-msg').querySelector('p').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(p) : Promise.reject()).then(function () { c.textContent = 'Copiado ✓'; setTimeout(function () { c.textContent = 'Copiar'; }, 1800); }).catch(function () {});
    }
    var a = e.target.closest('[data-i]');
    if ((a || c) && window.toolUsed) window.toolUsed('kesharim_hodaot', { how: a ? 'wa' : 'copy', kind: st.k });
  });
  draw();
})();
