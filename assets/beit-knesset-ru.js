// SPDX-License-Identifier: GPL-3.0-or-later
// R9 – דף לבית הכנסת (כלי קודש). כמו כרטיס הביקור: הפרטים יושבים בקישור (אחרי #), לא בשרת.
// בנוסף: QR לקישור, ושלט A4 להדפסה לכניסה לבית הכנסת.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('bk-form'), view = $('bk-card'), builder = $('bk-build');
  if (!form) return;
  var F = ['name', 'nusach', 'addr', 'place', 'pname', 'times', 'shiur', 'gname', 'gphone', 'rav', 'note'];

  // ---------- זמני היום (נחשבים בטלפון של מי שפותח, לפי היום שבו פותחים) ----------
  // [קואורדינטות, שם, דקות הדלקת נרות לפני השקיעה] – כמו בלוח השבועי
  var CITIES = [['31.778,35.235', 'Иерусалим', 40], ['32.08,34.78', 'Тель-Авив', 20], ['32.79,34.99', 'Хайфа', 30], ['31.25,34.79', 'Беэр-Шева', 20], ['32.965,35.496', 'Цфат', 20], ['32.79,35.53', 'Тверия', 20], ['29.557,34.952', 'Эйлат', 20], ['31.89,34.81', 'Реховот', 20], ['32.17,34.84', 'Герцлия', 20], ['32.32,34.85', 'Нетания', 20], ['31.8,34.65', 'Ашдод', 20], ['31.67,34.57', 'Ашкелон', 20], ['32.09,34.88', 'Петах-Тиква', 20], ['32.08,34.83', 'Бней-Брак', 20], ['31.9,35.0', 'Модиин', 20], ['31.71,35.0', 'Бейт-Шемеш', 30], ['31.53,35.1', 'Хеврон и Кирьят-Арба', 20], ['32.3,35.2', 'Самария', 20], ['31.35,34.3', 'Окрестности Газы', 20], ['33.2,35.57', 'Кирьят-Шмона', 20], ['32.7,35.3', 'Нацрат-Илит и Афула', 20]];
  var H = null;
  function hm(d) { return d && !isNaN(d) ? ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) : ''; }
  function geo(o) {
    if (!H || !o.place) return null;
    var ll = String(o.place).split(',').map(Number);
    if (ll.length !== 2 || isNaN(ll[0]) || isNaN(ll[1])) return null;
    return { ll: ll, gl: new H.GeoLocation(o.pname || '', ll[0], ll[1], 0, 'Asia/Jerusalem') };
  }
  // "15 דקות לפני השקיעה" → (היום 16:27). לפני = מעגלים כלפי מטה, אחרי = כלפי מעלה, כדי לא לאחר.
  var REL = /(?:(\d{1,3})\s*(?:דקות|דק'|דק׳|דק)\s*(לפני|אחרי)\s*|(?:ב|עם\s*)?)(ה?שקיעה|צאת\s*הכוכבים|צה"כ|צה״כ)/;
  function relTime(line, z) {
    var m = line.match(REL);
    if (!m) { var r = line.toLowerCase().match(/(?:(?:за|через)?\s*(\d{1,3})\s*мин\S*\s*(до|после)\s*|(?:на|во?|с)\s+)(заход\S*|закат\S*|выход\S*\s+зв[её]зд)/); if (r) m = [r[0], r[1], r[2] === 'до' ? 'לפני' : 'אחרי', /заход|закат/.test(r[3]) ? 'שקיעה' : 'צאת הכוכבים']; }
    if (!m || !z) return '';
    var base = /שקיעה/.test(m[3]) ? z.sunset() : z.tzeit(8.5);
    if (!base || isNaN(base)) return '';
    var n = m[1] ? +m[1] * (m[2] === 'לפני' ? -1 : 1) : 0;
    var d = new Date(base.getTime() + n * 60000);
    if (n < 0 || (!m[1] && /שקיעה/.test(m[3]))) d.setSeconds(0, 0); else if (d.getSeconds()) d = new Date(Math.ceil(d.getTime() / 60000) * 60000);
    return hm(d);
  }
  function todayBox(o, g) {
    var now = new Date(), z = new H.Zmanim(g.gl, now, false), hd = new H.HDate(now);
    var fri = new Date(now); fri.setDate(now.getDate() + ((5 - now.getDay() + 7) % 7)); fri.setHours(12, 0, 0, 0);
    var sat = new Date(fri); sat.setDate(fri.getDate() + 1);
    var city = CITIES.filter(function (c) { return c[0] === o.place; })[0], mins = city ? city[2] : 20;
    var loc = new H.Location(g.ll[0], g.ll[1], true, 'Asia/Jerusalem', o.pname || '', 'IL', undefined, 0);
    var candle = '', havdala = '', parsha = '';
    try {
      H.HebrewCalendar.calendar({ start: fri, end: sat, il: true, location: loc, candlelighting: true, candleLightingMins: mins, havdalahDeg: 8.5 }).forEach(function (e) {
        var desc = e.getDesc();
        if (desc === 'Candle lighting' && !candle) candle = hm(e.eventTime);
        else if (desc === 'Havdalah') havdala = hm(e.eventTime);
      });
      var sd = H.getSedra(new H.HDate(sat).getFullYear(), true).lookup(new H.HDate(sat));
      if (!sd.chag) parsha = 'Глава ' + sd.parsha.map(function (p) { return H.Locale.gettext(p, 'he-x-NoNikud'); }).join('-');
    } catch (e) {}
    return '<div class="bk-today"><h3>Времена дня</h3><p class="d">' + esc(hd.renderGematriya(true)) + ' · ' + now.getDate() + '.' + (now.getMonth() + 1) + '.' + now.getFullYear() + '</p><dl>' +
      '<dt>Восход (нец)</dt><dd>' + hm(z.sunrise()) + '</dd><dt>Конец времени Шма (ГРА)</dt><dd>' + hm(z.sofZmanShma()) + '</dd><dt>Заход солнца</dt><dd>' + hm(z.sunset()) + '</dd><dt>Выход звёзд</dt><dd>' + relTime('при выходе звёзд', z) + '</dd></dl>' +
      (candle ? '<p class="sh">Шаббат' + (parsha ? ' ' + parsha : '') + ': зажигание свечей <b>' + candle + '</b>' + (havdala ? ' · исход шаббата <b>' + havdala + '</b>' : '') + '</p>' : '') +
      '<small>По данным: ' + esc(o.pname || 'местоположение') + ' · обновляется само каждый день · зажигание свечей за ' + mins + ' минут до захода солнца · выход звёзд 8,5°</small></div>';
  }

  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function dec(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(s)))); }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function intl(p) { p = String(p || '').replace(/[^\d+]/g, ''); if (p.indexOf('+') === 0) return p.slice(1); if (p.indexOf('0') === 0) return '972' + p.slice(1); return p; }
  function read() {
    var o = {}; F.forEach(function (k) { var el = form.querySelector('[name=' + k + ']'); if (el && el.value.trim()) o[k] = el.value.trim(); });
    var ps = $('bk-place'), opt = ps.options[ps.selectedIndex];
    if (o.place && opt) o.pname = opt.getAttribute('data-n') || opt.textContent;
    return o;
  }
  function link(o) { return location.origin + location.pathname + '#d=' + enc(o); }
  function list(t) { return '<ul>' + t.split('\n').filter(function (l) { return l.trim(); }).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>'; }

  function qr(el, url, size) {
    el.innerHTML = '';
    if (!window.QRCode) { el.textContent = ''; return false; }
    new window.QRCode(el, { text: url, width: size, height: size, correctLevel: window.QRCode.CorrectLevel.L });
    return true;
  }

  function render(o) {
    var h = '<div class="bk"><span class="bsd">בס"ד</span><h2>' + esc(o.name) + '</h2>' +
      (o.nusach ? '<p class="bk-sub">' + esc(o.nusach) + '</p>' : '') +
      (o.rav ? '<p class="bk-addr">Раввин синагоги: ' + esc(o.rav) + '</p>' : '') + '<div class="bk-btns">';
    if (o.addr) h += '<a class="btn btn-gold" href="https://waze.com/ul?q=' + encodeURIComponent(o.addr) + '&navigate=yes">🧭 Маршрут в Waze</a><a class="btn btn-line" href="https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(o.addr) + '">🗺️ Google Карты</a>';
    if (o.gphone) h += '<a class="btn btn-gold" href="https://wa.me/' + intl(o.gphone) + '">💬 WhatsApp габаю</a><a class="btn btn-line" href="tel:+' + intl(o.gphone) + '">📞 Позвонить габаю</a>';
    h += '<button class="btn btn-line" type="button" data-bk="share">↗️ Поделиться страницей</button><button class="btn btn-line" type="button" data-bk="print">🖨️ Табличка с QR</button></div>';
    if (o.addr) h += '<p class="bk-addr">📍 ' + esc(o.addr) + '</p>';
    var g = geo(o), z = g ? new H.Zmanim(g.gl, new Date(), false) : null;
    if (o.times) h += '<div class="bk-box"><h3>Расписание молитв' + (z ? ' на сегодня' : '') + '</h3><ul>' + o.times.split('\n').filter(function (l) { return l.trim(); }).map(function (l) {
      var r = relTime(l, z);
      return '<li>' + esc(l) + (r ? ' <span class="bk-calc">(сегодня ' + r + ')</span>' : '') + '</li>';
    }).join('') + '</ul></div>';
    if (g) { try { h += todayBox(o, g); } catch (e) {} }
    if (o.shiur) h += '<div class="bk-box"><h3>Уроки</h3>' + list(o.shiur) + '</div>';
    if (o.gname || o.gphone) h += '<p class="bk-note">Габай: ' + esc(o.gname || '') + (o.gphone ? ' · <span dir="ltr">' + esc(o.gphone) + '</span>' : '') + '</p>';
    if (o.note) h += '<p class="bk-note">' + esc(o.note) + '</p>';
    h += '<p class="bk-credit">Бесплатная страница от <a href="/kodesh/beit-knesset/">Кли кодеш</a> · Хотите такую для своей синагоги? Делается за две минуты</p></div>';
    view.innerHTML = h;
    view.hidden = false;
    view._o = o;
  }

  function sign(o) {
    var s = $('bk-sign'), url = link(o);
    s.innerHTML = '<p class="small">בס"ד</p><h2>' + esc(o.name) + '</h2>' + (o.nusach ? '<p>' + esc(o.nusach) + '</p>' : '') +
      '<p>Расписание молитв, уроки и связь с габаем</p><div class="qrbig" id="bk-qr-big"></div><p><b>Наведите камеру телефона</b></p>' +
      (o.gphone ? '<p>Габай' + (o.gname ? ': ' + esc(o.gname) : '') + ' · <span dir="ltr">' + esc(o.gphone) + '</span></p>' : '') +
      '<p class="small">Сделано бесплатно в «Кли кодеш» · hakelim.com/kodesh</p>';
    qr($('bk-qr-big'), url, 300);
  }
  function printSign(o) {
    sign(o);
    if (window.toolUsed) window.toolUsed('beit_knesset', { action: 'print_sign' });
    setTimeout(function () { window.print(); }, 300);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-bk]');
    if (!b) return;
    var o = view._o || read(), k = b.getAttribute('data-bk');
    if (!o.name) return;
    if (k === 'print') printSign(o);
    else if (k === 'share') {
      var url = link(o);
      if (navigator.share) navigator.share({ title: o.name, text: o.name, url: url }).catch(function () {});
      else (window.kelimShort ? window.kelimShort.go('https://api.whatsapp.com/send?text=' + encodeURIComponent(o.name + ' – расписание молитв и уроков\n' + url)) : (location.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(o.name + ' – расписание молитв и уроков\n' + url)));
    }
  });

  // ספריית הלוח העברי נטענת אחרי הדף: כשהיא מוכנה מציירים שוב, עם הזמנים
  function whenHebcal(cb) {
    if (window.hebcal) { H = window.hebcal; cb(); return; }
    var sc = document.querySelector('script[data-hebcal]');
    if (sc) sc.addEventListener('load', function () { H = window.hebcal; cb(); });
  }

  // מצב דף: הגיעו מקישור
  var m = location.hash.match(/#d=([\w-]+)/);
  if (m) {
    try {
      var o = dec(m[1]);
      render(o);
      builder.hidden = true;
      document.title = o.name + ' – расписание молитв и уроков';
      $('bk-mine').hidden = false;
      if (o.place) whenHebcal(function () { render(o); });
      return;
    } catch (e) { /* קישור פגום – ממשיכים לבנייה */ }
  }

  // רשימת הערים + "המיקום שלי" (קואורדינטות מהטלפון של הגבאי, כשהוא בבית הכנסת)
  var ps = $('bk-place');
  ps.innerHTML += CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + '</option>'; }).join('') + '<option value="gps">Моё местоположение сейчас (из телефона)</option>';
  function addCustom(v, n) {
    if (!v || [].some.call(ps.options, function (op) { return op.value === v; })) return;
    var op = document.createElement('option'); op.value = v; op.textContent = n || 'Местоположение синагоги'; op.setAttribute('data-n', n || 'Местоположение синагоги');
    ps.insertBefore(op, ps.lastChild);
  }
  ps.addEventListener('change', function () {
    if (ps.value !== 'gps') return;
    if (!navigator.geolocation) { ps.value = ''; return; }
    navigator.geolocation.getCurrentPosition(function (p) {
      var v = p.coords.latitude.toFixed(3) + ',' + p.coords.longitude.toFixed(3);
      addCustom(v, 'Местоположение синагоги'); ps.value = v; upd();
    }, function () { ps.value = ''; upd(); }, { timeout: 15000 });
  });

  try { var saved = JSON.parse(localStorage.getItem('kodesh-bk') || '{}'); if (saved.place) addCustom(saved.place, saved.pname); F.forEach(function (k) { var el = form.querySelector('[name=' + k + ']'); if (el && saved[k]) el.value = saved[k]; }); } catch (e) {}
  whenHebcal(function () { upd(); });
  function upd() {
    var o = read();
    try { localStorage.setItem('kodesh-bk', JSON.stringify(o)); } catch (e) {}
    if (o.name) render(o); else view.hidden = true;
  }
  form.addEventListener('input', upd);
  upd();
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var o = read(), url = link(o);
    $('bk-link').value = url;
    $('bk-ready').hidden = false;
    $('bk-open').href = url;
    $('bk-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(o.name + ' – расписание молитв и уроков\n' + url);
    qr($('bk-qr-small'), url, 160);
    $('bk-ready').scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (window.toolUsed) window.toolUsed('beit_knesset', { has_times: !!o.times, has_shiur: !!o.shiur, has_gabai: !!o.gphone });
  });
  $('bk-copy').addEventListener('click', function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText($('bk-link').value) : Promise.reject()).then(function () { b.textContent = 'Скопировано ✓'; }).catch(function () { $('bk-link').select(); });
  });
})();
