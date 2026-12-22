// מילה ביום – /kelim/chashiva/mila/
// מנחשים מילה בת חמש אותיות בשישה ניסיונות. זהב = האות במקום, טורקיז = האות במילה אבל במקום אחר.
// לכל מילה יש הגדרה קצרה: אפשר לבקש אותה כרמז, והיא מופיעה בסוף בכל מקרה.
(function () {
  'use strict';
  var CH = window.CH, TOOL = 'chashiva_mila', G = 'mila';
  function $(id) { return document.getElementById(id); }
  if (!$('ml-grid')) return;

  var WORDS = [
    ['שולחן', 'A piece of furniture you eat on'], ['מחברת', 'You write in it in class'], ['מטריה', 'Keeps you dry in the rain'], ['תלמיד', 'Learns at school'],
    ['חנוכה', 'The festival of lights'], ['משפחה', 'Parents, children, grandparents'], ['ארנבת', 'An animal with long ears'], ['גלידה', 'A cold dessert in a cone'],
    ['עוגיה', 'A small, crisp baked treat'], ['מקלחת', 'You wash in it in the morning or evening'], ['מרפסת', 'You step out to it from the living room for fresh air'], ['מדרגה', 'You climb it, one after another'],
    ['צפרדע', 'Hops by the pond and croaks'], ['דבורה', 'Makes honey, and was also a prophetess'], ['קופסה', 'You put things in it and close the lid'], ['מעטפה', 'You put a letter in it'],
    ['תרמיל', 'A bag on your back for a hike'], ['מצלמה', 'You take pictures with it'], ['טלפון', 'You call people with it'], ['מקלדת', 'You type on it at the computer'],
    ['מסגרת', 'You put a picture in it to hang on the wall'], ['תמונה', 'You hang it on the wall'], ['סיפור', 'You tell it before bedtime'], ['שיעור', 'You learn in it, in class'],
    ['ספרות', 'Poems, novels and stories'], ['חשבון', 'Plus, minus, times and divide'], ['הנדסה', 'Triangles, squares and circles'], ['מעיין', 'Water that flows out of the ground'],
    ['שקיעה', 'The sun going down in the evening'], ['זריחה', 'The sun coming up in the morning'], ['ארוחה', 'Breakfast, lunch or dinner'], ['סעודה', 'A festive meal, like on Shabbat'],
    ['חביתה', 'An egg fried in a pan'], ['קציצה', 'Made from ground meat'], ['פלאפל', 'Chickpea balls in a pita'], ['חומוס', 'A chickpea spread, with tahini'],
    ['טחינה', 'A sauce made from sesame'], ['בורקס', 'A flaky pastry with cheese or potato'], ['לביבה', 'You fry it on Chanukah'], ['מנורה', 'You light it when it gets dark'],
    ['פתילה', 'Burns in the oil'], ['סוכות', 'A holiday when you sit outdoors'], ['פורים', 'A holiday with costumes and food gifts'], ['מגילה', 'You read it on Purim'],
    ['תפילה', 'Morning, afternoon or evening services'], ['סידור', 'You pray from it'], ['מזוזה', 'You fix it to the doorpost'], ['חתונה', 'Chuppah, bride and groom'],
    ['הזמנה', 'You receive it before an event'], ['חגיגה', 'A big joyful party with many people'], ['ריקוד', 'You move to the music'], ['גיטרה', 'An instrument with six strings'],
    ['שחייה', 'You do it in a pool or in the sea'], ['משאית', 'A large vehicle that carries goods'], ['אוניה', 'Sails the sea, bigger than a boat'], ['רמזור', 'Red, yellow and green'],
    ['מדרכה', 'You walk on it beside the road'], ['שכונה', 'A few nearby streets in a city'], ['מרפאה', 'You go there when you don’t feel well'], ['תרופה', 'You take it to get better'],
    ['חיסון', 'A shot that protects against disease'], ['שמיכה', 'You cover yourself with it at night'], ['מגירה', 'Slides out of a desk or cabinet'], ['מברשת', 'You brush your teeth with it'],
    ['מכונה', 'Does work in our place'], ['כביסה', 'Clothes that need cleaning'], ['מטאטא', 'You sweep the floor with it'], ['קניון', 'Lots of stores under one roof'],
    ['עבודה', 'You go there in the morning and get paid'], ['פגישה', 'You meet there at an agreed time'], ['מחשבה', 'Passes through your mind'], ['רעיון', 'Suddenly pops into your head'],
    ['תקווה', 'Waiting and believing it will be good'], ['אמונה', 'Trust in what you can’t see'], ['שלווה', 'Quiet and calm in the heart'], ['חברות', 'The bond between good friends'],
    ['נשיקה', 'You give it on the cheek'], ['חיבוק', 'Wrapping someone in your arms'], ['גבורה', 'Great courage in a hard moment'], ['חירות', 'You go out from slavery to it on Passover'],
    ['מדינה', 'Has a flag, an anthem and borders'], ['ממשלה', 'The prime minister and the ministers'], ['חיילת', 'Serves in the army'], ['שמירה', 'You stand it at night so everyone can sleep in peace'],
    ['ארמון', 'A king lives in it'], ['נסיכה', 'A king’s daughter'], ['דרקון', 'A legendary creature that breathes fire'], ['פיראט', 'A sea robber with an eye patch'],
    ['מנעול', 'Opens only with a key'], ['ציפור', 'Flies and sings in the tree'], ['ינשוף', 'A bird that stays up at night'], ['תמנון', 'A sea creature with eight arms'],
    ['מדוזה', 'See-through in the sea, and it stings'], ['עכביש', 'Spins a web'], ['שבלול', 'Crawls slowly with its home on its back'], ['תולעת', 'Lives in the soil, and sometimes in an apple'],
    ['שושנה', 'A flower with thorns, and a girl’s name'], ['חרצית', 'A yellow-and-white flower in the field'], ['כלנית', 'The red winter flower of Israel'], ['נרקיס', 'A white, fragrant winter flower'],
    ['רימון', 'A fruit with lots of red seeds'], ['ענבים', 'Grow in clusters on the vine'], ['אבטיח', 'A fruit that is green outside and red inside'], ['שמרים', 'You put it in dough to make it rise'],
    ['קינוח', 'Comes at the end of a meal, and it’s sweet'], ['ספרים', 'There are lots of them in the library'], ['גינון', 'Planting, watering and caring for plants'], ['מסיבה', 'Music, friends and fun'],
    ['טיסות', 'You take off in them for abroad'], ['מזרון', 'You lie on it in bed']
  ].filter(function (w) { return w[0].length === 5; });
  // 13.11.2026: עוד 110 מילים. נכנסות אחרי הרשימה הראשונה, כך שהמילה היומית של הימים הקודמים לא משתנה.
  var MORE = [
    ['לימון', 'A sour, yellow fruit'], ['אפרסק', 'A velvety fruit with a pit'], ['תאנים', 'A sweet fruit of the Seven Species'], ['תמרים', 'A sweet fruit that grows on the palm tree'],
    ['זיתים', 'You make oil from them'], ['עדשים', 'Legumes you cook soup from'], ['שניצל', 'Chicken breast fried in breadcrumbs'], ['טוסטר', 'A device that toasts bread'],
    ['כורסה', 'A soft, comfy chair with armrests'], ['וילון', 'Fabric you hang on the window'], ['מעלית', 'You ride it between floors'], ['קיפוד', 'A small animal with spines on its back'],
    ['תנשמת', 'A night bird, a relative of the owl'], ['חסידה', 'A migrating bird with long legs and a long beak'], ['ברווז', 'A waterfowl that says quack'], ['כלבלב', 'A small, cute dog'],
    ['זיקית', 'A lizard that changes its color'], ['חרגול', 'A jumping insect that chirps'], ['אירוס', 'A tall purple flower'], ['סביון', 'A small yellow flower that blooms in winter'],
    ['פטריה', 'Grows in the forest after rain'], ['קקטוס', 'A prickly desert plant'], ['שקדיה', 'A tree that blooms white on Tu BiShvat'], ['שמשיה', 'Shades you from the sun at the beach'],
    ['חולצה', 'You wear it on your upper body'], ['חצאית', 'A garment that hangs from the waist'], ['תכשיט', 'A ring, necklace or bracelet'], ['שרשרת', 'Jewelry you wear around your neck'],
    ['עניבה', 'You tie it under the collar'], ['חגורה', 'Holds your pants up'], ['כפפות', 'Protect your hands from the cold'], ['תעודה', 'You get it at the end of the school year'],
    ['הפסקה', 'Playtime between classes'], ['מדפסת', 'Prints pages from the computer'], ['מנהלת', 'Heads the school'], ['רופאה', 'Treats patients'],
    ['מהנדס', 'Designs buildings and bridges'], ['שוטרת', 'Enforces the law'], ['כבאית', 'A red truck that puts out fires'], ['קטנוע', 'A small motorcycle'],
    ['מונית', 'You ride in it and pay the driver'], ['מנהרה', 'A road that goes under a mountain'], ['חניון', 'A place to park cars'], ['כיפור', 'The great fast day'],
    ['אתרוג', 'One of the four species'], ['קישוט', 'You hang it in the sukkah'], ['משלוח', 'On Purim we send ___ manot'], ['קידוש', 'You bless over wine on Friday night'],
    ['הבדלה', 'You bless on Saturday night with a candle and spices'], ['בשמים', 'You smell them at Havdalah'], ['ישיבה', 'Where people study Torah'], ['מצווה', 'At 13: bar ___'],
    ['הודיה', 'Thanks, in a ceremonial word'], ['ענווה', 'Modesty, without pride'], ['אחדות', 'When everyone is together, as one'], ['הצלחה', 'When you get what you wanted'],
    ['תחרות', 'You compete in it for first place'], ['דמעות', 'Fall from your eyes when you cry'], ['געגוע', 'The feeling when you miss someone'], ['הפתעה', 'Something good you didn’t expect'],
    ['כרטיס', 'You show it at the entrance to a show'], ['הופעה', 'A singer on stage in front of an audience'], ['כינור', 'An instrument you play with a bow'], ['תופים', 'You beat them in rhythm'],
    ['פסנתר', 'An instrument with black and white keys'], ['מקהלה', 'A group that sings together'], ['מכחול', 'You paint with it in watercolors'], ['מדורה', 'A big fire on Lag BaOmer'],
    ['מטמון', 'Hidden treasure'], ['מפלצת', 'A scary creature from fairy tales'], ['הודעה', 'You send it by phone'], ['סוללה', 'Gives power to the remote'],
    ['רמקול', 'Makes the sound louder'], ['רובוט', 'A machine that works on its own'], ['קיבוץ', 'A cooperative community'], ['מסעדה', 'You eat out there'],
    ['מכולת', 'A small shop in the neighborhood'], ['נכדים', 'The children of your children'], ['אחיין', 'The son of a brother or sister'], ['תינוק', 'Born a short time ago'],
    ['עריסה', 'A small bed for a baby'], ['חיתול', 'You change it for a baby'], ['כתיבה', 'What you do with a pen'], ['קריאה', 'What you do with a book'],
    ['ספירה', 'One, two, three…'], ['הליכה', 'Traveling on foot'], ['קפיצה', 'What you do with a rope'], ['טיפוס', 'Going up a wall or a mountain'],
    ['בישול', 'Preparing food on the fire'], ['אפייה', 'Making a cake in the oven'], ['נגינה', 'What you do with an instrument'], ['צביעה', 'What you do with coloring pages'],
    ['צילום', 'What you do with a camera'], ['מסלול', 'The route you follow on a hike'], ['אגרטל', 'A container for flowers'], ['ירקות', 'Tomato, cucumber and carrot'],
    ['פירות', 'Apple, banana and pear'], ['סלטים', 'Served alongside the meal'], ['מגבעת', 'A hat with a wide brim'], ['ממלכה', 'A country that has a king'],
    ['אגדות', 'Stories about princesses and dragons'], ['מקלות', 'Small, dry branches'], ['פנסים', 'Light up the dark'], ['מצפים', 'A lookout point'],
    ['סנפיר', 'A fish or a shark has one'], ['שחפים', 'White seabirds'], ['צדפים', 'You collect them on the beach'], ['אלמוג', 'Grows on a reef in the sea'],
    ['מערות', 'Hollow spaces inside the rock'], ['יערות', 'Lots of trees together']
  ].filter(function (w) { return w[0].length === 5; });
  // 22.11.2026: עוד 47 מילים, בסוף הרשימה כדי שהמילה היומית של הימים הקודמים לא תשתנה.
  var MORE2 = [
    ['בננות', 'A yellow fruit you peel'],
    ['אגסים', 'A juicy, drop-shaped fruit'],
    ['בצלים', 'Bring tears when you cut them'],
    ['גזרים', 'An orange vegetable that rabbits love'],
    ['נקניק', 'You eat it in a bun'],
    ['אפונה', 'Green peas in a pod'],
    ['מסטיק', 'You chew it and don’t swallow it'],
    ['מתנות', 'You give them on a birthday'],
    ['פעמון', 'Rings at school'],
    ['ספינה', 'Sails the sea'],
    ['רכבות', 'Travel on rails'],
    ['תחנות', 'You wait in them for the bus'],
    ['עיתון', 'You read the news in it'],
    ['מילון', 'You look up the meaning of a word in it'],
    ['מברגה', 'Turns screws'],
    ['עפרון', 'You write with it, and you can erase'],
    ['חידון', 'Questions and answers for a competition'],
    ['קוביה', 'You roll it in backgammon'],
    ['מדחום', 'You measure a fever with it'],
    ['חמסין', 'A hot, dry day'],
    ['ברקים', 'Light in the sky before the thunder'],
    ['רעמים', 'A loud sound in the sky'],
    ['גשמים', 'Fall from the clouds'],
    ['עננים', 'White ones in the middle of the sky'],
    ['דיונה', 'A hill of sand'],
    ['נחלים', 'Water that flows between the mountains'],
    ['אגמים', 'Large bodies of water on land'],
    ['עמקים', 'Low ground between mountains'],
    ['סלעים', 'Big stones'],
    ['אשדוד', 'A port city in the south'],
    ['נתניה', 'A city on the coast'],
    ['חולון', 'A city next to Tel Aviv'],
    ['טבריה', 'A city on the shore of the Sea of Galilee'],
    ['ויקרא', 'The third book of the Torah'],
    ['במדבר', 'The fourth book of the Torah'],
    ['דברים', 'The fifth book of the Torah'],
    ['אברהם', 'Father of the nation'],
    ['אהרון', 'Moses’s brother, the first priest (kohen)'],
    ['שמואל', 'A prophet and judge'],
    ['אליהו', 'The prophet who rises in a whirlwind'],
    ['שמשון', 'A very strong hero'],
    ['מרדכי', 'Esther’s cousin']
  ];
  var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' }, TOFIN = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };
  function norm(s) { return s.replace(/[ךםןףץ]/g, function (c) { return FIN[c]; }); }
  function show(ch, pos) { return pos === 4 && TOFIN[ch] ? TOFIN[ch] : ch; }
  var ORDER = CH.shuffle(WORDS, CH.rng('mila-order-v1')).concat(CH.shuffle(MORE, CH.rng('mila-order-v2'))).concat(CH.shuffle(MORE2, CH.rng('mila-order-v3')));
  function todayIdx() { var i = (CH.dayNum() - 1) % ORDER.length; return i < 0 ? i + ORDER.length : i; }

  // ---------- מצב ----------
  var data = CH.load(G); data.dist = data.dist || [0, 0, 0, 0, 0, 0, 0];
  var W = null, guesses = [], cur = '', won = false, lost = false, mode = 'daily', hint = false, keys = {};
  function say(t) { $('ml-msg').textContent = t || ''; }
  function persist() {
    var s = CH.load(G); s.dist = data.dist;
    s.cur = { key: W.key, g: guesses, h: hint, done: won || lost };
    data.cur = s.cur; CH.save(G, s);
  }
  function start(m, vi) {
    if (m !== 'vs') CH.vsReset();
    mode = m; guesses = []; cur = ''; won = false; lost = false; hint = false; keys = {}; $('ml-win').innerHTML = ''; say('');
    var key, w, i;
    if (m === 'daily') { i = todayIdx(); key = 'mila-daily-' + CH.today(); }
    else if (m === 'vs') { i = vi; key = 'mila-vs-' + vi + '-' + Date.now(); }
    else { i = Math.floor(Math.random() * ORDER.length); key = 'mila-practice-' + Date.now(); }
    w = ORDER[i];
    W = { word: norm(w[0]), raw: w[0], clue: w[1], key: key, i: i };
    var sv = data.cur;
    if (m === 'daily' && sv && sv.key === key) { guesses = sv.g || []; hint = !!sv.h; guesses.forEach(function (g) { score(g).forEach(function (s, k) { mark(g[k], s); }); }); won = guesses.indexOf(W.word) > -1; lost = !won && guesses.length >= 6; }
    $('ml-label').textContent = m === 'daily' ? 'Word of the day · #' + CH.dayNum() : m === 'vs' ? 'Friend’s challenge' : 'Unlimited · random word';
    $('ml-clue').hidden = !hint; $('ml-clue').textContent = '💡 ' + W.clue;
    draw();
    if (won || lost) { say(won ? 'You solved today’s word ✓ A new word tomorrow.' : 'Today’s word was: ' + W.raw + '. A new word tomorrow.'); $('ml-clue').hidden = false; }
    persist();
  }

  // ---------- ניקוד: זהב = במקום, טורקיז = במילה, כהה = לא במילה ----------
  function score(g) {
    var res = [0, 0, 0, 0, 0], left = {};
    for (var i = 0; i < 5; i++) { if (g[i] === W.word[i]) res[i] = 2; else left[W.word[i]] = (left[W.word[i]] || 0) + 1; }
    for (var j = 0; j < 5; j++) if (res[j] !== 2 && left[g[j]]) { res[j] = 1; left[g[j]]--; }
    return res;
  }
  function mark(ch, s) { if ((keys[ch] || -1) < s) keys[ch] = s; }

  // ---------- ציור ----------
  var CLS = ['no', 'in', 'ok'];
  function draw() {
    var h = '';
    for (var r = 0; r < 6; r++) {
      var g = guesses[r], sc = g ? score(g) : null, row = g || (r === guesses.length ? cur : '');
      h += '<div class="ml-row' + (r === guesses.length && !won && !lost ? ' now' : '') + '">';
      for (var c = 0; c < 5; c++) h += '<span class="' + (sc ? CLS[sc[c]] : row[c] ? 'typed' : '') + '">' + (row[c] ? show(row[c], c) : '') + '</span>';
      h += '</div>';
    }
    $('ml-grid').innerHTML = h;
    $('ml-kb').querySelectorAll('[data-l]').forEach(function (b) {
      var l = norm(b.getAttribute('data-l')); if (l.length !== 1) return;
      b.className = keys[l] === 2 ? 'ok' : keys[l] === 1 ? 'in' : keys[l] === 0 ? 'no' : '';
    });
    $('ml-hint').disabled = hint || won || lost;
  }

  // ---------- קלט ----------
  var startedUse = false;
  function type(ch) { if (won || lost || cur.length >= 5) return; cur += norm(ch); draw(); }
  function back() { if (won || lost) return; cur = cur.slice(0, -1); draw(); }
  function enter() {
    if (won || lost) return;
    if (cur.length < 5) { say('Five letters needed'); shake(); return; }
    if (!startedUse) { startedUse = true; CH.used(TOOL, 'start', { mode: mode }); }
    var g = cur; guesses.push(g); cur = '';
    score(g).forEach(function (s, k) { mark(g[k], s); });
    won = g === W.word; lost = !won && guesses.length >= 6;
    draw(); persist(); say('');
    if (won || lost) finish();
  }
  function shake() { var r = $('ml-grid').querySelector('.now'); if (!r) return; r.classList.remove('shake'); void r.offsetWidth; r.classList.add('shake'); }
  $('ml-kb').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-l');
    if (k === 'del') back(); else if (k === 'enter') enter(); else type(k);
  });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (/^[א-ת]$/.test(e.key)) { type(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { back(); e.preventDefault(); }
    else if (e.key === 'Enter') { enter(); e.preventDefault(); }
  });
  $('ml-hint').onclick = function () { if (hint || won || lost) return; hint = true; $('ml-clue').hidden = false; draw(); persist(); CH.used(TOOL, 'hint', { mode: mode }); };

  // ---------- סיום ----------
  function finish() {
    $('ml-clue').hidden = false;
    var daily = mode === 'daily', st = CH.stats(G);
    if (won) { st = CH.record(G, daily, 1, hint ? 1 : 0); if (daily) data.dist[guesses.length - 1]++; }
    else if (daily) data.dist[6]++;
    persist();
    CH.used(TOOL, won ? 'solve' : 'fail', { mode: mode, tries: guesses.length, hint: hint ? 1 : 0 });
    var dots = guesses.map(function (g) { return score(g).map(function (s) { return ['⚫', '🔵', '🟡'][s]; }).join(''); }).join('\n');
    var share = '🔤 Hebrew Wordle' + (daily ? ' #' + CH.dayNum() : mode === 'vs' ? ' · Friend’s challenge' : ' · Unlimited') + '\n' + (won ? 'I solved it in ' + guesses.length + ' of 6 tries' : 'Not this time') + (hint ? ' (with a hint)' : '') + '\n' + dots + (daily && won && st.streak ? '\n🔥 Streak ' + CH.days(st.streak) : '') + '\nWhat about you? 😉';
    var max = Math.max.apply(0, data.dist) || 1;
    var bars = '<div class="ml-dist"><b>Your guesses in the daily word</b>' + data.dist.map(function (n, i) {
      return '<div><span>' + (i < 6 ? i + 1 : '✕') + '</span><i style="width:' + Math.max(6, Math.round(n / max * 100)) + '%"' + (won && daily && i === guesses.length - 1 ? ' class="me"' : '') + '>' + n + '</i></div>';
    }).join('') + '</div>';
    var next = [{ label: daily ? 'Another word, unlimited ←' : 'Another word ←', fn: function () { tab('practice'); } }];
    CH.win({ tool: TOOL, el: $('ml-win'), daily: daily && won, stats: st,
      title: won ? (guesses.length <= 2 ? 'Amazing! 🎉' : guesses.length <= 4 ? 'Very nice! 🎉' : 'You did it! 🎉') : 'Close! The word was ' + W.raw,
      line: '<span>The word: <b>' + W.raw + '</b></span><span>' + W.clue + '</span>',
      extra: daily ? bars : '', share: share, next: next,
      vs: { g: 'mila', i: W.i }, vsMine: { t: won ? guesses.length : 7, h: hint ? 1 : 0, q: 'tries' }, vsWhat: 'the same word',
      vsMsg: won ? '⚔️ Word of the day challenge: I guessed this word in ' + guesses.length + ' tries' + (hint ? ' (with a hint)' : '') + '. Can you do it in fewer?' : '⚔️ Word of the day challenge: this word beat me. Can you do it?' });
  }

  // ---------- לשוניות ----------
  function tab(m) {
    CH.vsReset();
    document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m); });
    start(m);
  }
  document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.onclick = function () { tab(b.getAttribute('data-m')); }; });
  var V = CH.vsIn && CH.vsIn.g === 'mila' && ORDER[CH.vsIn.i] ? CH.vsIn : null;
  if (V && V.i === todayIdx()) { tab('daily'); CH.vsStart(TOOL, 'this word'); }
  else if (V) { document.querySelectorAll('#ml-tabs button').forEach(function (b) { b.setAttribute('aria-selected', 'false'); }); start('vs', V.i); CH.vsStart(TOOL, 'this word'); }
  else tab('daily');

  // התראה יומית "המילה של היום מחכה" - רק באפליקציית אנדרואיד (window.HakelimApp)
  (function () {
    var box = $('ml-rem'), A = window.HakelimApp; if (!box || !A || !A.setReminder) return;
    var on = $('ml-rem-on'), tm = $('ml-rem-time'), K = 'kelim_mila_rem', s = { on: false, h: 20, m: 0 };
    try { s = JSON.parse(localStorage.getItem(K)) || s; } catch (e) {}
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    box.hidden = false; on.checked = !!s.on; tm.value = pad(s.h) + ':' + pad(s.m);
    function apply() {
      var p = (tm.value || '20:00').split(':'); s = { on: on.checked, h: +p[0] || 0, m: +p[1] || 0 };
      try { localStorage.setItem(K, JSON.stringify(s)); } catch (e) {}
      try { A.setReminder(s.on, s.h, s.m); } catch (e) {}
      CH.used(TOOL, s.on ? 'reminder_on' : 'reminder_off', {});
    }
    on.addEventListener('change', apply); tm.addEventListener('change', apply);
    try { A.setReminder(s.on, s.h, s.m); } catch (e) {}
  })();
})();
