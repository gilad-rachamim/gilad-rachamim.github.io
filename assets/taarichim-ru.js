// מחשבון תאריכים לרב (R1) – כלי קודש. בלי ספריות: תאריך עברי דרך Intl, שקיעה לפי נוסחת NOAA (כמו moed.js).
// ברית · פדיון הבן · בר/בת מצווה · שבעה · שלושים · יארצייט · שקיעה לפי מקום.
(function () {
  'use strict';
  var KL = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function tt(d) { return d[KL] !== undefined ? d[KL] : d.he; }
  var JER = tt({ he: 'Иерусалим', fr: 'Jérusalem' });
  var DAYS = tt({ he: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'Пятница', 'Шаббат'], fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'chabbat'] });
  var fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
  var MON = { 'tishri': tt({ he: 'Тишрей', fr: 'Tichri' }), 'tishrei': tt({ he: 'Тишрей', fr: 'Tichri' }), 'heshvan': tt({ he: 'Хешван', fr: 'Hechvan' }), 'cheshvan': tt({ he: 'Хешван', fr: 'Hechvan' }), 'kislev': tt({ he: 'Кислев', fr: 'Kislev' }), 'tevet': tt({ he: 'Тевет', fr: 'Tévet' }), 'shevat': tt({ he: 'Шват', fr: 'Chevat' }), 'adar i': tt({ he: 'Адар I', fr: 'Adar I' }), 'adar ii': tt({ he: 'Адар II', fr: 'Adar II' }), 'adar': tt({ he: 'Адар', fr: 'Adar' }), 'nisan': tt({ he: 'Нисан', fr: 'Nissan' }), 'iyar': tt({ he: 'Ияр', fr: 'Iyar' }), 'sivan': tt({ he: 'Сиван', fr: 'Sivan' }), 'tamuz': tt({ he: 'Таммуз', fr: 'Tamouz' }), 'av': tt({ he: 'Ав', fr: 'Av' }), 'elul': tt({ he: 'Элуль', fr: 'Eloul' }) };
  var NEXT = { heshvan: 'kislev', cheshvan: 'kislev', kislev: 'tevet', 'adar i': 'adar ii' };

  var GD = tt({ he: [['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], ['', 'ק', 'ר', 'ש', 'ת'], ['׳', '״']], fr: [] });
  function gem(n) {
    var ones = GD[0], tens = GD[1], hunds = GD[2];
    var s = '';
    while (n >= 400) { s += hunds[4]; n -= 400; }
    s += hunds[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += ones[9] + ones[6]; else if (n === 16) s += ones[9] + ones[7]; else { s += tens[Math.floor(n / 10)]; s += ones[n % 10]; }
    return s.length === 1 ? s + GD[3][0] : s.slice(0, -1) + GD[3][1] + s.slice(-1);
  }
  function parts(d) {
    var o = {};
    fmt.formatToParts(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)).forEach(function (p) { o[p.type] = p.value; });
    return { day: +o.day, month: (o.month || '').toLowerCase(), year: +o.year };
  }
  function heb(d) { var h = parts(d); if (KL === 'fr') return h.day + (h.day === 1 ? 'er ' : ' ') + (MON[h.month] || h.month) + ' ' + h.year; return gem(h.day) + tt({ he: ' ב', fr: ' ' }) + (MON[h.month] || h.month) + ' ' + gem(h.year % 1000); }
  function leap(y) { return ((7 * y + 1) % 19) < 7; }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function g(d) { var sp = KL === 'fr' ? '/' : '.'; return d.getDate() + sp + (d.getMonth() + 1) + sp + d.getFullYear(); }
  function iso(d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); }
  function parseDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function line(d) { return tt({ he: 'День: ', fr: '' }) + DAYS[d.getDay()] + ', ' + heb(d) + ' · ' + g(d); }

  // היום בשנה העברית targetYear שבו חל day/month (חיפוש סביב התאריך המשוער)
  function find(y, month, day, near) {
    for (var i = -50; i <= 50; i++) {
      var d = addDays(near, i), h = parts(d);
      if (h.year === y && h.month === month && h.day === day) return d;
    }
    return null;
  }
  // יום השנה העברי. kind: 'mitzva' (אדר רגיל → אדר ב׳) או 'yahrzeit' (שתי האפשרויות)
  function anniversary(from, years, kind) {
    var h = parts(from), y = h.year + years, near = addDays(from, Math.round(years * 365.2468));
    var months = [h.month], notes = [];
    if (h.month === 'adar' && leap(y)) {
      if (kind === 'mitzva') { months = ['adar ii']; notes.push(tt({ he: 'Родился в адар обычного года, а этот год високосный: бар/бат-мицва в адар II.', fr: 'Né en Adar d’une année ordinaire, et cette année est embolismique : la bar ou bat mitsva a lieu en Adar II.' })); }
      else { months = ['adar ii', 'adar i']; notes.push(tt({ he: 'Умер в адар обычного года, а этот год високосный: по «Шульхан аруху» – в адар II, по Рама – в адар I (есть те, кто соблюдает оба).', fr: 'Décès en Adar d’une année ordinaire, et cette année est embolismique : selon le Choulhan Aroukh, en Adar II ; selon le Rama, en Adar I (certains observent les deux).' })); }
    } else if ((h.month === 'adar i' || h.month === 'adar ii') && !leap(y)) months = ['adar'];
    var out = months.map(function (m) {
      var d = find(y, m, h.day, near);
      if (!d && h.day === 30) { // ל׳ חשוון/כסלו/אדר א׳ שאין בשנה הזאת
        d = kind === 'mitzva' ? find(y, NEXT[m] || m, 1, near) : find(y, m, 29, near);
        notes.push(kind === 'mitzva' ? tt({ he: 'В этом году в месяце нет 30-го числа, поэтому – 1-е число следующего месяца.', fr: 'Cette année, le mois n’a pas de 30e jour : on prend donc le 1er du mois suivant.' }) : tt({ he: 'В этом году в месяце нет 30-го числа. Обычаи разные: 29-е или 1-е следующего месяца – стоит спросить раввина.', fr: 'Cette année, le mois n’a pas de 30e jour. Les usages diffèrent : le 29 du mois ou le 1er du mois suivant ; mieux vaut demander au rabbin.' }));
      }
      return d;
    }).filter(Boolean);
    return { dates: out, notes: notes, year: y };
  }

  // ---------- חגים ושבת ----------
  function holiday(d) {
    var h = parts(d), m = h.month, n = h.day;
    if (/^tishr/.test(m)) { if (n === 1 || n === 2) return tt({ he: 'Рош а-шана', fr: 'Roch Hachana' }); if (n === 10) return tt({ he: 'Йом Кипур', fr: 'Yom Kippour' }); if (n === 15) return tt({ he: 'Суккот', fr: 'Souccot' }); if (n === 22) return tt({ he: 'Симхат Тора', fr: 'Sim’hat Torah' }); if (n > 15 && n < 22) return tt({ he: 'Холь а-моэд Суккота', fr: 'Hol hamoed Souccot' }); }
    if (m === 'nisan') { if (n === 15) return tt({ he: 'Песах', fr: 'Pessah' }); if (n === 21) return tt({ he: 'Седьмой день Песаха', fr: 'Septième jour de Pessah' }); if (n > 15 && n < 21) return tt({ he: 'Холь а-моэд Песаха', fr: 'Hol hamoed Pessah' }); }
    if (m === 'sivan' && n === 6) return tt({ he: 'Шавуот', fr: 'Chavouot' });
    return '';
  }
  function yomTov(d) { var x = holiday(d); return x && !/חול המועד|Hol hamoed/.test(x) ? x : ''; }

  // ---------- שקיעה (NOAA, כמו moed.js) ----------
  function israelOffset(d) {
    var y = d.getFullYear();
    function lastSunday(month) { var x = new Date(Date.UTC(y, month + 1, 0)); return new Date(Date.UTC(y, month, x.getUTCDate() - x.getUTCDay())); }
    var start = lastSunday(2); start = new Date(start.getTime() - 2 * 864e5);
    var end = lastSunday(9);
    var t = Date.UTC(y, d.getMonth(), d.getDate(), 12);
    return (t >= start.getTime() && t < end.getTime()) ? 3 : 2;
  }
  function sunset(d, lat, lon) {
    var rad = Math.PI / 180, y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    var jd = day + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
    var n = jd - 2451545 + 0.0008 - lon / 360;
    var M = (357.5291 + 0.98560028 * n) % 360;
    var C = 1.9148 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 0.0003 * Math.sin(3 * M * rad);
    var L = (M + C + 180 + 102.9372) % 360;
    var Jt = 2451545 + n + 0.0053 * Math.sin(M * rad) - 0.0069 * Math.sin(2 * L * rad);
    var dec = Math.asin(Math.sin(L * rad) * Math.sin(23.4397 * rad));
    var w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec))) / rad;
    var Jset = Jt + w / 360;
    var local = ((Jset - Math.floor(Jset)) * 24 + 12) % 24 + israelOffset(d);
    var mins = Math.round(local * 60);
    return { mins: mins, text: hm(mins) };
  }
  function hm(mins) { var h = Math.floor(mins / 60) % 24, mi = mins % 60; return (h < 10 ? '0' : '') + h + ':' + (mi < 10 ? '0' : '') + mi; }

  // ---------- ממשק ----------
  var root = document.getElementById('taarichim');
  if (!root) return;
  var out = document.getElementById('t-out');
  var tabs = root.querySelectorAll('.tabs button');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      root.querySelectorAll('form[data-pane]').forEach(function (f) { f.hidden = f.getAttribute('data-pane') !== b.getAttribute('data-for'); });
      out.hidden = true;
    });
  });
  function place(sel) {
    var v = sel.value.split(','), o = sel.options[sel.selectedIndex];
    return { lat: +v[0], lon: +v[1], name: o.getAttribute('data-city') || o.textContent };
  }
  // "המיקום שלי"
  root.querySelectorAll('select[data-place]').forEach(function (sel) {
    sel.addEventListener('change', function () {
      if (sel.value !== 'gps') return;
      if (!navigator.geolocation) { sel.selectedIndex = 0; return; }
      navigator.geolocation.getCurrentPosition(function (p) {
        var o = sel.querySelector('option[value=gps]');
        o.value = p.coords.latitude.toFixed(3) + ',' + p.coords.longitude.toFixed(3);
        o.setAttribute('data-city', tt({ he: 'Ваше местоположение', fr: 'Votre position' }));
        sel.value = o.value;
      }, function () { sel.selectedIndex = 0; });
    });
  });
  // נולד/נפטר אחרי השקיעה → התאריך העברי של מחר
  function halachic(form) {
    var d = parseDate(form.querySelector('[name=date]').value), pl = place(form.querySelector('[data-place]'));
    var s = sunset(d, pl.lat, pl.lon), t = form.querySelector('[name=time]').value, when = form.querySelector('[name=when]:checked');
    var after = when && when.value === 'after', note = tt({ he: 'Заход солнца –', fr: 'Coucher du soleil à ' }) + pl.name + tt({ he: ' в этот день: ', fr: ' ce jour-là : ' }) + s.text + '.';
    if (t) {
      var mins = +t.split(':')[0] * 60 + +t.split(':')[1];
      if (Math.abs(mins - s.mins) <= 20) note += tt({ he: ' Время очень близко к заходу (бейн а-шмашот) – стоит спросить раввина.', fr: ' L’heure est très proche du coucher du soleil (crépuscule, bein hachmachot) : mieux vaut demander au rabbin.' });
      after = mins > s.mins;
    }
    return { d: after ? addDays(d, 1) : d, civil: d, after: after, note: note };
  }
  function card(title, d, sub, notes) {
    return '<div class="res"><h3>' + title + '</h3><div class="big">' + (d ? heb(d) : '') + '</div>' +
      (d ? '<div class="g">' + tt({ he: 'День: ', fr: '' }) + DAYS[d.getDay()] + ' · ' + g(d) + '</div>' : '') + (sub ? '<p class="note">' + sub + '</p>' : '') +
      (notes && notes.length ? '<ul>' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' : '') +
      (d ? '<p style="margin-top:.7rem"><button class="btn btn-line btn-sm" type="button" data-ics="' + iso(d) + '" data-title="' + title.replace(/"/g, '') + '">' + tt({ he: 'Добавить в календарь', fr: 'Ajouter à l’agenda' }) + '</button></p>' : '') + '</div>';
  }
  function show(html, tool) {
    out.innerHTML = html + '<div class="share-row"><a class="btn btn-gold btn-sm" href="#" data-share-tool="wa" data-text="' + tt({ he: 'Конвертер еврейских дат для раввина: брит-мила, пидьон а-бен, бар-мицва, шлошим и йорцайт, бесплатно', fr: 'Calcul de dates hébraïques : brit mila, pidyon haben, bar mitsva, trente jours et yartsaït, gratuit' }) + '" target="_blank" rel="noopener">' + tt({ he: 'Отправить другу в WhatsApp', fr: 'Envoyer à un ami sur WhatsApp' }) + '</a></div>';
    out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.toolUsed) window.toolUsed('taarichim', { calc: tool });
  }

  root.querySelector('form[data-pane=lida]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (!f.reportValidity()) return;
    var hb = halachic(f), boy = f.querySelector('[name=sex]:checked').value === 'boy', cs = f.querySelector('[name=cs]').checked;
    var h = '<div class="res"><h3>' + tt({ he: 'Еврейская дата рождения', fr: 'Date hébraïque de la naissance' }) + '</h3><div class="big">' + heb(hb.d) + '</div><p class="note">' + hb.note + (hb.after ? tt({ he: ' Роды после захода, поэтому еврейская дата – следующего дня.', fr: ' La naissance a eu lieu après le coucher du soleil : la date hébraïque est donc celle du lendemain.' }) : '') + '</p></div>';
    if (boy) {
      var brit = addDays(hb.d, 7), bn = [], hol = holiday(brit);
      if (brit.getDay() === 6) bn.push(cs ? tt({ he: 'Выпадает на шаббат. Брит после кесарева сечения в шаббат не делают – переносят на воскресенье.', fr: 'Tombe un chabbat. Après une césarienne, le brit n’a pas lieu le chabbat : il est reporté au dimanche.' }) : tt({ he: 'Выпадает на шаббат. Своевременный брит делают и в шаббат.', fr: 'Tombe un chabbat. Le brit à sa date a lieu même le chabbat.' }));
      if (hol) bn.push(tt({ he: 'Выпадает на:', fr: 'Tombe pendant : ' }) + hol + '.' + (cs && yomTov(brit) ? tt({ he: ' После кесарева сечения – не в йом тов, а в следующий будний день.', fr: ' Après une césarienne, pas un jour de fête : on le reporte au prochain jour ordinaire.' }) : ''));
      if (cs && (brit.getDay() === 6 || yomTov(brit))) { var x = addDays(brit, 1); while (x.getDay() === 6 || yomTov(x)) x = addDays(x, 1); bn.push(tt({ he: 'Фактическая дата: ', fr: 'Date effective : ' }) + line(x) + '.'); }
      bn.push(tt({ he: 'Брит делают только тогда, когда ребёнок здоров. Желтуха или малый вес откладывают его – по решению моэля и врача.', fr: 'Le brit n’a lieu que si le bébé est en bonne santé. Une jaunisse ou un poids trop bas le reportent, selon le mohel et le médecin.' }));
      h += card(tt({ he: 'Брит-мила (восьмой день)', fr: 'Brit mila (huitième jour)' }), brit, '', bn);
      var pid = addDays(hb.d, 30), pn = [];
      while (pid.getDay() === 6 || yomTov(pid)) { pn.push(tt({ he: '31-й день выпадает на:', fr: 'Le 31e jour tombe pendant : ' }) + (pid.getDay() === 6 ? tt({ he: 'шаббат', fr: 'chabbat' }) : yomTov(pid)) + tt({ he: ', поэтому пидьон переносится на следующий день.', fr: ', le pidyon est donc reporté au lendemain.' })); pid = addDays(pid, 1); }
      pn.push(cs ? tt({ he: 'Родился путём кесарева сечения: обязанности пидьон а-бен нет.', fr: 'Né par césarienne : il n’y a pas d’obligation de pidyon haben.' }) : tt({ he: 'Пидьон а-бен положен первенцу у матери, рождённому естественным путём, когда отец не коэн и не леви, а мать не дочь коэна или леви. При любом сомнении спрашивают раввина.', fr: 'Le pidyon haben concerne un fils premier-né de sa mère, né par voie naturelle, lorsque le père n’est ni cohen ni lévi et que la mère n’est pas fille de cohen ou de lévi. En cas de doute, demandez au rabbin.' }));
      h += card(tt({ he: 'Пидьон а-бен (31-й день)', fr: 'Pidyon haben (31e jour)' }), cs ? null : pid, '', pn);
    }
    var bm = anniversary(hb.d, boy ? 13 : 12, 'mitzva');
    bm.notes.push(tt({ he: 'Заповеди начинаются уже с вечера накануне, с выхода звёзд.', fr: 'Les commandements commencent dès la nuit précédente, à l’apparition des étoiles.' }));
    h += card(boy ? tt({ he: 'Бар-мицва (13 лет)', fr: 'Bar mitsva (13 ans)' }) : tt({ he: 'Бат-мицва (12 лет)', fr: 'Bat mitsva (12 ans)' }), bm.dates[0], '', bm.notes);
    var now = new Date(), age = parts(now).year - parts(hb.d).year, bd = anniversary(hb.d, age, 'mitzva').dates[0];
    if (!bd || bd < addDays(now, -1)) bd = anniversary(hb.d, age + 1, 'mitzva').dates[0];
    h += card(tt({ he: 'Следующий еврейский день рождения', fr: 'Prochain anniversaire hébraïque' }), bd, '', []);
    show(h, 'lida');
  });

  root.querySelector('form[data-pane=avel]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (!f.reportValidity()) return;
    var hb = halachic(f), bv = f.querySelector('[name=kvura]').value, kv = bv ? parseDate(bv) : hb.civil;
    var h = '<div class="res"><h3>' + tt({ he: 'Еврейская дата кончины', fr: 'Date hébraïque du décès' }) + '</h3><div class="big">' + heb(hb.d) + '</div><p class="note">' + hb.note + (hb.after ? tt({ he: ' Кончина после захода, поэтому еврейская дата – следующего дня.', fr: ' Le décès a eu lieu après le coucher du soleil : la date hébraïque est donc celle du lendemain.' }) : '') + '</p></div>';
    h += card(tt({ he: 'Вставание после шивы (утром седьмого дня)', fr: 'Fin de la shiva (le matin du septième jour)' }), addDays(kv, 6), tt({ he: 'Считают со дня погребения. Шаббат входит в шиву.', fr: 'On compte à partir du jour de l’inhumation. Le chabbat compte dans la shiva.' }), [tt({ he: 'Праздник посреди шивы прерывает её – в таком случае спрашивают раввина.', fr: 'Une fête pendant la shiva l’interrompt ; dans ce cas, demandez au rabbin.' })]);
    h += card(tt({ he: 'Окончание шлошим (утром 30-го дня)', fr: 'Fin des trente jours (le matin du 30e jour)' }), addDays(kv, 29), tt({ he: 'Считают со дня погребения.', fr: 'On compte à partir du jour de l’inhumation.' }), [tt({ he: 'Праздник может сократить шлошим – спрашивают раввина.', fr: 'Une fête peut raccourcir les trente jours ; demandez au rabbin.' })]);
    var yz = '', notes = [];
    for (var i = 1; i <= 3; i++) {
      var a = anniversary(hb.d, i, 'yahrzeit');
      a.dates.forEach(function (d) { yz += '<li><b>' + ['', tt({ he: 'Первый год', fr: 'Première année' }), tt({ he: 'Второй год', fr: 'Deuxième année' }), tt({ he: 'Третий год', fr: 'Troisième année' })][i] + ':</b> ' + line(d) + ' <button class="btn btn-line btn-sm" type="button" data-ics="' + iso(d) + '" data-title="' + tt({ he: 'Йорцайт', fr: 'Yartsaït' }) + '">' + tt({ he: 'В календарь', fr: 'À l’agenda' }) + '</button></li>'; });
      a.notes.forEach(function (n) { if (notes.indexOf(n) < 0) notes.push(n); });
    }
    notes.push(tt({ he: 'Йорцайт начинается накануне вечером (свеча, кадиш на арвите).', fr: 'Le yartsaït commence la veille au soir (bougie, kaddish à l’office du soir).' }));
    if (bv && Math.round((kv - hb.civil) / 864e5) >= 3) notes.push(tt({ he: 'Погребение было через три дня или больше после кончины: некоторые в первый год считают по дню погребения – спрашивают раввина.', fr: 'L’inhumation a eu lieu trois jours ou plus après le décès : certains suivent, la première année, le jour de l’inhumation ; demandez au rabbin.' }));
    h += '<div class="res"><h3>' + tt({ he: 'Йорцайт (годовщина)', fr: 'Yartsaït (date anniversaire)' }) + '</h3><div class="big">' + heb(hb.d).replace(/ [^ ]+$/, '') + '</div><ul>' + yz + '</ul><ul>' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul></div>';
    show(h, 'avel');
  });

  root.querySelector('form[data-pane=shkia]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (!f.reportValidity()) return;
    var d = parseDate(f.querySelector('[name=date]').value), pl = place(f.querySelector('[data-place]')), s = sunset(d, pl.lat, pl.lon), notes = [];
    if (d.getDay() === 5) notes.push(tt({ he: 'Пятница: зажигание свечей примерно в ', fr: 'Vendredi : allumage des bougies vers ' }) + hm(s.mins - (pl.name === JER ? 40 : 20)) + ' (' + (pl.name === JER ? tt({ he: 'за 40 минут до захода, по обычаю Иерусалима', fr: '40 minutes avant le coucher du soleil, selon l’usage de Jérusalem' }) : tt({ he: 'за 20 минут до захода', fr: '20 minutes avant le coucher du soleil' })) + ').');
    notes.push(tt({ he: 'Заход на ровном горизонте по астрономическому расчёту, с точностью до одной-двух минут. Для точного алахического времени – календарь синагоги.', fr: 'Coucher du soleil sur un horizon plat, selon un calcul astronomique, à une ou deux minutes près. Pour les horaires précis selon la halakha, consultez le calendrier de la synagogue.' }));
    var h = '<div class="res"><h3>' + tt({ he: 'Заход солнца –', fr: 'Coucher du soleil à ' }) + pl.name + '</h3><div class="big">' + s.text + '</div><div class="g">' + tt({ he: 'День: ', fr: '' }) + DAYS[d.getDay()] + ', ' + heb(d) + ' · ' + g(d) + '</div><ul>' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul><p class="note" style="margin-top:.5rem">' + tt({ he: 'После захода уже начинается ', fr: 'Après le coucher du soleil commence déjà le ' }) + '' + heb(addDays(d, 1)) + '.</p></div>';
    show(h, 'shkia');
  });

  // קובץ יומן לכל תוצאה
  out.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ics]');
    if (!b) return;
    var d1 = b.getAttribute('data-ics'), p = d1.match(/(\d{4})(\d{2})(\d{2})/), d2 = iso(addDays(new Date(+p[1], +p[2] - 1, +p[3]), 1));
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//kodesh//HE', 'BEGIN:VEVENT',
      'UID:' + d1 + '-' + Math.random().toString(36).slice(2) + '@hakelim.com', 'DTSTAMP:' + iso(new Date()) + 'T090000',
      'DTSTART;VALUE=DATE:' + d1, 'DTEND;VALUE=DATE:' + d2, 'SUMMARY:' + b.getAttribute('data-title'),
      'DESCRIPTION:' + tt({ he: 'Калькулятор дат «Инструментов для раввинов» · ', fr: 'Calculateur de dates hébraïques · ' }) + 'https://hakelim.com/kodesh/taarichim/' + (KL === 'he' ? '' : KL + '/'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'taarich.ics'; document.body.appendChild(a); a.click(); a.remove();
  });

  window.__taarichim = { heb: heb, anniversary: anniversary, sunset: sunset, parts: parts, addDays: addDays };
})();
