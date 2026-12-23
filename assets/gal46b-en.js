/* גל 46, קבוצה b: מחוללי ברכות (חברה, אישה, בת, חתונה קצרה). */
(function (root) {
  'use strict';

  /* [מפתח, שם הסגנון, ברכות] */
  var DATA = {
    chavera: [
      ['cham', 'Warm and heartfelt', [
        'There are people it is nice to sit beside even without talking, and you are one of them. May you have a gentle, healthy year full of good news.',
        'Thank you for every time you asked "how are you" and really waited for the answer. Mazal tov, and may there always be someone who listens to you like that too.',
        'This year you deserve rest without guilt, joy for no reason and lots of moments of good quiet.',
        'You are one of those friends who light up a room before they have even put down their bag. May that light come back to you doubled.',
        'On your day I wish for you what you give to others: patience, a kind eye and a free shoulder.',
        'May you discover strengths this year you did not know you had, and need them only for happy things.',
        'How good that there is someone in the world you can call at ten at night and hear "nu, tell me". Happy birthday!',
        'May your home be full of laughter, the pot on the stove always turn out well, and your heart be at rest.',
        'I don\'t always say it, so today is the time: your friendship is a gift I don\'t take for granted.'
      ]],
      ['ktzara', 'Short, for a message', [
        'Mazal tov, dear one! Here\'s to a year of simple, big joy.',
        'One more year of you. How lucky the world is.',
        'Health, livelihood and contentment, and a coffee with me in between.',
        'May every door you knock on this year open with a smile.',
        'Happy birthday! Today you are not washing dishes. Final ruling.',
        'May your year be light on the shoulders and full in the heart.',
        'I wish you days even better than you planned.',
        'Love you, appreciate you and miss you. Mazal tov!',
        'May you wake up every morning with a reason to smile.'
      ]],
      ['matzchik', 'Funny', [
        'Mazal tov! I checked all the sources: it is permitted to eat cake twice on your birthday, and nobody may comment.',
        'Another year has passed and you still don\'t answer WhatsApp on time. Love you despite everything.',
        'I won\'t say how old you are. I\'ll just say the candles on your cake asked the fire department for backup.',
        'I wish you a year where the laundry folds itself and not a single sock goes missing.',
        'Happy birthday to the friend who says "five more minutes and I\'m leaving" while still in pajamas.',
        'May you find parking the first time this year, your keys the second time, and never have to look for the remote.',
        'My gift this year is me. Yes, again. No returns.',
        'May the diet start on Sunday, as always, and not get in the way of today\'s cake.',
        'You are a year older now. Don\'t worry, it still doesn\'t show in your wisdom 😉'
      ]],
      ['mekorot', 'With a verse', [
        '"בכל עת אהב הרע" (Proverbs 17:17). That is you, on easy days and on heavy ones. Mazal tov!',
        '"ומתק רעהו מעצת נפש" (Proverbs 27:9). Your advice is sweet to me, and may your year be sweet too.',
        '"יתן לך כלבבך וכל עצתך ימלא" (Psalms 20:5). May everything you quietly plan come true out in the open.',
        '"יברכך יי וישמרך" (Numbers 6:24). An ancient blessing for your new day.',
        '"יי ישמר צאתך ובואך מעתה ועד עולם" (Psalms 121:8). Protection on the road and at home.',
        '"והתענג על יי ויתן לך משאלת לבך" (Psalms 37:4). May the wishes of your heart be fulfilled for good.',
        '"דרכיה דרכי נעם וכל נתיבותיה שלום" (Proverbs 3:17). May your paths this year be pleasant and peaceful too.',
        '"פיה פתחה בחכמה ותורת חסד על לשונה" (Proverbs 31:26). That is how you speak, and may you go on that way.',
        '"למנות ימינו כן הודע" (Psalms 90:12). May you know how to enjoy each and every day of the new year.'
      ]],
      ['vatika', 'For an old friend', [
        'We have been through boring classes, exams, weddings and sleepless nights together. For all of them: thank you, and mazal tov.',
        'You remember hairstyles of mine that I would rather forget, and you still stayed. That is loyalty. Happy birthday!',
        'Even when months go by without talking, one sentence and we are right where we were. May it never end.',
        'From a girl with braids to a woman I look at with admiration. What a privilege to grow up beside you.',
        'We have jokes nobody else will understand, and I plan to keep them going until we are a hundred and twenty.',
        'The distance grew, life filled up, and our friendship stayed in its best place. Mazal tov from far and near.',
        'From the school bench to today, I have not once regretted sitting next to you.',
        'Years of well-kept secrets. May this year bring you happy secrets to tell.',
        'If they gave certificates for long friendship, I would frame yours and hang it in the living room.'
      ]]
    ],
    isha: [
      ['ahava', 'Loving', [
        'Years by your side, and I still wait to hear your key in the door. Mazal tov, my love.',
        'You are my home. Not the walls and not the furniture, you. May your year give you back all your warmth.',
        'When you laugh, even a busy day feels light. I pray for lots of that laughter this year.',
        'I chose you once under the chuppah, and I choose you again every morning.',
        'My heart is quiet when you are near. Happy birthday to the woman who is my rest.',
        'You see good things in me before I see them. Thank you, and may I always see you that way too.',
        'I have no words as big as your heart, so I will say it simply: I love you very much.',
        'May we be blessed to grow old together, argue about the air conditioner and make up over a cup of tea.',
        'Everything we have built stands on your patience. Today it is your turn to receive and mine to give.'
      ]],
      ['ktzara', 'Short, for a note or flowers', [
        'My wife, my love: mazal tov. I am yours.',
        'Flowers for one day, thanks for the whole year.',
        'Happy birthday to the queen of the house.',
        'Thanks to you it is good to come home.',
        'Another year with you, another reason to be grateful.',
        'Be healthy, happy and calm. That is all I need.',
        'To my wife, from all my heart: mazal tov.',
        'You are the light of the table and of the whole week.',
        'I love you today, tomorrow and until a hundred and twenty.'
      ]],
      ['toda', 'Thanks and appreciation', [
        'Thank you for meals that reached the table on time even when your day was long. Today I am in the kitchen.',
        'I saw how you hold work, children and parents, and still ask how I am. That is not to be taken for granted.',
        'For the nights beside a sick child\'s bed, without one complaint, no gift would be enough. Mazal tov.',
        'You remember everyone\'s birthday, so this year I made sure that at least I would not forget yours.',
        'Every guest who leaves our home full and smiling leaves that way thanks to you.',
        'Thank you for telling me the truth gently, and waiting until I am ready to hear it.',
        'The children learn from you what giving is. I learn along with them.',
        'For believing in me at times when I did not, deep thanks.',
        'This year I commit to saying thank you on an ordinary day and not only on this date.'
      ]],
      ['mekorot', 'With a verse', [
        '"אשת חיל מי ימצא" (Proverbs 31:10). I found her, and I am grateful for it. Mazal tov!',
        '"בטח בה לב בעלה" (Proverbs 31:11). My heart is safe with you, today and always.',
        '"עז והדר לבושה ותשחק ליום אחרון" (Proverbs 31:25). May you keep laughing at whatever comes.',
        '"רבות בנות עשו חיל ואת עלית על כלנה" (Proverbs 31:29). In our home this is simply known.',
        '"מצא אשה מצא טוב" (Proverbs 18:22). That good sits across from me every Shabbat. Happy birthday!',
        '"אשתך כגפן פריה בירכתי ביתך" (Psalms 128:3). May our home go on blossoming because of you.',
        '"אני לדודי ודודי לי" (Song of Songs 6:3). As on the day we stood together, so today.',
        '"מים רבים לא יוכלו לכבות את האהבה" (Song of Songs 8:7). We have crossed waves, and the love is still here.',
        '"כלך יפה רעיתי ומום אין בך" (Song of Songs 4:7). That is how you are in my eyes, even in a robe and without makeup.'
      ]],
      ['kalil', 'With a smile', [
        'Mazal tov! Today I will find everything in the fridge by myself. Well, I will only ask twice.',
        'I bought you a gift, I kept the receipt, and I won\'t be offended. Almost.',
        'You are not getting older, just upgrading your version. And I am still on the old one, sorry.',
        'Today you get to decide what we eat. Wait, you always do.',
        'I promise to close all the cupboards I opened this week, today.',
        'I set a reminder in my calendar, and a reminder for the reminder. See how much effort I put in?',
        'If you find dishes in the sink, it is an illusion. Don\'t check.',
        'A whole day without "where are my socks". That is the real gift.',
        'You\'re right. I said it in advance, as a gift, and it is valid until midnight 🎁'
      ]]
    ],
    bat: [
      ['ktana', 'For a little girl', [
        'Our girl, may your curiosity, your smile and your collection of endless questions grow along with you.',
        'Mazal tov, little princess! Run, jump, draw and leave glitter all over the house.',
        'When you were born, the house got a new voice. May that voice always sing with joy.',
        'May you have a year of good friends at kindergarten, bedtime stories and knees without scrapes.',
        'You say "by myself" and we are amazed. May you manage on your own, and always know we are behind you.',
        'Happy birthday! Today you choose the pink plate, and nobody argues.',
        'May your eyes keep marveling at every ant, cloud and first rain.',
        'A giant hug to the one who hugs the hardest in our world.',
        'May you learn new letters this year, and write good things with them.'
      ]],
      ['naara', 'For a teenage girl', [
        'You are at an age when everything changes fast. One thing does not: home is open to you, no conditions.',
        'This year we saw you cope with something hard and not give up. We were quietly proud, and today we say it out loud.',
        'May you choose friends who are good for you, and be one yourself.',
        'You don\'t have to tell us everything. Just know that you can, at any hour. Mazal tov!',
        'You don\'t need to be like anyone else. What is in you was chosen with care.',
        'May it be a year of success at school, and above all of joy in who you are.',
        'Even when you roll your eyes, we see the heart of gold behind them.',
        'May you dare to try, forgive yourself for mistakes and get up from them wiser.',
        'From the baby who slept on us to a young woman with opinions of her own. What a lovely road you have traveled.'
      ]],
      ['bogeret', 'For an adult daughter', [
        'Today you are building a life of your own, and we watch from the side in admiration. May all your work succeed.',
        'We no longer tie your shoelaces, we just pray for you. It is the same thing in a different way.',
        'You will always be our girl, even when you are the one explaining to us how the phone works.',
        'May you find interest at work, calm at home and rest in your heart.',
        'Our advice is available, and you don\'t have to take it. The love arrives either way.',
        'When we hear you speaking to others with respect, we know we did something right.',
        'May the road you chose shine on you, and may you never stop enjoying the little things.',
        'You have brought us nachat from the first day until now. May you have plenty of it too.',
        'Even from far away, your place at the Shabbat table is felt. Mazal tov, beloved.'
      ]],
      ['ktzara', 'Short', [
        'Dear girl, we love you to the sky and back.',
        'Mazal tov, sweetie! Grow up in health and light.',
        'You are our pride and joy. Happy birthday!',
        'May every good dream of yours find its way to you.',
        'One daughter like you, and a thousand thanks.',
        'May you always have a reason to sing.',
        'Proud, loving and hugging. Mazal tov!',
        'A year as sweet as the cake, and longer.',
        'Smile, today is all yours.'
      ]],
      ['mekorot', 'With a verse', [
        '"יברכך יי וישמרך" (Numbers 6:24). The blessing we whisper over you, and today say out loud.',
        '"כל כבודה בת מלך פנימה" (Psalms 45:14). Your beauty begins inside, and may it stay there and grow.',
        '"בנותינו כזוית מחטבות תבנית היכל" (Psalms 144:12). You are one of the pillars of the home. Mazal tov!',
        '"כי אשת חיל את" (Ruth 3:11). We can already see it in you today.',
        '"יי ישמר צאתך ובואך מעתה ועד עולם" (Psalms 121:8). Wherever you go.',
        '"יתן לך כלבבך וכל עצתך ימלא" (Psalms 20:5). May your heart lead you to good.',
        '"דרכיה דרכי נעם וכל נתיבותיה שלום" (Proverbs 3:17). May you always choose the pleasant way.',
        '"פיה פתחה בחכמה ותורת חסד על לשונה" (Proverbs 31:26). May people say this about you.',
        '"והתענג על יי ויתן לך משאלת לבך" (Psalms 37:4). Amen, for the coming year and for all of life.'
      ]]
    ],
    chatuna: [
      ['tzeira', 'Very short', [
        'Mazal tov! A home of peace and joy.',
        'May you build together a home full of light.',
        'A love that grows with every year.',
        'Sharing your joy with all our hearts.',
        'In a good hour, mazal tov and much success!',
        'May your shared road be sweet and safe.',
        'We wish you a life of contentment.',
        'Together always, in goodness and health.'
      ]],
      ['maatafa', 'For an envelope or a check', [
        'For your wedding day, a small contribution to building your home. May your livelihood be plentiful and honorable.',
        'Here is a little something for a kettle, a fridge or whatever you choose. No need to exchange the blessing.',
        'May this be the first brick of a thousand in your home. Mazal tov!',
        'Accept it with love, and use it for something that makes you both smile.',
        'The gift will run out on shopping, and we hope the joy never runs out.',
        'To the new couple: a little from us, and lots of blessing from Heaven.',
        'May there always be money to spare, and even more peace.',
        'With the envelope comes a prayer: may you lack nothing and know how to enjoy what you have.'
      ]],
      ['mishpacha', 'From the family', [
        'Since you were little we waited to see you at this celebration. Now that it is here, our hearts overflow.',
        'Welcome to each other\'s families. From now on you have many more people who care about you.',
        'Carry on the good that both homes gave you, and add something that is only yours.',
        'Grandma used to say: a good home is built from small concessions. May yours be easy ones.',
        'Brother, sister, cousins and everyone else will dance for you until their feet beg for mercy.',
        'Our Shabbat table grew by one chair, and our hearts by several sizes. Mazal tov!',
        'We saw you together and understood at once: this is it. May that understanding be yours for life.',
        'Our door is open to you, even without notice, even with laundry.'
      ]],
      ['chaverim', 'From friends, colleagues and neighbors', [
        'From the desk next to yours at the office to your chuppah, what a joyful leap. Mazal tov!',
        'Dear neighbors, the whole stairwell rejoices with you. May yours be a quiet home, with only singing heard from it.',
        'The whole team wishes you short meetings at work and long meals at home.',
        'Our friend got married! We won\'t call at one in the morning anymore. Probably.',
        'We watched you search, wait and hope. How good to see you find.',
        'We lost a roommate and gained a wedding. An excellent deal.',
        'May you know how to listen, cheer each other on and laugh together, just as we know you.',
        'We are on the dancing side. You are on the happiness side. We will meet in the middle.'
      ]],
      ['mekorot', 'With a verse', [
        '"קול ששון וקול שמחה קול חתן וקול כלה" (Jeremiah 33:11). May these voices be heard in your home.',
        '"וארשתיך לי לעולם" (Hosea 2:21). May your bond be forever.',
        '"ומשוש חתן על כלה ישיש עליך אלהיך" (Isaiah 62:5). May you rejoice in each other this way.',
        '"טובים השנים מן האחד" (Ecclesiastes 4:9). And from now on you are two.',
        '"את היי לאלפי רבבה" (Genesis 24:60). A blessing for the bride and for blessed offspring.',
        '"יתן יי את האשה הבאה אל ביתך כרחל וכלאה" (Ruth 4:11). May you be blessed to build a home in Israel.',
        '"מצא אשה מצא טוב" (Proverbs 18:22). Happy is the groom, and happy the bride whose husband knows it.',
        '"מים רבים לא יוכלו לכבות את האהבה" (Song of Songs 8:7). A small flame that is tended does not go out.',
        '"יברכך יי וישמרך" (Numbers 6:24). And may He grant you peace wherever you turn.'
      ]]
    ]
  };

  var TRAITS = [
    ['makshiva', 'A good listener', 'And thank you for that ear of yours, which never gets tired.'],
    ['matzchika', 'Funny', 'And keep making me laugh at the most inappropriate moments.'],
    ['ozeret', 'Always helping', 'May you get back all the help you have handed out, with extra.'],
    ['mashkiana', 'Puts in the effort', 'All the effort you put into the small details does not go unnoticed.'],
    ['optimit', 'Optimistic', 'Your positive outlook is contagious, and I have happily caught it.'],
    ['chachama', 'Wise', 'And may your wisdom keep lighting my way too.']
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
      return { letter: c, text: VERSES[i], ref: 'Proverbs 31:' + (10 + i) };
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
      lines.push(a && b ? a + ' and ' + b + ', dear friends,' : 'To the bride and groom,');
      lines.push(body);
      var from = String(o.from || '').trim();
      if (from) lines.push('With love, ' + from);
      return lines.join('\n');
    }
    var head = { chavera: ['', ', my dear,', 'Dear friend,'], isha: ['', ', my love,', 'My dear wife,'], bat: ['', ', our darling,', 'Our dear daughter,'] }[kind];
    lines.push(name ? name + head[1] : head[2]);
    if (age) lines.push(age === 1 ? 'Happy first birthday!' : 'Happy birthday, you\'re ' + age + '!');
    lines.push(body);
    if (kind === 'chavera') (o.traits || []).forEach(function (k) {
      TRAITS.forEach(function (t) { if (t[0] === k) lines.push(t[2]); });
    });
    if (kind === 'isha' && o.verses) nameVerses(name).forEach(function (v) { lines.push(v.letter + ' – "' + v.text + '" (' + v.ref + ')'); });
    if (kind === 'bat') {
      if (o.acro) acrostic(name).forEach(function (x) { lines.push(x.letter + ' – ' + x.word); });
      var sign = { both: 'With lots of love, Mom and Dad', ima: 'With great love, Mom', aba: 'With great love, Dad', mishpacha: 'With love, the whole family' }[o.from];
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
      meter.textContent = n + ' words · ' + (n <= 12 ? 'Fits on a small note or a check' : n <= 25 ? 'Fits comfortably on a greeting card' : 'Suits a full greeting page or a message');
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
    if (!rows.length) { var li = document.createElement('li'); li.textContent = 'Write a name in Hebrew and the lines will appear here.'; el.appendChild(li); }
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
    if (root.kelimCopy) root.kelimCopy(text, btn, 'Copied ✓');
    else if (root.navigator.clipboard) root.navigator.clipboard.writeText(text).then(function () { btn.textContent = 'Copied ✓'; });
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
