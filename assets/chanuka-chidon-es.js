// חידון חנוכה למשפחה: שלוש רמות, 10 שאלות בכל סיבוב, הסבר קצר אחרי כל תשובה, ושני צוותים לשולחן.
// השאלות: גמרא שבת כא ע"ב, "על הניסים", נוסח ההדלקה (עדות המזרח) ומנהגי מרוקו מדף החנוכה.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cd-app')) return;
  // [שאלה, תשובה נכונה, [3 תשובות לא נכונות], הסבר]
  var Q = {
    ktanim: [
      ['¿Cuántos días se celebra Janucá?', '8 días', ['7 días', '3 días', '10 días'], 'Ocho días, como los ocho días en que ardió el aceite.'],
      ['¿Cuántas velas se encienden la primera noche, sin el shamash?', 'Una vela', ['Dos velas', 'Ocho velas', 'Cuatro velas'], 'Una vela la primera noche y luego se agrega una cada noche.'],
      ['¿Cómo se llama la vela que sirve para encender las demás?', 'El shamash', ['El rey', 'El guardián', 'El macabeo'], 'El shamash «sirve» a las demás velas: por eso está aparte o más alto.'],
      ['¿Qué encontraron los jashmonaím en el Templo?', 'Un frasco de aceite puro', ['Un Séfer Torá', 'Una espada de oro', 'Ocho sevivones'], 'Los griegos habían impurificado todos los aceites: solo se halló un frasco con el sello del Cohén Gadol.'],
      ['¿Para cuántos días alcanzaba el aceite del frasco?', 'Para un día', ['Para ocho días', 'Para una semana', 'Para un mes'], 'Había aceite solo para un día y por milagro ardió ocho días.'],
      ['¿Qué está escrito en el sevivón en la tierra de Israel?', 'נ ג ה פ', ['נ ג ה ש', 'א ב ג ד', 'ש ל ו ם'], '«Un gran milagro ocurrió aquí» (nes gadol hayá po). Fuera de Israel se escribe la letra shin (ש): «un gran milagro ocurrió allá».'],
      ['¿Qué comida frita en aceite se come en Janucá?', 'Sufganiot y latkes', ['Matzot', 'Orejas de Hamán', 'Manzana con miel'], 'Las comidas con aceite recuerdan el milagro del frasco.'],
      ['¿Qué héroe condujo a los jashmonaím a la batalla?', 'Yehudá HaMacabí', ['El rey David', 'Moshé Rabenu', 'Sansón'], 'Yehudá, hijo de Matitiahu, dirigió la guerra contra el ejército griego.'],
      ['¿Cuántas velas se encienden la octava noche, sin el shamash?', 'Ocho velas', ['Una vela', 'Siete velas', 'Nueve velas'], 'La última noche arden las ocho velas, además del shamash.'],
      ['¿Qué impurificaron los griegos en el Templo?', 'Los aceites', ['El pan', 'El agua', 'Las frutas'], 'Al entrar en el Santuario, los griegos impurificaron todos los aceites.'],
      ['¿Se puede leer a la luz de las velas de Janucá?', 'No, solo se miran', ['Sí, para eso están', 'Solo el octavo día', 'Solo los niños'], '«No tenemos permiso para usarlas, sino solamente de mirarlas», dice el texto «Hanerot halalu».'],
      ['¿De qué trata el canto «Maoz Tzur»?', 'Las salvaciones que Hashem concedió al pueblo de Israel', ['El Shabat', 'Solo Purim', 'Las sufganiot'], 'Cada estrofa de Maoz Tzur recuerda una salvación: Egipto, Babilonia, Purim y Janucá.']
    ],
    gdolim: [
      ['¿En qué fecha empieza Janucá?', 'El 25 de Kislev', ['El 15 de Shevat', 'El 1.º de Tevet', 'El 14 de Adar'], 'La primera vela se enciende por la noche, y el 25 de Kislev es el primer día de la fiesta.'],
      ['¿Quién fue el padre de la familia de los jashmonaím?', 'Matitiahu, hijo de Yojanán el Cohén Gadol', ['Aarón el Cohén', 'Ezra el escriba', 'El profeta Samuel'], 'Así se lo menciona en la plegaria «Al Hanisim».'],
      ['¿Qué añadido se recita en Janucá en la plegaria y en el Birkat Hamazón?', 'Al Hanisim', ['Yaalé Veyavó', 'Anenu', 'Mashiv Harúaj'], 'En «Al Hanisim» se agradece por el milagro y la salvación de la época de los jashmonaím.'],
      ['¿Qué reino se levantó contra el pueblo de Israel en la época de Janucá?', 'El reino griego', ['El reino persa', 'El reino de Babilonia', 'El reino de Egipto'], 'Así se lo menciona en la plegaria «Al Hanisim».'],
      ['¿Qué intentaron hacer los griegos al pueblo de Israel?', 'Hacerles olvidar la Torá y las mitzvot', ['Exiliarlos a Babilonia', 'Esclavizarlos en Egipto', 'Cobrarles un impuesto'], 'Según «Al Hanisim»: hacerles olvidar la Torá y apartarlos de las mitzvot. La guerra era por el espíritu.'],
      ['¿Qué bendición se agrega solo la primera noche?', 'Shehejeyanu', ['Boré perí hagafen', 'Hamotzí', 'Hagomel'], 'La primera noche se recitan tres bendiciones; las demás noches, dos.'],
      ['¿Cuántas velas se encienden en toda la fiesta, sin los shamash?', '36', ['8', '44', '64'], '1+2+3+4+5+6+7+8 = 36. Con los shamash: 44.'],
      ['¿Qué salmo se recita después del encendido según el rito sefardí?', 'Mizmor shir janukat habáyit', ['Shir Hamaalot', 'Ashré', 'Hashem Roí'], 'El Salmo 30. Su título corresponde a la inauguración del Templo.'],
      ['¿Qué heroína está ligada a los relatos de Janucá?', 'Judit', ['Ester', 'Débora', 'Rut'], 'Judit salvó a su ciudad del ejército enemigo.'],
      ['¿Qué mes comienza en medio de Janucá?', 'Tevet', ['Shevat', 'Adar', 'Jeshván'], 'Rosh Jódesh Tevet cae durante la fiesta y se agrega la plegaria de Musaf de Rosh Jódesh.'],
      ['¿Desde qué lugar salieron los jashmonaím a la guerra?', 'Modiín', ['Jerusalén', 'Hebrón', 'Safed'], 'Matitiahu y sus hijos vivían en Modiín, y allí comenzó la rebelión.'],
      ['¿Qué significa la palabra «Janucá»?', 'La reinauguración del altar y del Templo', ['El descanso', 'La luz', 'El aceite'], 'Después de la victoria se purificó el Templo y se volvió a inaugurar el altar.']
    ],
    mevugarim: [
      ['¿En qué tratado de la Guemará aparece el relato del milagro del frasco?', 'Shabat', ['Berajot', 'Meguilá', 'Pesajim'], 'Tratado Shabat, página 21b: «מאי חנוכה?» (¿Qué es Janucá?).'],
      ['Según la escuela de Hilel, ¿cómo se enciende?', 'Se agrega una vela cada noche', ['Se empieza con ocho y se disminuye', 'Una vela cada noche', 'Ocho velas cada noche'], 'La escuela de Hilel: «se va agregando». Así es la costumbre.'],
      ['¿Y según la escuela de Shamai?', 'Se empieza con ocho y se disminuye', ['Se agrega una vela cada noche', 'Una vela cada noche', 'Solo dos velas'], 'La escuela de Shamai: «el primer día se encienden ocho y luego se va disminuyendo».'],
      ['Según la Guemará, ¿qué es lo esencial de la mitzvá?', 'Una vela por hogar cada noche', ['Ocho velas por persona', 'Una vela solo en la sinagoga', 'Una vela solo la primera noche'], '«La mitzvá de Janucá: una vela por cada hombre y su casa». Lo demás es embellecimiento (hidur).'],
      ['¿Cuántos días se recita el Halel completo en Janucá?', 'Los ocho días', ['Solo el primer día', 'Solo en Shabat', 'Ningún día'], 'Los ocho días se recita el Halel entero.'],
      ['¿Qué nombre está firmado en acróstico en las estrofas de «Maoz Tzur»?', 'Mordejai', ['Yehudá', 'Abraham', 'Matitiahu'], 'La señal en el sidur: «מרדכי חזק» (Mordejai, sé fuerte): מ, ר, ד, כ, י y luego ח, ז, ק.'],
      ['«Mizmor shir janukat habáyit»: ¿qué capítulo de los Salmos es?', 'Salmo 30', ['Salmo 23', 'Salmo 91', 'Salmo 150'], 'Salmo 30, «ארוממך ה׳ כי דליתני» (Te ensalzaré, Hashem, porque me has levantado).'],
      ['¿Qué significa «pirsumé nisá»?', 'Difundir el milagro', ['Conservar el aceite', 'Rezar en comunidad', 'Comer sufganiot'], 'Las velas sirven para dar a conocer el milagro a todos los que las ven.'],
      ['Según la costumbre marroquí, ¿se enciende antes o después de Arvit?', 'Después de Arvit', ['Antes de Arvit', 'Solo por la mañana', 'En medio de Arvit'], 'En Marruecos siempre se encendía después de Arvit, y se rezaba temprano, a la puesta del sol.'],
      ['Según la costumbre marroquí, ¿qué se hace el noveno día?', 'Una fogata donde se queman las mechas y el aceite sobrantes', ['Se ayuna', 'Se enciende una vela más', 'Se lee la Meguilá'], 'Una gran fogata, en público y con alegría.'],
      ['¿Cómo se saluda en Janucá según la costumbre marroquí?', '«Janucá bendita»', ['«Gmar jatimá tová»', '«Fiesta kasher y alegre»', '«Shaná tová»'], 'Así se acostumbraba saludar.'],
      ['¿Qué se responde, según la costumbre marroquí, después de las bendiciones del encendido?', 'Un «amén» largo y melodioso', ['Se guarda silencio', 'Solo «Baruj hu uvaruj shemó»', 'Se aplaude'], 'Así responden los judíos de Marruecos desde hace generaciones.'],
      ['Según la costumbre marroquí, ¿a qué altura se colocaba la janukiá?', 'Por encima de diez tefajim, dentro de la casa', ['Solo en el suelo', 'Solo fuera de la casa', 'Precisamente por debajo de tres tefajim'], 'Como se encendía dentro, no se insistía en encender por debajo de los diez tefajim.']
    ]
  };
  var LV = { ktanim: 'Niños pequeños', gdolim: 'Niños grandes', mevugarim: 'Adultos' };
  var game = null;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function start(lv) {
    var teams = $('cd-teams').checked;
    game = { lv: lv, list: shuffle(Q[lv]).slice(0, 10), i: 0, score: [0, 0], teams: teams };
    if (window.toolUsed) window.toolUsed('chanuka_chidon', { how: 'add' });
    ask();
  }
  function who() { return game.teams ? (game.i % 2 === 0 ? 'Equipo A' : 'Equipo B') : ''; }
  function ask() {
    var q = game.list[game.i], opts = shuffle([q[1]].concat(q[2]));
    $('cd-app').innerHTML = '<p class="cd-k">' + LV[game.lv] + ' · Pregunta ' + (game.i + 1) + ' de ' + game.list.length + (game.teams ? ' · turno de <b>' + who() + '</b>' : '') + '</p>' +
      '<h2 class="cd-q">' + esc(q[0]) + '</h2><div class="cd-opts">' +
      opts.map(function (o) { return '<button type="button" class="cd-o">' + esc(o) + '</button>'; }).join('') + '</div><div id="cd-fb"></div>';
    [].forEach.call(document.querySelectorAll('.cd-o'), function (b) { b.onclick = function () { answer(b, q); }; });
  }
  function answer(btn, q) {
    var ok = btn.textContent === q[1];
    if (ok) game.score[game.teams ? game.i % 2 : 0]++;
    [].forEach.call(document.querySelectorAll('.cd-o'), function (b) { b.disabled = true; if (b.textContent === q[1]) b.classList.add('ok'); });
    if (!ok) btn.classList.add('no');
    var last = game.i === game.list.length - 1;
    $('cd-fb').innerHTML = '<p class="cd-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '¡Correcto! 🎉' : 'Esta vez no.') + '</b> ' + esc(q[3]) + '</p>' +
      '<button type="button" class="btn btn-gold" id="cd-next">' + (last ? 'Ver el resultado' : 'Siguiente pregunta') + '</button>';
    $('cd-next').onclick = function () { game.i++; if (last) end(); else ask(); };
    $('cd-next').focus();
  }
  function end() {
    var s = game.score, txt, msg;
    if (game.teams) {
      txt = 'Equipo A: ' + s[0] + ' · Equipo B: ' + s[1];
      msg = s[0] === s[1] ? '¡Empate! Todos ganan 🕎' : (s[0] > s[1] ? '¡Ganó el equipo A! 🕎' : '¡Ganó el equipo B! 🕎');
    } else {
      txt = s[0] + ' de ' + game.list.length;
      msg = s[0] >= 9 ? '¡Campeones de Janucá! 🕎' : (s[0] >= 6 ? '¡Muy bien! 🕎' : 'Cada vela suma luz. ¿Jugamos otra vez? 🕎');
    }
    var share = 'Jugamos una trivia de Janucá (' + LV[game.lv] + '): ' + txt + '. ¿Quién lo hará mejor? 🕎\n' + location.origin + '/kodesh/chanuka/chidon/';
    $('cd-app').innerHTML = '<p class="cd-k">' + LV[game.lv] + '</p><h2 class="cd-q">' + msg + '</h2><p class="cd-score">' + txt + '</p>' +
      '<div class="actions"><button type="button" class="btn btn-gold" id="cd-again">Jugar de nuevo</button>' +
      '<button type="button" class="btn btn-line" id="cd-lv">Cambiar de nivel</button>' +
      '<a class="btn btn-line" id="cd-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(share) + '"><svg class="ic"><use href="#wa"/></svg> Desafiar a otra familia</a></div>';
    $('cd-again').onclick = function () { start(game.lv); };
    $('cd-lv').onclick = menu;
    $('cd-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chidon', { how: 'wa' }); };
  }
  function menu() {
    $('cd-app').innerHTML = '<h2 class="cd-q">Elija un nivel</h2><div class="cd-lvls">' +
      Object.keys(LV).map(function (k) { return '<button type="button" class="cd-lv" data-lv="' + k + '"><b>' + LV[k] + '</b><span>' + Q[k].length + ' preguntas, 10 por ronda</span></button>'; }).join('') + '</div>';
    [].forEach.call(document.querySelectorAll('.cd-lv'), function (b) { b.onclick = function () { start(b.getAttribute('data-lv')); }; });
  }
  window.CHANUKA_CHIDON = Q;
  menu();
})();
