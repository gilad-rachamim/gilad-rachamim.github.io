// מחשבון תאריכים לרב (R1) – כלי קודש. בלי ספריות: תאריך עברי דרך Intl, שקיעה לפי נוסחת NOAA (כמו moed.js).
// ברית · פדיון הבן · בר/בת מצווה · שבעה · שלושים · יארצייט · שקיעה לפי מקום.
(function () {
  'use strict';
  var KL = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  function tt(d) { return d[KL] !== undefined ? d[KL] : d.he; }
  var JER = tt({ he: 'ירושלים', fr: 'Jérusalem', es: 'Jerusalén', pt: 'Jerusalém' });
  var DAYS = tt({ he: ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'], fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'chabbat'], es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'Shabat'], pt: ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'Shabat'] });
  var fmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
  var MON = { 'tishri': tt({ he: 'תשרי', fr: 'Tichri', es: 'Tishre', pt: 'Tishrei' }), 'tishrei': tt({ he: 'תשרי', fr: 'Tichri', es: 'Tishre', pt: 'Tishrei' }), 'heshvan': tt({ he: 'חשוון', fr: 'Hechvan', es: 'Jeshván', pt: 'Cheshvan' }), 'cheshvan': tt({ he: 'חשוון', fr: 'Hechvan', es: 'Jeshván', pt: 'Cheshvan' }), 'kislev': tt({ he: 'כסלו', fr: 'Kislev', es: 'Kislev', pt: 'Kislev' }), 'tevet': tt({ he: 'טבת', fr: 'Tévet', es: 'Tevet', pt: 'Tevet' }), 'shevat': tt({ he: 'שבט', fr: 'Chevat', es: 'Shevat', pt: 'Shevat' }), 'adar i': tt({ he: 'אדר א׳', fr: 'Adar I', es: 'Adar I', pt: 'Adar I' }), 'adar ii': tt({ he: 'אדר ב׳', fr: 'Adar II', es: 'Adar II', pt: 'Adar II' }), 'adar': tt({ he: 'אדר', fr: 'Adar', es: 'Adar', pt: 'Adar' }), 'nisan': tt({ he: 'ניסן', fr: 'Nissan', es: 'Nisan', pt: 'Nissan' }), 'iyar': tt({ he: 'אייר', fr: 'Iyar', es: 'Iyar', pt: 'Iyar' }), 'sivan': tt({ he: 'סיוון', fr: 'Sivan', es: 'Sivan', pt: 'Sivan' }), 'tamuz': tt({ he: 'תמוז', fr: 'Tamouz', es: 'Tamuz', pt: 'Tamuz' }), 'av': tt({ he: 'אב', fr: 'Av', es: 'Av', pt: 'Av' }), 'elul': tt({ he: 'אלול', fr: 'Eloul', es: 'Elul', pt: 'Elul' }) };
  var NEXT = { heshvan: 'kislev', cheshvan: 'kislev', kislev: 'tevet', 'adar i': 'adar ii' };

  var GD = tt({ he: [['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], ['', 'ק', 'ר', 'ש', 'ת'], ['׳', '״']], fr: [], es: [], pt: [] });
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
  function heb(d) { var h = parts(d); if (KL === 'es' || KL === 'pt') return h.day + ' de ' + (MON[h.month] || h.month) + ' ' + h.year; if (KL === 'fr') return h.day + (h.day === 1 ? 'er ' : ' ') + (MON[h.month] || h.month) + ' ' + h.year; return gem(h.day) + tt({ he: ' ב', fr: ' ', es: ' ', pt: ' ' }) + (MON[h.month] || h.month) + ' ' + gem(h.year % 1000); }
  function leap(y) { return ((7 * y + 1) % 19) < 7; }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }
  function g(d) { var sp = KL === 'fr' || KL === 'es' || KL === 'pt' ? '/' : '.'; return d.getDate() + sp + (d.getMonth() + 1) + sp + d.getFullYear(); }
  function iso(d) { return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); }
  function parseDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function line(d) { return tt({ he: 'יום ', fr: '', es: '', pt: '' }) + DAYS[d.getDay()] + ', ' + heb(d) + ' · ' + g(d); }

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
      if (kind === 'mitzva') { months = ['adar ii']; notes.push(tt({ he: 'נולד באדר בשנה רגילה, והשנה מעוברת: בר/בת המצווה באדר ב׳.', fr: 'Né en Adar d’une année ordinaire, et cette année est embolismique : la bar ou bat mitsva a lieu en Adar II.', es: 'Nació en Adar de un año común y este año es bisiesto: el bar o bat mitzvá es en Adar II.', pt: 'Nasceu em Adar de um ano comum e este ano é bissexto: o bar ou bat mitzvah é em Adar II.' })); }
      else { months = ['adar ii', 'adar i']; notes.push(tt({ he: 'נפטר באדר בשנה רגילה, והשנה מעוברת: לפי השולחן ערוך באדר ב׳, ולפי הרמ״א באדר א׳ (ויש הנוהגים בשניהם).', fr: 'Décès en Adar d’une année ordinaire, et cette année est embolismique : selon le Choulhan Aroukh, en Adar II ; selon le Rama, en Adar I (certains observent les deux).', es: 'Falleció en Adar de un año común y este año es bisiesto: según el Shulján Aruj, en Adar II; según el Ramá, en Adar I (algunos observan ambos).', pt: 'Faleceu em Adar de um ano comum e este ano é bissexto: segundo o Shulchan Aruch, em Adar II; segundo o Ramá, em Adar I (alguns observam os dois).' })); }
    } else if ((h.month === 'adar i' || h.month === 'adar ii') && !leap(y)) months = ['adar'];
    var out = months.map(function (m) {
      var d = find(y, m, h.day, near);
      if (!d && h.day === 30) { // ל׳ חשוון/כסלו/אדר א׳ שאין בשנה הזאת
        d = kind === 'mitzva' ? find(y, NEXT[m] || m, 1, near) : find(y, m, 29, near);
        notes.push(kind === 'mitzva' ? tt({ he: 'אין השנה יום ל׳ בחודש, לכן בא׳ בחודש שאחריו.', fr: 'Cette année, le mois n’a pas de 30e jour : on prend donc le 1er du mois suivant.', es: 'Este año el mes no tiene día 30, por eso se toma el 1 del mes siguiente.', pt: 'Este ano o mês não tem dia 30, por isso se usa o dia 1º do mês seguinte.' }) : tt({ he: 'אין השנה יום ל׳ בחודש. נהגים שונים: כ״ט בחודש או א׳ בחודש שאחריו – כדאי לשאול את הרב.', fr: 'Cette année, le mois n’a pas de 30e jour. Les usages diffèrent : le 29 du mois ou le 1er du mois suivant ; mieux vaut demander au rabbin.', es: 'Este año el mes no tiene día 30. Hay distintas costumbres: el 29 del mes o el 1 del mes siguiente; conviene preguntar al rabino.', pt: 'Este ano o mês não tem dia 30. Há costumes diferentes: o dia 29 do mês ou o dia 1º do mês seguinte; vale a pena perguntar ao rabino.' }));
      }
      return d;
    }).filter(Boolean);
    return { dates: out, notes: notes, year: y };
  }

  // ---------- חגים ושבת ----------
  function holiday(d) {
    var h = parts(d), m = h.month, n = h.day;
    if (/^tishr/.test(m)) { if (n === 1 || n === 2) return tt({ he: 'ראש השנה', fr: 'Roch Hachana', es: 'Rosh Hashaná', pt: 'Rosh Hashaná' }); if (n === 10) return tt({ he: 'יום הכיפורים', fr: 'Yom Kippour', es: 'Yom Kipur', pt: 'Yom Kipur' }); if (n === 15) return tt({ he: 'סוכות', fr: 'Souccot', es: 'Sucot', pt: 'Sucot' }); if (n === 22) return tt({ he: 'שמחת תורה', fr: 'Sim’hat Torah', es: 'Simjat Torá', pt: 'Simchat Torá' }); if (n > 15 && n < 22) return tt({ he: 'חול המועד סוכות', fr: 'Hol hamoed Souccot', es: 'Jol Hamoed de Sucot', pt: 'Chol Hamoed de Sucot' }); }
    if (m === 'nisan') { if (n === 15) return tt({ he: 'פסח', fr: 'Pessah', es: 'Pésaj', pt: 'Pessach' }); if (n === 21) return tt({ he: 'שביעי של פסח', fr: 'Septième jour de Pessah', es: 'Séptimo día de Pésaj', pt: 'Sétimo dia de Pessach' }); if (n > 15 && n < 21) return tt({ he: 'חול המועד פסח', fr: 'Hol hamoed Pessah', es: 'Jol Hamoed de Pésaj', pt: 'Chol Hamoed de Pessach' }); }
    if (m === 'sivan' && n === 6) return tt({ he: 'שבועות', fr: 'Chavouot', es: 'Shavuot', pt: 'Shavuot' });
    return '';
  }
  function yomTov(d) { var x = holiday(d); return x && !/חול המועד|Hol hamoed|Jol Hamoed|Chol Hamoed/.test(x) ? x : ''; }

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
        o.setAttribute('data-city', tt({ he: 'המיקום שלך', fr: 'Votre position', es: 'Su ubicación', pt: 'Sua localização' }));
        sel.value = o.value;
      }, function () { sel.selectedIndex = 0; });
    });
  });
  // נולד/נפטר אחרי השקיעה → התאריך העברי של מחר
  function halachic(form) {
    var d = parseDate(form.querySelector('[name=date]').value), pl = place(form.querySelector('[data-place]'));
    var s = sunset(d, pl.lat, pl.lon), t = form.querySelector('[name=time]').value, when = form.querySelector('[name=when]:checked');
    var after = when && when.value === 'after', note = tt({ he: 'השקיעה ב', fr: 'Coucher du soleil à ', es: 'Puesta del sol en ', pt: 'Pôr do sol em ' }) + pl.name + tt({ he: ' באותו יום: ', fr: ' ce jour-là : ', es: ' ese día: ', pt: ' nesse dia: ' }) + s.text + '.';
    if (t) {
      var mins = +t.split(':')[0] * 60 + +t.split(':')[1];
      if (Math.abs(mins - s.mins) <= 20) note += tt({ he: ' השעה קרובה מאוד לשקיעה (בין השמשות) – כדאי לשאול את הרב.', fr: ' L’heure est très proche du coucher du soleil (crépuscule, bein hachmachot) : mieux vaut demander au rabbin.', es: ' La hora está muy cerca de la puesta del sol (bein hashmashot): conviene preguntar al rabino.', pt: ' O horário está muito próximo do pôr do sol (bein hashmashot): vale a pena perguntar ao rabino.' });
      after = mins > s.mins;
    }
    return { d: after ? addDays(d, 1) : d, civil: d, after: after, note: note };
  }
  function card(title, d, sub, notes) {
    return '<div class="res"><h3>' + title + '</h3><div class="big">' + (d ? heb(d) : '') + '</div>' +
      (d ? '<div class="g">' + tt({ he: 'יום ', fr: '', es: '', pt: '' }) + DAYS[d.getDay()] + ' · ' + g(d) + '</div>' : '') + (sub ? '<p class="note">' + sub + '</p>' : '') +
      (notes && notes.length ? '<ul>' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>' : '') +
      (d ? '<p style="margin-top:.7rem"><button class="btn btn-line btn-sm" type="button" data-ics="' + iso(d) + '" data-title="' + title.replace(/"/g, '') + '">' + tt({ he: 'להוסיף ליומן', fr: 'Ajouter à l’agenda', es: 'Agregar al calendario', pt: 'Adicionar à agenda' }) + '</button></p>' : '') + '</div>';
  }
  function show(html, tool) {
    out.innerHTML = html + '<div class="share-row"><a class="btn btn-gold btn-sm" href="#" data-share-tool="wa" data-text="' + tt({ he: 'מחשבון תאריכים לרב: ברית, פדיון הבן, בר מצווה, שלושים ויארצייט, בחינם', fr: 'Calcul de dates hébraïques : brit mila, pidyon haben, bar mitsva, trente jours et yartsaït, gratuit', es: 'Calculadora de fechas hebreas: brit milá, pidión habén, bar mitzvá, shloshim y yortzait, gratis', pt: 'Calculadora de datas hebraicas: brit milá, pidyon haben, bar mitzvah, shloshim e yahrzeit, grátis' }) + '" target="_blank" rel="noopener">' + tt({ he: 'לשלוח לחבר בווטסאפ', fr: 'Envoyer à un ami sur WhatsApp', es: 'Enviar a un amigo por WhatsApp', pt: 'Enviar a um amigo pelo WhatsApp' }) + '</a></div>';
    out.hidden = false;
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.toolUsed) window.toolUsed('taarichim', { calc: tool });
  }

  root.querySelector('form[data-pane=lida]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (!f.reportValidity()) return;
    var hb = halachic(f), boy = f.querySelector('[name=sex]:checked').value === 'boy', cs = f.querySelector('[name=cs]').checked;
    var h = '<div class="res"><h3>' + tt({ he: 'תאריך הלידה העברי', fr: 'Date hébraïque de la naissance', es: 'Fecha hebrea del nacimiento', pt: 'Data hebraica do nascimento' }) + '</h3><div class="big">' + heb(hb.d) + '</div><p class="note">' + hb.note + (hb.after ? tt({ he: ' הלידה אחרי השקיעה, ולכן התאריך העברי הוא של היום שאחרי.', fr: ' La naissance a eu lieu après le coucher du soleil : la date hébraïque est donc celle du lendemain.', es: ' El nacimiento fue después de la puesta del sol, por eso la fecha hebrea es la del día siguiente.', pt: ' O nascimento foi depois do pôr do sol, por isso a data hebraica é a do dia seguinte.' }) : '') + '</p></div>';
    if (boy) {
      var brit = addDays(hb.d, 7), bn = [], hol = holiday(brit);
      if (brit.getDay() === 6) bn.push(cs ? tt({ he: 'יוצא בשבת. ברית אחרי ניתוח קיסרי לא נעשית בשבת – נדחית ליום ראשון.', fr: 'Tombe un chabbat. Après une césarienne, le brit n’a pas lieu le chabbat : il est reporté au dimanche.', es: 'Cae en Shabat. Después de una cesárea el brit no se hace en Shabat: se pasa al domingo.', pt: 'Cai no Shabat. Depois de uma cesárea o brit não é feito no Shabat: passa para o domingo.' }) : tt({ he: 'יוצא בשבת. ברית בזמנה נעשית גם בשבת.', fr: 'Tombe un chabbat. Le brit à sa date a lieu même le chabbat.', es: 'Cae en Shabat. El brit en su fecha se hace también en Shabat.', pt: 'Cai no Shabat. O brit na data certa é feito também no Shabat.' }));
      if (hol) bn.push(tt({ he: 'יוצא ב', fr: 'Tombe pendant : ', es: 'Cae en ', pt: 'Cai em ' }) + hol + '.' + (cs && yomTov(brit) ? tt({ he: ' אחרי ניתוח קיסרי – לא ביום טוב, ליום החול הבא.', fr: ' Après une césarienne, pas un jour de fête : on le reporte au prochain jour ordinaire.', es: ' Después de una cesárea no se hace en Yom Tov: se pasa al siguiente día común.', pt: ' Depois de uma cesárea não é feito em Yom Tov: passa para o próximo dia comum.' }) : ''));
      if (cs && (brit.getDay() === 6 || yomTov(brit))) { var x = addDays(brit, 1); while (x.getDay() === 6 || yomTov(x)) x = addDays(x, 1); bn.push(tt({ he: 'המועד בפועל: ', fr: 'Date effective : ', es: 'Fecha efectiva: ', pt: 'Data efetiva: ' }) + line(x) + '.'); }
      bn.push(tt({ he: 'ברית נעשית רק כשהתינוק בריא. צהבת או משקל נמוך דוחים אותה, לפי המוהל והרופא.', fr: 'Le brit n’a lieu que si le bébé est en bonne santé. Une jaunisse ou un poids trop bas le reportent, selon le mohel et le médecin.', es: 'El brit solo se hace cuando el bebé está sano. La ictericia o el bajo peso lo posponen, según el mohel y el médico.', pt: 'O brit só é feito quando o bebê está saudável. Icterícia ou baixo peso o adiam, conforme o mohel e o médico.' }));
      h += card(tt({ he: 'ברית מילה (היום השמיני)', fr: 'Brit mila (huitième jour)', es: 'Brit milá (octavo día)', pt: 'Brit milá (oitavo dia)' }), brit, '', bn);
      var pid = addDays(hb.d, 30), pn = [];
      while (pid.getDay() === 6 || yomTov(pid)) { pn.push(tt({ he: 'היום ה-31 יוצא ב', fr: 'Le 31e jour tombe pendant : ', es: 'El día 31 cae en ', pt: 'O 31º dia cai em ' }) + (pid.getDay() === 6 ? tt({ he: 'שבת', fr: 'chabbat', es: 'Shabat', pt: 'Shabat' }) : yomTov(pid)) + tt({ he: ', ולכן הפדיון נדחה למחרת.', fr: ', le pidyon est donc reporté au lendemain.', es: ', por eso el pidión se pasa al día siguiente.', pt: ', por isso o pidyon passa para o dia seguinte.' })); pid = addDays(pid, 1); }
      pn.push(cs ? tt({ he: 'נולד בניתוח קיסרי: אין חיוב פדיון הבן.', fr: 'Né par césarienne : il n’y a pas d’obligation de pidyon haben.', es: 'Nació por cesárea: no hay obligación de pidión habén.', pt: 'Nasceu por cesárea: não há obrigação de pidyon haben.' }) : tt({ he: 'פדיון הבן נוהג בבן בכור לאמו, שנולד בלידה רגילה, כשהאב אינו כהן או לוי והאם אינה בת כהן או לוי. בכל ספק – שואלים את הרב.', fr: 'Le pidyon haben concerne un fils premier-né de sa mère, né par voie naturelle, lorsque le père n’est ni cohen ni lévi et que la mère n’est pas fille de cohen ou de lévi. En cas de doute, demandez au rabbin.', es: 'El pidión habén corresponde al hijo varón primogénito de su madre, nacido por parto natural, cuando el padre no es cohén ni leví y la madre no es hija de cohén ni de leví. Ante cualquier duda, se pregunta al rabino.', pt: 'O pidyon haben vale para o filho homem primogênito da mãe, nascido de parto normal, quando o pai não é cohen nem levi e a mãe não é filha de cohen nem de levi. Em caso de dúvida, pergunte ao rabino.' }));
      h += card(tt({ he: 'פדיון הבן (היום ה-31)', fr: 'Pidyon haben (31e jour)', es: 'Pidión habén (día 31)', pt: 'Pidyon haben (31º dia)' }), cs ? null : pid, '', pn);
    }
    var bm = anniversary(hb.d, boy ? 13 : 12, 'mitzva');
    bm.notes.push(tt({ he: 'המצוות מתחילות כבר בלילה שלפני, מצאת הכוכבים.', fr: 'Les commandements commencent dès la nuit précédente, à l’apparition des étoiles.', es: 'Los preceptos comienzan ya la noche anterior, al salir las estrellas.', pt: 'As mitzvot começam já na noite anterior, ao saírem as estrelas.' }));
    h += card(boy ? tt({ he: 'בר מצווה (13 שנים)', fr: 'Bar mitsva (13 ans)', es: 'Bar mitzvá (13 años)', pt: 'Bar mitzvah (13 anos)' }) : tt({ he: 'בת מצווה (12 שנים)', fr: 'Bat mitsva (12 ans)', es: 'Bat mitzvá (12 años)', pt: 'Bat mitzvah (12 anos)' }), bm.dates[0], '', bm.notes);
    var now = new Date(), age = parts(now).year - parts(hb.d).year, bd = anniversary(hb.d, age, 'mitzva').dates[0];
    if (!bd || bd < addDays(now, -1)) bd = anniversary(hb.d, age + 1, 'mitzva').dates[0];
    h += card(tt({ he: 'יום ההולדת העברי הבא', fr: 'Prochain anniversaire hébraïque', es: 'Próximo cumpleaños hebreo', pt: 'Próximo aniversário hebraico' }), bd, '', []);
    show(h, 'lida');
  });

  root.querySelector('form[data-pane=avel]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (!f.reportValidity()) return;
    var hb = halachic(f), bv = f.querySelector('[name=kvura]').value, kv = bv ? parseDate(bv) : hb.civil;
    var h = '<div class="res"><h3>' + tt({ he: 'תאריך הפטירה העברי', fr: 'Date hébraïque du décès', es: 'Fecha hebrea del fallecimiento', pt: 'Data hebraica do falecimento' }) + '</h3><div class="big">' + heb(hb.d) + '</div><p class="note">' + hb.note + (hb.after ? tt({ he: ' הפטירה אחרי השקיעה, ולכן התאריך העברי הוא של היום שאחרי.', fr: ' Le décès a eu lieu après le coucher du soleil : la date hébraïque est donc celle du lendemain.', es: ' El fallecimiento fue después de la puesta del sol, por eso la fecha hebrea es la del día siguiente.', pt: ' O falecimento foi depois do pôr do sol, por isso a data hebraica é a do dia seguinte.' }) : '') + '</p></div>';
    h += card(tt({ he: 'קימה מהשבעה (בבוקר היום השביעי)', fr: 'Fin de la shiva (le matin du septième jour)', es: 'Fin de la shivá (en la mañana del séptimo día)', pt: 'Fim da shivá (na manhã do sétimo dia)' }), addDays(kv, 6), tt({ he: 'סופרים מיום הקבורה. שבת נספרת בשבעה.', fr: 'On compte à partir du jour de l’inhumation. Le chabbat compte dans la shiva.', es: 'Se cuenta desde el día del entierro. El Shabat cuenta dentro de la shivá.', pt: 'Conta-se a partir do dia do enterro. O Shabat conta dentro da shivá.' }), [tt({ he: 'חג באמצע השבעה מפסיק אותה – במקרה כזה שואלים את הרב.', fr: 'Une fête pendant la shiva l’interrompt ; dans ce cas, demandez au rabbin.', es: 'Una festividad en medio de la shivá la interrumpe; en ese caso se pregunta al rabino.', pt: 'Uma festa no meio da shivá a interrompe; nesse caso, pergunte ao rabino.' })]);
    h += card(tt({ he: 'סיום השלושים (בבוקר היום ה-30)', fr: 'Fin des trente jours (le matin du 30e jour)', es: 'Fin de los shloshim (en la mañana del día 30)', pt: 'Fim dos shloshim (na manhã do 30º dia)' }), addDays(kv, 29), tt({ he: 'סופרים מיום הקבורה.', fr: 'On compte à partir du jour de l’inhumation.', es: 'Se cuenta desde el día del entierro.', pt: 'Conta-se a partir do dia do enterro.' }), [tt({ he: 'חג יכול לקצר את השלושים – שואלים את הרב.', fr: 'Une fête peut raccourcir les trente jours ; demandez au rabbin.', es: 'Una festividad puede acortar los shloshim; pregunte al rabino.', pt: 'Uma festa pode encurtar os shloshim; pergunte ao rabino.' })]);
    var yz = '', notes = [];
    for (var i = 1; i <= 3; i++) {
      var a = anniversary(hb.d, i, 'yahrzeit');
      a.dates.forEach(function (d) { yz += '<li><b>' + ['', tt({ he: 'השנה הראשונה', fr: 'Première année', es: 'Primer año', pt: 'Primeiro ano' }), tt({ he: 'השנה השנייה', fr: 'Deuxième année', es: 'Segundo año', pt: 'Segundo ano' }), tt({ he: 'השנה השלישית', fr: 'Troisième année', es: 'Tercer año', pt: 'Terceiro ano' })][i] + ':</b> ' + line(d) + ' <button class="btn btn-line btn-sm" type="button" data-ics="' + iso(d) + '" data-title="' + tt({ he: 'יארצייט', fr: 'Yartsaït', es: 'Yortzait', pt: 'Yahrzeit' }) + '">' + tt({ he: 'ליומן', fr: 'À l’agenda', es: 'Al calendario', pt: 'Para a agenda' }) + '</button></li>'; });
      a.notes.forEach(function (n) { if (notes.indexOf(n) < 0) notes.push(n); });
    }
    notes.push(tt({ he: 'היארצייט מתחיל בערב שלפני (נרות, קדיש בערבית).', fr: 'Le yartsaït commence la veille au soir (bougie, kaddish à l’office du soir).', es: 'El yortzait comienza la noche anterior (vela, kadish en Arvit).', pt: 'O yahrzeit começa na noite anterior (vela, Kadish no Arvit).' }));
    if (bv && Math.round((kv - hb.civil) / 864e5) >= 3) notes.push(tt({ he: 'הקבורה הייתה שלושה ימים או יותר אחרי הפטירה: יש שנוהגים בשנה הראשונה לפי יום הקבורה – שואלים את הרב.', fr: 'L’inhumation a eu lieu trois jours ou plus après le décès : certains suivent, la première année, le jour de l’inhumation ; demandez au rabbin.', es: 'El entierro fue tres días o más después del fallecimiento: algunos siguen el primer año el día del entierro; pregunte al rabino.', pt: 'O enterro foi três dias ou mais depois do falecimento: alguns seguem, no primeiro ano, o dia do enterro; pergunte ao rabino.' }));
    h += '<div class="res"><h3>' + tt({ he: 'היארצייט (יום השנה)', fr: 'Yartsaït (date anniversaire)', es: 'Yortzait (aniversario)', pt: 'Yahrzeit (aniversário)' }) + '</h3><div class="big">' + heb(hb.d).replace(/ [^ ]+$/, '') + '</div><ul>' + yz + '</ul><ul>' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul></div>';
    show(h, 'avel');
  });

  root.querySelector('form[data-pane=shkia]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    if (!f.reportValidity()) return;
    var d = parseDate(f.querySelector('[name=date]').value), pl = place(f.querySelector('[data-place]')), s = sunset(d, pl.lat, pl.lon), notes = [];
    if (d.getDay() === 5) notes.push(tt({ he: 'יום שישי: הדלקת נרות בערך ', fr: 'Vendredi : allumage des bougies vers ', es: 'Viernes: encendido de velas aproximadamente a las ', pt: 'Sexta-feira: acendimento das velas por volta das ' }) + hm(s.mins - (pl.name === JER ? 40 : 20)) + ' (' + (pl.name === JER ? tt({ he: '40 דקות לפני השקיעה, כמנהג ירושלים', fr: '40 minutes avant le coucher du soleil, selon l’usage de Jérusalem', es: '40 minutos antes de la puesta del sol, según la costumbre de Jerusalén', pt: '40 minutos antes do pôr do sol, segundo o costume de Jerusalém' }) : tt({ he: '20 דקות לפני השקיעה', fr: '20 minutes avant le coucher du soleil', es: '20 minutos antes de la puesta del sol', pt: '20 minutos antes do pôr do sol' })) + ').');
    notes.push(tt({ he: 'שקיעה מישורית לפי חישוב אסטרונומי, בדיוק של דקה-שתיים. לזמנים מדויקים להלכה – לוח של בית הכנסת.', fr: 'Coucher du soleil sur un horizon plat, selon un calcul astronomique, à une ou deux minutes près. Pour les horaires précis selon la halakha, consultez le calendrier de la synagogue.', es: 'Puesta del sol sobre horizonte llano según cálculo astronómico, con uno o dos minutos de margen. Para los horarios halájicos exactos, consulte el calendario de la sinagoga.', pt: 'Pôr do sol no horizonte plano segundo cálculo astronômico, com margem de um ou dois minutos. Para os horários haláchicos exatos, consulte o calendário da sinagoga.' }));
    var h = '<div class="res"><h3>' + tt({ he: 'השקיעה ב', fr: 'Coucher du soleil à ', es: 'Puesta del sol en ', pt: 'Pôr do sol em ' }) + pl.name + '</h3><div class="big">' + s.text + '</div><div class="g">' + tt({ he: 'יום ', fr: '', es: '', pt: '' }) + DAYS[d.getDay()] + ', ' + heb(d) + ' · ' + g(d) + '</div><ul>' + notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul><p class="note" style="margin-top:.5rem">' + tt({ he: 'אחרי השקיעה מתחיל כבר ', fr: 'Après le coucher du soleil commence déjà le ', es: 'Después de la puesta del sol ya comienza el ', pt: 'Depois do pôr do sol já começa o dia ' }) + '' + heb(addDays(d, 1)) + '.</p></div>';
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
      'DESCRIPTION:' + tt({ he: 'מחשבון התאריכים של כלי קודש · ', fr: 'Calculateur de dates hébraïques · ', es: 'Calculadora de fechas hebreas · ', pt: 'Calculadora de datas hebraicas · ' }) + 'https://hakelim.com/kodesh/taarichim/' + (KL === 'he' ? '' : KL + '/'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'taarich.ics'; document.body.appendChild(a); a.click(); a.remove();
  });

  window.__taarichim = { heb: heb, anniversary: anniversary, sunset: sunset, parts: parts, addDays: addDays };
})();
