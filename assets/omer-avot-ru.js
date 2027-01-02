/* פרקי אבות לספירת העומר: 49 ימים, היום של היום, עיצובים, וקובץ יומן עם תזכורות. בלי שרת. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = $('oa'); if (!root) return;
  var DATA = null, START = null; // START = התאריך (ביום) של ט"ז בניסן
  var SEF = ['חסד', 'גבורה', 'תפארת', 'נצח', 'הוד', 'יסוד', 'מלכות'];
  var CH = ['Глава 1', 'Глава 2', 'Глава 3', 'Глава 4', 'Глава 5', 'Глава 6', 'Дерех эрец зута, глава 1'];
  var WK = ['1', '2', '3', '4', '5', '6', '7'];
  var NUM = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23'];
  var store = { get: function (k) { try { return localStorage.getItem('oa-' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('oa-' + k, v); } catch (e) {} } };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); return x; }
  function dayOnly(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); }

  // ---------- לוח עברי (בעזרת Intl של הדפדפן) ----------
  var fEn = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long' });
  var fHe = new Intl.DateTimeFormat('ru-u-ca-hebrew', { day: 'numeric', month: 'long' });
  var fG = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  function hp(d) { var o = {}; fEn.formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); return o; }
  function nisan16(y) {
    for (var d = new Date(y, 2, 10, 12); d.getMonth() < 5; d = addDays(d, 1)) { var p = hp(d); if (/^Nisan/.test(p.month) && +p.day === 16) return d; }
    return null;
  }
  function pickStart(now) {
    var s = nisan16(now.getFullYear());
    if (s && dayOnly(now) > addDays(s, 48)) s = nisan16(now.getFullYear() + 1);
    return s;
  }

  // ---------- נוסח הספירה (מנהג ספרד: "לעמר") ----------
  var U = ['', 'אחד', 'שנים', 'שלשה', 'ארבעה', 'חמשה', 'ששה', 'שבעה', 'שמונה', 'תשעה', 'עשרה'];
  function daysWords(n) {
    if (n === 1) return 'יום אחד';
    if (n === 2) return 'שני ימים';
    if (n <= 10) return U[n] + ' ימים';
    if (n < 20) return U[n - 10] + ' עשר יום';
    var t = ['', '', 'עשרים', 'שלשים', 'ארבעים'][Math.floor(n / 10)], u = n % 10;
    return (u ? U[u] + ' ו' : '') + t + ' יום';
  }
  function weeksWords(w) { return w === 1 ? 'שבוע אחד' : (w === 2 ? 'שני שבועות' : U[w] + ' שבועות'); }
  function restWords(r) { return r === 1 ? 'יום אחד' : (r === 2 ? 'שני ימים' : U[r] + ' ימים'); }
  function omerText(n) {
    var s = 'היום ' + daysWords(n);
    if (n >= 7) { var w = Math.floor(n / 7), r = n % 7; s += ', שהם ' + weeksWords(w) + (r ? ' ו' + restWords(r) : ''); }
    return s + ', לעמר.';
  }
  function sefira(n) { return SEF[(n - 1) % 7] + ' שב' + SEF[Math.floor((n - 1) / 7)]; }
  function dayDate(n) { return START ? addDays(START, n - 1) : null; }
  var GEM = ['', '1​', '2​', '3​', '4​', '5​', '6​', '7​', '8​', '9​', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30'];
  var HM = { Nisan: 'нисана', Iyar: 'ияра', Sivan: 'сивана' };
  function hebLabel(n) {
    var d = dayDate(n); if (!d) return '';
    var p = hp(d), m = HM[p.month], g = GEM[+p.day];
    if (!m) return fHe.format(d);
    return (g.length === 1 ? g + "'" : g) + ' ' + m;
  }

  // ---------- תצוגה ----------
  function srcLine(o) {
    var lab = o.c === 7 ? 'Галахи' : 'Мишны';
    return CH[o.c - 1] + ', ' + (o.f === o.t ? (o.c === 7 ? 'Галаха ' : 'Мишна ') + NUM[o.f] : lab + ' ' + NUM[o.f] + '–' + NUM[o.t]);
  }
  function bodyHtml(n, countLabel) {
    var o = DATA[n - 1], h = '';
    h += '<div class="oa-count"><span class="lbl">' + esc(countLabel || 'Счёт омера') + '</span><span class="txt">' + esc(omerText(n)) + '</span></div>';
    if (n === 43) h += '<p class="oa-pre">Седьмая неделя: после слов «<span lang="he" dir="rtl">כל מה שברא</span>» продолжаем трактатом Дерех эрец зута.</p>';
    h += '<p class="oa-src">' + esc(srcLine(o)) + '</p>';
    o.x.forEach(function (t, i) { h += '<p class="oa-m"><span class="n">(' + NUM[o.f + i] + ')</span>' + esc(t) + '</p>'; });
    var p = esc(o.p).replace('נקודה ליום:', '<b>נקודה ליום:</b>');
    h += '<div class="oa-p"><b>Лёгкий комментарий (на иврите):</b> ' + p + '</div>';
    return h;
  }
  function headHtml(n) {
    var d = dayDate(n);
    return '<div class="oa-dh"><b>День ' + n + ' омера</b><span>' + esc(hebLabel(n)) + (d ? ' · ' + esc(fG.format(d)) : '') + '</span><span>' + esc(sefira(n)) + '</span></div>';
  }
  var shown = 1;
  // מה כבר נלמד (לפי יום העומר), נשמר בטלפון. הרצף והיעד השבועי: assets/hitkadmut.js
  function doneSet() { try { return JSON.parse(store.get('done') || '{}') || {}; } catch (e) { return {}; } }
  function didBtn(n) { var ok = doneSet()[n]; return '<div class="oa-did"><button type="button" class="btn ' + (ok ? 'btn-line' : 'btn-gold') + ' btn-sm" id="oa-did">' + (ok ? '✓ Изучен день ' + n : 'Отметить изученным: день ' + n + ' ✓') + '</button></div>'; }
  function renderToday(n, label, intro) {
    shown = n;
    var h = (intro ? '<div class="oa-body" style="padding-bottom:0"><p class="oa-pre">' + intro + '</p></div>' : '') + headHtml(n) + '<div class="oa-body">' + bodyHtml(n, label) + didBtn(n) + '</div>' +
      '<div class="oa-nav"><button type="button" id="oa-prev"' + (n <= 1 ? ' style="visibility:hidden"' : '') + '>← День ' + (n - 1) + '</button><button type="button" id="oa-next"' + (n >= 49 ? ' style="visibility:hidden"' : '') + '>День ' + (n + 1) + ' →</button></div>';
    $('oa-today').innerHTML = h;
    $('oa-prev').onclick = function () { if (shown > 1) renderToday(shown - 1); };
    $('oa-next').onclick = function () { if (shown < 49) renderToday(shown + 1); };
    $('oa-did').onclick = function () {
      var d = doneSet(); if (d[n]) return;
      d[n] = 1; store.set('done', JSON.stringify(d)); renderToday(n, label, intro);
      if (window.toolUsed) window.toolUsed('omer-avot', { how: 'did', day: n });
      var s = $('day-' + n); if (s) { var sm = s.querySelector('summary'); if (sm && !sm.querySelector('.oa-ok')) sm.insertAdjacentHTML('beforeend', '<span class="oa-ok">✓ Изучено</span>'); }
      if (window.HK) HK.done('omer', { el: $('oa-hk'), title: 'Вы изучили день ' + n + ' ✓', help: 'Этот инструмент бесплатный и без рекламы', share: 'Сегодня у меня Пиркей авот в дни омера: короткий отрывок на каждый день с лёгким комментарием. Присоединяетесь? Бесплатно:' });
    };
  }
  function renderAll(todayN) {
    var h = '';
    for (var n = 1; n <= 49; n++) {
      if ((n - 1) % 7 === 0) h += '<h2 class="oa-wk">Неделя ' + WK[(n - 1) / 7] + ' · ' + CH[(n - 1) / 7] + '</h2>';
      h += '<details class="oa-day' + (n === todayN ? ' is-today' : '') + '" id="day-' + n + '"><summary>' + headHtml(n) + (doneSet()[n] ? '<span class="oa-ok">✓ Изучено</span>' : '') + '</summary><div class="oa-body">' + bodyHtml(n) + '</div></details>';
    }
    $('oa-all').innerHTML = h;
  }
  function decideToday() {
    var now = new Date(), today = dayOnly(now), evening = now.getHours() >= 20;
    var idx = Math.round((today - START) / 864e5) + 1; // יום העומר של היום (ביום)
    var hash = /^#day-(\d+)$/.exec(location.hash), hn = hash ? +hash[1] : 0;
    if (hn >= 1 && hn <= 49) { renderToday(hn); return idx; }
    if (idx >= 1 && idx <= 49) {
      if (evening && idx < 49) renderToday(idx + 1, 'Сегодня вечером считаем');
      else renderToday(idx, 'Счёт на сегодня');
      return idx;
    }
    var nightBefore = addDays(START, -1), left = Math.round((dayOnly(nightBefore) - today) / 864e5);
    renderToday(1, 'В первую ночь счёта произносят', 'Счёт омера начинается ' + (left <= 0 ? 'сегодня вечером' : 'через ' + left + ' дн.') + ', на исходе первого дня Песаха (' + esc(fG.format(nightBefore)) + '). Так будет выглядеть первый день:');
    return 0;
  }

  // ---------- הגדרות תצוגה ----------
  function setTheme(t) {
    root.setAttribute('data-theme', t); store.set('theme', t);
    [].forEach.call(document.querySelectorAll('.oa-themes button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-t') === t)); });
  }
  [].forEach.call(document.querySelectorAll('.oa-themes button'), function (b) { b.onclick = function () { setTheme(b.getAttribute('data-t')); }; });
  var fs = parseFloat(store.get('fs')) || 1.25;
  function setFs(v) { fs = Math.max(1, Math.min(2, v)); root.style.setProperty('--fs', fs + 'rem'); store.set('fs', fs); }
  $('oa-fs').onclick = function () { setFs(fs + 0.125); };
  $('oa-fs-').onclick = function () { setFs(fs - 0.125); };
  $('oa-pr').onchange = function () { root.classList.toggle('nopr', !this.checked); store.set('pr', this.checked ? '1' : '0'); };
  var qt = /[?&]theme=(gold|night|parch|clean)\b/.exec(location.search);
  setTheme(qt ? qt[1] : (store.get('theme') || 'gold')); setFs(fs);
  if (store.get('pr') === '0') { $('oa-pr').checked = false; root.classList.add('nopr'); }
  ['ts', 'tl', 'what'].forEach(function (k) { var v = store.get(k); if (v) $('oa-' + k).value = v; $('oa-' + k).onchange = function () { store.set(k, this.value); }; });

  // ---------- קובץ יומן (ics) ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d, hm) { var t = hm.split(':'); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(+t[0]) + pad(+t[1]) + '00'; }
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n'); }
  function fold(line) { var out = [], s = line; while (s.length > 30) { out.push(s.slice(0, 30)); s = " " + s.slice(30); } out.push(s); return out.join('\r\n'); }
  function isYomTovDay(d) { var p = hp(d); return /^Nisan/.test(p.month) && +p.day === 21; }
  function isRestDay(d) { return d.getDay() === 6 || isYomTovDay(d); }
  function buildIcs() {
    var ts = $('oa-ts').value || '20:15', tl = $('oa-tl').value || '08:00', what = $('oa-what').value, noShabat = $('oa-shabat').checked;
    var url = location.origin + '/kodesh/omer-avot/ru/';
    var now = new Date(), dst = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kodesh//omer-avot//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Счёт омера и Пиркей авот', 'X-WR-TIMEZONE:Asia/Jerusalem'];
    function ev(id, d, hm, title, desc) {
      var t = hm.split(':'), end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +t[0], +t[1] + 15);
      L.push('BEGIN:VEVENT', 'UID:oa-' + id + '-' + START.getFullYear() + '@kodesh', 'DTSTAMP:' + dst, 'DTSTART:' + stamp(d, hm),
        'DTEND:' + stamp(end, pad(end.getHours()) + ':' + pad(end.getMinutes())), fold('SUMMARY:' + icsEsc(title)), fold('DESCRIPTION:' + icsEsc(desc)),
        'URL:' + url + '#day-' + id.replace(/\D/g, ''), 'BEGIN:VALARM', 'ACTION:DISPLAY', fold('DESCRIPTION:' + icsEsc(title)), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    }
    for (var n = 1; n <= 49; n++) {
      var o = DATA[n - 1], day = dayDate(n), night = addDays(day, -1);
      if (what !== 'limud') {
        // ליל שבת או ליל יום טוב: התזכורת עוברת לצהריים שלפני
        var restNight = night.getDay() === 5 || isYomTovDay(day);
        var early = noShabat && restNight;
        ev('s' + n, night, early ? '13:00' : ts, (early ? 'Сегодня вечером считаем: ' : 'Счёт омера: ') + 'день ' + n,
          omerText(n) + '\n' + sefira(n) + (early ? '\n(Напоминание заранее: сегодня вечером начинается шаббат или праздник)' : '') + '\n' + url + '#day-' + n);
      }
      if (what !== 'sefira') {
        var ld = day, pre = '';
        if (noShabat && isRestDay(day)) { ld = addDays(day, -1); pre = 'На завтра (шаббат/праздник): '; if (isRestDay(ld)) ld = addDays(ld, -1); }
        var txt = o.x.join('\n\n');
        ev('l' + n, ld, tl, 'Пиркей авот ' + pre + 'день ' + n + ' омера', srcLine(o) + '\n\n' + txt + '\n\nЛёгкий комментарий (на иврите): ' + o.p + '\n\n' + url + '#day-' + n);
      }
    }
    L.push('END:VCALENDAR');
    return L.join('\r\n');
  }
  $('oa-ics').onclick = function () {
    if (!DATA || !START) return;
    var blob = new Blob([buildIcs()], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'omer-avot-' + START.getFullYear() + '.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    $('oa-rem-note').innerHTML = '<b>Файл скачан.</b> Откройте его из загрузок, выберите «Google Календарь» или «Календарь» и подтвердите «Добавить». Все 49 дней добавляются сразу.';
    if (window.gtag) window.gtag('event', 'omer_avot_ics', { what: $('oa-what').value });
  };
  $('oa-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Пиркей авот в дни омера: короткий отрывок на каждый день, с лёгким комментарием и напоминанием в телефоне посчитать омер и прочитать мишнайот 👇\n' + location.origin + '/kodesh/omer-avot/ru/');

  // ---------- טעינה ----------
  START = pickStart(new Date());
  fetch('/assets/omer-avot.json').then(function (r) { return r.json(); }).then(function (d) {
    DATA = d;
    var t = decideToday(); renderAll(t);
    var m = /^#day-(\d+)$/.exec(location.hash); if (m && $('day-' + m[1])) $('day-' + m[1]).open = true;
  }).catch(function () { $('oa-today').innerHTML = '<p class="oa-loading">Не удалось загрузить данные. Обновите страницу.</p>'; });
})();
