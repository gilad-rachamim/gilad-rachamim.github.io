/* גל 46, קבוצה c: משפטים לחיים, שמות של כוח, חידון חברות. ללא שרת וללא ספריות. */
(function (root) {
  'use strict';

  var QUOTES = [["Who is wise? One who learns from every person.","l","Pirkei Avot 4:1","Pirkei_Avot_4.1"],
  ["Who is mighty? One who conquers his inclination.","m","Pirkei Avot 4:1","Pirkei_Avot_4.1"],
  ["Who is rich? One who rejoices in his portion.","s","Pirkei Avot 4:1","Pirkei_Avot_4.1"],
  ["Who is honored? One who honors others.","c","Pirkei Avot 4:1","Pirkei_Avot_4.1"],
  ["If I am not for myself, who will be for me? And when I am only for myself, what am I? And if not now, when?","a","Pirkei Avot 1:14","Pirkei_Avot_1.14"],
  ["Say little and do much.","a","Pirkei Avot 1:15","Pirkei_Avot_1.15"],
  ["Receive every person with a cheerful face.","c","Pirkei Avot 1:15","Pirkei_Avot_1.15"],
  ["Make for yourself a teacher, acquire for yourself a friend, and judge every person favorably.","c","Pirkei Avot 1:6","Pirkei_Avot_1.6"],
  ["The world stands on three things: on Torah, on the service of God, and on acts of loving-kindness.","e","Pirkei Avot 1:2","Pirkei_Avot_1.2"],
  ["Let your house be wide open.","f","Pirkei Avot 1:5","Pirkei_Avot_1.5"],
  ["Be of the disciples of Aaron, loving peace and pursuing peace.","c","Pirkei Avot 1:12","Pirkei_Avot_1.12"],
  ["I have found nothing better for a person than silence.","d","Pirkei Avot 1:17","Pirkei_Avot_1.17"],
  ["Study is not the main thing, but action.","a","Pirkei Avot 1:17","Pirkei_Avot_1.17"],
  ["Do not judge your fellow until you have reached his place.","c","Pirkei Avot 2:4","Pirkei_Avot_2.4"],
  ["In a place where there are no worthy people, strive to be one.","m","Pirkei Avot 2:5","Pirkei_Avot_2.5"],
  ["The more Torah, the more life.","l","Pirkei Avot 2:7","Pirkei_Avot_2.7"],
  ["Let your fellow's money be as dear to you as your own.","c","Pirkei Avot 2:12","Pirkei_Avot_2.12"],
  ["It is not your duty to finish the work, but neither are you free to neglect it.","a","Pirkei Avot 2:16","Pirkei_Avot_2.16"],
  ["A fence around wisdom is silence.","d","Pirkei Avot 3:13","Pirkei_Avot_3.13"],
  ["Where there is no proper conduct, there is no Torah.","m","Pirkei Avot 3:17","Pirkei_Avot_3.17"],
  ["Beloved is the human being, who was created in God's image.","e","Pirkei Avot 3:14","Pirkei_Avot_3.14"],
  ["Be a tail to lions rather than a head to foxes.","m","Pirkei Avot 4:15","Pirkei_Avot_4.15"],
  ["Do not look at the jug, but at what is in it.","m","Pirkei Avot 4:20","Pirkei_Avot_4.20"],
  ["A bashful person cannot learn, and an impatient person cannot teach.","l","Pirkei Avot 2:5","Pirkei_Avot_2.5"],
  ["Let your fellow's honor be as dear to you as your own.","c","Pirkei Avot 2:10","Pirkei_Avot_2.10"],
  ["According to the effort is the reward.","a","Pirkei Avot 5:23","Pirkei_Avot_5.23"],
  ["Turn it over and turn it over, for everything is in it.","l","Pirkei Avot 5:22","Pirkei_Avot_5.22"],
  ["A soft answer turns away wrath.","d","Proverbs 15:1","Proverbs_15.1"],
  ["A joyful heart is good medicine.","s","Proverbs 17:22","Proverbs_17.22"],
  ["A friend loves at all times, and a brother is born for adversity.","c","Proverbs 17:17","Proverbs_17.17"],
  ["Death and life are in the power of the tongue.","d","Proverbs 18:21","Proverbs_18.21"],
  ["For a righteous person falls seven times and rises again.","t","Proverbs 24:16","Proverbs_24.16"],
  ["Train a child according to his way.","f","Proverbs 22:6","Proverbs_22.6"],
  ["A good name is to be chosen over great riches.","m","Proverbs 22:1","Proverbs_22.1"],
  ["Trust in the Lord with all your heart, and do not lean on your own understanding.","e","Proverbs 3:5","Proverbs_3.5"],
  ["In all your ways acknowledge Him, and He will make your paths straight.","e","Proverbs 3:6","Proverbs_3.6"],
  ["Go to the ant, you sluggard; consider her ways and be wise.","a","Proverbs 6:6","Proverbs_6.6"],
  ["The beginning of wisdom is: acquire wisdom.","l","Proverbs 4:7","Proverbs_4.7"],
  ["Guard your heart above all else, for from it flow the springs of life.","m","Proverbs 4:23","Proverbs_4.23"],
  ["Hear, my son, your father's instruction, and do not forsake your mother's teaching.","f","Proverbs 1:8","Proverbs_1.8"],
  ["Grandchildren are the crown of the aged, and the glory of children is their parents.","f","Proverbs 17:6","Proverbs_17.6"],
  ["A woman of valor, who can find?","f","Proverbs 31:10","Proverbs_31.10"],
  ["The wisdom of women builds her house.","f","Proverbs 14:1","Proverbs_14.1"],
  ["Better a meal of vegetables where there is love than a fattened ox where there is hatred.","f","Proverbs 15:17","Proverbs_15.17"],
  ["Pride goes before a fall.","m","Proverbs 16:18","Proverbs_16.18"],
  ["One who is slow to anger is better than a mighty warrior.","m","Proverbs 16:32","Proverbs_16.32"],
  ["Commit your deeds to the Lord, and your plans will be established.","e","Proverbs 16:3","Proverbs_16.3"],
  ["Worry in a person's heart weighs it down, but a good word makes it glad.","c","Proverbs 12:25","Proverbs_12.25"],
  ["Truthful lips will be established forever.","d","Proverbs 12:19","Proverbs_12.19"],
  ["One who walks with the wise will become wise.","l","Proverbs 13:20","Proverbs_13.20"],
  ["Hope deferred makes the heart sick, but a longing fulfilled is a tree of life.","t","Proverbs 13:12","Proverbs_13.12"],
  ["A joyful heart brightens the face.","s","Proverbs 15:13","Proverbs_15.13"],
  ["A generous soul will prosper, and one who refreshes others will be refreshed.","c","Proverbs 11:25","Proverbs_11.25"],
  ["Iron sharpens iron, and one person sharpens another.","c","Proverbs 27:17","Proverbs_27.17"],
  ["Let another praise you, and not your own mouth.","m","Proverbs 27:2","Proverbs_27.2"],
  ["One who guards his mouth and tongue guards himself from trouble.","d","Proverbs 21:23","Proverbs_21.23"],
  ["To everything there is a season, and a time to every purpose under heaven.","t","Ecclesiastes 3:1","Ecclesiastes_3.1"],
  ["Two are better than one.","c","Ecclesiastes 4:9","Ecclesiastes_4.9"],
  ["A threefold cord is not quickly broken.","f","Ecclesiastes 4:12","Ecclesiastes_4.12"],
  ["The end of a thing is better than its beginning.","t","Ecclesiastes 7:8","Ecclesiastes_7.8"],
  ["Cast your bread upon the waters, for after many days you will find it.","c","Ecclesiastes 11:1","Ecclesiastes_11.1"],
  ["Sow your seed in the morning, and do not let your hand rest in the evening.","a","Ecclesiastes 11:6","Ecclesiastes_11.6"],
  ["Better one handful with tranquility than two handfuls with toil and striving after wind.","s","Ecclesiastes 4:6","Ecclesiastes_4.6"],
  ["The words of the wise, spoken gently, are heard.","d","Ecclesiastes 9:17","Ecclesiastes_9.17"],
  ["Whatever your hand finds to do, do it with all your strength.","a","Ecclesiastes 9:10","Ecclesiastes_9.10"],
  ["Serve the Lord with joy.","s","Psalms 100:2","Psalms_100.2"],
  ["Those who sow in tears will reap with songs of joy.","t","Psalms 126:5","Psalms_126.5"],
  ["Weeping may linger for the night, but joy comes in the morning.","t","Psalms 30:6","Psalms_30.6"],
  ["Hope in the Lord; be strong and let your heart take courage.","t","Psalms 27:14","Psalms_27.14"],
  ["Cast your burden upon the Lord, and He will sustain you.","e","Psalms 55:23","Psalms_55.23"],
  ["Though I walk through the valley of the shadow of death, I will fear no evil, for You are with me.","t","Psalms 23:4","Psalms_23.4"],
  ["Turn from evil and do good; seek peace and pursue it.","m","Psalms 34:15","Psalms_34.15"],
  ["Keep your tongue from evil and your lips from speaking deceit.","d","Psalms 34:14","Psalms_34.14"],
  ["This is the day the Lord has made; let us rejoice and be glad in it.","s","Psalms 118:24","Psalms_118.24"],
  ["From the narrow place I called to the Lord; He answered me with wide open space.","e","Psalms 118:5","Psalms_118.5"],
  ["I lift my eyes to the mountains; from where will my help come?","e","Psalms 121:1","Psalms_121.1"],
  ["The world is built on loving-kindness.","c","Psalms 89:3","Psalms_89.3"],
  ["Love your neighbor as yourself.","c","Leviticus 19:18","Leviticus_19.18"],
  ["Justice, justice shall you pursue.","m","Deuteronomy 16:20","Deuteronomy_16.20"],
  ["Be strong and courageous; do not be afraid or dismayed.","t","Joshua 1:9","Joshua_1.9"],
  ["Those who hope in the Lord will renew their strength.","t","Isaiah 40:31","Isaiah_40.31"],
  ["He has told you, O man, what is good.","m","Micah 6:8","Micah_6.8"],
  ["All of Israel are responsible for one another.","c","Shevuot 39a","Shevuot_39a"],
  ["If someone says, \"I have toiled and I have found,\" believe him.","a","Megillah 6b","Megillah_6b"],
  ["If you grasp too much, you grasp nothing; if you grasp a little, you hold it.","a","Yoma 80a","Yoma_80a"],
  ["This too is for the good.","e","Taanit 21a","Taanit_21a"],
  ["Everything the Merciful One does, He does for the good.","e","Berakhot 60b","Berakhot_60b"],
  ["And from my students I have learned more than from all of them.","l","Taanit 7a","Taanit_7a"],
  ["What is hateful to you, do not do to your fellow.","c","Shabbat 31a","Shabbat_31a"],
  ["Either companionship or death.","c","Taanit 23a","Taanit_23a"],
  ["More than the calf wishes to suckle, the cow wishes to nurse.","f","Pesachim 112a","Pesachim_112a"],
  ["A good name is better than fine oil.","m","Ecclesiastes 7:1","Ecclesiastes_7.1"],
  ["Someone who believes that not everything depends on them sleeps better at night.","e"],
  ["A short morning prayer changes the color of the whole day.","e"],
  ["Even when the way is unclear, you can take the next step in faith.","e"],
  ["Giving thanks for small things prepares the heart to receive big ones.","e"],
  ["The effort is in our hands, and the outcome is in better hands than ours.","e"],
  ["Not every door that closed was our door.","e"],
  ["Faith is not the absence of questions but the decision to keep walking with them.","e"],
  ["Whoever counts their blessings finds that the count is long.","e"],
  ["Joy does not wait for everything to work out. It helps things work out.","s"],
  ["One smile at home is worth more than ten remarks.","s"],
  ["Happiness is knowing how to enjoy a cup of tea before it goes cold.","s"],
  ["Whoever compares himself to others misses what he has.","s"],
  ["Rest is not a waste of time. It is part of the work.","s"],
  ["Sometimes the happiest part of the day is a conversation with no phone in your hand.","s"],
  ["Do not put off joy until the day you have time.","s"],
  ["A calm heart sees solutions that a pressured heart misses.","s"],
  ["A great person is one who makes others feel great beside them.","m"],
  ["Honesty is tested precisely when no one is checking.","m"],
  ["Asking forgiveness does not make you smaller. It makes room.","m"],
  ["Humility is knowing your strength without announcing it.","m"],
  ["Good character is earned in small moments, not in grand speeches.","m"],
  ["Whoever admits a mistake has already begun to fix it.","m"],
  ["Anger passes quickly, but the words said in it remain.","m"],
  ["It is better to be right gently than to be right loudly.","m"],
  ["Before you talk about someone, imagine them standing behind you.","d"],
  ["A kind word costs nothing and is kept for years.","d"],
  ["Listening to the end is a gift that few people give.","d"],
  ["A message written in anger is better off waiting until morning.","d"],
  ["Not every truth needs to be said, and everything you say needs to be true.","d"],
  ["An honest question opens hearts that quick advice closes.","d"],
  ["Silence in the right place is a complete answer.","d"],
  ["One precise compliment is worth more than ten general ones.","d"],
  ["Whoever asks looks naive for a moment and understands for a lifetime.","l"],
  ["One page a day is a book by the end of the month.","l"],
  ["A mistake we learned from is a lesson we paid for and did not waste.","l"],
  ["Teaching others is the best way to find out what we have not yet understood.","l"],
  ["Curiosity is the key, and persistence is the hand that turns it.","l"],
  ["There is no age at which it is too late to start learning something good.","l"],
  ["Wisdom is also knowing whom not to take advice from.","l"],
  ["Short, regular study builds more than one big effort.","l"],
  ["A small start today beats a perfect plan for next year.","a"],
  ["Whoever waits to feel like it finds that the feeling is waiting for the action.","a"],
  ["A big mountain is climbed in short steps.","a"],
  ["A postponed task weighs more than a finished one.","a"],
  ["Quiet consistency beats noisy enthusiasm.","a"],
  ["Finishing one thing is better than starting five.","a"],
  ["Even on a weak day you can do something small.","a"],
  ["Tomorrow's success is baked in today's habits.","a"],
  ["A true friend rejoices in your success as if it were their own.","c"],
  ["Help given without fuss is heard loudest in the heart.","c"],
  ["Someone who remembers to ask how you are, and waits for the answer, is looking after you.","c"],
  ["A small gift in time is better than a big one too late.","c"],
  ["Sometimes all you need is someone to sit quietly beside you.","c"],
  ["One phone call to a lonely person can carry them for a week.","c"],
  ["Friendship is built in ordinary moments, not only at events.","c"],
  ["Give people a second chance. You were given one too.","c"],
  ["Children forget what we said and remember how they felt beside us.","f"],
  ["A warm home is measured by patience, not by the size of the living room.","f"],
  ["One Shabbat table can gather up a whole week of scattering.","f"],
  ["Say thank you to the people at home, even for what seems obvious.","f"],
  ["Education is first of all example, and only then explanation.","f"],
  ["Parents do not need to be perfect. They need to be there.","f"],
  ["Peace at home begins with a small concession that nobody notices.","f"],
  ["Grandparents are a book worth reading while it is still open.","f"],
  ["Even the longest night ends in light.","t"],
  ["A hard day is not a hard life.","t"],
  ["It is fine to rest halfway, just do not forget where you are going.","t"],
  ["Asking for help takes courage. It is not weakness.","t"],
  ["What looks like an ending today sometimes turns out to be a turn in the road.","t"],
  ["One breath, then another, and that is how you get through the wave.","t"],
  ["You are stronger than the thought passing through you in a tired moment.","t"],
  ["Hope does not need to be big in order to hold you.","t"]];
  var NAMES = [["עוז (Oz)","bg","m","d","Strength and power; a word from the verse \"The Lord will give strength to His people\"","Psalms 29:11","Psalms_29.11"],
  ["עוזי (Uzi)","b","t","d","\"My strength\"","1 Chronicles 5:31","I_Chronicles_5.31"],
  ["עוזיה (Uziyah)","b","t","d","His strength is God","2 Kings 15:13","II_Kings_15.13"],
  ["עוזיאל (Uziel)","b","t","d","My strength is God","Exodus 6:18","Exodus_6.18"],
  ["איתן (Eitan)","b","t","d","Strong, steady and enduring","1 Kings 5:11","I_Kings_5.11"],
  ["אמוץ (Amotz)","b","t","d","From the root א־מ־ץ, strength and courage; the father of the prophet Isaiah","Isaiah 1:1","Isaiah_1.1"],
  ["אמציה (Amatziah)","b","t","d","God gives courage and strength","2 Kings 14:1","II_Kings_14.1"],
  ["אמצי (Amtzi)","b","t","d","Strong, brave","1 Chronicles 6:31","I_Chronicles_6.31"],
  ["אמיץ (Amitz)","b","m","d","Courageous, strong in spirit","Amos 2:16","Amos_2.16"],
  ["חזקיה (Chizkiyah)","b","t","d","God strengthens","2 Kings 18:1","II_Kings_18.1"],
  ["יחזקאל (Yechezkel)","b","t","d","God will strengthen","Ezekiel 1:3","Ezekiel_1.3"],
  ["חזקי (Chizki)","b","t","d","From the root ח־ז־ק, strength","1 Chronicles 8:17","I_Chronicles_8.17"],
  ["גבריאל (Gavriel)","b","t","d","God is my might, the mighty man of God","Daniel 8:16","Daniel_8.16"],
  ["גבר (Gever)","b","t","d","A strong man; from the same root as gevurah, might","1 Kings 4:19","I_Kings_4.19"],
  ["גדעון (Gidon)","b","t","s","Named after the judge whom the angel called \"mighty man of valor\"; the name itself comes from the root ג־ד־ע, to cut down and subdue","Judges 6:11","Judges_6.11"],
  ["שמשון (Shimshon)","b","t","s","Named after the judge famous for his strength; the name itself is linked to the sun","Judges 13:24","Judges_13.24"],
  ["בועז (Boaz)","b","t","s","Many explain it as \"bo oz\", in him is strength","Ruth 2:1","Ruth_2.1"],
  ["עתניאל (Otniel)","b","t","s","Named after the first judge, who saved Israel; the meaning of the name is uncertain","Judges 3:9","Judges_3.9"],
  ["אריה (Aryeh)","b","m","s","A symbol of might, as in the blessing \"Judah is a lion's cub\"","Genesis 49:9","Genesis_49.9"],
  ["ארי (Ari)","b","m","s","Lion, a symbol of might","Amos 3:12","Amos_3.12"],
  ["אריאל (Ariel)","bg","t","s","Lion of God; in the Bible also a name for Jerusalem","Ezra 8:16","Ezra_8.16"],
  ["כפיר (Kfir)","b","m","s","A young lion, \"the righteous are confident as a young lion\"","Proverbs 28:1","Proverbs_28.1"],
  ["לביא (Lavi)","b","m","s","Lion, from the blessing of Judah","Genesis 49:9","Genesis_49.9"],
  ["זאב (Ze'ev)","b","m","s","A brave and fierce animal, from the blessing of Benjamin","Genesis 49:27","Genesis_49.27"],
  ["צור (Tzur)","b","t","s","A firm rock; also a name for God","1 Chronicles 8:30","I_Chronicles_8.30"],
  ["צוריאל (Tzuriel)","b","t","s","God is my rock","Numbers 3:35","Numbers_3.35"],
  ["סלע (Sela)","b","m","s","A strong stone you can lean on","Psalms 18:3","Psalms_18.3"],
  ["אביר (Abir)","b","m","d","Strong and mighty; \"the Mighty One of Jacob\"","Genesis 49:24","Genesis_49.24"],
  ["אדיר (Adir)","b","m","d","Great and powerful","Psalms 8:2","Psalms_8.2"],
  ["אייל (Eyal)","b","m","d","Strength; \"like a man without eyal\" means like a man without strength","Psalms 88:5","Psalms_88.5"],
  ["מעוז (Maoz)","bg","m","d","A fortress and stronghold, \"the Lord is the stronghold of my life\"","Psalms 27:1","Psalms_27.1"],
  ["חוסן (Chosen)","bg","m","d","Stability and endurance","Isaiah 33:6","Isaiah_33.6"],
  ["יכין (Yachin)","b","t","s","He will establish and set firm; the name of a pillar in the Temple next to \"Boaz\"","1 Kings 7:21","I_Kings_7.21"],
  ["נחשון (Nachshon)","b","t","s","Named after the prince of Judah whom the Sages describe as the first to leap into the sea (Sotah 37a)","Numbers 1:7","Numbers_1.7"],
  ["אביחיל (Avichayil)","bg","t","d","My father is strength; a man's name in the Bible, given to girls too today","Numbers 3:35","Numbers_3.35"],
  ["עוזית (Uzit)","g","m","d","My strength, in the feminine form; \"The Lord is my strength and song\"","Exodus 15:2","Exodus_15.2"],
  ["איתנה (Eitana)","g","m","d","Strong and steady, the feminine of Eitan","Genesis 49:24","Genesis_49.24"],
  ["עוצמה (Otzma)","g","m","d","Great strength","Isaiah 40:29","Isaiah_40.29"],
  ["תעוזה (Te'uza)","g","m","d","The courage to dare","Proverbs 21:22","Proverbs_21.22"],
  ["אמיצה (Amitza)","g","m","d","Courageous; of the woman of valor: \"and she makes her arms strong\"","Proverbs 31:17","Proverbs_31.17"],
  ["גבריאלה (Gavriela)","g","m","d","God is my might, the feminine form of Gavriel","Daniel 9:21","Daniel_9.21"],
  ["אדירה (Adira)","g","m","d","Strong and exalted","Exodus 15:10","Exodus_15.10"],
  ["אריאלה (Ariela)","g","m","s","Lioness of God, the feminine form of Ariel","Isaiah 29:1","Isaiah_29.1"],
  ["לביאה (Levia)","g","m","s","The female lion","Ezekiel 19:2","Ezekiel_19.2"],
  ["צורית (Tzurit)","g","m","s","From the word tzur, rock","Deuteronomy 32:4","Deuteronomy_32.4"],
  ["אילה (Ayala)","g","m","s","A doe, swift and sure-footed on the heights; \"He makes my feet like does' feet\"","Psalms 18:34","Psalms_18.34"],
  ["דבורה (Devora)","g","t","s","Named after the prophetess who led Israel, \"until I, Deborah, arose\"","Judges 5:7","Judges_5.7"],
  ["יעל (Yael)","g","t","s","Named after the brave woman of the Song of Deborah","Judges 5:24","Judges_5.24"],
  ["מרים (Miriam)","g","t","s","Named after the prophetess who led the women in song; the meaning of the name is uncertain","Exodus 15:20","Exodus_15.20"],
  ["אסתר (Esther)","g","t","s","Named after the queen who said \"and if I perish, I perish\"","Esther 2:7","Esther_2.7"]];
  // אין להזיז או למחוק שאלות: המספר הסידורי מקודד בקישורים ששותפו. מוסיפים רק בסוף.
  var QUIZ = [["The food that makes me happiest",["Pizza","Schnitzel and mashed potatoes","Sushi","Shabbat cholent"]],
  ["My morning drink",["Coffee","Tea","Chocolate milk","Water"]],
  ["The sweet I find hard to resist",["Chocolate","Ice cream","Cheesecake","Bamba and snacks"]],
  ["My favorite season",["Summer","Winter","Spring","Autumn"]],
  ["The color that draws me",["Blue","Green","Pink","Black"]],
  ["The holiday I look forward to",["Pesach","Sukkot","Chanukah","Purim"]],
  ["The first thing I do in the morning",["Modeh Ani","Check my phone","Drink something","Hit snooze"]],
  ["In my free time I most enjoy",["Reading","Going on trips","Cooking or baking","Sleeping"]],
  ["The vacation I would choose",["The north and its springs","The sea","Jerusalem","A quiet home with no plans"]],
  ["The pet I would raise",["A dog","A cat","Fish","No animals"]],
  ["My favorite school subject",["Math","Tanach (Bible)","English","Recess"]],
  ["When I am angry I",["Go quiet","Talk fast","Go and calm down","Laugh after a minute"]],
  ["When I am sad it helps me to",["Talk with a friend","Be alone","Listen to music","Eat something tasty"]],
  ["In the WhatsApp group I",["Answer right away","Read and stay quiet","Send stickers","Mute everything"]],
  ["For me, being on time means",["Always early","Right on the minute","A little late","Fashionably late"]],
  ["My room is usually",["Impressively tidy","Roughly tidy","A pile with a logic to it","Don't ask"]],
  ["If I win a large sum, first I will",["Save it","Fly somewhere","Give to charity","Buy or renovate a home"]],
  ["The trait I value most in others",["Honesty","Generosity","A sense of humor","Patience"]],
  ["My little fear",["Cockroaches","Heights","Public speaking","The dark"]],
  ["At the Shabbat table I",["Sing zemirot","Share a Torah thought","Serve","Focus on the food"]],
  ["The hobby I would like to develop",["Music","Drawing","Sports","Photography"]],
  ["A gift that would make me happy",["A book","A piece of clothing","A shared experience","A personal letter"]],
  ["Before a test or an important task I",["Prepare in advance","Study the last night","Pray","Get stressed"]],
  ["On a trip I am the one who",["Leads with the map","Brings the food","Takes photos","Asks when we will get there"]],
  ["My mood on most days",["Calm","Energetic","Funny","Thoughtful"]],
  ["The thing you cannot take from me",["My phone","My coffee","My sleep","My friends"]],
  ["When someone asks me a favor",["I say yes right away","I check if it is possible","I say yes and then remember I have no time","I ask lots of questions"]],
  ["How I prefer to talk",["Face to face","A phone call","A written message","A voice message"]],
  ["In the kitchen I am",["A real chef","Good at making an omelet","A peeling helper","The one who orders food"]],
  ["The spice of my personality",["Spicy","Sweet","Salty","A bit of everything"]],
  ["The book I would take to a remote place",["Psalms (Tehillim)","A novel","A thriller","A nonfiction book"]],
  ["The game I like",["A board game","A ball game","Puzzles","Word games"]],
  ["On my birthday I want",["A party","A family meal","A trip","No fuss"]],
  ["When I take a wrong turn",["I ask people","I open navigation","I carry on confidently","I call home"]],
  ["My peak hour",["Early morning","Noon","Evening","After midnight"]],
  ["What makes me laugh",["Wordplay","Impressions","Little tumbles","Real-life stories"]],
  ["My shopping style",["A tidy list","Whatever comes to hand","Only sales","Someone else does it"]],
  ["My dream",["A happy family","A business of my own","Learning and growing","Helping lots of people"]],
  ["When someone compliments me",["I say thank you","I blush","I return the compliment","I deny it"]],
  ["The thing I am best at",["Listening","Organizing","Making people laugh","Fixing things"]],
  ["Music for me is",["Soul songs","Upbeat songs","Quiet niggunim","Silence is better"]],
  ["Before sleep I",["Say the bedtime Shema and drift off","Scroll on my phone","Read a book","Think about tomorrow"]],
  ["The fruit I choose",["Watermelon","Mango","Apple","Grapes"]],
  ["In a group task I",["Manage","Carry it out","Bring up ideas","Encourage"]],
  ["If I have a quiet hour",["I sleep","I tidy","I call a friend","I learn something"]],
  ["What disturbs my peace",["Noise","Lateness","Mess","Broken promises"]],
  ["I mainly save for",["A home","A trip","A family celebration","A rainy day"]],
  ["For me friendship is first of all",["Loyalty","Fun","Listening","Help when things are hard"]]];

  var TOPICS = { e: 'Faith and trust', s: 'Joy and calm', m: 'Good character', d: 'Speech and silence', l: 'Learning and wisdom', a: 'Action and persistence', c: 'Friendship and kindness', f: 'Home and family', t: 'Hope in hard times' };
  var SITE = 'https://hakelim.com';

  /* ---------- משפטים ---------- */
  function quoteList(topic, type) {
    return QUOTES.filter(function (q) { return (!topic || q[1] === topic) && (!type || (type === 'src') === !!q[2]); });
  }
  function daily(y, m, d, n) {
    var day = Math.round(Date.UTC(y, m - 1, d) / 864e5);
    return ((day * 37) % n + n) % n;
  }
  function quoteText(q) { return '“' + q[0] + '”' + (q[2] ? ' (' + q[2] + ')' : ''); }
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
    return r === 1 ? 'Perfect! You read minds.' : r >= 0.7 ? 'Close friends: you know each other really well.' : r >= 0.4 ? 'Not bad at all, and there is plenty to talk about.' : 'Time to sit down together over something warm.';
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
    a.remove(); done(b, ok ? 'Copied ✓' : 'Copy failed, select the text and copy it manually');
  }
  function copy(t, b) {
    if (nat.write) nat.write(t).then(function () { done(b, 'Copied ✓'); }, function () { legacy(t, b); });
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
      out.textContent = '“' + q[0] + '”';
      src.textContent = (label ? label + ' · ' : '') + TOPICS[q[1]] + ' · ';
      if (q[2]) {
        var a = el('a', 'Source: ' + q[2], 'gold'); a.href = 'https://www.sefaria.org.il/' + q[3] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener'; src.appendChild(a);
      } else src.appendChild(document.createTextNode('Original quote from this site'));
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
      x.direction = 'ltr'; x.textAlign = 'center'; x.textBaseline = 'middle';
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
    $('daily').addEventListener('click', function () { show(today(), 'Quote of the day'); used('daily'); });
    $('copy').addEventListener('click', function () { copy(quoteText(cur), this); });
    $('share').addEventListener('click', function () { share(quoteText(cur) + '\n' + SITE + location.pathname); });
    $('image').addEventListener('click', image);
    show(today(), 'Quote of the day');
  }

  function koach() {
    var f = { sex: '', era: '', kind: '', letter: '' }, shown = [];
    var list = $('list'), count = $('count'), letters = $('letters');
    function card(n) {
      var d = el('div', undefined, 'g46-name');
      d.appendChild(el('b', n[0]));
      d.appendChild(el('span', n[4]));
      var s = el('small', (n[1] === 'b' ? 'Boy' : n[1] === 'g' ? 'Girl' : 'Boy or girl') + ' · ' + (n[2] === 't' ? 'Biblical name' : 'Modern name') + ' · ' + (n[3] === 'd' ? 'Strength in the name itself' : 'Symbolic meaning') + ' · ');
      var a = el('a', n[5], 'gold'); a.href = 'https://www.sefaria.org.il/' + n[6] + '?lang=he'; a.target = '_blank'; a.rel = 'noopener';
      s.appendChild(a); d.appendChild(s);
      return d;
    }
    function render() {
      shown = names(f);
      count.textContent = 'Found ' + shown.length + ' names';
      list.textContent = '';
      shown.forEach(function (n) { list.appendChild(card(n)); });
      if (!shown.length) list.appendChild(el('p', 'No name matches all the filters. Remove one and try again.'));
    }
    function chips(key) {
      all(key).forEach(function (b) {
        b.addEventListener('click', function () { f[key] = b.getAttribute('data-g46-' + key); press(all(key), b); render(); used(key); });
      });
    }
    var abc = [''].concat('אבגדהוזחטיכלמנסעפצקרשת'.split('').filter(function (l) { return NAMES.some(function (n) { return n[0].charAt(0) === l; }); }));
    letters.textContent = '';
    abc.forEach(function (l) {
      var b = button(l || 'All letters', function () {});
      b.setAttribute('data-g46-letter', l); b.setAttribute('aria-pressed', !l); letters.appendChild(b);
    });
    chips('sex'); chips('era'); chips('kind'); chips('letter');
    $('rand').addEventListener('click', function () {
      var p = $('pick'); p.textContent = '';
      if (!shown.length) return;
      p.appendChild(card(shown[Math.floor(Math.random() * shown.length)])); p.hidden = false; used('random');
    });
    $('copy').addEventListener('click', function () {
      copy('Names that mean strength:\n' + shown.map(function (n) { return n[0] + ': ' + n[4]; }).join('\n'), this);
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
        stage.appendChild(el('p', 'Question ' + (pairs.length + 1) + ' of ' + LEN + ': answer about yourself', 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(options(q, function (a) { order.shift(); pairs.push([q, a]); ask(); }));
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Swap question', function () { order.push(order.shift()); ask(); }));
        stage.appendChild(row);
      }
      function finish() {
        var url = SITE + location.pathname + '#q=' + encode(name, pairs);
        var msg = 'How well do you know ' + (cleanName(name) || 'me') + '? Take my quiz:\n' + url;
        stage.appendChild(el('p', 'Your quiz is ready! Send the link to your friends.', 'g46-out'));
        var input = el('input', undefined, 'g46-in g46-link'); input.readOnly = true; input.value = url; input.dir = 'ltr';
        input.setAttribute('aria-label', 'Quiz link'); input.addEventListener('focus', function () { input.select(); });
        stage.appendChild(input);
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Send to friends', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('Copy the link', function () { copy(url, this); }));
        row.appendChild(button('Try it yourself', function () { play(decode(encode(name, pairs))); }));
        row.appendChild(button('New quiz', function () { create(true); }));
        stage.appendChild(row);
        used('create');
      }
      reset(focus);
      stage.appendChild(el('p', 'How well do your friends know you? Write a name, answer ' + LEN + ' questions and get a link.', 'g46-note'));
      var label = el('label', 'What is your name? (optional)', 'g46-f');
      var input = el('input', undefined, 'g46-in'); input.maxLength = 20; input.placeholder = 'For example: Noa'; input.autocomplete = 'off';
      label.appendChild(input); stage.appendChild(label);
      var row = el('div', undefined, 'g46-btns');
      row.appendChild(button('Start creating a quiz', function () { name = input.value; ask(); used('start'); }, 'g46-main'));
      stage.appendChild(row);
      var ex = el('div', undefined, 'g46-ex');
      ex.appendChild(el('p', 'It looks like this: ' + QUIZ[0][0]));
      var w = el('div', undefined, 'g46-opts');
      QUIZ[0][1].forEach(function (o, i) { w.appendChild(el('span', o + (i === 3 ? ' ✓' : ''))); });
      ex.appendChild(w); stage.appendChild(ex);
    }
    function play(quiz) {
      var given = [], who = quiz.name || 'whoever sent you this';
      function ask() {
        reset(true);
        if (given.length === quiz.pairs.length) return end();
        var q = quiz.pairs[given.length][0];
        stage.appendChild(el('p', 'How well do you know ' + who + '? Question ' + (given.length + 1) + ' of ' + quiz.pairs.length, 'g46-note'));
        stage.appendChild(el('p', QUIZ[q][0], 'g46-out'));
        stage.appendChild(el('p', 'What is the answer from ' + who + '?', 'g46-note'));
        stage.appendChild(options(q, function (a) { given.push(a); ask(); }));
      }
      function end() {
        var s = score(quiz.pairs, given), n = quiz.pairs.length;
        stage.appendChild(el('p', 'Your score: ' + s + ' of ' + n + ' (' + Math.round(s / n * 100) + '%)', 'g46-out'));
        stage.appendChild(el('p', verdict(s, n), 'g46-note'));
        var ol = el('ol', undefined, 'g46-review');
        quiz.pairs.forEach(function (p, i) {
          var li = el('li');
          li.appendChild(el('b', QUIZ[p[0]][0]));
          li.appendChild(el('span', (given[i] === p[1] ? '✓ You were right: ' : '✗ You answered: ' + QUIZ[p[0]][1][given[i]] + '. Answer: ') + QUIZ[p[0]][1][p[1]]));
          ol.appendChild(li);
        });
        stage.appendChild(ol);
        var msg = 'I got ' + s + ' out of ' + n + ' on the friendship quiz' + (quiz.name ? ' by ' + quiz.name : '') + '!\nMake a quiz too: ' + SITE + location.pathname;
        var row = el('div', undefined, 'g46-btns');
        row.appendChild(button('Send your score', function () { share(msg); }, 'g46-main'));
        row.appendChild(button('Copy your score', function () { copy(msg, this); }));
        row.appendChild(button('Create your own quiz', function () { history.replaceState(null, '', location.pathname); create(true); }));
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
      stage.insertBefore(el('p', 'The quiz link is damaged or incomplete. Ask to receive it again, or create a new quiz.', 'g46-out'), stage.firstChild);
    }
    window.addEventListener('hashchange', function () { if (location.hash.indexOf('#q=') === 0) load(); });
    load();
  }

  var kind = box.getAttribute('data-g46');
  if (kind === 'mishpatim') mishpatim(); else if (kind === 'koach') koach(); else chidon();
})(typeof window !== 'undefined' ? window : this);
