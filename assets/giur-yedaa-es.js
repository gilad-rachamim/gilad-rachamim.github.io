/* תרגול ידע לגרים: שאלות עובדתיות בלבד, בלי ציונים. ההתקדמות נשמרת בטלפון. */
(function () {
  'use strict';
  var G = window.GIUR, qEl = G.$('yq-q'); if (!qEl) return;
  /* [תחום, שאלה, [תשובה נכונה, שגויה, שגויה, שגויה], הסבר] */
  /* EN/RU: giur-yedaa-en.js / giur-yedaa-ru.js מגדירים window.GIUR_Q לפני הקובץ הזה */
  var Q = window.GIUR_Q || [
    ['Tanaj', '¿Cuántos libros tienen los Cinco Libros de la Torá?', ['Cinco', 'Tres', 'Siete', 'Diez'], 'Los Cinco Libros de la Torá son Génesis, Éxodo, Levítico, Números y Deuteronomio.'],
    ['Tanaj', '¿Cuál es el primer libro de la Torá?', ['Bereshit', 'Shemot', 'Vayikra', 'Devarim'], 'La Torá comienza con el Libro de Génesis.'],
    ['Tanaj', '¿Cuál es el último de los Cinco Libros de la Torá?', ['Devarim', 'Bamidbar', 'Shemot', 'Bereshit'], 'Los Cinco Libros terminan con el Libro de Deuteronomio.'],
    ['Tanaj', 'Según la tradición, ¿quién recibió la Torá en el monte Sinaí?', ['Moisés', 'Abraham', 'דוד', 'Salomón'], 'Según la tradición, Moisés recibió la Torá en el monte Sinaí.'],
    ['Tanaj', '¿Cuántos mandamientos se llaman los "Diez Mandamientos"?', ['ten', 'seven', 'twelve', 'Seiscientos'], 'Los Diez Mandamientos fueron pronunciados en la revelación en el monte Sinaí.'],
    ['Tanaj', '¿Quiénes son los tres Patriarcas?', ['Abraham, Isaac y Jacob', 'Moisés, Aarón y David', 'Noé, Sem y Jafet', 'José, Benjamín y Judá'], 'Abraham, Isaac y Jacob se llaman los "Patriarcas".'],
    ['Tanaj', '¿Quiénes son las cuatro Matriarcas?', ['Sara, Rebeca, Raquel y Lea', 'Miriam, Débora, Ester y Rut', 'Ana, Rut, Ester y Yojebed', 'Sara, Miriam, Débora y Raquel'], 'Sara, Rebeca, Raquel y Lea son las Matriarcas.'],
    ['Tanaj', '¿Cuántas tribus tuvo el pueblo de Israel?', ['Doce', 'Diez', 'Siete', 'Catorce'], 'Las doce tribus de Israel llevan el nombre de los hijos de Jacob.'],
    ['Tanaj', '¿Qué rey construyó el Primer Templo en Jerusalén?', ['Salomón', 'דוד', 'Saúl', 'Ezequías'], 'El Primer Templo fue construido en los días del rey Salomón.'],
    ['Tanaj', '¿Qué megilá se lee en Purim?', ['Meguilat Ester', 'Megilat Rut', 'El Libro de las Lamentaciones (Eijá)', 'El Libro de Eclesiastés'], 'En Purim leemos el Libro de Ester.'],
    ['Tanaj', '¿Qué megilá se lee en Shavuot?', ['Megilat Rut', 'Meguilat Ester', 'El Libro de las Lamentaciones (Eijá)', 'Shir HaShirim (Cantar de los Cantares)'], 'Es tradición leer el Libro de Rut en Shavuot.'],
    ['Tanaj', '¿Qué megilá se lee en Tisha B\'Av?', ['El Libro de las Lamentaciones (Eijá)', 'Meguilat Ester', 'Megilat Rut', 'Eclesiastés (Kohélet)'], 'En Tisha B\'Av leemos el Libro de Lamentaciones.'],
    ['Tanaj', '¿A qué tierra llegó el pueblo de Israel tras la esclavitud en Egipto, después de cuarenta años en el desierto?', ['Israel', 'Babilonia', 'Persia', 'Grecia'], 'El pueblo de Israel entró en la Tierra de Israel bajo la dirección de Josué.'],
    ['Tanaj', '¿Quién condujo al pueblo de Israel a la Tierra después de Moisés?', ['Josué', 'Samuel', 'Aarón', 'דוד'], 'Josué, hijo de Nun, dirigió la entrada a la Tierra.'],
    ['Tanaj', '¿Cuántos años vagó el pueblo de Israel por el desierto?', ['Cuarenta', 'ten', 'a hundred', 'seven'], 'Cuarenta años en el desierto, como se relata en la Torá.'],
    ['Festividades', '¿En qué festividad se escucha el toque del shofar?', ['Rosh Hashanah', 'Janucá', 'Purim', 'Lag BaOmer'], 'La mitzvá del día en Rosh Hashaná es escuchar el sonido del shofar.'],
    ['Festividades', '¿Qué festividad se llama "Yom Kipur"?', ['Un día de ayuno y oración el día diez de Tishrei', 'La Fiesta de las Luces', 'La Fiesta de la Cosecha', 'El Año Nuevo de los Árboles'], 'Yom Kipur cae el día diez de Tishrei y es un día de ayuno y oración.'],
    ['Festividades', '¿En qué festividad nos sentamos en una sucá?', ['Sucot', 'Passover', 'Semanas', 'Janucá'], 'En Sucot nos sentamos en la sucá, en recuerdo de la salida de Egipto.'],
    ['Festividades', '¿Qué especies tomamos en Sucot?', ['Lulav, etrog, arrayán y sauce', 'Un shofar y una megilá', 'Jalá y vino', 'Matzá y maror'], 'Las Cuatro Especies son el lulav, el etrog, el arrayán y el sauce.'],
    ['Festividades', '¿Qué alimento comemos en Pésaj en lugar del pan?', ['Matzá', 'Pita', 'Se enfermó', 'Un panecillo'], 'En Pésaj comemos matzá, en recuerdo de la salida de Egipto.'],
    ['Festividades', '¿Qué libro se lee en la noche del Séder?', ['La Hagadá', 'La Megilá', 'Salmos', 'El arreglo'], 'En la noche del Séder leemos la Hagadá de Pésaj.'],
    ['Festividades', '¿Cuántos días dura Janucá?', ['eight', 'Siete', 'Tres', 'Diez'], 'Janucá dura ocho días, y cada noche se encienden velas.'],
    ['Festividades', '¿En qué fecha hebrea comienza Janucá?', ['25 de Kislev', '15 de Nisán', '1 de Tishrei', '14 de Adar'], 'Janucá comienza el 25 de Kislev.'],
    ['Festividades', '¿En qué festividad se dan regalos a los pobres y se envían obsequios de comida (mishloaj manot)?', ['Purim', 'Passover', 'Rosh Hashanah', 'Sucot'], 'Enviar obsequios de comida y dar a los pobres están entre las mitzvot de Purim.'],
    ['Festividades', '¿Qué festividad se llama la "Fiesta de la Entrega de la Torá"?', ['Semanas', 'Sucot', 'Purim', 'Lag BaOmer'], 'Shavuot también se llama el Tiempo de la Entrega de nuestra Torá.'],
    ['Festividades', '¿Cuántos días del Ómer se cuentan entre Pésaj y Shavuot?', ['Cuarenta y nueve', 'Siete', 'thirty', 'a hundred'], 'Contamos cuarenta y nueve días, siete semanas.'],
    ['Festividades', '¿De qué hacemos duelo en Tisha B\'Av?', ['La destrucción del Templo', 'Una victoria en la guerra', 'La cosecha', 'Purim'], 'Tisha B\'Av es un día de duelo por la destrucción del Templo.'],
    ['Festividades', '¿Qué festividad se llama el "Año Nuevo de los Árboles"?', ['Tu BiShvat', '25 de Kislev', '14 de Adar', '15 de Nisán'], 'Tu BiShvat es el Año Nuevo de los Árboles.'],
    ['Festividades', '¿Qué comemos la noche de Rosh Hashaná como señal de un año dulce?', ['Manzana en miel', 'Algo picante', 'Maror', 'Una sufganiyá (rosquilla rellena de mermelada)'], 'Es costumbre comer manzana en miel y desear un buen año dulce.'],
    ['Calendario', '¿Cuál es el primer mes del año hebreo según el cómputo de los años?', ['Tishrei', 'Nisán', 'Adar', 'Siván'], 'Rosh Hashaná cae el 1 de Tishrei, por lo que Tishrei inicia el cómputo de los años.'],
    ['Calendario', '¿Qué mes hebreo sigue a Tishrei?', ['Jeshván', 'Nisán', 'Elul', 'Tevet'], 'Jeshván sigue a Tishrei.'],
    ['Calendario', '¿Qué mes hebreo precede a Tishrei?', ['Elul', 'Av', 'Tevet', 'Nisán'], 'Elul es el último mes del año hebreo.'],
    ['Calendario', 'El Shabat es el último día de la semana. ¿Qué día es?', ['El séptimo día', 'El primer día', 'El cuarto día', 'El tercer día'], 'El Shabat es el séptimo día de la semana, y después de él comienza una nueva semana.'],
    ['Calendario', '¿Cuándo comienza el Shabat?', ['El viernes por la noche, al atardecer', 'El sábado por la mañana', 'El jueves al mediodía', 'El sábado por la noche'], 'El Shabat comienza el viernes por la noche, ya que el día hebreo comienza por la noche.'],
    ['Calendario', '¿Cómo se llama el fin del Shabat?', ['Motzaei Shabat', 'Viernes, antes del Shabat', 'Rosh Jodesh', 'Jol HaMoed'], 'Motzaei Shabat es la noche posterior al Shabat. La marcamos con la Havdalá.'],
    ['Calendario', '¿Qué es Rosh Jodesh?', ['El primer día del mes hebreo', 'Un día de duelo', 'Un Shabat especial', 'Una festividad al final del año'], 'Rosh Jodesh es el comienzo de un nuevo mes hebreo.'],
    ['Calendario', '¿Cuántos meses tiene un año hebreo común?', ['Doce', 'Siete', 'Diez', 'Catorce'], 'Un año común tiene doce meses, y un año embolismático tiene trece.'],
    ['Oración', '¿Cuántos rezos principales hay en un día de semana?', ['three', 'one', 'five', 'seven'], 'Shajarit, Minjá y Arvit.'],
    ['Oración', '¿Cómo se llama el rezo de la mañana?', ['Shajarit', 'Minjá', 'Arvit', 'Musaf'], 'Shajarit es el rezo de la mañana.'],
    ['Oración', '¿Cómo se llama el rezo de la tarde?', ['Minjá', 'Shajarit', 'Arvit', 'Neilá'], 'Minjá es el rezo de la tarde.'],
    ['Oración', '¿Qué rezo se dice por la noche?', ['Arvit', 'Shajarit', 'Minjá', 'Halel'], 'Arvit es el rezo de la noche.'],
    ['Oración', '¿Qué libro contiene los rezos habituales?', ['prayer book', 'Libro de la Torá', 'Guemará', 'Mishná'], 'El sidur es el libro de rezos.'],
    ['Oración', '¿Qué pasaje comienza con las palabras "Shemá Israel"?', ['El Shemá', 'Birkat HaMazón', 'Halel', 'Kidush'], '"שמע ישראל ה\' אלוקינו ה\' אחד" es el primer versículo del Shemá.'],
    ['Oración', '¿Qué rezo se dice después de comer una comida con pan?', ['Birkat HaMazón', 'Kidush', 'Havdalá', 'Halel'], 'Después de una comida con pan decimos Birkat Hamazón.'],
    ['Oración', '¿Cómo se llama el lugar donde la gente reza?', ['synagogue', 'escuela', 'Un cementerio', 'Un bet din (tribunal rabínico)'], 'La sinagoga es la casa de oración y de la comunidad.'],
    ['Oración', '¿Cuántas personas se necesitan para un "minián" en una sinagoga ortodoxa?', ['Diez hombres', 'Dos', 'Tres', 'Cuarenta'], 'Un minián son diez hombres mayores de la edad de bar mitzvá. Para preguntas sobre los detalles, consulte a su rabino supervisor.'],
    ['Oración', '¿Qué rezo se dice de pie y también se llama "Shemoné Esré"?', ['La Amidá', 'Kidush', 'La Hagadá', 'La Megilá'], 'La Amidá, o Shemoné Esré, es el núcleo del servicio de oración.'],
    ['Mitzvot y objetos rituales', '¿Qué objeto se fija en la entrada de una casa y contiene un pergamino?', ['Una mezuzá', 'Shofar', 'Lulav', 'lámpara'], 'La mezuzá se coloca en el marco de la puerta, y dentro tiene un pergamino con pasajes de la Torá.'],
    ['Mitzvot y objetos rituales', '¿Qué son los tefilín?', ['Pequeñas cajas con pergamino y correas', 'Un tipo de prenda de Shabat', 'Un recipiente para servir vino', 'Un libro de rezos'], 'Los tefilín se colocan en el brazo y en la cabeza durante el rezo de Shajarit de los días de semana.'],
    ['Mitzvot y objetos rituales', '¿Qué son los tzitzit?', ['Cordones atados a las cuatro esquinas de una prenda', 'Un tipo de pan', 'Una megilá', 'Una copa de vino'], 'Los tzitzit son cordones en las esquinas de una prenda, como ordena la Torá.'],
    ['Mitzvot y objetos rituales', '¿Qué es una kipá?', ['Una cubierta para la cabeza', 'Un tipo de aceite', 'Alimento', 'Vela'], 'La kipá es una cubierta para la cabeza que se acostumbra usar.'],
    ['Mitzvot y objetos rituales', '¿Qué encendemos el viernes antes del Shabat?', ['Velas', 'Una menorá de Janucá', 'flashlight', 'Un fuego en la sucá'], 'Las velas de Shabat se encienden antes de que comience el Shabat.'],
    ['Mitzvot y objetos rituales', '¿Cómo se llama el pan especial del Shabat?', ['Se enfermó', 'Pita', 'Matzá', 'Baguette'], 'En Shabat comemos jalá, generalmente en dos panes.'],
    ['Mitzvot y objetos rituales', '¿Qué objeto se usa para encender las velas de Janucá?', ['Una menorá de Janucá', 'Shofar', 'Lulav', 'Una copa de kidush'], 'La menorá de Janucá (janukiá) es un candelabro de ocho brazos más un shamash.'],
    ['Mitzvot y objetos rituales', '¿Qué es un rollo de la Torá?', ['Un libro escrito a mano en pergamino', 'Un libro infantil', 'prayer book', 'Guemará'], 'Un rollo de la Torá se escribe a mano en pergamino y se guarda en el Arón Sagrado.'],
    ['Mitzvot y objetos rituales', '¿Dónde se guarda el rollo de la Torá en la sinagoga?', ['En el Arón Sagrado', 'En el comedor', 'En el sótano', 'En la cocina'], 'El rollo de la Torá se guarda en el Arón Sagrado.'],
    ['Bendiciones', '¿Qué bendición se recita antes de comer pan?', ['המוציא לחם מן הארץ', 'שהכול נהיה בדברו', 'בורא פרי העץ', 'בורא פרי האדמה'], 'Según el sidur en el sitio web de Sefaria, la bendición sobre el pan es "המוציא לחם מן הארץ".'],
    ['Bendiciones', '¿Qué bendición se recita sobre el vino?', ['בורא פרי הגפן', 'בורא פרי העץ', 'המוציא לחם מן הארץ', 'בורא מיני מזונות'], 'Sobre el vino se dice "בורא פרי הגפן".'],
    ['Bendiciones', '¿Qué bendición se recita sobre el agua?', ['שהכול נהיה בדברו', 'בורא פרי הגפן', 'בורא פרי האדמה', 'המוציא לחם מן הארץ'], 'Sobre el agua, como sobre la mayoría de las bebidas, se dice "שהכול נהיה בדברו".'],
    ['Bendiciones', '¿Qué bendición se recita sobre una manzana?', ['בורא פרי העץ', 'בורא פרי האדמה', 'שהכול נהיה בדברו', 'בורא מיני מזונות'], 'Sobre la fruta que crece en un árbol se dice "בורא פרי העץ".'],
    ['Bendiciones', '¿Qué bendición se recita sobre una zanahoria?', ['בורא פרי האדמה', 'בורא פרי העץ', 'בורא פרי הגפן', 'המוציא לחם מן הארץ'], 'Sobre una verdura que crece en la tierra se dice "בורא פרי האדמה".'],
    ['Bendiciones', '¿Qué bendición se recita sobre un pastel?', ['בורא מיני מזונות', 'המוציא לחם מן הארץ', 'בורא פרי העץ', 'בורא פרי הגפן'], 'Sobre los productos horneados elaborados con los cinco cereales se dice "בורא מיני מזונות".'],
    ['Lugares y conceptos', '¿Qué ciudad es la capital de Israel?', ['Jerusalén', 'Tel Aviv', 'Haifa', 'Beerseba'], 'Jerusalén es la capital de Israel y la ciudad sagrada del judaísmo.'],
    ['Lugares y conceptos', '¿Cómo se llama el muro que queda del Templo en Jerusalén?', ['El Muro Occidental', 'La Torre de David', 'El Monte de los Olivos', 'El Mar Muerto'], 'El Muro Occidental es un vestigio del Monte del Templo.'],
    ['Lugares y conceptos', '¿En qué idioma está escrita la Torá?', ['Hebreo', 'Griego', 'Latín', 'Arvit'], 'La Torá está escrita en hebreo.'],
    ['Lugares y conceptos', '¿Qué es la Mishná?', ['Un libro de leyes recopilado en la época de los Sabios', 'Una canción de Shabat', 'Un tipo de prenda de vestir', 'Un cuento infantil'], 'La Mishná es una recopilación de las enseñanzas de los Sabios y es la base del Talmud.'],
    ['Lugares y conceptos', '¿Qué es el Talmud?', ['Una gran obra de estudio que incluye la Mishná y la Guemará', 'Un libro de canciones', 'Un mapa de Jerusalén', 'Un tipo de festividad'], 'El Talmud incluye la Mishná y la Guemará y es uno de los libros fundamentales del judaísmo.'],
    ['Lugares y conceptos', '¿Qué es la Hagadá de Pésaj?', ['Un libro que acompaña la noche del Seder', 'La megilá de Purim', 'El Libro de los Salmos', 'Una colección de canciones de Shabat'], 'La Hagadá narra la salida de Egipto y acompaña la noche del Seder.'],
    ['Lugares y conceptos', '¿Qué es el Kidush?', ['Una bendición sobre el vino con la que comienzan el Shabat o una festividad', 'Una oración de la mañana', 'Una bendición sobre el pan', 'song'], 'El Kidush es una bendición que se recita al comenzar el Shabat y las festividades, y que marca la santidad del día.']
  ];
  var cats = [];
  Q.forEach(function (x) { if (cats.indexOf(x[0]) < 0) cats.push(x[0]); });
  var T = G.t({ he: { c: function (t, o) { return 'Practicó ' + t + ' preguntas y acertó ' + o + ' de ellas a la primera. Cualquier ritmo está bien.'; }, ok: '¡Correcto, muy bien! ', no: 'Casi, y está perfectamente bien. ', all: 'Todas',
      w: function (t, o) { return 'Hola, estoy practicando mis conocimientos de judaísmo. Practiqué ' + t + ' preguntas y acertó ' + o + ' de ellas a la primera. '; } },
    en: { c: function (t, o) { return 'You practiced ' + t + ' questions, ' + o + ' of them right the first time. Any pace is fine.'; }, ok: 'Correct, well done! ', no: 'Almost, and that is completely fine. ', all: 'All',
      w: function (t, o) { return 'Hello, I am practicing Jewish knowledge. I practiced ' + t + ' questions, ' + o + ' of them right the first time. '; } },
    fr: { c: function (t, o) { return 'Questions faites : ' + t + ', dont ' + o + ' réussies du premier coup. Tous les rythmes sont bons.'; }, ok: 'Exact, bravo ! ', no: 'Presque, et c’est tout à fait normal. ', all: 'Tout',
      w: function (t, o) { return 'Bonjour, je m’entraîne sur le judaïsme. Questions faites : ' + t + ', dont ' + o + ' réussies du premier coup. '; } },
    ru: { c: function (t, o) { return 'Вы ответили на ' + t + ' вопросов, из них ' + o + ' верно с первого раза. Любой темп – это нормально.'; }, ok: 'Верно, молодец! ', no: 'Почти, и это совершенно нормально. ', all: 'Все',
      w: function (t, o) { return 'Здравствуйте, я тренирую знания по иудаизму. Я ответил на ' + t + ' вопросов, из них ' + o + ' верно с первого раза. '; } } });
  var KEY = G.lk('yedaa');
  var st = G.get(KEY, { ok: 0, tried: 0, seen: {} }), cat = '', cur = null, locked = false;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function count() { G.$('yq-c').textContent = T.c(st.tried, st.ok); }
  function next() {
    locked = false; G.$('yq-e').hidden = true; G.$('yq-n').hidden = true;
    var pool = Q.filter(function (x) { return (!cat || x[0] === cat) && !st.seen[x[1]]; });
    if (!pool.length) { Q.forEach(function (x) { if (!cat || x[0] === cat) delete st.seen[x[1]]; }); pool = Q.filter(function (x) { return !cat || x[0] === cat; }); }
    cur = pool[Math.floor(Math.random() * pool.length)];
    qEl.textContent = cur[1];
    var box = G.$('yq-o'); box.textContent = '';
    shuffle(cur[2].map(function (t, i) { return [t, i]; })).forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'gr-opt'; b.textContent = p[0]; b.setAttribute('data-i', p[1]);
      b.addEventListener('click', function () { pick(b, p[1]); }); box.appendChild(b);
    });
    count();
  }
  function pick(btn, i) {
    if (locked) return; locked = true;
    var good = i === 0; st.tried++; st.seen[cur[1]] = 1; if (good) st.ok++;
    G.set(KEY, st); G.used('giur_yedaa', { ok: good ? 1 : 0, cat: cur[0] });
    [].forEach.call(G.$('yq-o').children, function (b) { if (b.getAttribute('data-i') === '0') b.classList.add('ok'); else if (b === btn) b.classList.add('no'); });
    var e = G.$('yq-e'); e.hidden = false;
    e.textContent = (good ? T.ok : T.no) + cur[3];
    G.$('yq-n').hidden = false; G.$('yq-n').focus(); count();
  }
  var tabs = G.$('yq-tabs');
  [T.all].concat(cats).forEach(function (c, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c; b.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    b.addEventListener('click', function () {
      cat = i === 0 ? '' : c;
      [].forEach.call(tabs.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      next();
    });
    tabs.appendChild(b);
  });
  G.$('yq-n').addEventListener('click', next);
  G.$('yq-w').addEventListener('click', function () {
    G.wa(T.w(st.tried, st.ok) + G.url());
  });
  G.$('yq-total').textContent = Q.length;
  next();
})();
