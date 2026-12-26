/* גל 47, קבוצה c: ניחום אבלים, ברכה להולדת בן, ברכה לאירוסין. */
(function (root) {
  'use strict';

  /* {זכר|נקבה|רבים} נבחר לפי מי שכותבים לו */
  var NICHUM = [
    { id: 'short', t: 'Textos cortos', list: [
      'Me enteré de la noticia con mucha tristeza. Mi corazón está con {usted|usted|ustedes}.',
      'No tengo grandes palabras, solo un corazón lleno de afecto ante su dolor.',
      'Siento muchísimo esta pérdida. {Usted está|Usted está|Ustedes están} en mis pensamientos.',
      'Compartimos su pena de todo corazón.',
      'La noticia me dolió. {Lo|La|Los} abrazo desde lejos.',
      'Que no {conozca|conozca|conozcan} más penas. Estamos aquí para lo que sea.',
      'Recibí la noticia con dolor. {Reciba|Reciba|Reciban} mi apoyo y mi cariño.',
      'En estos días, {sepa|sepa|sepan} que no {está solo|está sola|están solos}.' ] },
    { id: 'friend', t: 'Para un amigo o ser querido', list: [
      '{Mi muy querido|Mi muy querida|Mis muy queridos}, mi corazón está con {usted|usted|ustedes}. No hace falta responder, solo {sepa|sepa|sepan} que estoy aquí.',
      'No tengo las palabras justas para un momento así, así que solo esto: {usted me importa|usted me importa|ustedes me importan} y estoy a su lado.',
      'Cuando {tenga|tenga|tengan} fuerzas para hablar, me gustará escuchar sus recuerdos. Y si no, con gusto me sentaré en silencio.',
      'Me gustaría llevar una comida esta semana. Solo {escríbame|escríbame|escríbanme} a qué hora {le|le|les} conviene.',
      'Si hay que recoger a los niños, hacer compras o resolver algo, yo me encargo. Con toda confianza.',
      'Recuerdo con cuánto amor {hablaba|hablaba|hablaban} de la persona que partió. Ese amor no se va a ninguna parte.',
      'Incluso después de la shivá, mi teléfono sigue abierto para {usted|usted|ustedes}. No hay prisa.',
      '{Le|Le|Les} doy un fuerte abrazo. Se vale llorar, callar y también sonreír ante un buen recuerdo.' ] },
    { id: 'work', t: 'Del trabajo y del equipo', list: [
      'En nombre de todo el equipo, compartimos su dolor y {le|le|les} enviamos nuestro más sentido pésame.',
      'Con tristeza supimos la noticia. No {se preocupe|se preocupe|se preocupen} por el trabajo, nos lo repartiremos.',
      'La dirección y los empleados se unen a su duelo y {le|le|les} desean, junto con su familia, fuerza y consuelo.',
      'Estaremos aquí a su regreso, al ritmo que más le convenga.',
      'Lo sentimos mucho. Si hay alguna tarea urgente que {le|le|les} preocupe, {pásemela|pásemela|pásenmela} y yo me ocupo.',
      '{Reciba|Reciba|Reciban} nuestro sincero pésame, y que {encuentre|encuentre|encuentren} consuelo junto a los suyos.' ] },
    { id: 'neighbor', t: 'Vecinos, comunidad y conocidos', list: [
      'Como vecinos, nuestra puerta está abierta a cualquier visitante que necesite un lugar para sentarse.',
      'Tenemos sillas, una mesa y espacio en el refrigerador. Solo hay que pedirlo.',
      'Toda la comunidad siente este vacío. Procuraremos ir a los rezos en su casa.',
      'No nos conocíamos de cerca, pero siempre nos {recibió|recibió|recibieron} con una sonrisa. Nuestro corazón está con {usted|usted|ustedes}.',
      'Recordaremos la sonrisa y la buena palabra. Que la memoria del difunto sea bendición.',
      'Rezamos para que {encuentre|encuentre|encuentren} fuerzas en la familia en los días que vienen.' ] },
    { id: 'hard', t: 'Fallecimiento repentino y momentos muy difíciles', list: [
      'No hay explicación ni palabras. Solo {sepa|sepa|sepan} que lloramos con {usted|usted|ustedes}.',
      'Pasó demasiado rápido. No intentaremos explicar, solo estar a su lado.',
      'Después de un largo tiempo de enfermedad y entrega, {sepa|sepa|sepan} cuánta generosidad vimos.',
      'Incluso una vida larga y plena deja un gran vacío. Compartimos su dolor.',
      'Si leer mensajes resulta difícil, puede dejarlos. Este esperará con paciencia.',
      '{Usted está|Usted está|Ustedes están} en nuestras oraciones, día tras día.' ] },
    { id: 'source', t: 'Con un versículo de consuelo', list: [
      '«כְּאִישׁ אֲשֶׁר אִמּוֹ תְּנַחֲמֶנּוּ כֵּן אָנֹכִי אֲנַחֶמְכֶם». Que {sienta|sienta|sientan} muy cerca este consuelo.',
      '«וּמָחָה אֲדֹנָי יי דִּמְעָה מֵעַל כָּל פָּנִים». Rezamos por días de luz.',
      '«כִּי נִחַם יי עַמּוֹ וַעֲנִיָּו יְרַחֵם». Que {sea consolado|sea consolada|sean consolados} con todo Israel.',
      '«לָתֵת לָהֶם פְּאֵר תַּחַת אֵפֶר». Que llegue el día en que el recuerdo traiga también luz.' ] }
  ];

  var BEN = [
    { id: 'parents', t: 'A los padres', list: [
      '¡Mazal tov por el nacimiento de su hijo! Que lo críen con serenidad, salud y alegría.',
      'Qué feliz noticia. Que el pequeño traiga a su hogar luz, risas y muchas horas de sueño.',
      'Bienvenido sea el nuevo principito. Que solo les dé satisfacciones, hoy y cada año.',
      'Su casa crece, y nuestro corazón con ella. ¡Un gran mazal tov!',
      'Que lo eduquen con paciencia, amor y rectitud.',
      'No hay alegría como unas manitas que aprietan un dedo. Disfruten cada instante.',
      'Les deseamos noches tranquilas, mañanas suaves y un niño que crezca de maravilla.',
      'Mazal tov de todo corazón. Que sea un niño de paz y bendición.' ] },
    { id: 'mom', t: 'A la mamá', list: [
      '¡Mazal tov, nueva mamá! Primero descanse, ya hablaremos después.',
      'Ha logrado algo grande. Le deseamos una buena recuperación y dulces días con su hijo.',
      'Qué suerte tiene. Que no le falten fuerzas, buena ayuda a su alrededor y una sonrisita que haga olvidar todo.',
      'Que lo vea crecer, aprender y recibir a todos con un rostro radiante.',
      'No dude en pedir. Podemos llevar comida, doblar la ropa y cargar al bebé.',
      'Qué dulce mamá le tocó a este niño. Mazal tov de todo corazón.' ] },
    { id: 'dad', t: 'Al papá', list: [
      '¡Mazal tov, papá! A partir de ahora, los pañales también son suyos.',
      'Que críe un hijo que ame la Torá, ame a las personas y ame a su papá.',
      'Qué afortunado es. Sea para él un buen ejemplo, y que lo llene de orgullo.',
      'Felicidades al feliz papá. Que tenga fuerza en los brazos y paciencia en el corazón.',
      'Se unió al club de los cansados felices. ¡Bienvenido y mazal tov!' ] },
    { id: 'saba', t: 'A los abuelos', list: [
      '¡Mazal tov por el nacimiento de su nieto! Que les dé alegrías durante largos años.',
      '«וּרְאֵה בָנִים לְבָנֶיךָ שָׁלוֹם עַל יִשְׂרָאֵל». Qué mérito ver una generación más.',
      'Ahora tienen un motivo oficial para consentir. ¡Mazal tov!',
      'Que este nieto continúe todo lo bueno del hogar que ustedes construyeron.',
      'Felicidades a los abuelos. Que su casa se llene de vocecitas cada Shabat.' ] },
    { id: 'brit', t: 'Para el brit milá', list: [
      'Así como entró en el pacto, que entre a la Torá, a la jupá y a las buenas obras.',
      '¡Mazal tov por el brit! Que su nombre sea un buen nombre y que todos lo quieran.',
      'En este día en que entra en el pacto de Abraham nuestro padre, nos alegramos con ustedes.',
      'Que el brit sea en buena hora, que el bebé esté bien y los padres tengan mucha alegría.',
      'Gracias por invitarnos a compartir la alegría. Mazal tov, y que volvamos a vernos en celebraciones.' ] },
    { id: 'psukim', t: 'Deseos con versículos', list: [
      '«הִנֵּה נַחֲלַת יי בָּנִים שָׂכָר פְּרִי הַבָּטֶן». Mazal tov por este gran regalo.',
      '«אֶל הַנַּעַר הַזֶּה הִתְפַּלָּלְתִּי וַיִּתֵּן יי לִי אֶת שְׁאֵלָתִי». Compartimos la alegría de esta oración cumplida.',
      '«וְכָל בָּנַיִךְ לִמּוּדֵי יי וְרַב שְׁלוֹם בָּנָיִךְ». Que así sea en su hogar.',
      '«יִשְׂמַח אָבִיךָ וְאִמֶּךָ וְתָגֵל יוֹלַדְתֶּךָ». Que tengan esta alegría todos sus días.',
      '«הַמַּלְאָךְ הַגֹּאֵל אֹתִי מִכָּל רָע יְבָרֵךְ אֶת הַנְּעָרִים». Protección y bendición para el pequeño.',
      '«בָּנֶיךָ כִּשְׁתִלֵי זֵיתִים סָבִיב לְשֻׁלְחָנֶךָ». Que su mesa esté llena y alegre.' ] },
    { id: 'rhyme', t: 'En rima', list: [
      'Les ha nacido un hijo, pequeño y hermoso, que llene su casa de risas y gozo.',
      'Manitas pequeñas, ojos con luz y calma, mazal tov de todos, desde el fondo del alma.',
      'De noche él llora, de día sonríe, que crezca en su casa y que Dios lo guíe.',
      'Una cuna nueva, un chupón, un abrigo, que lleguen las dichas y el bien sea su amigo.' ] },
    { id: 'office', t: 'Del trabajo', list: [
      'Todo el equipo lo felicita: ¡mazal tov por el nacimiento de su hijo! Disfrute la licencia, nosotros nos arreglamos.',
      'Cálidas felicitaciones desde el trabajo. Que el pequeño crezca sano y feliz.',
      'Supimos la noticia y toda la oficina sonrió. Mazal tov a la familia.',
      'Les deseamos un comienzo tranquilo y agradable con el bebé. Esperamos las fotos, cuando quieran.' ] }
  ];

  var ERUSIN = [
    { id: 'zug', t: 'A la pareja', list: [
      '¡Mazal tov por el compromiso! Que construyan un hogar de alegría, paz y respeto mutuo.',
      'Qué linda pareja. Sigan escuchándose, incluso después de que el ramo se marchite.',
      'Se encontraron, y ahora todos esperamos la jupá. ¡Que sea en buena hora!',
      'Que lleguen a la boda serenos, sonrientes y hablando todavía de algo más que salones.',
      'Que el camino que comienza hoy sea largo, con salud y lleno de bondad.',
      'Compartimos su alegría. Que formen un hogar fiel en Israel.',
      'Cuando ustedes son felices juntos, todos a su alrededor también. ¡Mazal tov!',
      'Que tengan discusiones pequeñas, grandes acuerdos y un amor sin fin.',
      'Su noticia iluminó nuestro día. Les deseamos un dulce comienzo.' ] },
    { id: 'chatan', t: 'Al novio', list: [
      '¡Mazal tov, jatán! Tiene suerte. Cuide lo que ha recibido.',
      'Lo vimos buscar, y ahora lo vemos sonreír. En buena hora.',
      'Sea un esposo atento, feliz con su porción y generoso en halagos sin medida.',
      'Querido hermano, construya una casa a la que dé gusto volver. ¡Mazal tov!',
      'Un buen amigo se convierte en jatán. Ya estamos ensayando los bailes.',
      'Que descubra cada día lo bueno que hay en ella.' ] },
    { id: 'kala', t: 'A la novia', list: [
      '¡Mazal tov, kalá! Cuídese del exceso de consejos y disfrute cada momento.',
      'Qué luz hay en su rostro. Que permanezca allí por largos años.',
      'Que su boda sea como la soñó, y su hogar aún más hermoso que el sueño.',
      'Mi querida hermana, encontró a un buen hombre. Mi corazón rebosa de alegría.',
      'Siga siendo usted misma y crezca a su lado.',
      'Cuente conmigo para cada prueba de vestido, lista y duda. ¡Mazal tov!' ] },
    { id: 'parents', t: 'A los padres de la pareja', list: [
      '¡Mazal tov por el compromiso de su hija! Que vean levantarse un hogar nuevo y firme.',
      'Nuestras felicitaciones por el compromiso. Que el vínculo entre las familias sea agradable y respetuoso.',
      'Ganan un hijo o una hija más. Que la joven pareja solo les dé alegrías.',
      'Qué alegría para los padres. Les deseamos preparativos fáciles y un sustento amplio.',
      'Que los lleven a la jupá con alegría y después disfruten de sus nietos.',
      'Es un gran mérito acompañar a un hijo hacia su propio hogar. Mazal tov de todo corazón.' ] },
    { id: 'psukim', t: 'Deseos con versículos', list: [
      '«וְאֵרַשְׂתִּיךְ לִי לְעוֹלָם וְאֵרַשְׂתִּיךְ לִי בְּצֶדֶק וּבְמִשְׁפָּט וּבְחֶסֶד וּבְרַחֲמִים». Que sean los pilares de su hogar.',
      '«קוֹל שָׂשׂוֹן וְקוֹל שִׂמְחָה קוֹל חָתָן וְקוֹל כַּלָּה». Que estas voces los acompañen.',
      '«וּמְשׂוֹשׂ חָתָן עַל כַּלָּה יָשִׂישׂ עָלַיִךְ אֱלֹהָיִךְ». Una alegría completa para los dos.',
      '«מֵיי יָצָא הַדָּבָר». Sepan siempre que su unión está bendecida.',
      '«יִתֵּן יי אֶת הָאִשָּׁה הַבָּאָה אֶל בֵּיתֶךָ כְּרָחֵל וּכְלֵאָה». Que construyan un hogar en Israel.' ] },
    { id: 'rhyme', t: 'En rima', list: [
      'Un anillo que brilla, sonrisas de amor, mazal tov a los dos, y vivan sin dolor.',
      'Dos corazones se hallaron en un bello camino, que bondad y amor marquen su destino.',
      'Hoy el compromiso, mañana la jupá, que la alegría sea entera y no acabe ya.',
      'Juntos caminarán con lluvia o con sol, que cada día sea más lindo que el anterior.' ] },
    { id: 'office', t: 'Del trabajo', list: [
      'Todo el equipo celebra la noticia: ¡mazal tov por el compromiso! Que el camino a la jupá sea agradable.',
      'Felicitaciones de todos nosotros. Prometemos no preguntar cada día si ya hay fecha.',
      '¡Mazal tov! Que el éxito que le conocemos en el trabajo lo acompañe también en casa.',
      'Qué maravillosa noticia para empezar la mañana. Mucha suerte y con cariño.' ] }
  ];

  var END_ASH = 'HaMakom yenajem etjem betoj shear avelei Tzión viYrushaláyim';
  var END_SFA = 'Min hashamáyim tenujamu';
  var LOSS = { '': '', av: 'del fallecimiento de su padre', em: 'del fallecimiento de su madre', ach: 'del fallecimiento de su hermano', achot: 'del fallecimiento de su hermana', saba: 'del fallecimiento de su abuelo', savta: 'del fallecimiento de su abuela', zug: 'del fallecimiento de su cónyuge', karov: 'del fallecimiento de un ser querido' };

  function fill(t, g) {
    return t.replace(/\{([^|{}]*)\|([^|{}]*)\|([^|{}]*)\}/g, function (m, a, b, c) { return [a, b, c][g]; });
  }

  function find(data, id) {
    for (var i = 0; i < data.length; i++) if (data[i].id === id) return data[i];
    return data[0];
  }

  /* o: {group, i, name, gender 0/1/2, loss, end 'ash'|'ashx'|'sfa'|'none', sign, baby} */
  function compose(kind, o) {
    var data = kind === 'nichum' ? NICHUM : kind === 'ben' ? BEN : ERUSIN;
    var list = find(data, o.group).list;
    var body = fill(list[((o.i || 0) % list.length + list.length) % list.length], o.gender === undefined ? 2 : o.gender);
    var name = (o.name || '').trim(), sign = (o.sign || '').trim(), baby = (o.baby || '').trim();
    var out = [];
    if (name) out.push(name + ',');
    if (kind === 'nichum' && LOSS[o.loss]) out.push('Con gran pesar me enteré ' + LOSS[o.loss] + '.');
    out.push(body);
    if (kind === 'ben' && baby) out.push('Y que ' + baby + ' crezca para orgullo de la familia.');
    if (kind === 'nichum') {
      if (o.end === 'sfa') out.push(END_SFA + '.');
      else if (o.end === 'ashx') out.push(END_ASH + ' Velo tosifu ledaavá od (y que no conozcan más penas).');
      else if (o.end !== 'none') out.push(END_ASH + '.');
    }
    if (sign) out.push((kind === 'nichum' ? 'De todo corazón con ' + ['usted', 'usted', 'ustedes'][o.gender === undefined ? 2 : o.gender] + ', ' : 'Con cariño, ') + sign);
    return out.join('\n');
  }

  var api = { NICHUM: NICHUM, BEN: BEN, ERUSIN: ERUSIN, END_ASH: END_ASH, END_SFA: END_SFA, fill: fill, compose: compose };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.gal47c = api;

  var doc = root.document;

  function copy(text, btn) {
    var old = btn.textContent;
    function done(ok) {
      btn.textContent = ok ? 'Copiado ✓' : 'Seleccione y copie manualmente';
      root.setTimeout(function () { btn.textContent = old; }, 1800);
    }
    function legacy() {
      var ta = doc.createElement('textarea'), ok = false;
      ta.value = text;
      doc.body.appendChild(ta);
      ta.select();
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      doc.body.removeChild(ta);
      done(ok);
    }
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) {
      root.navigator.clipboard.writeText(text).then(function () { done(true); }, legacy);
    } else legacy();
  }

  function init(box) {
    var kind = box.getAttribute('data-g47');
    var out = box.querySelector('[data-g47-out]');
    if (!out) return;
    var wa = box.querySelector('[data-g47-wa]');
    var i = 0;
    function val(n, d) {
      var el = box.querySelector('[data-g47-' + n + ']');
      return el ? el.value : d;
    }
    function render() {
      var text = compose(kind, {
        group: val('group'), i: i, name: val('name', ''), gender: Number(val('gender', 2)), loss: val('loss', ''),
        end: val('end'), sign: val('sign', ''), baby: val('baby', '')
      });
      out.textContent = text;
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(text);
    }
    box.addEventListener('input', function () { render(); });
    box.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-g47-group')) i = 0;
      render();
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g47-next')) { i++; render(); }
      if (b.hasAttribute('data-g47-copy')) copy(out.textContent, b);
    });
    render();
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-g47="nichum"],[data-g47="ben"],[data-g47="erusin"]'), init);
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-g47-item]');
    if (b) copy(b.parentNode.querySelector('[data-g47-text]').textContent, b);
  });
})(typeof window !== 'undefined' ? window : this);
