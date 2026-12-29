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
  ["מענה רך ישיב חמה","d","Provérbios 15, 1","Proverbs_15.1"],
  ["לב שמח ייטיב גהה","s","Provérbios 17, 22","Proverbs_17.22"],
  ["בכל עת אהב הרע, ואח לצרה יולד","c","Provérbios 17, 17","Proverbs_17.17"],
  ["מות וחיים ביד לשון","d","Provérbios 18, 21","Proverbs_18.21"],
  ["כי שבע יפול צדיק וקם","t","Provérbios 24, 16","Proverbs_24.16"],
  ["חנך לנער על פי דרכו","f","Provérbios 22, 6","Proverbs_22.6"],
  ["נבחר שם מעשר רב","m","Provérbios 22, 1","Proverbs_22.1"],
  ["בטח אל ה' בכל לבך, ואל בינתך אל תשען","e","Provérbios 3, 5","Proverbs_3.5"],
  ["בכל דרכיך דעהו, והוא יישר ארחתיך","e","Provérbios 3, 6","Proverbs_3.6"],
  ["לך אל נמלה עצל, ראה דרכיה וחכם","a","Provérbios 6, 6","Proverbs_6.6"],
  ["ראשית חכמה קנה חכמה","l","Provérbios 4, 7","Proverbs_4.7"],
  ["מכל משמר נצר לבך, כי ממנו תוצאות חיים","m","Provérbios 4, 23","Proverbs_4.23"],
  ["שמע בני מוסר אביך, ואל תטש תורת אמך","f","Provérbios 1, 8","Proverbs_1.8"],
  ["עטרת זקנים בני בנים, ותפארת בנים אבותם","f","Provérbios 17, 6","Proverbs_17.6"],
  ["אשת חיל מי ימצא","f","Provérbios 31, 10","Proverbs_31.10"],
  ["חכמת נשים בנתה ביתה","f","Provérbios 14, 1","Proverbs_14.1"],
  ["טוב ארחת ירק ואהבה שם, משור אבוס ושנאה בו","f","Provérbios 15, 17","Proverbs_15.17"],
  ["לפני שבר גאון","m","Provérbios 16, 18","Proverbs_16.18"],
  ["טוב ארך אפים מגבור","m","Provérbios 16, 32","Proverbs_16.32"],
  ["גל אל ה' מעשיך, ויכנו מחשבתיך","e","Provérbios 16, 3","Proverbs_16.3"],
  ["דאגה בלב איש ישחנה, ודבר טוב ישמחנה","c","Provérbios 12, 25","Proverbs_12.25"],
  ["שפת אמת תכון לעד","d","Provérbios 12, 19","Proverbs_12.19"],
  ["הולך את חכמים יחכם","l","Provérbios 13, 20","Proverbs_13.20"],
  ["תוחלת ממשכה מחלה לב, ועץ חיים תאוה באה","t","Provérbios 13, 12","Proverbs_13.12"],
  ["לב שמח ייטב פנים","s","Provérbios 15, 13","Proverbs_15.13"],
  ["נפש ברכה תדשן, ומרוה גם הוא יורא","c","Provérbios 11, 25","Proverbs_11.25"],
  ["ברזל בברזל יחד, ואיש יחד פני רעהו","c","Provérbios 27, 17","Proverbs_27.17"],
  ["יהללך זר ולא פיך","m","Provérbios 27, 2","Proverbs_27.2"],
  ["שמר פיו ולשונו, שמר מצרות נפשו","d","Provérbios 21, 23","Proverbs_21.23"],
  ["לכל זמן, ועת לכל חפץ תחת השמים","t","Eclesiastes 3, 1","Ecclesiastes_3.1"],
  ["טובים השנים מן האחד","c","Eclesiastes 4, 9","Ecclesiastes_4.9"],
  ["והחוט המשלש לא במהרה ינתק","f","Eclesiastes 4, 12","Ecclesiastes_4.12"],
  ["טוב אחרית דבר מראשיתו","t","Eclesiastes 7, 8","Ecclesiastes_7.8"],
  ["שלח לחמך על פני המים, כי ברב הימים תמצאנו","c","Eclesiastes 11, 1","Ecclesiastes_11.1"],
  ["בבקר זרע את זרעך, ולערב אל תנח ידך","a","Eclesiastes 11, 6","Ecclesiastes_11.6"],
  ["טוב מלא כף נחת ממלא חפנים עמל ורעות רוח","s","Eclesiastes 4, 6","Ecclesiastes_4.6"],
  ["דברי חכמים בנחת נשמעים","d","Eclesiastes 9, 17","Ecclesiastes_9.17"],
  ["כל אשר תמצא ידך לעשות בכחך עשה","a","Eclesiastes 9, 10","Ecclesiastes_9.10"],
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
  ["צדק צדק תרדף","m","Deuteronômio 16, 20","Deuteronomy_16.20"],
  ["חזק ואמץ, אל תערץ ואל תחת","t","Josué 1, 9","Joshua_1.9"],
  ["וקוי יי יחליפו כח","t","Isaías 40, 31","Isaiah_40.31"],
  ["הגיד לך אדם מה טוב","m","Miqueias 6, 8","Micah_6.8"],
  ["כל ישראל ערבים זה בזה","c","Shevuot 39a","Shevuot_39a"],
  ["יגעתי ומצאתי, תאמין","a","Meguilá 6b","Megillah_6b"],
  ["תפסת מרובה לא תפסת, תפסת מועט תפסת","a","Yoma 80a","Yoma_80a"],
  ["גם זו לטובה","e","Taanit 21a","Taanit_21a"],
  ["כל דעביד רחמנא לטב עביד","e","Berachot 60b","Berakhot_60b"],
  ["ומתלמידי יותר מכולן","l","Taanit 7a","Taanit_7a"],
  ["דעלך סני לחברך לא תעביד","c","Shabat 31a","Shabbat_31a"],
  ["או חברותא או מיתותא","c","Taanit 23a","Taanit_23a"],
  ["יותר ממה שהעגל רוצה לינק פרה רוצה להניק","f","Pessachim 112a","Pesachim_112a"],
  ["טוב שם משמן טוב","m","Eclesiastes 7, 1","Ecclesiastes_7.1"],
  ["Quem acredita que nem tudo depende dele dorme melhor à noite.","e"],
  ["Uma breve oração pela manhã muda a cor de todo o dia.","e"],
  ["Mesmo quando o caminho não está claro, pode-se dar o próximo passo com fé.","e"],
  ["Agradecer às coisas pequenas prepara o coração para receber as grandes.","e"],
  ["O esforço está em nossas mãos, e o resultado nas mãos melhores que as nossas.","e"],
  ["Nem toda porta que se fechou era necessariamente a nossa.","e"],
  ["A fé não é a ausência de perguntas, mas a decisão de seguir em frente com elas.","e"],
  ["Quem conta suas bênçãos descobre que a lista é longa.","e"],
  ["A alegria não espera que tudo se resolva: ajuda a que as coisas se resolvam.","s"],
  ["Um sorriso em casa vale mais que dez comentários.","s"],
  ["A felicidade é saber desfrutar uma xícara de chá antes que esfrie.","s"],
  ["Quem se compara aos outros perde o que tem.","s"],
  ["O descanso não é tempo perdido, é parte do trabalho.","s"],
  ["Às vezes, o momento mais bonito do dia é uma conversa sem o telefone na mão.","s"],
  ["Não deixe a alegria para o dia em que tiver tempo.","s"],
  ["Um coração sereno vê soluções que um coração tenso deixa passar.","s"],
  ["Um grande homem é aquele junto de quem os outros se sentem grandes.","m"],
  ["A honestidade se mede justamente quando ninguém está olhando.","m"],
  ["Pedir perdão não diminui, abre espaço.","m"],
  ["A humildade é conhecer a própria força sem proclamá-la.","m"],
  ["Uma boa qualidade se adquire nas pequenas ocasiões, não nos grandes discursos.","m"],
  ["Quem reconhece o próprio erro já começou a repará-lo.","m"],
  ["A raiva passa rápido, mas as palavras ditas com raiva permanecem.","m"],
  ["É melhor ter razão com calma do que aos gritos.","m"],
  ["Antes de falar de alguém, imagine que essa pessoa está atrás de você.","d"],
  ["Uma palavra gentil não custa nada e fica guardada por anos.","d"],
  ["Ouvir até o fim é um presente que poucas pessoas oferecem.","d"],
  ["Uma mensagem escrita com raiva ganha se esperar até a manhã.","d"],
  ["Nem toda verdade precisa ser dita, mas tudo o que se diz deve ser verdade.","d"],
  ["Uma pergunta sincera abre corações que um conselho apressado fecha.","d"],
  ["Um silêncio no lugar certo é uma resposta completa.","d"],
  ["Um elogio preciso vale mais que dez elogios vagos.","d"],
  ["Quem faz uma pergunta parece ingênuo por um momento e entende para a vida toda.","l"],
  ["Uma página por dia forma um livro ao final do mês.","l"],
  ["Um erro do qual se aprendeu é uma aula paga que não foi desperdiçada.","l"],
  ["Ensinar a outros é a melhor forma de descobrir o que ainda não se entendeu.","l"],
  ["A curiosidade é a chave, e a perseverança é a mão que a gira.","l"],
  ["Não há idade tardia demais para começar a aprender algo bom.","l"],
  ["A sabedoria é também saber de quem não aceitar conselhos.","l"],
  ["Um estudo breve e constante constrói mais que um grande esforço isolado.","l"],
  ["Um pequeno começo hoje vale mais que um plano perfeito para o ano que vem.","a"],
  ["Quem espera a vontade descobre que a vontade espera a ação.","a"],
  ["Uma grande montanha se sobe com passos pequenos.","a"],
  ["Uma tarefa adiada pesa mais que uma tarefa cumprida.","a"],
  ["Uma constância tranquila vence um entusiasmo barulhento.","a"],
  ["Terminar uma coisa vale mais que começar cinco.","a"],
  ["Mesmo em um dia de fraqueza é possível fazer algo pequeno.","a"],
  ["O sucesso de amanhã se prepara nos hábitos de hoje.","a"],
  ["Um verdadeiro amigo se alegra com o seu sucesso como se fosse seu.","c"],
  ["A ajuda dada sem alarde é a que mais forte se ouve no coração.","c"],
  ["Quem se lembra de perguntar como você está, e espera a resposta, está cuidando de você.","c"],
  ["Um pequeno gesto na hora certa vale mais que um grande presente atrasado.","c"],
  ["Às vezes, só é preciso alguém sentado ao seu lado em silêncio.","c"],
  ["Uma única ligação para uma pessoa sozinha pode sustentá-la por uma semana inteira.","c"],
  ["A amizade se constrói nos momentos comuns, não só nos grandes eventos.","c"],
  ["Dê às pessoas uma segunda chance; você também recebeu uma.","c"],
  ["As crianças esquecem o que dissemos, mas lembram o que sentiram perto de nós.","f"],
  ["Um lar caloroso se mede pela paciência, não pelo tamanho da sala.","f"],
  ["Uma única mesa de Shabat pode reunir uma semana inteira de dispersão.","f"],
  ["Agradeça aos seus, mesmo pelo que parece óbvio.","f"],
  ["A educação é primeiro o exemplo e depois a explicação.","f"],
  ["Os pais não precisam ser perfeitos, precisam estar presentes.","f"],
  ["A paz do lar começa com uma pequena concessão que ninguém percebe.","f"],
  ["O avô e a avó são um livro que se deve ler enquanto está aberto.","f"],
  ["Até a noite mais longa termina na luz.","t"],
  ["Um dia difícil não é uma vida difícil.","t"],
  ["É permitido descansar no caminho, desde que não se esqueça aonde se vai.","t"],
  ["Pedir ajuda é coragem, não fraqueza.","t"],
  ["O que hoje parece um fim às vezes acaba sendo um ponto de virada.","t"],
  ["Uma respiração, e depois outra, e se atravessa a onda.","t"],
  ["Você é mais forte que o pensamento que passa pela sua mente em um momento de cansaço.","t"],
  ["A esperança não precisa ser grande para sustentar você.","t"]];
  var NAMES = [["Oz","bg","m","d","Força e poder; uma palavra do versículo « יי עז לעמו יתן » (Deus dará força ao Seu povo)","Salmos 29, 11","Psalms_29.11"],
  ["Uzi","b","t","d","« Minha força »","I Crônicas 5, 31","I_Chronicles_5.31"],
  ["Uziá","b","t","d","Sua força é Deus","II Reis 15, 13","II_Kings_15.13"],
  ["Uziel","b","t","d","Minha força é Deus","Êxodo 6, 18","Exodus_6.18"],
  ["Eitan","b","t","d","Forte, firme e sólido","I Reis 5, 11","I_Kings_5.11"],
  ["Amotz","b","t","d","Da raiz א־מ־ץ, força e coragem; pai do profeta Isaías","Isaías 1, 1","Isaiah_1.1"],
  ["Amatzia","b","t","d","Deus dá valor e força","II Reis 14, 1","II_Kings_14.1"],
  ["Amtzí","b","t","d","Forte, corajoso","I Crônicas 6, 31","I_Chronicles_6.31"],
  ["Amitz","b","m","d","Corajoso, de espírito forte","Amós 2, 16","Amos_2.16"],
  ["Jizkiyá","b","t","d","Deus fortalece","II Reis 18, 1","II_Kings_18.1"],
  ["Yechezkel (Ezequiel)","b","t","d","Deus fortalecerá","Ezequiel 1, 3","Ezekiel_1.3"],
  ["Jizkí","b","t","d","Da raiz ח־ז־ק, a força","I Crônicas 8, 17","I_Chronicles_8.17"],
  ["Gavriel","b","t","d","Minha força é Deus, o homem de Deus heroico","Daniel 8, 16","Daniel_8.16"],
  ["Guéver","b","t","d","Homem forte; da mesma raiz que a coragem","I Reis 4, 19","I_Kings_4.19"],
  ["Gideão (Gedeão)","b","t","s","Pelo juiz a quem o anjo chamou de « guerreiro valente »; o nome em si vem da raiz ג־ד־ע, derrubar e subjugar","Juízes 6, 11","Judges_6.11"],
  ["Shimshon (Sansão)","b","t","s","Pelo juiz famoso por sua força; o nome em si está relacionado ao sol","Juízes 13, 24","Judges_13.24"],
  ["Boaz","b","t","s","Muitos o explicam como « bo oz », nele está a força","Rute 2, 1","Ruth_2.1"],
  ["Otniel","b","t","s","Pelo primeiro juiz, que salvou Israel; o significado do nome é incerto","Juízes 3, 9","Judges_3.9"],
  ["Arié","b","m","s","Símbolo de coragem, como na bênção “Yehudá é um filhote de leão”","Gênesis 49, 9","Genesis_49.9"],
  ["Ari","b","m","s","Leão, símbolo de coragem","Amós 3, 12","Amos_3.12"],
  ["Ariel","bg","t","s","Leão de Deus; na Bíblia, também um apelido de Jerusalém","Esdras 8, 16","Ezra_8.16"],
  ["Kfir","b","m","s","Leão jovem, “os justos estão confiantes como um leão jovem”","Provérbios 28, 1","Proverbs_28.1"],
  ["Laví","b","m","s","Leão, segundo a bênção de Yehudá","Gênesis 49, 9","Genesis_49.9"],
  ["Zeev","b","m","s","Animal corajoso e forte, segundo a bênção de Binyamín","Gênesis 49, 27","Genesis_49.27"],
  ["Tzur","b","t","s","Rocha firme; também um nome de Deus","I Crônicas 8, 30","I_Chronicles_8.30"],
  ["Tzuriel","b","t","s","Deus é minha rocha","Números 3, 35","Numbers_3.35"],
  ["Sela","b","m","s","Pedra firme na qual é possível se apoiar","Salmos 18, 3","Psalms_18.3"],
  ["Avir","b","m","d","Forte e poderoso; “o Forte de Yaakov”","Gênesis 49, 24","Genesis_49.24"],
  ["Adir","b","m","d","Grande e de grande força","Salmos 8, 2","Psalms_8.2"],
  ["Eyal","b","m","d","A força; “כגבר אין איל” significa como um homem sem força","Salmos 88, 5","Psalms_88.5"],
  ["Maoz","bg","m","d","Fortaleza e refúgio, “Deus é a fortaleza da minha vida”","Salmos 27, 1","Psalms_27.1"],
  ["Josen","bg","m","d","Estabilidade e resistência","Isaías 33, 6","Isaiah_33.6"],
  ["Yajín","b","t","s","Ele estabelecerá e firmará; nome de uma coluna do Templo junto com “Boaz”","I Reis 7, 21","I_Kings_7.21"],
  ["Najshón","b","t","s","Pelo príncipe de Yehudá, que nossos Sábios descrevem pulando primeiro no mar (Sotá 37a)","Números 1, 7","Numbers_1.7"],
  ["Avijáil","bg","t","d","Meu pai é a força; nome masculino na Bíblia, hoje também dado a meninas","Números 3, 35","Numbers_3.35"],
  ["Uzit","g","m","d","Minha força, no feminino; “Deus é minha força e meu canto”","Êxodo 15, 2","Exodus_15.2"],
  ["Eitana","g","m","d","Forte e firme, feminino de Eitan","Gênesis 49, 24","Genesis_49.24"],
  ["Otzmá","g","m","d","Grande força","Isaías 40, 29","Isaiah_40.29"],
  ["Teuzá","g","m","d","O valor de ousar","Provérbios 21, 22","Proverbs_21.22"],
  ["Amitzá","g","m","d","Corajosa; a mulher virtuosa “fortalece seus braços”","Provérbios 31, 17","Proverbs_31.17"],
  ["Gavriela","g","m","d","Minha força é Deus, feminino de Gavriel","Daniel 9, 21","Daniel_9.21"],
  ["Adira","g","m","d","Forte e sublime","Êxodo 15, 10","Exodus_15.10"],
  ["Ariela","g","m","s","Leoa de Deus, feminino de Ariel","Isaías 29, 1","Isaiah_29.1"],
  ["Leviá","g","m","s","A leoa","Ezequiel 19, 2","Ezekiel_19.2"],
  ["Tzurit","g","m","s","Da palavra tzur, rocha","Deuteronômio 32, 4","Deuteronomy_32.4"],
  ["Ayalá","g","m","s","Corça ágil e segura nas alturas; “Torna meus pés iguais aos das corças”","Salmos 18, 34","Psalms_18.34"],
  ["Devorá","g","t","s","Pela profetisa que guiou Israel “até que eu me levantei, Devorá”","Juízes 5, 7","Judges_5.7"],
  ["Yael","g","t","s","Pela mulher corajosa do cântico de Devorá","Juízes 5, 24","Judges_5.24"],
  ["Miriam","g","t","s","Pela profetisa que guiou as mulheres no canto; o significado do nome é incerto","Êxodo 15, 20","Exodus_15.20"],
  ["Ester","g","t","s","Pela rainha que disse “e se eu tiver de perecer, perecerei”","Ester 2, 7","Esther_2.7"]];
  // אין להזיז או למחוק שאלות: המספר הסידורי מקודד בקישורים ששותפו. מוסיפים רק בסוף.
  var QUIZ = [["O prato de que mais gosto",["Pizza","Milanesa com purê","Sushi","A dafina de Shabat"]],
  ["Minha bebida da manhã",["Café","Chá","Chocolate quente","Água"]],
  ["O doce ao qual me custa resistir",["Chocolate","Sorvete","Torta de queijo","Bamba e biscoitos salgados"]],
  ["A estação de que mais gosto",["O verão","O inverno","A primavera","O outono"]],
  ["A cor que me atrai",["Azul","Verde","Rosa","Preto"]],
  ["A festividade que espero",["Pessach","Sucot","Chanucá","Purim"]],
  ["O primeiro que faço de manhã",["Modé Aní","Olho o celular","Tomo alguma coisa","Aperto “adiar”"]],
  ["No meu tempo livre, adoro",["Ler","Sair para caminhar","Cozinhar ou assar","Dormir"]],
  ["As férias que eu escolheria",["O Norte e as nascentes","O mar","Jerusalém","Uma casa tranquila, sem planos"]],
  ["O animal que eu gostaria de ter",["Um cachorro","Um gato","Peixes","Nenhum animal"]],
  ["A matéria de que mais gostava na escola",["A matemática","A Bíblia","O inglês","O recreio"]],
  ["Quando fico bravo,",["Fico calado","Falo rápido","Vou me acalmar","Dou risada no minuto seguinte"]],
  ["Quando estou triste, o que me ajuda",["Uma conversa com um amigo","Ficar sozinho","A música","Algo gostoso para comer"]],
  ["No grupo do WhatsApp,",["Respondo logo","Leio sem dizer nada","Mando figurinhas","Silencio as notificações"]],
  ["A pontualidade, para mim, é",["Sempre adiantado","No minuto exato","Um pequeno atraso","Um atraso elegante"]],
  ["Meu quarto, em geral,",["Impecável","Bastante arrumado","Uma bagunça organizada","Melhor não perguntar"]],
  ["Se eu ganhar muito dinheiro, primeiro",["Poupo","Pego um avião","Dou tsedacá","Compro ou reformo uma casa"]],
  ["A qualidade que mais valorizo nos outros",["A retidão","A generosidade","O senso de humor","A paciência"]],
  ["Meu pequeno medo",["As baratas","As alturas","Falar em público","A escuridão"]],
  ["Na mesa de Shabat,",["Canto zemirot","Digo algumas palavras de Torá","Sirvo","Me concentro na comida"]],
  ["O passatempo que gostaria de desenvolver",["A música (um instrumento)","O desenho","O esporte","A fotografia"]],
  ["Um presente que me deixaria feliz",["Um livro","Uma peça de roupa","Uma experiência para compartilhar","Uma carta pessoal"]],
  ["Antes de uma prova ou tarefa importante,",["Me preparo com antecedência","Reviso na última noite","Rezo","Fico estressado"]],
  ["Numa excursão, eu sou quem",["Guio com o mapa","Levo a comida","Tiro as fotos","Pergunto quando chegamos"]],
  ["Meu humor na maior parte do tempo",["Tranquilo","Enérgico","Engraçado","Pensativo"]],
  ["O que não podem me tirar",["Meu celular","Meu café","Meu sono","Meus amigos"]],
  ["Quando me pedem um favor",["Digo que sim logo","Verifico se é possível","Digo que sim e depois vejo que não tenho tempo","Faço muitas perguntas"]],
  ["Como prefiro conversar",["Cara a cara","Por telefone","Por mensagem escrita","Por mensagem de voz"]],
  ["Na cozinha, eu sou",["Um verdadeiro chef","Capaz de fazer uma boa omelete","O ajudante que descasca","O que pede comida por delivery"]],
  ["O tempero do meu caráter",["Picante","Doce","Salgado","Um pouco de tudo"]],
  ["O livro que levaria para um lugar isolado",["Os Tehilim","Um romance","Um romance policial","Um livro de não ficção"]],
  ["O jogo de que gosto",["Jogos de tabuleiro","Jogos de bola","Quebra-cabeças","Jogos de palavras"]],
  ["No meu aniversário, quero",["Uma festa","Uma refeição em família","Uma excursão","Que não façam tanto barulho"]],
  ["Quando me perco no caminho",["Pergunto às pessoas","Abro o GPS","Sigo em frente com segurança","Ligo para casa"]],
  ["Meu horário de pico",["De manhã cedo","Meio-dia","A noite","Depois da meia-noite"]],
  ["O que me faz rir",["Jogos de palavras","As imitações","Os pequenos tombos","As histórias reais"]],
  ["Minhas compras",["Uma lista bem organizada","O que está à mão","Só as promoções","Outra pessoa se encarrega"]],
  ["Meu sono",["Uma família feliz","Minha própria empresa","Aprender e progredir","Ajudar muita gente"]],
  ["Quando me fazem um elogio",["Digo obrigado","Fico corado","Devolvo o elogio","Nego"]],
  ["O que sei fazer melhor",["Ouvir","Organizar","Fazer rir","Consertar coisas"]],
  ["A música, para mim,",["As canções que tocam a alma","Canções com ritmo","Melodias tranquilas","Melhor o silêncio"]],
  ["Antes de dormir,",["Leio o Shemá e durmo","Deslizo a tela do celular","Leio um livro","Penso no dia seguinte"]],
  ["A fruta que escolho",["A melancia","A manga","A maçã","A uva"]],
  ["Em um trabalho em grupo,",["Dirijo","Executo","Proponho ideias","Animo"]],
  ["Se tenho uma hora tranquila",["Durmo","Organizo","Ligo para um amigo","Aprendo algo"]],
  ["O que me faz perder a calma",["O barulho","Os atrasos","A bagunça","As promessas não cumpridas"]],
  ["Poupo principalmente para",["Uma moradia","Uma viagem","Uma comemoração em família","Um dia de chuva"]],
  ["A amizade, para mim, é acima de tudo",["A lealdade","Se divertir","Saber ouvir","A ajuda nos momentos difíceis"]]];

  var TOPICS = { e: 'Fé e confiança', s: 'Alegria e serenidade', m: 'Boas qualidades', d: 'Palavra e silêncio', l: 'Estudo e sabedoria', a: 'Ação e perseverança', c: 'Amizade e bondade', f: 'Lar e família', t: 'Esperança nos momentos difíceis' };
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
    return r === 1 ? 'Perfeito! Você lê mentes.' : r >= 0.7 ? 'Amigos próximos: se conhecem muito bem.' : r >= 0.4 ? 'Nada mal, e tem do que falar.' : 'Está na hora de sentar juntos para tomar algo quente.';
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
    a.remove(); done(b, ok ? 'Copiado ✓' : 'Não foi possível copiar; selecione e copie à mão');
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
        var a = el('a', 'Fonte: ' + q[2], 'gold'); a.href = 'https://www.sefaria.org.il/' + q[3] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener'; src.appendChild(a);
      } else src.appendChild(document.createTextNode('Frase original do site'));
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
    $('daily').addEventListener('click', function () { show(today(), 'A frase do dia'); used('daily'); });
    $('copy').addEventListener('click', function () { copy(quoteText(cur), this); });
    $('share').addEventListener('click', function () { share(quoteText(cur) + '\n' + SITE + location.pathname); });
    $('image').addEventListener('click', image);
    show(today(), 'A frase do dia');
  }

  function koach() {
    var f = { sex: '', era: '', kind: '', letter: '' }, shown = [];
    var list = $('list'), count = $('count'), letters = $('letters');
    function card(n) {
      var d = el('div', undefined, 'g46-name');
      d.appendChild(el('b', n[0]));
      d.appendChild(el('span', n[4]));
      var s = el('small', (n[1] === 'b' ? 'Menino' : n[1] === 'g' ? 'Menina' : 'Menino ou menina') + ' · ' + (n[2] === 't' ? 'Nome da Bíblia' : 'Nome moderno') + ' · ' + (n[3] === 'd' ? 'A força no próprio nome' : 'Sentido simbólico') + ' · ');
      var a = el('a', n[5], 'gold'); a.href = 'https://www.sefaria.org.il/' + n[6] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener';
      s.appendChild(a); d.appendChild(s);
      return d;
    }
    function render() {
      shown = names(f);
      count.textContent = 'Encontrados: ' + shown.length + ' nomes';
      list.textContent = '';
      shown.forEach(function (n) { list.appendChild(card(n)); });
      if (!shown.length) list.appendChild(el('p', 'Nenhum nome corresponde a todos os filtros. Remova um e tente novamente.'));
    }
    function chips(key) {
      all(key).forEach(function (b) {
        b.addEventListener('click', function () { f[key] = b.getAttribute('data-g46-' + key); press(all(key), b); render(); used(key); });
      });
    }
    var abc = [''].concat('ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('').filter(function (l) { return NAMES.some(function (n) { return n[0].charAt(0) === l; }); }));
    letters.textContent = '';
    abc.forEach(function (l) {
      var b = button(l || 'Todas as letras', function () {});
      b.setAttribute('data-g46-letter', l); b.setAttribute('aria-pressed', !l); letters.appendChild(b);
    });
    chips('sex'); chips('era'); chips('kind'); chips('letter');
    $('rand').addEventListener('click', function () {
      var p = $('pick'); p.textContent = '';
      if (!shown.length) return;
      p.appendChild(card(shown[Math.floor(Math.random() * shown.length)])); p.hidden = false; used('random');
    });
    $('copy').addEventListener('click', function () {
      copy('Nomes cujo significado evoca a força:\n' + shown.map(function (n) { return n[0] + ': ' + n[4]; }).join('\n'), this);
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
        stage.appendChild(el('p', 'Pergunta ' + (pairs.length + 1) + ' de ' + LEN + ': responda sobre você mesmo', 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(options(q, function (a) { order.shift(); pairs.push([q, a]); ask(); }));
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Trocar de pergunta', function () { order.push(order.shift()); ask(); }));
        stage.appendChild(row);
      }
      function finish() {
        var url = SITE + location.pathname + '#q=' + encode(name, pairs);
        var msg = 'O que você sabe sobre ' + (cleanName(name) || 'mí') + '? Responda meu questionário:\n' + url;
        stage.appendChild(el('p', 'O questionário está pronto! Envie o link para seus amigos.', 'g46-out'));
        var input = el('input', undefined, 'g46-in g46-link'); input.readOnly = true; input.value = url; input.dir = 'ltr';
        input.setAttribute('aria-label', 'O link do questionário'); input.addEventListener('focus', function () { input.select(); });
        stage.appendChild(input);
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Enviar para os amigos', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('Copiar o link', function () { copy(url, this); }));
        row.appendChild(button('Teste você mesmo', function () { play(decode(encode(name, pairs))); }));
        row.appendChild(button('Novo questionário', function () { create(true); }));
        stage.appendChild(row);
        used('create');
      }
      reset(focus);
      stage.appendChild(el('p', 'Seus amigos te conhecem bem? Digite um nome, responda ' + LEN + ' perguntas e obtenha um link.', 'g46-note'));
      var label = el('label', 'Qual é o seu nome? (opcional)', 'g46-f');
      var input = el('input', undefined, 'g46-in'); input.maxLength = 20; input.placeholder = 'Por exemplo: Noa'; input.autocomplete = 'off';
      label.appendChild(input); stage.appendChild(label);
      var row = el('div', undefined, 'g46-btns');
      row.appendChild(button('Começar a criar um questionário', function () { name = input.value; ask(); used('start'); }, 'g46-main'));
      stage.appendChild(row);
      var ex = el('div', undefined, 'g46-ex');
      ex.appendChild(el('p', 'Ficou assim: ' + QUIZ[0][0]));
      var w = el('div', undefined, 'g46-opts');
      QUIZ[0][1].forEach(function (o, i) { w.appendChild(el('span', o + (i === 3 ? ' ✓' : ''))); });
      ex.appendChild(w); stage.appendChild(ex);
    }
    function play(quiz) {
      var given = [], who = quiz.name || 'a pessoa que te enviou o link';
      function ask() {
        reset(true);
        if (given.length === quiz.pairs.length) return end();
        var q = quiz.pairs[given.length][0];
        stage.appendChild(el('p', 'O que você sabe sobre ' + who + '? Pergunta ' + (given.length + 1) + ' de ' + quiz.pairs.length, 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(el('p', 'Qual é a resposta de ' + who + '?', 'g46-note'));
        stage.appendChild(options(q, function (a) { given.push(a); ask(); }));
      }
      function end() {
        var s = score(quiz.pairs, given), n = quiz.pairs.length;
        stage.appendChild(el('p', 'Sua pontuação: ' + s + ' de ' + n + ' (' + Math.round(s / n * 100) + '%)', 'g46-out'));
        stage.appendChild(el('p', verdict(s, n), 'g46-note'));
        var ol = el('ol', undefined, 'g46-review');
        quiz.pairs.forEach(function (p, i) {
          var li = el('li');
          li.appendChild(el('b', QUIZ[p[0]][0]));
          li.appendChild(el('span', (given[i] === p[1] ? '✓ Acertou: ' : '✗ Você respondeu: ' + QUIZ[p[0]][1][given[i]] + '. A resposta certa: ') + QUIZ[p[0]][1][p[1]]));
          ol.appendChild(li);
        });
        stage.appendChild(ol);
        var msg = 'Eu obtive ' + s + ' de ' + n + ' no questionário de amizade' + (quiz.name ? ' de ' + quiz.name : '') + '.\nCrie também o seu questionário: ' + SITE + location.pathname;
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Enviar a pontuação', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('Copiar a pontuação', function () { copy(msg, this); }));
        row.appendChild(button('Crie seu próprio questionário', function () { history.replaceState(null, '', location.pathname); create(true); }));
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
      stage.insertBefore(el('p', 'O link do questionário está danificado ou incompleto. Peça que reenviem o link ou crie um novo questionário.', 'g46-out'), stage.firstChild);
    }
    window.addEventListener('hashchange', function () { if (location.hash.indexOf('#q=') === 0) load(); });
    load();
  }

  var kind = box.getAttribute('data-g46');
  if (kind === 'mishpatim') mishpatim(); else if (kind === 'koach') koach(); else chidon();
})(typeof window !== 'undefined' ? window : this);
