// SPDX-License-Identifier: GPL-3.0-or-later
/* Torah portion this week (/kodesh/parasha/en/): this Shabbat's parsha, the coming weeks, the year table,
   and "What is my Torah portion?" for a bar / bat mitzvah or a birth date.
   פרשת השבוע באנגלית. החישוב: hebcal-core (getSedra), חו"ל וישראל. טווחי הפסוקים: ספריא (tools/data/parshiot-sefaria.json).
   אותו קוד רץ גם ב-node (tools/parasha_en.js) כדי לכתוב בדף טבלה קבועה לגוגל. */
(function (root) {
  'use strict';
  var FRN = {"Bereshit": "Béréchit", "Noach": "Noa’h", "Lech-Lecha": "Lekh Lekha", "Vayera": "Vayéra", "Chayei Sara": "’Hayé Sarah", "Toldot": "Toledot", "Vayetzei": "Vayétsé", "Vayishlach": "Vayichla’h", "Vayeshev": "Vayéchev", "Miketz": "Mikets", "Vayigash": "Vayigach", "Vayechi": "Vayé’hi", "Shemot": "Chemot", "Vaera": "Vaéra", "Bo": "Bo", "Beshalach": "Béchala’h", "Yitro": "Yitro", "Mishpatim": "Michpatim", "Terumah": "Terouma", "Tetzaveh": "Tetsavé", "Ki Tisa": "Ki Tissa", "Vayakhel": "Vayakhel", "Pekudei": "Pekoudé", "Vayikra": "Vayikra", "Tzav": "Tsav", "Shmini": "Chemini", "Tazria": "Tazria", "Metzora": "Metsora", "Achrei Mot": "A’haré Mot", "Kedoshim": "Kedochim", "Emor": "Emor", "Behar": "Behar", "Bechukotai": "Bé’houkotaï", "Bamidbar": "Bamidbar", "Nasso": "Nasso", "Beha'alotcha": "Béhaalotekha", "Sh'lach": "Chela’h Lekha", "Korach": "Kora’h", "Chukat": "’Houkat", "Balak": "Balak", "Pinchas": "Pin’has", "Matot": "Matot", "Masei": "Massé", "Devarim": "Devarim", "Vaetchanan": "Vaét’hanan", "Eikev": "Ékev", "Re'eh": "Réé", "Shoftim": "Choftim", "Ki Teitzei": "Ki Tétsé", "Ki Tavo": "Ki Tavo", "Nitzavim": "Nitsavim", "Vayeilech": "Vayélekh", "Ha'azinu": "Haazinou", "Vezot Haberakhah": "Vezot Haberakha", "Rosh Hashana": "Roch Hachana", "Sukkot": "Souccot", "Shmini Atzeret": "Chemini Atséret", "Simchat Torah": "Sim’hat Torah", "Shavuot": "Chavouot", "Pesach Shabbat Chol ha-Moed": "Chabbat ’Hol Hamoèd Pessa’h"}, FRB = {"Genesis": "Genèse", "Exodus": "Exode", "Leviticus": "Lévitique", "Numbers": "Nombres", "Deuteronomy": "Deutéronome"};
  function fr(n) { var k = String(n).replace(/’/g, "'"); return FRN[k] || n; }
  function bk(n) { return FRB[n] || n; }
  function vf(r) { return String(r).replace(/^[A-Za-z]+/, bk).replace('-', '–'); }
  function hd(d) { var M = { Nisan: 'Nissan', Iyyar: 'Iyar', Sivan: 'Sivan', Tamuz: 'Tamouz', Av: 'Av', Elul: 'Eloul', Tishrei: 'Tichri', Cheshvan: '’Hechvan', Kislev: 'Kislev', Tevet: 'Tévet', "Sh'vat": 'Chevat', Shvat: 'Chevat', Adar: 'Adar', 'Adar I': 'Adar I', 'Adar II': 'Adar II' }; var n = d.getMonthName(); return d.getDate() + ' ' + (M[String(n).replace(/’/g, "'")] || n) + ' ' + d.getFullYear(); }

  function core(H, REFS) {
    var P = H.parshiot, cache = {};
    function sedra(y, il) { var k = y + (il ? 'i' : 'd'); return cache[k] || (cache[k] = H.getSedra(y, il)); }
    function lookup(sat, il) { return sedra(sat.getFullYear(), il).lookup(sat); }
    function heName(n) { var t = H.Locale.gettext(n, 'he-x-NoNikud'); return t && t !== n ? t : ''; }
    function info(r) {
      if (r.chag) return { en: fr(r.parsha[0]), he: heName(r.parsha[0]), chag: true, refs: [] };
      var refs = r.parsha.map(function (n) { var i = P.indexOf(n); return i < 0 ? null : { name: n, i: i, book: REFS[i][0], ref: REFS[i][1] }; }).filter(Boolean);
      return { en: r.parsha.map(fr).join('-'), he: r.parsha.map(heName).join('-'), chag: false, refs: refs, num: r.num };
    }
    function sefaria(ref) { return 'https://www.sefaria.org/' + ref.replace(' ', '.').replace(/:/g, '.') + '?lang=bi'; }
    function verses(ref) { return ref.replace('-', '–'); }
    function satOf(d) { return new H.HDate(d).onOrAfter(6); }
    function week(sat) {
      var d = info(lookup(sat, false)), i = info(lookup(sat, true));
      return { sat: sat, greg: sat.greg(), dia: d, il: i, same: d.en === i.en };
    }
    function weeks(from, n) { var out = [], s = satOf(from); for (var k = 0; k < n; k++) { out.push(week(s)); s = s.add(7); } return out; }
    function year(hy) {
      var out = [], s = new H.HDate(1, 7, hy).onOrAfter(6);
      while (s.getFullYear() === hy) { out.push(week(s)); s = s.add(7); }
      return out;
    }
    // תאריך בר/בת מצווה: אותו יום ואותו חודש עברי, 13 (בן) או 12 (בת) שנים אחרי. אדר בשנה מעוברת – מוצגות שתי האפשרויות.
    function mitzvah(birth, afterSunset, age) {
      var hd = new H.HDate(birth); if (afterSunset) hd = hd.next();
      var ty = hd.getFullYear() + age, mm = hd.getMonth(), dd = hd.getDate(), opts = [], warn = '';
      var leapB = H.HDate.isLeapYear(hd.getFullYear()), leapT = H.HDate.isLeapYear(ty);
      if (mm === 12 || mm === 13) {
        if (!leapT) opts = [12];
        else if (leapB) opts = [mm];
        else { opts = [12, 13]; warn = 'adar'; }
      } else opts = [mm];
      var list = opts.map(function (m) {
        var day = dd, dim = H.HDate.daysInMonth(m, ty);
        if (day > dim) { warn = warn || 'thirty'; }
        var t = day > dim ? new H.HDate(dim, m, ty).next() : new H.HDate(day, m, ty);
        return { hd: t, greg: t.greg(), sat: satOf(t.greg()), w: week(satOf(t.greg())) };
      });
      return { born: hd, bornWeek: week(satOf(hd.greg())), list: list, warn: warn, age: age };
    }
    return { P: P, REFS: REFS, info: info, week: week, weeks: weeks, year: year, satOf: satOf, mitzvah: mitzvah, sefaria: sefaria, verses: verses, heName: heName };
  }

  if (typeof module !== 'undefined' && module.exports) { module.exports = { core: core }; return; }

  var doc = root.document, $ = function (id) { return doc.getElementById(id); };
  if (!$('pa') || !root.hebcal || !root.PA_REFS) return;
  var H = root.hebcal, C = core(H, root.PA_REFS), KEY = 'parasha-fr', st = { il: false };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) st.il = !!sv.il; } catch (e) {}
  try { var q = new URLSearchParams(location.search).get('il'); if (q === '1') st.il = true; else if (q === '0') st.il = false; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function used(how) { if (root.toolUsed) root.toolUsed('parasha_fr', { how: how }); }
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var fD = function (d, o) { return d.toLocaleDateString('fr-FR', o || { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); };
  var place = function () { return st.il ? 'Israël' : 'la diaspora (hors d’Israël)'; };

  function readLinks(x) {
    if (x.chag) return '<span>Ce Chabbat, la lecture de la fête remplace la paracha.</span>';
    return x.refs.map(function (r) { return '<a href="' + C.sefaria(r.ref) + '" target="_blank" rel="noopener">Lire ' + esc(fr(r.name)) + ' · ' + esc(vf(r.ref)) + '</a>'; }).join('');
  }
  function heroHtml(w) {
    var x = st.il ? w.il : w.dia, o = st.il ? w.dia : w.il;
    var book = x.chag ? '' : bk(x.refs[0].book) + (x.refs.length > 1 ? ' · double paracha' : '');
    var h = '<p class="pa-when">Shabbat ' + esc(fD(w.greg, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })) + ' · ' + esc(hd(w.sat)) + '</p>' +
      '<p class="pa-name"><b>' + (x.chag ? '' : 'Paracha ') + esc(x.en) + '</b>' + (x.he ? ' <span lang="he" dir="rtl">' + esc(x.he) + '</span>' : '') + '</p>' +
      (book ? '<p class="pa-book">' + esc(book) + '</p>' : '') + '<p class="pa-read">' + readLinks(x) + '</p>';
    if (!w.same) h += '<p class="pa-diff">' + (st.il ? 'En diaspora' : 'En Israël') + ' ce Chabbat : <b>' + esc(o.en) + '</b>. Israël et la diaspora lisent des parachiot différentes pendant quelques semaines ; les calendriers se rejoignent ensuite.</p>';
    return h;
  }
  function rowHtml(w, now) {
    var x = st.il ? w.il : w.dia, o = st.il ? w.dia : w.il;
    return '<tr' + (now ? ' class="now"' : '') + '><th scope="row">' + esc(fD(w.greg, { month: 'short', day: 'numeric', year: 'numeric' })) + '</th><td><b>' + esc(x.en) + '</b>' + (x.he ? ' <span lang="he" dir="rtl">' + esc(x.he) + '</span>' : '') +
      '</td><td>' + (x.chag ? 'Lecture de fête' : esc(x.refs.map(function (r) { return vf(r.ref); }).join('; '))) + '</td><td>' + (w.same ? '<span class="pa-same">identique</span>' : esc(o.en)) + '</td></tr>';
  }
  var today = new Date(), thisSat = C.satOf(today);

  function draw() {
    var list = C.weeks(today, 9), w = list[0];
    $('pa-hero').innerHTML = heroHtml(w);
    $('pa-next').innerHTML = list.slice(1).map(function (x) { return rowHtml(x, false); }).join('');
    $('pa-where').textContent = 'Lecture affichée pour ' + place() + '.';
    doc.querySelectorAll('#pa-loc button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-il') === '1') === st.il)); });
    doc.querySelectorAll('.pa-other').forEach(function (e) { e.textContent = st.il ? 'Diaspora' : 'En Israël'; });
    var x = st.il ? w.il : w.dia, sh = doc.querySelector('[data-share-tool]');
    if (sh) sh.setAttribute('data-text', 'La paracha de la semaine : ' + (x.chag ? x.en : 'Paracha ' + x.en) + (x.chag ? '' : ' (' + x.refs.map(function (r) { return vf(r.ref); }).join('; ') + ')') + '. Calendrier gratuit de toutes les parachiot, sans publicité :');
    drawYear(); drawList();
  }
  function drawYear() {
    var y = +$('pa-y').value, rows = C.year(y);
    $('pa-ycap').textContent = 'Parachiot de l’année juive ' + y + ' (' + rows[0].greg.getFullYear() + '–' + (rows[0].greg.getFullYear() + 1) + '), ' + place();
    $('pa-yrows').innerHTML = rows.map(function (r) { return rowHtml(r, r.sat.abs() === thisSat.abs()); }).join('');
  }
  // תאריך הקריאה של כל פרשה בשנה הנוכחית ברשימת 54 הפרשות
  function drawList() {
    var y = thisSat.getFullYear(), seen = {};
    C.year(y).forEach(function (w) { var x = st.il ? w.il : w.dia; if (!x.chag) x.refs.forEach(function (r) { if (!seen[r.i]) seen[r.i] = w.greg; }); });
    doc.querySelectorAll('#pa-all [data-i]').forEach(function (td) { var d = seen[+td.getAttribute('data-i')]; td.textContent = d ? fD(d, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'; });
    var c = $('pa-allcap'); if (c) c.textContent = 'Les 54 parachiot, avec le Chabbat de lecture en ' + y + ' (' + place() + ')';
  }
  doc.querySelectorAll('#pa-loc button').forEach(function (b) {
    b.addEventListener('click', function () { st.il = b.getAttribute('data-il') === '1'; save(); used(st.il ? 'israel' : 'diaspora'); draw(); if (lastM) calc(); });
  });
  var ys = $('pa-y'), hy = thisSat.getFullYear();
  ys.innerHTML = [hy - 1, hy, hy + 1, hy + 2].map(function (y) { return '<option value="' + y + '"' + (y === hy ? ' selected' : '') + '>' + y + ' (' + new H.HDate(1, 7, y).greg().getFullYear() + '–' + (new H.HDate(1, 7, y).greg().getFullYear() + 1) + ')</option>'; }).join('');
  ys.addEventListener('change', function () { used('year'); drawYear(); });

  // "What is my Torah portion?"
  var lastM = null;
  function calc() {
    var v = $('pb-d').value, out = $('pb-out');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { out.innerHTML = '<p>Choisissez d’abord une date de naissance.</p>'; return; }
    var p = v.split('-').map(Number), age = $('pb-girl').checked ? 12 : 13, m = C.mitzvah(new Date(p[0], p[1] - 1, p[2]), $('pb-sun').checked, age);
    lastM = m;
    var pick = function (w) { var x = st.il ? w.il : w.dia; return x.chag ? esc(x.en) + ' (lecture de fête)' : 'Paracha ' + esc(x.en) + (x.he ? ' <span lang="he" dir="rtl">' + esc(x.he) + '</span>' : ''); };
    var h = '<p><b>Anniversaire hébraïque :</b> ' + esc(hd(m.born)) + ' · <span lang="he" dir="rtl">' + esc(m.born.renderGematriya(true)) + '</span></p>' +
      '<p><b>Paracha de la semaine de naissance :</b> ' + pick(m.bornWeek) + ', lue le Chabbat ' + esc(fD(m.bornWeek.greg, { month: 'long', day: 'numeric', year: 'numeric' })) + '.</p>';
    m.list.forEach(function (o) {
      h += '<div class="pb-card"><p><b>' + (age === 13 ? 'Bar' : 'Bat') + ' mitsva (' + age + ' ans) :</b> ' + esc(hd(o.hd)) + ' – ' + esc(fD(o.greg, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })) +
        ', à partir de la tombée de la nuit la veille.</p><p><b>Paracha :</b> ' + pick(o.w) + ', le Chabbat ' + esc(fD(o.w.greg, { month: 'long', day: 'numeric', year: 'numeric' })) + '.</p>' +
        (o.w.dia.chag || (st.il ? o.w.il : o.w.dia).chag ? '' : '<p class="pa-read">' + readLinks(st.il ? o.w.il : o.w.dia) + '</p>') + '</div>';
    });
    if (m.warn === 'adar') h += '<p class="pb-warn">Naissance en Adar d’une année ordinaire, et l’année de la ' + (age === 13 ? 'bar' : 'bat') + ' mitsva compte deux mois d’Adar. Les deux dates sont affichées ; demandez à votre rabbin laquelle retenir.</p>';
    if (m.warn === 'thirty') h += '<p class="pb-warn">L’anniversaire hébraïque est le 30 d’un mois qui n’a que 29 jours l’année de la ' + (age === 13 ? 'bar' : 'bat') + ' mitsva : la date affichée est le lendemain. Demandez à votre rabbin quel jour retenir.</p>';
    h += '<p class="pb-note">La paracha de ' + (age === 13 ? 'bar' : 'bat') + ' mitsva indiquée est celle du premier Chabbat à partir de l’anniversaire hébraïque. Beaucoup de familles fêtent ce Chabbat-là ; la date elle-même ne dépend pas de la fête.</p>';
    out.innerHTML = h;
  }
  $('pb-go').addEventListener('click', function () { calc(); used('mitzvah'); });
  $('pb-d').addEventListener('change', function () { if (lastM) calc(); });
  ['pb-girl', 'pb-boy', 'pb-sun'].forEach(function (id) { $(id).addEventListener('change', function () { if (lastM) calc(); }); });

  var cp = $('pa-copy');
  if (cp) cp.addEventListener('click', function () {
    var txt = 'Parachiot – ' + place() + '\n' + C.weeks(today, 8).map(function (w) { var x = st.il ? w.il : w.dia; return fD(w.greg, { month: 'short', day: 'numeric' }) + ': ' + x.en + (x.chag ? '' : ' (' + x.refs.map(function (r) { return vf(r.ref); }).join('; ') + ')'); }).join('\n') + '\nhttps://hakelim.com/kodesh/parasha/fr/';
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { cp.textContent = 'Copié ✓'; }, function () { cp.textContent = 'Échec de la copie'; });
    used('copy');
  });
  draw();
})(typeof window !== 'undefined' ? window : this);
