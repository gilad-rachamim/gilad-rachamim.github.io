/* מאגר שאלות למחולל החידונים (limudim/kahoot). שורה = נושא|רמה|שאלה|תשובה נכונה|שגויה|שגויה|שגויה
   רמה: 1 קל, 2 בינוני, 3 מאתגר. שאלה עד 95 תווים, תשובה עד 60 (מגבלות Kahoot). */
window.KAHOOT_TOPICS = [
  { g: 'Fiestas y fechas', items: [
    ['rh', 'Rosh Hashaná', '🍎'], ['yk', 'Yom Kipur', '🕊'], ['sukkot', 'Sucot y Simjat Torá', '🌿'],
    ['chanuka', 'Janucá', '🕎'], ['tubishvat', 'Tu BiShvat', '🌳'], ['purim', 'Purim', '🎭'],
    ['pesach', 'Pésaj', '🍷'], ['omer', 'La cuenta del Ómer y Lag BaOmer', '🔥'], ['shavuot', 'Shavuot', '⛰'],
    ['tzomot', 'Tishá BeAv y los ayunos', '🕯'], ['shabbat', 'Shabat', '🕯']
  ] },
  { g: 'La tierra de Israel', items: [
    ['eretz', 'La tierra de Israel', '🗺'], ['yerushalayim', 'Jerusalén', '🏛'], ['atzmaut', 'Día de la Independencia y sionismo', '✡']
  ] },
  { g: 'Torá y Tanaj', items: [
    ['bereshit', 'El libro de Génesis', '📜'], ['shemot', 'Moisés y la salida de Egipto', '🌊'], ['navi', 'Profetas y reyes', '👑']
  ] },
  { g: 'Preceptos', items: [
    ['brachot', 'Bendiciones y preceptos', '🙏']
  ] }
];

