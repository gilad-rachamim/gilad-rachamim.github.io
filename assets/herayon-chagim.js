/* "החגים שלך": באיזה שבוע הריון יוצא כל חג וצום, ומה נופל בטווח הלידה (37–42).
   מידע בלבד, בלי פסיקה. תאריכים עבריים לפי Intl (לוח עברי) שבדפדפן. הכול בדפדפן. */
(function (root) {
  'use strict';
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function diff(a, b) { return Math.round((b - a) / 864e5); }

  var fmt;
  try {
    fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' });
    if (!/hebrew/.test(fmt.resolvedOptions().calendar)) fmt = null;
  } catch (e) {}
  function hd(d) {
    var o = {}; fmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { m: String(o.month).toLowerCase().replace('tishrei', 'tishri'), d: +o.day };
  }

  // שם החג אם היום הזה הוא היום הראשון שלו, ומספר הימים (בארץ ישראל). צום שחל בשבת זז.
  function starts(d) {
    var h = hd(d), m = h.m, n = h.d, w = d.getDay(), adar = m === 'adar' || m === 'adar ii';
    if (m === 'tishri') {
      if (n === 1) return ['ראש השנה', 2];
      if ((n === 3 && w !== 6) || (n === 4 && w === 0)) return ['צום גדליה', 1];
      if (n === 10) return ['יום כיפור', 1];
      if (n === 15) return ['סוכות ושמחת תורה', 8];
    }
    if (m === 'kislev' && n === 25) return ['חנוכה', 8];
    if (m === 'tevet' && n === 10) return ['צום עשרה בטבת', 1];
    if (adar) {
      if ((n === 13 && w !== 6) || (n === 11 && w === 4)) return ['תענית אסתר', 1];
      if (n === 14) return ['פורים ושושן פורים', 2];
    }
    if (m === 'nisan' && n === 15) return ['פסח', 7];
    if (m === 'sivan' && n === 6) return ['שבועות', 1];
    if (m === 'tamuz' && ((n === 17 && w !== 6) || (n === 18 && w === 0))) return ['צום י״ז בתמוז', 1];
    if (m === 'av' && ((n === 9 && w !== 6) || (n === 10 && w === 0))) return ['תשעה באב', 1];
    return null;
  }

  // L = היום שממנו סופרים את השבועות (תאריך משוער פחות 280). מחזיר חגים מהיום ועד שבוע 42.
  function holidays(L, today) {
    var out = [];
    if (!fmt) return out;
    for (var i = -8; i <= 294; i++) {
      var a = add(L, i), s = starts(a);
      if (!s) continue;
      var end = i + s[1] - 1;
      if (end < 0 || diff(today, add(L, end)) < 0) continue;
      // שבוע ההריון ביום הראשון של החג (ואם החג כבר התחיל – היום)
      var ga = Math.max(0, i, diff(L, today));
      out.push({ name: s[0], a: a, b: add(L, end), w: Math.floor(ga / 7), d: ga % 7, birth: end >= 259 && i <= 294, edd: i <= 280 && end >= 280 });
    }
    return out;
  }

  if (typeof module === 'object' && module.exports) { module.exports = { holidays: holidays, starts: starts }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var out = $('hr-ch-out'), ex = $('hr-ch-ex'), C = root.hrCalc, H = root.HKResult;
  if (!out || !C) return;

  var LANG = (document.documentElement.lang || 'he').slice(0, 2);
  // שמות החגים לפי השפה; בעברית (ובכל שפה אחרת) השם נשאר כמו שהוא
  var NAMES = {
    en: ['Rosh Hashanah', 'Fast of Gedaliah', 'Yom Kippur', 'Sukkot and Simchat Torah', 'Hanukkah', 'Fast of the 10th of Tevet', 'Fast of Esther', 'Purim and Shushan Purim', 'Passover (Pesach)', 'Shavuot', 'Fast of the 17th of Tammuz', 'Tisha B’Av'],
    fr: ['Roch Hachana', 'Jeûne de Guedalia', 'Yom Kippour', 'Souccot et Sim’hat Torah', 'Hanoucca', 'Jeûne du 10 Tévet', 'Jeûne d’Esther', 'Pourim et Chouchan Pourim', 'Pessah', 'Chavouot', 'Jeûne du 17 Tamouz', 'Ticha Béav'],
    ru: ['Рош ха-Шана', 'Пост Гедальи', 'Йом Кипур', 'Суккот и Симхат Тора', 'Ханука', 'Пост 10 тевета', 'Пост Эстер', 'Пурим и Шушан Пурим', 'Песах', 'Шавуот', 'Пост 17 тамуза', 'Девятое ава'],
    es: ['Rosh Hashaná', 'Ayuno de Guedaliá', 'Yom Kipur', 'Sucot y Simjat Torá', 'Janucá', 'Ayuno del 10 de Tevet', 'Ayuno de Ester', 'Purim y Shushán Purim', 'Pésaj', 'Shavuot', 'Ayuno del 17 de Tamuz', 'Tishá BeAv']
  };
  var HE = ['ראש השנה', 'צום גדליה', 'יום כיפור', 'סוכות ושמחת תורה', 'חנוכה', 'צום עשרה בטבת', 'תענית אסתר', 'פורים ושושן פורים', 'פסח', 'שבועות', 'צום י״ז בתמוז', 'תשעה באב'];
  var I18N = {
    he: { wk: function (x) { return 'שבוע ' + x.w + (x.d ? '+' + x.d : ''); }, noCal: 'הדפדפן הזה לא תומך בלוח העברי. נסי בדפדפן מעודכן.',
      range: 'טווח הלידה (שבוע 37 עד 42): ', edd: ' (גם התאריך המשוער עצמו)', inRange: 'בטווח הזה נופלים: ', none: 'אין בטווח הזה חג או צום מהרשימה.',
      example: 'דוגמה: מי שהיום בשבוע 12. לתאריכים שלך – מלאי את המחשבון למעלה.', birth: 'בטווח הלידה',
      note: 'התאריך הוא של היום עצמו; החג או הצום מתחילים לרוב בערב שלפניו (ימי החג – לפי ארץ ישראל). זה מידע בלבד: על צום, נסיעה או לידה בחג שואלים רופא/ה ורב.',
      title: 'החגים בהריון שלי', tail: 'מידע בלבד, לא פסיקה.', url: '' },
    en: { wk: function (x) { return 'week ' + x.w + (x.d ? '+' + x.d : ''); }, noCal: 'This browser does not support the Hebrew calendar. Please try an up-to-date browser.',
      range: 'Birth window (weeks 37 to 42): ', edd: ' (the due date itself too)', inRange: 'Falling in this window: ', none: 'No holiday or fast from the list falls in this window.',
      example: 'Example: someone who is in week 12 today. For your own dates, fill in the calculator above.', birth: 'in the birth window',
      note: 'The date is that of the day itself; a holiday or fast usually begins the evening before (holiday days follow the custom in Israel). Information only: ask your doctor and your rabbi about fasting, travelling or giving birth on a holiday.',
      title: 'The holidays in my pregnancy', tail: 'Information only, not a halakhic ruling.', url: 'en/' },
    fr: { wk: function (x) { return 'semaine ' + x.w + (x.d ? '+' + x.d : ''); }, noCal: 'Ce navigateur ne gère pas le calendrier hébraïque. Essayez avec un navigateur à jour.',
      range: 'Période de l’accouchement (semaines 37 à 42) : ', edd: ' (aussi la date prévue elle-même)', inRange: 'Dans cette période tombent : ', none: 'Aucune fête ni aucun jeûne de la liste ne tombe dans cette période.',
      example: 'Exemple : une femme qui est aujourd’hui à la semaine 12. Pour vos dates, remplissez le calculateur ci-dessus.', birth: 'période de l’accouchement',
      note: 'La date est celle du jour même ; la fête ou le jeûne commence en général la veille au soir (jours de fête selon l’usage d’Israël). Information uniquement : pour un jeûne, un trajet ou un accouchement pendant une fête, demandez à votre médecin et à votre rav.',
      title: 'Les fêtes de ma grossesse', tail: 'Information uniquement, pas une décision halakhique.', url: 'fr/' },
    ru: { wk: function (x) { return 'неделя ' + x.w + (x.d ? '+' + x.d : ''); }, noCal: 'Этот браузер не поддерживает еврейский календарь. Попробуйте обновлённый браузер.',
      range: 'Период родов (с 37-й по 42-ю неделю): ', edd: ' (и сама предполагаемая дата)', inRange: 'На этот период выпадают: ', none: 'Ни один праздник или пост из списка не выпадает на этот период.',
      example: 'Пример: сегодня 12-я неделя. Чтобы увидеть свои даты, заполните калькулятор выше.', birth: 'в период родов',
      note: 'Указана дата самого дня; праздник или пост обычно начинается накануне вечером (дни праздников — по обычаю Земли Израиля). Только информация: о посте, поездке или родах в праздник спрашивайте врача и раввина.',
      title: 'Праздники во время моей беременности', tail: 'Только информация, не галахическое решение.', url: 'ru/' },
    es: { wk: function (x) { return 'semana ' + x.w + (x.d ? '+' + x.d : ''); }, noCal: 'Este navegador no admite el calendario hebreo. Pruebe con un navegador actualizado.',
      range: 'Período del parto (semanas 37 a 42): ', edd: ' (también la fecha probable misma)', inRange: 'En este período caen: ', none: 'En este período no cae ninguna festividad ni ayuno de la lista.',
      example: 'Ejemplo: alguien que hoy está en la semana 12. Para sus fechas, complete la calculadora de arriba.', birth: 'en el período del parto',
      note: 'La fecha es la del día mismo; la festividad o el ayuno suele empezar la víspera (los días de fiesta, según la costumbre de la Tierra de Israel). Solo es información: sobre ayunar, viajar o dar a luz en una festividad, consulte a su médico y a su rabino.',
      title: 'Las festividades en mi embarazo', tail: 'Solo información, no es un fallo halájico.', url: 'es/' }
  };
  var T = I18N[LANG] || I18N.he, tool = 'herayon' + (T.url ? '_' + LANG : '');
  function nm(x) { return NAMES[LANG] ? NAMES[LANG][HE.indexOf(x)] : x; }

  var wk = T.wk;
  function dates(x) { return C.g(x.a) + (diff(x.a, x.b) ? ' – ' + C.g(x.b) : ''); }
  function show(L, example) {
    var t = new Date(), today = D(t.getFullYear(), t.getMonth(), t.getDate());
    var list = holidays(L, today), from = add(L, 259), to = add(L, 294);
    if (!fmt) { out.innerHTML = '<p class="note">' + T.noCal + '</p>'; return; }
    var inBirth = list.filter(function (x) { return x.birth; });
    var range = T.range + C.g(from) + ' – ' + C.g(to) + '.';
    var sum = inBirth.length ? T.inRange + inBirth.map(function (x) { return nm(x.name) + (x.edd ? T.edd : ''); }).join(', ') + '.' : T.none;
    var h = (example ? '<p class="note">' + T.example + '</p>' : '') +
      '<p class="hr-now">' + range + ' <b>' + sum + '</b></p><ul class="hr-miles">' +
      list.map(function (x) {
        return '<li' + (x.birth ? ' style="border-color:var(--gold)"' : '') + '><b>' + nm(x.name) + '</b><span>' + dates(x) + '</span><small>' +
          wk(x) + ' · ' + C.heb(x.a) + (x.birth ? ' · <strong>' + T.birth + '</strong>' : '') + '</small></li>';
      }).join('') + '</ul><p class="note">' + T.note + '</p><div id="hr-ch-bar"></div>';
    out.innerHTML = h;
    if (H && !example) {
      var text = function () {
        return T.title + '\n' + list.map(function (x) { return nm(x.name) + ' – ' + wk(x) + ' (' + dates(x) + ')' + (x.birth ? ' · ' + T.birth : ''); }).join('\n') +
          '\n' + range + '\n' + T.tail + '\nhttps://hakelim.com/kelim/herayon/' + T.url;
      };
      H.bar($('hr-ch-bar'), {
        id: 'herayon-chagim', tool: tool, title: T.title, text: text,
        sheet: function () { var p = document.createElement('div'); p.style.whiteSpace = 'pre-line'; p.textContent = text(); return p; }
      });
    }
  }

  // אחרי herayon.js: הוא כבר שמר את הנתונים והציג תוצאה (או שגיאה)
  function fromForm() {
    var st; try { st = JSON.parse(localStorage.getItem('hr1') || 'null'); } catch (e) {}
    if (!st) {
      var m = document.querySelector('#hr-mode [aria-selected="true"]');
      st = { m: m && m.getAttribute('data-m') || 'lmp', d: $('hr-date').value, c: $('hr-cycle').value || 28, e: $('hr-emb').value };
    }
    var L = !$('hr-res').hidden && C.base(st);
    ex.hidden = !!L;
    if (L) show(L, false); else out.innerHTML = '';
  }
  $('hr-form').addEventListener('submit', fromForm);
  ex.addEventListener('click', function () {
    var t = new Date();
    show(D(t.getFullYear(), t.getMonth(), t.getDate() - 84), true);
    if (root.toolUsed) root.toolUsed(tool, { how: 'chagim_ex' });
  });
  fromForm();
})(typeof window !== 'undefined' ? window : this);
