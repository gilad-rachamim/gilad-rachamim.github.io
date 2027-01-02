// SPDX-License-Identifier: GPL-3.0-or-later
/* פרשת השבוע (/kodesh/parasha/): מסמן את פרשת השבת הקרובה, מעתיק אותה לראש הדף, מציג את השבתות הבאות,
   ובאפליקציה – תזכורת שבועית (HakelimApp.setEvents). החישוב: hebcal-core (getSedra), לוח ארץ ישראל. */
(function () {
  'use strict';
  var H = window.hebcal, $ = function (id) { return document.getElementById(id); };
  if (!H || !$('pr-now')) return;
  var P = H.parshiot, KEY = 'kodesh-parasha', st = { on: false, h: 18, m: 0, day: 4 }, cache = {};
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) for (var k in sv) st[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sedra(y) { return cache[y] || (cache[y] = H.getSedra(y, true)); }
  function heName(n) { var t = H.Locale.gettext(n, 'he-x-NoNikud'); return t && t !== n ? t : n; }
  function week(sat) {
    var r = sedra(sat.getFullYear()).lookup(sat);
    var idx = r.chag ? [] : r.parsha.map(function (n) { return P.indexOf(n); }).filter(function (i) { return i >= 0; });
    return { sat: sat, greg: sat.greg(), chag: !!r.chag, idx: idx, name: r.chag ? heName(r.parsha[0]) : idx.map(nameOf).join('-') };
  }
  function nameOf(i) { var d = $('p-' + (i + 1)); return d ? d.getAttribute('data-name') : heName(P[i]); }
  function gdate(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function hdate(hd) { var M = { 'Nisan': 'нисана', 'Iyyar': 'ияра', 'Sivan': 'сивана', 'Tamuz': 'тамуза', 'Av': 'ава', 'Elul': 'элула', 'Tishrei': 'тишрея', 'Cheshvan': 'хешвана', 'Kislev': 'кислева', 'Tevet': 'тевета', "Sh'vat": 'швата', 'Adar': 'адара', 'Adar I': 'адара I', 'Adar II': 'адара II' }; return hd.getDate() + ' ' + (M[hd.getMonthName()] || hd.getMonthName()) + ' ' + hd.getFullYear(); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function part(i, cls) { var d = $('p-' + (i + 1)), el = d && d.querySelector('.' + cls); return el ? el.innerHTML : ''; }
  function text(i, cls) { var d = $('p-' + (i + 1)), el = d && d.querySelector('.' + cls); return el ? el.textContent.trim() : ''; }

  var today = new Date(), sat = new H.HDate(today).onOrAfter(6), list = [];
  for (var n = 0; n < 60; n++) { list.push(week(sat)); sat = sat.add(7); }
  var cur = list[0], reading = null;
  for (var j = 0; j < list.length; j++) if (!list[j].chag) { reading = list[j]; break; }

  // כותרות הנושאים של הפרשות שקוראים בשבת (ריק כשעוד אין לפרשה נושאים)
  function topics(w) {
    var out = [];
    w.idx.forEach(function (i) {
      [].forEach.call(document.querySelectorAll('#p-' + (i + 1) + ' .pr-t h4'), function (h) { out.push(h.textContent.trim()); });
    });
    return out;
  }
  function topicList(w) { var a = topics(w); return a.length ? '\n\nТемы главы:\n• ' + a.join('\n• ') : ''; }

  // שיתוף דבר תורה אחד
  function shareTopic(d) {
    var id = d.getAttribute('data-id'), s = d.querySelector('summary'), name = $('p-' + id.split('-')[1]).getAttribute('data-name');
    var t = 'Недельная глава ' + name + ': ' + s.querySelector('h4').textContent.trim() + ' (' + s.querySelector('small').textContent.trim() + ')';
    [].forEach.call(d.querySelectorAll('.pr-dt > p, .pr-dt > blockquote'), function (el) { t += '\n\n' + el.textContent.trim(); });
    return t + '\n\nЕщё слова Торы к главе: https://hakelim.com/kodesh/parasha/ru/?utm_source=share_dt#' + id;
  }
  // מזהה שנשמר גם בהעתק שבראש הדף (בלי id כפול)
  [].forEach.call(document.querySelectorAll('.pr-t'), function (d) { d.setAttribute('data-id', d.id); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.pr-tw'); if (!b) return;
    window.open('https://wa.me/?text=' + encodeURIComponent(shareTopic(b.closest('.pr-t'))), '_blank', 'noopener');
    if (window.toolUsed) window.toolUsed('parasha', { how: 'share_dt' });
  });

  // דבר התורה המלא נמצא בדף הפרשה, ונטען כשפותחים נושא
  var pages = {};
  document.addEventListener('toggle', function (e) {
    var d = e.target, box = d.open && d.classList && d.classList.contains('pr-t') && d.querySelector('.pr-dt[data-src]');
    if (!box) return;
    var src = box.getAttribute('data-src'), id = d.getAttribute('data-id') || d.id;
    box.removeAttribute('data-src');
    pages[src] = pages[src] || fetch(src).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); });
    pages[src].then(function (h) {
      var f = new DOMParser().parseFromString(h, 'text/html').getElementById(id);
      if (f) box.innerHTML = f.querySelector('.pr-dt').innerHTML;
    }).catch(function () { delete pages[src]; box.setAttribute('data-src', src); });
  }, true);

  function shareText(w) {
    var i = w.idx[0], t = 'Шаббат, глава ' + w.name + topicList(w) + '\n\n' + text(i, 'pr-short') + '\n\nМысль для субботнего стола: ' + text(i, 'pr-idea') +
      '\n\nВопрос детям: ' + text(i, 'pr-q') + '\n\nВся глава вкратце: https://hakelim.com/kodesh/parasha/ru/?utm_source=share#p-' + (i + 1);
    return t;
  }

  function renderNow() {
    var w = reading, html = '';
    if (!w) return;
    if (cur.chag) html += '<p class="pr-when">В ближайший Шаббат (' + esc(gdate(cur.greg)) + ') читают праздничный отрывок: ' + esc(cur.name) + ', а не недельную главу. Следующая глава:</p>';
    html += '<h2>Глава ' + esc(w.name) + '</h2>';
    html += '<p class="pr-when">Шаббат, ' + esc(hdate(w.sat)) + ' · ' + esc(gdate(w.greg)) + (w.idx.length > 1 ? ' · сдвоенные главы' : '') + '</p>';
    w.idx.forEach(function (i) {
      if (w.idx.length > 1) html += '<h3>' + esc(nameOf(i)) + '</h3>';
      html += '<h3>Вкратце</h3><p>' + part(i, 'pr-short') + '</p>';
      var tp = document.querySelector('#p-' + (i + 1) + ' .pr-topics');
      if (tp) html += '<div class="pr-topics">' + tp.innerHTML.replace(/ id="t-[0-9-]+"/g, '') + '</div>';
      html += '<h3>Стих</h3><p class="pr-pasuk">' + part(i, 'pr-pasuk') + '</p>';
      html += '<h3>Мысль для субботнего стола</h3><p>' + part(i, 'pr-idea') + '</p>';
      html += '<h3>Вопрос детям</h3><p>' + part(i, 'pr-q') + '</p><details><summary>Ответ</summary><p>' + part(i, 'pr-a') + '</p></details>';
    });
    html += '<div class="pr-nav"><a class="btn btn-gold" id="pr-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(shareText(w)) + '">Отправить семье в WhatsApp</a>' +
      '<a class="btn btn-line" href="#p-' + (w.idx[0] + 1) + '">К главе в списке</a></div>';
    $('pr-now').innerHTML = html;
    w.idx.forEach(function (i) { var d = $('p-' + (i + 1)); if (d) { d.classList.add('pr-cur'); var s = d.querySelector('summary span'); if (s) s.textContent += ' · на этой неделе'; } });
    var wa = $('pr-wa'); if (wa) wa.addEventListener('click', function () { if (window.toolUsed) window.toolUsed('parasha', { how: 'share' }); });
  }

  function renderNext() {
    var ul = $('pr-next'); if (!ul) return;
    ul.innerHTML = list.slice(0, 8).map(function (w) {
      var nm = w.chag ? esc(w.name) : '<a href="#p-' + (w.idx[0] + 1) + '">' + esc(w.name) + '</a>';
      return '<li><b>' + nm + '</b><span>' + esc(hdate(w.sat)) + ' · ' + esc(gdate(w.greg)) + '</span></li>';
    }).join('');
  }

  // פתיחת הפרשה לפי העוגן בכתובת
  function openHash() {
    var m = /^#([pt])-(\d+)(-\d+)?$/.exec(location.hash); if (!m) return;
    var d = $('p-' + m[2]), t = m[1] === 't' ? $(location.hash.slice(1)) : null; if (!d) return;
    d.open = true; if (t) t.open = true;
    var el = t || d, moved = false;
    function go() { if (!moved) el.scrollIntoView({ block: 'start', behavior: 'instant' }); }
    // הדפדפן גולל לעוגן בעצמו תוך כדי שינוי גובה הדף, ולכן חוזרים ליעד אחרי הטעינה (אלא אם הקורא כבר גלל)
    ['touchstart', 'wheel', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { moved = true; }, { once: true, passive: true }); });
    function later() { setTimeout(go, 150); setTimeout(go, 900); }
    go(); if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
  }

  // תזכורת באפליקציה
  function events() {
    var out = [];
    list.forEach(function (w) {
      if (w.chag) return;
      var d = new Date(w.greg.getTime()); d.setDate(d.getDate() - (6 - st.day));
      var a = topics(w), idea = a.length ? 'Темы главы: ' + a.join(' · ') : text(w.idx[0], 'pr-idea');
      out.push({ date: iso(d), title: 'Шаббат, глава ' + w.name, text: idea.length > 110 ? idea.slice(0, 107) + '…' : idea });
    });
    return out;
  }
  function push() {
    var A = window.HakelimApp; if (!A || !A.setEvents) return;
    try { A.setEvents(JSON.stringify(st.on ? events() : [])); A.setReminder(!!st.on, st.h, st.m); } catch (e) {}
  }
  function initRem() {
    var box = $('pr-rem'), A = window.HakelimApp;
    if (!box || !A || !A.setEvents) return;
    box.hidden = false;
    var on = $('pr-rem-on'), tm = $('pr-rem-time'), dy = $('pr-rem-day');
    on.checked = !!st.on; tm.value = ('0' + st.h).slice(-2) + ':' + ('0' + st.m).slice(-2); dy.value = String(st.day);
    function ch() {
      var p = (tm.value || '18:00').split(':');
      st.on = on.checked; st.h = +p[0] || 0; st.m = +p[1] || 0; st.day = +dy.value; save(); push();
      if (window.toolUsed) window.toolUsed('parasha', { how: 'reminder' });
    }
    on.addEventListener('change', ch); tm.addEventListener('change', ch); dy.addEventListener('change', ch);
    push();
  }

  renderNow(); renderNext(); initRem(); openHash();
  window.addEventListener('hashchange', openHash);
})();
