/* שמות לתינוק: לבנים ולבנות, עם משמעות – הכלים של גילעד רחמים */
(function () {
  var app = document.getElementById('sh'); if (!app) return;
  // שם|משמעות|מקור: ת = תנ"ך, מ = מסורת וחז"ל, ח = עברית חדשה
  var B = "אברהם|Avraham – père d’une multitude de nations|ת;יצחק|Yitshak – du rire et de la joie|ת;יעקב|Yaakov – du talon : il tenait le talon de son frère|ת;יוסף|Yossef – Dieu ajoutera|ת;משה|Moché – tiré des eaux|ת;אהרן|Aharon – le Grand Prêtre, frère de Moïse|ת;דוד|David – bien-aimé, ami|ת;שלמה|Chlomo – de la paix et de la plénitude|ת;אליהו|Eliyahou – mon Dieu est l’Éternel|ת;שמואל|Chmouel – son nom est Dieu, « je l’ai demandé à Dieu »|ת;נתן|Natan – don, cadeau|ת;נתנאל|Netanel – Dieu a donné, un cadeau de Dieu|ת;יהונתן|Yehonatan – Dieu a donné|ת;יונתן|Yonatan – Dieu a donné|ת;אריאל|Ariel – lion de Dieu, un des noms de Jérusalem|ת;אורי|Ouri – ma lumière|ת;אור|Or – lumière|ח;איתי|Itaï – Dieu est avec moi|ת;איתן|Eitan – fort et stable|ת;אלון|Alone – chêne, un arbre solide|ת;אביב|Aviv – le printemps, saison du renouveau|ח;עומר|Omer – gerbe d’épis|ת;עידו|Ido – prophète de la Bible, de la racine « témoignage »|ת;עמית|Amit – ami, compagnon|ח;נועם|Noam – douceur et beauté|ת;יואב|Yoav – Dieu est père|ת;יהודה|Yehouda – reconnaissance envers Dieu|ת;בנימין|Binyamine – fils de la droite, fils bien-aimé|ת;ראובן|Réouven – voyez, un fils|ת;שמעון|Chimone – Dieu a entendu|ת;לוי|Lévi – qui accompagne, qui s’attache|ת;דן|Dan – jugement, justice|ת;נפתלי|Naftali – lutte et persévérance|ת;גד|Gad – bonne fortune|ת;אשר|Acher – bonheur et joie|ת;יששכר|Yissakhar – il y a une récompense|ת;זבולון|Zevouloun – de « zevoul », une demeure d’honneur|ת;אפרים|Ephraïm – fruit et fécondité|ת;מנשה|Menaché – l’oubli de la peine|ת;יהושע|Yehochoua – Dieu sauve|ת;כלב|Kalev – de tout cœur|ת;גדעון|Guidone – héros, guerrier|ת;שמשון|Chimchone – de « chemech », le soleil|ת;שאול|Chaoul – celui qu’on a demandé|ת;אלישע|Elicha – mon Dieu est salut|ת;ישעיהו|Yechayahou – le salut de Dieu|ת;ירמיהו|Yirmeyahou – Dieu élèvera|ת;יחזקאל|Yehezkel – Dieu fortifiera|ת;דניאל|Daniel – Dieu est mon juge|ת;עזרא|Ezra – aide|ת;נחמיה|Nehemia – la consolation de Dieu|ת;מרדכי|Mordekhaï – le héros du rouleau d’Esther|ת;עובדיה|Ovadia – serviteur de Dieu|ת;יונה|Yona – la colombe, oiseau de la paix|ת;מיכאל|Mikhaël – qui est comme Dieu|ת;גבריאל|Gavriel – la force de Dieu|ת;רפאל|Refaël – Dieu guérira|ת;אוריאל|Ouriel – lumière de Dieu|ת;עזריאל|Azriel – l’aide de Dieu|ת;אליאב|Eliav – mon père est Dieu|ת;אלעד|Elad – Dieu pour toujours|ת;אליעזר|Eliézer – mon Dieu est une aide|ת;אלחנן|Elhanan – Dieu a fait grâce|ת;חנן|Hanan – bonté et grâce|ת;מתן|Matane – cadeau|ת;ישי|Yichaï – cadeau, il y a|ת;ידידיה|Yedidia – l’ami de Dieu|ת;יאיר|Yaïr – il répandra la lumière|ת;מאיר|Méïr – qui répand la lumière|מ;הלל|Hillel – louange|מ;עקיבא|Akiva – de la racine « talon »|מ;נחמן|Nahman – consolation|מ;מנחם|Menahem – celui qui apporte la consolation|מ;שלום|Chalom – paix|מ;חיים|Haïm – vie|מ;ברוך|Baroukh – béni|ת;טוביה|Touvia – la bonté de Dieu|ת;צבי|Tsvi – beauté et splendeur|מ;אריה|Arié – bravoure|מ;זאב|Zeev – loup, courage|מ;דביר|Dvir – la partie la plus intérieure du Temple|ת;הראל|Harel – la montagne de Dieu|ת;נריה|Neria – la flamme de Dieu|ת;אלרועי|Elroï – Dieu est mon berger|ח;ינון|Yinone – un des noms du Messie|ת;אופק|Ofek – la ligne d’horizon|ח;רועי|Roï – mon berger|ח;ליאור|Lior – lumière pour moi|ח;עדי|Adi – bijou|ת;גיא|Guy – vallée|ח;טל|Tal – la rosée du matin|ח;יובל|Youval – ruisseau, année du Jubilé|ת;נדב|Nadav – généreux|ת;אביתר|Eviatar – mon père est abondance|ת;שילה|Chilo – le lieu du Sanctuaire|ת;עמרי|Omri – roi d’Israël|ת;אסף|Assaf – poète des Psaumes|ת;יגאל|Yigal – il sauvera|ת;ניר|Nir – champ labouré|ת;רון|Rone – chant et allégresse|ח;שחר|Chahar – l’aube, le début du jour|ח;תומר|Tomer – palmier dattier|ח;עוז|Oz – force et puissance|ח;נחום|Nahoum – consolation|ת;חגי|Haggaï – fête|ת;זכריה|Zekharia – Dieu s’est souvenu|ת;יחיאל|Yehiel – que Dieu vive|ת;אלקנה|Elkana – Dieu a acquis|ת;מלאכי|Malakhi – mon messager|ת;אוריה|Ouria – Dieu est ma lumière|ת;ישראל|Israël – qui a lutté avec Dieu|ת;פנחס|Pinhas – prêtre zélé pour Dieu|ת;אביחי|Avihaï – mon père est vivant|ת;בועז|Boaz – en lui la force|ת;יוחנן|Yohanane – Dieu a fait grâce|ת;אלישיב|Eliachiv – Dieu fera revenir|ת;יהושפט|Yehochafat – Dieu a jugé|ת;עמנואל|Imanouel – Dieu est avec nous|ת;שגיא|Saguy – grand, élevé|ח;נבו|Nevo – le mont Nebo|ת;אלנתן|Elnatan – Dieu a donné|ת;אחיה|Ahia – Dieu est mon frère|ת;ברק|Barak – éclair, lumière|ת;יהלי|Yahli – lumière, éclat|ח;אליאור|Elior – mon Dieu est lumière|ח;שמעיה|Chemaya – Dieu a entendu|ת";
  var G = "שרה|Sarah – princesse|ת;רבקה|Rivka – notre matriarche, épouse d’Isaac|ת;רחל|Rahel – agnelle, pureté|ת;לאה|Léa – notre matriarche, épouse de Jacob|ת;מרים|Myriam – la prophétesse, sœur de Moïse|ת;דבורה|Dvora – la prophétesse et juge|ת;אסתר|Esther – la reine du rouleau d’Esther, « étoile » en persan|ת;רות|Ruth – amitié et fraternité|ת;נעמי|Noémie – l’agréable|ת;חנה|Hanna – grâce et bonté|ת;אביגיל|Avigaïl – la joie de mon père|ת;יעל|Yaël – bouquetin, héroïne du cantique de Déborah|ת;מיכל|Mikhal – qui est comme Dieu|ת;תמר|Tamar – palmier dattier|ת;אלישבע|Elichéva – mon Dieu est serment|ת;בתיה|Batya – fille de Dieu|ת;ציפורה|Tsipora – oiseau|ת;יוכבד|Yokhéved – la gloire de Dieu|ת;שירה|Chira – chant|ח;נועה|Noa – une des filles de Tselofhad, mouvement|ת;אורה|Ora – lumière|ת;אוריה|Ouria – la lumière de Dieu|ח;מאיה|Maya – eau, source|ח;טליה|Talia – la rosée de Dieu|ח;הדס|Hadass – le myrte odorant, nom hébreu d’Esther|ת;הדר|Hadar – beauté et splendeur|ח;הילה|Hila – halo de lumière|ח;יהודית|Yehoudit – héroïne de l’époque des Hasmonéens|מ;אילה|Ayala – biche, gazelle|ח;איילת|Ayelet – biche de l’aurore|ת;נוגה|Noga – éclat|ח;שקד|Chaked – l’amandier, la première floraison|ח;מעיין|Maayane – source d’eau|ח;עדי|Adi – bijou|ת;עדן|Eden – le jardin d’Éden, délice|ת;ליה|Lia – je suis à Dieu|ח;ליאת|Liat – tu es à moi|ח;אביה|Avia – Dieu est mon père|ת;אפרת|Efrat – fécondité|ת;אלה|Ela – le térébinthe|ת;אסנת|Osnat – l’épouse de Joseph|ת;גאולה|Guéoula – délivrance|ח;שלומית|Chlomit – paix|ת;שושנה|Chochana – la fleur de lys, rose|ת;ורד|Véred – la rose|ח;שני|Chani – précieuse teinture rouge|ת;רננה|Renana – chant et joie|ח;רינה|Rina – joie et chant|ח;רוני|Roni – ma joie|ח;טובה|Tova – la bonne|מ;חיה|Haya – vie|מ;פנינה|Pnina – perle|ת;מלכה|Malka – reine|מ;נחמה|Nehama – consolation|מ;בת שבע|Bat-Chéva – fille du serment|ת;אביטל|Avital – mon père est rosée|ת;נעמה|Naama – l’agréable|ת;עטרה|Atara – couronne|ת;יפה|Yafa – beauté|מ;דינה|Dina – jugement, justice|ת;הודיה|Hodaya – reconnaissance envers Dieu|ח;נוי|Noy – beauté|ח;אגם|Agam – eaux calmes|ח;יערה|Yaara – rayon de miel|ח;נטע|Néta – jeune plant|ת;אלומה|Alouma – gerbe d’épis|ח;מוריה|Moria – le mont Moriah|ת;ירדן|Yardène – le Jourdain|ח;גפן|Guéfène – la vigne|ח;תהילה|Tehila – louange|ת;תפארת|Tiféret – beauté et honneur|ת;אמונה|Emouna – foi|ח;יסכה|Yiska – surnom de la matriarche Sarah|ת;אורית|Orit – lumière|ח;חגית|Haguit – fête|ת;גילה|Guila – joie|ח;נאוה|Nava – belle|ת;רעות|Réout – amitié|ח;שלהבת|Chalhevet – flamme|ת;זהבה|Zehava – or|ח;אושרת|Ochrat – bonheur|ח;טל|Tal – la rosée du matin|ח;שחר|Chahar – l’aube, le début du jour|ח;אור|Or – lumière|ח;ליבי|Libi – mon cœur|ח;אדר|Adar – le mois de la joie, majestueux|ח;אביגיל|Avigaïl – la joie de mon père|ת;אסתר|Esther – étoile|ת;צופיה|Tsofia – celle qui guette, qui observe|ח;רוחמה|Rouhama – prise en pitié, aimée|ת;שילת|Chilat – je l’ai demandée à Dieu|ח;נגה|Noga – éclat|ח;בשמת|Bosmat – bon parfum|ת;חמוטל|Hamoutal – la mère du roi Joachaz|ת;ענבל|Inbal – le battant de la cloche|ח;ענבר|Inbar – ambre, pierre précieuse|ח;הלל|Hallel – louange|ח";
  function parse(s) {
    var seen = {}, out = [];
    s.split(';').forEach(function (x) { var p = x.split('|'); if (!p[0] || seen[p[0]]) return; seen[p[0]] = 1; out.push({ n: p[0], m: p[1], s: p[2] }); });
    return out.sort(function (a, b) { return a.n.localeCompare(b.n, 'he'); });
  }
  var sex = app.dataset.sex === 'g' ? 'g' : 'b', all = parse(sex === 'g' ? G : B), SRC = { 'ת': 'de la Bible', 'מ': 'de la tradition', 'ח': 'hébreu moderne' };
  var q = document.getElementById('sh-q'), list = document.getElementById('sh-list'), cnt = document.getElementById('sh-count'),
      favEl = document.getElementById('sh-fav'), favBox = document.getElementById('sh-favbox'), letters = document.getElementById('sh-letters');
  var flt = { letter: '', src: '', short: false }, KEY = 'shemot-fav-' + sex, fav = [], firstUse = true;
  try { fav = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  function used(how) { if (!firstUse && how === 'search') return; firstUse = false; try { window.toolUsed && window.toolUsed('shemot_' + (sex === 'g' ? 'banot' : 'banim'), { how: how }); } catch (e) {} }
  var L = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
  letters.innerHTML = '<button type="button" data-l="" aria-pressed="true">Toutes</button>' + L.filter(function (l) { return all.some(function (x) { return x.n[0] === l; }); })
    .map(function (l) { return '<button type="button" data-l="' + l + '" aria-pressed="false" lang="he">' + l + '</button>'; }).join('');
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ךםןףץ]/g, function (c) { return 'כמנפצ'['ךםןףץ'.indexOf(c)]; }); }
  // חיפוש לפי משמעות: בלי תלות בכתיב מלא או חסר (כוח/כח, גיבור/גבור), ועם מילים נרדפות
  function loose(s) { return norm(s).replace(/[\u0591-\u05C7״׳"']/g, '').replace(/[וי]/g, ''); }
  var SYN = [
    ['force', 'fort', 'forte', 'puissance', 'vigueur', 'héros', 'vaillant', 'courage', 'courageux', 'guerrier', 'robuste', 'solide', 'ferme', 'stable'],
    ['joie', 'joyeux', 'rire', 'allégresse', 'chant', 'gaieté', 'liesse', 'bonheur'],
    ['lumière', 'illumine', 'éclat', 'lueur', 'étincelle', 'éclair', 'aurore', 'clarté'],
    ['paix', 'sérénité', 'plénitude', 'entier'],
    ['amour', 'aimé', 'aimée', 'amitié', 'affection'],
    ['beauté', 'beau', 'belle', 'agréable', 'douceur', 'grâce'],
    ['foi', 'fidèle', 'confiance', 'assurance'],
    ['bénédiction', 'béni', 'bénie'],
    ['sagesse', 'sage', 'intelligence', 'discernement', 'savoir'],
    ['roi', 'reine', 'royauté', 'prince', 'princesse'],
    ['nature', 'fleur', 'lys', 'rose', 'arbre'],
    ['dieu', 'divin', 'éternel', 'seigneur', 'hachem']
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
    cnt.textContent = r.length + ' prénoms';
    list.innerHTML = r.map(function (x) {
      var on = fav.indexOf(x.n) >= 0;
      return '<li><button type="button" class="sh-star" data-f="' + x.n + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Retirer des favoris' : 'Ajouter aux favoris') + ': ' + x.n + '">' + (on ? '★' : '☆') + '</button>' +
        '<b lang="he" dir="rtl">' + x.n + '</b><span>' + x.m + '</span><small>' + SRC[x.s] + '</small></li>';
    }).join('') || '<li class="sh-none">Aucun prénom trouvé. Essayez une autre lettre ou un autre mot.</li>';
  }
  function renderFav() {
    favBox.hidden = !fav.length;
    favEl.innerHTML = fav.map(function (n) { return '<button type="button" data-f="' + n + '" aria-label="Retirer : ' + n + '">' + '<span lang="he" dir="rtl">' + n + '</span> ✕</button>'; }).join('');
    var a = document.getElementById('sh-wa');
    a.href = 'https://wa.me/?text=' + encodeURIComponent('Les prénoms que nous avons aimés ' + (sex === 'g' ? 'pour une fille' : 'pour un garçon') + ': ' + fav.join(', ') + '\nNous avons choisi ici : ' + location.origin + location.pathname);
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
    o.hidden = false; o.innerHTML = '<p class="big" lang="he" dir="rtl">' + x.n + '</p><p>' + x.m + ' · ' + SRC[x.s] + '</p><button type="button" class="btn btn-line btn-sm" data-f="' + x.n + '">☆ Ajouter aux favoris</button>';
    used('random');
  });
  q.addEventListener('input', function () { used('search'); render(); });
  render(); renderFav();
})();
