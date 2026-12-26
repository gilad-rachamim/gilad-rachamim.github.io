// SPDX-License-Identifier: GPL-3.0-or-later
// לוח פעילות לחופשת חנוכה – /kodesh/chanuka/chufsha/
// רעיון לכל יום, בבית ובחינם, לשלוש קבוצות גיל. מסמנים "עשינו" (נשמר בטלפון).
(function () {
  'use strict';
  var TOOL = 'chanuka_chufsha', KEY = 'kodesh-chanuka-chufsha';
  function $(id) { return document.getElementById(id); }
  var AGES = ['Pequeños (3–6)', 'Escolares (7–10)', 'Grandes (11 años o más)'];
  var DAYS = [
    { t: 'Construimos una janukiá', a: [
      'Una janukiá de plastilina: ocho bolitas en fila y una más alta para el shamash.',
      'Una janukiá con tapas, cartón y papel de aluminio. Se pega, se pinta y se coloca junto a la ventana (sin fuego).',
      'Una janukiá de Lego o de cartón, con un plano en papel antes de construir. Tómele una foto y envíela a los abuelos.'] },
    { t: 'Coloreamos y contamos', a: [
      'Dibujos de Janucá para colorear, en el celular o impresos. <a href="/kodesh/chanuka/tzviya/">Ir a los dibujos</a>',
      'Teatro de títeres con calcetines: se cuenta la historia de los jashmonaím y cada niño da voz a un personaje.',
      'Una historieta de cuatro cuadros sobre el milagro del frasco de aceite. Quien quiera agrega globos de diálogo.'] },
    { t: 'El día del sevivón', a: [
      'Carrera de sevivones en la mesa: ¿cuál gira más tiempo? <a href="/kodesh/chanuka/sevivon/">Sevivón en el celular</a>',
      'Juego de sevivón con un pozo de dulces o legumbres secas, según las reglas verdaderas.',
      'Se fabrica un sevivón de cartón y un palito, y se prueba cómo la forma cambia el giro.'] },
    { t: 'La cocina de Janucá', a: [
      'Se decoran galletas o rebanadas de pan con forma de sevivón, con crema para untar y dulces.',
      'Se prepara la masa y se forman bolitas para las sufganiot con un adulto (solo el adulto fríe).',
      'Se preparan latkes para toda la familia, con un adulto junto a la sartén. <a href="/kodesh/chanuka/matkonim/">Ir a las recetas</a>'] },
    { t: 'Una pequeña buena acción', a: [
      'Se dibuja un «Janucá Saméaj» para un vecino o la abuela y se lo llevan juntos.',
      'Se prepara una notita de agradecimiento para la maestra, el profesor o el portero, y se agrega un dulce.',
      'Se llama a una persona mayor o sola para desearle un Janucá Saméaj. <a href="/kodesh/chanuka/chesed/">Más ideas de buenas acciones</a>'] },
    { t: 'El paseo de las janukiot', a: [
      'Después del encendido, se da un paseo por el barrio y se cuentan las janukiot en las ventanas.',
      '¿Quién encuentra más janukiot en las ventanas? Cada uno anota y después se compara.',
      'Se fotografía la janukiá más linda del barrio (desde la calle, sin entrar) y se arma un álbum familiar de la fiesta.'] },
    { t: 'Noche de canciones', a: [
      'Todos cantan juntos cerca de las velas, con gestos para cada canción.',
      'Cada niño elige una canción y se la enseña a toda la familia. <a href="/kodesh/chanuka/shiron/">Ir al cancionero</a>',
      'Se graba a la familia cantando Maoz Tzur y se envía a los abuelos.'] },
    { t: 'Zot Janucá', a: [
      'Cada uno cuenta un pequeño milagro que le pasó este año y después encienden juntos.',
      'Trivia familiar en dos equipos, con un pequeño premio para los ganadores. <a href="/kodesh/chanuka/chidon/">Ir a la trivia</a>',
      'Cada uno se escribe una carta, «lo que quiero sumar el año que viene», y la guarda hasta el próximo Janucá.'] }
  ];
  var st = { done: {}, cur: 0 }, first = null;
  try { var sv = JSON.parse(localStorage.getItem(KEY) || '{}'); if (sv.done) st.done = sv.done; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ done: st.done })); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, day: st.cur + 1 }); }
  var NUM = ['1', '2', '3', '4', '5', '6', '7', '8'];

  function tabs() {
    $('cf-tabs').innerHTML = DAYS.map(function (d, i) {
      return '<button type="button" role="tab" data-i="' + i + '" aria-selected="' + (i === st.cur) + '"' + (st.done[i] ? ' class="done"' : '') + '>Día ' + NUM[i] + (st.done[i] ? ' ✓' : '') + '</button>';
    }).join('');
    $('cf-tabs').querySelectorAll('button').forEach(function (b) { b.onclick = function () { st.cur = +b.getAttribute('data-i'); show(); used('day'); }; });
  }
  function show() {
    var d = DAYS[st.cur];
    $('cf-title').textContent = 'Día ' + NUM[st.cur] + ' de Janucá: ' + d.t;
    $('cf-ideas').innerHTML = d.a.map(function (x, j) { return '<li><b>' + AGES[j] + '</b><span>' + x + '</span></li>'; }).join('');
    $('cf-done').textContent = st.done[st.cur] ? '✓ ¡Hecho! (deshacer)' : 'Hecho hoy ✓';
    $('cf-done').className = 'btn ' + (st.done[st.cur] ? 'btn-line' : 'btn-gold');
    var plain = d.a.map(function (x, j) { return '• ' + AGES[j] + ': ' + x.replace(/<[^>]+>.*?<\/a>/g, '').replace(/<[^>]+>/g, '').trim(); }).join('\n');
    $('cf-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Idea para las vacaciones de Janucá, día ' + NUM[st.cur] + ': ' + d.t + '\n' + plain + '\n\nUna idea por día, en casa y gratis:\n' + location.origin + '/kodesh/chanuka/chufsha/');
    var sh = '';
    if (first) {
      var dd = new Date(first.getFullYear(), first.getMonth(), first.getDate() + st.cur);
      sh = (dd.getDay() === 6 ? '🕯️ Este año, este día cae en Shabat: elija solo lo permitido en Shabat (sin plastilina, pegar, escribir, fotografiar ni grabar). ' : '') + 'Este año: ' + dd.getDate() + '.' + (dd.getMonth() + 1) + '.';
    }
    $('cf-shabbat').textContent = sh;
    var n = Object.keys(st.done).filter(function (k) { return st.done[k]; }).length;
    $('cf-count').textContent = n ? 'Usted completó ' + n + ' de 8 días' + (n === 8 ? ', ¡bien hecho! 🎉' : '') : '';
    tabs();
  }
  $('cf-done').onclick = function () { st.done[st.cur] = st.done[st.cur] ? 0 : 1; save(); show(); if (st.done[st.cur]) used('done'); };
  $('cf-wa').addEventListener('click', function () { used('wa'); });
  $('cf-print').onclick = function () {
    $('cf-all').innerHTML = DAYS.map(function (d, i) {
      return '<div class="cf-p"><h3>Día ' + NUM[i] + ': ' + d.t + '</h3><ul>' + d.a.map(function (x, j) { return '<li><b>' + AGES[j] + ':</b> ' + x.replace(/<a [^>]*>.*?<\/a>/g, '') + '</li>'; }).join('') + '</ul></div>';
    }).join('');
    used('print'); window.print();
  };

  // היום הנוכחי של חנוכה, אם אנחנו בתוך החג
  function today() {
    var H = window.hebcal; if (!H) return;
    var now = new Date(), hy = new H.HDate(now).getFullYear();
    var f = new H.HDate(25, H.months.KISLEV, hy).greg(), d = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(f.getFullYear(), f.getMonth(), f.getDate())) / 864e5);
    first = f;
    if (d >= 0 && d < 8) st.cur = d;
    show();
    if (d >= 0 && d < 8) return;
    else if (d < 0) $('cf-when').textContent = 'Primer día de Janucá este año: ' + f.getDate() + '.' + (f.getMonth() + 1) + ' (la primera vela, la noche anterior).';
  }
  show();
  (function wait(n) { if (window.hebcal) today(); else if (n < 40) setTimeout(function () { wait(n + 1); }, 120); })(0);
})();
