// SPDX-License-Identifier: GPL-3.0-or-later
// R12 – לוח השנה של הרב (כלי קודש). פרשות, חגים, תעניות, ראשי חודשים וזמני שבת לפי עיר,
// לשנה העברית או לחודשים הקרובים. להדפסה ולקובץ ics ליומן. החישוב מ-@hebcal/core (jsdelivr), הכול בטלפון.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('ls-form'), out = $('ls-out');
  if (!form || !out) return;
  var H = window.hebcal;
  var CITIES = [['31.778,35.235', 'Jerusalém', 40], ['32.08,34.78', 'Tel Aviv', 20], ['32.79,34.99', 'Haifa', 30], ['31.25,34.79', 'Beer Sheva', 20],
    ['32.965,35.496', 'Safed', 20], ['32.79,35.53', 'Tiberíades', 20], ['29.557,34.952', 'Eilat', 20], ['31.53,35.1', 'Hebron', 20], ['31.9,35.0', 'Modiin', 20],
    ['32.09,34.88', 'Petach Tikva', 20], ['31.8,34.65', 'Ashdod', 20], ['32.33,34.86', 'Netanya', 20], ['31.7,35.12', 'Gush Etzion', 20], ['32.3,35.2', 'Samaria', 20],
    ['31.35,34.3', 'Arredores de Gaza', 20], ['33.2,35.57', 'Kiryat Shmona', 20]];
  var MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var DAYS = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'Shabat'];
  // ימים אזרחיים שלא צריכים להופיע בלוח של רב (נשארים: ימי זיכרון, עצמאות, ירושלים, עלייה, רבין, סיגד)
  var SKIP_MODERN = /School Observance|Ben-Gurion|Hebrew Language|Family Day|Herzl|Jabotinsky/;
  var KEY = 'kodesh-luach-shana-pt';
  var st = { place: CITIES[0][0], range: 'year', candle: 'auto', parsha: 1, chag: 1, fast: 1, rc: 1, modern: 1, times: 1, title: '' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function hm(d) { return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' }); }
  function key(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  var sel = $('ls-place');
  sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('');
  sel.value = st.place;
  ['range', 'candle', 'title'].forEach(function (k) { form.elements[k].value = st[k]; });
  ['parsha', 'chag', 'fast', 'rc', 'modern', 'times'].forEach(function (k) { form.elements[k].checked = !!st[k]; });

  function rangeDates() {
    var today = new Date(); today.setHours(12, 0, 0, 0);
    if (st.range === 'year' || st.range === 'next') {
      var hy = new H.HDate(today).getFullYear() + (st.range === 'next' ? 1 : 0);
      return { start: new H.HDate(1, H.months.TISHREI, hy).greg(), end: new H.HDate(29, H.months.ELUL, hy).greg(), label: 'Ano ' + hy };
    }
    var n = +st.range, end = new Date(today); end.setMonth(end.getMonth() + n);
    return { start: today, end: end, label: 'Próximos ' + n + ' meses' };
  }

  var PAR = {'Bereshit':'Bereshit','Noach':'Nôach','Lech-Lecha':'Lech Lechá','Vayera':'Vaierá','Chayei Sara':'Chaiê Sará','Toldot':'Toldot','Vayetzei':'Vaietsê','Vayishlach':'Vaishlach','Vayeshev':'Vaiêshev','Miketz':'Mikêts','Vayigash':'Vaigash','Vayechi':'Vaichi','Shemot':'Shemot','Vaera':'Vaerá','Beshalach':'Beshalach','Yitro':'Itrô','Mishpatim':'Mishpatim','Terumah':'Terumá','Tetzaveh':'Tetsavê','Ki Tisa':'Ki Tissá','Pekudei':'Pekudê','Tzav':'Tsav','Shmini':'Shemini','Metzora':'Metsorá','Achrei Mot':'Acharê Mot','Kedoshim':'Kedoshim','Bechukotai':'Bechukotai','Beha\'alotcha':'Behaalotechá','Sh\'lach':'Shelach Lechá','Korach':'Côrach','Chukat':'Chukat','Pinchas':'Pinechás','Masei':'Massê','Vaetchanan':'Vaetchanan','Eikev':'Êkev','Re\'eh':'Reê','Shoftim':'Shofetim','Ki Teitzei':'Ki Tetsê','Nitzavim':'Nitsavim','Vayeilech':'Vaiêlech','Ha\'azinu':'Haazinu'};
  var SHAB = {'Shekalim':'Shekalim','Zachor':'Zachor','Parah':'Pará','HaChodesh':'HaChôdesh','HaGadol':'HaGadol','Chazon':'Chazon','Nachamu':'Nachamu','Shuva':'Shuvá','Shirah':'Shirá'};
  var MOIS = {'Tishrei':'Tishrei','Cheshvan':'Cheshvan','Kislev':'Kislev','Tevet':'Tevet','Sh\'vat':'Shevat','Adar':'Adar','Adar I':'Adar I','Adar II':'Adar II','Nisan':'Nissan','Iyyar':'Iyar','Sivan':'Sivan','Tamuz':'Tamuz','Av':'Av','Elul':'Elul'};
  var FETES = {'Pesach':'Pessach','Shavuot':'Shavuot','Sukkot':'Sucot','Shmini Atzeret':'Shemini Atseret','Yom Kippur':'Yom Kipur','Purim':'Purim','Shushan Purim':'Shushan Purim','Purim Katan':'Purim Katan','Shushan Purim Katan':'Shushan Purim Katan','Purim Meshulash':'Purim Meshulash','Tu BiShvat':'Tu BiShvat','Tu B\'Av':'Tu BeAv','Tish\'a B\'Av':'Tishá BeAv','Ta\'anit Esther':'Jejum de Ester','Ta\'anit Bechorot':'Jejum dos primogênitos','Tzom Gedaliah':'Jejum de Guedaliá','Tzom Tammuz':'Jejum de 17 de Tamuz','Asara B\'Tevet':'Jejum de 10 de Tevet','Yom HaShoah':'Yom HaShoah','Yom HaZikaron':'Yom HaZikaron','Yom HaAtzma\'ut':'Yom HaAtsmaut','Yom Yerushalayim':'Yom Yerushaláyim','Yom HaAliyah':'Yom HaAliyá','Yitzhak Rabin Memorial Day':'Dia em memória de Yitschak Rabin','Swords of Iron War Memorial Day':'Dia em memória da guerra «Espadas de Ferro»','Chag HaBanot':'Festa das filhas','Leil Selichot':'Noite de Selichot','Rosh Hashana LaBehemot':'Ano novo do dízimo do gado','Rosh Hashana':'Rosh Hashaná','Pesach Sheni':'Pessach Sheni','Lag BaOmer':'Lag BaÔmer','Birkat Hachamah':'Birkat HaChamá','Sigd':'Sigd'};
  function frEv(s) {
    s = String(s).replace(/’/g, "'");
    var m;
    if ((m = s.match(/^Parashat (.+)$/))) return 'Parashá ' + (PAR[m[1]] || (m[1] === 'Lech-Lecha' ? PAR[m[1]] : m[1].split('-').map(function (p) { return PAR[p] || p; }).join('-')));
    if ((m = s.match(/^Shabbat (.+)$/))) return 'Shabat ' + (SHAB[m[1]] || m[1]);
    if ((m = s.match(/^Rosh Chodesh (.+)$/))) return 'Rosh Chôdesh ' + (MOIS[m[1]] || m[1]);
    if ((m = s.match(/^Erev (.+)$/))) return 'Véspera de ' + frEv(m[1]);
    if ((m = s.match(/^Chanukah: (\d) Candles?$/))) return 'Chanucá: ' + m[1] + (m[1] === '1' ? ' vela' : ' velas');
    if (s === 'Chanukah: 8th Day') return 'Chanucá: 8º dia';
    if ((m = s.match(/^(Fast begins|Fast ends|Finish eating chametz|Biur Chametz)(.*)$/))) return { 'Fast begins': 'Início do jejum', 'Fast ends': 'Fim do jejum', 'Finish eating chametz': 'Fim do consumo de chamets', 'Biur Chametz': 'Destruição do chamets' }[m[1]] + m[2].replace(/^:/, ':');
    if ((m = s.match(/^(.+) \(observed\)$/))) return frEv(m[1]) + ' (adiado)';
    if ((m = s.match(/^(.+) \(CH''M\)$/))) return frEv(m[1]) + ' (Chol HaMoed)';
    if ((m = s.match(/^(.+) \(Hoshana Raba\)$/))) return frEv(m[1]) + ' (Hoshaná Rabá)';
    if (FETES[s]) return FETES[s];
    if ((m = s.match(/^(.+) ([IV]+|\d{4})$/))) return frEv(m[1]) + ' ' + m[2];
    return s;
  }
  function frHd(hd) {
    var d = hd.getDate(), n = hd.getMonthName().replace(/’/g, "'");
    return (d === 1 ? '1º' : d) + ' de ' + (MOIS[n] || n) + ' de ' + hd.getFullYear();
  }
  var rows = [], meta = {};
  function build() {
    var city = CITIES.filter(function (c) { return c[0] === st.place; })[0] || CITIES[0];
    var ll = city[0].split(',').map(Number);
    var mins = st.candle === 'auto' ? city[2] : +st.candle;
    var loc = new H.Location(ll[0], ll[1], true, 'Asia/Jerusalem', city[1], 'IL', undefined, 0);
    var r = rangeDates();
    var evs = H.HebrewCalendar.calendar({ start: r.start, end: r.end, il: true, location: loc, candlelighting: true, candleLightingMins: mins,
      havdalahDeg: 8.5, sedrot: true, noMinorFast: false, noModern: false, noRoshChodesh: false, noSpecialShabbat: false });
    var F = H.flags, by = {};
    evs.forEach(function (e) {
      var f = e.getFlags(), d = e.getDate().greg(), k = key(d), kind = '', txt = frEv(e.render('en')), t = '';
      var dsc = e.getDesc();
      if (dsc === 'Havdalah') { if (!st.times) return; kind = 'havdala'; t = e.eventTime ? hm(e.eventTime) : ''; }
      else if (dsc === 'Candle lighting' || f & F.LIGHT_CANDLES) { if (!st.times) return; kind = 'candle'; t = e.eventTime ? hm(e.eventTime) : ''; }
      else if (f & F.YOM_TOV_ENDS) { if (!st.times) return; kind = 'havdala'; t = e.eventTime ? hm(e.eventTime) : ''; }
      else if (f & F.PARSHA_HASHAVUA) { if (!st.parsha) return; kind = 'parsha'; }
      else if (f & (F.MINOR_FAST | F.MAJOR_FAST)) { if (!st.fast) return; kind = 'fast'; if (e.eventTime) t = hm(e.eventTime); }
      else if (f & F.ROSH_CHODESH) { if (!st.rc) return; kind = 'rc'; }
      else if (f & F.MODERN_HOLIDAY) { if (!st.modern || SKIP_MODERN.test(e.getDesc())) return; kind = 'modern'; }
      else if (f & F.SPECIAL_SHABBAT) { if (!st.parsha) return; kind = 'special'; }
      else if (f & (F.CHAG | F.MINOR_HOLIDAY | F.CHOL_HAMOED | F.EREV)) { if (!st.chag) return; kind = f & F.CHAG ? 'chag' : 'holiday'; }
      else if (f & (F.OMER_COUNT | F.DAF_YOMI | F.MOLAD | F.SHABBAT_MEVARCHIM | F.HEBREW_DATE | F.USER_EVENT | F.MISHNA_YOMI | F.YERUSHALMI_YOMI | F.NACH_YOMI)) return;
      else { if (!st.chag) return; kind = 'holiday'; }
      if (e.eventTime && (kind === 'candle' || kind === 'havdala')) txt = kind === 'candle' ? 'Acendimento' : 'Saída';
      else if (e.eventTime && kind === 'fast') txt = txt.replace(/\s*\d{1,2}:\d{2}.*$/, '');
      (by[k] = by[k] || { d: d, items: [] }).items.push({ kind: kind, txt: txt, t: t });
    });
    rows = Object.keys(by).sort().map(function (k) { return by[k]; });
    meta = { city: city[1], label: r.label, mins: mins };
    draw();
  }

  function draw() {
    var h = '<div class="ls-head"><span class="bsd">BS”D</span><h2>' + esc(st.title || 'Calendário') + '</h2><p>' + esc(meta.label) + ' · ' + esc(meta.city) +
      (st.times ? ' · acendimento ' + meta.mins + ' min antes do pôr do sol, saída do Shabat a 8,5°' : '') + '</p></div>';
    var month = -1;
    rows.forEach(function (r) {
      var d = r.d, hd = new H.HDate(d);
      if (d.getMonth() !== month) {
        if (month !== -1) h += '</tbody></table>';
        month = d.getMonth();
        h += '<h3 class="ls-m">' + MONTHS[month] + ' de ' + d.getFullYear() + ' <small>' + esc(frHd(hd).split(' ').slice(2).join(' ')) + '</small></h3><table class="ls-t"><tbody>';
      }
      var sh = d.getDay() === 6, parts = [], times = [];
      r.items.forEach(function (it) {
        if (it.kind === 'candle' || it.kind === 'havdala') times.push(it.txt + ' ' + it.t);
        else parts.push('<span class="k-' + it.kind + '">' + esc(it.txt) + (it.t ? ' ' + it.t : '') + '</span>');
      });
      h += '<tr class="' + (sh ? 'sh' : '') + '"><td class="ls-d">' + DAYS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + '</td><td class="ls-h">' +
        esc(frHd(hd).replace(/\sde\s[^\s]+$/, '')) + '</td><td>' + parts.join(' · ') + '</td><td class="ls-tm">' + esc(times.join(' · ')) + '</td></tr>';
    });
    if (month !== -1) h += '</tbody></table>';
    h += '<p class="ls-foot">Criado com as Ferramentas Kodesh · hakelim.com/kodesh/luach-shana · para horários haláchicos precisos, consulte um calendário local</p>';
    out.innerHTML = h;
    $('ls-count').textContent = rows.length + ' dias no calendário';
  }

  // ---------- ics ----------
  function ics() {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kelim//luach-shana//HE', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + (st.title || 'Calendário'), 'X-WR-TIMEZONE:Asia/Jerusalem'];
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    rows.forEach(function (r, i) {
      var d = r.d, nx = new Date(d); nx.setDate(nx.getDate() + 1);
      var main = [], times = [];
      r.items.forEach(function (it) { (it.kind === 'candle' || it.kind === 'havdala' ? times : main).push(it.txt + (it.t ? ' ' + it.t : '')); });
      var sum = main.length ? main.join(' · ') : times.join(' · ');
      var desc = main.length && times.length ? times.join(' · ') : '';
      L.push('BEGIN:VEVENT', 'UID:ls-' + key(d) + '-' + i + '@kodesh', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + key(d).replace(/-/g, ''),
        'DTEND;VALUE=DATE:' + key(nx).replace(/-/g, ''), 'SUMMARY:' + sum.replace(/[,;]/g, '\\$&'), 'TRANSP:TRANSPARENT');
      if (desc) L.push('DESCRIPTION:' + (meta.city + ': ' + desc).replace(/[,;]/g, '\\$&'));
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    var blob = new Blob([L.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'luach-shana.ics'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    $('ls-tip').hidden = false;
  }

  form.addEventListener('change', function () {
    st.place = sel.value; st.range = form.elements.range.value; st.candle = form.elements.candle.value; st.title = form.elements.title.value;
    ['parsha', 'chag', 'fast', 'rc', 'modern', 'times'].forEach(function (k) { st[k] = form.elements[k].checked ? 1 : 0; });
    save(); build();
  });
  form.elements.title.addEventListener('input', function () { st.title = this.value; save(); draw(); });
  $('ls-print').addEventListener('click', function () { window.print(); });
  $('ls-ics').addEventListener('click', ics);

  function start() { H = window.hebcal; try { build(); } catch (e) { out.innerHTML = '<p class="disclaimer">Houve um problema no cálculo. Atualize a página.</p>'; if (window.console) console.error(e); } }
  if (H) start(); else { var sc = document.querySelector('script[data-hebcal]'); if (sc) sc.addEventListener('load', start); }
})();
