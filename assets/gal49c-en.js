/* גל 49, קבוצה c: מזוזה, טבילת כלים, ברקים ורעמים. */
(function (root) {
  'use strict';
  var OPEN = 'בָּרוּךְ אַתָּה יי אֱלֹהֵינוּ מֶלֶךְ הָעוֹלָם ';
  var B = {
    mezuza: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ לִקְבֹּעַ מְזוּזָה',
    kli: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כְּלִי',
    kelim: OPEN + 'אֲשֶׁר קִדְּשָׁנוּ בְּמִצְוֹתָיו וְצִוָּנוּ עַל טְבִילַת כֵּלִים',
    barak: OPEN + 'עוֹשֶׂה מַעֲשֵׂה בְרֵאשִׁית',
    raam: OPEN + 'שֶׁכֹּחוֹ וּגְבוּרָתוֹ מָלֵא עוֹלָם'
  };
  /* [מפתח, שם, פסק, הסבר] */
  var ROOMS = [
    ['salon', 'Living room, bedroom, children’s room', 'Required, with a blessing', 'A living room needs one, and so does a room people sleep in (Shulchan Aruch, Yoreh De’ah 286:2, Rema’s gloss).'],
    ['machsan', 'Storage room inside the home', 'Required', 'A straw or wood storeroom requires one (there, 286:2). If it is very small, ask a rabbi.'],
    ['sherutim', 'Toilet or bathroom', 'Exempt', 'They are not made for dignified living (there, 286:4).'],
    ['nodelet', 'Doorway without a door', 'Required, though some exempt it', 'When there are two doorposts and a lintel. Because of the dispute, ask a rabbi whether to bless (there, 286:15).'],
    ['nomashkof', 'Doorway without a lintel or with only one side', 'Exempt', 'There is no obligation without two doorposts and a lintel (there, 287:1). Arches and columns need to be checked.'],
    ['schirut', 'Rented apartment in the Land of Israel', 'Required at once', 'A tenant in Israel must affix it at once, because of settling the Land of Israel (there, 286:22).'],
    ['mirpeset', 'Balcony, yard, stairs, parking', 'Ask a rabbi', 'Depends on the structure, the ceiling and the use.']
  ];
  var KELIM = [
    ['metal', 'Metal vessels (stainless steel, aluminum, silver)', 'bless', 'Metal tableware requires immersion (Shulchan Aruch, Yoreh De’ah 120:1).'],
    ['glass', 'Glass vessels', 'bless', 'Glass is mentioned in the Shulchan Aruch together with metal (120:1).'],
    ['pirex', 'Heat-resistant glass', 'bless', 'The same law as glass.'],
    ['glazed', 'Glazed earthenware, ceramic or porcelain', 'none', 'According to Rabbi Azriel, ceramic and porcelain need no immersion. A coated earthenware vessel is not obligated, and some are strict and immerse without a blessing.'],
    ['lead', 'Vessel coated with lead inside', 'nobless', 'Rema’s gloss: immerse without a blessing, and that is the custom (120:1).'],
    ['wood', 'Wood', 'none', 'A wooden vessel needs no immersion (Rambam, Forbidden Foods 17:6).'],
    ['stone', 'Stone or marble', 'none', 'Stone vessels need no immersion (there).'],
    ['clay', 'Unglazed earthenware', 'none', 'Not obligated (Rambam, Forbidden Foods 17:6). Ordinary earthenware needs no immersion according to Rabbi Azriel, and some are strict and immerse without a blessing.'],
    ['plastic', 'Plastic, silicone, melamine', 'none', 'They are not among the materials mentioned, and it is accepted to exempt them. Some immerse without a blessing.'],
    ['disposable', 'Disposable aluminum pan', 'ask', 'Rabbi Azriel: it is hard to be lenient, and it is worth buying pans with a kashrut seal. There are other opinions, so ask a rabbi.'],
    ['electric', 'Electric appliance with a metal or glass surface', 'odita', 'According to Rabbi Azriel, an electric appliance that cooks or touches food must be immersed. When water could damage it, a simple kinyan odita may be done: declare before two witnesses that it belongs to a particular non-Jew, and use it as a borrowed utensil.'],
    ['tripod', 'Trivet or pot stand that does not touch food', 'none', 'It does not require immersion (120:4).'],
    ['knife', 'Shechitah knife', 'nobless', 'There is a dispute, and it is good to immerse without a blessing (120:5, Rema’s gloss).'],
    ['borrow', 'Vessel borrowed or rented from a non-Jew', 'none', 'It does not require immersion (120:8). If a Jew bought it and lent it, it does.'],
    ['jew', 'Vessel a Jew made for himself from a Jew’s materials', 'none', 'The duty applies to a vessel that came from a non-Jew (120:10).']
  ];
  var VERDICT = { bless: 'Immerse with a blessing', nobless: 'Immerse without a blessing', none: 'No immersion needed', ask: 'A question for a rabbi', odita: 'A simple kinyan odita is possible instead of immersion, when water could damage it' };

  function find(list, k) { return list.filter(function (x) { return x[0] === k; })[0] || list[0]; }
  function room(k) { var r = find(ROOMS, k); return { verdict: r[2], why: r[3] }; }
  /* גובה המשקוף ואורך בית המזוזה בסנטימטרים; טפח בערך 8 ס"מ */
  function height(door, len) {
    door = Number(door); len = Number(len);
    if (!(door >= 100 && door <= 600) || !(len > 0 && len <= 60)) return { ok: false, text: 'Enter a doorway height between 100 and 600 cm and a case length of up to 60 cm.' };
    var low = Math.ceil(door * 2 / 3), high = Math.floor(door - 8), last = high - len;
    if (last < low) return { ok: false, low: low, high: high, text: 'The mezuzah case is too long for the upper third of such a doorway. Choose a shorter case or ask a rabbi.' };
    return { ok: true, low: low, high: high, text: 'Bottom of the case: at ' + low + ' cm from the floor or slightly more. Its top: no higher than ' + high + ' cm.' };
  }
  function kli(k, count) {
    var r = find(KELIM, k), n = Number(count) || 1;
    var out = { code: r[2], verdict: VERDICT[r[2]], why: r[3], blessing: r[2] === 'bless' ? (n > 1 ? B.kelim : B.kli) : '' };
    return out;
  }
  /* what: barak | raam | both ; late: עבר יותר מכדי דיבור ; again: כבר ברכתם ; cleared: השמים התבהרו מאז */
  function storm(what, late, again, cleared) {
    if (late) return { blessing: '', text: 'More time has passed than it takes to say a short phrase: do not bless now. Wait for the next lightning or thunder.' };
    if (again && !cleared) return { blessing: '', text: 'You have already blessed and the clouds have not cleared: the first blessing covers it, and you do not bless again.' };
    if (what === 'raam') return { blessing: B.raam, text: 'On thunder it is customary to bless “שכוחו וגבורתו מלא עולם”.' };
    if (what === 'both') return { blessing: B.barak, text: 'Lightning and thunder together: one blessing, “עושה מעשה בראשית”, for both.' };
    return { blessing: B.barak, text: 'On lightning it is customary to bless “עושה מעשה בראשית”.' };
  }
  function distance(sec) {
    sec = Number(sec);
    if (!(sec >= 0 && sec <= 120)) return 'Enter a number of seconds between 0 and 120.';
    var km = sec * 343 / 1000;
    return 'The lightning was about ' + km.toFixed(1) + ' km away.' + (sec <= 30 ? ' That is close: go indoors.' : '');
  }

  var api = { B: B, ROOMS: ROOMS, KELIM: KELIM, VERDICT: VERDICT, room: room, height: height, kli: kli, storm: storm, distance: distance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (!root.document) return;

  function $(el, s) { return el.querySelector('[data-g49-' + s + ']'); }
  function copy(text, note) {
    function done() { note.textContent = 'Text copied.'; }
    function fail() { note.textContent = 'Select the text and copy it manually.'; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, fail); else fail();
  }
  function share(text, note) {
    if (navigator.share) navigator.share({ text: text, url: location.href }).catch(function () {});
    else copy(text + '\n' + location.href, note);
  }
  function actions(el, get) {
    var note = $(el, 'msg');
    $(el, 'copy').addEventListener('click', function () { copy(get(), note); });
    $(el, 'share').addEventListener('click', function () { share(get(), note); });
  }
  function on(input, fn) { input.addEventListener('input', fn); input.addEventListener('change', fn); }

  function mezuza(el) {
    var sel = $(el, 'room'), door = $(el, 'door'), len = $(el, 'len');
    function draw() {
      var r = room(sel.value);
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'height').textContent = height(door.value, len.value).text;
    }
    [sel, door, len].forEach(function (x) { on(x, draw); });
    actions(el, function () { return B.mezuza; });
    draw();
  }
  function tvila(el) {
    var sel = $(el, 'kli'), count = $(el, 'count'), cur = '';
    function draw() {
      var r = kli(sel.value, count.value);
      cur = r.blessing;
      $(el, 'verdict').textContent = r.verdict + '. ' + r.why;
      $(el, 'bless').textContent = cur || (r.code === 'odita' ? 'With kinyan odita there is no blessing.' : r.code === 'nobless' ? 'Immerse without a blessing.' : r.code === 'none' ? 'No blessing.' : 'Check first, then bless as instructed.');
    }
    [sel, count].forEach(function (x) { on(x, draw); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  function storms(el) {
    var what = 'barak', nusach = 'with', late = $(el, 'late'), again = $(el, 'again'), cleared = $(el, 'cleared'), cur = '';
    var btns = el.querySelectorAll('[data-g49-what]');
    function draw() {
      var r = storm(what, late.checked, again.checked, cleared.checked);
      cur = nusach === 'marokko' ? r.blessing.replace(OPEN, 'בָּרוּךְ ') : r.blessing;
      $(el, 'verdict').textContent = r.text;
      $(el, 'bless').textContent = cur || 'No blessing now.';
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        what = b.getAttribute('data-g49-what');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    var nb = el.querySelectorAll('[data-g49-nusach]');
    nb.forEach(function (b) {
      b.addEventListener('click', function () {
        nusach = b.getAttribute('data-g49-nusach');
        nb.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        draw();
      });
    });
    [late, again, cleared].forEach(function (x) { on(x, draw); });
    var sec = $(el, 'sec');
    on(sec, function () { $(el, 'dist').textContent = distance(sec.value); });
    actions(el, function () { return cur || $(el, 'verdict').textContent; });
    draw();
  }
  root.document.querySelectorAll('[data-g49="mezuza"]').forEach(mezuza);
  root.document.querySelectorAll('[data-g49="tvila"]').forEach(tvila);
  root.document.querySelectorAll('[data-g49="reamim"]').forEach(storms);
})(typeof window !== 'undefined' ? window : {});
