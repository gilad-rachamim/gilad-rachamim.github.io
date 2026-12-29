// מילה ביום – /kelim/chashiva/mila/
// מנחשים מילה בת חמש אותיות בשישה ניסיונות. זהב = האות במקום, טורקיז = האות במילה אבל במקום אחר.
// לכל מילה יש הגדרה קצרה: אפשר לבקש אותה כרמז, והיא מופיעה בסוף בכל מקרה.
(function () {
  'use strict';
  var CH = window.CH, TOOL = 'chashiva_mila', G = 'mila';
  function $(id) { return document.getElementById(id); }
  if (!$('ml-grid')) return;

  var WORDS = [
    ['mesa', 'Un mueble en el que se come'], ['cuaderno', 'Se escribe en él en clase'], ['Paraguas', 'Te protege de la lluvia'], ['Estudiante', 'Estudia en la escuela'],
    ['Janucá', 'Fiesta de las Luces'], ['Familia', 'Padres, hijos, abuelos'], ['Conejo', 'Un animal de orejas largas'], ['helado', 'Un postre frío en un vaso'],
    ['Galleta', 'Un pequeño bocadito horneado y crujiente'], ['regadera', 'Te lavas en él por la mañana o por la noche'], ['balcón', 'Sales a él desde la sala para tomar aire'], ['Escalón', 'Se suben uno tras otro'],
    ['rana', 'Salta junto a la piscina y croa'], ['abeja', 'Produce miel; su nombre en hebreo también es el de una profetisa'], ['Caja', 'Guardas cosas en ella y cierras la tapa'], ['Sobre', 'Se mete una carta en él'],
    ['Mochila', 'Una bolsa que se lleva a la espalda en excursiones'], ['Cámara', 'Se toman fotos con él'], ['teléfono', 'Se hacen llamadas con él'], ['Teclado', 'Se escribe en él en la computadora'],
    ['Marco', 'Se pone una foto dentro de él en la pared'], ['cuadro', 'Se cuelga en la pared'], ['Cuento', 'Se cuenta a la hora de dormir'], ['Lección', 'Se aprende en ella en clase'],
    ['Dígitos', 'Poemas, novelas y cuentos'], ['Matemáticas', 'Más, menos, por y dividido entre'], ['Geometría', 'Triángulos, cuadrados y círculos'], ['manantial', 'Agua que sale de la tierra'],
    ['atardecer', 'El sol se pone por la tarde'], ['amanecer', 'El sol sale por la mañana'], ['Comida', 'Desayuno, almuerzo o cena'], ['Banquete', 'Una comida festiva, como la de Shabat'],
    ['tortilla de huevo', 'Un huevo frito en sartén'], ['albóndiga', 'Se hace con carne molida'], ['falafel', 'Bolitas de garbanzo en pita'], ['hummus', 'Una pasta de garbanzo con tahini'],
    ['tahini', 'Una salsa hecha de sésamo'], ['burekas', 'Una masa hojaldrada con queso o papa'], ['latke', 'Se fríe en Janucá'], ['lámpara', 'Se enciende cuando está oscuro'],
    ['Mecha', 'Arde en el aceite'], ['Sucot', 'Una fiesta en la que nos sentamos al aire libre'], ['Purim', 'Una fiesta con disfraces y mishloaj manot (regalos de comida)'], ['Meguilá', 'Se lee en Purim'],
    ['Servicio de oración', 'Shajarit, Minjá o Arvit'], ['Sidur', 'Se reza con él'], ['Mezuzá', 'Se fija en el marco de la puerta'], ['Boda', 'Jupá, novia y novio'],
    ['Invitación', 'Se recibe antes de un evento'], ['Celebración', 'Una gran ocasión alegre con mucha gente'], ['Baile', 'Se mueve el cuerpo al ritmo de la música'], ['Guitarra', 'Un instrumento musical de seis cuerdas'],
    ['Natación', 'Se hace en una piscina o en el mar'], ['Camión', 'Un vehículo grande que transporta mercancías'], ['Barco', 'Navega el mar, más grande que un bote'], ['Semáforo', 'Rojo, amarillo y verde'],
    ['Acera', 'Se camina por ella junto a la calle'], ['Barrio', 'Unas pocas calles cercanas dentro de una ciudad'], ['Clínica', 'Se va allí cuando uno no se siente bien'], ['Medicina', 'Se toma para mejorarse'],
    ['Vacuna', 'Una inyección que protege contra una enfermedad'], ['manta', 'Te cubres con ella por la noche'], ['cajón', 'Se saca de un escritorio o armario'], ['Cepillo', 'Con él te cepillas los dientes'],
    ['máquina', 'Trabaja en nuestro lugar'], ['Lavado', 'Ropa que necesita lavarse'], ['escoba', 'Se limpia el piso con él'], ['Centro comercial', 'Muchas tiendas bajo un mismo techo'],
    ['Trabajo', 'Se va allí por la mañana y se recibe un salario'], ['Reunión', 'Te reúnes en ella a la hora fijada'], ['Pensamiento', 'Pasa por tu mente'], ['Idea', 'De repente aparece en tu cabeza'],
    ['Esperanza', 'Esperar y creer que las cosas estarán bien'], ['Fe', 'Confianza en lo que no se puede ver'], ['Serenidad', 'Calma y quietud en el corazón'], ['Amistad', 'El vínculo entre buenos amigos'],
    ['Beso', 'Se da en la mejilla'], ['Abrazo', 'Rodear a alguien con los brazos'], ['Heroísmo', 'Gran valor en un momento difícil'], ['Libertad', 'En Pésaj pasamos de la esclavitud a esto'],
    ['País', 'Tiene bandera, himno y fronteras'], ['Gobierno', 'El primer ministro y los ministros del gabinete'], ['Soldado mujer', 'Una mujer que sirve en el ejército'], ['Guardar', 'Se monta de noche para que todos duerman tranquilos'],
    ['Palacio', 'Un rey vive en él'], ['Princesa', 'La hija de un rey'], ['Dragón', 'Una criatura de cuento que respira fuego'], ['Pirata', 'Un ladrón de mar con parche en el ojo'],
    ['cerradura', 'Se abre solo con llave'], ['ave', 'Vuela y canta en el árbol'], ['búho', 'Un pájaro que está despierto de noche'], ['pulpo', 'Un animal marino con ocho brazos'],
    ['medusa', 'Transparente, vive en el mar y pica'], ['araña', 'Teje una telaraña'], ['Caracol', 'Avanza lento con su casa sobre el lomo'], ['gusano', 'Vive en la tierra y también en las manzanas'],
    ['Lirio', 'Una flor con espinas y un nombre de niña'], ['crisantemo', 'Una flor amarilla y blanca en el campo'], ['anémona', 'Una flor roja de invierno en Israel'], ['narciso', 'Una flor blanca y perfumada de invierno'],
    ['granada', 'Una fruta con muchas semillas rojas'], ['uvas', 'Crecen en racimos en la vid'], ['sandía', 'Una fruta verde por fuera y roja por dentro'], ['levadura', 'Se agrega a la masa para que suba'],
    ['postre', 'Llega al final de la comida y es dulce'], ['Sefarim', 'Hay muchísimos en la biblioteca'], ['Jardinería', 'Plantar, regar y cuidar'], ['Fiesta', 'Música, amigos y diversión'],
    ['Vuelos', 'Despegas en ellos para viajar al extranjero'], ['Colchón', 'Te acuestas sobre él en la cama']
  ].filter(function (w) { return w[0].length === 5; });
  // 13.11.2026: עוד 110 מילים. נכנסות אחרי הרשימה הראשונה, כך שהמילה היומית של הימים הקודמים לא משתנה.
  var MORE = [
    ['limón', 'Una fruta amarilla y ácida'], ['durazno', 'Una fruta aterciopelada con carozo'], ['Higos', 'Una fruta dulce, una de las Siete Especies'], ['Dátiles', 'Una fruta dulce que crece en una palmera'],
    ['Aceitunas', 'Con ellas se hace aceite'], ['lentejas', 'Legumbres que se usan para hacer sopa'], ['escalopa', 'Pechuga de pollo empanizada y frita'], ['Tostadora', 'Un electrodoméstico que tuesta el pan'],
    ['sillón', 'Un sillón blando y cómodo con apoyabrazos'], ['cortina', 'Tela que se cuelga en la ventana'], ['Ascensor', 'Te movilizas en él entre pisos'], ['erizo', 'Un animal pequeño con púas en el lomo'],
    ['Lechuza', 'Un ave nocturna, pariente del búho'], ['cigüeña', 'Un ave migratoria de patas y pico largos'], ['pato', 'Un ave acuática que hace cuac-cuac'], ['Cachorro', 'Un perrito pequeño y tierno'],
    ['Camaleón', 'Un lagarto que cambia de color'], ['Saltamontes', 'Un insecto que salta y canta'], ['Iris', 'Una flor morada y alta'], ['senecio', 'Una flor amarilla pequeña que florece en invierno'],
    ['Hongo', 'Crece en el bosque después de la lluvia'], ['Cactus', 'Una planta espinosa del desierto'], ['Almendro', 'Un árbol que florece blanco en Tu BiShvat'], ['Sombrilla de playa', 'Te protege del sol en la playa'],
    ['Camisa', 'Te la pones en la parte superior del cuerpo'], ['Falda', 'Prenda que cuelga desde la cintura'], ['Joyería', 'Un anillo, collar o pulsera'], ['Collar', 'Joya que se lleva alrededor del cuello'],
    ['Corbata', 'Se anuda debajo del cuello de la camisa'], ['Cinturón', 'Sostiene los pantalones'], ['Manoplas', 'Mantienen las manos calientes en el frío'], ['Boletín de calificaciones', 'Se recibe al final del año escolar'],
    ['Pausa', 'Recreo entre una clase y la siguiente'], ['Impresora', 'Imprime las páginas de la computadora'], ['Director', 'Ella dirige la escuela'], ['médica', 'Cuida a los enfermos'],
    ['ingeniero', 'Diseña edificios y puentes'], ['Policía', 'Hace cumplir la ley'], ['Camión de bomberos', 'Un vehículo rojo que apaga incendios'], ['Monopatín', 'Una motoneta pequeña'],
    ['Taxi', 'Viajas en él y le pagas al conductor'], ['Túnel', 'Un camino que pasa por debajo de una montaña'], ['Estacionamiento', 'Un lugar donde se estacionan los autos'], ['Kipur', 'El gran día de ayuno'],
    ['Etrog', 'Uno de los Cuatro Especies'], ['Decoración', 'Se cuelga en la sucá'], ['Entrega', 'En Purim enviamos ___ manot'], ['Kidush', 'Se bendice sobre el vino la noche del viernes'],
    ['Havdalá', 'Se recita después del Shabat con una vela y especias'], ['Especias', 'Se huelen en la Havdalá'], ['Yeshivá', 'Lugar donde se estudia la Torá'], ['Mitzvá', 'A los 13 años: Bar ___'],
    ['Agradecimiento', 'Una palabra más formal para decir gracias'], ['Humildad', 'Modestia, sin orgullo'], ['Unidad', 'Cuando todos están juntos, como uno solo'], ['Éxito', 'Cuando logramos lo que queríamos'],
    ['Competencia', 'Donde la gente compite por el primer lugar'], ['Lágrimas', 'Caen de los ojos cuando lloras'], ['Añoranza', 'El sentimiento cuando extrañamos a alguien'], ['Sorpresa', 'Algo bueno que no esperábamos'],
    ['Entrada', 'La muestras en la entrada de un espectáculo'], ['Actuación', 'Un cantante en el escenario frente al público'], ['Violín', 'Un instrumento musical que se toca con arco'], ['Tambores', 'Se golpean al ritmo de la música'],
    ['Piano', 'Un instrumento musical con teclas blancas y negras'], ['Coro', 'Un grupo que canta junto'], ['Pincel', 'Pintas con él usando acuarelas'], ['Fogata', 'Una gran fogata en Lag BaOmer'],
    ['Tesoro', 'Un tesoro escondido'], ['Monstruo', 'Una criatura espeluznante de los cuentos de hadas'], ['Mensaje', 'Lo envías por teléfono'], ['Batería', 'Alimenta el control remoto'],
    ['Altavoz', 'Hace que el sonido sea más fuerte'], ['Robot', 'Una máquina que funciona sola'], ['Kibutz', 'Una comunidad cooperativa'], ['Restaurante', 'Donde se come fuera de casa'],
    ['Almacén', 'Una pequeña tienda de barrio'], ['Nietos', 'Los hijos de tus hijos'], ['Sobrino', 'Hijo de un hermano o una hermana'], ['Bebé', 'Nacido hace poco tiempo'],
    ['Cuna', 'Una cama pequeña para bebés'], ['Pañal', 'Lo cambias a un bebé'], ['Escritura', 'Lo que haces con un lápiz'], ['Lectura', 'Lo que haces con un libro'],
    ['Contar', 'Uno, dos, tres…'], ['Caminar', 'Desplazarse a pie'], ['Saltar', 'Lo que haces con la cuerda de saltar'], ['Trepar', 'Subir por una pared o una montaña'],
    ['Cocinar', 'Preparar comida en la estufa'], ['Hornear', 'Hacer un pastel en el horno'], ['Tocar música', 'Lo que haces con un instrumento musical'], ['Colorear', 'Lo que haces con las láminas para colorear'],
    ['Fotografía', 'Lo que haces con una cámara'], ['Sendero', 'El camino que sigues en una caminata'], ['florero', 'Un recipiente para flores'], ['Verduras', 'Tomate, pepino y zanahoria'],
    ['Frutas', 'Manzana, plátano y pera'], ['Ensaladas', 'Se sirven junto con la comida'], ['Sombrero de ala ancha', 'Un sombrero con alas anchas'], ['Reino', 'Un país que tiene rey'],
    ['Cuentos de hadas', 'Historias de princesas y dragones'], ['Palitos', 'Ramitas secas pequeñas'], ['Linternas', 'Iluminan la oscuridad'], ['Miradores', 'Un punto de observación'],
    ['Aleta', 'Los peces y los tiburones la tienen'], ['Gaviotas', 'Aves marinas blancas'], ['Conchas marinas', 'Se recogen en la playa'], ['Coral', 'Crece en un arrecife en el mar'],
    ['Cuevas', 'Espacios huecos dentro de la roca'], ['Bosques', 'Muchos árboles juntos']
  ].filter(function (w) { return w[0].length === 5; });
  // 22.11.2026: עוד 47 מילים, בסוף הרשימה כדי שהמילה היומית של הימים הקודמים לא תשתנה.
  var MORE2 = [
    ['Plátanos', 'Una fruta amarilla que se pela'],
    ['Peras', 'Una fruta jugosa con forma de gota'],
    ['Cebollas', 'Hacen llorar al cortarlas'],
    ['Zanahorias', 'Una verdura anaranjada que los conejos adoran'],
    ['salchicha', 'Se come en un pan'],
    ['guisantes', 'Semillas verdes dentro de una vaina'],
    ['Chicle', 'Lo masticas y no lo tragas'],
    ['Regalos', 'Se dan en los cumpleaños'],
    ['Campana', 'Suena en la escuela'],
    ['Barco', 'Navega por el mar'],
    ['Trenes', 'Viajan sobre las vías'],
    ['Paradas', 'Donde esperas el autobús'],
    ['Diario', 'Lees las noticias en él'],
    ['milon', 'Donde buscas el significado de una palabra'],
    ['Destornillador', 'Gira los tornillos'],
    ['Lápiz', 'Escribes con él y puedes borrar'],
    ['Cuestionario', 'Preguntas y respuestas para un concurso'],
    ['Dado', 'Lo lanzas en el backgammon'],
    ['Termómetro', 'Lo usas para medir la temperatura'],
    ['Ola de calor', 'Un día caluroso y seco'],
    ['Rayos', 'Una luz en el cielo antes del trueno'],
    ['Trueno', 'Un sonido fuerte en el cielo'],
    ['Lluvias', 'Caen de las nubes'],
    ['Nubes', 'Cosas blancas en el cielo'],
    ['Duna', 'Una colina de arena'],
    ['Arroyos', 'Agua que corre entre las montañas'],
    ['Lagos', 'Grandes masas de agua en tierra firme'],
    ['Valles', 'Tierras bajas entre montañas'],
    ['Rocas', 'Piedras grandes'],
    ['Ashdod', 'Una ciudad portuaria en el sur'],
    ['Netanya', 'Una ciudad en la costa'],
    ['Holón', 'Una ciudad cerca de Tel Aviv'],
    ['Tiberíades', 'Una ciudad a orillas del mar de Galilea'],
    ['Levítico', 'El tercer libro de la Torá'],
    ['En el desierto', 'El cuarto libro de la Torá'],
    ['Deuteronomio', 'El quinto libro de la Torá'],
    ['Abraham', 'Padre de la nación'],
    ['Aarón', 'Hermano de Moisés, el primer Kohen'],
    ['Samuel', 'Profeta y juez'],
    ['Elías', 'El profeta que asciende en un torbellino'],
    ['Sansón', 'Un héroe muy fuerte'],
    ['Mardoqueo', 'Tío de Ester']
  ];
  var FIN = { 'ך': 'Kaf', 'ם': 'Mem', 'ן': 'Nun', 'ף': 'Pe', 'ץ': 'Tsadi' }, TOFIN = { 'Kaf': 'ך', 'Mem': 'ם', 'Nun': 'ן', 'Pe': 'ף', 'Tsadi': 'ץ' };
  function norm(s) { return s.replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }); }
  function show(ch, pos) { return pos === 4 && TOFIN[ch] ? TOFIN[ch] : ch; }
  var ORDER = CH.shuffle(WORDS, CH.rng('mila-order-v1')).concat(CH.shuffle(MORE, CH.rng('mila-order-v2'))).concat(CH.shuffle(MORE2, CH.rng('mila-order-v3')));
  function todayIdx() { var i = (CH.dayNum() - 1) % ORDER.length; return i < 0 ? i + ORDER.length : i; }

  // ---------- מצב ----------
  var data = CH.load(G); data.dist = data.dist || [0, 0, 0, 0, 0, 0, 0];
  var W = null, guesses = [], cur = '', won = false, lost = false, mode = 'daily', hint = false, keys = {};
  function say(t) { $('ml-msg').textContent = t || ''; }
  function persist() {
    var s = CH.load(G); s.dist = data.dist;
    s.cur = { key: W.key, g: guesses, h: hint, done: won || lost };
    data.cur = s.cur; CH.save(G, s);
  }
  function start(m, vi) {
    if (m !== 'vs') CH.vsReset();
    mode = m; guesses = []; cur = ''; won = false; lost = false; hint = false; keys = {}; $('ml-win').innerHTML = ''; say('');
    var key, w, i;
    if (m === 'daily') { i = todayIdx(); key = 'mila-daily-' + CH.today(); }
    else if (m === 'vs') { i = vi; key = 'mila-vs-' + vi + '-' + Date.now(); }
    else { i = Math.floor(Math.random() * ORDER.length); key = 'mila-practice-' + Date.now(); }
    w = ORDER[i];
    W = { word: norm(w[0]), raw: w[0], clue: w[1], key: key, i: i };
    var sv = data.cur;
    if (m === 'daily' && sv && sv.key === key) { guesses = sv.g || []; hint = !!sv.h; guesses.forEach(function (g) { score(g).forEach(function (s, k) { mark(g[k], s); }); }); won = guesses.indexOf(W.word) > -1; lost = !won && guesses.length >= 6; }
    $('ml-label').textContent = m === 'daily' ? 'Palabra del día · #' + CH.dayNum() : m === 'vs' ? 'Desafío del creador' : 'Ilimitado · Palabra aleatoria';
    $('ml-clue').hidden = !hint; $('ml-clue').textContent = '💡 ' + W.clue;
    draw();
    if (won || lost) { say(won ? 'Resolviste la palabra de hoy ✓ Mañana te espera una nueva palabra.' : 'La palabra de hoy fue: ' + W.raw + '. Mañana te espera una nueva palabra.'); $('ml-clue').hidden = false; }
    persist();
  }

  // ---------- ניקוד: זהב = במקום, טורקיז = במילה, כהה = לא במילה ----------
  function score(g) {
    var res = [0, 0, 0, 0, 0], left = {};
    for (var i = 0; i < 5; i++) { if (g[i] === W.word[i]) res[i] = 2; else left[W.word[i]] = (left[W.word[i]] || 0) + 1; }
    for (var j = 0; j < 5; j++) if (res[j] !== 2 && left[g[j]]) { res[j] = 1; left[g[j]]--; }
    return res;
  }
  function mark(ch, s) { if ((keys[ch] || -1) < s) keys[ch] = s; }

  // ---------- ציור ----------
  var CLS = ['no', 'in', 'ok'];
  function draw() {
    var h = '';
    for (var r = 0; r < 6; r++) {
      var g = guesses[r], sc = g ? score(g) : null, row = g || (r === guesses.length ? cur : '');
      h += '<div class="ml-row' + (r === guesses.length && !won && !lost ? ' now' : '') + '">';
      for (var c = 0; c < 5; c++) h += '<span class="' + (sc ? CLS[sc[c]] : row[c] ? 'typed' : '') + '">' + (row[c] ? show(row[c], c) : '') + '</span>';
      h += '</div>';
    }
    $('ml-grid').innerHTML = h;
    $('ml-kb').querySelectorAll('[data-l]').forEach(function (b) {
      var l = norm(b.getAttribute('data-l')); if (l.length !== 1) return;
      b.className = keys[l] === 2 ? 'ok' : keys[l] === 1 ? 'in' : keys[l] === 0 ? 'no' : '';
    });
    $('ml-hint').disabled = hint || won || lost;
  }

  // ---------- קלט ----------
  var startedUse = false;
  function type(ch) { if (won || lost || cur.length >= 5) return; cur += norm(ch); draw(); }
  function back() { if (won || lost) return; cur = cur.slice(0, -1); draw(); }
  function enter() {
    if (won || lost) return;
    if (cur.length < 5) { say('Se necesitan cinco letras'); shake(); return; }
    if (!startedUse) { startedUse = true; CH.used(TOOL, 'start', { mode: mode }); }
    var g = cur; guesses.push(g); cur = '';
    score(g).forEach(function (s, k) { mark(g[k], s); });
    won = g === W.word; lost = !won && guesses.length >= 6;
    draw(); persist(); say('');
    if (won || lost) finish();
  }
  function shake() { var r = $('ml-grid').querySelector('.now'); if (!r) return; r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); }
  $('ml-kb').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-l');
    if (k === 'del') back(); else if (k === 'enter') enter(); else type(k);
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (/^[א-ת]$/.test(e.key)) { type(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { back(); e.preventDefault(); }
    else if (e.key === 'Enter') { enter(); e.preventDefault(); }
  });
  $('ml-hint').onclick = function () { if (hint || won || lost) return; hint = true; $('ml-clue').hidden = false; draw(); persist(); CH.used(TOOL, 'hint', { mode: mode }); };

  // ---------- סיום ----------
  function finish() {
    $('ml-clue').hidden = false;
    var daily = mode === 'daily', st = CH.stats(G);
    if (won) { st = CH.record(G, daily, 1, hint ? 1 : 0); if (daily) data.dist[guesses.length - 1]++; }
    else if (daily) data.dist[6]++;
    persist();
    CH.used(TOOL, won ? 'solve' : 'fail', { mode: mode, tries: guesses.length, hint: hint ? 1 : 0 });
    var dots = guesses.map(function (g) { return score(g).map(function (s) { return ['⚫', '🔵', '🟡'][s]; }).join(''); }).join('\n');
    var share = '🔤 Wordle en hebreo' + (daily ? ' #' + CH.dayNum() : mode === 'vs' ? ' · Desafío del creador' : ' · Ilimitado') + '\n' + (won ? 'Lo logré en ' + guesses.length + ' de 6' : 'Esta vez no lo logré') + (hint ? ' (con una pista)' : '') + '\n' + dots + (daily && won && st.streak ? '\n🔥 Racha ' + CH.days(st.streak) : '') + '\n¿Y tú? 😉';
    var max = Math.max.apply(0, data.dist) || 1;
    var bars = '<div class="ml-dist"><b>Tus intentos con la palabra del día</b>' + data.dist.map(function (n, i) {
      return '<div><span>' + (i < 6 ? i + 1 : '✕') + '</span><i style="width:' + Math.max(6, Math.round(n / max * 100)) + '%"' + (won && daily && i === guesses.length - 1 ? ' class="me"' : '') + '>' + n + '</i></div>';
    }).join('') + '</div>';
    var next = [{ label: daily ? 'Otra palabra, ilimitado →' : 'Otra palabra →', fn: function () { tab('practice'); } }];
    CH.win({ tool: TOOL, el: $('ml-win'), daily: daily && won, stats: st,
      title: won ? (guesses.length <= 2 ? '¡Increíble! 🎉' : guesses.length <= 4 ? '¡Muy bien! 🎉' : '¡Lo lograste! 🎉') : '¡Casi! La palabra era ' + W.raw,
      line: '<span>La palabra: <b>' + W.raw + '</b></span><span>' + W.clue + '</span>',
      extra: daily ? bars : '', share: share, next: next,
      vs: { g: 'mila', i: W.i }, vsMine: { t: won ? guesses.length : 7, h: hint ? 1 : 0, q: 'tries' }, vsWhat: 'Misma palabra',
      vsMsg: won ? '⚔️ Desafío de la palabra del día: adiviné esta palabra en ' + guesses.length + ' intentos' + (hint ? ' (con una pista)' : '') + '. ¿Puedes hacerlo con menos?' : '⚔️ Desafío de la palabra del día: esta palabra me ganó. ¿Puedes lograrla?' });
  }

  // ---------- לשוניות ----------
  function tab(m) {
    CH.vsReset();
    document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m); });
    start(m);
  }
  document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-m')); }; });
  var V = CH.vsIn && CH.vsIn.g === 'mila' && ORDER[CH.vsIn.i] ? CH.vsIn : null;
  if (V && V.i === todayIdx()) { tab('daily'); CH.vsStart(TOOL, 'Esta palabra'); }
  else if (V) { document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.setAttribute('aria-selected', 'false'); }); start('vs', V.i); CH.vsStart(TOOL, 'Esta palabra'); }
  else tab('daily');

  // התראה יומית "המילה של היום מחכה" - רק באפליקציית אנדרואיד (window.HakelimApp)
  (function () {
    var box = $('ml-rem'), A = window.HakelimApp; if (!box || !A || !A.setReminder) return;
    var on = $('ml-rem-on'), tm = $('ml-rem-time'), K = 'kelim_mila_rem', s = { on: false, h: 20, m: 0 };
    try { s = JSON.parse(localStorage.getItem(K)) || s; } catch (e) {}
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    box.hidden = false; on.checked = !!s.on; tm.value = pad(s.h) + ':' + pad(s.m);
    function apply() {
      var p = (tm.value || '20:00').split(':'); s = { on: on.checked, h: +p[0] || 0, m: +p[1] || 0 };
      try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {}
      try { A.setReminder(s.on, s.h, s.m); } catch (e) {}
      CH.used(TOOL, s.on ? 'reminder_on' : 'reminder_off', {});
    }
    on.addEventListener('change', apply); tm.addEventListener('change', apply);
    try { A.setReminder(s.on, s.h, s.m); } catch (e) {}
  })();
})();
