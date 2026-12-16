// שעון עולמי (/limudim/shaon-olami/) – השעה עכשיו בערים בעולם, הפרש מישראל, שעון קיץ, וממיר שעות ("כשאצלנו 20:00, מה השעה בניו יורק?").
// הכול עם Intl של הדפדפן (מסד אזורי הזמן של המכשיר), בלי ספרייה ובלי שרת. רשימת הערים נשמרת ב-localStorage.
// השורות של רשימת ברירת המחדל כבר בתוך ה-HTML (גובה קבוע, בלי קפיצה); הסקריפט רק ממלא את השעות.
// מדידה: window.toolUsed – add / remove / convert / now / share, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('so-list')) return;
  var KEY = 'kelim-limudim-shaon-olami';
  var C = window.SO_CITIES || [];
  var BY = {}; C.forEach(function (c) { BY[c[0]] = c; });
  var DEF = (window.SO_DEFAULT || []).slice();
  var ids = load(), done = {}, fixed = null, base = 'jerusalem', timer = 0, fmts = {};
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'shaon_olami', { action: x }); }
  function load() {
    try { var a = JSON.parse(localStorage.getItem(KEY) || 'null'); if (a && a.length) return a.filter(function (i) { return BY[i]; }); } catch (e) {}
    return DEF.slice();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch (e) {} }
  function tzOf(id) { return BY[id][2]; }
  function fmt(tz) {
    if (!fmts[tz]) {
      try { fmts[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', weekday: 'short' }); }
      catch (e) { fmts[tz] = tz === 'Europe/Kyiv' ? fmt('Europe/Kiev') : fmt('UTC'); }
    }
    return fmts[tz];
  }
  // השעה המקומית באזור tz ברגע ms: {y,mo,d,h,mi,s,wd}
  function parts(ms, tz) {
    var o = {}; fmt(tz).formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, wd: o.weekday };
  }
  // ההפרש מ-UTC בדקות ברגע ms
  function off(ms, tz) { var p = parts(ms, tz); return Math.round((Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000) / 60000); }
  // שעון קיר (y,mo,d,h,mi) באזור tz → רגע UTC
  function wall(y, mo, d, h, mi, tz) {
    var g = Date.UTC(y, mo - 1, d, h, mi);
    var t = g - off(g, tz) * 60000; t = g - off(t, tz) * 60000; return t;
  }
  function dst(ms, tz) {
    var y = parts(ms, tz).y, a = off(Date.UTC(y, 0, 15), tz), b = off(Date.UTC(y, 6, 15), tz);
    if (a === b) return false; return off(ms, tz) === Math.max(a, b);
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function diffTxt(m) {
    if (!m) return 'Même heure qu’en Israël';
    var a = Math.abs(m), h = Math.floor(a / 60), r = a % 60;
    var t = (h ? (h === 1 ? '1 heure' : h === 2 ? '2 heures' : h + ' heures') : '') + (r ? (h ? ' et ' : '') + r + ' min' : '');
    return m > 0 ? t + ' de plus qu’en Israël' : t + ' de moins qu’en Israël';
  }
  var DAYN = { Sun: 'dimanche', Mon: 'lundi', Tue: 'mardi', Wed: 'mercredi', Thu: 'jeudi', Fri: 'vendredi', Sat: 'samedi' };
  function dayTxt(p, il) {
    var a = Date.UTC(p.y, p.mo - 1, p.d), b = Date.UTC(il.y, il.mo - 1, il.d), k = Math.round((a - b) / 864e5);
    return (k === 1 ? 'demain, ' : k === -1 ? 'hier, ' : '') + '' + DAYN[p.wd] + ' ' + p.d + '.' + p.mo;
  }
  function mood(p) {
    var work = p.h >= 9 && p.h < 18 && p.wd !== 'Sat' && p.wd !== 'Sun';
    if (p.h >= 23 || p.h < 6) return ['🌙', 'Nuit : n’appelez pas', 'night'];
    if (work) return ['💼', 'Heures de bureau', 'work'];
    if (p.h >= 6 && p.h < 18) return ['☀️', 'Journée', 'day'];
    return ['🌆', 'Soirée', 'eve'];
  }
  function row(id) {
    var li = document.createElement('li'); li.className = 'so-row'; li.setAttribute('data-id', id);
    li.innerHTML = '<span class="so-city"><span class="so-flag"></span><b class="so-name"></b><span class="so-day"></span></span>' +
      '<span class="so-time" dir="ltr">--:--</span><span class="so-meta"><span class="so-diff"></span><span class="so-mood"></span></span>' +
      '<button type="button" class="so-x" aria-label="Retirer">✕</button>';
    return li;
  }
  function build() {
    var ul = $('so-list'), have = [].map.call(ul.children, function (li) { return li.getAttribute('data-id'); });
    if (have.join() !== ids.join()) { ul.textContent = ''; ids.forEach(function (id) { ul.appendChild(row(id)); }); }
    [].forEach.call(ul.children, function (li) {
      var c = BY[li.getAttribute('data-id')];
      li.querySelector('.so-flag').textContent = c[3]; li.querySelector('.so-name').textContent = c[1];
      li.querySelector('.so-x').setAttribute('aria-label', 'Retirer ' + c[1]);
    });
    fillAdd(); tick();
  }
  function tick() {
    var ms = fixed != null ? fixed : Date.now(), il = parts(ms, 'Asia/Jerusalem'), ilo = off(ms, 'Asia/Jerusalem');
    [].forEach.call($('so-list').children, function (li) {
      var id = li.getAttribute('data-id'), tz = tzOf(id), p = parts(ms, tz), m = mood(p), d = off(ms, tz) - ilo;
      li.querySelector('.so-time').textContent = two(p.h) + ':' + two(p.mi) + (fixed == null ? ':' + two(p.s) : '');
      li.querySelector('.so-day').textContent = dayTxt(p, il) + (dst(ms, tz) ? ' · heure d’été' : '');
      li.querySelector('.so-diff').textContent = id === 'jerusalem' ? 'Israël' : diffTxt(d);
      li.querySelector('.so-mood').textContent = m[0] + ' ' + m[1];
      li.className = 'so-row ' + m[2] + (id === base && fixed != null ? ' base' : '');
    });
    $('so-head').textContent = fixed == null ? 'L’heure actuelle dans le monde' : '' + BY[base][1] + ' : quand il est ' + (function (p) { return two(p.h) + ':' + two(p.mi) + ', ' + DAYN[p.wd] + ' ' + p.d + '.' + p.mo; })(parts(fixed, tzOf(base)));
    if (fixed == null) { clearTimeout(timer); timer = setTimeout(tick, 1000 - Date.now() % 1000 + 5); }
  }
  function fillAdd() {
    var s = $('so-add'), cur = s.value; s.textContent = '';
    var o = document.createElement('option'); o.value = ''; o.textContent = '➕ Ajouter une ville...'; s.appendChild(o);
    C.slice().sort(function (a, b) { return a[1].localeCompare(b[1], 'fr'); }).forEach(function (c) {
      if (ids.indexOf(c[0]) >= 0) return;
      var o2 = document.createElement('option'); o2.value = c[0]; o2.textContent = c[3] + ' ' + c[1]; s.appendChild(o2);
    });
    s.value = cur && ids.indexOf(cur) < 0 ? cur : '';
    var b = $('so-base'), bv = b.value || base; b.textContent = '';
    ids.forEach(function (id) { var o3 = document.createElement('option'); o3.value = id; o3.textContent = BY[id][1]; b.appendChild(o3); });
    b.value = ids.indexOf(bv) >= 0 ? bv : ids[0];
  }
  function convert() {
    var t = $('so-time').value, dv = $('so-date').value;
    if (!/^\d{1,2}:\d{2}$/.test(t)) return;
    base = $('so-base').value || ids[0];
    var tz = tzOf(base), now = parts(Date.now(), tz), y = now.y, mo = now.mo, d = now.d;
    if (/^\d{4}-\d{2}-\d{2}$/.test(dv)) { y = +dv.slice(0, 4); mo = +dv.slice(5, 7); d = +dv.slice(8, 10); }
    fixed = wall(y, mo, d, +t.split(':')[0], +t.split(':')[1], tz);
    clearTimeout(timer); used('convert'); $('so-now').hidden = false; tick();
  }
  function setNow(silent) {
    fixed = null; $('so-now').hidden = true; if (!silent) used('now');
    var p = parts(Date.now(), tzOf($('so-base').value || 'jerusalem'));
    $('so-time').value = two(p.h) + ':' + two(p.mi); $('so-date').value = p.y + '-' + two(p.mo) + '-' + two(p.d); tick();
  }
  $('so-list').addEventListener('click', function (e) {
    var x = e.target.closest('.so-x'); if (!x) return;
    var id = x.parentNode.getAttribute('data-id'); if (ids.length <= 1) return;
    ids = ids.filter(function (i) { return i !== id; }); save(); used('remove'); build();
  });
  $('so-add').addEventListener('change', function () { var v = this.value; if (!v || !BY[v]) return; ids.push(v); save(); used('add'); this.value = ''; build(); });
  $('so-reset').addEventListener('click', function () { ids = DEF.slice(); save(); build(); });
  ['so-time', 'so-date', 'so-base'].forEach(function (id) { $(id).addEventListener('change', convert); });
  $('so-time').addEventListener('input', convert);
  $('so-now').addEventListener('click', function () { setNow(); });
  $('so-share').addEventListener('click', function () {
    used('share');
    var ms = fixed != null ? fixed : Date.now(), lines = ids.map(function (id) { var p = parts(ms, tzOf(id)); return BY[id][3] + ' ' + BY[id][1] + ': ' + two(p.h) + ':' + two(p.mi); });
    var t = (fixed != null ? $('so-head').textContent + ':\n' : 'L’heure actuelle dans le monde :\n') + lines.join('\n') + '\nHorloge mondiale gratuite : https://hakelim.com/limudim/shaon-olami/fr/';
    if (navigator.share) navigator.share({ text: t }).catch(function () {}); else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  window.SO_API = { parts: parts, off: off, wall: wall, dst: dst };
  build(); setNow(true);
})();
