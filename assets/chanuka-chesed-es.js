// SPDX-License-Identifier: GPL-3.0-or-later
// נר של חסד: מעשה טוב משפחתי קטן לכל לילה של חנוכה. בכל לילה שלוש הצעות לבחירה,
// מסמנים "עשינו" ונר נדלק בחנוכייה. הכול נשמר בטלפון בלבד.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('ch-app')) return;
  var KEY = 'kodesh-chanuka-chesed';
  var NUM = ['', '1', '2', '3', '4', '5', '6', '7', '8'];
  var DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'Shabat'];
  // [נושא הלילה, [שלוש הצעות]]
  var N = [
    ['La luz en casa', ['Cada uno agradece a cada persona de la casa con una frase.', 'Ponemos la mesa juntos y preparamos el encendido.', 'Escribimos una notita de «te quiero» y la escondemos para alguien de la casa.']],
    ['Abuelo y abuela', ['Llamamos a los abuelos y les cantamos una canción de Janucá.', 'Les enviamos una foto de la janukiá encendida con buenos deseos.', 'Les hacemos un dibujo para enviar o llevar en la próxima visita.']],
    ['Los vecinos', ['Llevamos a un vecino una sufganiá o un latke con una nota de «Janucá Saméaj».', 'Preguntamos a un vecino mayor si necesita ayuda con las compras.', 'Preparamos una tarjeta de saludo para el edificio y la colgamos en la entrada.']],
    ['Los que están solos', ['Llamamos a alguien que vive solo para saber cómo está.', 'Invitamos a una persona sola al encendido o a una comida.', 'Enviamos un mensaje cariñoso a alguien con quien no hablamos hace mucho.']],
    ['La tzedaká', ['Cada uno pone en la alcancía de tzedaká una moneda de su dinero de Janucá.', 'Elegimos juntos un juego o una prenda que no usamos y la damos a quien la necesite.', 'Compramos un alimento y lo llevamos a la colecta de la comunidad.']],
    ['Los soldados y sus familias', ['Escribimos una carta de agradecimiento a un soldado o una soldada.', 'Hacemos dibujos para los soldados y los enviamos por la escuela o la comunidad.', 'Ayudamos a una familia cuyo padre o madre está en miluim (reserva militar): un pastel, un juego con los niños, un mensaje cariñoso.']],
    ['Una palabra amable', ['Cada uno escribe un elogio al maestro, a la maestra del jardín o al instructor.', 'Una noche sin hablar mal de nadie: quien lo logra recibe una sufganiá.', 'Cada uno dice algo bueno de quien está sentado a su lado.']],
    ['Luz para el mundo', ['Salimos juntos a recoger basura en el jardín o en la calle.', 'Compartimos una receta familiar con amigos o vecinos.', 'Nos sentamos juntos y contamos: ¿qué acto de jésed de la semana nos gustó más?']]
  ];
  var st = { done: {}, pick: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) { st.done = sv.done || {}; st.pick = sv.pick || {}; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function noon(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }
  function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var first = null;
  function firstEvening(H, now) {
    var hy = new H.HDate(now).getFullYear();
    var f = noon(new H.HDate(24, H.months.KISLEV, hy).greg());
    if (add(f, 8) < noon(now)) f = noon(new H.HDate(24, H.months.KISLEV, hy + 1).greg());
    return f;
  }
  function tonight() {
    if (!first) return 0;
    var d = Math.round((noon(new Date()) - first) / 864e5) + 1;
    return d >= 1 && d <= 8 ? d : 0;
  }
  function menorah() {
    var h = '<div class="cn-menorah" aria-hidden="true">';
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (st.done[i] ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }
  function count() { var c = 0; for (var i = 1; i <= 8; i++) if (st.done[i]) c++; return c; }

  function draw() {
    var t = tonight(), c = count();
    $('ch-top').innerHTML = menorah() + '<p class="ch-cnt"><b>' + c + '</b> de 8 velas de jésed' + (c === 8 ? ', ¡bien hecho! 🕎' : '') + '</p>' +
      (t ? '<p class="cn-sm">Esta noche: vela n.º ' + NUM[t] + '</p>' : (first && noon(new Date()) < first ? '<p class="cn-sm">Empezamos con la primera vela, el ' + DAYS[first.getDay()] + ' ' + first.getDate() + '.' + (first.getMonth() + 1) + ' por la noche</p>' : ''));
    var h = '';
    for (var n = 1; n <= 8; n++) {
      var p = st.pick[n] || 0, idea = N[n - 1][1][p], dt = first ? add(first, n - 1) : null;
      h += '<article class="ch-n' + (n === t ? ' now' : '') + (st.done[n] ? ' done' : '') + '" id="n' + n + '">' +
        '<p class="ch-k">Vela n.º ' + NUM[n] + (dt ? ' · ' + DAYS[dt.getDay()] + ' ' + dt.getDate() + '.' + (dt.getMonth() + 1) : '') + (n === t ? ' · <b>Esta noche</b>' : '') + '</p>' +
        '<h3>' + esc(N[n - 1][0]) + '</h3><p class="ch-idea">' + esc(idea) + '</p>' +
        '<div class="ch-act no-print"><button type="button" class="btn btn-sm ' + (st.done[n] ? 'btn-gold' : 'btn-line') + '" data-done="' + n + '">' + (st.done[n] ? '✓ ¡Hecho!' : 'Hecho') + '</button>' +
        '<button type="button" class="btn btn-sm btn-line" data-next="' + n + '">Otra idea</button>' +
        '<a class="btn btn-sm btn-line" target="_blank" rel="noopener" data-wa="' + n + '" href="https://wa.me/?text=' + encodeURIComponent('Vela de jésed: vela n.º ' + NUM[n] + ' de Janucá 🕎\n' + idea + '\n\nUna pequeña buena acción para cada noche, en familia:\n' + location.origin + '/kodesh/chanuka/chesed/') + '"><svg class="ic"><use href="#wa"/></svg> Compartir</a></div></article>';
    }
    $('ch-app').innerHTML = h;
    [].forEach.call(document.querySelectorAll('[data-done]'), function (b) {
      b.onclick = function () { var n = +b.getAttribute('data-done'); st.done[n] = !st.done[n]; save(); draw(); if (st.done[n] && window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'add' }); };
    });
    [].forEach.call(document.querySelectorAll('[data-next]'), function (b) {
      b.onclick = function () { var n = +b.getAttribute('data-next'); st.pick[n] = ((st.pick[n] || 0) + 1) % 3; save(); draw(); };
    });
    [].forEach.call(document.querySelectorAll('[data-wa]'), function (a) { a.onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'wa' }); }; });
  }
  $('ch-print').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chesed', { how: 'print' }); window.print(); };
  $('ch-reset').onclick = function () { if (confirm('¿Borrar las marcas y empezar de nuevo?')) { st = { done: {}, pick: {} }; save(); draw(); } };

  draw();
  (function wait() {
    if (window.hebcal) { try { first = firstEvening(window.hebcal, new Date()); } catch (e) {} draw(); var m = /^#n(\d)$/.exec(location.hash); var t = m ? +m[1] : tonight(); if (t && $('n' + t) && location.hash) $('n' + t).scrollIntoView(); }
    else setTimeout(wait, 120);
  })();
})();
