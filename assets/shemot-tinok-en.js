/* שמות לתינוק: לבנים ולבנות, עם משמעות – הכלים של גילעד רחמים */
(function () {
  var app = document.getElementById('sh'); if (!app) return;
  // שם|משמעות|מקור: ת = תנ"ך, מ = מסורת וחז"ל, ח = עברית חדשה
  var B = "אברהם|Avraham – father of many nations|ת;יצחק|Yitzchak – from laughter and joy|ת;יעקב|Yaakov – from heel, he held his brother’s heel|ת;יוסף|Yosef – God will add|ת;משה|Moshe – drawn from the water|ת;אהרן|Aharon – the High Priest, brother of Moshe|ת;דוד|David – beloved, friend|ת;שלמה|Shlomo – from peace and completeness|ת;אליהו|Eliyahu – my God is the Lord|ת;שמואל|Shmuel – his name is God, \"I asked him of God\"|ת;נתן|Natan – giving, gift|ת;נתנאל|Netanel – God gave, a gift from God|ת;יהונתן|Yehonatan – God gave|ת;יונתן|Yonatan – God gave|ת;אריאל|Ariel – lion of God, a name for Jerusalem|ת;אורי|Uri – my light|ת;אור|Or – light|ח;איתי|Itai – God is with me|ת;איתן|Eitan – firm, steadfast and strong|ת;אלון|Alon – oak, a strong tree|ת;אביב|Aviv – spring, the season of renewal|ח;עומר|Omer – sheaf of grain|ת;עידו|Ido – a prophet in the Bible, from testimony|ת;עמית|Amit – friend, companion|ח;נועם|Noam – pleasant and beauty|ת;יואב|Yoav – God is father|ת;יהודה|Yehudah – thanks to God|ת;בנימין|Binyamin – son of the right hand, beloved son|ת;ראובן|Reuven – see, a son|ת;שמעון|Shimon – God heard|ת;לוי|Levi – accompanying, joined|ת;דן|Dan – judgment, justice|ת;נפתלי|Naftali – struggle and perseverance|ת;גד|Gad – good fortune|ת;אשר|Asher – happiness and joy|ת;יששכר|Yissachar – there is a reward|ת;זבולון|Zevulun – from zevul, a dwelling of honor|ת;אפרים|Ephraim – fruit and fertility|ת;מנשה|Menashe – forgetting sorrow|ת;יהושע|Yehoshua – God saves|ת;כלב|Kalev – whole heart|ת;גדעון|Gidon – hero, warrior|ת;שמשון|Shimshon – from sun (shemesh)|ת;שאול|Shaul – asked for|ת;אלישע|Elisha – my God is salvation|ת;ישעיהו|Yeshayahu – salvation of God|ת;ירמיהו|Yirmiyahu – God will raise up|ת;יחזקאל|Yechezkel – God will strengthen|ת;דניאל|Daniel – God is my judge|ת;עזרא|Ezra – help|ת;נחמיה|Nechemiah – comfort of God|ת;מרדכי|Mordechai – hero of the Book of Esther|ת;עובדיה|Ovadiah – servant of God|ת;יונה|Yonah – dove, the bird of peace|ת;מיכאל|Michael – who is like God|ת;גבריאל|Gavriel – might of God|ת;רפאל|Refael – God will heal|ת;אוריאל|Uriel – light of God|ת;עזריאל|Azriel – help of God|ת;אליאב|Eliav – my father is God|ת;אלעד|Elad – God is forever|ת;אליעזר|Eliezer – my God is help|ת;אלחנן|Elchanan – God was gracious|ת;חנן|Chanan – kindness and grace|ת;מתן|Matan – gift|ת;ישי|Yishai – gift, there is|ת;ידידיה|Yedidyah – beloved friend of God|ת;יאיר|Yair – will spread light|ת;מאיר|Meir – spreads light|מ;הלל|Hillel – praise|מ;עקיבא|Akiva – from heel|מ;נחמן|Nachman – comfort|מ;מנחם|Menachem – brings comfort|מ;שלום|Shalom – peace|מ;חיים|Chaim – life|מ;ברוך|Baruch – blessed|ת;טוביה|Tuvyah – goodness of God|ת;צבי|Tzvi – beauty and splendor|מ;אריה|Aryeh – lion, bravery|מ;זאב|Zeev – wolf, courage|מ;דביר|Dvir – the inner sanctuary of the Temple|ת;הראל|Harel – mountain of God|ת;נריה|Neriyah – lamp of God|ת;אלרועי|Elroi – God is my shepherd|ח;ינון|Yinon – a name of the Messiah|ת;אופק|Ofek – horizon|ח;רועי|Roi – my shepherd|ח;ליאור|Lior – light is mine|ח;עדי|Adi – jewel, ornament|ת;גיא|Guy – valley|ח;טל|Tal – morning dew|ח;יובל|Yuval – stream, the Jubilee year|ת;נדב|Nadav – generous|ת;אביתר|Evyatar – father of plenty, abundance|ת;שילה|Shilo – site of the Tabernacle|ת;עמרי|Omri – a king of Israel|ת;אסף|Asaf – a poet of the Psalms|ת;יגאל|Yigal – will redeem|ת;ניר|Nir – plowed field|ת;רון|Ron – song and singing for joy|ח;שחר|Shachar – dawn, start of the day|ח;תומר|Tomer – date palm|ח;עוז|Oz – mighty strength|ח;נחום|Nachum – comfort|ת;חגי|Chagai – celebration|ת;זכריה|Zecharyah – God remembered|ת;יחיאל|Yechiel – may God give life|ת;אלקנה|Elkanah – God acquired|ת;מלאכי|Malachi – my messenger|ת;אוריה|Uriyah – God is my light|ת;ישראל|Yisrael – prevailed with God|ת;פנחס|Pinchas – a priest zealous for God|ת;אביחי|Avichai – my father lives|ת;בועז|Boaz – strength is in him|ת;יוחנן|Yochanan – God was gracious|ת;אלישיב|Elyashiv – God will restore|ת;יהושפט|Yehoshafat – God judged|ת;עמנואל|Immanuel – God is with us|ת;שגיא|Sagi – great, exalted|ח;נבו|Nevo – Mount Nebo|ת;אלנתן|Elnatan – God gave|ת;אחיה|Achiyah – my brother is God|ת;ברק|Barak – lightning, light|ת;יהלי|Yahali – light, glow|ח;אליאור|Elior – my God is light|ח;שמעיה|Shemayah – God heard|ת";
  var G = "שרה|Sarah – princess|ת;רבקה|Rivka – our matriarch, wife of Yitzchak|ת;רחל|Rachel – ewe, innocence|ת;לאה|Leah – our matriarch, wife of Yaakov|ת;מרים|Miriam – the prophetess, sister of Moshe|ת;דבורה|Devorah – the prophetess and judge|ת;אסתר|Esther – queen in the Book of Esther, \"star\" in Persian|ת;רות|Rut – friendship and companionship|ת;נעמי|Naomi – pleasant|ת;חנה|Chana – charm and kindness|ת;אביגיל|Avigayil – my father’s joy|ת;יעל|Yael – ibex, heroine of the Song of Devorah|ת;מיכל|Michal – who is like God|ת;תמר|Tamar – date palm|ת;אלישבע|Elisheva – my God is an oath|ת;בתיה|Batyah – daughter of God|ת;ציפורה|Tzipporah – bird|ת;יוכבד|Yocheved – God is glory|ת;שירה|Shira – song|ח;נועה|Noa – one of the daughters of Tzelofchad, movement|ת;אורה|Orah – light|ת;אוריה|Oriyah – light of God|ח;מאיה|Maya – water, spring|ח;טליה|Talya – dew of God|ח;הדס|Hadas – myrtle, a fragrant plant, the Hebrew name of Esther|ת;הדר|Hadar – beauty and splendor|ח;הילה|Hila – halo of light|ח;יהודית|Yehudit – heroine of the Hasmonean era|מ;אילה|Ayala – doe, gazelle|ח;איילת|Ayelet – the morning star|ת;נוגה|Noga – glow|ח;שקד|Shaked – almond, the first blossom|ח;מעיין|Maayan – spring of water|ח;עדי|Adi – jewel, ornament|ת;עדן|Eden – Garden of Eden, delight|ת;ליה|Liya – I belong to God|ח;ליאת|Liat – you are mine|ח;אביה|Aviyah – my father is God|ת;אפרת|Efrat – fertility|ת;אלה|Elah – terebinth tree|ת;אסנת|Osnat – wife of Yosef|ת;גאולה|Geulah – redemption|ח;שלומית|Shlomit – peace|ת;שושנה|Shoshana – lily flower|ת;ורד|Vered – rose flower|ח;שני|Shani – precious scarlet color|ת;רננה|Renana – singing and joy|ח;רינה|Rina – joy and song|ח;רוני|Roni – my joy|ח;טובה|Tova – good|מ;חיה|Chaya – life|מ;פנינה|Pnina – pearl|ת;מלכה|Malka – queen|מ;נחמה|Nechama – comfort|מ;בת שבע|Bat Sheva – daughter of the oath|ת;אביטל|Avital – my father is dew|ת;נעמה|Naama – pleasant|ת;עטרה|Atara – crown|ת;יפה|Yafa – beauty|מ;דינה|Dina – judgment, justice|ת;הודיה|Hodaya – thanks to God|ח;נוי|Noy – beauty|ח;אגם|Agam – lake, calm water|ח;יערה|Yaara – honeycomb|ח;נטע|Neta – sapling|ת;אלומה|Aluma – sheaf of grain|ח;מוריה|Moriah – Mount Moriah|ת;ירדן|Yarden – the Jordan River|ח;גפן|Gefen – grapevine|ח;תהילה|Tehila – praise|ת;תפארת|Tiferet – beauty and honor|ת;אמונה|Emuna – faith|ח;יסכה|Yiska – another name for our matriarch Sarah|ת;אורית|Orit – light|ח;חגית|Chagit – celebration|ת;גילה|Gila – joy|ח;נאוה|Nava – beautiful|ת;רעות|Reut – friendship|ח;שלהבת|Shalhevet – flame|ת;זהבה|Zehava – gold|ח;אושרת|Oshrat – happiness|ח;טל|Tal – morning dew|ח;שחר|Shachar – dawn, start of the day|ח;אור|Or – light|ח;ליבי|Libi – my heart|ח;אדר|Adar – the month of joy, mighty|ח;אביגיל|Avigayil – my father’s joy|ת;אסתר|Esther – star|ת;צופיה|Tzofiya – watching, observing|ח;רוחמה|Ruchama – shown compassion, beloved|ת;שילת|Shilat – I asked her from God|ח;נגה|Noga – glow|ח;בשמת|Bosmat – sweet fragrance|ת;חמוטל|Chamutal – mother of King Yehoachaz|ת;ענבל|Inbal – the clapper of a bell|ח;ענבר|Inbar – amber, a gemstone|ח;הלל|Hallel – praise|ח";
  function parse(s) {
    var seen = {}, out = [];
    s.split(';').forEach(function (x) { var p = x.split('|'); if (!p[0] || seen[p[0]]) return; seen[p[0]] = 1; out.push({ n: p[0], m: p[1], s: p[2] }); });
    return out.sort(function (a, b) { return a.n.localeCompare(b.n, 'he'); });
  }
  var sex = app.dataset.sex === 'g' ? 'g' : 'b', all = parse(sex === 'g' ? G : B), SRC = { 'ת': 'From the Bible', 'מ': 'From tradition', 'ח': 'Modern Hebrew' };
  var q = document.getElementById('sh-q'), list = document.getElementById('sh-list'), cnt = document.getElementById('sh-count'),
      favEl = document.getElementById('sh-fav'), favBox = document.getElementById('sh-favbox'), letters = document.getElementById('sh-letters');
  var flt = { letter: '', src: '', short: false }, KEY = 'shemot-fav-' + sex, fav = [], firstUse = true;
  try { fav = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  function used(how) { if (!firstUse && how === 'search') return; firstUse = false; try { window.toolUsed && window.toolUsed('shemot_' + (sex === 'g' ? 'banot' : 'banim'), { how: how }); } catch (e) {} }
  var L = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
  letters.innerHTML = '<button type="button" data-l="" aria-pressed="true">All</button>' + L.filter(function (l) { return all.some(function (x) { return x.n[0] === l; }); })
    .map(function (l) { return '<button type="button" lang="he" data-l="' + l + '" aria-pressed="false">' + l + '</button>'; }).join('');
  function norm(s) { return s.replace(/[ךםןףץ]/g, function (c) { return 'כמנפצ'['ךםןףץ'.indexOf(c)]; }); }
  // חיפוש לפי משמעות: בלי תלות בכתיב מלא או חסר (כוח/כח, גיבור/גבור), ועם מילים נרדפות
  function loose(s) { return norm(s).replace(/[\u0591-\u05C7״׳"']/g, '').replace(/[וי]/g, ''); }
  var SYN = [
    ['strength', 'power', 'strong', 'might', 'bravery', 'brave', 'hero', 'mighty', 'powerful', 'courage', 'valiant', 'warrior', 'firm', 'steadfast'],
    ['joy', 'joyful', 'laughter', 'gladness', 'song', 'sing', 'delight', 'cheer'],
    ['light', 'illuminat', 'glow', 'shine', 'spark', 'lightning', 'sunrise', 'bright'],
    ['peace', 'calm', 'complete', 'whole'],
    ['love', 'beloved', 'darling', 'friend', 'affection'],
    ['beauty', 'beautiful', 'splendor', 'pleasant', 'charm', 'lovely'],
    ['faith', 'loyal', 'trust', 'confidence'],
    ['blessing', 'blessed', 'bless'],
    ['wisdom', 'wise', 'understanding', 'insight', 'knowledge'],
    ['king', 'queen', 'royal', 'prince', 'princess'],
    ['nature', 'flower', 'lily', 'rose', 'tree'],
    ['god', 'God', 'Yah', 'Hashem', 'the Lord']
  ];
  function terms(t) {
    var l = loose(t), ts = { t: t, s: [t], l: l.length >= 3 ? [l] : [], w: [] };
    SYN.forEach(function (g) {
      if (!g.some(function (w) { return norm(w) === t || (t.length >= 3 && loose(w) === l); })) return;
      if (t.length < 3) ts.s = ts.s.filter(function (w) { return w !== t; });
      g.forEach(function (w) { var a = norm(w); if (a.length < 3) { if (ts.w.indexOf(a) < 0) ts.w.push(a); } else if (ts.s.indexOf(a) < 0) ts.s.push(a); });
    });
    return ts;
  }
  function hit(x, ts, lz) {
    var n = norm(x.n), m = norm(x.m);
    if (!lz && n.indexOf(ts.t) >= 0) return true;
    if (lz) { var ln = loose(x.n), lm = loose(x.m); return ts.l.some(function (w) { return ln.indexOf(w) >= 0 || lm.indexOf(w) >= 0; }); }
    return ts.s.some(function (w) { return n.indexOf(w) >= 0 || m.indexOf(w) >= 0; }) ||
      ts.w.some(function (w) { return (' ' + m.replace(/[,.;:()\-–]/g, ' ') + ' ').indexOf(' ' + w + ' ') >= 0; });
  }
  function render() {
    var t = norm(q.value.trim()), ts = t ? terms(t) : null;
    function pick(lz) {
      return all.filter(function (x) {
        if (flt.letter && x.n[0] !== flt.letter) return false;
        if (flt.src && x.s !== flt.src) return false;
        if (flt.short && x.n.replace(/ /g, '').length > 3) return false;
        return !t || hit(x, ts, lz);
      });
    }
    // כתיב מלא או חסר (גיבור/גבור) – רק כשבכתיב המדויק אין אף תוצאה
    var r = pick(false); if (!r.length && ts && ts.l.length) r = pick(true);
    cnt.textContent = r.length + ' names';
    list.innerHTML = r.map(function (x) {
      var on = fav.indexOf(x.n) >= 0;
      return '<li><button type="button" class="sh-star" data-f="' + x.n + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from favorites' : 'Add to favorites') + ': ' + x.n + '">' + (on ? '★' : '☆') + '</button>' +
        '<b lang="he">' + x.n + '</b><span>' + x.m + '</span><small>' + SRC[x.s] + '</small></li>';
    }).join('') || '<li class="sh-none">No names found. Try another letter or another word.</li>';
  }
  function renderFav() {
    favBox.hidden = !fav.length;
    favEl.innerHTML = fav.map(function (n) { return '<button type="button" lang="he" data-f="' + n + '" aria-label="Remove: ' + n + '">' + n + ' ✕</button>'; }).join('');
    var a = document.getElementById('sh-wa');
    a.href = 'https://wa.me/?text=' + encodeURIComponent('Names we loved ' + (sex === 'g' ? 'for a girl' : 'for a boy') + ': ' + fav.join(', ') + '\nWe picked them here: ' + location.origin + location.pathname);
  }
  function toggle(n) {
    var i = fav.indexOf(n); if (i >= 0) fav.splice(i, 1); else { fav.push(n); used('fav'); }
    try { localStorage.setItem(KEY, JSON.stringify(fav)); } catch (e) {}
    render(); renderFav();
  }
  app.addEventListener('click', function (e) {
    var f = e.target.closest('[data-f]'); if (f) return toggle(f.dataset.f);
    var l = e.target.closest('[data-l]');
    if (l) { flt.letter = l.dataset.l; letters.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === l); }); used('letter'); return render(); }
    var s = e.target.closest('[data-src]');
    if (s) { var v = s.dataset.src; app.querySelectorAll('[data-src]').forEach(function (b) { b.setAttribute('aria-pressed', b === s); });
      flt.short = v === 'short'; flt.src = v === 'short' ? '' : v; used('filter'); return render(); }
  });
  document.getElementById('sh-rand').addEventListener('click', function () {
    var x = all[Math.floor(Math.random() * all.length)], o = document.getElementById('sh-pick');
    o.hidden = false; o.innerHTML = '<p class="big" lang="he">' + x.n + '</p><p>' + x.m + ' · ' + SRC[x.s] + '</p><button type="button" class="btn btn-line btn-sm" data-f="' + x.n + '">☆ Add to favorites</button>';
    used('random');
  });
  q.addEventListener('input', function () { used('search'); render(); });
  render(); renderFav();
})();
