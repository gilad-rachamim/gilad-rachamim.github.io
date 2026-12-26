// בנקי מילים לפי נושא – למחוללים (בינגו, תשבץ, תפזורת). כל שורה: "מילה|הגדרה|ציור".
// עובד בלי שרת. נושא שאין כאן -> עוזר המילים (kelim-machol), ואם אין – מציעים נושא קרוב.
// en:1 = המילים באנגלית וההגדרה בספרדית (לתרגול אנגלית).
window.MC_BANKS = [
  { id: 'chanuka', name: 'Janucá', em: '🕎', keys: ['janucá', 'januquiá', 'januká', 'hanukkah', 'macabeos', 'sevivón', 'sufganiá', 'kislev'], items: [
    'januquiá|en ella se encienden las velas de la fiesta|🕎', 'sevivón|trompo que cae en nun, guímel, he o pe|', 'sufganiá|buñuelo frito, a veces relleno de mermelada|🍩', 'latke|tortita de papa frita|',
    'Macabeos|apodo de los jashmonaim, héroes de la fiesta|', 'jashmonaim|la familia que se rebeló contra los griegos|', 'Matitiahu|padre de Yehudá y sus hermanos|', 'Yehudá|el Macabeo, jefe de la rebelión|',
    'shamash|la vela que enciende todas las demás|', 'Kislev|el mes en que comienza la fiesta|', 'Tevet|el mes en que termina la fiesta|', 'griegos|contra ellos lucharon los jashmonaim|',
    'Templo|allí encendieron la menorá, en Jerusalén|', 'menorá|tenía siete brazos en el Templo|', 'aceite|se halló un solo frasco puro|🫒', 'frasco|recipiente pequeño donde se halló el aceite puro|',
    'mecha|se moja en el aceite y se enciende|', 'velas|se agrega una cada noche|🕯️', 'milagro|"Un gran ___ ocurrió allí"|✨', 'luces|la fiesta de las ___|💡',
    'Halel|se recita en el rezo todos los días de la fiesta|', 'ocho|la cantidad de días de la fiesta|', 'Modiín|la ciudad de la familia de los jashmonaim|', 'valentía|lo que tuvieron los Macabeos frente a un gran ejército|',
    'Antíoco|el rey griego que impuso decretos|👑', 'ventana|junto a ella se enciende para difundir el milagro|🪟', 'mermelada|con ella se rellena la sufganiá|🍓', 'puro|el aceite que hallaron era ___|'
  ] },
  { id: 'purim', name: 'Purim', em: '🎭', keys: ['purim', 'meguilá', 'ester', 'disfraz', 'adar', 'mishloaj manot'], items: [
    'meguilá|se lee dos veces en la fiesta|📜', 'Ester|la reina que salvó a los judíos|👸', 'Mordejai|primo de Ester, se sentaba a la puerta del rey|', 'Hamán|el malvado que quería exterminar a los judíos|',
    'Ajashverosh|el rey que reinaba desde la India hasta Etiopía|🤴', 'Vashti|la reina que no fue al banquete|', 'Shushán|la capital donde ocurre la historia|', 'matraca|se hace sonar al oír el nombre del malvado|',
    'disfraz|uno se viste con él en la fiesta|🎭', 'manot|se envía mishloaj ___ a los amigos|🎁', 'regalos|___ a los pobres, una mitzvá de la fiesta|', 'banquete|comida festiva del día de Purim|🍽️',
    'Adar|el mes de la fiesta|', 'sorteo|la palabra "pur" (en hebreo) significa ___|🎲', 'palacio|la casa del rey|🏰', 'anillo|el rey se lo dio a Hamán y luego a Mordejai|💍',
    'caballo|Mordejai lo montó por las calles de la ciudad|🐴', 'ayuno|antes de la fiesta se cumple el "___ de Ester"|', 'corona|la reina se la puso en la cabeza|👑', 'trono|allí se sienta el rey|',
    'alegría|"Cuando entra Adar, aumenta la ___"|😊', 'máscara|cubre la cara en un disfraz|', 'decreto|Hamán emitió un ___ contra los judíos|', 'judíos|el pueblo que se salvó en la historia|',
    'cetro|el rey se lo extendió a Ester|', 'payaso|disfraz divertido con nariz roja|🤡'
  ] },
  { id: 'pesach', name: 'Pésaj', em: '🍷', keys: ['pésaj', 'séder', 'noche del séder', 'matzá', 'hagadá', 'éxodo', 'nisán'], items: [
    'matzá|se come en lugar del pan|', 'hagadá|se lee la noche del séder|📖', 'séder|la noche del ___: la primera noche de la fiesta|', 'jametz|se elimina antes de la fiesta|🍞',
    'maror|hierba amarga que recuerda la esclavitud|🥬', 'jaroset|pasta dulce que recuerda el barro|', 'karpás|verdura que se moja en agua salada|', 'afikomán|trozo de matzá que esconden los niños|',
    'copa|se beben cuatro la noche del séder|🍷', 'Eliyahu|se abre la puerta en su honor|', 'Moisés|sacó a los hijos de Israel de Egipto|', 'Faraón|rey de Egipto que no quería liberarlos|',
    'Egipto|el país de donde salieron los hijos de Israel|', 'plagas|diez ___ azotaron a Egipto|', 'rana|una de las plagas: saltaba por todas partes|🐸', 'langostas|plaga en la que los insectos devoraron las plantas|',
    'oscuridad|en esa plaga no se veía nada|🌑', 'mar|se abrió en dos ante los hijos de Israel|🌊', 'Nisán|el mes de la fiesta|', 'libertad|la fiesta de la ___: otro nombre de Pésaj|',
    'keará|sobre ella se colocan los alimentos del séder|', 'zeroá|hueso en la keará, en recuerdo del sacrificio|', 'huevo|en la keará, en recuerdo del sacrificio de la fiesta|🥚', 'preguntas|las cuatro ___ que hace el niño más pequeño|',
    'búsqueda|la ___ del jametz de noche, a la luz de una vela|🕯️', 'esclavos|"___ fuimos del Faraón en Egipto"|', 'desierto|caminaron por él cuarenta años|🏜️'
  ] },
  { id: 'tishrei', name: 'Rosh Hashaná y Yom Kipur', em: '🍎', keys: ['rosh hashaná', 'yom kipur', 'kipur', 'tishrei', 'fiestas de tishrei', 'shofar', 'selijot', 'yamim noraim'], items: [
    'shofar|se toca en Rosh Hashaná|📯', 'manzana|se moja en la miel|🍎', 'miel|se moja en ella para un año dulce|🍯', 'granada|pedimos tantas mitzvot como sus semillas|',
    'Tishrei|el mes de Rosh Hashaná|', 'selijot|se recitan antes de las fiestas|', 'tekiá|sonido largo del shofar|', 'teruá|nueve sonidos cortos del shofar|',
    'shevarim|tres sonidos del shofar|', 'tashlij|se va al agua para arrojar las faltas|', 'Kipur|el día del ayuno y el perdón|', 'ayuno|no se come ni se bebe|',
    'neilá|el último rezo de Yom Kipur|', 'pescado|se come la cabeza, "para que seamos cabeza"|🐟', 'simanim|alimentos especiales de la comida festiva|', 'jalá|pan redondo para la fiesta|🍞',
    'teshuvá|se vuelve atrás de lo que no estuvo bien|', 'año|"Un ___ bueno y dulce"|', 'majzor|el libro de rezos de las fiestas|📖', 'bendición|se la deseamos a toda la familia|',
    'jatimá|"Gmar ___ tová"|✍️', 'dátil|uno de los simanim de la comida|', 'perdón|se lo pedimos a quienes herimos|', 'intención|se reza con ella, de todo corazón|'
  ] },
  { id: 'sukot', name: 'Sucot y Simjat Torá', em: '🌿', keys: ['sucot', 'sucá', 'simjat torá', 'las cuatro especies', 'lulav', 'etrog'], items: [
    'sucá|en ella se vive siete días|🛖', 'sjaj|el techo de la sucá, hecho de ramas|🌿', 'lulav|rama de palmera que se agita|🌴', 'etrog|fruto amarillo y perfumado|🍋',
    'mirto|rama de hojas pequeñas y buen aroma|', 'sauce|rama que crece junto al agua|', 'adornos|se cuelgan en la sucá para embellecerla|✨', 'ushpizín|invitados especiales que se invitan a la sucá|',
    'Hoshaná|el séptimo día: ___ Rabá|', 'rollos|en Simjat Torá se baila con los ___|📜', 'hakafot|se baila en círculo con el rollo de la Torá|💃', 'cosecha|la fiesta de la ___: cuando se recogen los cultivos|',
    'lluvia|después de la fiesta se empieza a rezar por ella|🌧️', 'paredes|los muros de la sucá|', 'desierto|la sucá recuerda los días en el ___|🏜️', 'nube|la ___ de gloria que acompañaba a los hijos de Israel|☁️',
    'siete|la cantidad de días de la fiesta en Israel|', 'Tishrei|el mes de la fiesta|', 'alegría|"El tiempo de nuestra ___": otro nombre de la fiesta|😊', 'estrellas|se ven a través del sjaj|⭐',
    'frutas|se cuelgan como adorno en la sucá|🍇', 'cuatro|las ___ especies|', 'guirnalda|adorno de papel de colores|', 'bandera|los niños la agitan en Simjat Torá|🚩'
  ] },
  { id: 'tubishvat', name: 'Tu Bishvat, árboles y naturaleza', em: '🌳', keys: ['tu bishvat', 'tu bi shvat', 'árboles', 'naturaleza', 'plantas', 'las siete especies', 'shvat'], items: [
    'árboles|el Año Nuevo de los ___|🌳', 'Shvat|el mes del Año Nuevo de los árboles|', 'almendro|el primer árbol que florece en invierno|🌸', 'higo|fruta dulce de las siete especies|',
    'dátil|fruta dulce que crece en la palmera|', 'aceituna|de ella se saca el aceite|🫒', 'vid|en ella crecen las uvas|🍇', 'granada|fruta roja con muchas semillas|',
    'trigo|cereal con el que se hace el pan|🌾', 'cebada|cereal de las siete especies|', 'plantación|la acción de plantar un árbol joven|🌱', 'raíz|la parte del árbol bajo tierra|',
    'tronco|la parte gruesa del árbol|🪵', 'rama|sale del tronco y lleva hojas|', 'hoja|verde y colgada de la rama|🍃', 'flor|bonita y perfumada, de ella nace el fruto|🌼',
    'semilla|de ella brota una nueva planta|', 'bosque|muchos árboles juntos|🌲', 'algarrobo|árbol de fruto marrón y dulce|', 'naturaleza|árboles, animales, ríos y montañas|🏞️',
    'tierra|en ella se planta|', 'agua|el árbol la bebe|💧', 'sol|da al árbol luz y calor|☀️', 'frutas|se comen en el séder de Tu Bishvat|🍎'
  ] },
  { id: 'shavuot', name: 'Shavuot', em: '🌾', keys: ['shavuot', 'entrega de la torá', 'bikurim', 'libro de rut', 'siván'], items: [
    'Torá|la recibimos en el monte Sinaí|📜', 'Sinaí|la montaña donde se entregó la Torá|⛰️', 'bikurim|los primeros frutos llevados al Templo|🧺', 'leche|en la fiesta se comen platos con ___|🥛',
    'queso|se come pastel de ___ en la fiesta|🧀', 'Rut|la meguilá que se lee en la fiesta|📖', 'Noemí|la suegra de Rut|', 'Booz|se casó con Rut|',
    'Siván|el mes de la fiesta|', 'omer|se cuentan cincuenta días desde Pésaj: la cuenta del ___|', 'cincuenta|los días que se cuentan hasta la fiesta|', 'siega|la fiesta de la ___: la cosecha del trigo|',
    'trigo|cereal que se siega en la fiesta|🌾', 'corona|flores que se ponen en la cabeza|💐', 'canasta|la de los primeros frutos|🧺', 'tablas|las dos ___ de la Alianza|',
    'mandamientos|los diez ___|', 'Moisés|subió al monte y bajó con las tablas|', 'tikún|el ___ de la noche de Shavuot: se estudia toda la noche|', 'flores|con ellas se adorna la casa en la fiesta|🌸',
    'truenos|"Hubo ___ y relámpagos"|', 'siete|se cuentan ___ semanas desde Pésaj|', 'verde|el color de los adornos de la fiesta|💚'
  ] },
  { id: 'shabat', name: 'Shabat', em: '🕯️', keys: ['shabat', 'shabat kodesh', 'kidush', 'havdalá', 'víspera de shabat'], items: [
    'velas|se encienden antes de Shabat|🕯️', 'kidush|se bendice el vino al empezar la comida|🍷', 'jalá|pan trenzado de Shabat|🍞', 'havdalá|con ella se separa Shabat de los demás días|',
    'besamim|especias que se huelen en la havdalá|🌿', 'vino|sobre él se dice el kidush|🍇', 'descanso|"Un día de ___ y santidad"|😌', 'shalom|"Shabat ___": así se saluda|',
    'zemirot|cantos alrededor de la mesa|🎶', 'víspera|el viernes: la ___ de Shabat|', 'parashá|se lee en la sinagoga cada semana|', 'Torá|se lee en la sinagoga|📜',
    'jamín|guiso caliente que se cocina toda la noche|🍲', 'reina|"Shabat la ___": otro nombre de Shabat|👑', 'novia|"Ven, amado mío, al encuentro de la ___"|', 'comida|en Shabat hay tres|🍽️',
    'séptimo|Shabat es el ___ día|', 'creación|Hashem descansó de la obra de la ___|', 'mantel|se extiende, blanco, sobre la mesa|', 'invitados|se les convida a la comida|',
    'trabajo|en Shabat no se hace ningún ___|', 'santidad|"Un día de descanso y ___"|', 'familia|se sientan juntos alrededor de la mesa|👨‍👩‍👧'
  ] },
  { id: 'atzmaut', name: 'Día de la Independencia e Israel', em: '✡️', keys: ['yom haatzmaut', 'independencia', 'israel', 'yom hazikarón', 'bandera', 'sionismo'], items: [
    'bandera|azul y blanca, se agita|', 'independencia|el día en que nació el Estado|🎉', 'Herzl|el visionario del Estado: "Si lo quieren, no es un sueño"|', 'menorá|el emblema del Estado, con siete brazos|🕎',
    'Knéset|el parlamento de Israel|🏛️', 'Hatikva|el himno nacional|🎵', 'pirotecnia|ilumina el cielo en la noche de la fiesta|🎆', 'asado|carne a la parrilla el día de la fiesta|🍖',
    'aviones|vuelan en formación sobre el país|✈️', 'antorchas|se encienden en la ceremonia del monte Herzl|🔥', 'ceremonia|acto solemne con discursos|', 'Jerusalén|la capital de Israel|',
    'soldados|protegen el país|🪖', 'recuerdo|el Día del ___, antes de la Independencia|🕯️', 'sirena|al oírla nos ponemos de pie en silencio|', 'gobierno|dirige el país|',
    'presidente|el jefe del Estado, elegido por la Knéset|', 'Iyar|el mes del Día de la Independencia|', 'kibutz|pueblo donde todo se comparte|🚜', 'Estado|Israel se convirtió en un ___ en 1948|',
    'aliyá|judíos que vienen a vivir a Israel|✈️', 'azul|uno de los dos colores de la bandera|💙', 'blanco|el otro color de la bandera|🤍', 'estrella|la ___ de David, en el centro de la bandera|✡️'
  ] },
  { id: 'chayot', name: 'Animales', em: '🦁', keys: ['animales', 'animal', 'animales salvajes', 'animales de granja', 'mascotas', 'zoológico', 'fauna'], items: [
    'león|el rey de los animales|🦁', 'elefante|tiene una trompa larga|🐘', 'cebra|un caballo con rayas blancas y negras|🦓', 'tigre|gran felino con rayas|🐯',
    'mono|le gustan las bananas y salta de árbol en árbol|🐒', 'oso|duerme en invierno y le encanta la miel|🐻', 'lobo|vive en manada y aúlla a la luna|🐺', 'zorro|animal astuto de cola peluda|🦊',
    'conejo|salta y tiene orejas largas|🐰', 'gato|hace miau|🐱', 'perro|ladra y cuida la casa|🐶', 'caballo|se puede montar|🐴',
    'vaca|nos da leche|🐄', 'oveja|tiene lana|🐑', 'gallo|canta quiquiriquí por la mañana|🐓', 'pato|nada en el estanque y hace cuac|🦆',
    'búho|ave nocturna|🦉', 'águila|ave grande que vuela muy alto|🦅', 'tortuga|avanza despacio y lleva la casa en la espalda|🐢', 'serpiente|se arrastra sin patas|🐍',
    'cocodrilo|vive en el río y tiene dientes afilados|🐊', 'delfín|mamífero inteligente que vive en el mar|🐬', 'ballena|el mamífero más grande del mar|🐋', 'tiburón|pez depredador con una aleta en el lomo|🦈',
    'pingüino|ave que no vuela y vive en el frío|🐧', 'camello|vive en el desierto y tiene joroba|🐪', 'abeja|fabrica la miel|🐝', 'mariposa|primero fue una oruga|🦋',
    'hormiga|pequeño insecto trabajador|🐜', 'erizo|tiene púas en la espalda|🦔', 'ardilla|junta nueces para el invierno|🐿️', 'rana|salta junto al estanque|🐸'
  ] },
  { id: 'peirot', name: 'Frutas y verduras', em: '🍎', keys: ['frutas', 'verduras', 'frutas y verduras', 'fruta', 'verdura', 'comida', 'alimentación', 'alimentación sana'], items: [
    'manzana|fruta roja o verde|🍎', 'banana|fruta amarilla y alargada|🍌', 'naranja|fruta de la que se hace jugo|🍊', 'uva|crece en racimos|🍇',
    'sandía|verde por fuera y roja por dentro|🍉', 'melón|fruta redonda y dulce del verano|🍈', 'pera|fruta verde con forma de foco|🍐', 'ciruela|fruta morada con hueso|',
    'durazno|piel suave como terciopelo|🍑', 'cereza|fruta pequeña y roja con hueso|🍒', 'frutilla|fruta roja con semillas por fuera|🍓', 'limón|fruta amarilla y ácida|🍋',
    'piña|fruta con una corona de hojas|🍍', 'mango|fruta tropical naranja y dulce|🥭', 'kiwi|marrón y peludo por fuera, verde por dentro|🥝', 'tomate|verdura roja para la ensalada|🍅',
    'pepino|verdura verde y alargada para la ensalada|🥒', 'zanahoria|verdura naranja que aman los conejos|🥕', 'cebolla|hace llorar al cortarla|🧅', 'ajo|da sabor picante a las comidas|🧄',
    'maíz|mazorca de granos amarillos|🌽', 'pimiento|verdura roja, amarilla o verde|🫑', 'lechuga|hojas verdes para la ensalada|🥬', 'brócoli|verdura verde que parece un arbolito|🥦',
    'berenjena|verdura morada|🍆', 'calabaza|verdura grande y naranja|🎃', 'aguacate|con él se hace una pasta verde|🥑', 'coco|fruto grande y duro con agua por dentro|🥥'
  ] },
  { id: 'guf', name: 'Cuerpo humano', em: '🫀', keys: ['cuerpo humano', 'cuerpo', 'órganos', 'salud', 'sistemas del cuerpo', 'biología'], items: [
    'corazón|bombea la sangre por todo el cuerpo|❤️', 'pulmones|sirven para respirar|🫁', 'cerebro|con él pensamos|🧠', 'estómago|allí se digiere la comida|',
    'hígado|el órgano interno más grande|', 'riñones|filtran la sangre|', 'huesos|de ellos está hecho el esqueleto|🦴', 'músculos|nos permiten movernos y levantar|💪',
    'piel|cubre todo el cuerpo|', 'ojos|sirven para ver|👀', 'orejas|sirven para oír|👂', 'nariz|sirve para oler|👃',
    'lengua|sirve para saborear|👅', 'dientes|sirven para masticar; se cepillan dos veces al día|🦷', 'sangre|líquido rojo que circula por el cuerpo|🩸', 'arteria|conducto que sale del corazón|',
    'vena|conducto que devuelve la sangre al corazón|', 'rodilla|articulación en medio de la pierna|🦵', 'codo|articulación en medio del brazo|', 'hombro|une el brazo con el cuerpo|',
    'costillas|huesos que protegen el corazón y los pulmones|', 'cráneo|el hueso que protege el cerebro|', 'nervios|llevan mensajes del cerebro al cuerpo|', 'dedo|tenemos cinco en cada mano|☝️',
    'uña|crece en la punta del dedo|💅', 'esqueleto|todos los huesos juntos|💀', 'pulso|se siente en la muñeca|'
  ] },
  { id: 'chalal', name: 'El espacio', em: '🚀', keys: ['espacio', 'cosmos', 'estrellas', 'sistema solar', 'planetas', 'astronomía', 'universo'], items: [
    'Sol|la estrella en el centro del sistema solar|☀️', 'Luna|ilumina la noche y gira alrededor de la Tierra|🌙', 'estrella|punto brillante en el cielo nocturno|⭐', 'Marte|el planeta rojo|🔴',
    'Júpiter|el planeta más grande|', 'Saturno|planeta rodeado de anillos|🪐', 'Venus|el planeta más caliente|', 'Urano|planeta verdoso que gira de costado|',
    'Neptuno|el planeta más lejano del Sol|', 'astronauta|viaja al espacio con un traje especial|👩‍🚀', 'cohete|lanza las naves al espacio|🚀', 'nave|vehículo que viaja por el espacio|',
    'satélite|gira alrededor de la Tierra y transmite señales|🛰️', 'galaxia|miles de millones de estrellas juntas|🌌', 'meteoro|piedra que arde en el aire y parece estrella fugaz|☄️', 'cometa|cuerpo de hielo con una larga cola|☄️',
    'telescopio|con él se miran las estrellas|🔭', 'órbita|el camino de un planeta alrededor del Sol|', 'gravedad|la fuerza que nos atrae al suelo|', 'atmósfera|la capa de aire que rodea la Tierra|',
    'eclipse|___ de Sol: la Luna tapa al Sol|🌒', 'cráter|hoyo redondo en la superficie de la Luna|', 'asteroide|gran roca que gira en el espacio|', 'Ramón|Ilán ___, el primer astronauta israelí|',
    'nebulosa|nube de gas y polvo en el espacio|'
  ] },
  { id: 'mada', name: 'Ciencias', em: '🔬', keys: ['ciencia', 'ciencias', 'experimentos', 'química', 'física', 'laboratorio', 'ciencia y tecnología'], items: [
    'átomo|la partícula diminuta de la que todo está hecho|⚛️', 'molécula|varios átomos unidos|', 'oxígeno|el gas que respiramos|', 'hidrógeno|el gas más liviano|',
    'carbono|elemento presente en todo ser vivo|', 'imán|atrae el hierro|🧲', 'electricidad|corre por los cables y enciende la lámpara|⚡', 'fuerza|un empujón o un tirón|',
    'energía|la capacidad de hacer un trabajo|🔋', 'laboratorio|allí se hacen experimentos|🥼', 'experimento|en él se pone a prueba una hipótesis|🧪', 'hipótesis|suposición científica que se comprueba|',
    'microscopio|agranda las cosas muy pequeñas|🔬', 'célula|la unidad más pequeña de los seres vivos|', 'bacteria|ser diminuto que solo se ve con microscopio|🦠', 'planta|fabrica su alimento con la luz del sol|🌱',
    'vapor|agua en estado gaseoso|', 'hielo|agua en estado sólido|🧊', 'ebullición|cuando el agua llega a cien grados|', 'termómetro|mide la temperatura|🌡️',
    'masa|la cantidad de materia de un cuerpo|', 'volumen|el espacio que ocupa un cuerpo|', 'luz|viaja más rápido que todo|💡', 'sonido|onda que llega a los oídos|🔊',
    'conductor|material que transmite la electricidad|', 'probeta|tubo de vidrio para experimentos|🧪'
  ] },
  { id: 'aretz', name: 'La Tierra de Israel', em: '🗺️', keys: ['eretz israel', 'israel', 'ciudades', 'ciudades israelíes', 'lugares del país', 'geografía', 'patria'], items: [
    'Jerusalén|la capital de Israel|', 'Haifa|ciudad sobre el Carmel, con un puerto|⚓', 'Eilat|la ciudad del sur, a orillas del mar Rojo|🐠', 'Tiberíades|ciudad a orillas del lago Kinéret|',
    'Tzfat|la ciudad de los cabalistas, en la Galilea|', 'Néguev|el desierto del sur del país|🏜️', 'Galilea|la región verde del norte|', 'Kinéret|el gran lago de agua dulce|💧',
    'Jordán|el río que desemboca en el mar Muerto|', 'Hermón|montaña alta y nevada en invierno|🏔️', 'Carmel|montaña junto a Haifa|', 'Masada|fortaleza sobre un peñasco junto al mar Muerto|',
    'Golán|las alturas del ___, al noreste|', 'Aravá|valle árido entre el mar Muerto y Eilat|', 'Shefelá|la región entre las montañas y la costa|', 'Acre|ciudad antigua con murallas y puerto|',
    'Yafo|antiguo puerto junto a Tel Aviv|', 'Hebrón|la ciudad de la Cueva de los Patriarcas|', 'Kótel|resto del Templo, en Jerusalén|', 'Samaria|región montañosa en el centro del país|',
    'Tabor|montaña redondeada en el valle de Izreel|⛰️', 'Netania|ciudad costera en el Sharón|🏖️', 'Ramón|el gran cráter del Néguev|', 'Modiín|ciudad entre Jerusalén y Tel Aviv|',
    'Shiló|donde estaba el Tabernáculo antes de Jerusalén|'
  ] },
  { id: 'tanach', name: 'Personajes de la Biblia', em: '📜', keys: ['tanaj', 'biblia', 'personajes bíblicos', 'torá', 'jumash', 'patriarcas', 'profetas', 'bereshit', 'parashá de la semana', 'parashá'], items: [
    'Abraham|padre de la nación, salió de Jarán|', 'Sara|esposa de Abraham y madre de Itzjak|', 'Itzjak|el hijo de Abraham|', 'Rebeca|dio de beber a los camellos de Eliezer|🐪',
    'Yaacov|padre de las doce tribus|', 'Raquel|la esposa amada de Yaacov|', 'Lea|la hermana mayor de Raquel|', 'Yosef|recibió una túnica de colores|🧥',
    'Moisés|recibió la Torá en el monte Sinaí|', 'Aharón|el sumo sacerdote, hermano de Moisés|', 'Miriam|salió con panderos y danzas|🥁', 'Josué|hizo entrar al pueblo en la tierra|',
    'Débora|jueza y profetisa, se sentaba bajo una palmera|', 'Guidón|venció con trescientos guerreros|', 'Sansón|héroe cuya fuerza estaba en su cabello|💪', 'Samuel|el profeta que ungió a Saúl y a David|',
    'Saúl|el primer rey de Israel|👑', 'David|venció a Goliat y llegó a ser rey|', 'Salomón|el rey sabio que construyó el Templo|', 'Eliyahu|el profeta que subió al cielo en un torbellino|',
    'Jonás|fue tragado por un gran pez|🐋', 'Nóaj|construyó un arca antes del diluvio|🚢', 'Adán|el primer hombre|', 'Eva|la primera mujer|',
    'Rut|la moabita, bisabuela del rey David|', 'Ester|la reina de la historia de Purim|', 'Daniel|se salvó del foso de los leones|🦁', 'Jana|rezó en Shiló y tuvo un hijo|'
  ] },
  { id: 'miktzoot', name: 'Profesiones', em: '👩‍⚕️', keys: ['profesiones', 'profesión', 'oficios', 'trabajo', 'cuando sea grande'], items: [
    'médico|cura a los enfermos|👨‍⚕️', 'enfermera|cuida a los enfermos y pone inyecciones|💉', 'maestra|enseña en la escuela|👩‍🏫', 'niñera|cuida a los niños pequeños|',
    'policía|hace respetar la ley|👮', 'bombero|apaga los incendios|👨‍🚒', 'piloto|maneja aviones|👨‍✈️', 'chofer|maneja un autobús o un taxi|🚌',
    'cocinero|cocina en el restaurante|👨‍🍳', 'panadero|hace pan y pasteles|🥖', 'carpintero|hace muebles de madera|🪚', 'electricista|arregla la electricidad|💡',
    'plomero|arregla los caños y las canillas|🔧', 'peluquero|con él nos cortamos el pelo|💈', 'fotógrafo|toma fotos|📸', 'pintor|pinta cuadros|🎨',
    'cantante|canta canciones|🎤', 'agricultor|cultiva frutas y verduras|👨‍🌾', 'cartero|trae las cartas y los paquetes|📬', 'veterinario|el médico de los animales|🐕',
    'ingeniero|diseña edificios y puentes|🏗️', 'programador|escribe programas para la computadora|👨‍💻', 'juez|decide en el tribunal|⚖️', 'arquitecto|dibuja los planos de las casas|📐',
    'farmacéutico|entrega los remedios en la farmacia|💊', 'bibliotecario|trabaja en la biblioteca|📚', 'mohel|hace el brit milá a los bebés|', 'soldado|protege el país|🪖'
  ] },
  { id: 'sport', name: 'Deportes', em: '⚽', keys: ['deporte', 'deportes', 'fútbol', 'juegos de pelota', 'juegos olímpicos', 'educación física'], items: [
    'fútbol|se patea la pelota para marcar goles|⚽', 'básquet|se lanza la pelota a la canasta|🏀', 'tenis|se golpea la pelota con una raqueta sobre la red|🎾', 'natación|deporte que se practica en la pileta|🏊',
    'carrera|el deporte de las piernas veloces|🏃', 'ciclismo|se anda pedaleando|🚴', 'vóleibol|se pasa la pelota con las manos sobre la red|🏐', 'gimnasia|saltos, volteretas y flexibilidad|🤸',
    'karate|arte marcial japonés|🥋', 'gol|se anota al meter la pelota en el arco|🥅', 'árbitro|toca el silbato y hace cumplir las reglas|', 'entrenador|instruye al equipo|',
    'equipo|los jugadores que juegan juntos|', 'medalla|se recibe por el primer, segundo o tercer puesto|🏅', 'copa|el premio del equipo ganador|🏆', 'olimpiadas|competencia mundial cada cuatro años|',
    'cancha|sobre ella se juega|', 'pelota|redonda y que rebota|', 'maratón|carrera muy larga|', 'ajedrez|juego de pensar con rey y reina|♟️',
    'esquí|se desliza sobre la nieve|⛷️', 'surf|se desliza sobre las olas con una tabla|🏄', 'silbato|el árbitro sopla en él|', 'estadio|gran cancha con muchos asientos|🏟️',
    'hinchas|animan al equipo|📣', 'jugador|juega en un equipo|'
  ] },
  { id: 'tachbura', name: 'Transportes', em: '🚗', keys: ['transporte', 'transportes', 'medios de transporte', 'vehículos', 'auto', 'autos', 'seguridad vial'], items: [
    'auto|se viaja en él por la calle|🚗', 'autobús|lleva muchos pasajeros y para en las paradas|🚌', 'tren|corre sobre rieles|🚆', 'avión|vuela por el cielo|✈️',
    'barco|navega por el mar|🚢', 'bote|flota en el lago, con remos|🚣', 'moto|dos ruedas y un motor|🏍️', 'bicicleta|se anda pedaleando|🚲',
    'camión|lleva cargas pesadas|🚚', 'taxi|se paga al chofer para que nos lleve|🚕', 'ambulancia|corre hacia el hospital|🚑', 'helicóptero|vuela con aspas sobre la cabeza|🚁',
    'tractor|el vehículo fuerte del agricultor|🚜', 'carretera|por ella se viaja|🛣️', 'semáforo|rojo, amarillo y verde|🚦', 'volante|se gira para cambiar de dirección|',
    'rueda|redonda, gira|🛞', 'combustible|se carga en la estación|⛽', 'parada|allí se espera el autobús|🚏', 'puerto|allí atracan los barcos|⚓',
    'monopatín|se impulsa con el pie o con un motor eléctrico|🛴', 'teleférico|cabina que sube a la montaña por un cable|🚡', 'cinturón|se abrocha en cada viaje|', 'pasajero|va sentado en el vehículo y no maneja|',
    'cruce|___ peatonal: las franjas blancas|🚸', 'casco|se usa en la cabeza al andar en bici|⛑️'
  ] },
  { id: 'choref', name: 'Invierno y clima', em: '🌧️', keys: ['invierno', 'clima', 'el tiempo', 'estaciones', 'las estaciones', 'lluvia', 'otoño'], items: [
    'lluvia|gotas que caen de las nubes|🌧️', 'nieve|blanca y fría, con ella se hace un muñeco|❄️', 'nube|blanca o gris en el cielo|☁️', 'relámpago|destello de luz en la tormenta|⚡',
    'trueno|el ruido que sigue al relámpago|', 'arcoíris|aparece tras la lluvia, con siete colores|🌈', 'viento|sopla y hace volar las hojas|💨', 'tormenta|lluvia fuerte con viento|⛈️',
    'paraguas|nos protege de la lluvia|☂️', 'botas|calzado alto para los charcos|👢', 'charco|agua en la vereda después de llover|', 'abrigo|se usa cuando hace frío|🧥',
    'guantes|calientan las manos|🧤', 'bufanda|se enrolla en el cuello|🧣', 'calefacción|calienta la casa|', 'granizo|bolitas de hielo que caen del cielo|',
    'niebla|nube baja que no deja ver bien|🌫️', 'frío|lo contrario del calor|🥶', 'sopa|plato caliente de los días de invierno|🍲', 'invierno|la estación fría|',
    'otoño|la estación en que caen las hojas|🍂', 'primavera|la estación en que brotan las flores|🌷', 'verano|la estación calurosa|', 'grados|sirven para medir la temperatura|🌡️',
    'manta|nos tapa por la noche|'
  ] },
  { id: 'kayitz', name: 'Verano y vacaciones', em: '🏖️', keys: ['verano', 'vacaciones', 'vacaciones de verano', 'descanso', 'mar', 'colonia de vacaciones', 'playa'], items: [
    'mar|allí vamos a nadar|🌊', 'arena|con ella se hacen castillos en la playa|🏖️', 'sol|fuerte y caliente en verano|☀️', 'helado|postre frío y rico|🍦',
    'sandía|la fruta roja del verano|🍉', 'sombrero|protege la cabeza del sol|👒', 'lentes|los ___ de sol protegen los ojos|🕶️', 'toalla|sirve para secarse después del mar|',
    'pileta|allí se nada|🏊', 'protector|el ___ solar se unta antes de tomar sol|🧴', 'flotadores|ayudan a los pequeños a flotar|', 'vacaciones|las ___ de la escuela|',
    'colonia|actividades para niños en las vacaciones|', 'excursión|se sale con mochila y agua|🎒', 'carpa|se duerme en ella al aire libre|⛺', 'medusa|criatura marina que pica|🪼',
    'caracol|su concha se encuentra en la playa|🐚', 'olas|rompen en la playa|', 'balde|se llena de arena y agua|🪣', 'paleta|helado en un palito|',
    'ventilador|gira y refresca|', 'climatizador|enfría la casa|❄️', 'picnic|comida al aire libre, sobre una manta|🧺', 'salvavidas|vigila a los bañistas en la playa|🛟'
  ] },
  { id: 'beitsefer', name: 'Escuela', em: '🏫', keys: ['escuela', 'colegio', 'escuela primaria', 'regreso a clases', 'aula', 'clase', 'útiles escolares'], items: [
    'mochila|bolsa que se lleva en la espalda|🎒', 'cuaderno|en él se escriben las tareas|📓', 'lápiz|se escribe con él y se puede borrar|✏️', 'goma|borra lo escrito a lápiz|',
    'regla|con ella se traza una línea recta|📏', 'sacapuntas|deja el lápiz afilado|', 'estuche|allí se guardan los lápices|', 'pizarrón|el maestro escribe en él|',
    'aula|allí aprendemos juntos|🏫', 'recreo|el tiempo para jugar entre clases|', 'timbre|anuncia el fin del recreo|🔔', 'examen|comprueba lo que aprendimos|📝',
    'nota|se recibe después del examen|', 'lección|___ de matemática, ___ de inglés|', 'directora|la responsable de toda la escuela|', 'patio|allí se juega en el recreo|',
    'biblioteca|allí se piden libros prestados|📚', 'boletín|se recibe al final del semestre|📜', 'tijera|sirve para cortar el papel|✂️', 'pegamento|pega el papel con el papel|',
    'marcadores|con ellos se colorean los dibujos|🖍️', 'matemática|allí se aprende a sumar y multiplicar|➕', 'alumno|estudia en la escuela|🧑‍🎓', 'computadora|en ella se escribe y se busca información|💻',
    'compás|con él se traza un círculo|'
  ] },
  { id: 'muzika', name: 'Música e instrumentos', em: '🎵', keys: ['música', 'instrumentos musicales', 'tocar música', 'canciones'], items: [
    'guitarra|instrumento de seis cuerdas|🎸', 'piano|tiene teclas blancas y negras|🎹', 'violín|se toca con un arco|🎻', 'tambor|se golpea con palillos|🥁',
    'flauta|instrumento de viento con agujeros|🪈', 'trompeta|instrumento de viento de metal y sonido fuerte|🎺', 'saxofón|instrumento de viento curvo, de metal|🎷', 'arpa|el instrumento que tocaba el rey David|',
    'orquesta|muchos músicos juntos|', 'director|se para frente a la orquesta con una batuta|', 'coro|un grupo de cantantes|', 'cantante|canta canciones|🎤',
    'canción|tiene estrofas y estribillo|🎶', 'estribillo|la parte que se repite en la canción|', 'melodía|la música de la canción|', 'notas|con ellas se escribe la música|🎼',
    'cuerda|hilo tensado de la guitarra|', 'ritmo|el latido de la canción|', 'micrófono|amplifica la voz|🎙️', 'acordeón|instrumento con fuelle y teclas|🪗',
    'triángulo|instrumento de percusión de tres lados|🔺', 'platillos|dos discos de metal que se chocan|', 'concierto|el cantante sube al escenario y canta|', 'escenario|allí se está durante el concierto|',
    'shofar|instrumento de viento hecho de un cuerno de carnero|📯'
  ] },
  { id: 'yomhuledet', name: 'Cumpleaños y fiesta', em: '🎂', keys: ['cumpleaños', 'feliz cumpleaños', 'fiesta', 'fiesta de cumpleaños', 'bar mitzvá', 'bat mitzvá', 'evento'], items: [
    'pastel|se le ponen velas|🎂', 'velas|se soplan pidiendo un deseo|🕯️', 'globos|se inflan para decorar|🎈', 'regalo|envuelto en papel de colores|🎁',
    'sorpresa|algo que no esperábamos|🎉', 'deseo|se pide al soplar las velas|🌟', 'tarjeta|en ella se escribe una felicitación|💌', 'sombrero|el ___ de fiesta puntiagudo|🥳',
    'baile|nos movemos al ritmo de la música|💃', 'amigos|se los invita a la fiesta|👫', 'invitación|se envía antes de la fiesta|✉️', 'chocolate|golosina marrón y dulce|🍫',
    'caramelos|dulces de colores|🍬', 'adornos|guirnaldas y colores en la pared|', 'corona|se le pone al niño que cumple años|👑', 'foto|nos sacamos una de recuerdo|📷',
    'canciones|"Feliz cumpleaños" y otras ___|🎶', 'silla|en ella se levanta al que cumple años|🪑', 'edad|la cantidad de años que tenemos|', 'juegos|___ en grupo en la fiesta|',
    'pizza|triángulos con queso|🍕', 'alegría|lo que se siente en la fiesta|😊', 'pirotecnia|luces de colores en el cielo|🎆', 'golosinas|chocolate, caramelos y chicles|🍭'
  ] },
  { id: 'en-chayot', name: 'Inglés: animales', em: '🐶', en: 1, keys: ['animales en inglés', 'inglés animales', 'animals', 'english animals'], items: [
    'CAT|gato|🐱', 'DOG|perro|🐶', 'LION|león|🦁', 'TIGER|tigre|🐯', 'ELEPHANT|elefante|🐘', 'MONKEY|mono|🐒', 'HORSE|caballo|🐴', 'COW|vaca|🐄',
    'SHEEP|oveja|🐑', 'BIRD|pájaro|🐦', 'FISH|pez|🐟', 'RABBIT|conejo|🐰', 'BEAR|oso|🐻', 'WOLF|lobo|🐺', 'FOX|zorro|🦊', 'ZEBRA|cebra|🦓',
    'GIRAFFE|jirafa|🦒', 'MOUSE|ratón|🐭', 'DUCK|pato|🦆', 'FROG|rana|🐸', 'SNAKE|serpiente|🐍', 'TURTLE|tortuga|🐢', 'BEE|abeja|🐝', 'BUTTERFLY|mariposa|🦋',
    'OWL|búho|🦉', 'CAMEL|camello|🐪', 'DOLPHIN|delfín|🐬', 'SHARK|tiburón|🦈', 'PENGUIN|pingüino|🐧', 'CHICKEN|gallina|🐔'
  ] },
  { id: 'en-basic', name: 'Inglés: primeras palabras', em: '🔤', en: 1, keys: ['inglés', 'english', 'palabras en inglés', 'vocabulario en inglés', 'colores en inglés', 'inglés para niños'], items: [
    'RED|rojo|🔴', 'BLUE|azul|🔵', 'GREEN|verde|🟢', 'YELLOW|amarillo|🟡', 'BLACK|negro|⚫', 'WHITE|blanco|⚪', 'ORANGE|naranja|🟠', 'PINK|rosa|🩷',
    'PURPLE|morado|🟣', 'BROWN|marrón|🟤', 'BOOK|libro|📕', 'PENCIL|lápiz|✏️', 'SCHOOL|escuela|🏫', 'TEACHER|maestra|👩‍🏫', 'FRIEND|amigo|🤝', 'MOTHER|mamá|👩',
    'FATHER|papá|👨', 'SISTER|hermana|👧', 'BROTHER|hermano|👦', 'HOUSE|casa|🏠', 'WATER|agua|💧', 'APPLE|manzana|🍎', 'BREAD|pan|🍞', 'HAPPY|feliz|😊',
    'BIG|grande|', 'SMALL|pequeño|', 'SUN|sol|☀️', 'MOON|luna|🌙', 'TABLE|mesa|', 'CHAIR|silla|🪑', 'BALL|pelota|⚽', 'TREE|árbol|🌳'
  ] }
];
