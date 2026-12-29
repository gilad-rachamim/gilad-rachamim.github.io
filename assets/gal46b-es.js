/* גל 46, קבוצה b: מחוללי ברכות (חברה, אישה, בת, חתונה קצרה). */
(function (root) {
  'use strict';

  /* [מפתח, שם הסגנון, ברכות] */
  var DATA = {
    chavera: [
      ['cham', 'Cálidas y sinceras', [
        'Hay personas junto a las que da gusto sentarse, aun sin hablar, y usted es una de ellas. Le deseo un año dulce, con buena salud y lleno de buenas noticias.',
        'Gracias por todas las veces que me preguntó «¿cómo está?» y de verdad esperó la respuesta. Mazal tov, y que siempre haya alguien que la escuche así.',
        'Este año usted merece descanso sin culpa, alegría sin motivo y muchos momentos bonitos de calma.',
        'Usted es de esas amigas que iluminan un cuarto antes de dejar el bolso. Que esa luz le regrese multiplicada.',
        'En su día le deseo lo que usted regala a los demás: paciencia, una mirada generosa y un hombro disponible.',
        'Que este año descubra fuerzas que no sabía que tenía, y que solo necesite usarlas para cosas buenas.',
        'Qué suerte que exista alguien a quien se puede llamar a las diez de la noche y que responda «a ver, cuénteme». ¡Feliz cumpleaños!',
        'Que su casa se llene de risas, que la olla en el fuego siempre quede rica y que su corazón descanse.',
        'No lo digo a menudo, así que aprovecho: su amistad es un regalo que nunca doy por sentado.'
      ]],
      ['ktzara', 'Cortas, para un mensaje', [
        '¡Mazal tov, querida! Un año de alegría sencilla y enorme.',
        'Un año más de usted. Qué suerte para el mundo.',
        'Salud, parnasá y serenidad, y entre todo eso un café conmigo.',
        'Que cada puerta que toque este año se abra con una sonrisa.',
        '¡Feliz cumpleaños! Hoy no lava los platos. Es un fallo sin apelación.',
        'Un año ligero en los hombros y lleno en el corazón.',
        'Le deseo días todavía mejores que los que había planeado.',
        'La quiero, la admiro y la extraño. ¡Mazal tov!',
        'Que cada mañana se levante con un motivo para sonreír.'
      ]],
      ['matzchik', 'Divertidas', [
        '¡Mazal tov! Revisé en todas las fuentes: está permitido comer pastel dos veces el día del cumpleaños, y nadie puede decir nada.',
        'Un año más, y usted sigue sin contestar a tiempo en WhatsApp. La quiero de todos modos.',
        'No voy a decir su edad. Solo diré que las velas del pastel pidieron ayuda a los bomberos.',
        'Le deseo un año en que la ropa se doble sola y no desaparezca ningún calcetín.',
        'Feliz cumpleaños a la amiga que dice «cinco minutos y salgo» cuando todavía está en pijama.',
        'Que este año encuentre estacionamiento a la primera, las llaves a la segunda y que nunca más tenga que buscar el control remoto.',
        'Mi regalo de este año soy yo. Sí, otra vez. No se aceptan cambios ni devoluciones.',
        'Que la dieta empiece el domingo, como siempre, y que no estorbe al pastel de hoy.',
        'Tiene un año más. No se preocupe, en sabiduría todavía no se le nota 😉'
      ]],
      ['mekorot', 'Con un versículo', [
        '« בכל עת אהב הרע » (Proverbios 17, 17). Así es usted, en los días fáciles y en los difíciles. ¡Mazal tov!',
        '« ומתק רעהו מעצת נפש » (Proverbios 27, 9). Sus consejos me son dulces, y que su año también lo sea.',
        '« יתן לך כלבבך וכל עצתך ימלא » (Salmos 20, 5). Que todo lo que prepara en silencio se cumpla a la vista de todos.',
        '« יברכך יי וישמרך » (Números 6, 24). Una bendición antigua para su nuevo día.',
        '« יי ישמר צאתך ובואך מעתה ועד עולם » (Salmos 121, 8). Protección en los caminos y en casa.',
        '« והתענג על יי ויתן לך משאלת לבך » (Salmos 37, 4). Que los deseos de su corazón se cumplan para bien.',
        '« דרכיה דרכי נעם וכל נתיבותיה שלום » (Proverbios 3, 17). Que sus caminos también sean agradables y de paz este año.',
        '« פיה פתחה בחכמה ותורת חסד על לשונה » (Proverbios 31, 26). Así habla usted; siga así.',
        '« למנות ימינו כן הודע » (Salmos 90, 12). Que sepa disfrutar cada día de este nuevo año.'
      ]],
      ['vatika', 'Para una amiga de muchos años', [
        'Pasamos juntas clases aburridas, exámenes, bodas y noches sin dormir. Por todo eso: gracias, y mazal tov.',
        'Usted recuerda peinados míos que yo preferiría olvidar, y aun así se quedó. Eso sí es lealtad. ¡Feliz cumpleaños!',
        'Aunque pasen meses sin hablar, basta una frase y estamos en el mismo punto. Que eso nunca se acabe.',
        'De la niña de trenzas a la mujer que miro con admiración. Qué privilegio crecer a su lado.',
        'Tenemos bromas que nadie más va a entender, y pienso seguir con ellas hasta los ciento veinte.',
        'La distancia creció, la vida se llenó, y nuestra amistad siguió en su mejor lugar. Mazal tov, de lejos como de cerca.',
        'Desde el pupitre de la escuela hasta hoy, ni una sola vez me arrepentí de haberme sentado junto a usted.',
        'Años de secretos bien guardados. Que este año le traiga secretos felices para contar.',
        'Si existiera un diploma de amistad de muchos años, enmarcaría el suyo y lo colgaría en la sala.'
      ]]
    ],
    isha: [
      ['ahava', 'Románticas', [
        'Tantos años a su lado, y todavía espero oír su llave en la puerta. Mazal tov, mi amor.',
        'Mi hogar es usted. Ni las paredes ni los muebles: usted. Que este año le devuelva todo su calor.',
        'Cuando usted se ríe, hasta un día pesado parece ligero. Rezo por muchas risas así este año.',
        'La elegí una vez bajo la jupá, y la vuelvo a elegir cada mañana.',
        'Mi corazón está en paz cuando usted está cerca. Feliz cumpleaños a la mujer que es mi descanso.',
        'Usted ve en mí cosas buenas antes de que yo las vea. Gracias, y que yo también la mire siempre así.',
        'No tengo palabras tan grandes como su corazón, así que lo digo simple: la quiero muchísimo.',
        'Que envejezcamos juntos, discutiendo por el aire acondicionado y reconciliándonos con un té.',
        'Todo lo que construimos descansa en su paciencia. Hoy le toca a usted recibir y a mí dar.'
      ]],
      ['ktzara', 'Cortas, para una tarjeta o un ramo', [
        'Mi esposa, mi amor: mazal tov. Soy suyo.',
        'Flores por un día, gracias por todo el año.',
        'Feliz cumpleaños a la reina de la casa.',
        'Gracias a usted, da gusto volver a casa.',
        'Un año más con usted, un motivo más para dar gracias.',
        'Que tenga salud, alegría y serenidad. Es todo lo que necesito.',
        'A mi esposa, de todo corazón: mazal tov.',
        'Usted es la luz de la mesa y de toda la semana.',
        'La quiero hoy, mañana y hasta los ciento veinte.'
      ]],
      ['toda', 'Agradecimiento', [
        'Gracias por las comidas que llegaron a tiempo a la mesa, aun cuando su día fue largo. Hoy la cocina me toca a mí.',
        'He visto cómo carga a la vez con el trabajo, los hijos y los padres, y todavía me pregunta cómo estoy. Nada de eso lo doy por sentado.',
        'Por las noches junto a un hijo enfermo, sin una sola queja, ningún regalo alcanzaría. Mazal tov.',
        'Usted recuerda los cumpleaños de todos, así que este año me aseguré de no olvidar al menos el suyo.',
        'Cada invitado que sale de nuestra casa satisfecho y sonriente es gracias a usted.',
        'Gracias por decirme la verdad con suavidad y esperar a que yo esté listo para oírla.',
        'Los hijos aprenden de usted lo que significa dar. Yo aprendo con ellos.',
        'Por haber creído en mí cuando yo no creía, muchísimas gracias.',
        'Este año me comprometo a darle las gracias un día cualquiera, y no solo en esta fecha.'
      ]],
      ['mekorot', 'Con un versículo', [
        '« אשת חיל מי ימצא » (Proverbios 31, 10). Yo la encontré, y doy gracias por ello. ¡Mazal tov!',
        '« בטח בה לב בעלה » (Proverbios 31, 11). Mi corazón confía en usted, hoy y siempre.',
        '« עז והדר לבושה ותשחק ליום אחרון » (Proverbios 31, 25). Siga riéndose ante todo lo que venga.',
        '« רבות בנות עשו חיל ואת עלית על כלנה » (Proverbios 31, 29). En nuestra casa, es simplemente evidente.',
        '« מצא אשה מצא טוב » (Proverbios 18, 22). Ese bien está sentado frente a mí cada Shabat. ¡Feliz cumpleaños!',
        '« אשתך כגפן פריה בירכתי ביתך » (Salmos 128, 3). Que la casa siga floreciendo gracias a usted.',
        '« אני לדודי ודודי לי » (Cantar de los Cantares 6, 3). Como el día en que nos paramos juntos, también hoy.',
        '« מים רבים לא יוכלו לכבות את האהבה » (Cantar de los Cantares 8, 7). Cruzamos olas, y el amor sigue aquí.',
        '« כלך יפה רעיתי ומום אין בך » (Cantar de los Cantares 4, 7). Así es usted a mis ojos, aun en bata y sin maquillaje.'
      ]],
      ['kalil', 'Con una sonrisa', [
        '¡Mazal tov! Hoy averiguo yo solo qué hay en el refrigerador. Bueno, solo preguntaré dos veces.',
        'Le compré un regalo, guardé el recibo y no me voy a ofender. Casi.',
        'Usted no envejece, solo pasa a una versión nueva. Y yo sigo en la anterior, perdón.',
        'Hoy usted decide qué se come. Espere, siempre es usted.',
        'Prometo cerrar hoy todas las puertas de los clósets que abrí esta semana.',
        'Puse un recordatorio en el calendario, y un recordatorio del recordatorio. ¿Ve el esfuerzo?',
        'Si encuentra platos en el fregadero, es una ilusión. No lo verifique.',
        'Un día entero sin «¿dónde están mis calcetines?». Ese es el verdadero regalo.',
        'Usted tiene razón. Lo dije por adelantado; es mi regalo, válido hasta la medianoche 🎁'
      ]]
    ],
    bat: [
      ['ktana', 'Para una niña', [
        'Nuestra niña, que crezcan con usted la curiosidad, la sonrisa y la colección de preguntas sin fin.',
        '¡Mazal tov, princesita! Corra, salte, dibuje y deje brillantina por toda la casa.',
        'Cuando usted nació, la casa recibió una voz nueva. Que esa voz cante siempre con alegría.',
        'Le deseo un año de buenas amiguitas en el gan, cuentos antes de dormir y rodillas sin raspones.',
        'Usted dice «yo sola» y nos quedamos maravillados. Que pueda hacerlo sola, sabiendo siempre que estamos detrás.',
        '¡Feliz cumpleaños! Hoy usted elige el plato rosa, y nadie discute.',
        'Que sus ojos sigan asombrándose ante cada hormiga, cada nube y la primera lluvia.',
        'Un abrazo enorme a quien da los abrazos más fuertes de nuestro mundo.',
        'Que este año aprenda letras nuevas y escriba con ellas cosas bonitas.'
      ]],
      ['naara', 'Para una adolescente', [
        'Usted está en la edad en que todo cambia rápido. Una cosa no cambia: la casa está abierta para usted, sin condiciones.',
        'La vimos este año enfrentar una prueba sin rendirse. Nos sentimos orgullosos en silencio, y hoy lo decimos en voz alta.',
        'Elija amigas que le hagan bien, y sea usted también una amiga así.',
        'No tiene que contarnos todo. Solo sepa que puede hacerlo, a cualquier hora. ¡Mazal tov!',
        'No necesita parecerse a nadie. Lo que hay en usted fue elegido con cuidado.',
        'Un año de éxito en los estudios y, sobre todo, de alegría de ser quien es.',
        'Aun cuando pone los ojos en blanco, nosotros vemos el corazón de oro que hay detrás.',
        'Atrévase a intentar, perdónese los errores y levántese más sabia.',
        'De la bebé que dormía sobre nosotros a la joven con opiniones propias. Qué hermoso camino ha recorrido.'
      ]],
      ['bogeret', 'Para una hija adulta', [
        'Hoy usted construye su propia vida, y nosotros la miramos con admiración. Que todo lo que emprenda tenga éxito.',
        'Ya no le amarramos los zapatos, solo rezamos por usted. Es lo mismo, de otra manera.',
        'Siempre será nuestra niña, aun cuando es usted quien nos explica cómo funciona el celular.',
        'Que encuentre interés en su trabajo, paz en su casa y descanso en su corazón.',
        'Nuestros consejos están disponibles, y no está obligada a seguirlos. El amor, en cambio, llega en todos los casos.',
        'Cuando la oímos hablar a los demás con respeto, sabemos que algo logramos.',
        'Que el camino que eligió le sonría, y que nunca deje de alegrarse con las cosas pequeñas.',
        'Nos ha traído felicidad desde el primer día. Que usted también se llene de ella.',
        'Aun de lejos, su lugar se siente en la mesa de Shabat. Mazal tov, mi querida.'
      ]],
      ['ktzara', 'Cortas', [
        'Querida hija, la queremos hasta el cielo y de vuelta.',
        '¡Mazal tov, dulzura! Crezca con salud y con luz.',
        'Usted es nuestra felicidad. ¡Feliz cumpleaños!',
        'Que cada uno de sus sueños bonitos encuentre el camino hasta usted.',
        'Una hija única como usted, y mil gracias.',
        'Que siempre tenga un motivo para cantar.',
        'Orgullosos, llenos de cariño y con un gran abrazo. ¡Mazal tov!',
        'Un año dulce como el pastel, y más largo.',
        'Sonría, el día es todo suyo.'
      ]],
      ['mekorot', 'Con un versículo', [
        '« יברכך יי וישמרך » (Números 6, 24). La bendición que susurramos sobre usted, y que hoy decimos en voz alta.',
        '« כל כבודה בת מלך פנימה » (Salmos 45, 14). Su belleza empieza por dentro: que ahí permanezca y crezca.',
        '« בנותינו כזוית מחטבות תבנית היכל » (Salmos 144, 12). Usted es una de las columnas de la casa. ¡Mazal tov!',
        '« כי אשת חיל את » (Rut 3, 11). Ya se ve en usted.',
        '« יי ישמר צאתך ובואך מעתה ועד עולם » (Salmos 121, 8). Dondequiera que vaya.',
        '« יתן לך כלבבך וכל עצתך ימלא » (Salmos 20, 5). Que su corazón la lleve hacia el bien.',
        '« דרכיה דרכי נעם וכל נתיבותיה שלום » (Proverbios 3, 17). Elija siempre el camino agradable.',
        '« פיה פתחה בחכמה ותורת חסד על לשונה » (Proverbios 31, 26). Que así se hable de usted.',
        '« והתענג על יי ויתן לך משאלת לבך » (Salmos 37, 4). Amén, para el año que viene y para toda la vida.'
      ]]
    ],
    chatuna: [
      ['tzeira', 'Muy cortas', [
        '¡Mazal tov! Un hogar de paz y alegría.',
        'Construyan juntos una casa llena de luz.',
        'Un amor que crezca con cada año.',
        'Compartimos su alegría de todo corazón.',
        '¡Beshaá tová y mazal tov!',
        'Que su camino juntos sea dulce y seguro.',
        'Les deseamos una vida de felicidad serena.',
        'Siempre juntos, en las buenas y con salud.'
      ]],
      ['maatafa', 'Para el sobre y el cheque', [
        'Por el día de su boda, una pequeña contribución para construir el hogar. Que la parnasá sea abundante y digna.',
        'Adjuntamos un detalle para la tetera, el refrigerador o lo que quieran. Los buenos deseos, eso sí, no se cambian.',
        'Que sea el primer ladrillo de mil en su casa. ¡Mazal tov!',
        'Recíbanlo con cariño y úsenlo en algo que les saque una sonrisa a los dos.',
        'El regalo terminará en las compras, y esperamos que la alegría no termine nunca.',
        'A la nueva pareja: un poco de nuestra parte y muchas bendiciones del Cielo.',
        'Que nunca falte el dinero y que la paz abunde todavía más.',
        'Con el sobre va una plegaria: que nada les falte y que sepan alegrarse con lo que tienen.'
      ]],
      ['mishpacha', 'De parte de la familia', [
        'Desde que eran niños esperábamos verlos en esta alegría. Ahora que llegó, nos desborda el corazón.',
        'Bienvenido cada uno a la familia del otro. Desde hoy hay muchas más personas cuidándolos.',
        'Continúen lo bueno que les dieron las dos casas y agreguen algo que sea solo de ustedes.',
        'La abuela decía: un buen hogar se construye con pequeñas concesiones. Que les resulten fáciles.',
        'Hermanos, primos y todos los demás bailan por ustedes hasta que las piernas pidan piedad.',
        'Nuestra mesa de Shabat creció en una silla, y nuestro corazón, en varias tallas. ¡Mazal tov!',
        'Los vimos juntos y enseguida entendimos: es la persona correcta. Que esa certeza los acompañe toda la vida.',
        'Nuestra puerta está abierta para ustedes, aun sin avisar, aun con la ropa sucia.'
      ]],
      ['chaverim', 'De amigos, colegas y vecinos', [
        'Del escritorio de al lado a la jupá, qué salto tan alegre. ¡Mazal tov!',
        'Queridos vecinos, todo el edificio se alegra con ustedes. Que su casa sea tranquila y que solo se oigan cantos.',
        'Todo el equipo les desea reuniones cortas en el trabajo y comidas largas en casa.',
        '¡Nuestro amigo se casó! Ya no lo llamaremos a la una de la mañana. Probablemente.',
        'Lo vimos buscar, esperar y tener esperanza. Qué felicidad verlo encontrar.',
        'Perdimos a una compañera de departamento y ganamos una boda. Excelente negocio.',
        'Sepan escucharse, elogiarse y reír juntos, como los conocemos.',
        'Nosotros estamos del lado de los bailes. Ustedes, del lado de la felicidad. Nos vemos en el medio.'
      ]],
      ['mekorot', 'Con un versículo', [
        '« קול ששון וקול שמחה קול חתן וקול כלה » (Jeremías 33, 11). Que esas voces resuenen en su casa.',
        '« וארשתיך לי לעולם » (Oseas 2, 21). Que su unión sea para siempre.',
        '« ומשוש חתן על כלה ישיש עליך אלהיך » (Isaías 62, 5). Alégrense así el uno con el otro.',
        '« טובים השנים מן האחד » (Eclesiastés 4, 9). Y desde ahora son dos.',
        '« את היי לאלפי רבבה » (Génesis 24, 60). Una bendición para la novia y para su descendencia.',
        '« יתן יי את האשה הבאה אל ביתך כרחל וכלאה » (Rut 4, 11). Que construyan un hogar en Israel.',
        '« מצא אשה מצא טוב » (Proverbios 18, 22). Dichoso el novio, y dichosa la novia cuyo marido lo sabe.',
        '« מים רבים לא יוכלו לכבות את האהבה » (Cantar de los Cantares 8, 7). Un fuego pequeño que se cuida no se apaga.',
        '« יברכך יי וישמרך » (Números 6, 24). Y que les conceda paz dondequiera que vayan.'
      ]]
    ]
  };

  var TRAITS = [
    ['makshiva', 'Sabe escuchar', 'Y gracias por su oído, que nunca se cansa.'],
    ['matzchika', 'Divertida', 'Y siga haciéndome reír en los momentos menos apropiados.'],
    ['ozeret', 'Siempre ayuda', 'Que toda la ayuda que repartió le regrese, y con propina.'],
    ['mashkiana', 'Dedicada', 'Todo el cuidado que pone en los pequeños detalles no se me escapa.'],
    ['optimit', 'Optimista', 'Su mirada positiva es contagiosa, y me contagié con gusto.'],
    ['chachama', 'Sabia', 'Y que su sabiduría siga iluminando también mi camino.']
  ];

  var COMPLIMENTS = {
    'א': ['אהובה', 'אצילית', 'אמיצה'], 'ב': ['ברוכה', 'בטוחה בדרכה', 'בעלת לב רחב'], 'ג': ['גיבורה', 'גאווה של הבית', 'גומלת חסד'],
    'ד': ['דואגת', 'דייקנית', 'דוברת אמת'], 'ה': ['הגונה', 'הרמונית', 'הלב של הבית'], 'ו': ['ותרנית', 'ורד בגינה', 'ואין כמוה'],
    'ז': ['זוהרת', 'זריזה למצוות', 'זהב טהור'], 'ח': ['חכמה', 'חרוצה', 'חייכנית'], 'ט': ['טובת לב', 'טהורה', 'טעם של שמחה'],
    'י': ['ישרה', 'יצירתית', 'יקרה מפז'], 'כ': ['כנה', 'כישרונית', 'כובשת לבבות'], 'ל': ['לבבית', 'לומדת מכל אדם', 'לא מוותרת'],
    'מ': ['מתוקה', 'מאירת פנים', 'מסורה'], 'נ': ['נדיבה', 'נעימה', 'נאמנה'], 'ס': ['סבלנית', 'סקרנית', 'סולחת'],
    'ע': ['עדינה', 'עצמאית', 'עליזה'], 'פ': ['פיקחית', 'פורחת', 'פותחת דלתות'], 'צ': ['צנועה', 'צוחקת', 'צלולה במחשבה'],
    'ק': ['קשובה', 'קורנת', 'קלת רגליים'], 'ר': ['רגישה', 'רחומה', 'רבת חסד'], 'ש': ['שמחה', 'שקדנית', 'שופעת אור'],
    'ת': ['תמימה', 'תוססת', 'תומכת']
  };

  var VERSES = [
    'אשת חיל מי ימצא ורחק מפנינים מכרה', 'בטח בה לב בעלה ושלל לא יחסר', 'גמלתהו טוב ולא רע כל ימי חייה', 'דרשה צמר ופשתים ותעש בחפץ כפיה',
    'היתה כאניות סוחר ממרחק תביא לחמה', 'ותקם בעוד לילה ותתן טרף לביתה וחק לנערתיה', 'זממה שדה ותקחהו מפרי כפיה נטעה כרם', 'חגרה בעוז מתניה ותאמץ זרועתיה',
    'טעמה כי טוב סחרה לא יכבה בלילה נרה', 'ידיה שלחה בכישור וכפיה תמכו פלך', 'כפה פרשה לעני וידיה שלחה לאביון', 'לא תירא לביתה משלג כי כל ביתה לבש שנים',
    'מרבדים עשתה לה שש וארגמן לבושה', 'נודע בשערים בעלה בשבתו עם זקני ארץ', 'סדין עשתה ותמכר וחגור נתנה לכנעני', 'עז והדר לבושה ותשחק ליום אחרון',
    'פיה פתחה בחכמה ותורת חסד על לשונה', 'צופיה הליכות ביתה ולחם עצלות לא תאכל', 'קמו בניה ויאשרוה בעלה ויהללה', 'רבות בנות עשו חיל ואת עלית על כלנה',
    'שקר החן והבל היפי אשה יראת יי היא תתהלל', 'תנו לה מפרי ידיה ויהללוה בשערים מעשיה'
  ];
  var ABC = 'אבגדהוזחטיכלמנסעפצקרשת';
  var FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var PSUK_NUM = ['י', 'יא', 'יב', 'יג', 'יד', 'טו', 'טז', 'יז', 'יח', 'יט', 'כ', 'כא', 'כב', 'כג', 'כד', 'כה', 'כו', 'כז', 'כח', 'כט', 'ל', 'לא'];

  function letters(name) {
    var out = [];
    String(name || '').split('').forEach(function (c) {
      c = FINALS[c] || c;
      if (ABC.indexOf(c) >= 0) out.push(c);
    });
    return out;
  }
  function nameVerses(name) {
    return letters(name).map(function (c) {
      var i = ABC.indexOf(c);
      return { letter: c, text: VERSES[i], ref: 'Proverbios 31, ' + PSUK_NUM[i] };
    });
  }
  function acrostic(name) {
    var seen = {};
    return letters(name).map(function (c) {
      var n = seen[c] || 0; seen[c] = n + 1;
      return { letter: c, word: COMPLIMENTS[c][n % 3] };
    });
  }
  function pool(kind, style) {
    var cats = DATA[kind];
    for (var i = 0; i < cats.length; i++) if (cats[i][0] === style) return cats[i][2];
    return cats[0][2];
  }
  function cleanAge(v) {
    var n = parseInt(v, 10);
    return n > 0 && n <= 120 ? n : 0;
  }
  function words(t) { return (String(t).match(/\S+/g) || []).length; }

  /* o: {style, i, name, age, traits:[], verses, acro, from, chatan, kala} */
  function compose(kind, o) {
    var list = pool(kind, o.style), body = list[((o.i || 0) % list.length + list.length) % list.length];
    var name = String(o.name || '').trim(), age = cleanAge(o.age), lines = [];
    if (kind === 'chatuna') {
      var a = String(o.chatan || '').trim(), b = String(o.kala || '').trim();
      lines.push(a && b ? a + ' y ' + b + ', queridos amigos:' : 'A los novios:');
      lines.push(body);
      var from = String(o.from || '').trim();
      if (from) lines.push('Con cariño, ' + from);
      return lines.join('\n');
    }
    var head = { chavera: ['', ', querida:', 'Querida amiga:'], isha: ['', ', mi amor:', 'Mi querida esposa:'], bat: ['', ', nuestra querida:', 'Nuestra querida hija:'] }[kind];
    lines.push(name ? name + head[1] : head[2]);
    if (age) lines.push(age === 1 ? '¡Mazal tov por su primer cumpleaños!' : '¡Mazal tov por sus ' + age + ' años!');
    lines.push(body);
    if (kind === 'chavera') (o.traits || []).forEach(function (k) {
      TRAITS.forEach(function (t) { if (t[0] === k) lines.push(t[2]); });
    });
    if (kind === 'isha' && o.verses) nameVerses(name).forEach(function (v) { lines.push(v.letter + ' – "' + v.text + '" (' + v.ref + ')'); });
    if (kind === 'bat') {
      if (o.acro) acrostic(name).forEach(function (x) { lines.push(x.letter + ' – ' + x.word); });
      var sign = { both: 'Con todo nuestro amor, mamá y papá', ima: 'Con todo mi amor, mamá', aba: 'Con todo mi amor, papá', mishpacha: 'Con amor, toda la familia' }[o.from];
      if (sign) lines.push(sign);
    }
    return lines.join('\n');
  }
  function waUrl(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }

  var api = { DATA: DATA, TRAITS: TRAITS, COMPLIMENTS: COMPLIMENTS, VERSES: VERSES, compose: compose, nameVerses: nameVerses, acrostic: acrostic, words: words, waUrl: waUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-g46="chavera"],[data-g46="isha"],[data-g46="bat"],[data-g46="chatuna"]');
  if (!box) return;
  var kind = box.getAttribute('data-g46');
  function $(n) { return box.querySelector('[data-g46-' + n + ']'); }
  function val(n) { var el = $(n); return el ? el.value : ''; }
  function on(n) { var el = $(n); return !!(el && el.checked); }
  var pressed = box.querySelector('[data-g46-style][aria-pressed=true]');
  var style = pressed ? pressed.getAttribute('data-g46-style') : DATA[kind][0][0], idx = 0;
  var traits = Array.prototype.map.call(box.querySelectorAll('[data-g46-trait][aria-pressed=true]'), function (b) { return b.getAttribute('data-g46-trait'); });
  var out = $('out'), wa = $('send');

  function run() {
    var o = { style: style, i: idx, name: val('name'), age: val('age'), traits: traits, verses: on('verses'), acro: on('acro'),
      from: val('from'), chatan: val('chatan'), kala: val('kala') };
    var text = compose(kind, o);
    out.textContent = text;
    wa.href = waUrl(text);
    var box2 = $('extra');
    if (box2 && kind === 'isha') fill(box2, nameVerses(o.name).map(function (v) { return [v.letter, v.text + ' (' + v.ref + ')']; }));
    if (box2 && kind === 'bat') fill(box2, acrostic(o.name).map(function (x) { return [x.letter, x.word]; }));
    var meter = $('meter');
    if (meter) {
      var n = words(text);
      meter.textContent = n + ' palabras · ' + (n <= 12 ? 'Cabe en una notita o en un cheque' : n <= 25 ? 'Cabe cómodamente en una tarjeta de felicitación' : 'Sirve para una página de felicitación o un mensaje');
    }
  }
  function fill(el, rows) {
    el.textContent = '';
    rows.forEach(function (r) {
      var li = document.createElement('li'), b = document.createElement('b');
      b.textContent = r[0] + ' – ';
      li.appendChild(b); li.appendChild(document.createTextNode(r[1]));
      el.appendChild(li);
    });
    if (!rows.length) { var li = document.createElement('li'); li.textContent = 'Escriba un nombre en hebreo y las líneas aparecerán aquí.'; el.appendChild(li); }
  }
  function each(sel, fn) { Array.prototype.forEach.call(box.querySelectorAll(sel), fn); }

  each('[data-g46-style]', function (b) {
    b.addEventListener('click', function () {
      style = b.getAttribute('data-g46-style'); idx = 0;
      each('[data-g46-style]', function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      run();
    });
  });
  each('[data-g46-trait]', function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-g46-trait'), at = traits.indexOf(k);
      if (at >= 0) traits.splice(at, 1); else traits.push(k);
      b.setAttribute('aria-pressed', at >= 0 ? 'false' : 'true');
      run();
    });
  });
  each('input,select', function (el) { el.addEventListener('input', run); el.addEventListener('change', run); });
  $('next').addEventListener('click', function () { idx++; run(); });

  function copy(text, btn) {
    if (root.kelimCopy) root.kelimCopy(text, btn, 'Copiado ✓');
    else if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { btn.textContent = 'Copiado ✓'; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g46-copy]');
    if (b) {
      var holder = b.closest('[data-g46-item]');
      copy(holder ? holder.querySelector('p').textContent : out.textContent, b);
      return;
    }
    var s = e.target.closest('[data-g46-use]');
    if (s) {
      /* לקחת ברכה מהרשימה אל המחולל, עם השם */
      style = s.getAttribute('data-g46-use'); idx = +s.getAttribute('data-g46-i');
      each('[data-g46-style]', function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-g46-style') === style ? 'true' : 'false'); });
      run();
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  run();
})(typeof window !== 'undefined' ? window : this);