window.KAHOOT_BANK = `
rh|1|¿En qué mes hebreo cae Rosh Hashaná?|Tishrei|Nisán|Elul|Jeshván
rh|1|¿Cuántos días dura Rosh Hashaná en la Tierra de Israel?|Dos días|Un día|Tres días|Siete días
rh|1|¿Qué se come en Rosh Hashaná para tener un año dulce?|Manzana con miel|Matzá|Latkes|Orejas de Hamán
rh|1|¿Qué instrumento se toca en Rosh Hashaná?|El shofar|La trompeta|La flauta|El tambor
rh|1|¿En qué mes se toca el shofar cada mañana antes de Rosh Hashaná?|Elul|Adar|Tevet|Siván
rh|2|¿Cómo se llama la costumbre de ir a una fuente de agua en Rosh Hashaná?|Tashlij|Kaparot|Hakafot|La quema del jametz
rh|2|¿Cuáles son los tres sonidos del shofar?|Tekiá, Shevarim, Teruá|Tekiá, repique, eco|Voz, relámpago, trueno|Canto, melodía, música
rh|2|¿Qué son los «simanim» (señales) de la noche de Rosh Hashaná?|Alimentos que se comen como buen augurio|Carteles en la sinagoga|Rezos especiales|Regalos para los niños
rh|2|¿Qué son los «diez días de arrepentimiento»?|Los días de Rosh Hashaná a Yom Kipur|Diez días antes de Pésaj|Diez días después de Sucot|Diez días del mes de Elul
rh|3|¿Qué relato se lee en la Torá el segundo día de Rosh Hashaná?|El sacrificio de Isaac (akedá)|La creación del mundo|La apertura del mar|La entrega de la Torá
rh|3|Según la tradición, ¿qué fue creado en Rosh Hashaná?|El primer ser humano|La luz|El mar|Las estrellas
rh|3|¿La plegaria de quién se lee en la haftará de Rosh Hashaná?|Ana (Janá)|Sara|Raquel|Rut
yk|1|¿En qué fecha cae Yom Kipur?|10 de Tishrei|1 de Tishrei|15 de Tishrei|10 de Tevet
yk|1|¿Cuánto dura el ayuno de Yom Kipur?|Unas 25 horas|12 horas|48 horas|6 horas
yk|1|¿Qué significa la palabra «Kipur»?|Expiación, perdón de los pecados|Limpieza de la casa|Gran alegría|Un ayuno público
yk|1|¿Con qué termina Yom Kipur en la sinagoga?|El toque del shofar|El encendido de velas|La lectura de la Meguilá|El agitar del lulav
yk|2|¿Cómo se llama el último rezo de Yom Kipur?|Neilá|Musaf|Kol Nidrei|Havdalá
yk|2|¿Qué libro del Tanaj se lee en Minjá de Yom Kipur?|Jonás|Rut|Ester|Lamentaciones
yk|2|¿De qué color se acostumbra vestir en Yom Kipur?|Blanco|Negro|Azul|Rojo
yk|2|¿Qué calzado está prohibido usar en Yom Kipur?|Zapato de cuero|Zapato de tela|Zapato de goma|Zapato de plástico
yk|2|¿Qué hay que hacer antes de Yom Kipur si herimos a un amigo?|Pedirle perdón|Donar a la sinagoga|Ayunar un día más|Basta con rezar
yk|3|¿Quién entraba al Santo de los Santos en Yom Kipur en tiempos del Templo?|El Sumo Sacerdote|El rey|El profeta|Todos los levitas
yk|3|¿Qué se dice en voz alta tras el «Shemá Israel» solo en Yom Kipur?|ברוך שם כבוד מלכותו לעולם ועד|אין כאלוקינו|אדון עולם|ה' מלך ה' מלך
sukkot|1|¿Cuántas especies se toman en Sucot?|Cuatro|Tres|Siete|Dos
sukkot|1|¿Cuántos días se habita en la sucá?|Siete|Ocho|Tres|Diez
sukkot|1|¿Qué se celebra en Simjat Torá?|Terminar la Torá y volver a empezarla|La entrega de la Torá|Escribir un rollo de Torá|La inauguración del Templo
sukkot|1|¿Cuál de estos no es una de las cuatro especies?|El higo|El etrog|El mirto|El sauce
sukkot|2|¿Qué especie tiene a la vez sabor y aroma?|El etrog|El sauce|El mirto|El lulav
sukkot|2|¿De qué debe estar hecho el techo de la sucá (sejaj)?|De plantas que crecieron de la tierra|Una lona de plástico|Chapa|Tela de colores
sukkot|2|¿Cómo se llaman los invitados que se convidan cada día a la sucá?|Ushpizín|Querubines|Guardianes|Mensajeros
sukkot|2|¿Cuántas hakafot (vueltas) se dan en Simjat Torá?|Siete|Cuatro|Diez|Tres
sukkot|2|¿En qué fecha comienza Sucot?|15 de Tishrei|15 de Nisán|10 de Tishrei|25 de Kislev
sukkot|2|¿En recuerdo de qué se habita en la sucá?|Las cabañas que habitamos en el desierto|La destrucción del Templo|El milagro del frasco de aceite|El maná que cayó en el desierto
sukkot|3|¿Qué se hace con las ramas de sauce en Hoshaná Rabá?|Se golpean contra el suelo|Se queman|Se cuelgan en la sucá|Se guardan para Pésaj
sukkot|3|¿Qué Meguilá se acostumbra leer en Sucot?|Eclesiastés|Rut|Cantar de los Cantares|Ester
sukkot|3|¿Qué otro nombre da la Torá a Sucot?|Fiesta de la Recolección|Fiesta de la Siega|Fiesta de la Primavera|Fiesta de las Primicias
chanuka|1|¿Cuántos días dura Janucá?|Ocho|Siete|Diez|Tres
chanuka|1|¿En qué fecha comienza Janucá?|25 de Kislev|14 de Adar|15 de Shevat|1 de Tevet
chanuka|1|¿Cómo se llama la vela con la que se encienden las demás?|Shamash|Sirviente|Luminaria|Líder
chanuka|1|¿Qué comida frita en aceite se come en Janucá?|Sufganiyot (donas)|Orejas de Hamán|Matzá|Karpás
chanuka|1|¿Qué letras tiene una perinola en la Tierra de Israel?|נ ג ה פ|נ ג ה ש|א ב ג ד|ש מ ח ה
chanuka|2|¿Contra quién lucharon los macabeos?|Los griegos|Los romanos|Los babilonios|Los persas
chanuka|2|¿Quién fue el padre de la familia de los jasmoneos?|Matitiahu|Yehudá|Yojanán|Shimón
chanuka|2|¿Cuál fue el milagro del frasco de aceite?|Aceite para un día ardió ocho días|El frasco se llenó solo|Se hallaron cien frascos|El aceite nunca se acabó
chanuka|2|Según la halajá, ¿dónde se coloca la janukiá?|Junto a la puerta o ventana, para difundir el milagro|En el dormitorio|En la cocina|En el sótano
chanuka|3|¿Cuántas velas se encienden en todo Janucá, sin contar el shamash?|36|44|8|28
chanuka|3|¿Qué rezo se agrega en Janucá en la plegaria y en el Birkat Hamazón?|Al Hanisim|Yaalé Veyavó|Anenu|Avinu Malkenu
chanuka|3|¿Qué significa el nombre «Janucá»?|La reinauguración del altar y del Templo|El encendido de velas|La victoria en la guerra|La fiesta de la luz
tubishvat|1|¿Qué se celebra en Tu BiShvat?|El Año Nuevo de los árboles|El Año Nuevo de los reyes|El Año Nuevo de los años|El Día de la Independencia
tubishvat|1|¿Qué se acostumbra hacer en Tu BiShvat?|Plantar árboles|Construir una sucá|Leer una Meguilá|Encender velas
tubishvat|1|¿Cuántas son las «siete especies»?|Siete|Cinco|Cuatro|Diez
tubishvat|1|¿En qué estación cae Tu BiShvat?|Invierno|Primavera|Verano|Otoño
tubishvat|2|¿Cuál de estos no es una de las siete especies?|La manzana|La granada|La aceituna|El higo
tubishvat|2|¿Cuál de estos es una de las siete especies?|La cebada|El arroz|La manzana|La pera
tubishvat|2|¿Cuál es la costumbre de la noche de Tu BiShvat?|Un séder de Tu BiShvat con frutas|Leer la Hagadá|Las hakafot|Tashlij
tubishvat|3|¿Por qué es importante Tu BiShvat en la halajá?|Inicia el año del diezmo de los frutos del árbol|En él empieza el año de shmitá|En él se llevan las primicias|En él empieza la siega
purim|1|¿Qué Meguilá se lee en Purim?|La Meguilá de Ester|La Meguilá de Rut|La Meguilá de Lamentaciones|El Cantar de los Cantares
purim|1|¿Quién era el malvado en la Meguilá de Ester?|Hamán|Asuero|Mardoqueo|Jarboná
purim|1|¿Qué se envía a los amigos en Purim?|Mishlóaj manot (regalos de comida)|Velas|Las cuatro especies|Matzot
purim|1|¿Qué reina salvó al pueblo de Israel?|Ester|Vashti|Débora|Rut
purim|1|¿Qué comida triangular se come en Purim?|Orejas de Hamán|Sufganiyot|Latkes|Jalá
purim|2|¿Cuáles son las cuatro mitzvot de Purim?|Meguilá, envíos de comida, dones a pobres, banquete|Meguilá, shofar, sucá, matzá|Rezo, ayuno, caridad, velas|Envíos de comida, velas, Halel, Tashlij
purim|2|¿En qué fecha cae Purim en la mayoría de los lugares?|14 de Adar|15 de Adar|13 de Adar|25 de Kislev
purim|2|¿Qué se celebra en Jerusalén el 15 de Adar?|Shushán Purim|El ayuno de Ester|Purim Katán|Lag BaOmer
purim|2|¿Cómo se llamaba la capital de Asuero?|Susa (Shushán)|Babilonia|Nínive|Jerusalén
purim|2|¿Qué significa la palabra «Pur»?|Sorteo (suerte)|Fiesta|Rey|Alegría
purim|2|¿Quién no se postró ante Hamán?|Mardoqueo|Asuero|Zeresh|Todos los siervos del rey
purim|3|¿Cuántos hijos tenía Hamán?|Diez|Siete|Doce|Tres
purim|3|¿Qué ayuno precede a Purim?|El ayuno de Ester|El ayuno de Guedaliá|El 10 de Tevet|Tishá BeAv
pesach|1|¿En qué fecha es la noche del Séder?|15 de Nisán|15 de Tishrei|14 de Adar|6 de Siván
pesach|1|¿Qué se come en Pésaj en lugar de pan?|Matzá|Pan pita|Un panecillo|Pastel
pesach|1|¿Cuántas copas de vino se beben la noche del Séder?|Cuatro|Tres|Siete|Dos
pesach|1|¿Cuántas plagas envió Dios sobre Egipto?|Diez|Siete|Doce|Cinco
pesach|1|¿Quién suele preguntar el «Má Nishtaná»?|El niño más pequeño|El abuelo|El rabino|El invitado
pesach|2|¿Cuál fue la última plaga?|La muerte de los primogénitos|La langosta|La oscuridad|El granizo
pesach|2|¿Qué nos recuerda el maror (hierba amarga)?|La amargura de la esclavitud en Egipto|El maná en el desierto|La apertura del Mar Rojo|La alegría de la fiesta
pesach|2|¿Qué nos recuerda el jaroset?|El barro con que construimos en Egipto|El maná en el desierto|La sangre de las plagas|La miel de la Tierra de Israel
pesach|2|¿Qué se hace la mañana antes de Pésaj con el jametz que queda?|Se quema|Se come en el Séder|Se esconde|Se guarda para Shavuot
pesach|2|¿Cuántos hijos se mencionan en la Hagadá?|Cuatro|Tres|Dos|Siete
pesach|2|¿Quién sacó a Moisés del Nilo?|La hija del faraón|Miriam|Yojeved|Tziporá
pesach|2|¿Qué mar se abrió para los hijos de Israel?|El Mar Rojo|El Mar Muerto|El mar Mediterráneo|El mar de Galilea
pesach|3|¿Cómo se llama la matzá que se come al final de la cena?|Afikomán|Korej|Karpás|Zeroá
pesach|3|¿Qué canto al final de la Hagadá habla de un cabrito, un gato y un perro?|Jad Gadiá|Ejad Mi Yodea|Dayenu|Adir Hu
omer|1|¿Cuántos días del Ómer se cuentan?|49|50|40|7
omer|1|¿Qué se enciende en Lag BaOmer?|Fogatas|Janukiot|Velas de Shabat|Linternas
omer|2|¿Desde qué fiesta hasta cuál se cuenta el Ómer?|De Pésaj a Shavuot|De Sucot a Janucá|De Purim a Pésaj|De Shavuot a Tishá BeAv
omer|2|¿A la tumba de quién se sube en Merón en Lag BaOmer?|Rabí Shimón bar Yojai|Rabí Akiva|Maimónides|El rey David
omer|2|¿Los alumnos de quién murieron en los días del Ómer?|Rabí Akiva|Rabí Shimón|Hilel el Anciano|Moisés
omer|3|¿Qué era la ofrenda del Ómer en tiempos del Templo?|Una oblación de harina de cebada|Un cordero en holocausto|Dos panes de trigo|Vino para libación
omer|3|¿Cuánto vale ל"ג en guematría?|33|30|3|13
omer|3|¿Qué libro de Cabalá se atribuye a Rabí Shimón bar Yojai?|El Zóhar|Mishné Torá|Shulján Aruj|El Kuzarí
shavuot|1|¿Qué recibieron los hijos de Israel en Shavuot?|La Torá|El maná|La Tierra de Israel|El Tabernáculo
shavuot|1|¿En qué monte se entregó la Torá?|El monte Sinaí|El monte del Templo|El monte Carmelo|El monte Nebo
shavuot|1|¿Qué alimentos se acostumbra comer en Shavuot?|Comidas lácteas|Sufganiyot|Matzot|Manzana con miel
shavuot|1|¿Cuántos mandamientos se entregaron en el monte Sinaí?|Diez|Siete|Doce|Trece
shavuot|2|¿Qué Meguilá se lee en Shavuot?|Rut|Ester|Eclesiastés|Lamentaciones
shavuot|2|¿Qué se lleva al Templo a partir de Shavuot?|Las primicias (bikurim)|Las cuatro especies|El sacrificio de Pésaj|El medio siclo
shavuot|2|¿En qué fecha cae Shavuot?|6 de Siván|15 de Nisán|1 de Elul|9 de Av
shavuot|2|¿Qué se acostumbra hacer la noche de Shavuot?|Estudiar Torá toda la noche|Sentarse en la sucá|Encender una fogata|Tocar el shofar
shavuot|2|¿Cómo se llamaba la suegra de Rut?|Noemí|Orpá|Miriam|Ana
shavuot|3|¿Qué famoso rey desciende de Rut la moabita?|El rey David|El rey Saúl|Josué hijo de Nun|El rey Ezequías
shavuot|3|¿Qué otro nombre da la Torá a Shavuot?|Fiesta de la Siega|Fiesta de la Recolección|Fiesta de las Matzot|Fiesta de las Luces
tzomot|1|¿Qué se recuerda en Tishá BeAv?|La destrucción del Templo|La salida de Egipto|La entrega de la Torá|El milagro de Janucá
tzomot|2|¿Qué Meguilá se lee en Tishá BeAv?|Lamentaciones (Eijá)|Ester|Rut|Eclesiastés
tzomot|2|¿Cuántos Templos fueron destruidos en Tishá BeAv?|Dos|Uno|Tres|Ninguno
tzomot|2|¿Qué ayuno marca el comienzo del sitio de Jerusalén?|El 10 de Tevet|El ayuno de Guedaliá|El ayuno de Ester|Tishá BeAv
tzomot|2|¿Cómo se llaman las semanas entre el 17 de Tamuz y Tishá BeAv?|Bein Hametzarim (las tres semanas)|Los días temibles|La cuenta del Ómer|Los días de Selijot
tzomot|2|¿La muerte de quién se llora en el ayuno de Guedaliá?|Guedaliá hijo de Ajikam|El profeta Jeremías|El rey Sedequías|Ezra el Escriba
tzomot|2|¿Qué hicieron los espías, que causó el llanto de Tishá BeAv?|Hablar mal de la Tierra de Israel|Adorar al becerro de oro|Luchar contra Amalek|Huir a Egipto
tzomot|3|¿Qué imperio destruyó el Segundo Templo?|Roma|Babilonia|Grecia|Persia
tzomot|3|¿Qué imperio destruyó el Primer Templo?|Babilonia|Roma|Grecia|Asiria
tzomot|3|¿Qué día de alegría cae seis días después de Tishá BeAv?|Tu BeAv|Tu BiShvat|Lag BaOmer|Rosh Jódesh Elul
shabbat|1|¿Cuántas velas, como mínimo, se acostumbra encender al entrar Shabat?|Dos|Una|Siete|Tres
shabbat|1|¿Sobre qué se recita el kidush la noche del viernes?|Una copa de vino|Un vaso de agua|Un vaso de leche|Una porción de pastel
shabbat|1|¿Cuántas jalot se ponen en una comida de Shabat?|Dos|Una|Tres|Cuatro
shabbat|1|¿Cómo se llama la ceremonia de despedida del Shabat?|Havdalá|Kidush|Birkat Hamazón|Kabalat Shabat
shabbat|1|¿En qué día de la Creación descansó Dios?|El séptimo|El sexto|El primero|El tercero
shabbat|2|¿En recuerdo de qué se ponen dos jalot?|La doble porción de maná del viernes|Los dos Templos|Los dos primeros patriarcas|Tener suficiente para invitados
shabbat|2|En la havdalá, ¿qué se bendice además del vino y la vela?|Especias aromáticas (besamim)|El pan|El agua|La sal
shabbat|2|Según la Mishná, ¿cuántas labores principales se prohíben en Shabat?|39|36|40|18
shabbat|2|¿Qué canto de Kabalat Shabat llama «novia» al Shabat?|Lejá Dodí|Adón Olam|Éshet Jáyil|Yedid Néfesh
shabbat|3|¿Qué permite el eruv en Shabat?|Cargar objetos dentro del área cercada|Cocinar en Shabat|Andar en auto|Encender la luz
shabbat|3|¿Con qué palabras abre el mandamiento del Shabat en las dos versiones de los Diez Mandamientos?|זכור ושמור|קדש ושבות|נוח ושבות|כבד ואהוב
eretz|1|¿Cuál es el gran río de la Tierra de Israel?|El Jordán|El Nilo|El Éufrates|El Yarkón
eretz|1|¿Cuál es el lugar más bajo del mundo en tierra firme?|El Mar Muerto|El mar de Galilea|Eilat|El valle de Jezreel
eretz|1|¿En qué ciudad está la Cueva de Majpelá?|Hebrón|Belén|Safed|Siquem
eretz|1|¿Cuál es el lago de agua dulce más grande de Israel?|El mar de Galilea|El Mar Muerto|El Mar Rojo|El lago Hula
eretz|2|¿Qué ciudad conquistaron primero los hijos de Israel en la Tierra?|Jericó|Hai|Hebrón|Jerusalén
eretz|2|¿Cuál de estos no está sepultado en la Cueva de Majpelá?|Nuestra matriarca Raquel|Abraham|Sara|Isaac
eretz|2|¿Dónde está sepultada nuestra matriarca Raquel?|En el camino a Belén|En Hebrón|En Jerusalén|En Tiberíades
eretz|2|¿Cuál es el monte más alto bajo control de Israel?|El monte Hermón|El monte Merón|El monte Tabor|El monte Carmelo
eretz|2|¿Qué ciudad se llama la «ciudad de los cabalistas»?|Safed|Tiberíades|Hebrón|Jerusalén
eretz|2|¿En qué monte se enfrentó Elías a los profetas de Baal?|El monte Carmelo|El monte Sinaí|El monte Tabor|El monte Guerizim
eretz|2|¿Qué tribu no recibió una porción de la Tierra?|Leví|Judá|Dan|Aser
eretz|2|¿Desde qué monte vio Moisés la Tierra antes de morir?|El monte Nebo|El monte Sinaí|El monte de los Olivos|El monte Merón
eretz|3|¿Qué significa «una tierra que mana leche y miel»?|Una tierra fértil y bendita|Una tierra con muchas vacas|Una tierra muy calurosa|Una tierra muy grande
eretz|3|¿Qué se hace con la tierra en el año de shmitá?|No se siembra ni se trabaja|Se siembra dos veces|Se llevan sus primicias|Se vende
yerushalayim|1|¿Cómo se llama el muro que queda del monte del Templo, donde se reza?|El Muro Occidental (Kótel)|La tumba de David|La Torre de David|La Puerta de Jaffa
yerushalayim|1|¿Quién construyó el Primer Templo?|El rey Salomón|El rey David|Herodes|Ezra el Escriba
yerushalayim|1|¿Qué se dice al final de la noche del Séder?|לשנה הבאה בירושלים הבנויה|שנה טובה ומתוקה|חג שמח|שבת שלום
yerushalayim|2|¿Quién conquistó Jerusalén y la hizo capital?|El rey David|El rey Saúl|Josué|El rey Salomón
yerushalayim|2|¿En qué monte se construyó el Templo?|El monte Moriá|El monte de los Olivos|El monte Scopus|El monte Carmelo
yerushalayim|2|¿Quién amplió y embelleció mucho el Segundo Templo?|Herodes|Nehemías|Judá Macabeo|Ciro
yerushalayim|2|¿En qué año se reunificó Jerusalén?|1967|1948|1973|1956
yerushalayim|2|¿Cuántas veces al año se peregrinaba a Jerusalén?|Tres|Una|Siete|Cuatro
yerushalayim|3|¿Qué rey persa permitió reconstruir el Templo?|Ciro|Asuero|Nabucodonosor|Tito
yerushalayim|3|¿Cómo se llama el antiguo manantial de Jerusalén?|El manantial de Guijón|Ein Guedi|Beerseba|El manantial de Jarod
atzmaut|1|¿En qué fecha hebrea es el Día de la Independencia?|5 de Iyar|5 de Nisán|14 de Nisán|28 de Iyar
atzmaut|1|¿Quién proclamó la creación del Estado de Israel?|David Ben-Gurión|Theodor Herzl|Jaim Weizmann|Menajem Beguin
atzmaut|1|¿En qué año se creó el Estado de Israel?|1948|1967|1917|1897
atzmaut|1|¿Qué aparece en el centro de la bandera de Israel?|Una estrella de David|Una menorá|Una corona|Un león
atzmaut|2|¿Quién es llamado el «visionario del Estado»?|Theodor Herzl|David Ben-Gurión|Zeev Jabotinsky|Golda Meir
atzmaut|2|¿Cómo se llama el himno nacional de Israel?|Hatikvá|Jerusalén de oro|Hava Naguila|Aní Maamín
atzmaut|2|¿Qué aparece en el escudo del Estado?|Una menorá y dos ramas de olivo|Una estrella de David y una espada|Un león y una corona|Las Tablas de la Alianza
atzmaut|2|¿En qué fecha es el Día de Jerusalén?|28 de Iyar|5 de Iyar|9 de Av|27 de Nisán
atzmaut|2|¿Qué día cae el día anterior al Día de la Independencia?|Día del Recuerdo de los soldados caídos de Israel|El Día del Holocausto|El Día de Jerusalén|Lag BaOmer
atzmaut|3|¿En qué ciudad se celebró el Primer Congreso Sionista?|Basilea|Viena|París|Londres
atzmaut|3|¿En qué ciudad se proclamó el Estado?|Tel Aviv|Jerusalén|Haifa|Rejovot
bereshit|1|¿En cuántos días creó Dios el mundo?|Seis|Siete|Cuatro|Diez
bereshit|1|¿Quién fue el primer ser humano?|Adán|Noé|Abraham|Caín
bereshit|1|¿Quién construyó el arca?|Noé|Moisés|Abraham|Jacob
bereshit|1|¿Cuántos hijos varones tuvo Jacob?|Doce|Diez|Siete|Tres
bereshit|2|¿Qué vio Jacob en su sueño en Bet El?|Una escalera con ángeles que suben y bajan|Siete vacas|Gavillas que se inclinan|El sol y la luna
bereshit|2|¿Quiénes vendieron a José?|Sus hermanos|Su padre|Potifar|El faraón
bereshit|2|¿Cuál fue el nuevo nombre de Jacob?|Israel|Abraham|Judá|Edom
bereshit|2|¿Quién fue la esposa de Isaac?|Rebeca|Raquel|Lea|Sara
bereshit|2|¿Qué le dio Jacob a José que despertó los celos de sus hermanos?|Una túnica de colores|Un anillo de oro|Una espada|Un camello
bereshit|2|¿Quién interpretó los sueños del faraón?|José|Moisés|Daniel|Jacob
bereshit|2|¿Cuál fue la señal de que no habría otro diluvio?|El arcoíris en la nube|Una paloma|Una estrella|Un rayo
bereshit|3|¿Qué prometió Dios a Abraham en el pacto entre las partes?|La Tierra a su descendencia|Que sería rey|Que viviría doscientos años|Que no habría diluvio
bereshit|3|¿Qué hermano propuso vender a José en vez de matarlo?|Judá|Rubén|Simeón|Benjamín
bereshit|3|¿Qué edad tenía Abraham cuando nació Isaac?|100|90|75|120
shemot|1|¿Quién sacó a los hijos de Israel de Egipto?|Moisés|Josué|Aarón|José
shemot|1|¿Qué cayó del cielo para los hijos de Israel en el desierto?|El maná|Pan|Uvas|Nieve
shemot|1|¿Cuántos años anduvieron los hijos de Israel por el desierto?|Cuarenta|Siete|Veinte|Cien
shemot|1|¿Cuántos libros tiene la Torá?|Cinco|Tres|Siete|Diez
shemot|2|¿Qué vio Moisés cuando Dios se le reveló por primera vez?|Una zarza ardiente|Una columna de nube|Un arcoíris en la nube|Un ángel con una espada
shemot|2|¿Qué hicieron los hijos de Israel cuando Moisés tardaba en el monte?|Un becerro de oro|La torre de Babel|Volvieron a Egipto|Construyeron el Tabernáculo
shemot|2|¿Cómo se llamaba el hermano de Moisés?|Aarón|Jetro|Josué|Caleb
shemot|2|¿Qué hizo Moisés con las Tablas cuando vio el becerro?|Las rompió|Las escondió|Se las dio a Aarón|Las enterró
shemot|2|¿Quién fue el suegro de Moisés?|Jetro|Labán|Balaam|El faraón
shemot|2|¿Qué estaba escrito en las Tablas?|Los Diez Mandamientos|Los nombres de las tribus|El libro de Génesis|El cántico del mar
shemot|2|¿Cómo se llamaba el santuario que llevaban consigo en el desierto?|El Tabernáculo (Mishkán)|El Hejal|La bamá (lugar alto)|La sucá
shemot|3|¿Quién salió a danzar con las mujeres tras la apertura del mar?|Miriam|Débora|Yojeved|Tziporá
shemot|3|¿Quién comandó la guerra contra Amalek en Refidim?|Josué|Caleb|Aarón|Jur
navi|1|¿Quién fue el primer rey de Israel?|Saúl|David|Salomón|Samuel
navi|1|¿A quién venció David con una piedra de su honda?|Goliat|Saúl|Absalón|Senaquerib
navi|2|¿Qué profeta ungió a Saúl y a David?|Samuel|Natán|Elías|Isaías
navi|2|¿Qué profeta subió al cielo en un torbellino?|Elías|Eliseo|Jonás|Jeremías
navi|2|¿Qué profetisa y jueza se sentaba bajo una palmera?|Débora|Juldá|Yael|Miriam
navi|2|¿Qué se tragó al profeta Jonás?|Un gran pez|Un león|Una serpiente|Un águila
navi|2|¿Quién guio al pueblo tras la muerte de Moisés?|Josué|Caleb|Aarón|Gedeón
navi|2|¿Qué pidió Salomón a Dios en su sueño?|Sabiduría y un corazón que escucha|Muchas riquezas|Victoria sobre sus enemigos|Larga vida
navi|2|Este héroe bíblico tenía la fuerza en el cabello. ¿Quién es?|Sansón|Gedeón|David|Jefté
navi|2|¿Cuántos salmos tiene el libro de los Salmos?|150|120|100|613
navi|3|¿A qué ciudad fue enviado Jonás a advertir a sus habitantes?|Nínive|Babilonia|Tiro|Tarsis
navi|3|¿En cuántos reinos se dividió el pueblo tras la muerte de Salomón?|Dos|Tres|Cuatro|Doce
navi|3|¿Qué rey destruyó el Primer Templo?|Nabucodonosor|Tito|Ciro|Antíoco
navi|3|¿Qué profeta vio huesos secos que volvían a la vida?|Ezequiel|Isaías|Jeremías|Oseas
navi|3|¿Cuántos libros tiene el Tanaj según la cuenta tradicional?|24|39|12|50
brachot|1|¿Qué bendición se dice sobre una manzana?|בורא פרי העץ|בורא פרי האדמה|המוציא לחם מן הארץ|שהכל נהיה בדברו
brachot|1|¿Qué bendición se dice sobre el pan?|המוציא לחם מן הארץ|בורא מיני מזונות|בורא פרי העץ|שהכל נהיה בדברו
brachot|1|¿Qué bendición se dice sobre el agua?|שהכל נהיה בדברו|בורא פרי הגפן|בורא פרי העץ|בורא מיני מזונות
brachot|1|¿Qué se fija en la puerta de la casa y contiene versículos?|La mezuzá|Los tefilín|Los tzitzit|El parojet (cortina)
brachot|2|¿Qué bendición se dice sobre un plátano?|בורא פרי האדמה|בורא פרי העץ|שהכל נהיה בדברו|בורא מיני מזונות
brachot|2|¿Qué bendición se dice sobre un pastel?|בורא מיני מזונות|המוציא לחם מן הארץ|שהכל נהיה בדברו|בורא פרי האדמה
brachot|2|¿Qué bendición se dice la primera vez en una fiesta o sobre un fruto nuevo?|Shehejeyanu|Hagomel|Hatov Vehametiv|Sheasá Nisim
brachot|2|¿De qué lado de la puerta se fija la mezuzá?|A la derecha al entrar|A la izquierda al entrar|En medio del dintel|En el suelo
brachot|2|¿Cuántos tzitzit (flecos) tiene un talit?|Cuatro|Dos|Ocho|Seis
brachot|2|¿Qué bendición se dice después de comer pan?|Birkat Hamazón|La bendición «tres en una»|Boré Nefashot|La havdalá
brachot|3|¿Qué pasajes están escritos en una mezuzá?|Shemá Israel y Vehayá im shamoa|Los Diez Mandamientos|El cántico del mar|La bendición de los cohanim
brachot|3|¿Cuántas bendiciones tiene hoy la plegaria del Shemoné Esré?|19|18|7|13
brachot|3|¿Qué mandamiento promete larga vida?|כבד את אביך ואת אמך|לא תגנוב|זכור את יום השבת|לא תרצח
`;
