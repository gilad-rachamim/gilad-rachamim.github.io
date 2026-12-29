/* שמות לתינוק: לבנים ולבנות, עם משמעות – הכלים של גילעד רחמים */
(function () {
  var app = document.getElementById('sh'); if (!app) return;
  // שם|משמעות|מקור: ת = תנ"ך, מ = מסורת וחז"ל, ח = עברית חדשה
  var B = "אברהם|Avraham – padre de una multitud de naciones|ת;יצחק|Itzjak – de la risa y la alegría|ת;יעקב|Yaakov – del talón: sujetaba el talón de su hermano|ת;יוסף|Yosef – Dios añadirá|ת;משה|Moshé – sacado de las aguas|ת;אהרן|Aharón – el Sumo Sacerdote, hermano de Moisés|ת;דוד|David – amado, amigo|ת;שלמה|Shlomó – de la paz y la plenitud|ת;אליהו|Eliyahu – mi Dios es el Eterno|ת;שמואל|Shmuel – su nombre es Dios, «se lo pedí a Dios»|ת;נתן|Natán – entrega, regalo|ת;נתנאל|Netanel – Dios ha dado, un regalo de Dios|ת;יהונתן|Yehonatán – Dios ha dado|ת;יונתן|Yonatán – Dios ha dado|ת;אריאל|Ariel – león de Dios, uno de los nombres de Jerusalén|ת;אורי|Uri – mi luz|ת;אור|Or – luz|ח;איתי|Itai – Dios está conmigo|ת;איתן|Eitán – fuerte y estable|ת;אלון|Alón – encina, un árbol fuerte|ת;אביב|Aviv – la primavera, época de renovación|ח;עומר|Omer – gavilla de espigas|ת;עידו|Idó – profeta de la Biblia, de la raíz «testimonio»|ת;עמית|Amit – amigo, compañero|ח;נועם|Noam – dulzura y belleza|ת;יואב|Yoav – Dios es padre|ת;יהודה|Yehudá – agradecimiento a Dios|ת;בנימין|Biniamín – hijo de la derecha, hijo amado|ת;ראובן|Reuvén – vean, un hijo|ת;שמעון|Shimón – Dios ha escuchado|ת;לוי|Leví – el que acompaña, el que se une|ת;דן|Dan – juicio, justicia|ת;נפתלי|Naftalí – lucha y perseverancia|ת;גד|Gad – buena fortuna|ת;אשר|Asher – dicha y alegría|ת;יששכר|Isajar – hay una recompensa|ת;זבולון|Zevulún – de «zevul», una morada de honor|ת;אפרים|Efraim – fruto y fecundidad|ת;מנשה|Menashé – el olvido de la pena|ת;יהושע|Yehoshúa – Dios salva|ת;כלב|Calev – de todo corazón|ת;גדעון|Guidón – héroe, guerrero|ת;שמשון|Shimshón – de «shémesh», el sol|ת;שאול|Shaúl – aquel a quien pidieron|ת;אלישע|Elishá – mi Dios es salvación|ת;ישעיהו|Yeshayahu – la salvación de Dios|ת;ירמיהו|Yirmeyahu – Dios elevará|ת;יחזקאל|Yejezkel – Dios fortalecerá|ת;דניאל|Daniel – Dios es mi juez|ת;עזרא|Ezrá – ayuda|ת;נחמיה|Nejemiá – el consuelo de Dios|ת;מרדכי|Mordejai – el héroe del rollo de Ester|ת;עובדיה|Ovadiá – siervo de Dios|ת;יונה|Yoná – la paloma, ave de la paz|ת;מיכאל|Mijael – quién como Dios|ת;גבריאל|Gavriel – la fuerza de Dios|ת;רפאל|Refael – Dios sanará|ת;אוריאל|Uriel – luz de Dios|ת;עזריאל|Azriel – la ayuda de Dios|ת;אליאב|Eliav – mi padre es Dios|ת;אלעד|Elad – Dios para siempre|ת;אליעזר|Eliézer – mi Dios es una ayuda|ת;אלחנן|Eljanán – Dios ha concedido gracia|ת;חנן|Janán – bondad y gracia|ת;מתן|Matán – regalo|ת;ישי|Ishai – regalo, hay|ת;ידידיה|Yedidiá – el amigo de Dios|ת;יאיר|Yair – él esparcirá la luz|ת;מאיר|Meir – el que esparce luz|מ;הלל|Hilel – alabanza|מ;עקיבא|Akivá – de la raíz «talón»|מ;נחמן|Najmán – consuelo|מ;מנחם|Menajem – el que trae consuelo|מ;שלום|Shalom – paz|מ;חיים|Jaim – vida|מ;ברוך|Baruj – bendito|ת;טוביה|Toviá – la bondad de Dios|ת;צבי|Tzví – belleza y esplendor|מ;אריה|Arié – valentía|מ;זאב|Zeev – lobo, valor|מ;דביר|Dvir – la parte más interior del Templo|ת;הראל|Harel – la montaña de Dios|ת;נריה|Neriá – la llama de Dios|ת;אלרועי|Elroi – Dios es mi pastor|ח;ינון|Yinón – uno de los nombres del Mesías|ת;אופק|Ofek – la línea del horizonte|ח;רועי|Roí – mi pastor|ח;ליאור|Lior – luz para mí|ח;עדי|Adí – joya|ת;גיא|Gai – valle|ח;טל|Tal – el rocío de la mañana|ח;יובל|Yuval – arroyo, año del Jubileo|ת;נדב|Nadav – generoso|ת;אביתר|Eviatar – mi padre es abundancia|ת;שילה|Shiló – el lugar del Santuario|ת;עמרי|Omrí – rey de Israel|ת;אסף|Asaf – poeta de los Salmos|ת;יגאל|Yigal – él salvará|ת;ניר|Nir – campo arado|ת;רון|Ron – canto y regocijo|ח;שחר|Shájar – el alba, el comienzo del día|ח;תומר|Tomer – palmera datilera|ח;עוז|Oz – fuerza y poderío|ח;נחום|Najum – consuelo|ת;חגי|Jagai – fiesta|ת;זכריה|Zejariá – Dios se ha acordado|ת;יחיאל|Yejiel – que Dios viva|ת;אלקנה|Elkaná – Dios ha adquirido|ת;מלאכי|Malají – mi mensajero|ת;אוריה|Uriá – Dios es mi luz|ת;ישראל|Israel – el que luchó con Dios|ת;פנחס|Pinjás – sacerdote celoso por Dios|ת;אביחי|Avijai – mi padre está vivo|ת;בועז|Boaz – en él hay fuerza|ת;יוחנן|Yojanán – Dios ha concedido gracia|ת;אלישיב|Eliashiv – Dios hará volver|ת;יהושפט|Yehoshafat – Dios ha juzgado|ת;עמנואל|Imanuel – Dios está con nosotros|ת;שגיא|Saguí – grande, elevado|ח;נבו|Nevó – el monte Nebo|ת;אלנתן|Elnatán – Dios ha dado|ת;אחיה|Ajiyá – Dios es mi hermano|ת;ברק|Barak – relámpago, luz|ת;יהלי|Yahli – luz, resplandor|ח;אליאור|Elior – mi Dios es luz|ח;שמעיה|Shemayá – Dios ha escuchado|ת";
  var G = "שרה|Sará – princesa|ת;רבקה|Rivká – nuestra matriarca, esposa de Isaac|ת;רחל|Rajel – oveja, pureza|ת;לאה|Lea – nuestra matriarca, esposa de Jacob|ת;מרים|Miriam – la profetisa, hermana de Moisés|ת;דבורה|Débora – la profetisa y jueza|ת;אסתר|Ester – la reina del rollo de Ester, «estrella» en persa|ת;רות|Rut – amistad y compañerismo|ת;נעמי|Noemí – la agradable|ת;חנה|Janá – gracia y bondad|ת;אביגיל|Avigail – la alegría de mi padre|ת;יעל|Yael – cabra montés, heroína del cántico de Débora|ת;מיכל|Mijal – quién como Dios|ת;תמר|Tamar – palmera datilera|ת;אלישבע|Elisheva – mi Dios es juramento|ת;בתיה|Batyá – hija de Dios|ת;ציפורה|Tziporá – pájaro|ת;יוכבד|Yojéved – la gloria de Dios|ת;שירה|Shirá – canto|ח;נועה|Noa – una de las hijas de Tzelofjad, movimiento|ת;אורה|Orá – luz|ת;אוריה|Uriá – la luz de Dios|ח;מאיה|Maya – agua, manantial|ח;טליה|Talia – el rocío de Dios|ח;הדס|Hadás – el mirto aromático, nombre hebreo de Ester|ת;הדר|Hadar – belleza y esplendor|ח;הילה|Hilá – halo de luz|ח;יהודית|Yehudit – heroína de la época de los Hasmoneos|מ;אילה|Ayalá – cierva, gacela|ח;איילת|Ayelet – cierva de la aurora|ת;נוגה|Noga – resplandor|ח;שקד|Shaked – el almendro, la primera floración|ח;מעיין|Maayán – fuente de agua|ח;עדי|Adí – joya|ת;עדן|Edén – el jardín del Edén, deleite|ת;ליה|Lia – soy de Dios|ח;ליאת|Liat – eres mía|ח;אביה|Aviá – Dios es mi padre|ת;אפרת|Efrat – fecundidad|ת;אלה|Elá – el terebinto|ת;אסנת|Asnat – la esposa de José|ת;גאולה|Gueulá – redención|ח;שלומית|Shlomit – paz|ת;שושנה|Shoshaná – la flor de lirio, rosa|ת;ורד|Véred – la rosa|ח;שני|Shaní – preciado tinte carmesí|ת;רננה|Renaná – canto y alegría|ח;רינה|Riná – alegría y canto|ח;רוני|Roní – mi alegría|ח;טובה|Tová – la buena|מ;חיה|Jaya – vida|מ;פנינה|Pniná – perla|ת;מלכה|Malká – reina|מ;נחמה|Nejamá – consuelo|מ;בת שבע|Bat-Sheva – hija del juramento|ת;אביטל|Avital – mi padre es rocío|ת;נעמה|Naamá – la agradable|ת;עטרה|Atará – corona|ת;יפה|Yafá – belleza|מ;דינה|Diná – juicio, justicia|ת;הודיה|Hodayá – agradecimiento a Dios|ח;נוי|Noy – belleza|ח;אגם|Agam – aguas tranquilas|ח;יערה|Yaará – panal de miel|ח;נטע|Neta – planta joven|ת;אלומה|Alumá – gavilla de espigas|ח;מוריה|Moriá – el monte Moriá|ת;ירדן|Yardén – el Jordán|ח;גפן|Guefen – la vid|ח;תהילה|Tehilá – alabanza|ת;תפארת|Tiféret – belleza y honor|ת;אמונה|Emuná – fe|ח;יסכה|Yiská – sobrenombre de la matriarca Sará|ת;אורית|Orit – luz|ח;חגית|Jaguit – fiesta|ת;גילה|Guilá – alegría|ח;נאוה|Navá – hermosa|ת;רעות|Reut – amistad|ח;שלהבת|Shalhévet – llama|ת;זהבה|Zehavá – oro|ח;אושרת|Oshrat – felicidad|ח;טל|Tal – el rocío de la mañana|ח;שחר|Shájar – el alba, el comienzo del día|ח;אור|Or – luz|ח;ליבי|Libi – mi corazón|ח;אדר|Adar – el mes de la alegría, majestuoso|ח;אביגיל|Avigail – la alegría de mi padre|ת;אסתר|Ester – estrella|ת;צופיה|Tzofiá – la que vigila, la que observa|ח;רוחמה|Rujamá – compadecida, amada|ת;שילת|Shilat – la pedí a Dios|ח;נגה|Noga – resplandor|ח;בשמת|Bosmat – buen perfume|ת;חמוטל|Jamutal – la madre del rey Joacaz|ת;ענבל|Inbal – el badajo de la campana|ח;ענבר|Inbar – ámbar, piedra preciosa|ח;הלל|Halel – alabanza|ח";
  function parse(s) {
    var seen = {}, out = [];
    s.split(';').forEach(function (x) { var p = x.split('|'); if (!p[0] || seen[p[0]]) return; seen[p[0]] = 1; out.push({ n: p[0], m: p[1], s: p[2] }); });
    return out.sort(function (a, b) { return a.n.localeCompare(b.n, 'he'); });
  }
  var sex = app.dataset.sex === 'g' ? 'g' : 'b', all = parse(sex === 'g' ? G : B), SRC = { 'ת': 'de la Biblia', 'מ': 'de la tradición', 'ח': 'hebreo moderno' };
  var q = document.getElementById('sh-q'), list = document.getElementById('sh-list'), cnt = document.getElementById('sh-count'),
      favEl = document.getElementById('sh-fav'), favBox = document.getElementById('sh-favbox'), letters = document.getElementById('sh-letters');
  var flt = { letter: '', src: '', short: false }, KEY = 'shemot-fav-' + sex, fav = [], firstUse = true;
  try { fav = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  function used(how) { if (!firstUse && how === 'search') return; firstUse = false; try { window.toolUsed && window.toolUsed('shemot_' + (sex === 'g' ? 'banot' : 'banim'), { how: how }); } catch (e) {} }
  var L = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
  letters.innerHTML = '<button type="button" data-l="" aria-pressed="true">Todas</button>' + L.filter(function (l) { return all.some(function (x) { return x.n[0] === l; }); })
    .map(function (l) { return '<button type="button" data-l="' + l + '" aria-pressed="false" lang="he">' + l + '</button>'; }).join('');
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ךםןףץ]/g, function (c) { return 'כמנפצ'['ךםןףץ'.indexOf(c)]; }); }
  // חיפוש לפי משמעות: בלי תלות בכתיב מלא או חסר (כוח/כח, גיבור/גבור), ועם מילים נרדפות
  function loose(s) { return norm(s).replace(/[\u0591-\u05C7״׳"']/g, '').replace(/[וי]/g, ''); }
  var SYN = [
    ['fuerza', 'fuerte', 'poderío', 'poder', 'vigor', 'héroe', 'valiente', 'valor', 'valentía', 'guerrero', 'robusto', 'sólido', 'firme', 'estable'],
    ['alegría', 'alegre', 'risa', 'regocijo', 'canto', 'gozo', 'júbilo', 'felicidad', 'dicha'],
    ['luz', 'ilumina', 'resplandor', 'brillo', 'destello', 'relámpago', 'aurora', 'claridad'],
    ['paz', 'serenidad', 'plenitud', 'completo'],
    ['amor', 'amado', 'amada', 'amistad', 'afecto', 'cariño'],
    ['belleza', 'bello', 'bella', 'hermosa', 'agradable', 'dulzura', 'gracia'],
    ['fe', 'fiel', 'confianza', 'seguridad'],
    ['bendición', 'bendito', 'bendita'],
    ['sabiduría', 'sabio', 'inteligencia', 'discernimiento', 'saber'],
    ['rey', 'reina', 'realeza', 'príncipe', 'princesa'],
    ['naturaleza', 'flor', 'lirio', 'rosa', 'árbol'],
    ['dios', 'divino', 'eterno', 'señor', 'hashem']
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
    cnt.textContent = r.length + ' nombres';
    list.innerHTML = r.map(function (x) {
      var on = fav.indexOf(x.n) >= 0;
      return '<li><button type="button" class="sh-star" data-f="' + x.n + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Quitar de favoritos' : 'Agregar a favoritos') + ': ' + x.n + '">' + (on ? '★' : '☆') + '</button>' +
        '<b lang="he" dir="rtl">' + x.n + '</b><span>' + x.m + '</span><small>' + SRC[x.s] + '</small></li>';
    }).join('') || '<li class="sh-none">No se encontraron nombres. Pruebe con otra letra u otra palabra.</li>';
  }
  function renderFav() {
    favBox.hidden = !fav.length;
    favEl.innerHTML = fav.map(function (n) { return '<button type="button" data-f="' + n + '" aria-label="Quitar: ' + n + '">' + '<span lang="he" dir="rtl">' + n + '</span> ✕</button>'; }).join('');
    var a = document.getElementById('sh-wa');
    a.href = 'https://wa.me/?text=' + encodeURIComponent('Los nombres que nos gustaron ' + (sex === 'g' ? 'para una niña' : 'para un niño') + ': ' + fav.join(', ') + '\nElegimos aquí: ' + location.origin + location.pathname);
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
    o.hidden = false; o.innerHTML = '<p class="big" lang="he" dir="rtl">' + x.n + '</p><p>' + x.m + ' · ' + SRC[x.s] + '</p><button type="button" class="btn btn-line btn-sm" data-f="' + x.n + '">☆ Agregar a favoritos</button>';
    used('random');
  });
  q.addEventListener('input', function () { used('search'); render(); });
  render(); renderFav();
})();
