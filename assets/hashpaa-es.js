/* hashpaa.js – כלי חלק ב' בקורס "תקשורת מקרבת": השפעה באהבה.
   כלים לפי data-kli: sheela (מחולל שאלות), lo-rotze (מה עומד מאחורי "לא רוצה"), tikun (תיקון אחרי ריב),
   regesh (תוכנית עצירה לפני שמתפוצצים), guf (שפת גוף וטון), naar (שיחה עם מתבגר), misgur (מסגור מחדש),
   mitlabet (המתלבט – משא ומתן באהבה).
   מיזם הכלים של גילעד רחמים. בלי שרת ובלי AI – תבניות לפי מגדר, והכול נשאר בטלפון (localStorage). */
(function () {
  'use strict';
  var root = document.getElementById('hs-tool');
  if (!root) return;
  var KLI = root.getAttribute('data-kli') || 'sheela';
  var LS = 'hashpaa_v1_' + KLI;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('hashpaa_' + KLI.replace('-', '_'), { how: how }); } catch (e) {} }
  function G(g, m, f) { return g === 'f' ? f : m; }
  function sel(id, lab, opts, val) {
    return '<div class="hr-f"><label for="hs-' + id + '">' + lab + '</label><select id="hs-' + id + '" data-k="' + id + '">' +
      opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
  }
  function field(id, lab, hint, val) {
    return '<div class="hr-f"><label for="hs-' + id + '">' + lab + '</label>' + (hint ? '<small id="hs-' + id + '-h">' + hint + '</small>' : '') +
      '<input id="hs-' + id + '" data-k="' + id + '" type="text" maxlength="90" value="' + esc(val) + '"' + (hint ? ' aria-describedby="hs-' + id + '-h"' : '') + '></div>';
  }
  var GEN = [['m', 'Masculino'], ['f', 'Femenino']];

  /* ---------- 1. אומנות השאלה ---------- */
  var WHO_Q = [['kid', 'Niño o niña (hasta 10 años)'], ['teen', 'Adolescente'], ['student', 'Alumno o alumna'], ['spouse', 'Pareja'], ['worker', 'Empleado, colega o cliente']];
  var GOAL = [['understand', 'Entender qué pasó realmente'], ['solve', 'Que encuentre por sí mismo una solución'], ['motivate', 'Que lo quiera por su propia voluntad (pregunta de la escala)'], ['reflect', 'Que reflexione sobre lo que pasó y lo repare']];
  function sheela(d) {
    var g = d.g, me = d.me, t = d.topic || 'lo que pasó', kid = d.who === 'kid';
    var open = { kid: 'Venga, sentémonos un momento, usted y yo solos. ', teen: '¿Tiene cinco minutos? No vengo a sermonearle. ', student: 'Quería escucharle, sin notas y sin castigos. ', spouse: 'Quería saber por lo que está pasando. ', worker: 'Me gustaría escuchar su punto de vista. ' }[d.who];
    var Q = {
      understand: [
        [open + 'Cuénteme todo sobre ' + t + '. ¿Qué pasó?', 'Una pregunta abierta que empieza con «qué» o «cómo» invita a contar. «Por qué» suena a acusación.'],
        ['¿Y qué fue lo más difícil para usted en todo esto?', 'Apuntamos al corazón del asunto, no a los detalles.'],
        ['¿Y qué sintió en ese momento?', kid ? 'Un niño pequeño no siempre sabe ponerle nombre a una emoción. Puede proponerle: «¿Estaba enojado? ¿Triste?»' : 'Una emoción dicha en voz alta se calma. Una emoción de la que no se habla estalla más tarde.'],
        ['Si entendí bien, usted sintió que… ¿Es así? ¿Hay algo más?', 'Repetimos en pocas palabras y luego preguntamos «¿Hay algo más?». Lo esencial muchas veces llega a la segunda.']
      ],
      solve: [
        [open + '¿Qué cree usted que podría ayudarle con ' + t + '?', 'Cada persona es experta en su propia vida. Una solución que uno mismo encontró es una solución que se cumple.'],
        ['¿Qué ha intentado ya? ¿Qué funcionó un poco?', 'Buscamos lo que ya funciona, aunque sea un poco. Eso fortalece la confianza.'],
        ['Si tuviera una varita mágica, ¿cómo se vería esto?', kid ? 'Una pregunta de imaginación ayuda a los niños pequeños que no saben contestar «¿Cuál es la solución?».' : 'Una pregunta que libera del «no hay nada que hacer» y muestra lo que la otra persona realmente quiere.'],
        ['¿Cuál es el paso más pequeño que podríamos dar mañana mismo?', 'Basta un paso pequeño para que las cosas empiecen a moverse, y aumenta la probabilidad de lograrlo.'],
        ['¿Cómo puedo ayudarle con esto?', 'Preguntamos en lugar de decidir por la otra persona. La ayuda que se pidió es la ayuda que se acepta.']
      ],
      motivate: [
        [open + 'Del 1 al 10, ¿qué tan importante es para usted ' + t + '?', 'La pregunta de la escala: no se discute el número, aunque sea bajo.'],
        ['¿Y por qué no menos? ¿Por qué no un 2?', 'Aquí está el secreto: es la persona misma quien explica por qué, a pesar de todo, le importa. Las razones salen de su boca, no de la suya.'],
        ['¿Qué haría que subiera un punto?', 'No pedimos un 10. Un solo punto es un paso en el que la persona cree.'],
        ['¿Qué gana usted con esto, usted, no yo?', 'Cambiamos la meta de «para mamá y papá» a «para mí».'],
        ['¿Qué le daría ganas de empezar?', 'Una pregunta que revela la condición de la otra persona. A veces es muy pequeña: un amigo, otra hora, música de fondo.']
      ],
      reflect: [
        [open + '¿Qué pasó realmente con ' + t + '? Cuénteme cómo lo vivió usted.', 'Primero escuchamos su punto de vista. Quien siente que lo escuchan está dispuesto a pensar también en el punto de vista del otro.'],
        ['¿Qué cree que sintió la otra persona?', 'No le decimos lo que hizo. Preguntamos, y lo descubre por sí mismo.'],
        ['Si estuviera otra vez en ese momento, ¿qué haría de otra manera?', 'Esta pregunta enseña más que cualquier castigo: la persona misma prepara la próxima vez.'],
        ['¿Qué se puede hacer ahora para repararlo?', 'Una reparación que uno eligió devuelve el respeto propio. Una reparación impuesta humilla.']
      ]
    }[d.goal];
    var no = ['¡¿Por qué hizo eso?!', 'Usted sabe muy bien que eso no está bien, ¿no?', '¿Cuántas veces se lo he dicho?', '¿Al menos entiende lo que hizo?'];
    return { title: 'Sus preguntas sobre ' + t, steps: Q.map(function (x) { return { q: x[0], w: x[1] }; }), no: no };
  }

  /* ---------- 2. "לא רוצה" זה צורך ---------- */
  var SIT = [['shiurim', 'hacer la tarea'], ['miklachat', 'bañarse'], ['lishon', 'irse a la cama'], ['gan', 'ir al kínder o a la escuela'], ['lesader', 'ordenar el cuarto'], ['lehitlabesh', 'vestirse en la mañana'], ['kita', 'trabajar en clase (para un alumno)'], ['seuda', 'venir a la comida en familia'], ['other', 'otra cosa (escríbala abajo)']];
  var AGE = [['katan', 'Pequeño (2–6 años)'], ['yeled', 'Niño (7–11 años)'], ['naar', 'Adolescente (12 años o más)']];
  var SITN = {}; SIT.forEach(function (x) { SITN[x[0]] = x[1]; });
  function loRotze(d) {
    var g = d.g, me = d.me, act = d.sit === 'other' ? (d.act || 'hacer eso') : SITN[d.sit].replace(/ \(.*\)$/, '');
    var come = 'Venga', young = d.age !== 'naar';
    var N = [
      { n: 'El cuerpo: cansancio, hambre o sobrecarga', sign: 'El «no» llega al final del día, con irritabilidad o llanto, incluso ante cosas que normalmente salen fáciles.', ask: '¿Está ' + G(g, 'cansado', 'cansada') + '? ¿Tiene hambre?', say: 'Creo que su cuerpo ya no da más. ' + come + ', comemos algo pequeño, descansamos cinco minutos y después seguimos con esto: ' + act + '.' },
      { n: 'Cuesta dejar algo divertido', sign: 'Está en pleno juego, frente a una pantalla o con amigos, y la respuesta es «¡Un minutito más!».', ask: '¿Cuánto tiempo necesita para terminar lo que está haciendo?', say: 'Es difícil parar a la mitad, lo sé. Termine esta etapa y después seguimos con esto: ' + act + '. Le aviso en cinco minutos.' },
      { n: 'Quiere decidir por sí ' + G(g, 'mismo', 'misma'), sign: 'La resistencia es fuerte justo cuando se le pide «ahora mismo», y desaparece cuando la idea es suya.', ask: '¿Cuándo quiere ' + act + '?', say: young ? 'Usted decide: ' + act + ' ahora, o después del cuento.' : 'Confío en usted para planearlo. ¿En qué momento de hoy le conviene ' + act + '?' },
      { n: 'Le parece difícil o teme fracasar', sign: 'Dice «Es aburrido», «No sé» o «Qué tontería», y vuelve a posponer lo mismo una y otra vez.', ask: '¿Cuál es la parte más difícil de esto para usted?', say: 'Parece que esto le resulta difícil. ' + come + ', hacemos solo la primera parte juntos, y después vemos.' },
      { n: 'Necesita cercanía y atención', sign: 'El «no» llega justo cuando usted está ocupado, al teléfono o con un hermanito.', ask: '¿Quiere que lo hagamos juntos?', say: young ? come + ', lo hacemos juntos. Estoy con usted, y mientras tanto cuénteme cómo le fue hoy.' : 'Estoy aquí. ¿Quiere que primero lo conversemos un poco?' },
      { n: 'Pasó algo desagradable', sign: 'Una resistencia nueva, que antes no existía, o un miedo ligado a un lugar o a una persona.', ask: '¿Pasó algo? ¿Hay algo en esto que le resulte desagradable?', say: 'Veo que últimamente esto no le está saliendo bien. No estoy ' + G(me, 'enojado', 'enojada') + ', quiero entender. ¿Qué le cuesta?' }
    ];
    if (!young) N.splice(2, 0, { n: 'Respeto y autonomía', sign: 'Es adolescente, y cada pedido le suena como si lo trataran como a un niño pequeño, sobre todo delante de otros.', ask: '¿Cómo le gustaría que habláramos de esto?', say: 'No quiero estar detrás de usted. Dígame cómo piensa ' + act + ', y confío en usted.' });
    if (d.sit === 'kita') N.push({ n: 'Lo que pasa en el aula', sign: 'El alumno llama la atención, o se queda callado justo cuando todos miran.', ask: '¿Qué le ayudaría a trabajar durante la clase?', say: 'Quiero que le vaya bien en clase. ' + come + ', en el recreo pensamos juntos qué le puede ayudar. Mientras tanto, empiece solo por la primera pregunta.' });
    return { title: 'Lo que se esconde detrás del «no» a ' + act, needs: N };
  }

  /* ---------- 3. תיקון אחרי ריב ---------- */
  var WHO_T = [['kid', 'Mi hijo o mi hija'], ['teen', 'Mi hijo o hija adolescente'], ['spouse', 'Mi pareja'], ['student', 'Alumno o alumna'], ['friend', 'Amigo o familiar'], ['worker', 'Empleado o colega de trabajo']];
  var WHAT = [['tzaak', 'Grité'], ['aliv', 'Dije algo hiriente'], ['onesh', 'Castigué por enojo'], ['havtacha', 'No cumplí mi promesa'], ['hikshiv', 'No escuché y le quité importancia'], ['other', 'Otra cosa (escríbala abajo)']];
  function tikun(d) {
    var g = d.g, me = d.me, kids = d.who === 'kid' || d.who === 'teen' || d.who === 'student';
    var did = {
      tzaak: ['Le grité', 'miedo, humillación, o la sensación de que no le estaba viendo de verdad', 'cuando sienta que empiezo a enojarme, diré «Necesito un minuto», saldré a respirar y después hablaremos'],
      aliv: ['Le dije algo hiriente', 'humillación, y quizá la impresión de que de verdad pienso eso de usted, lo cual no es cierto', 'aunque esté ' + G(me, 'enojado', 'enojada') + ', hablaré de lo que pasó, no de usted'],
      onesh: ['Le puse un castigo en un momento de enojo, sin escucharle', 'injusticia, y la sensación de que no tuvo la oportunidad de explicarse', 'primero le escucharé, y solo cuando estemos calmados decidiremos juntos qué hacer'],
      havtacha: ['Le prometí algo y no cumplí mi palabra', 'decepción, y quizá la idea de que no se puede contar conmigo', 'solo prometeré lo que esté ' + G(me, 'seguro', 'segura') + ' de poder cumplir, y si algo cambia, se lo diré con anticipación'],
      hikshiv: ['No le escuché con atención y le resté importancia a lo que decía', 'que lo que es importante para usted no es importante para mí', 'cuando venga a hablarme, dejaré el teléfono y escucharé hasta el final'],
      other: [d.other || 'Le hice daño', 'dolor, y quizá confusión', 'tendré cuidado, y si vuelve a pasar, me detendré y lo corregiré pronto']
    }[d.what];
    var S = [
      { t: 'Elegimos un momento tranquilo', q: '¿Tiene un momento? Quisiera decirle algo importante.', w: 'No en pleno enojo, ni delante de otros. Cuando cada uno se haya calmado, aunque haya pasado un día.' },
      { t: 'Nombramos lo que hicimos, sin «pero»', q: 'Quiero pedirle perdón. ' + did[0] + '. No estuvo bien, aunque yo estuviera ' + G(me, 'alterado', 'alterada') + '.', w: 'Una sola frase clara sobre lo que hice. Sin «pero» y sin «usted también». El «pero» borra todo lo dicho antes.' },
      { t: 'Reconocemos lo que sintió la otra persona', q: 'Imagino que sintió ' + did[1] + '. ¿Fue así?', w: 'Preguntamos, no decretamos. Si ' + G(g, 'él', 'ella') + ' corrige, escuchamos. Es el momento en que vuelve la conexión.' },
      { t: 'Decimos qué será distinto', q: 'La próxima vez, ' + did[2] + '.', w: 'Una disculpa sin cambio son solo palabras. Prometa algo pequeño y claro que de verdad pueda cumplir.' },
      { t: 'Pedimos, no exigimos', q: '¿Hay algo que le ayudaría ahora? Y si todavía no está ' + G(g, 'listo', 'lista') + ' para perdonar, no pasa nada. Yo espero' + (kids ? ', y le quiero pase lo que pase' : '') + '.', w: 'El perdón es un regalo, no una deuda. Quien exige «Ya, perdóneme de una vez» vuelve a presionar.' }
    ];
    if (d.who === 'student') S[4].q = '¿Hay algo que le ayudaría ahora? Usted me importa, y quiero que le vaya bien en clase.';
    if (d.who === 'worker') S[4].q = '¿Hay algo que le ayudaría ahora? Para mí es importante que sigamos trabajando bien juntos.';
    var no = ['Perdón, pero usted empezó.', 'Perdón si eso le ofendió.', 'Bueno, ya pedí perdón, ¿qué más quiere?', 'Si usted no hubiera… yo no habría tenido que gritar.'];
    return { title: 'Su disculpa', steps: S, no: no };
  }

  /* ---------- 4. רגע לפני שמתפוצצים (ויסות רגשי של ההורה) ---------- */
  var TRIG = [['balagan', 'Desorden, ruido y gritos en casa'], ['chutzpa', 'Insolencia o desprecio'], ['achim', 'Pelea entre hermanos'], ['boker', 'El estrés de la mañana'], ['shiurim', 'La tarea'], ['lo-shomea', 'No me hacen caso, por décima vez'], ['zug', 'Discusión con mi pareja']];
  var SIGN = [['lev', 'El corazón me late rápido'], ['kol', 'La voz me sube'], ['chom', 'Calor en la cara y el pecho'], ['lesat', 'Se me aprietan la mandíbula o las manos'], ['machshava', 'Un pensamiento como «Me lo hacen a propósito»']];
  var PAUSE = [['nshima', 'Una respiración larga: 4 segundos para inhalar, 6 para exhalar'], ['yetzia', 'Salir un minuto del cuarto'], ['mayim', 'Tomar un vaso de agua despacio'], ['sfira', 'Contar despacio hasta diez'], ['yeshiva', 'Sentarse y bajar la voz']];
  var TRN = {}; TRIG.forEach(function (x) { TRN[x[0]] = x[1]; });
  function regesh(d) {
    var g = d.g, me = d.me, kid = d.trig !== 'zug', calm = G(me, 'calmado', 'calmada');
    var other = kid ? 'sus hijos' : 'su pareja';
    var sign = { lev: 'el corazón me empieza a latir rápido', kol: 'escucho que la voz me sube', chom: 'siento calor en la cara y en el pecho', lesat: 'se me aprietan la mandíbula o las manos', machshava: 'me digo: «me lo hacen a propósito»' }[d.sign];
    var pause = {
      nshima: 'Hago tres respiraciones largas: cuatro segundos para inhalar y seis para exhalar. La exhalación larga calma el cuerpo.',
      yetzia: 'Salgo un minuto a un lugar tranquilo (la cocina, el balcón o hasta el baño)' + (kid ? ', si los niños están seguros solos por un minuto.' : ', y digo cuándo regreso.'),
      mayim: 'Tomo despacio un vaso de agua. Eso le da al cuerpo algo que hacer y a la cabeza un minuto para pensar.',
      sfira: 'Cuento despacio hasta diez, sin decir nada mientras tanto.',
      yeshiva: 'Me siento, bajo los hombros y hablo a media voz. Es difícil gritar estando sentado.'
    }[d.pause];
    var back = {
      balagan: 'Ahora estoy ' + calm + '. Hay mucho ruido aquí y necesito un poco de calma. ¿Qué puede hacer cada uno para que sea más agradable estar aquí?',
      chutzpa: 'Ahora estoy ' + calm + '. Lo que dijo hace un momento me dolió. Quiero escuchar qué le enoja, pero de una manera que nos respete a los dos.',
      achim: 'Ahora estoy ' + calm + '. No soy ' + G(me, 'juez', 'jueza') + ' para decidir quién empezó. Cada uno me va a contar qué pasó y buscamos una solución juntos.',
      boker: 'Ahora estoy ' + calm + '. La mañana es estresante para todos. ¿Qué es lo siguiente que hay que hacer? Venga, lo hacemos juntos.',
      shiurim: 'Ahora estoy ' + calm + '. Me parece que la tarea le está resultando difícil. ¿Cuál es la parte más difícil? Empezamos por esa, juntos.',
      'lo-shomea': 'Ahora estoy ' + calm + '. Me acerco a usted, porque desde lejos no funciona, y necesito que lo haga ahora. ¿Qué le ayudaría a empezar?',
      zug: 'Ahora estoy ' + calm + '. Lo que me importa es lo que usted dice. Intentemos otra vez: ¿qué es lo más importante para usted en esto?'
    }[d.trig];
    var S = [
      { t: 'Detectamos la señal', q: 'Cuando ' + sign + ', esa es mi señal para detenerme.', w: 'El enojo empieza en el cuerpo antes de llegar a la boca. Quien conoce su señal se detiene dos segundos antes de la explosión, y no después.' },
      { t: 'Lo decimos en voz alta', q: 'Siento que estoy empezando a enojarme; necesito un minuto y después lo hablamos.', w: 'Esta frase lo detiene a usted, y además le muestra a ' + other + ' exactamente cómo manejar el enojo, sin una sola palabra de sermón.' },
      { t: 'Hacemos algo con el cuerpo', q: pause, w: 'El cuerpo se calma antes que la cabeza. Basta un minuto para que la siguiente frase salga de nuestra parte sabia y no de la parte enojada.' },
      { t: 'Cambiamos el pensamiento', q: kid ? 'El niño no está en mi contra. Todavía está aprendiendo, y aquí ' + G(me, 'el adulto', 'la adulta') + ' soy yo.' : 'Estamos del mismo lado. Buscamos una solución, no un ganador.', w: 'Lo que nos decimos por dentro determina lo que diremos en voz alta. Un pensamiento de «en mi contra» hace nacer un grito. Un pensamiento de «juntos» hace nacer una pregunta.' },
      { t: 'Volvemos a la conversación', q: back, w: 'Solo se vuelve cuando la voz está tranquila. Si todavía no lo está, se toma un minuto más. Está permitido esperar.' }
    ];
    var no = kid ? ['¡¿Por qué siempre me saca de quicio?!', 'Una palabra más y yo…', '¡Mire lo que me hizo!', 'Una amenaza que no va a cumplir, como «no va a salir de la casa en un mes»'] : ['Usted siempre…', 'No se puede hablar con usted.', 'Olvídelo, haga lo que quiera.', 'Sacar peleas viejas de hace un año'];
    return { title: 'Mi plan para detenerme: ' + TRN[d.trig], steps: S, no: no };
  }

  /* ---------- 5. שפת גוף וטון ---------- */
  var SITG = [['mesaper', 'Me está contando algo que le importa'], ['bakasha', 'Quiero pedirle algo'], ['kaas', 'Se enoja o discute conmigo'], ['boche', 'Llora, se ofende o siente vergüenza'], ['sagur', 'Se encierra y no habla'], ['kita', 'Un alumno interrumpe la clase']];
  var WHO_G = [['katan', 'Niño pequeño (2–7 años)'], ['yeled', 'Niño (8–12 años)'], ['naar', 'Adolescente (13 años o más)'], ['zug', 'Pareja']];
  var SGN = {}; SITG.forEach(function (x) { SGN[x[0]] = x[1]; });
  function guf(d) {
    var g = d.g, me = d.me, small = d.who === 'katan', teen = d.who === 'naar', zug = d.who === 'zug';
    var lido = G(g, 'a su lado', 'a su lado'), elav = G(g, 'hacia él', 'hacia ella'), he = G(g, 'él', 'ella');
    var body = {
      mesaper: (small ? 'Bajamos a la altura de sus ojos, ' : '') + 'ponemos el teléfono boca abajo sobre la mesa, giramos todo el cuerpo ' + elav + ' y asentimos de vez en cuando.',
      bakasha: small ? 'Vamos ' + elav + ', nos ponemos a la altura de sus ojos y le tocamos suavemente el hombro. Un pedido gritado desde la cocina hasta la sala es solo ruido.' : 'Nos acercamos y esperamos a que las miradas se crucen. Un pedido sin contacto visual se olvida en un minuto.',
      kaas: 'Nos quedamos de pie o sentados un poco de lado, no de frente, con las manos abiertas y relajadas. Sin brazos cruzados, sin manos en la cintura y sin dedo acusador.',
      boche: 'Nos sentamos ' + lido + ', muy cerca pero sin pegarnos' + (small ? ', y abrimos los brazos. Solo abrazamos cuando ' + he + ' se acerca.' : ', y dejamos que el silencio haga su trabajo.'),
      sagur: teen || zug ? 'No de frente. Nos ponemos ' + lido + ': en el carro, caminando o en la mesa de la cocina, hombro con hombro, con las manos ocupadas en algo.' : 'Nos sentamos ' + lido + ' y hacemos algo juntos (dibujar, armar bloques, doblar ropa) sin esperar que ' + he + ' hable.',
      kita: 'Nos acercamos despacio a su pupitre y nos quedamos ' + lido + ', no delante de la clase. Una presencia cercana y silenciosa detiene más que llamarlo por su nombre delante de todos.'
    }[d.sit];
    var eyes = teen || d.sit === 'sagur' ? 'Un contacto visual breve y suave, y después bajamos la mirada. Para ' + (teen ? 'un adolescente' : 'alguien que se encierra') + ', una mirada larga y fija se siente como un interrogatorio.' :
      (d.sit === 'kaas' ? 'Una mirada tranquila, sin poner los ojos en blanco ni levantar las cejas. Los ojos dicen «aquí estoy», no «estoy por encima de usted».' : 'Miramos a los ojos hasta que termine su frase. Los ojos demuestran que usted está de verdad presente.');
    var tone = {
      mesaper: 'Un tono curioso y cálido. Preguntamos «¿Y entonces, qué pasó?» como si fuera la historia más interesante del día.',
      bakasha: 'Un tono tranquilo, claro y breve. Una sola frase en voz normal dice «hablo en serio» mucho mejor que un grito.',
      kaas: 'Bajamos la voz cuando ' + he + ' sube el tono. Hablar despacio y suave calma al otro casi por sí solo.',
      boche: 'Una voz suave y baja, mucho silencio y pocas palabras. «Aquí estoy» vale más que una larga explicación.',
      sagur: 'Un tono normal, ligero, sin drama. Una pregunta pequeña al pasar, y si no hay respuesta, seguimos con calma.',
      kita: 'Una frase tranquila, solo para ' + he + '. Lo que se dice en voz baja se escucha, y lo que se dice delante de todos se vuelve un espectáculo.'
    }[d.sit];
    var words = {
      mesaper: 'Cuénteme más. ¿Cómo lo vivió usted?',
      bakasha: 'Necesito que apague la pantalla y venga a comer ahora. Gracias.',
      kaas: zug ? 'Escucho lo importante que es esto para usted. Venga, lo hablamos con calma.' : 'Veo que está muy ' + G(g, 'enojado', 'enojada') + '. Aquí estoy y le escucho.',
      boche: 'Aquí estoy. No hace falta que hablemos ahora.',
      sagur: 'Me parece que tuvo un día difícil. Si tiene ganas de hablar de eso, aquí estoy.',
      kita: 'Quiero que le vaya bien en la clase. ¿Qué le ayudaría ahora?'
    }[d.sit];
    var S = [
      { t: 'El cuerpo', q: body, w: 'Gran parte de lo que el otro entiende viene del cuerpo y de la voz, no de las palabras. Un cuerpo abierto dice «puede hablarme sin miedo».' },
      { t: 'Los ojos', q: eyes, w: 'El contacto visual es una ventana: con muy poco, uno siente que no lo escuchan; con demasiado, se siente amenazado.' },
      { t: 'El tono', q: tone, w: '«Las palabras de los sabios, dichas con calma, se escuchan» (Eclesiastés 9:17). El tono decide si sus palabras serán bien recibidas o le rebotarán en la cara.' },
      { t: 'Las palabras', q: words, w: 'Una sola frase corta, con el lenguaje corporal y el tono adecuados, logra más que diez frases dichas con enojo.' }
    ];
    var no = ['Mirar el teléfono mientras ' + he + ' habla', 'Brazos cruzados, manos en la cintura o dedo acusador', 'Un suspiro, ojos en blanco o una sonrisa de desprecio', 'Hablar desde arriba, con usted de pie mientras ' + he + ' está ' + G(g, 'sentado', 'sentada')];
    return { title: 'Lenguaje corporal y tono: ' + (g === 'f' ? SGN[d.sit].replace('Un alumno interrumpe la clase', 'Una alumna interrumpe la clase') : SGN[d.sit]), steps: S, no: no };
  }

  /* ---------- 6. שיחה עם מתבגר ---------- */
  var TOPN = [['masach', 'el celular y las pantallas'], ['chaverim', 'los amigos y las salidas'], ['limudim', 'los estudios y las notas'], ['shaa', 'la hora de llegada a casa'], ['cheder', 'el orden en el cuarto y en la casa'], ['sagur', 'el encerrarse y alejarse']];
  var TPN = {}; TOPN.forEach(function (x) { TPN[x[0]] = x[1]; });
  function naar(d) {
    var g = d.g, me = d.me;
    var T = {
      masach: { q: '¿Cómo se siente con el tiempo que pasa en el celular? ¿Qué cambiaría, si es que cambiaría algo?', need: 'Para mí es importante que tenga tiempo para dormir, para sus amigos en la vida real y para estudiar. No estoy en contra del celular.', deal: 'una hora a partir de la cual el celular se queda fuera del cuarto en la noche' },
      chaverim: { q: '¿Qué es lo que más le gusta de su grupo de amigos? ¿Con quién se siente mejor?', need: 'Para mí es importante saber dónde está y con quién, no para controlarle, sino para poder ayudar si pasa algo.', deal: 'cómo me avisa cuando cambia el plan' },
      limudim: { q: '¿Qué es lo que más le cuesta ahora en los estudios? ¿Y qué le está saliendo bastante bien?', need: 'Para mí es importante que le vaya bien, no por la nota, sino por su confianza en sí ' + G(g, 'mismo', 'misma') + '.', deal: 'cuándo y cómo va a estudiar esta semana, y qué le ayudaría' },
      shaa: { q: '¿Cuál cree que sería una hora razonable para llegar a casa una noche normal? ¿Y el fin de semana?', need: 'Para mí es importante dormir en paz y saber que está a salvo. Confío en usted, y preocuparme es mi trabajo.', deal: 'una hora de regreso, y qué se hace si se atrasa' },
      cheder: { q: 'Su cuarto es su espacio. ¿Qué le importa ahí? ¿Y qué le molesta en la casa?', need: 'Su cuarto es suyo, yo no me meto. Lo que es de todos, como la cocina y la sala, debe seguir siendo agradable para todos.', deal: 'de qué se encarga usted en la casa, y cuándo' },
      sagur: { q: 'Me parece que le está pasando algo. No hace falta que hablemos ahora; solo quería que supiera que aquí estoy.', need: 'Para mí es importante que tenga a alguien con quien hablar. No tiene que ser yo; otro adulto de confianza también sirve.', deal: 'una pequeña forma de mantenernos en contacto: una caminata, un viaje en carro, algo que nos guste hacer juntos' }
    }[d.topic];
    var S = [
      { t: 'Empezamos sin sermonear', q: '¿Tiene unos minutos? No vengo a sermonearle. Quiero escuchar qué piensa sobre ' + TPN[d.topic] + '.', w: 'Un adolescente detecta el sermón en dos palabras y se cierra. Cuando se avisa que uno viene a escuchar, la puerta queda abierta.' },
      { t: 'Hacemos preguntas y escuchamos hasta el final', q: T.q, w: 'No se interrumpe, no se corrige y no se dice «sí, pero». Hasta una respuesta corta o un «no sé» es un comienzo. Guarde silencio un momento: casi siempre llega otra frase.' },
      { t: 'Reconocemos su autonomía', q: 'Usted ya es bastante ' + G(g, 'grande', 'grande') + ' para decidir muchas cosas por su cuenta, y en eso confío en usted.', w: 'La necesidad más fuerte en la adolescencia es la autonomía y el respeto. Quien los recibe se resiste mucho menos.' },
      { t: 'Decimos lo que me importa, en pocas palabras', q: T.need, w: 'Una o dos frases, en primera persona, con la razón verdadera. Sin discursos y sin «cuando yo tenía su edad».' },
      { t: 'Construimos un acuerdo juntos', q: '¿Qué propone usted? Pongámonos de acuerdo sobre ' + T.deal + ', y en una semana revisamos cómo está funcionando.', w: 'Un acuerdo que propone el adolescente es un acuerdo que cumplirá. Fijar una fecha de revisión quita presión a ambos lados.' }
    ];
    var no = ['Cuando yo tenía su edad…', 'Mientras viva en mi casa…', 'Todo es culpa de esos amigos que tiene.', 'Usted no entiende para nada lo importante que es esto.'];
    return { title: 'Conversación con ' + G(g, 'el adolescente', 'la adolescente') + ' sobre ' + TPN[d.topic], steps: S, no: no };
  }

  /* ---------- 7. מסגור מחדש ---------- */
  var LBL = [['akshan', 'terco'], ['atzlan', 'flojo'], ['chutzpan', 'insolente'], ['ragish', 'demasiado sensible'], ['mafria', 'inquieto / revoltoso'], ['shtaltan', 'mandón'], ['iti', 'lento y soñador'], ['mefuzar', 'distraído y olvidadizo'], ['dabran', 'hablador'], ['bayshan', 'tímido y miedoso']];
  var LBN = {}; LBL.forEach(function (x) { LBN[x[0]] = x[1]; });
  function misgur(d) {
    var g = d.g, me = d.me, he = G(g, 'él', 'ella'), kid = d.who !== 'zug';
    var label = d.lbl === 'other' ? (d.own || 'difícil') : G(g, LBN[d.lbl], { akshan: 'terca', atzlan: 'floja', chutzpan: 'insolente', ragish: 'demasiado sensible', mafria: 'inquieta / revoltosa', shtaltan: 'mandona', iti: 'lenta y soñadora', mefuzar: 'distraída y olvidadiza', dabran: 'habladora', bayshan: 'tímida y miedosa' }[d.lbl]);
    var R = {
      akshan: ['se mantiene firme en su postura', 'determinación y capacidad de resistir la presión', 'Veo que cuando usted cree en algo, no lo suelta. Esa es una verdadera fortaleza.', 'Dejar que decida en un área que le pertenece, y guardar las discusiones para lo que de verdad importa.'],
      atzlan: ['ahorra energía, y quizá no ve para qué sirve', 'capacidad de descansar sin estrés y, a veces, falta de sentido o una dificultad escondida', 'Me parece que le cuesta arrancar. ¿Qué le daría ganas de ir?', 'Buscar qué ' + G(g, 'lo', 'la') + ' motiva, y dividir las tareas en pasos muy pequeños.'],
      chutzpan: ['dice lo que piensa sin miedo', 'valentía y franqueza', 'Para mí es importante escuchar lo que usted piensa, aunque sea una crítica. Busquemos juntos una forma de decirlo con respeto.', 'Enseñarle a decir «no estoy de acuerdo» de manera respetuosa: es una herramienta para toda la vida.'],
      ragish: ['siente todo con mucha intensidad', 'sensibilidad hacia los demás, empatía y profundidad', 'Veo que a usted de verdad le importan mucho los demás. Ese corazón es un regalo, y juntos aprenderemos qué hacer cuando duele.', 'Ponerles nombre a las emociones y buscar un papel en el que la sensibilidad sea una ventaja: ayudar a un amigo, cuidar un animal, escribir.'],
      mafria: ['está ' + G(g, 'lleno', 'llena') + ' de energía y movimiento', 'vitalidad, curiosidad e iniciativa', 'Usted tiene muchísima energía. Busquemos un buen lugar para ella.', 'Darle una tarea que pida movimiento (repartir hojas, traer algo) y prever pausas cortas para moverse. Si afecta su desempeño, consultar.'],
      shtaltan: ['disfruta dirigir', 'liderazgo y sentido de organización', 'Usted tiene un verdadero talento para dirigir. Un buen líder también pregunta qué quieren los demás.', 'Darle una responsabilidad real (organizar un juego o una comida) y enseñarle a escuchar al grupo.'],
      iti: ['hace las cosas a su ritmo, con mucha imaginación', 'minuciosidad, creatividad y un rico mundo interior', 'Me encanta su imaginación. Busquemos juntos una forma de que también lleguemos a tiempo.', 'Empezar más temprano, usar un temporizador o una canción, y dejar un tiempo para crear sin presión.'],
      mefuzar: ['piensa en muchas cosas a la vez', 'una cabeza llena de ideas', 'Su cabeza está llena de ideas, y eso es maravilloso. Construyamos juntos unos pequeños recordatorios.', 'Una lista en la puerta, un lugar fijo para cada cosa, un solo recordatorio a la vez. No humillar por un olvido.'],
      dabran: ['disfruta compartir y contar', 'facilidad de palabra, sociabilidad y conexión', 'Me gusta escucharle. Ahora estoy en medio de algo; cuéntemelo en diez minutos y entonces tendrá toda mi atención.', 'Fijar un momento para las historias (camino al kínder, antes de dormir) y practicar el «turno para hablar» en la conversación.'],
      bayshan: ['es prudente y piensa antes de lanzarse', 'prudencia, escucha y buen juicio', 'Veo que a usted le gusta observar primero y unirse a los demás después. Eso es inteligente.', 'No presionar y no decir «es ' + G(g, 'tímido', 'tímida') + '» delante de otros. Prepararle con anticipación y dejar que se una al grupo a su ritmo.']
    };
    var r = d.lbl === 'other' ? ['hace algo que me causa un problema', 'una fortaleza que todavía no ha encontrado su lugar', 'Quiero entenderle mejor. ¿Qué hay detrás de esto?', 'Preguntar «¿en qué situación esto es justamente una ventaja?» y buscarle ese lugar.'] : R[d.lbl];
    if (!kid) r[3] = 'Buscar juntos dónde este rasgo ayuda al hogar y a la pareja, y decirlo en voz alta.';
    var S = [
      { t: 'Quitamos la etiqueta', q: 'En lugar de "' + he + ' es ' + label + '" – "' + he + ' ' + r[0] + '".', w: 'Una etiqueta es un veredicto. Describir lo que pasa es un punto de partida. Los niños tienden a convertirse en lo que se dice de ellos.' },
      { t: 'Encontramos la fuerza que hay detrás', q: 'La fortaleza escondida aquí: ' + r[1] + '.', w: 'Casi todo rasgo «difícil» es una fortaleza que todavía no ha encontrado su lugar. El mismo rasgo que hoy cansa le ayudará mañana.' },
      { t: 'Se lo decimos', q: r[2], w: 'Cuando uno escucha su propia fortaleza puesta en palabras, empieza a creer en ella. Así se construye confianza, y no vergüenza.' },
      { t: 'Le damos un lugar a la fortaleza', q: r[3], w: 'Reencuadrar no son solo palabras. Buscamos una situación donde ese rasgo sea justo lo que se necesita.' }
    ];
    var no = ['¡Usted siempre es ' + label + '!', '¿Por qué no es como ' + (kid ? 'su hermano o su hermana' : 'los demás') + '?', 'Así es ' + he + ', no hay nada que hacer.', 'Decir la etiqueta delante de ' + (kid ? 'la abuela, la maestra o los amigos' : 'otras personas')];
    return { title: 'Reencuadre: en lugar de "' + label + '"', steps: S, no: no };
  }

  /* ---------- 8. המתלבט – משא ומתן באהבה ---------- */
  var WHO_M = [['yeled', 'El niño o la niña'], ['naar', 'El o la adolescente'], ['zug', 'La pareja'], ['boss', 'El jefe o la jefa'], ['oved', 'Mi empleado o empleada'], ['more', 'El maestro o la maestra de mi hijo']];
  var GVUL = [['no', 'Abierto: se puede ajustar'], ['part', 'Lo esencial es fijo, los detalles están abiertos'], ['yes', 'Límite: no se cede (seguridad, un valor)']];
  var INT = [['shlita', 'Elegir y decidir por sí mismo'], ['zman', 'Tiempo, descanso y comodidad'], ['kavod', 'Respeto y reconocimiento'], ['shayachut', 'Pertenecer, no ser «diferente»'], ['hatzlacha', 'Tener éxito y no fracasar'], ['tmura', 'Una retribución justa (sueldo, recompensa)']];
  var INN = {}; INT.forEach(function (x) { INN[x[0]] = x[1]; });
  function mitlabet(d) {
    var g = d.g, me = d.me, w = d.want || 'que nos pongamos de acuerdo en esto';
    var formal = d.who === 'boss' || d.who === 'oved' || d.who === 'more';
    var open = { yeled: 'Venga, sentémonos un momento; quisiera que decidamos algo juntos.', naar: '¿Tiene diez minutos? Hay algo que quisiera resolver con usted, de una manera que nos sirva a los dos.', zug: 'Quisiera que habláramos de algo y encontráramos una solución con la que los dos nos sintamos bien.', boss: 'Me gustaría que me diera unos minutos de su tiempo. Hay algo importante para mí, y creo que podemos encontrar una buena solución también para usted.', oved: 'Me gustaría hablar con usted de algo. Me importa escuchar su punto de vista antes de que decidamos.', more: 'Gracias por darme este tiempo. Quisiera que trabajemos juntos, porque a los dos nos importa que al niño le vaya bien.' }[d.who];
    var guess = { shlita: 'que para usted es importante decidir por sí mismo, en vez de que otros decidan por usted', zman: 'que para usted es importante su tiempo y su descanso', kavod: 'que para usted es importante que se reconozca lo que hace', shayachut: 'que para usted es importante no sentirse aparte', hatzlacha: 'que para usted es importante tener éxito, y que le cuesta cuando no funciona', tmura: 'que para usted es importante que esto sea justo también para usted' }[d.int];
    var step4 = {
      no: { t: 'Buscamos una solución juntos', q: '¿Qué propone usted? Estoy ' + G(me, 'abierto', 'abierta') + ' a ideas. Escribamos tres opciones y elijamos una con la que los dos podamos vivir.', w: 'Cuando el tema está de verdad abierto, no se llega con una solución hecha. Quien participó en la elección respeta el acuerdo.' },
      part: { t: 'Fijamos lo esencial y abrimos los detalles', q: 'Lo esencial no cambia: ' + w + '. Pero el cómo y el cuándo están abiertos. ¿Qué le convendría más?', w: 'Separamos el «qué» (fijo) del «cómo» (abierto). La mayoría de las peleas en realidad son por el «cómo».' },
      yes: { t: 'Un límite claro, con amor', q: 'En este punto no puedo ceder, porque es demasiado importante: ' + w + '. Entiendo que no es agradable para usted. ¿Qué le ayudaría a sobrellevarlo?', w: 'No todo es negociable. Un límite verdadero se dice una sola vez, con calma y sin disculparse, mientras se sigue escuchando la dificultad.' }
    }[d.gvul];
    var S = [
      { t: 'Abrimos desde un terreno común', q: open, w: 'Una negociación comienza cuando es «nosotros» frente al problema, y no «yo» contra usted.' },
      { t: 'Decimos lo que quiero y por qué', q: 'Lo importante para mí es ' + w + ', porque ' + (d.why || 'de verdad me importa') + '.', w: 'En primera persona, una sola frase, con la razón verdadera. Una razón verdadera convence más que la autoridad.' },
      { t: 'Preguntamos qué le importa a la otra persona', q: '¿Y para usted, qué es lo que importa en esto? Me parece ' + guess + '. ¿Es así?', w: 'Adivinamos en voz alta y verificamos. Cuando se entiende lo que el otro realmente necesita, aparecen soluciones en las que no se había pensado.' },
      step4,
      { t: 'Cerramos un acuerdo claro', q: 'Entonces acordamos: … ' + (d.gvul === 'yes' ? 'Y si resulta difícil, buscaremos juntos qué puede ayudar, pero este límite se mantiene.' : formal ? 'Enviaré un breve resumen por escrito, y en dos semanas revisamos juntos cómo está funcionando.' : 'En una semana revisamos juntos si funciona y, si no, lo cambiamos.'), w: 'Un acuerdo sin fecha de revisión se olvida. Una fecha de revisión convierte el acuerdo en una experiencia compartida, y no en la victoria de alguien.' }
    ];
    var no = formal ? ['Si no… entonces yo…', 'Todo el mundo sabe que…', '¡No es justo! (sin decir qué sería lo justo)', 'Sacar de golpe todas las quejas del último año'] : ['¡Porque lo digo yo!', 'Está bien, haga lo que quiera. (ceder con enojo)', 'Si no… no va a tener…', 'Seguir discutiendo cuando ya se llegó a un acuerdo'];
    return { title: 'El que duda: cómo hablar de "' + w + '"', steps: S, no: no };
  }

  /* ---------- ממשק ---------- */
  var DEF = {
    sheela: { who: 'kid', g: 'm', me: 'm', goal: 'motivate', topic: 'la tarea' },
    'lo-rotze': { sit: 'shiurim', age: 'yeled', g: 'm', me: 'f', act: '' },
    tikun: { who: 'kid', g: 'f', me: 'm', what: 'tzaak', other: '' },
    regesh: { trig: 'boker', sign: 'kol', pause: 'nshima', g: 'm', me: 'f' },
    guf: { sit: 'kaas', who: 'yeled', g: 'm', me: 'm' },
    naar: { topic: 'masach', g: 'm', me: 'f' },
    misgur: { lbl: 'akshan', who: 'yeled', g: 'm', me: 'm', own: '' },
    mitlabet: { who: 'naar', gvul: 'part', int: 'shlita', g: 'f', me: 'm', want: 'que el celular salga del cuarto en la noche', why: 'su sueño es importante para mí' }
  }[KLI];
  if (!DEF) return;
  var st = load(), cur = {};
  Object.keys(DEF).forEach(function (k) { cur[k] = st[k] != null ? st[k] : DEF[k]; });

  function form() {
    if (KLI === 'sheela') return '<div class="hr-grid two">' + sel('who', '¿Con quién es la conversación?', WHO_Q, cur.who) + sel('goal', '¿Cuál es el objetivo de las preguntas?', GOAL, cur.goal) +
      sel('g', 'La otra persona', GEN, cur.g) + sel('me', 'Yo', GEN, cur.me) + '</div>' + field('topic', '¿De qué se habla?', 'Una o dos palabras: «la tarea», «la pelea con su hermano», «el proyecto»', cur.topic);
    if (KLI === 'lo-rotze') return '<div class="hr-grid two">' + sel('sit', '¿Ante qué dice el niño «no quiero»?', SIT, cur.sit) + sel('age', 'Edad', AGE, cur.age) +
      sel('g', 'El niño', [['m', 'Niño'], ['f', 'Niña']], cur.g) + sel('me', 'Yo', [['m', 'Papá / maestro'], ['f', 'Mamá / maestra']], cur.me) + '</div>' +
      '<div id="hs-actw"' + (cur.sit === 'other' ? '' : ' hidden') + '>' + field('act', '¿Qué es lo que no quiere hacer?', 'En infinitivo: «comer verduras», «visitar a la abuela»', cur.act) + '</div>';
    if (KLI === 'regesh') return '<div class="hr-grid two">' + sel('trig', '¿Qué es lo que más me detona?', TRIG, cur.trig) + sel('sign', '¿Cómo me avisa el cuerpo que está empezando?', SIGN, cur.sign) +
      sel('pause', '¿Qué hacemos en el minuto de pausa?', PAUSE, cur.pause) + sel('me', 'Yo', GEN, cur.me) + sel('g', 'Mi hijo, mi hija o mi pareja', GEN, cur.g) + '</div>';
    if (KLI === 'guf') return '<div class="hr-grid two">' + sel('sit', '¿Qué está pasando ahora?', SITG, cur.sit) + sel('who', '¿Con quién?', WHO_G, cur.who) +
      sel('g', 'La otra persona', GEN, cur.g) + sel('me', 'Yo', GEN, cur.me) + '</div>';
    if (KLI === 'naar') return '<div class="hr-grid two">' + sel('topic', '¿De qué queremos hablar?', TOPN, cur.topic) + sel('g', 'El adolescente', [['m', 'Varón'], ['f', 'Mujer']], cur.g) + sel('me', 'Yo', [['m', 'Papá'], ['f', 'Mamá']], cur.me) + '</div>';
    if (KLI === 'misgur') return '<div class="hr-grid two">' + sel('lbl', '¿Qué etiqueta me viene a la mente?', LBL.concat([['other', 'Otra (escríbala abajo)']]), cur.lbl) + sel('who', '¿Sobre quién?', [['yeled', 'El niño o el alumno'], ['zug', 'La pareja']], cur.who) +
      sel('g', 'La otra persona', GEN, cur.g) + sel('me', 'Yo', GEN, cur.me) + '</div>' + '<div id="hs-ownw"' + (cur.lbl === 'other' ? '' : ' hidden') + '>' + field('own', '¿Cuál es la etiqueta?', 'Una o dos palabras: «celoso», «quejón»', cur.own) + '</div>';
    if (KLI === 'mitlabet') return '<div class="hr-grid two">' + sel('who', '¿Con quién es la negociación?', WHO_M, cur.who) + sel('gvul', '¿Qué tan abierto está?', GVUL, cur.gvul) +
      sel('int', '¿Qué creo que es lo que más le importa a la otra persona?', INT, cur.int) + sel('g', 'La otra persona', GEN, cur.g) + sel('me', 'Yo', GEN, cur.me) + '</div>' +
      field('want', '¿Qué quiero yo?', 'En la forma «que…»: «que el celular salga del cuarto en la noche», «que yo trabaje un día desde casa»', cur.want) + field('why', '¿Por qué es importante para mí?', 'La razón verdadera, en una frase', cur.why);
    return '<div class="hr-grid two">' + sel('who', '¿A quién va dirigida la disculpa?', WHO_T, cur.who) + sel('what', '¿Qué pasó?', WHAT, cur.what) +
      sel('g', 'La otra persona', GEN, cur.g) + sel('me', 'Yo', GEN, cur.me) + '</div>' +
      '<div id="hs-otherw"' + (cur.what === 'other' ? '' : ' hidden') + '>' + field('other', '¿Qué hice? (en primera persona)', 'Por ejemplo: «Olvidé su presentación», «Me reí de usted delante de sus amigos»', cur.other) + '</div>';
  }
  root.innerHTML = '<div class="hs-yesod"><span lang="he" dir="rtl">"כשם שמצוה על אדם לומר דבר הנשמע, כך מצוה על אדם שלא לומר דבר שאינו נשמע"</span> «Así como es un deber decir lo que será escuchado, es un deber no decir lo que no será escuchado.» <cite>Yevamot 65b</cite></div>' +
    form() + '<div class="hr-out" id="hs-out" aria-live="polite"></div>' +
    '<div class="hr-btns no-print"><button type="button" class="btn" data-act="copy">Copiar</button><a class="btn btn-line" id="hs-wa" href="#" target="_blank" rel="noopener">Enviármelo por WhatsApp</a><button type="button" class="btn btn-line" data-act="print">Imprimir</button><button type="button" class="btn btn-line" data-act="reset">Empezar de nuevo</button></div><p class="hr-msg" id="hs-msg" role="status"></p>';
  var out = document.getElementById('hs-out'), msg = document.getElementById('hs-msg'), text = '';

  function render() {
    var h = '', t = '';
    if (KLI === 'lo-rotze') {
      var r = loRotze(cur);
      h = '<h3>' + esc(r.title) + '</h3><p class="hs-lead">Revisamos una necesidad a la vez. La pregunta pequeña ayuda a descubrir cuál es la correcta en este momento.</p>' + r.needs.map(function (x, i) {
        return '<details class="hs-need"' + (i === 0 ? ' open' : '') + '><summary>' + esc(x.n) + '</summary><p class="sg"><b>Cómo reconocerlo:</b> ' + esc(x.sign) + '</p><p><b>Se pregunta:</b></p><q>' + esc(x.ask) + '</q><p><b>Se dice:</b></p><q>' + esc(x.say) + '</q></details>';
      }).join('');
      t = r.title + '\n\n' + r.needs.map(function (x) { return '• ' + x.n + '\nSe pregunta: "' + x.ask + '"\nSe dice: "' + x.say + '"'; }).join('\n\n');
    } else {
      var b = ({ sheela: sheela, tikun: tikun, regesh: regesh, guf: guf, naar: naar, misgur: misgur, mitlabet: mitlabet })[KLI](cur);
      h = '<h3>' + esc(b.title) + '</h3>' + b.steps.map(function (x, i) {
        return '<div class="hr-step"><span class="n">' + (i + 1) + '</span>' + (x.t ? '<b>' + esc(x.t) + '</b>' : '') + '<q>' + esc(x.q) + '</q><span class="why">' + esc(x.w) + '</span></div>';
      }).join('') + '<div class="hs-no"><b>Lo que no hay que decir:</b><ul>' + b.no.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
      t = b.title + '\n\n' + b.steps.map(function (x, i) { return (i + 1) + '. ' + (x.t ? x.t + '\n' : '') + '"' + x.q + '"'; }).join('\n\n') + '\n\nLo que no hay que decir: ' + b.no.join(' / ');
    }
    text = t + '\n\nCreado gratis en hakelim.com/kelim/horut/es/';
    out.innerHTML = h;
    document.getElementById('hs-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
  }
  function persist() { save(cur); }
  function flash(t) { msg.textContent = t; setTimeout(function () { msg.textContent = ''; }, 2500); }
  var touched = false;
  function onEdit(e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return;
    cur[k] = e.target.value; persist();
    var aw = document.getElementById('hs-actw'); if (aw) aw.hidden = cur.sit !== 'other';
    var ow = document.getElementById('hs-otherw'); if (ow) ow.hidden = cur.what !== 'other';
    var nw = document.getElementById('hs-ownw'); if (nw) nw.hidden = cur.lbl !== 'other';
    render(); if (!touched) { touched = true; used('edit'); }
  }
  root.addEventListener('input', onEdit);
  root.addEventListener('change', onEdit);
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]'); if (!a) { if (e.target.id === 'hs-wa') used('wa'); return; }
    var act = a.getAttribute('data-act');
    if (act === 'copy') {
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { flash('Copiado ✓'); }, function () { flash('No se pudo copiar'); });
      else flash('Puede seleccionar el texto y copiarlo');
      used('copy');
    } else if (act === 'print') { used('print'); window.print(); }
    else if (act === 'reset') {
      cur = JSON.parse(JSON.stringify(DEF)); persist();
      Object.keys(cur).forEach(function (k) { var el = document.getElementById('hs-' + k); if (el) el.value = cur[k]; });
      var aw = document.getElementById('hs-actw'); if (aw) aw.hidden = true;
      var ow = document.getElementById('hs-otherw'); if (ow) ow.hidden = true;
      var nw = document.getElementById('hs-ownw'); if (nw) nw.hidden = true;
      render(); flash('Se restableció el ejemplo');
    }
  });
  render();
})();
