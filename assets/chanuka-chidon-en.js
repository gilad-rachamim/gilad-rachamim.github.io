// חידון חנוכה למשפחה: שלוש רמות, 10 שאלות בכל סיבוב, הסבר קצר אחרי כל תשובה, ושני צוותים לשולחן.
// השאלות: גמרא שבת כא ע"ב, "על הניסים", נוסח ההדלקה (עדות המזרח) ומנהגי מרוקו מדף החנוכה.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('cd-app')) return;
  // [שאלה, תשובה נכונה, [3 תשובות לא נכונות], הסבר]
  var Q = {
    ktanim: [
      ['How many days is Hanukkah celebrated?', '8 days', ['7 days', '3 days', '10 days'], 'Eight days, like the eight days the oil kept burning.'],
      ['How many candles do we light on the first night, not counting the shamash?', 'One candle', ['Two candles', 'Eight candles', 'Four candles'], 'One candle on the first night, and one more is added each night.'],
      ['What do we call the candle that helps light the others?', 'The shamash', ['The king', 'The guard', 'The Maccabee'], 'The shamash “serves” the other candles, so it stands to the side or higher up.'],
      ['What did the Hasmoneans find in the Temple?', 'One jar of pure oil', ['A Torah scroll', 'A golden sword', 'Eight dreidels'], 'The Greeks had defiled all the oil, and only one jar with the High Priest’s seal was found.'],
      ['How many days’ worth of oil was in the jar?', 'One day', ['Eight days', 'A week', 'A month'], 'It held enough oil for only one day, and by a miracle it burned for eight.'],
      ['What is written on the dreidel in Israel?', 'Nun, Gimel, Hei, Pei (נ ג ה פ)', ['Nun, Gimel, Hei, Shin (נ ג ה ש)', 'Alef, Bet, Gimel, Dalet (א ב ג ד)', 'Shin, Lamed, Vav, Mem (ש ל ו ם)'], '“A great miracle happened here.” Outside Israel there is a Shin – “A great miracle happened there.”'],
      ['Which food fried in oil do we eat on Hanukkah?', 'Sufganiyot (doughnuts) and latkes', ['Matzah', 'Hamantaschen', 'Apple in honey'], 'Foods made with oil recall the miracle of the jar of oil.'],
      ['Who was the hero who led the Hasmoneans into battle?', 'Judah Maccabee', ['King David', 'Moses', 'Samson'], 'Judah, son of Mattathias, led the war against the Greek army.'],
      ['How many candles do we light on the eighth night, not counting the shamash?', 'Eight candles', ['One candle', 'Seven candles', 'Nine candles'], 'On the last night all eight candles burn, plus the shamash.'],
      ['What did the Greeks defile in the Temple?', 'The oils', ['The bread', 'The water', 'The fruit'], 'When the Greeks entered the Sanctuary, they defiled all the oil.'],
      ['May you read a book by the light of the Hanukkah candles?', 'No, we only look at them', ['Yes, that is what they are for', 'Only on the eighth day', 'Only children'], '“We are not permitted to use them, only to look at them” – so we say in “HaNerot Halalu”.'],
      ['What do we sing about in “Maoz Tzur”?', 'The deliverances G-d performed for the people of Israel', ['Shabbat', 'Only Purim', 'Sufganiyot'], 'Each verse of Maoz Tzur tells of a different rescue: Egypt, Babylon, Purim and Hanukkah.']
    ],
    gdolim: [
      ['On which date does Hanukkah begin?', '25 Kislev', ['15 Shevat', '1 Tevet', '14 Adar'], 'The first candle is lit in the evening, and 25 Kislev is the first day of the holiday.'],
      ['Who was the father of the Hasmonean family?', 'Mattathias son of Yochanan the High Priest', ['Aaron the Priest', 'Ezra the Scribe', 'Samuel the Prophet'], 'So it appears in the “Al HaNissim” prayer.'],
      ['What is added to the prayers and to Birkat Hamazon on Hanukkah?', 'Al HaNissim', ['Yaaleh VeYavo', 'Aneinu', 'Mashiv HaRuach'], 'In “Al HaNissim” we give thanks for the miracle and the deliverance in the days of the Hasmoneans.'],
      ['Which kingdom rose against the people of Israel in the Hanukkah story?', 'The Greek kingdom', ['The Persian kingdom', 'The Babylonian kingdom', 'The Egyptian kingdom'], 'So it appears in the “Al HaNissim” prayer.'],
      ['What did the Greeks try to do to the people of Israel?', 'Make them forget the Torah and the mitzvot', ['Exile them to Babylon', 'Turn them into slaves in Egypt', 'Collect a tax from them'], 'According to “Al HaNissim” – to make them forget the Torah and abandon the commandments. It was a war over the spirit.'],
      ['Which blessing is added only on the first night?', 'Shehecheyanu', ['Borei Pri HaGafen', 'Hamotzi', 'Hagomel'], 'On the first night we say three blessings, and on the other nights two.'],
      ['How many candles are lit over the whole holiday, not counting the shamash candles?', '36', ['8', '44', '64'], '1+2+3+4+5+6+7+8 = 36. With the shamash candles – 44.'],
      ['Which psalm is said after lighting in the Sephardi rite?', 'Mizmor Shir Chanukat HaBayit', ['Shir HaMaalot', 'Ashrei', 'Hashem Ro’i'], 'Psalm 30. Its title suits the dedication of the Temple.'],
      ['Which heroine is connected to the Hanukkah stories?', 'Judith', ['Esther', 'Deborah', 'Ruth'], 'Judith saved her town from the enemy army.'],
      ['Which month begins in the middle of Hanukkah?', 'Tevet', ['Shevat', 'Adar', 'Cheshvan'], 'Rosh Chodesh Tevet falls during the holiday, so the Rosh Chodesh Musaf prayer is added.'],
      ['From which place did the Hasmoneans set out to war?', 'Modiin', ['Jerusalem', 'Hebron', 'Safed'], 'Mattathias and his sons lived in Modiin, and the revolt began there.'],
      ['What does the word “Hanukkah” mean?', 'Rededication of the altar and the Temple', ['Rest', 'Light', 'Oil'], 'After the victory they purified the Temple and dedicated the altar anew.']
    ],
    mevugarim: [
      ['In which tractate of the Talmud does the story of the miracle of the oil appear?', 'Shabbat', ['Berachot', 'Megillah', 'Pesachim'], 'Tractate Shabbat, page 21b: “What is Hanukkah?”'],
      ['According to Beit Hillel, how do we light?', 'Add one candle each night', ['Start with eight and decrease', 'One candle every night', 'Eight candles every night'], 'Beit Hillel: keep adding. That is the practice.'],
      ['And according to Beit Shammai?', 'Start with eight and decrease', ['Add one candle each night', 'One candle every night', 'Only two candles'], 'Beit Shammai: “On the first day one lights eight, and from then on one steadily decreases.”'],
      ['According to the Talmud, what is the basic mitzvah?', 'One candle per household each night', ['Eight candles per person', 'A candle in the synagogue only', 'A candle on the first night only'], '“The mitzvah of Hanukkah is one candle for a man and his household.” Anything more is an enhancement.'],
      ['On how many days of Hanukkah do we say the full Hallel?', 'All eight days', ['Only the first day', 'Only on Shabbat', 'None'], 'The complete Hallel is said on all eight days.'],
      ['Which name is spelled by the first letters of the verses of “Maoz Tzur”?', 'Mordechai', ['Judah', 'Abraham', 'Mattathias'], 'The siddur’s sign is “Mordechai Chazak” – מ, ר, ד, כ, י, followed by ח, ז, ק.'],
      ['“Mizmor Shir Chanukat HaBayit” – which chapter of Psalms is it?', 'Psalm 30', ['Psalm 23', 'Psalm 91', 'Psalm 150'], 'Psalm 30, “I will extol You, Hashem, for You have lifted me up.”'],
      ['What does “pirsumei nisa” mean?', 'Publicizing the miracle', ['Saving the oil', 'Praying with the congregation', 'Eating sufganiyot'], 'The candles are meant to tell everyone who sees them about the miracle.'],
      ['In Moroccan custom – are the candles lit before or after the evening prayer (Arvit)?', 'After Arvit', ['Before Arvit', 'Only in the morning', 'In the middle of Arvit'], 'In Morocco they always lit after Arvit, and prayed early, at sunset.'],
      ['In Moroccan custom – what is done on the ninth day?', 'A bonfire that burns the leftover wicks and oil', ['A fast', 'Light one more candle', 'Read the Megillah'], 'A big bonfire, made publicly and joyfully.'],
      ['How do people greet each other on Hanukkah in Moroccan custom?', '“Chanukah Mevorechet” (a blessed Hanukkah)', ['“Gmar Chatimah Tovah”', '“Chag Kasher VeSameach”', '“Shanah Tovah”'], 'That is how they customarily greeted one another.'],
      ['In Moroccan custom, how do people respond after the candle-lighting blessings?', 'A long, sung “Amen”', ['They stay silent', 'Only “Baruch Hu uvaruch Shemo”', 'They clap'], 'Moroccan Jews have responded this way for generations.'],
      ['In Moroccan custom – at what height was the menorah lit?', 'Above ten handbreadths, inside the home', ['Only on the floor', 'Only outside the home', 'Specifically below three handbreadths'], 'Because they lit indoors, they were not strict about lighting below ten handbreadths.']
    ]
  };
  var LV = { ktanim: 'Young children', gdolim: 'Older children', mevugarim: 'Adults' };
  var game = null;
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function start(lv) {
    var teams = $('cd-teams').checked;
    game = { lv: lv, list: shuffle(Q[lv]).slice(0, 10), i: 0, score: [0, 0], teams: teams };
    if (window.toolUsed) window.toolUsed('chanuka_chidon', { how: 'add' });
    ask();
  }
  function who() { return game.teams ? (game.i % 2 === 0 ? 'Team A' : 'Team B') : ''; }
  function ask() {
    var q = game.list[game.i], opts = shuffle([q[1]].concat(q[2]));
    $('cd-app').innerHTML = '<p class="cd-k">' + LV[game.lv] + ' · Question ' + (game.i + 1) + ' of ' + game.list.length + (game.teams ? ' · Turn: <b>' + who() + '</b>' : '') + '</p>' +
      '<h2 class="cd-q">' + esc(q[0]) + '</h2><div class="cd-opts">' +
      opts.map(function (o) { return '<button type="button" class="cd-o">' + esc(o) + '</button>'; }).join('') + '</div><div id="cd-fb"></div>';
    [].forEach.call(document.querySelectorAll('.cd-o'), function (b) { b.onclick = function () { answer(b, q); }; });
  }
  function answer(btn, q) {
    var ok = btn.textContent === q[1];
    if (ok) game.score[game.teams ? game.i % 2 : 0]++;
    [].forEach.call(document.querySelectorAll('.cd-o'), function (b) { b.disabled = true; if (b.textContent === q[1]) b.classList.add('ok'); });
    if (!ok) btn.classList.add('no');
    var last = game.i === game.list.length - 1;
    $('cd-fb').innerHTML = '<p class="cd-fb ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? 'Correct! 🎉' : 'Not this time.') + '</b> ' + esc(q[3]) + '</p>' +
      '<button type="button" class="btn btn-gold" id="cd-next">' + (last ? 'See the result' : 'Next question') + '</button>';
    $('cd-next').onclick = function () { game.i++; if (last) end(); else ask(); };
    $('cd-next').focus();
  }
  function end() {
    var s = game.score, txt, msg;
    if (game.teams) {
      txt = 'Team A: ' + s[0] + ' · Team B: ' + s[1];
      msg = s[0] === s[1] ? 'It’s a tie! Everyone wins 🕎' : (s[0] > s[1] ? 'Team A wins! 🕎' : 'Team B wins! 🕎');
    } else {
      txt = s[0] + ' out of ' + game.list.length;
      msg = s[0] >= 9 ? 'Hanukkah champions! 🕎' : (s[0] >= 6 ? 'Very nice! 🕎' : 'Every candle adds light – one more round? 🕎');
    }
    var share = 'We played a Hanukkah quiz (' + LV[game.lv] + '): ' + txt + '. Who can do better? 🕎\n' + location.origin + '/kodesh/chanuka/chidon/';
    $('cd-app').innerHTML = '<p class="cd-k">' + LV[game.lv] + '</p><h2 class="cd-q">' + msg + '</h2><p class="cd-score">' + txt + '</p>' +
      '<div class="actions"><button type="button" class="btn btn-gold" id="cd-again">Another round</button>' +
      '<button type="button" class="btn btn-line" id="cd-lv">Choose another level</button>' +
      '<a class="btn btn-line" id="cd-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(share) + '"><svg class="ic"><use href="#wa"/></svg> Challenge another family</a></div>';
    $('cd-again').onclick = function () { start(game.lv); };
    $('cd-lv').onclick = menu;
    $('cd-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chidon', { how: 'wa' }); };
  }
  function menu() {
    $('cd-app').innerHTML = '<h2 class="cd-q">Choose a level</h2><div class="cd-lvls">' +
      Object.keys(LV).map(function (k) { return '<button type="button" class="cd-lv" data-lv="' + k + '"><b>' + LV[k] + '</b><span>' + Q[k].length + ' questions, 10 per round</span></button>'; }).join('') + '</div>';
    [].forEach.call(document.querySelectorAll('.cd-lv'), function (b) { b.onclick = function () { start(b.getAttribute('data-lv')); }; });
  }
  window.CHANUKA_CHIDON = Q;
  menu();
})();
