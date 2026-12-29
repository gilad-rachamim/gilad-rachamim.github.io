// SPDX-License-Identifier: GPL-3.0-or-later
// ברכות מכל הלב (כלי קודש): ברכות מוכנות עם מילוי שם וסינון סגנון, מחולל ברכה אישית,
// ותזכורת שנתית ביומן (לועזי, עברי או שניהם) עם קישור שפותח את הברכה מוכנה. הכול בטלפון, בלי שרת.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function ev(name, p) { if (window.gtag) window.gtag('event', name, p || {}); }

  // ---------- העתקה ווטסאפ לכל ברכה ----------
  function flash(btn, msg) { var old = btn.innerHTML; btn.textContent = msg; setTimeout(function () { btn.innerHTML = old; }, 1800); }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-copy],[data-wa]');
    if (!btn) return;
    var box = btn.closest('.nusach'), pre = box && box.querySelector('pre'), t = pre ? pre.textContent.trim() : '';
    if (!t) return;
    var id = box.id || '';
    if (btn.hasAttribute('data-wa')) { ev('nusach_whatsapp', { id: id, page: location.pathname }); window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener'); return; }
    ev('nusach_copy', { id: id, page: location.pathname });
    var done = function () { flash(btn, 'Copied ✓'); };
    var fb = function () { var ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.top = '-999px'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (x) {} ta.remove(); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fb); else fb();
  });

  // ---------- ברכות מוכנות: השם נכנס לבד, וסינון לפי סגנון ----------
  var pres = [].slice.call(document.querySelectorAll('pre[data-orig]'));
  pres.forEach(function (p) { p._o = p.textContent; });
  var nameIn = $('br-name'), curSt = '';
  function fillNames() {
    var n = nameIn.value.trim();
    pres.forEach(function (p) { p.textContent = n ? p._o.replace(/\[name\]/gi, n) : p._o; });
    try { localStorage.setItem('kodesh-br-name', n); } catch (x) {}
  }
  function filter() {
    document.querySelectorAll('#ready .nusach').forEach(function (b) { b.hidden = !!curSt && b.getAttribute('data-st') !== curSt; });
    document.querySelectorAll('#ready .grp').forEach(function (g) { g.hidden = !g.querySelector('.nusach:not([hidden])'); });
  }
  if (nameIn) {
    try { nameIn.value = localStorage.getItem('kodesh-br-name') || ''; } catch (x) {}
    nameIn.addEventListener('input', fillNames); fillNames();
    document.querySelectorAll('#br-st [data-style]').forEach(function (b) {
      b.addEventListener('click', function () {
        curSt = b.getAttribute('data-style');
        document.querySelectorAll('#br-st .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        filter(); ev('brachot_style', { style: curSt || 'all' });
      });
    });
  }

  // ---------- מחולל ברכה אישית ----------
  var form = $('mk-form');
  if (!form) return;
  var F = form.elements;
  var REL = {
    ishti: { g: 'f', call: 'My beloved wife', kind: 'spouse' }, baali: { g: 'm', call: 'My beloved husband', kind: 'spouse' },
    bni: { g: 'm', call: 'My dear son', kind: 'child' }, biti: { g: 'f', call: 'My dear daughter', kind: 'child' },
    ima: { g: 'f', call: 'Dear Mom', kind: 'parent' }, aba: { g: 'm', call: 'Dear Dad', kind: 'parent' },
    savta: { g: 'f', call: 'Dear Grandma', kind: 'parent' }, saba: { g: 'm', call: 'Dear Grandpa', kind: 'parent' },
    chaver: { g: 'm', call: 'Dear friend', kind: 'friend' }, chavera: { g: 'f', call: 'Dear friend', kind: 'friend' }
  };
  var st = 'lev', variant = 0;
  function list(a) { return a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and' + a[a.length - 1]; }
  function vals(name) { return [].slice.call(form.querySelectorAll('input[name=' + name + ']:checked')).map(function (i) { return i.value; }); }
  function S() {
    var r = REL[F.rel.value] || REL.ishti;
    return { r: r, occ: F.occ.value, name: F.name.value.trim(), me: F.me.value, num: F.num.value.trim(), q: vals('q').slice(0, 3), w: vals('w'), mem: F.mem.value.trim() };
  }
  function write(s, v) {
    var G = function (m, f) { return s.r.g === 'f' ? f : m; }, W = function (m, f) { return s.me === 'f' ? f : m; };
    var k = s.r.kind, spouse = k === 'spouse', open = (s.name ? s.name + ', ' : '') + s.r.call + ',';
    var wishes = s.w.length ? list(s.w) : 'health, joy and love';
    var sign = spouse ? W('I love you, today and always ❤️', 'I love you, today and always ❤️') : k === 'child' ? 'With lots of love,' + W('Dad', 'Mom') : k === 'parent' ? 'With love,' + W('your son', 'your daughter') : 'Yours with love';
    var L = [];
    var occLine = '';
    if (s.occ === 'bday') occLine = s.num ? 'Today' + G('you are', 'you are') + s.num + ', and' + G('you', 'you') + ' just' + G('keep getting better', 'keep getting better') + '.' : 'Today is your birthday, and I want to stop for a moment and tell you how' + G('important you are', 'important you are') + ' to me.';
    else if (s.occ === 'anniv') occLine = spouse ? (s.num ? 'Today marks' + s.num + ' years since we stood together under the chuppah.' : 'Today is our wedding anniversary.') : (s.num ? 'Today marks' + s.num + ' years since your wedding.' : 'Today is your wedding anniversary.');
    else occLine = 'There is no special reason today. I just wanted you to' + G('know', 'know') + ' how' + G('loved you are', 'loved you are') + '.';
    var thanks = {
      spouse: s.occ === 'anniv' ? ['Every year with you I discover another reason to love you.', 'The home we built together is the greatest gift I ever received.'] : ['Thank you for' + G('being', 'being') + ' in my life. Every day with you is a gift.', G('You are my home', 'You are my home') + ', the safest place I have.'],
      child: ['Since the day you were born,' + G('you have filled', 'you have filled') + ' our home with light.', 'Every day I' + W('look', 'look') + ' at you' + W('and thank', 'and thank') + ' God for this gift.'],
      parent: ['Thank you for all you gave me, for every night and every hug. I am who I am thanks to you.', 'Everything good in me, I learned from you.'],
      friend: ['Thank you for' + G('always being there', 'always being there') + ', in happy times and hard ones.', 'A friend' + G('', '') + ' like you is a rare gift.']
    }[k];
    var qLine = s.q.length ? [W('I love', 'I love') + ' your' + list(s.q) + '.', 'You have' + list(s.q.map(function (x) { return x.replace(/^ה/, ''); })) + ', and it lights up everyone around you.'][v % 2] : '';
    var memLine = s.mem ? [W('I will always remember', 'I will always remember') + '' + s.mem.replace(/^את /, '') + '.', 'My heart still smiles when I' + W('remember', 'remember') + '' + s.mem.replace(/^(את |ב)/, '') + '.'][v % 2] : '';
    var wishLine = W('I wish', 'I wish') + ' you' + wishes + '.';
    if (st === 'lev') {
      L = [open, occLine, thanks[v % 2], qLine, memLine, wishLine + (s.occ === 'bday' ? ' until a hundred and twenty.' : ''), sign];
    } else if (st === 'katzar') {
      var head = s.occ === 'bday' ? 'Happy birthday' : s.occ === 'anniv' ? 'Happy anniversary' : G('you are loved', 'you are loved') + ' ❤️';
      L = [(s.name ? s.name + ', ' : '') + head + '! ' + wishLine, sign];
      if (v % 2) L = [(s.name ? s.name + ' ' : '') + '❤️ ' + head + '. ' + (s.q[0] ? 'Thank you for' + s.q[0] + '.' : '') + wishLine];
    } else if (st === 'pasuk') {
      var P = s.occ === 'anniv' ? [['Many waters cannot quench love', 'Song of Songs 8:7'], ['I remember the kindness of your youth, the love of your bridal days', 'Jeremiah 2:2']]
        : s.r.g === 'f' && spouse ? [['Many daughters have done worthily, but you surpass them all', 'Proverbs 31:29'], ['A woman of valor, who can find? Her worth is far above pearls', 'Proverbs 31:10']]
        : spouse ? [['He who finds a wife finds good', 'Proverbs 18:22'], ['Happy is the man who fears the Lord', 'Psalms 112:1']]
        : s.occ === 'bday' ? [['For by me your days shall be multiplied, and years of life added to you', 'Proverbs 9:11'], ['May the Lord bless you and keep you', 'Numbers 6:24']]
        : [['May the Lord bless you and keep you', 'Numbers 6:24'], ['The Lord will guard your going out and your coming in, now and forever', 'Psalms 121:8']];
      var p = P[v % 2];
      L = ['"' + p[0] + '" (' + p[1] + ').', open, occLine, qLine, wishLine, sign];
    } else {
      var K = s.occ === 'bday' ? [(s.name || 'Mazal tov') + '! Another year has passed, and' + G('you', 'you') + ' just' + G('keep improving', 'keep improving') + ', like good wine 🍷', 'Happy birthday' + (s.name ? ' ' + s.name : '') + '! We don\'t count years, we count smiles. And you have plenty 😄']
        : s.occ === 'anniv' ? (spouse ? ['Another year of' + G('you putting up with', 'you putting up with') + ' me 😄 and even' + G('loving it', 'loving it') + '. Thank you' + (s.name ? ' ' + s.name : '') + '!', (s.name ? s.name + ', ' : '') + (s.num ? s.num + ' years' : 'Another year') + ' and' + G('you are', 'you are') + ' still the' + G('funniest', 'funniest') + ' to me ❤️'] : ['Happy anniversary! Your secret is working, keep it up 😄', 'Another year of love. Save a little for us!'])
        : ['Just a message in the middle of the day:' + G('you are amazing', 'you are amazing') + ' ❤️', 'Daily reminder:' + G('you are my beloved', 'you are my beloved') + '. That\'s it, you can get on with your day 😄'];
      L = [K[v % 2], s.w.length ? wishLine : '', sign];
    }
    return L.filter(Boolean).join('\n');
  }
  function draw() {
    var s = S();
    $('mk-res').querySelector('pre').textContent = write(s, variant);
    $('mk-numl').textContent = s.occ === 'anniv' ? 'How many years' : 'Age';
    form.querySelector('[data-num]').hidden = s.occ === 'todah';
    $('mk-cal').hidden = s.occ === 'todah';
    $('mk-datel').textContent = s.occ === 'anniv' ? 'Wedding date' : 'Date of birth';
    // יום נישואים רק לבן או בת הזוג, או להורים ("שלכם")
    try { localStorage.setItem('kodesh-mk', JSON.stringify(state())); } catch (x) {}
    cal();
  }
  function state() { return { rel: F.rel.value, occ: F.occ.value, name: F.name.value.trim(), me: F.me.value, date: F.date.value, heb: F.heb.value, q: vals('q'), w: vals('w') }; }
  function load(o) {
    if (!o) return;
    ['rel', 'occ', 'name', 'me', 'date', 'heb'].forEach(function (k) { if (o[k] && F[k]) F[k].value = o[k]; });
    form.querySelectorAll('input[name=q],input[name=w]').forEach(function (i) { i.checked = (o[i.name] || []).indexOf(i.value) > -1; });
  }
  // עד שלוש תכונות
  form.addEventListener('change', function (e) {
    if (e.target.name === 'q' && vals('q').length > 3) e.target.checked = false;
    if (e.target.name === 'date') autoNum();
    variant = 0; draw();
  });
  form.addEventListener('input', function (e) { if (e.target.type !== 'checkbox') draw(); });
  document.querySelectorAll('#mk-st [data-mst]').forEach(function (b) {
    b.addEventListener('click', function () {
      st = b.getAttribute('data-mst'); variant = 0;
      document.querySelectorAll('#mk-st .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      draw();
    });
  });
  $('mk-more').addEventListener('click', function () {
    variant++;
    if (variant % 2 === 0) { var order = ['lev', 'katzar', 'pasuk', 'kalil']; st = order[(order.indexOf(st) + 1) % 4]; document.querySelectorAll('#mk-st .chip').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-mst') === st); }); }
    draw(); ev('bracha_more', { style: st });
  });

  // ---------- יומן: תזכורת כל שנה ----------
  function pad(n) { return ('0' + n).slice(-2); }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function parseD(v) { var p = (v || '').split('-').map(Number); return p.length === 3 && p[0] ? new Date(p[0], p[1] - 1, p[2]) : null; }
  function today() { var t = new Date(); t.setHours(0, 0, 0, 0); return t; }
  function nextG(d) { var t = today(), n = new Date(t.getFullYear(), d.getMonth(), d.getDate()); if (n < t) n.setFullYear(n.getFullYear() + 1); return n; }
  function hebOn(d, hy) { var H = window.hebcal; if (!H) return null; var x = H.HebrewCalendar.getBirthdayOrAnniversary(hy, d); return x ? x.greg() : null; }
  function nextH(d) {
    var H = window.hebcal; if (!H) return null;
    var hy = new H.HDate(today()).getFullYear();
    for (var i = 0; i < 3; i++) { var g = hebOn(d, hy + i); if (g && g >= today()) return g; }
    return null;
  }
  function autoNum() {
    var d = parseD(F.date.value); if (!d) return;
    var n = nextG(d).getFullYear() - d.getFullYear();
    if (n > 0 && n < 121) F.num.value = n;
  }
  function days(d) { return Math.round((d - today()) / 864e5); }
  function heRender(d) { var H = window.hebcal; return H ? new H.HDate(d).renderGematriya(true) : ''; }
  function enc(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  // הקישור ביומן כולל את התאריך, כדי שהגיל ומספר השנים יתעדכנו לבד בכל שנה (אחרי #, לא נשלח לשום שרת)
  function backLink() { var o = state(); return location.origin + '/kodesh/brachot/#mk=' + enc(o); }
  function title(h) {
    var s = S(), who = s.name || (s.r.call.split(' ')[0]);
    return (s.occ === 'anniv' ? '💍 Anniversary' + (s.r.kind === 'spouse' ? '' : ' for' + who) : '🎂 Birthday of' + who) + (h ? ' (Hebrew date)' : '');
  }
  function cal() {
    var d = parseD(F.date.value), box = $('mk-next'), H = window.hebcal, heb = F.heb.value;
    if (!d) { box.innerHTML = ''; $('mk-gcal').removeAttribute('href'); return; }
    var g = nextG(d), h = nextH(d), parts = [];
    if (heb !== 'h') parts.push('<p>Next civil date: <b>' + g.getDate() + '.' + (g.getMonth() + 1) + '.' + g.getFullYear() + '</b> (' + (days(g) === 0 ? 'today! 🎉' : 'in' + days(g) + ' days') + ')</p>');
    if (heb !== 'g' && H) parts.push('<p>Hebrew date: <b>' + heRender(d).replace(/ [^ ]+$/, '') + '</b>' + (h ? ' · This year it falls on <b>' + h.getDate() + '.' + (h.getMonth() + 1) + '.' + h.getFullYear() + '</b> (' + (days(h) === 0 ? 'today! 🎉' : 'in' + days(h) + ' days') + ')' : '') + '</p>');
    box.innerHTML = parts.join('');
    // יומן גוגל: לועזי = אירוע חוזר כל שנה. עברי = האירוע הקרוב (לעשר שנים קדימה: הכפתור השני)
    var useH = heb === 'h', when = useH ? h : g;
    if (!when) { $('mk-gcal').removeAttribute('href'); return; }
    var end = new Date(when); end.setDate(end.getDate() + 1);
    $('mk-gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title(useH)) +
      '&dates=' + ymd(when) + '/' + ymd(end) + (useH ? '' : '&recur=' + encodeURIComponent('RRULE:FREQ=YEARLY')) +
      '&details=' + encodeURIComponent('A ready wish, in one tap:\n' + backLink());
  }
  function ics() {
    var d = parseD(F.date.value); if (!d) { F.date.focus(); return; }
    var heb = F.heb.value, link = backLink(), stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//kelim//brachot//HE', 'CALSCALE:GREGORIAN'];
    function vev(start, rrule, h, i) {
      var end = new Date(start); end.setDate(end.getDate() + 1);
      L.push('BEGIN:VEVENT', 'UID:' + ymd(start) + '-' + (h ? 'h' : 'g') + i + '-' + Math.random().toString(36).slice(2) + '@hakelim.com', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + ymd(start), 'DTEND;VALUE=DATE:' + ymd(end));
      if (rrule) L.push('RRULE:FREQ=YEARLY');
      L.push('SUMMARY:' + title(h), 'DESCRIPTION:A ready wish\\, in one tap:' + link, 'URL:' + link,
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title(h), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
    }
    if (heb !== 'h') vev(nextG(d), true, false, 0);
    if (heb !== 'g' && window.hebcal) {
      var hy = new window.hebcal.HDate(today()).getFullYear();
      for (var i = 0; i < 10; i++) { var g = hebOn(d, hy + i); if (g && g >= today()) vev(g, false, true, i); }
    }
    L.push('END:VCALENDAR');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
    a.download = (F.name.value.trim() || 'tizkoret') + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    ev('bracha_calendar', { kind: 'ics', heb: heb });
  }
  $('mk-ics').addEventListener('click', ics);
  $('mk-gcal').addEventListener('click', function () { ev('bracha_calendar', { kind: 'google', heb: F.heb.value }); });

  // הגיעו מתזכורת ביומן (#mk=...) או חוזרים לדף: ממלאים הכול
  var m = location.hash.match(/#mk=([\w-]+)/), saved = null;
  try { saved = JSON.parse(localStorage.getItem('kodesh-mk') || 'null'); } catch (x) {}
  if (m) { try { var o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))))); if (saved && saved.date && saved.name === o.name) o.date = saved.date; load(o); setTimeout(function () { $('mk').scrollIntoView(); }, 50); ev('bracha_from_calendar', {}); } catch (x) { load(saved); } }
  else load(saved);
  autoNum();
  draw();
  var sc = document.querySelector('script[data-hebcal]');
  if (!window.hebcal && sc) sc.addEventListener('load', cal);
})();
