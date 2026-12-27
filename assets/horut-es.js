/* horut.js – מחולל שיחה ב-5 שלבים + מאגר משפטים "במקום / אומרים"
   מיזם הכלים של גילעד רחמים. הכול נשאר בטלפון (localStorage), בלי שרת. */
(function () {
  'use strict';
  var root = document.getElementById('hr-tool');
  if (!root) return;
  var PRESET = root.getAttribute('data-preset') || 'home';
  var LS = 'horut_v1';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('horut_' + PRESET, { how: how }); } catch (e) {} }

  /* ---------- דוגמאות מוכנות לכל דף ---------- */
  var EX = {
    home:   { me: 'm', rel: 'kid', g: 'm', topic: 'la pantalla en la noche', their: 'terminar la partida con tus amigos', worry: 'que te acuestes tarde y amanezcas cansado', want: 'que la pantalla se apague a las nueve', a: 'pantalla hasta las nueve y después un cuento juntos', b: 'pantalla hasta las nueve y cuarto, pero solo el fin de semana' },
    hadracha: { me: 'f', rel: 'small', g: 'm', topic: 'las tareas de la escuela', their: 'jugar un poco después de un largo día de escuela', worry: 'que las tareas se dejen para la noche y todos terminemos molestos', want: 'que terminemos las tareas antes de la cena', a: 'media hora de juego y después las tareas', b: 'las tareas de una vez y después juego libre hasta la cena' },
    chanoch: { me: 'm', rel: 'teen', g: 'm', topic: 'la elección del colegio para el año que viene', their: 'estar con tus buenos amigos', worry: 'que termines en un lugar que no sea para ti y te desilusiones', want: 'que elijamos juntos un lugar que de verdad sea para ti', a: 'visitar juntos los dos lugares antes de decidir', b: 'inscribirte en los dos y decidir después de la jornada de puertas abiertas' },
    sinun:  { me: 'm', rel: 'kid', g: 'm', topic: 'el celular nuevo', their: 'ser como tus amigos y no sentirte menos', worry: 'que te encuentres con contenidos fuertes o con desconocidos en internet', want: 'que el celular tenga un filtro', a: 'un filtro que elijamos juntos, con una lista de aplicaciones que tú propongas', b: 'un filtro ahora y una nueva revisión juntos dentro de seis meses' },
    chug:   { me: 'f', rel: 'kid', g: 'f', topic: 'la actividad extracurricular del año que viene', their: 'ir a las clases de baile con tus amigas', worry: 'que dejes la música, cuando te ha ido tan bien', want: 'que la música siga siendo parte de tu semana', a: 'baile y música, una vez por semana cada una', b: 'baile ahora y después un mes de prueba para volver a la música luego de Janucá' },
    zugiut: { me: 'm', rel: 'spouse', g: 'f', topic: 'nuestras noches en casa', their: 'descansar en calma después de un día largo', worry: 'que casi ya no conversemos de verdad', want: 'que haya una noche a la semana solo para nosotros dos', a: 'el martes en la noche en casa, sin celulares', b: 'un paseo juntos a la salida de Shabat' },
    haalaa: { me: 'f', rel: 'boss', g: 'm', topic: 'mi sueldo', their: 'cuidar el presupuesto y al equipo', worry: 'que mi puesto creció este último año y mi sueldo siguió igual', want: 'que mi sueldo corresponda a mi puesto', a: 'una actualización del sueldo desde el próximo mes', b: 'una actualización en tres meses, con metas claras fijadas desde ahora' }
  };

  var REL = [
    ['small', 'Niño o niña pequeños (3–8 años)'], ['kid', 'Niño o niña (9–12 años)'], ['teen', 'Adolescente'],
    ['spouse', 'Mi pareja'], ['boss', 'Jefe o jefa en el trabajo'], ['friend', 'Amigo, amiga o familiar']
  ];

  /* ---------- בניית השיחה ---------- */
  function G(g, m, f) { return g === 'f' ? f : m; }
  function build(d) {
    var g = d.g, me = d.me, r = d.rel;
    // מול מנהל/ת פונים ב-usted; מול כל השאר ב-tú
    function T(tu, ud) { return r === 'boss' ? ud : tu; }
    var kids = (r === 'small' || r === 'kid' || r === 'teen');
    var s = [];
    // 1. חיבור
    var open;
    if (r === 'small') open = 'Ven, sentémonos un momento juntos, solo tú y yo. Quiero hablarte de un tema: ' + d.topic + '. Y de verdad quiero saber qué piensas.';
    else if (kids) open = '¿Tienes unos minutos? Quería hablar contigo de un tema: ' + d.topic + '. No para discutir ni para decidir por ti, sino porque me importa escucharte.';
    else if (r === 'spouse') open = '¿Tienes un momento para mí? Quería hablar contigo de un tema: ' + d.topic + '. Es importante para mí y quisiera que encontremos algo bueno para los dos.';
    else if (r === 'boss') open = '¿Tiene un cuarto de hora esta semana? Quería hablar con usted de un tema: ' + d.topic + '. Me gusta mi trabajo aquí y por eso me importa hablarlo con franqueza.';
    else open = '¿Tienes un momento? Quería hablar contigo de un tema: ' + d.topic + ', porque nuestra relación me importa.';
    s.push({ t: 'Conectar antes de pedir', q: open, w: 'Se empieza en un momento tranquilo, no en medio de una pelea ni en la puerta. ' + (kids ? 'Siéntese a la altura de sus ojos.' : 'Pregunte si es un buen momento.'), no: kids ? 'Tenemos que hablar. Escucha bien lo que te digo.' : 'Hay que hablar. Hay un problema.' });
    // 2. הקשבה
    var listen = T('Antes de decirte nada, quiero entenderte. ¿Qué es lo que más te importa en todo esto? … Si entendí bien, para ti es muy importante ', 'Antes de decirle nada, quiero entenderle. ¿Qué es lo que más le importa en todo esto? … Si entendí bien, para usted es muy importante ') + d.their + '. Es totalmente comprensible. ¿Hay algo más?';
    s.push({ t: 'Escuchar hasta el final', q: listen, w: 'Repita con sus propias palabras lo que escuchó, sin «pero» y sin tratar de corregir. Quien se siente comprendido está dispuesto a escuchar a su vez.', no: 'Sí, sí, ya entendí. Pero…' });
    // 3. לשתף מה מדאיג
    var care = r === 'boss' ? 'porque quiero seguir dando aquí lo mejor de mí a largo plazo' : (r === 'spouse' ? 'porque te amo y extraño lo de nosotros dos' : (r === 'friend' ? 'porque me importas' : 'porque te quiero, y no porque no confíe en ti'));
    s.push({ t: 'Compartir lo que me preocupa', q: 'Y lo que me preocupa es ' + d.worry + T('. Te lo digo ', '. Se lo digo ') + care + '. Lo que quiero lograr es ' + d.want + '.', w: 'Hable de usted («me preocupa…», «es importante para mí…»), no de lo que el otro hace mal. Una preocupación se escucha; una acusación provoca una defensa.', no: kids ? 'Tú siempre haces… Tú nunca haces…' : 'Nunca piensas en mí.' });
    // 4. שאלה פתוחה
    s.push({ t: G(g, 'Dejar que él proponga', 'Dejar que ella proponga'), q: T('Y a ti, ¿se te ocurre cómo lograr dos cosas: ', 'Y a usted, ¿se le ocurre cómo lograr dos cosas: ') + d.their + ', y ' + d.want + '? De verdad tengo la mente ' + T('abierta para escucharte.', 'abierta para escucharle.'), w: 'Espere en silencio, aunque tome tiempo. Una idea que ' + G(g, 'él mismo', 'ella misma') + ' propone la cumple mucho mejor que una orden.', no: 'Para hacerte la vida fácil: de ahora en adelante es así.' });
    // 5. בחירה בתוך גבולות
    s.push({ t: 'Elegir entre dos buenas opciones', q: 'Pensé en dos opciones: ' + d.a + ', o ' + d.b + T('. ¿Cuál es mejor para ti? Y si ves un tercer camino que responda a las dos necesidades, me gustaría escucharlo.', '. ¿Cuál es mejor para usted? Y si ve un tercer camino que responda a las dos necesidades, me gustaría escucharlo.'), w: 'Las dos opciones le sirven a usted, así que cualquiera que elija es un éxito. ' + G(g, 'Él', 'Ella') + ' elige de verdad, y eso es lo que le da ganas de comprometerse.', no: 'Es esto o nada.' });
    var close = kids ? 'Gracias por hablar así conmigo, de verdad siento mucho orgullo por ti. Probemos durante dos semanas y vemos juntos cómo va.' : T('Gracias por escucharme. Probemos así y volvemos a hablarlo en dos semanas.', 'Gracias por escucharme. Probemos así y volvamos a hablarlo en dos semanas.');
    return { steps: s, close: close };
  }

  function scriptText(d, b) {
    var out = 'Mi conversación sobre ' + d.topic + ' (comunicación que acerca en 5 pasos)\n\n';
    b.steps.forEach(function (x, i) { out += (i + 1) + '. ' + x.t + '\n"' + x.q.replace(/ … /g, ' ... ') + '"\n\n'; });
    out += 'Para cerrar: "' + b.close + '"\n\n';
    return out;
  }

  /* ---------- מאגר המשפטים ---------- */
  var GR = [['kids', 'Niños'], ['teen', 'Adolescentes'], ['zug', 'Pareja'], ['work', 'Trabajo'], ['friends', 'Amigos y familia']];
  var SIT = [['', 'Todas las situaciones'], ['masach', 'Pantallas y celular'], ['sinun', 'Filtro del celular'], ['chug', 'Actividades y elecciones'], ['school', 'Escuela y tareas'], ['sheina', 'Sueño y mañanas'], ['seder', 'Orden y ayuda en casa'], ['riv', 'Peleas y enojo'], ['torah', 'Rezo, estudio y tradición'], ['ochel', 'Comidas'], ['bakasha', 'Pedir sin criticar'], ['lo', 'Decir que no'], ['kesef', 'Dinero y sueldo']];
  var SITN = {}; SIT.forEach(function (x) { SITN[x[0]] = x[1]; });
  var SYN = { masach: 'pantalla tableta juegos computadora juego', sinun: 'internet filtro control parental', chug: 'elección', school: 'tareas maestro notas estudios escuela', sheina: 'dormir cama noche mañana despertar acostarse', seder: 'ordenar cuarto ayuda quehaceres', riv: 'pelea pelear enojo gritos gritar', torah: 'rezo sinagoga shabat Shabat', ochel: 'comer comida alimentos', bakasha: 'pedir pedido', lo: 'negativa rechazar', kesef: 'sueldo aumento pago salario' };
  var B = [
    { g: 'kids', s: 'masach', no: '¡Apaga eso ya mismo!', yes: 'En cinco minutos termina el tiempo de pantalla. ¿Quieres terminar el nivel o guardar y seguir mañana?', w: 'Un aviso con anticipación y una pequeña elección reducen el forcejeo. El niño apaga por sí mismo.' },
    { g: 'kids', s: 'masach', no: 'Eres adicto a ese celular.', yes: 'Noté que cuesta parar cuando se está jugando. A mí también me pasa. Pensemos juntos qué te ayudaría a parar a tiempo.', w: 'No es un «adicto»: es un niño frente a una pantalla diseñada para retenerlo. Cuando usted está de su lado, él coopera.' },
    { g: 'teen', s: 'masach', no: 'Desde ahora, nada de celular en el cuarto de noche y punto.', yes: 'Me importa que duermas bien, y a mí también me cuesta soltar el celular. ¿Y si cargamos todos los celulares, incluido el mío, en la sala a partir de las once?', w: 'Una regla que también vale para los padres parece justa. Un adolescente lucha contra las reglas que parecen control, no contra las reglas compartidas.' },
    { g: 'kids', s: 'sinun', no: 'Tendrás celular solo con filtro, y no hay nada que discutir.', yes: 'Me alegra darte un celular. En internet hay cosas que hacen daño a niños y adultos, y mi tarea es cuidarte. Elijamos juntos un filtro que no te estorbe en lo que necesitas.', w: 'Se parte de la alegría y la confianza, y el filtro se presenta como una protección compartida, no como un castigo. Elegir juntos = cooperar.' },
    { g: 'teen', s: 'sinun', no: 'No confío en ti en internet.', yes: 'Confío en ti. Confío menos en los sitios y las aplicaciones, que hacen de todo para retenernos. ¿Qué filtro te parecería justo?', w: 'Se separa al adolescente del peligro. No es el sospechoso, es el socio.' },
    { g: 'teen', s: 'sinun', no: 'Todos tus amigos son un mal ejemplo.', yes: 'Entiendo que es difícil ser el único con filtro. ¿Qué es lo que más te molesta de eso? Quizás encontremos una solución justo para eso.', w: 'Se reconoce la dificultad social en lugar de minimizarla. Casi siempre hay una o dos aplicaciones que se pueden habilitar, y la pelea termina.' },
    { g: 'kids', s: 'chug', no: 'Vas a la clase de música, es bueno para ti.', yes: 'Tengo un pequeño sueño: que toques un instrumento, y también quiero escuchar el tuyo. ¿Qué te gustaría hacer esta tarde?', w: 'Diga abiertamente lo que prefiere y deje que él exprese su preferencia. Ser transparente no es obligar.' },
    { g: 'kids', s: 'chug', no: 'Pagamos todo el año, así que no la dejas.', yes: 'Veo que la clase te está costando. Entendamos qué es exactamente lo difícil y probemos un mes más con un pequeño cambio. Si sigue sin funcionar, pensamos juntos qué hacer.', w: 'No se renuncia demasiado rápido ni se impone para ganar. Un mes de prueba con fecha de revisión le da la certeza de que lo escuchan.' },
    { g: 'teen', s: 'chug', no: 'Yo sé mejor que tú lo que te conviene.', yes: 'Yo tengo experiencia, y tú tienes lo que sientes. Los dos tenemos que estar en esta conversación. Escribamos juntos qué le importa a cada uno.', w: 'Cada uno escribe lo que le importa y después se busca dónde coinciden las listas.' },
    { g: 'kids', s: 'school', no: '¿Todavía no hiciste la tarea? Eres un flojo.', yes: 'Parece que hoy la tarea te pesa. ¿Qué es lo más difícil? Hagamos juntos la primera y tú intenta el resto por tu cuenta.', w: 'Se cambia una etiqueta («flojo») por una descripción («te pesa»). Una etiqueta se pega; una descripción se puede cambiar.' },
    { g: 'kids', s: 'school', no: '¡¿Por qué sacaste esa nota?!', yes: 'Veo que esta nota te desilusionó. ¿Cómo te sientes después del examen? ¿Qué te ayudaría la próxima vez?', w: 'Primero la emoción, después el aprendizaje. Un niño que teme su reacción deja de contarle cosas.' },
    { g: 'teen', s: 'school', no: 'Si no estudias, no vas a llegar a ningún lado.', yes: '¿Qué te gustaría tener dentro de unos años? Veamos juntos cómo lo que estudias hoy te acerca a eso.', w: 'Una meta propia motiva más que el miedo de usted. Se une la tarea con su sueño.' },
    { g: 'kids', s: 'school', no: 'Eso de «no quiero ir a la escuela» no existe.', yes: 'Algo te está pesando en la escuela. Cuéntame, aquí estoy. Después pensamos juntos cómo hacer más fácil la mañana.', w: 'Detrás de «no quiero» casi siempre hay una razón: un compañero, un maestro, un miedo. Quien escucha la descubre.' },
    { g: 'kids', s: 'seder', no: '(A un niño de dos años) ¿Cuántas veces te dije que no toques el interruptor? ¿No entiendes que es peligroso?', yes: 'Encendamos juntos la lamparita. Tú aprietas y yo cuento: ¡uno, dos, tres!', w: 'A los dos años la explicación no llega, y un segundo después vuelve a hacerlo. Se le distrae y se le ofrece otra cosa. A partir de los cuatro años, más o menos, se explica en una frase y entiende. «Según su camino» significa también según su comprensión de hoy.', src: 'Proverbios 22:6; Pirkei Avot 5:21' },
    { g: 'kids', s: 'torah', no: 'Si no dices la bendición, ¡no hay postre!', yes: 'Digamos la bendición juntos, y tú dices la última palabra en voz alta.', w: 'Una mitzvá atada a un castigo se vive como una lucha. Una mitzvá atada a la alegría y al vínculo se cumple por amor. La profundidad se enseña cuando el niño ya tiene edad para entenderla.', src: 'Sucá 42a; Pirkei Avot 5:21' },
    { g: 'kids', s: 'sheina', no: '¡A la cama! ¡Ya!', yes: 'En diez minutos, buenas noches. ¿Qué quieres primero: la pijama o lavarte los dientes?', w: 'Elegir entre dos cosas que de todos modos van a pasar da un pequeño control y evita la pelea.' },
    { g: 'kids', s: 'sheina', no: '¡Cada mañana la misma historia contigo!', yes: 'Las mañanas nos cuestan a todos. Preparemos juntos la ropa y la mochila en la noche, y en la mañana tendrás un minuto más de calma.', w: 'El problema se resuelve con anticipación y juntos, en lugar de enojarse cada mañana.' },
    { g: 'kids', s: 'seder', no: 'Tu cuarto es un verdadero chiquero.', yes: 'Necesito ayuda en el cuarto. ¿Qué prefieres ordenar: los libros o la ropa? Yo me encargo de lo otro.', w: 'Un trabajo compartido con elección. Las palabras hirientes no ordenan un cuarto, alejan.' },
    { g: 'kids', s: 'seder', no: '¡¿Cuántas veces tengo que decírtelo?!', yes: 'Los zapatos a la entrada, por favor.', w: 'Una o dos palabras, sin discurso. Una frase corta se escucha; un sermón se ignora.' },
    { g: 'teen', s: 'seder', no: 'No ayudas nada en la casa.', yes: 'De verdad necesito tu ayuda esta semana. ¿Qué tarea te acomoda más?', w: 'Un pedido hacia adelante en lugar de un reproche por el pasado. Un adolescente quiere sentirse importante, no culpable.' },
    { g: 'kids', s: 'riv', no: '¡Dejen de pelear! ¿Quién empezó?', yes: 'Veo a dos niños enojados y un solo juguete. ¿Qué solución les podría servir a los dos?', w: 'Se describe sin juzgar y se les devuelve la solución. Así aprenden a resolver solos.' },
    { g: 'kids', s: 'riv', no: 'No tienes ninguna razón para llorar.', yes: 'Estás muy enojado. Está permitido enojarse. No se pega. Busquemos la forma de decirlo con palabras.', w: 'La emoción está permitida, el acto tiene límite. Un niño que se siente comprendido se calma más rápido.' },
    { g: 'teen', s: 'riv', no: '¡No me hables así!', yes: 'Quiero escucharte, y es difícil cuando hay gritos. Tomemos diez minutos y volvamos a intentarlo.', w: 'Se hace una pausa sin buscar ganar y sin dejarse arrastrar. «Las palabras de los sabios dichas con calma son escuchadas».', src: 'Eclesiastés 9:17' },
    { g: 'kids', s: 'torah', no: 'Tienes que rezar, en esta casa es así.', yes: 'Me gusta rezar contigo. ¿Qué haría que el rezo sea más agradable para ti?', w: 'La tradición se une al vínculo y a una buena experiencia, no a la amenaza. «Solo se aprende donde el corazón desea».', src: 'Avodá Zará 19a' },
    { g: 'teen', s: 'torah', no: 'Si no vas a la clase de Torá, después no vengas a quejarte.', yes: 'Es importante para mí que tengas un vínculo con la tradición, y sé que cada uno lo encuentra a su manera. ¿Qué enseñanza o qué rabino te llega?', w: 'Se respeta su camino. «Educa al niño según su camino».', src: 'Proverbios 22:6' },
    { g: 'teen', s: 'torah', no: '¿Qué van a decir de nosotros en el barrio?', yes: 'Lo que me importa eres tú, no lo que digan. Cuéntame qué sientes sobre todo esto.', w: 'Cuando el hijo siente que importa más que la imagen, habla con franqueza.' },
    { g: 'kids', s: 'ochel', no: 'Nadie se levanta de la mesa hasta terminar el plato.', yes: 'Prueba dos bocados, y si no te gusta, está bien. ¿Qué quieres elegir para la comida de mañana?', w: 'Un límite pequeño y claro, y una elección real para mañana. La comida no es un campo de batalla.' },
    { g: 'zug', s: 'bakasha', no: 'Nunca me ayudas.', yes: 'Esta noche siento que no doy abasto. ¿Podrías encargarte de los platos mientras acuesto a los niños?', w: 'Se hace un pedido preciso e inmediato en lugar de una crítica general. «Nunca» cierra la conversación.' },
    { g: 'zug', s: 'bakasha', no: 'Otra vez sacaste el celular en plena conversación.', yes: 'Es importante para mí que estés conmigo ahora. ¿Podrías dejar el celular diez minutos?', w: 'Se dice lo que a uno le importa y lo que desea, no lo que el otro hace mal.' },
    { g: 'zug', s: 'bakasha', no: 'Siempre exageras.', yes: 'Veo que esto de verdad te preocupa. Cuéntame, quiero entender.', w: 'Primero entender, después hacerse entender. Discutir «quién tiene razón» no acerca.' },
    { g: 'zug', s: 'riv', no: 'Ya está, otra vez estás empezando.', yes: 'Quiero que lo hablemos, y ahora mismo no estoy en condiciones. ¿Lo retomamos en una hora, cuando los niños duerman?', w: 'Se pospone con respeto y con un momento concreto. No es huir, es prometer volver.' },
    { g: 'zug', s: 'kesef', no: 'Gastas todo nuestro dinero.', yes: 'Este mes me tiene con estrés la cuenta. ¿Y si el domingo nos sentamos a revisarla juntos y decidimos qué es importante para los dos?', w: 'Se habla de la preocupación y no de una culpa, y se invita a planificar juntos.' },
    { g: 'zug', s: 'lo', no: 'No tengo ganas de ir a la casa de tus padres.', yes: 'Tengo ganas de ir, y también me cuesta pasar todo un Shabat allá. ¿Qué te parece solo la cena del viernes?', w: 'Se respeta el deseo del otro y se ofrece un «sí» parcial en lugar de un «no» tajante.' },
    { g: 'work', s: 'kesef', no: 'Merezco un aumento, todos ganan más que yo.', yes: 'Este último año mi puesto creció: asumí la responsabilidad de los pedidos y nos hice ahorrar tiempo. Quisiera hablar de una actualización del sueldo que corresponda a eso.', w: 'Hable de su aporte, no de comparaciones. Un jefe paga por el valor, no por los reclamos.' },
    { g: 'work', s: 'kesef', no: 'Si no me sube el sueldo, me voy.', yes: 'Me siento bien aquí y quiero seguir creciendo aquí. ¿Qué tiene que pasar para que lleguemos a una actualización del sueldo, y cuándo podemos revisarlo?', w: 'Una amenaza cierra puertas. Una pregunta sobre el camino las abre y deja una meta y una fecha.' },
    { g: 'work', s: 'lo', no: 'No tengo tiempo para eso.', yes: 'Quiero hacerlo bien. Ahora estoy con el informe del jueves. ¿Cuál de los dos es más importante para usted?', w: 'No se niega: se le pide al jefe que fije prioridades. Él entiende la situación y usted sigue siendo confiable.' },
    { g: 'work', s: 'bakasha', no: 'Nunca me mantiene al tanto.', yes: 'Me ayudaría mucho recibir un aviso breve cuando cambie el plan. ¿Podemos acordar que me envíe un mensaje?', w: 'Un pedido práctico para el futuro en lugar de una queja sobre el pasado.' },
    { g: 'work', s: 'riv', no: 'No es mi culpa, es del otro equipo.', yes: 'Hubo un error y quiero que entendamos cómo ocurrió para que no se repita. Esto es lo que yo puedo mejorar de mi parte.', w: 'Asuma su parte de responsabilidad y mire hacia adelante. Quien no busca culpables se ve como un líder.' },
    { g: 'friends', s: 'lo', no: 'Perdón, de verdad no puedo, ando ocupadísimo, quizás…', yes: 'Gracias por pensar en mí. Esta vez no voy a poder. ¡Para la próxima!', w: 'Un «no» corto y cálido vale más que largas disculpas. Quien se disculpa demasiado invita a más presión.' },
    { g: 'friends', s: 'bakasha', no: 'Siempre llegas tarde.', yes: 'Cuando espero mucho rato, empiezo a preocuparme. ¿Podrías mandarme un mensaje cuando vayas a llegar tarde?', w: 'Se dice lo que uno siente y se pide una sola cosa pequeña.' },
    { g: 'friends', s: 'riv', no: 'No esperaba eso de ti.', yes: 'Me dolió lo que pasó, y es importante para mí que lo hablemos porque me importas.', w: 'Se dice la herida sin acusar y se recuerda por qué importa la relación.' },
    { g: 'friends', s: 'bakasha', no: 'Papá, no entiendes nada de los niños de hoy.', yes: 'Papá, sé que te preocupas por los nietos. Me ayudaría que confíes en mí en esta decisión, y con gusto te escucho.', w: 'Se respeta la preocupación de los padres y se pide confianza. «Respeto» y «autonomía» pueden ir juntos.' },
    { g: 'teen', s: 'bakasha', no: '¿A dónde vas? ¿Con quién? ¿Cuándo vuelves?', yes: '¡Que lo pases muy bien! Solo mándame un mensaje para decirme con quién estás y más o menos a qué hora vuelves, para quedarme en calma.', w: 'Primero se desea algo bueno y se pide en pocas palabras. Un interrogatorio parece sospecha; un pedido parece preocupación.' },
    { g: 'teen', s: 'lo', no: 'No, y no vuelvas a preguntar.', yes: 'En esto no puedo estar de acuerdo, porque no me deja en calma la seguridad. ¿Qué se podría hacer en su lugar para que te diviertas tanto como querías?', w: 'Un «no» con una razón y una alternativa es respetuoso. Un «no» sin nada es solo un forcejeo.' },
    { g: 'kids', s: 'lo', no: '¡Porque lo digo yo!', yes: 'Ahora no, porque ya vamos a comer. Después de la comida se puede.', w: 'Una explicación corta y el momento en que será posible. Un niño que sabe cuándo espera con más calma.' },
    { g: 'kids', s: 'bakasha', no: '¡Deja de interrumpirme!', yes: 'Quiero escucharte. Pon la mano en mi hombro, termino la frase y me volteo hacia ti.', w: 'Se le da una forma de pedir atención sin interrumpir. Aprende que tiene su lugar.' }
  ];

  /* ---------- ממשק ---------- */
  var st = load();
  var ex = EX[PRESET] || EX.home;
  var cur = st.form && st.form._p === PRESET ? st.form : JSON.parse(JSON.stringify(ex));
  var fav = st.fav || [];
  var defGroup = { home: 'kids', hadracha: 'kids', chanoch: 'teen', sinun: 'kids', chug: 'kids', zugiut: 'zug', haalaa: 'work' }[PRESET] || 'kids';
  var defSit = { sinun: 'sinun', chug: 'chug', hadracha: 'school', haalaa: 'kesef', zugiut: 'bakasha' }[PRESET] || '';
  var flt = { g: defGroup, s: defSit, q: '' };

  function field(id, lab, hint, val) {
    return '<div class="hr-f"><label for="hr-' + id + '">' + lab + '</label>' + (hint ? '<small id="hr-' + id + '-h">' + hint + '</small>' : '') + '<input id="hr-' + id + '" data-k="' + id + '" value="' + esc(val) + '"' + (hint ? ' aria-describedby="hr-' + id + '-h"' : '') + ' autocomplete="off"></div>';
  }
  function sel(id, lab, opts, val) {
    return '<div class="hr-f"><label for="hr-' + id + '">' + lab + '</label><select id="hr-' + id + '" data-k="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
  }

  root.innerHTML =
    '<div class="hr-tabs" role="tablist">' +
    '<button type="button" role="tab" id="hr-t1" aria-controls="hr-p1" aria-selected="true">🗣️ Generador de conversación en 5 pasos</button>' +
    '<button type="button" role="tab" id="hr-t2" aria-controls="hr-p2" aria-selected="false">📒 Banco de frases</button></div>' +
    '<div class="hr-pane" id="hr-p1" role="tabpanel" aria-labelledby="hr-t1">' +
    '<div class="hr-grid two">' +
    sel('rel', '¿Con quién voy a hablar?', REL, cur.rel) +
    sel('g', '¿Él o ella?', [['m', 'Él'], ['f', 'Ella']], cur.g) +
    sel('me', 'Y yo soy…', [['m', 'un hombre'], ['f', 'una mujer']], cur.me) +
    field('topic', '¿De qué quiere hablar?', 'Por ejemplo: el celular nuevo, la actividad, el sueldo', cur.topic) +
    '</div><div class="hr-grid">' +
    field('their', '¿Qué es probablemente importante para la otra persona?', 'Lo que quiere, lo que teme, lo que siente', cur.their) +
    field('worry', '¿Qué me preocupa de verdad?', 'La preocupación detrás del pedido', cur.worry) +
    field('want', '¿Qué me gustaría que pase?', '', cur.want) +
    '</div><div class="hr-grid two">' +
    field('a', 'Buena opción A', 'Dos opciones que de verdad puedo aceptar', cur.a) +
    field('b', 'Buena opción B', '', cur.b) +
    '</div>' +
    '<div class="hr-out" id="hr-out" aria-live="polite"></div>' +
    '<div class="hr-btns no-print">' +
    '<button type="button" class="btn btn-gold" data-a="copy">📋 Copiar la conversación</button>' +
    '<button type="button" class="btn btn-line" data-a="wa">Enviarme por WhatsApp</button>' +
    '<button type="button" class="btn btn-line" data-a="print">🖨️ Imprimir</button>' +
    '<button type="button" class="btn btn-line" data-a="reset">Otro ejemplo</button></div>' +
    '<p class="hr-msg" id="hr-msg" role="status"></p></div>' +
    '<div class="hr-pane" id="hr-p2" role="tabpanel" aria-labelledby="hr-t2" hidden>' +
    '<div class="hr-chips" id="hr-gr" role="group" aria-label="Para quién">' + GR.map(function (x) { return '<button type="button" data-g="' + x[0] + '" aria-pressed="' + (x[0] === flt.g) + '">' + x[1] + '</button>'; }).join('') + '<button type="button" data-g="fav" aria-pressed="false">⭐ Mis favoritos</button></div>' +
    '<div class="hr-grid two">' + sel('sit', 'Situation', SIT, flt.s) +
    '<div class="hr-f"><label for="hr-q">Buscar</label><input id="hr-q" type="search" placeholder="por ejemplo: celular, tareas, no" autocomplete="off"></div></div>' +
    '<p class="hr-count" id="hr-count" aria-live="polite"></p><div class="hr-cards" id="hr-cards"></div></div>';

  var out = document.getElementById('hr-out'), msg = document.getElementById('hr-msg');
  function render() {
    var b = build(cur);
    out.innerHTML = '<h3>Su conversación sobre ' + esc(cur.topic) + '</h3>' + b.steps.map(function (x, i) {
      return '<div class="hr-step"><span class="n" aria-hidden="true">' + (i + 1) + '</span><b>Paso ' + (i + 1) + ': ' + esc(x.t) + '</b><q>' + esc(x.q) + '</q><span class="why">' + esc(x.w) + ' <i>No decir:</i> "' + esc(x.no) + '"</span></div>';
    }).join('') + '<div class="hr-step"><b>Para cerrar</b><q>' + esc(b.close) + '</q><span class="why">Si la otra persona se resiste, no discuta: vuelva al paso 2 y escúchela un poco más.</span></div>';
  }
  function persist() { cur._p = PRESET; st.form = cur; save(st); }
  root.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k'); if (!k) return;
    cur[k] = e.target.value; render(); persist();
  });
  root.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-k'); if (k) { cur[k] = e.target.value; render(); persist(); used('add'); }
    if (e.target.id === 'hr-sit') { flt.s = e.target.value; cards(); }
  });
  function flash(t) { msg.textContent = t; setTimeout(function () { msg.textContent = ''; }, 2500); }
  function copy(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { flash('Copiado ✓'); }, function () { flash('No se pudo copiar'); });
  }
  var PAGE = location.origin.indexOf('hakelim') > -1 || location.origin.indexOf('github') > -1 ? location.href.split('#')[0].split('?')[0] : 'https://hakelim.com/kelim/horut/';
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var a = t.getAttribute('data-a');
    if (t.getAttribute('role') === 'tab') {
      var one = t.id === 'hr-t1';
      document.getElementById('hr-t1').setAttribute('aria-selected', one); document.getElementById('hr-t2').setAttribute('aria-selected', !one);
      document.getElementById('hr-p1').hidden = !one; document.getElementById('hr-p2').hidden = one;
      if (!one) cards(); return;
    }
    if (a === 'copy') { copy(scriptText(cur, build(cur)) + PAGE); used('copy'); }
    else if (a === 'wa') { used('wa'); window.open('https://wa.me/?text=' + encodeURIComponent(scriptText(cur, build(cur)) + 'Generador de conversación, gratis: ' + PAGE), '_blank', 'noopener'); }
    else if (a === 'print') { used('print'); window.print(); }
    else if (a === 'reset') {
      var keys = Object.keys(EX), i = (keys.indexOf(cur._ex || PRESET) + 1) % keys.length;
      cur = JSON.parse(JSON.stringify(EX[keys[i]])); cur._ex = keys[i];
      ['rel', 'g', 'me', 'topic', 'their', 'worry', 'want', 'a', 'b'].forEach(function (k) { var el = document.getElementById('hr-' + k); if (el) el.value = cur[k]; });
      render(); persist();
    }
    var g = t.getAttribute('data-g');
    if (g) { flt.g = g; [].forEach.call(document.querySelectorAll('#hr-gr button'), function (b) { b.setAttribute('aria-pressed', b === t); }); cards(); }
    var f = t.getAttribute('data-fav');
    if (f != null) { var n = +f, i2 = fav.indexOf(n); if (i2 > -1) fav.splice(i2, 1); else { fav.push(n); used('add'); } st.fav = fav; save(st); t.setAttribute('aria-pressed', fav.indexOf(n) > -1); }
    var c = t.getAttribute('data-copy-i');
    if (c != null) { copy(B[+c].yes); used('copy'); }
  });
  var qEl = document.getElementById('hr-q');
  qEl.addEventListener('input', function () { flt.q = qEl.value.trim(); cards(); });
  function cards() {
    var list = B.map(function (x, i) { x.i = i; return x; }).filter(function (x) {
      if (flt.g === 'fav') { if (fav.indexOf(x.i) < 0) return false; } else if (!flt.q && x.g !== flt.g) return false;
      if (flt.s && !flt.q && x.s !== flt.s) return false;
      if (flt.q && (x.no + x.yes + x.w + ' ' + (SITN[x.s] || '') + ' ' + (SYN[x.s] || '')).indexOf(flt.q) < 0) return false;
      return true;
    });
    document.getElementById('hr-count').textContent = list.length ? (list.length === 1 ? '1 frase' : list.length + ' frases') : (flt.g === 'fav' ? 'Todavía no ha guardado ninguna frase. Haga clic en ⭐ junto a una frase.' : 'No hay frases en esta situación. Pruebe «Todas las situaciones» u otro grupo.');
    document.getElementById('hr-cards').innerHTML = list.map(function (x) {
      return '<div class="hr-card"><p class="no">' + esc(x.no) + '</p><p class="yes">' + esc(x.yes) + '</p><p class="w">' + esc(x.w) + (x.src ? '<span class="src">Fuente: ' + esc(x.src) + '</span>' : '') + '</p><div class="act"><button type="button" data-copy-i="' + x.i + '">📋 Copiar</button><button type="button" data-fav="' + x.i + '" aria-pressed="' + (fav.indexOf(x.i) > -1) + '">⭐ Guardar</button></div></div>';
    }).join('');
  }
  render(); cards();
})();
