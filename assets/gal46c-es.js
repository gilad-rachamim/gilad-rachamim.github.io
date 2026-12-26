/* גל 46, קבוצה c: משפטים לחיים, שמות של כוח, חידון חברות. ללא שרת וללא ספריות. */
(function (root) {
  'use strict';

  var QUOTES = [["איזהו חכם? הלומד מכל אדם","l","Avot 4, 1","Pirkei_Avot_4.1"],
  ["איזהו גבור? הכובש את יצרו","m","Avot 4, 1","Pirkei_Avot_4.1"],
  ["איזהו עשיר? השמח בחלקו","s","Avot 4, 1","Pirkei_Avot_4.1"],
  ["איזהו מכובד? המכבד את הבריות","c","Avot 4, 1","Pirkei_Avot_4.1"],
  ["אם אין אני לי, מי לי? וכשאני לעצמי, מה אני? ואם לא עכשיו, אימתי?","a","Avot 1, 14","Pirkei_Avot_1.14"],
  ["אמור מעט ועשה הרבה","a","Avot 1, 15","Pirkei_Avot_1.15"],
  ["והוי מקבל את כל האדם בסבר פנים יפות","c","Avot 1, 15","Pirkei_Avot_1.15"],
  ["עשה לך רב, וקנה לך חבר, והוי דן את כל האדם לכף זכות","c","Avot 1, 6","Pirkei_Avot_1.6"],
  ["על שלשה דברים העולם עומד: על התורה ועל העבודה ועל גמילות חסדים","e","Avot 1, 2","Pirkei_Avot_1.2"],
  ["יהי ביתך פתוח לרוחה","f","Avot 1, 5","Pirkei_Avot_1.5"],
  ["הוי מתלמידיו של אהרן, אוהב שלום ורודף שלום","c","Avot 1, 12","Pirkei_Avot_1.12"],
  ["ולא מצאתי לגוף טוב אלא שתיקה","d","Avot 1, 17","Pirkei_Avot_1.17"],
  ["ולא המדרש הוא העיקר, אלא המעשה","a","Avot 1, 17","Pirkei_Avot_1.17"],
  ["אל תדין את חברך עד שתגיע למקומו","c","Avot 2, 4","Pirkei_Avot_2.4"],
  ["ובמקום שאין אנשים, השתדל להיות איש","m","Avot 2, 5","Pirkei_Avot_2.5"],
  ["מרבה תורה, מרבה חיים","l","Avot 2, 7","Pirkei_Avot_2.7"],
  ["יהי ממון חברך חביב עליך כשלך","c","Avot 2, 12","Pirkei_Avot_2.12"],
  ["לא עליך המלאכה לגמור, ולא אתה בן חורין לבטל ממנה","a","Avot 2, 16","Pirkei_Avot_2.16"],
  ["סיג לחכמה, שתיקה","d","Avot 3, 13","Pirkei_Avot_3.13"],
  ["אם אין דרך ארץ, אין תורה","m","Avot 3, 17","Pirkei_Avot_3.17"],
  ["חביב אדם שנברא בצלם","e","Avot 3, 14","Pirkei_Avot_3.14"],
  ["הוי זנב לאריות, ואל תהי ראש לשועלים","m","Avot 4, 15","Pirkei_Avot_4.15"],
  ["אל תסתכל בקנקן, אלא במה שיש בו","m","Avot 4, 20","Pirkei_Avot_4.20"],
  ["הביישן למד ולא הקפדן מלמד","l","Avot 2, 5","Pirkei_Avot_2.5"],
  ["יהי כבוד חברך חביב עליך כשלך","c","Avot 2, 10","Pirkei_Avot_2.10"],
  ["לפום צערא אגרא","a","Avot 5, 23","Pirkei_Avot_5.23"],
  ["הפך בה והפך בה, דכלא בה","l","Avot 5, 22","Pirkei_Avot_5.22"],
  ["מענה רך ישיב חמה","d","Proverbios 15, 1","Proverbs_15.1"],
  ["לב שמח ייטיב גהה","s","Proverbios 17, 22","Proverbs_17.22"],
  ["בכל עת אהב הרע, ואח לצרה יולד","c","Proverbios 17, 17","Proverbs_17.17"],
  ["מות וחיים ביד לשון","d","Proverbios 18, 21","Proverbs_18.21"],
  ["כי שבע יפול צדיק וקם","t","Proverbios 24, 16","Proverbs_24.16"],
  ["חנך לנער על פי דרכו","f","Proverbios 22, 6","Proverbs_22.6"],
  ["נבחר שם מעשר רב","m","Proverbios 22, 1","Proverbs_22.1"],
  ["בטח אל ה' בכל לבך, ואל בינתך אל תשען","e","Proverbios 3, 5","Proverbs_3.5"],
  ["בכל דרכיך דעהו, והוא יישר ארחתיך","e","Proverbios 3, 6","Proverbs_3.6"],
  ["לך אל נמלה עצל, ראה דרכיה וחכם","a","Proverbios 6, 6","Proverbs_6.6"],
  ["ראשית חכמה קנה חכמה","l","Proverbios 4, 7","Proverbs_4.7"],
  ["מכל משמר נצר לבך, כי ממנו תוצאות חיים","m","Proverbios 4, 23","Proverbs_4.23"],
  ["שמע בני מוסר אביך, ואל תטש תורת אמך","f","Proverbios 1, 8","Proverbs_1.8"],
  ["עטרת זקנים בני בנים, ותפארת בנים אבותם","f","Proverbios 17, 6","Proverbs_17.6"],
  ["אשת חיל מי ימצא","f","Proverbios 31, 10","Proverbs_31.10"],
  ["חכמת נשים בנתה ביתה","f","Proverbios 14, 1","Proverbs_14.1"],
  ["טוב ארחת ירק ואהבה שם, משור אבוס ושנאה בו","f","Proverbios 15, 17","Proverbs_15.17"],
  ["לפני שבר גאון","m","Proverbios 16, 18","Proverbs_16.18"],
  ["טוב ארך אפים מגבור","m","Proverbios 16, 32","Proverbs_16.32"],
  ["גל אל ה' מעשיך, ויכנו מחשבתיך","e","Proverbios 16, 3","Proverbs_16.3"],
  ["דאגה בלב איש ישחנה, ודבר טוב ישמחנה","c","Proverbios 12, 25","Proverbs_12.25"],
  ["שפת אמת תכון לעד","d","Proverbios 12, 19","Proverbs_12.19"],
  ["הולך את חכמים יחכם","l","Proverbios 13, 20","Proverbs_13.20"],
  ["תוחלת ממשכה מחלה לב, ועץ חיים תאוה באה","t","Proverbios 13, 12","Proverbs_13.12"],
  ["לב שמח ייטב פנים","s","Proverbios 15, 13","Proverbs_15.13"],
  ["נפש ברכה תדשן, ומרוה גם הוא יורא","c","Proverbios 11, 25","Proverbs_11.25"],
  ["ברזל בברזל יחד, ואיש יחד פני רעהו","c","Proverbios 27, 17","Proverbs_27.17"],
  ["יהללך זר ולא פיך","m","Proverbios 27, 2","Proverbs_27.2"],
  ["שמר פיו ולשונו, שמר מצרות נפשו","d","Proverbios 21, 23","Proverbs_21.23"],
  ["לכל זמן, ועת לכל חפץ תחת השמים","t","Eclesiastés 3, 1","Ecclesiastes_3.1"],
  ["טובים השנים מן האחד","c","Eclesiastés 4, 9","Ecclesiastes_4.9"],
  ["והחוט המשלש לא במהרה ינתק","f","Eclesiastés 4, 12","Ecclesiastes_4.12"],
  ["טוב אחרית דבר מראשיתו","t","Eclesiastés 7, 8","Ecclesiastes_7.8"],
  ["שלח לחמך על פני המים, כי ברב הימים תמצאנו","c","Eclesiastés 11, 1","Ecclesiastes_11.1"],
  ["בבקר זרע את זרעך, ולערב אל תנח ידך","a","Eclesiastés 11, 6","Ecclesiastes_11.6"],
  ["טוב מלא כף נחת ממלא חפנים עמל ורעות רוח","s","Eclesiastés 4, 6","Ecclesiastes_4.6"],
  ["דברי חכמים בנחת נשמעים","d","Eclesiastés 9, 17","Ecclesiastes_9.17"],
  ["כל אשר תמצא ידך לעשות בכחך עשה","a","Eclesiastés 9, 10","Ecclesiastes_9.10"],
  ["עבדו את יי בשמחה","s","Salmos 100, 2","Psalms_100.2"],
  ["הזרעים בדמעה ברנה יקצרו","t","Salmos 126, 5","Psalms_126.5"],
  ["בערב ילין בכי ולבקר רנה","t","Salmos 30, 6","Psalms_30.6"],
  ["קוה אל יי, חזק ויאמץ לבך","t","Salmos 27, 14","Psalms_27.14"],
  ["השלך על ה' יהבך והוא יכלכלך","e","Salmos 55, 23","Psalms_55.23"],
  ["גם כי אלך בגיא צלמות לא אירא רע כי אתה עמדי","t","Salmos 23, 4","Psalms_23.4"],
  ["סור מרע ועשה טוב, בקש שלום ורדפהו","m","Salmos 34, 15","Psalms_34.15"],
  ["נצר לשונך מרע ושפתיך מדבר מרמה","d","Salmos 34, 14","Psalms_34.14"],
  ["זה היום עשה יי, נגילה ונשמחה בו","s","Salmos 118, 24","Psalms_118.24"],
  ["מן המצר קראתי יה, ענני במרחב יה","e","Salmos 118, 5","Psalms_118.5"],
  ["אשא עיני אל ההרים, מאין יבא עזרי","e","Salmos 121, 1","Psalms_121.1"],
  ["עולם חסד יבנה","c","Salmos 89, 3","Psalms_89.3"],
  ["ואהבת לרעך כמוך","c","Levítico 19, 18","Leviticus_19.18"],
  ["צדק צדק תרדף","m","Deuteronomio 16, 20","Deuteronomy_16.20"],
  ["חזק ואמץ, אל תערץ ואל תחת","t","Josué 1, 9","Joshua_1.9"],
  ["וקוי יי יחליפו כח","t","Isaías 40, 31","Isaiah_40.31"],
  ["הגיד לך אדם מה טוב","m","Miqueas 6, 8","Micah_6.8"],
  ["כל ישראל ערבים זה בזה","c","Shevuot 39a","Shevuot_39a"],
  ["יגעתי ומצאתי, תאמין","a","Meguilá 6b","Megillah_6b"],
  ["תפסת מרובה לא תפסת, תפסת מועט תפסת","a","Yoma 80a","Yoma_80a"],
  ["גם זו לטובה","e","Taanit 21a","Taanit_21a"],
  ["כל דעביד רחמנא לטב עביד","e","Berajot 60b","Berakhot_60b"],
  ["ומתלמידי יותר מכולן","l","Taanit 7a","Taanit_7a"],
  ["דעלך סני לחברך לא תעביד","c","Shabat 31a","Shabbat_31a"],
  ["או חברותא או מיתותא","c","Taanit 23a","Taanit_23a"],
  ["יותר ממה שהעגל רוצה לינק פרה רוצה להניק","f","Pesajim 112a","Pesachim_112a"],
  ["טוב שם משמן טוב","m","Eclesiastés 7, 1","Ecclesiastes_7.1"],
  ["Quien cree que no todo depende de él duerme mejor por la noche.","e"],
  ["Una breve oración por la mañana cambia el color de todo el día.","e"],
  ["Aun cuando el camino no está claro, se puede dar el siguiente paso con fe.","e"],
  ["Agradecer las cosas pequeñas prepara el corazón para recibir las grandes.","e"],
  ["El esfuerzo está en nuestras manos, y el resultado en manos mejores que las nuestras.","e"],
  ["No toda puerta que se cerró era necesariamente la nuestra.","e"],
  ["La fe no es la ausencia de preguntas, sino la decisión de seguir avanzando con ellas.","e"],
  ["Quien cuenta sus bendiciones descubre que la lista es larga.","e"],
  ["La alegría no espera a que todo se arregle: ayuda a que las cosas se arreglen.","s"],
  ["Una sonrisa en casa vale más que diez comentarios.","s"],
  ["La felicidad es saber disfrutar una taza de té antes de que se enfríe.","s"],
  ["Quien se compara con los demás pierde lo que tiene.","s"],
  ["El descanso no es tiempo perdido, es parte del trabajo.","s"],
  ["A veces, el momento más lindo del día es una conversación sin el teléfono en la mano.","s"],
  ["No deje la alegría para el día en que tenga tiempo.","s"],
  ["Un corazón sereno ve soluciones que un corazón tenso deja pasar.","s"],
  ["Un gran hombre es aquel junto a quien los demás se sienten grandes.","m"],
  ["La honestidad se mide justamente cuando nadie está mirando.","m"],
  ["Pedir perdón no empequeñece, hace espacio.","m"],
  ["La humildad es conocer la propia fuerza sin proclamarla.","m"],
  ["Una buena cualidad se adquiere en las pequeñas ocasiones, no en los grandes discursos.","m"],
  ["Quien reconoce su error ya empezó a repararlo.","m"],
  ["El enojo pasa rápido, pero las palabras dichas con enojo quedan.","m"],
  ["Es mejor tener razón con calma que a gritos.","m"],
  ["Antes de hablar de alguien, imagine que está detrás de usted.","d"],
  ["Una palabra amable no cuesta nada y se guarda durante años.","d"],
  ["Escuchar hasta el final es un regalo que pocas personas ofrecen.","d"],
  ["Un mensaje escrito con enojo gana si espera hasta la mañana.","d"],
  ["No toda verdad hay que decirla, pero todo lo que se dice debe ser verdad.","d"],
  ["Una pregunta sincera abre corazones que un consejo apresurado cierra.","d"],
  ["Un silencio en el lugar correcto es una respuesta completa.","d"],
  ["Un elogio preciso vale más que diez elogios vagos.","d"],
  ["Quien hace una pregunta parece ingenuo un momento y entiende para toda la vida.","l"],
  ["Una página por día forma un libro al final del mes.","l"],
  ["Un error del que se aprendió es una clase pagada que no se desperdició.","l"],
  ["Enseñar a otros es la mejor forma de descubrir lo que uno todavía no entendió.","l"],
  ["La curiosidad es la llave, y la perseverancia es la mano que la hace girar.","l"],
  ["No hay edad demasiado tardía para empezar a aprender algo bueno.","l"],
  ["La sabiduría es también saber de quién no tomar consejo.","l"],
  ["Un estudio breve y constante construye más que un gran esfuerzo aislado.","l"],
  ["Un pequeño comienzo hoy vale más que un plan perfecto para el año que viene.","a"],
  ["Quien espera las ganas descubre que las ganas esperan a la acción.","a"],
  ["Una gran montaña se sube con pasos pequeños.","a"],
  ["Una tarea postergada pesa más que una tarea cumplida.","a"],
  ["Una constancia tranquila vence a un entusiasmo ruidoso.","a"],
  ["Terminar una cosa vale más que empezar cinco.","a"],
  ["Incluso en un día de debilidad se puede hacer algo pequeño.","a"],
  ["El éxito de mañana se prepara en los hábitos de hoy.","a"],
  ["Un verdadero amigo se alegra de su éxito como si fuera propio.","c"],
  ["La ayuda dada sin ruido es la que más fuerte se oye en el corazón.","c"],
  ["Quien se acuerda de preguntar cómo está usted, y espera la respuesta, lo está cuidando.","c"],
  ["Un pequeño gesto a tiempo vale más que un gran regalo tarde.","c"],
  ["A veces, lo único que hace falta es alguien sentado a su lado en silencio.","c"],
  ["Una sola llamada a una persona sola puede sostenerla toda una semana.","c"],
  ["La amistad se construye en los momentos comunes, no solo en los grandes eventos.","c"],
  ["Dé a las personas una segunda oportunidad; usted también recibió una.","c"],
  ["Los niños olvidan lo que dijimos, pero recuerdan lo que sintieron cerca de nosotros.","f"],
  ["Un hogar cálido se mide por la paciencia, no por el tamaño de la sala.","f"],
  ["Una sola mesa de Shabat puede reunir toda una semana de dispersión.","f"],
  ["Dé las gracias a los suyos, incluso por lo que parece obvio.","f"],
  ["La educación es primero el ejemplo y después la explicación.","f"],
  ["Los padres no tienen que ser perfectos, tienen que estar presentes.","f"],
  ["La paz del hogar empieza con una pequeña concesión que nadie nota.","f"],
  ["El abuelo y la abuela son un libro que hay que leer mientras está abierto.","f"],
  ["Incluso la noche más larga termina en la luz.","t"],
  ["Un día difícil no es una vida difícil.","t"],
  ["Está permitido descansar en el camino, siempre que no se olvide adónde se va.","t"],
  ["Pedir ayuda es valentía, no debilidad.","t"],
  ["Lo que hoy parece un final a veces resulta ser un punto de inflexión.","t"],
  ["Una respiración, y luego otra, y se atraviesa la ola.","t"],
  ["Usted es más fuerte que el pensamiento que cruza su mente en un momento de cansancio.","t"],
  ["La esperanza no necesita ser grande para sostenerlo.","t"]];
  var NAMES = [["Oz","bg","m","d","Fuerza y poder; una palabra del versículo « יי עז לעמו יתן » (Dios dará fuerza a Su pueblo)","Salmos 29, 11","Psalms_29.11"],
  ["Uzi","b","t","d","« Mi fuerza »","I Crónicas 5, 31","I_Chronicles_5.31"],
  ["Uziá","b","t","d","Su fuerza es Dios","II Reyes 15, 13","II_Kings_15.13"],
  ["Uziel","b","t","d","Mi fuerza es Dios","Éxodo 6, 18","Exodus_6.18"],
  ["Eitán","b","t","d","Fuerte, estable y sólido","I Reyes 5, 11","I_Kings_5.11"],
  ["Amotz","b","t","d","De la raíz א־מ־ץ, fuerza y valentía; padre del profeta Isaías","Isaías 1, 1","Isaiah_1.1"],
  ["Amatzia","b","t","d","Dios da valor y fuerza","II Reyes 14, 1","II_Kings_14.1"],
  ["Amtzí","b","t","d","Fuerte, valiente","I Crónicas 6, 31","I_Chronicles_6.31"],
  ["Amitz","b","m","d","Valiente, de espíritu fuerte","Amós 2, 16","Amos_2.16"],
  ["Jizkiyá","b","t","d","Dios fortalece","II Reyes 18, 1","II_Kings_18.1"],
  ["Yejezkel (Ezequiel)","b","t","d","Dios fortalecerá","Ezequiel 1, 3","Ezekiel_1.3"],
  ["Jizkí","b","t","d","De la raíz ח־ז־ק, la fuerza","I Crónicas 8, 17","I_Chronicles_8.17"],
  ["Gavriel","b","t","d","Mi fuerza es Dios, el hombre de Dios heroico","Daniel 8, 16","Daniel_8.16"],
  ["Guéver","b","t","d","Hombre fuerte; de la misma raíz que la valentía","I Reyes 4, 19","I_Kings_4.19"],
  ["Guidón (Gedeón)","b","t","s","Por el juez al que el ángel llamó « valiente guerrero »; el nombre en sí viene de la raíz ג־ד־ע, derribar y someter","Jueces 6, 11","Judges_6.11"],
  ["Shimshón (Sansón)","b","t","s","Por el juez famoso por su fuerza; el nombre en sí está relacionado con el sol","Jueces 13, 24","Judges_13.24"],
  ["Boaz","b","t","s","Muchos lo explican « bo oz », en él la fuerza","Rut 2, 1","Ruth_2.1"],
  ["Otniel","b","t","s","Por el primer juez, que salvó a Israel; el significado del nombre es incierto","Jueces 3, 9","Judges_3.9"],
  ["Arié","b","m","s","Símbolo de valentía, como en la bendición « Yehudá es un cachorro de león »","Génesis 49, 9","Genesis_49.9"],
  ["Ari","b","m","s","León, símbolo de valentía","Amós 3, 12","Amos_3.12"],
  ["Ariel","bg","t","s","León de Dios; en la Biblia, también un sobrenombre de Jerusalén","Esdras 8, 16","Ezra_8.16"],
  ["Kfir","b","m","s","León joven, « los justos están confiados como un león joven »","Proverbios 28, 1","Proverbs_28.1"],
  ["Laví","b","m","s","León, según la bendición de Yehudá","Génesis 49, 9","Genesis_49.9"],
  ["Zeev","b","m","s","Animal valiente y fuerte, según la bendición de Binyamín","Génesis 49, 27","Genesis_49.27"],
  ["Tzur","b","t","s","Roca firme; también un nombre de Dios","I Crónicas 8, 30","I_Chronicles_8.30"],
  ["Tzuriel","b","t","s","Dios es mi roca","Números 3, 35","Numbers_3.35"],
  ["Sela","b","m","s","Piedra firme sobre la que uno puede apoyarse","Salmos 18, 3","Psalms_18.3"],
  ["Avir","b","m","d","Fuerte y poderoso; « el Fuerte de Yaakov »","Génesis 49, 24","Genesis_49.24"],
  ["Adir","b","m","d","Grande y de gran fuerza","Salmos 8, 2","Psalms_8.2"],
  ["Eyal","b","m","d","La fuerza; « כגבר אין איל » significa como un hombre sin fuerza","Salmos 88, 5","Psalms_88.5"],
  ["Maoz","bg","m","d","Fortaleza y refugio, « Dios es la fortaleza de mi vida »","Salmos 27, 1","Psalms_27.1"],
  ["Josen","bg","m","d","Estabilidad y resistencia","Isaías 33, 6","Isaiah_33.6"],
  ["Yajín","b","t","s","Él establecerá y afirmará; nombre de una columna del Templo junto a « Boaz »","I Reyes 7, 21","I_Kings_7.21"],
  ["Najshón","b","t","s","Por el príncipe de Yehudá, a quien nuestros Sabios describen saltando primero al mar (Sotá 37a)","Números 1, 7","Numbers_1.7"],
  ["Avijáil","bg","t","d","Mi padre es la fuerza; nombre de varón en la Biblia, hoy también dado a niñas","Números 3, 35","Numbers_3.35"],
  ["Uzit","g","m","d","Mi fuerza, en femenino; « Dios es mi fuerza y mi canto »","Éxodo 15, 2","Exodus_15.2"],
  ["Eitana","g","m","d","Fuerte y estable, femenino de Eitán","Génesis 49, 24","Genesis_49.24"],
  ["Otzmá","g","m","d","Gran fuerza","Isaías 40, 29","Isaiah_40.29"],
  ["Teuzá","g","m","d","El valor de atreverse","Proverbios 21, 22","Proverbs_21.22"],
  ["Amitzá","g","m","d","Valiente; la mujer virtuosa « fortalece sus brazos »","Proverbios 31, 17","Proverbs_31.17"],
  ["Gavriela","g","m","d","Mi fuerza es Dios, femenino de Gavriel","Daniel 9, 21","Daniel_9.21"],
  ["Adira","g","m","d","Fuerte y sublime","Éxodo 15, 10","Exodus_15.10"],
  ["Ariela","g","m","s","Leona de Dios, femenino de Ariel","Isaías 29, 1","Isaiah_29.1"],
  ["Leviá","g","m","s","La leona","Ezequiel 19, 2","Ezekiel_19.2"],
  ["Tzurit","g","m","s","De la palabra tzur, roca","Deuteronomio 32, 4","Deuteronomy_32.4"],
  ["Ayalá","g","m","s","Cierva ágil y segura en las alturas; « Iguala mis pies a los de las ciervas »","Salmos 18, 34","Psalms_18.34"],
  ["Devorá","g","t","s","Por la profetisa que guio a Israel « hasta que me levanté yo, Devorá »","Jueces 5, 7","Judges_5.7"],
  ["Yael","g","t","s","Por la mujer valiente del cántico de Devorá","Jueces 5, 24","Judges_5.24"],
  ["Miriam","g","t","s","Por la profetisa que guio a las mujeres en el canto; el significado del nombre es incierto","Éxodo 15, 20","Exodus_15.20"],
  ["Ester","g","t","s","Por la reina que dijo « y si he de perecer, pereceré »","Ester 2, 7","Esther_2.7"]];
  // אין להזיז או למחוק שאלות: המספר הסידורי מקודד בקישורים ששותפו. מוסיפים רק בסוף.
  var QUIZ = [["El plato que más me gusta",["Pizza","Milanesa y puré","Sushi","La dafina de Shabat"]],
  ["Mi bebida de la mañana",["Café","Té","Chocolate caliente","Agua"]],
  ["El dulce al que me cuesta resistirme",["Chocolate","Helado","Pastel de queso","Bamba y galletas saladas"]],
  ["La estación que prefiero",["El verano","El invierno","La primavera","El otoño"]],
  ["El color que me atrae",["Azul","Verde","Rosa","Negro"]],
  ["La festividad que espero",["Pésaj","Sucot","Janucá","Purim"]],
  ["Lo primero que hago por la mañana",["Modé Aní","Miro el teléfono","Tomo algo","Aprieto « posponer »"]],
  ["En mi tiempo libre me encanta",["Leer","Salir a caminar","Cocinar u hornear","Dormir"]],
  ["Las vacaciones que elegiría",["El Norte y los manantiales","El mar","Jerusalén","Una casa tranquila, sin planes"]],
  ["El animal que me gustaría tener",["Un perro","Un gato","Peces","Ningún animal"]],
  ["La materia que más me gustaba en la escuela",["Las matemáticas","La Biblia","El inglés","El recreo"]],
  ["Cuando me enojo,",["Me callo","Hablo rápido","Voy a calmarme","Me río al minuto"]],
  ["Cuando estoy triste, lo que me ayuda",["Una charla con un amigo","Estar solo","La música","Algo rico para comer"]],
  ["En el grupo de WhatsApp,",["Respondo enseguida","Leo sin decir nada","Mando stickers","Silencio las notificaciones"]],
  ["La puntualidad, para mí, es",["Siempre antes de tiempo","Al minuto justo","Un pequeño retraso","Un retraso elegante"]],
  ["Mi habitación, en general,",["Impecable","Bastante ordenada","Un montón organizado","Mejor no pregunte"]],
  ["Si gano mucho dinero, primero",["Ahorro","Me subo a un avión","Doy a tzedaká","Compro o remodelo una casa"]],
  ["La cualidad que más aprecio en los demás",["La rectitud","La generosidad","El sentido del humor","La paciencia"]],
  ["Mi pequeño miedo",["Las cucarachas","Las alturas","Hablar en público","La oscuridad"]],
  ["En la mesa de Shabat,",["Canto zemirot","Digo unas palabras de Torá","Sirvo","Me concentro en la comida"]],
  ["El pasatiempo que me gustaría desarrollar",["La música (un instrumento)","El dibujo","El deporte","La fotografía"]],
  ["Un regalo que me haría feliz",["Un libro","Una prenda de ropa","Una experiencia para compartir","Una carta personal"]],
  ["Antes de un examen o una tarea importante,",["Me preparo con anticipación","Repaso la última noche","Rezo","Me estreso"]],
  ["En una excursión, soy quien",["Guía con el mapa","Lleva la comida","Saca las fotos","Pregunta cuándo llegamos"]],
  ["Mi estado de ánimo la mayor parte del tiempo",["Tranquilo","Enérgico","Gracioso","Pensativo"]],
  ["Lo que no me pueden quitar",["Mi teléfono","Mi café","Mi sueño","Mis amigos"]],
  ["Cuando me piden un favor",["Digo que sí enseguida","Reviso si es posible","Digo que sí y luego veo que no tengo tiempo","Hago muchas preguntas"]],
  ["Cómo prefiero hablar",["Cara a cara","Por teléfono","Por mensaje escrito","Por mensaje de voz"]],
  ["En la cocina, soy",["Un verdadero chef","Capaz de hacer una buena tortilla","El ayudante que pela","El que pide comida a domicilio"]],
  ["La especia de mi carácter",["Picante","Dulce","Salado","Un poco de todo"]],
  ["El libro que llevaría a un lugar aislado",["Los Tehilim","Una novela","Una novela policial","Un libro de no ficción"]],
  ["El juego que me gusta",["Los juegos de mesa","Los juegos de pelota","Los rompecabezas","Los juegos de palabras"]],
  ["Para mi cumpleaños, quiero",["Una fiesta","Una comida en familia","Una excursión","Que no hagan tanto alboroto"]],
  ["Cuando me equivoco de camino",["Pregunto a la gente","Abro el GPS","Sigo adelante con seguridad","Llamo a casa"]],
  ["Mi hora pico",["Temprano por la mañana","Mediodía","La noche","Después de medianoche"]],
  ["Lo que me hace reír",["Los juegos de palabras","Las imitaciones","Las pequeñas caídas","Las historias reales"]],
  ["Mis compras",["Una lista bien organizada","Lo que me cae a la mano","Solo las ofertas","Otra persona se encarga"]],
  ["Mi sueño",["Una familia feliz","Mi propia empresa","Aprender y progresar","Ayudar a mucha gente"]],
  ["Cuando me hacen un cumplido",["Digo gracias","Me sonrojo","Devuelvo el cumplido","Lo niego"]],
  ["Lo que mejor sé hacer",["Escuchar","Organizar","Hacer reír","Arreglar cosas"]],
  ["La música, para mí,",["Las canciones que tocan el alma","Canciones con ritmo","Melodías tranquilas","Mejor el silencio"]],
  ["Antes de dormir,",["Leo el Shemá y me duermo","Deslizo la pantalla del teléfono","Leo un libro","Pienso en el día siguiente"]],
  ["La fruta que elijo",["La sandía","El mango","La manzana","La uva"]],
  ["En un trabajo en grupo,",["Dirijo","Ejecuto","Propongo ideas","Animo"]],
  ["Si tengo una hora tranquila",["Duermo","Ordeno","Llamo a un amigo","Aprendo algo"]],
  ["Lo que me hace perder la calma",["El ruido","Los retrasos","El desorden","Las promesas incumplidas"]],
  ["Ahorro sobre todo para",["Una vivienda","Un viaje","Una celebración familiar","Un día de lluvia"]],
  ["La amistad, para mí, es ante todo",["La lealtad","Divertirse","Saber escuchar","La ayuda en los momentos difíciles"]]];

  var TOPICS = { e: 'Fe y confianza', s: 'Alegría y serenidad', m: 'Buenas cualidades', d: 'Palabra y silencio', l: 'Estudio y sabiduría', a: 'Acción y perseverancia', c: 'Amistad y bondad', f: 'Hogar y familia', t: 'Esperanza en los momentos difíciles' };
  var SITE = 'https://hakelim.com';

  /* ---------- משפטים ---------- */
  function quoteList(topic, type) {
    return QUOTES.filter(function (q) { return (!topic || q[1] === topic) && (!type || (type === 'src') === !!q[2]); });
  }
  function daily(y, m, d, n) {
    var day = Math.round(Date.UTC(y, m - 1, d) / 864e5);
    return ((day * 37) % n + n) % n;
  }
  function quoteText(q) { return '״' + q[0] + '״' + (q[2] ? ' (' + q[2] + ')' : ''); }
  function wrap(text, max, measure) {
    var lines = [], line = '';
    text.split(' ').forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (line && measure(t) > max) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }

  /* ---------- שמות ---------- */
  function names(f) {
    return NAMES.filter(function (n) {
      return (!f.sex || n[1].indexOf(f.sex) >= 0) && (!f.era || n[2] === f.era) && (!f.kind || n[3] === f.kind) && (!f.letter || n[0].charAt(0) === f.letter);
    });
  }

  /* ---------- קידוד החידון: 1.<שאלה בבסיס 36, 2 תווים><תשובה>...<שם ב-base64url> ---------- */
  function cleanName(s) {
    return String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 20);
  }
  function encode(name, pairs) {
    var bytes = new TextEncoder().encode(cleanName(name)), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return '1.' + pairs.map(function (p) { return ('0' + p[0].toString(36)).slice(-2) + p[1]; }).join('') + '.' +
      btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(s) {
    var m = /^1\.((?:[0-9a-z]{2}[0-3]){3,20})\.([A-Za-z0-9_-]{0,120})$/.exec(String(s || ''));
    if (!m) return null;
    var pairs = [], seen = {};
    for (var i = 0; i < m[1].length; i += 3) {
      var id = parseInt(m[1].substr(i, 2), 36), a = +m[1].charAt(i + 2);
      if (!(id < QUIZ.length) || seen[id]) return null;
      seen[id] = 1; pairs.push([id, a]);
    }
    try {
      var bin = atob(m[2].replace(/-/g, '+').replace(/_/g, '/')), bytes = new Uint8Array(bin.length);
      for (var k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
      return { name: cleanName(new TextDecoder('utf-8', { fatal: true }).decode(bytes)), pairs: pairs };
    } catch (e) { return null; }
  }
  function score(pairs, given) {
    return pairs.reduce(function (n, p, i) { return n + (given[i] === p[1] ? 1 : 0); }, 0);
  }
  function verdict(s, n) {
    var r = s / n;
    return r === 1 ? '¡Perfecto! Usted lee la mente.' : r >= 0.7 ? 'Amigos cercanos: se conocen muy bien.' : r >= 0.4 ? 'Nada mal, y hay de qué hablar.' : 'Es hora de sentarse juntos a tomar algo caliente.';
  }

  var api = { QUOTES: QUOTES, NAMES: NAMES, QUIZ: QUIZ, TOPICS: TOPICS, quoteList: quoteList, daily: daily, quoteText: quoteText, wrap: wrap,
    names: names, cleanName: cleanName, encode: encode, decode: decode, score: score, verdict: verdict };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;

  var box = document.querySelector('[data-g46="mishpatim"],[data-g46="koach"],[data-g46="chidon"]');
  if (!box) return;
  // הפונקציות המקוריות של הדפדפן, שנשמרו בראש הדף לפני מקצר הקישורים של האתר: כאן שום קישור לא נשלח לשרת
  var nat = root.g46Native || {};
  function $(s) { return box.querySelector('[data-g46-' + s + ']'); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll('[data-g46-' + s + ']')); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
  function button(text, fn, cls) { var b = el('button', text, 'g46-b' + (cls ? ' ' + cls : '')); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function used(how) { try { if (root.toolUsed) root.toolUsed(document.body.getAttribute('data-tool'), { how: how }); } catch (e) {} }
  function done(b, text) {
    var old = b.g46Old || (b.g46Old = b.textContent);
    b.textContent = text; setTimeout(function () { b.textContent = old; }, 2500);
  }
  function legacy(t, b) {
    var a = el('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0';
    document.body.appendChild(a); a.select();
    var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    a.remove(); done(b, ok ? 'Copiado ✓' : 'No se pudo copiar, seleccione y copie a mano');
  }
  function copy(t, b) {
    if (nat.write) nat.write(t).then(function () { done(b, 'Copiado ✓'); }, function () { legacy(t, b); });
    else legacy(t, b);
    used('copy');
  }
  function share(t) {
    used('share');
    var wa = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(t);
    var open = function () { if (!(nat.open || root.open)(wa, '_blank')) location.href = wa; };
    if (nat.share) nat.share({ text: t }).catch(function (e) { if (!e || e.name !== 'AbortError') open(); });
    else open();
  }
  function press(list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', b === on); }); }

  function mishpatim() {
    var topic = '', type = '', cur, deck = [];
    var out = $('out'), src = $('src'), canvas = $('canvas'), dl = $('dl');
    function today() { var d = new Date(), l = quoteList('', ''); return l[daily(d.getFullYear(), d.getMonth() + 1, d.getDate(), l.length)]; }
    function show(q, label) {
      cur = q;
      out.textContent = '״' + q[0] + '״';
      src.textContent = (label ? label + ' · ' : '') + TOPICS[q[1]] + ' · ';
      if (q[2]) {
        var a = el('a', 'Fuente: ' + q[2], 'gold'); a.href = 'https://www.sefaria.org.il/' + q[3] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener'; src.appendChild(a);
      } else src.appendChild(document.createTextNode('Frase original del sitio'));
      canvas.hidden = true; dl.hidden = true;
    }
    function next() {
      if (!deck.length) deck = quoteList(topic, type).slice();
      if (deck.length > 1) deck = deck.filter(function (q) { return q !== cur; });
      var i = Math.floor(Math.random() * deck.length);
      show(deck.splice(i, 1)[0]);
    }
    function image() {
      var x = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
      var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0a3fb5'); g.addColorStop(1, '#0a7cff');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#fff'; x.fillRect(60, 60, W - 120, H - 120);
      x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle';
      var size = 96, lines;
      do {
        x.font = '800 ' + size + 'px Arial, sans-serif';
        lines = wrap(cur[0], W - 240, function (t) { return x.measureText(t).width; });
        size -= 4;
      } while (lines.length * size * 1.35 > H - 520 && size > 40);
      var lh = size * 1.4, y = H / 2 - (lines.length - 1) * lh / 2 - 30;
      x.fillStyle = '#0b1330';
      lines.forEach(function (l, i) { x.fillText(l, W / 2, y + i * lh); });
      x.fillStyle = '#0a3fb5';
      if (cur[2]) { x.font = '600 46px Arial, sans-serif'; x.fillText(cur[2], W / 2, H - 230); }
      x.font = '700 40px Arial, sans-serif'; x.fillText('hakelim.com', W / 2, H - 130);
      dl.href = canvas.toDataURL('image/png'); canvas.hidden = false; dl.hidden = false;
      used('image');
    }
    all('topic').forEach(function (b) {
      b.addEventListener('click', function () { topic = b.getAttribute('data-g46-topic'); deck = []; press(all('topic'), b); next(); used('topic'); });
    });
    all('type').forEach(function (b) {
      b.addEventListener('click', function () { type = b.getAttribute('data-g46-type'); deck = []; press(all('type'), b); next(); used('type'); });
    });
    $('next').addEventListener('click', function () { next(); used('next'); });
    $('daily').addEventListener('click', function () { show(today(), 'La frase del día'); used('daily'); });
    $('copy').addEventListener('click', function () { copy(quoteText(cur), this); });
    $('share').addEventListener('click', function () { share(quoteText(cur) + '\n' + SITE + location.pathname); });
    $('image').addEventListener('click', image);
    show(today(), 'La frase del día');
  }

  function koach() {
    var f = { sex: '', era: '', kind: '', letter: '' }, shown = [];
    var list = $('list'), count = $('count'), letters = $('letters');
    function card(n) {
      var d = el('div', undefined, 'g46-name');
      d.appendChild(el('b', n[0]));
      d.appendChild(el('span', n[4]));
      var s = el('small', (n[1] === 'b' ? 'Niño' : n[1] === 'g' ? 'Niña' : 'Niño o niña') + ' · ' + (n[2] === 't' ? 'Nombre de la Biblia' : 'Nombre moderno') + ' · ' + (n[3] === 'd' ? 'La fuerza en el propio nombre' : 'Sentido simbólico') + ' · ');
      var a = el('a', n[5], 'gold'); a.href = 'https://www.sefaria.org.il/' + n[6] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener';
      s.appendChild(a); d.appendChild(s);
      return d;
    }
    function render() {
      shown = names(f);
      count.textContent = 'Encontrados: ' + shown.length + ' nombres';
      list.textContent = '';
      shown.forEach(function (n) { list.appendChild(card(n)); });
      if (!shown.length) list.appendChild(el('p', 'Ningún nombre coincide con todos los filtros. Quite uno e inténtelo de nuevo.'));
    }
    function chips(key) {
      all(key).forEach(function (b) {
        b.addEventListener('click', function () { f[key] = b.getAttribute('data-g46-' + key); press(all(key), b); render(); used(key); });
      });
    }
    var abc = [''].concat('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').filter(function (l) { return NAMES.some(function (n) { return n[0].charAt(0) === l; }); }));
    letters.textContent = '';
    abc.forEach(function (l) {
      var b = button(l || 'Todas las letras', function () {});
      b.setAttribute('data-g46-letter', l); b.setAttribute('aria-pressed', !l); letters.appendChild(b);
    });
    chips('sex'); chips('era'); chips('kind'); chips('letter');
    $('rand').addEventListener('click', function () {
      var p = $('pick'); p.textContent = '';
      if (!shown.length) return;
      p.appendChild(card(shown[Math.floor(Math.random() * shown.length)])); p.hidden = false; used('random');
    });
    $('copy').addEventListener('click', function () {
      copy('Nombres cuyo significado evoca la fuerza:\n' + shown.map(function (n) { return n[0] + ': ' + n[4]; }).join('\n'), this);
    });
    render();
  }

  function chidon() {
    var stage = $('stage'), LEN = 10;
    function options(q, fn) {
      var w = el('div', undefined, 'g46-opts');
      QUIZ[q][1].forEach(function (o, i) { w.appendChild(button(o, function () { fn(i); })); });
      return w;
    }
    function reset(focus) {
      stage.textContent = '';
      if (focus) { stage.setAttribute('tabindex', '-1'); stage.focus({ preventScroll: true }); stage.scrollIntoView({ block: 'nearest' }); }
    }
    function create(focus) {
      var name = '', pairs = [], order = QUIZ.map(function (x, i) { return i; });
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
      function ask() {
        reset(true);
        if (pairs.length === LEN) return finish();
        var q = order[0];
        stage.appendChild(el('p', 'Pregunta ' + (pairs.length + 1) + ' de ' + LEN + ': responda sobre usted mismo', 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(options(q, function (a) { order.shift(); pairs.push([q, a]); ask(); }));
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Cambiar de pregunta', function () { order.push(order.shift()); ask(); }));
        stage.appendChild(row);
      }
      function finish() {
        var url = SITE + location.pathname + '#q=' + encode(name, pairs);
        var msg = '¿Qué sabe usted de ' + (cleanName(name) || 'mí') + '? Responda mi cuestionario:\n' + url;
        stage.appendChild(el('p', '¡El cuestionario está listo! Envíe el enlace a sus amigos.', 'g46-out'));
        var input = el('input', undefined, 'g46-in g46-link'); input.readOnly = true; input.value = url; input.dir = 'ltr';
        input.setAttribute('aria-label', 'El enlace del cuestionario'); input.addEventListener('focus', function () { input.select(); });
        stage.appendChild(input);
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Enviar a los amigos', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('Copiar el enlace', function () { copy(url, this); }));
        row.appendChild(button('Pruébelo usted mismo', function () { play(decode(encode(name, pairs))); }));
        row.appendChild(button('Nuevo cuestionario', function () { create(true); }));
        stage.appendChild(row);
        used('create');
      }
      reset(focus);
      stage.appendChild(el('p', '¿Sus amigos lo conocen bien? Escriba un nombre, responda ' + LEN + ' preguntas y obtenga un enlace.', 'g46-note'));
      var label = el('label', '¿Cómo se llama? (opcional)', 'g46-f');
      var input = el('input', undefined, 'g46-in'); input.maxLength = 20; input.placeholder = 'Por ejemplo: Noa'; input.autocomplete = 'off';
      label.appendChild(input); stage.appendChild(label);
      var row = el('div', undefined, 'g46-btns');
      row.appendChild(button('Empezar a crear un cuestionario', function () { name = input.value; ask(); used('start'); }, 'g46-main'));
      stage.appendChild(row);
      var ex = el('div', undefined, 'g46-ex');
      ex.appendChild(el('p', 'Así se ve: ' + QUIZ[0][0]));
      var w = el('div', undefined, 'g46-opts');
      QUIZ[0][1].forEach(function (o, i) { w.appendChild(el('span', o + (i === 3 ? ' ✓' : ''))); });
      ex.appendChild(w); stage.appendChild(ex);
    }
    function play(quiz) {
      var given = [], who = quiz.name || 'la persona que le envió el enlace';
      function ask() {
        reset(true);
        if (given.length === quiz.pairs.length) return end();
        var q = quiz.pairs[given.length][0];
        stage.appendChild(el('p', '¿Qué sabe usted de ' + who + '? Pregunta ' + (given.length + 1) + ' de ' + quiz.pairs.length, 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(el('p', '¿Cuál es la respuesta de ' + who + '?', 'g46-note'));
        stage.appendChild(options(q, function (a) { given.push(a); ask(); }));
      }
      function end() {
        var s = score(quiz.pairs, given), n = quiz.pairs.length;
        stage.appendChild(el('p', 'Su puntaje: ' + s + ' de ' + n + ' (' + Math.round(s / n * 100) + '%)', 'g46-out'));
        stage.appendChild(el('p', verdict(s, n), 'g46-note'));
        var ol = el('ol', undefined, 'g46-review');
        quiz.pairs.forEach(function (p, i) {
          var li = el('li');
          li.appendChild(el('b', QUIZ[p[0]][0]));
          li.appendChild(el('span', (given[i] === p[1] ? '✓ Acertó: ' : '✗ Usted respondió: ' + QUIZ[p[0]][1][given[i]] + '. La respuesta correcta: ') + QUIZ[p[0]][1][p[1]]));
          ol.appendChild(li);
        });
        stage.appendChild(ol);
        var msg = 'Obtuve ' + s + ' de ' + n + ' en el cuestionario de amistad' + (quiz.name ? ' de ' + quiz.name : '') + '.\nCree usted también su cuestionario: ' + SITE + location.pathname;
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Enviar el puntaje', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('Copiar el puntaje', function () { copy(msg, this); }));
        row.appendChild(button('Cree su propio cuestionario', function () { history.replaceState(null, '', location.pathname); create(true); }));
        stage.appendChild(row);
        used('finish');
      }
      ask();
    }
    function load() {
      var raw = history.state && history.state.g46q;
      if (location.hash.indexOf('#q=') === 0) { raw = location.hash.slice(3); history.replaceState({ g46q: raw }, '', location.pathname + location.search); }
      if (!raw) return create(false);
      var quiz = decode(raw);
      if (quiz) return play(quiz);
      create(false);
      stage.insertBefore(el('p', 'El enlace del cuestionario está dañado o incompleto. Pida que se lo vuelvan a enviar, o cree un nuevo cuestionario.', 'g46-out'), stage.firstChild);
    }
    window.addEventListener('hashchange', function () { if (location.hash.indexOf('#q=') === 0) load(); });
    load();
  }

  var kind = box.getAttribute('data-g46');
  if (kind === 'mishpatim') mishpatim(); else if (kind === 'koach') koach(); else chidon();
})(typeof window !== 'undefined' ? window : this);
