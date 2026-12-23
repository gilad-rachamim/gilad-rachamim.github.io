// כלים ללימודים – סיום מסכת: לוח מעקב משותף לחברותא (/limudim/siyum-masechet/).
// בלי שרת ובלי הרשמה: כל הלוח יושב בתוך הקישור (אחרי #), ומתמזג עם הקישור של החברותא. הסימונים נשמרים גם בטלפון.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var B = window.LIMUD_BOOKS, EN = window.LIMUD_EN;
  if (!B || !EN || !$('sm-form')) return;
  // [שם, הדף האחרון, דף ראשון, שם בספריא]  (תמיד מ-2; תמיד מדף 26 במסכת תמיד)
  var G = [['Berachot', 64, 2, 'Berakhot'], ['Shabbat', 157, 2, 'Shabbat'], ['Eruvin', 105, 2, 'Eruvin'], ['Pesachim', 121, 2, 'Pesachim'], ['Yoma', 88, 2, 'Yoma'], ['Sukkah', 56, 2, 'Sukkah'], ['Beitzah', 40, 2, 'Beitzah'], ['Rosh Hashanah', 35, 2, 'Rosh_Hashanah'], ['Taanit', 31, 2, 'Taanit'], ['Megillah', 32, 2, 'Megillah'], ['Moed Katan', 29, 2, 'Moed_Katan'], ['Chagigah', 27, 2, 'Chagigah'], ['Yevamot', 122, 2, 'Yevamot'], ['Ketubot', 112, 2, 'Ketubot'], ['Nedarim', 91, 2, 'Nedarim'], ['Nazir', 66, 2, 'Nazir'], ['Sotah', 49, 2, 'Sotah'], ['Gittin', 90, 2, 'Gittin'], ['Kiddushin', 82, 2, 'Kiddushin'], ['Bava Kamma', 119, 2, 'Bava_Kamma'], ['Bava Metzia', 119, 2, 'Bava_Metzia'], ['Bava Batra', 176, 2, 'Bava_Batra'], ['Sanhedrin', 113, 2, 'Sanhedrin'], ['Makkot', 24, 2, 'Makkot'], ['Shevuot', 49, 2, 'Shevuot'], ['Avodah Zarah', 76, 2, 'Avodah_Zarah'], ['Horayot', 14, 2, 'Horayot'], ['Zevachim', 120, 2, 'Zevachim'], ['Menachot', 110, 2, 'Menachot'], ['Chullin', 142, 2, 'Chullin'], ['Bechorot', 61, 2, 'Bekhorot'], ['Arachin', 34, 2, 'Arakhin'], ['Temurah', 34, 2, 'Temurah'], ['Keritot', 28, 2, 'Keritot'], ['Meilah', 22, 2, 'Meilah'], ['Tamid', 33, 26, 'Tamid'], ['Niddah', 73, 2, 'Niddah']];
  var TYPES = { g: 'Gemara (Bavli)', m: 'Mishnah', t: 'Tanakh', o: 'Another book' };
  var KEY = 'limudim-siyum';
  function load(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function used(x) { if (window.toolUsed) window.toolUsed('limudim_siyum', x); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parse(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 864e5); }
  function heb(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function gem(n) {
    var ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'], hund = ['', 'ק', 'ר', 'ש', 'ת'], s = '';
    while (n >= 400) { s += 'ת'; n -= 400; }
    if (n >= 100) { s += hund[Math.floor(n / 100)]; n %= 100; }
    if (n === 15) return s + 'טו'; if (n === 16) return s + 'טז';
    return s + tens[Math.floor(n / 10)] + ones[n % 10];
  }
  function enc(o) {
    var bytes = new TextEncoder().encode(JSON.stringify(o)), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function dec(s) {
    try {
      var bin = atob(s.replace(/-/g, '+').replace(/_/g, '/')), bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch (e) { return null; }
  }
  // סימונים כמחרוזת ביטים דחוסה (6 ביטים לתו)
  var AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function pack(a) { var s = ''; for (var i = 0; i < a.length; i += 6) { var v = 0; for (var j = 0; j < 6; j++) v = v * 2 + (a[i + j] ? 1 : 0); s += AL[v]; } return s; }
  function unpack(s, n) { var a = []; for (var i = 0; i < s.length; i++) { var v = AL.indexOf(s[i]); if (v < 0) v = 0; for (var j = 5; j >= 0; j--) a.push((v >> j) & 1); } a.length = n; for (var k = 0; k < n; k++) a[k] = a[k] ? 1 : 0; return a; }

  // ---------- המבנה של הלוח ----------
  // b = { id, ty, bk (אינדקס), nm (שם לספר אחר), n (כמה יחידות), s (מספר ראשון), un (שם היחידה), names[], d{ index: {p: packed, ts} }, goal, st (תאריך התחלה), ti (שם), u (זמן עדכון) }
  function rid() { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function book(b) {
    if (b.ty === 'g') { var g = G[b.bk]; return { name: g[0], n: g[1] - g[2] + 1, s: g[2], unit: 'daf', units: 'dapim', label: function (i) { return 'Daf ' + gem(g[2] + i); }, link: function (i) { return 'https://www.sefaria.org/' + g[3] + '.' + (g[2] + i) + 'a'; } }; }
    if (b.ty === 'm') { var m = B.mishnah[b.bk]; return { name: 'Mishnah ' + m[0], n: m[1], s: 1, unit: 'chapter', units: 'chapters', label: function (i) { return 'Chapter ' + gem(i + 1); }, link: function (i) { return 'https://www.sefaria.org/' + EN.mishnah[b.bk].replace(/ /g, '_') + '.' + (i + 1); } }; }
    if (b.ty === 't') { var t = B.tanakh[b.bk]; return { name: t[0], n: t[1], s: 1, unit: 'chapter', units: 'chapters', label: function (i) { return 'Chapter ' + gem(i + 1); }, link: function (i) { return 'https://www.sefaria.org/' + EN.tanakh[b.bk].replace(/ /g, '_') + '.' + (i + 1); } }; }
    return { name: b.nm || 'the book', n: b.n, s: 1, unit: b.un || 'part', units: b.un || 'parts', label: function (i) { return (b.un || 'Part') + ' ' + (i + 1); }, link: null };
  }
  function bits(b, p) { var e = b.d[p]; return unpack(e ? e.p : '', book(b).n); }
  function done(b, p) { var a = bits(b, p), c = 0; for (var i = 0; i < a.length; i++) c += a[i]; return c; }
  function together(b) { var n = book(b).n, A = b.names.map(function (_, p) { return bits(b, p); }), c = 0; for (var i = 0; i < n; i++) { var ok = true; for (var p = 0; p < A.length; p++) if (!A[p][i]) { ok = false; break; } if (ok) c++; } return c; }

  var cur = null, me = 0;
  function persist() { cur.u = Date.now(); save(KEY + '-' + cur.id, cur); save(KEY + '-last', cur.id); try { history.replaceState(null, '', location.pathname + '#p=' + enc(cur)); } catch (e) {} }
  function merge(a, b) { // a = מקומי, b = נכנס
    var o = JSON.parse(JSON.stringify((b.u || 0) > (a.u || 0) ? b : a));
    var np = Math.max(a.names.length, b.names.length);
    o.d = {};
    for (var p = 0; p < np; p++) { var x = (a.d || {})[p], y = (b.d || {})[p]; o.d[p] = !x ? y : !y ? x : ((y.ts || 0) > (x.ts || 0) ? y : x); if (!o.d[p]) delete o.d[p]; }
    o.u = Math.max(a.u || 0, b.u || 0); return o;
  }

  // ---------- פתיחה ----------
  var fType = $('sm-type'), fBook = $('sm-book');
  function fillBooks() {
    var t = fType.value, h = '';
    if (t === 'g') G.forEach(function (g, i) { h += '<option value="' + i + '"' + (g[0] === 'Sukkah' ? ' selected' : '') + '>' + g[0] + '</option>'; });
    else if (t === 'm') B.mishnah.forEach(function (m, i) { h += '<option value="' + i + '">' + m[0] + '</option>'; });
    else if (t === 't') B.tanakh.forEach(function (m, i) { h += '<option value="' + i + '">' + m[0] + '</option>'; });
    fBook.innerHTML = h; $('sm-book-w').hidden = t === 'o'; $('sm-other').hidden = t !== 'o';
  }
  fType.addEventListener('change', fillBooks); fillBooks();
  var today = ymd(new Date()); $('sm-goal').min = today;

  $('sm-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var names = $('sm-names').value.split('\n').map(function (s) { return s.trim().slice(0, 30); }).filter(Boolean).slice(0, 8), st = $('sm-st');
    if (!names.length) names = ['Me'];
    if (names.length < 2) { st.textContent = 'Type at least two names, one per line: you and your chavruta.'; return; }
    var ty = fType.value, b = { id: rid(), ty: ty, names: names, d: {}, goal: $('sm-goal').value || '', st: today, ti: $('sm-title').value.trim().slice(0, 50) };
    if (ty === 'o') { b.nm = $('sm-oname').value.trim().slice(0, 40); b.n = Math.max(1, Math.min(2000, +$('sm-ocount').value || 0)); b.un = $('sm-ounit').value; if (!b.nm || !$('sm-ocount').value) { st.textContent = 'Type a name for the book and how many parts it has.'; return; } }
    else b.bk = +fBook.value;
    st.textContent = ''; cur = b; me = 0; persist(); used({ act: 'new', ty: ty, people: names.length }); render();
  });

  // ---------- תצוגה ----------
  function render() {
    $('sm-new').hidden = !!cur; $('sm-board').hidden = !cur;
    if (!cur) return;
    var bk = book(cur), n = bk.n, A = cur.names.map(function (_, p) { return bits(cur, p); }), myBits = A[me] || [], full = done(cur, me) === n;
    var h = '<h2>' + esc(cur.ti || ('Siyum ' + (cur.ty === 'g' ? 'Tractate ' : '') + bk.name)) + '</h2><p class="sm-sub">' + esc(bk.name) + ' · ' + n + ' ' + bk.units + (cur.goal ? ' · Target: ' + heb(parse(cur.goal)) : '') + '</p>';
    h += '<div class="sm-who" role="group" aria-label="Who is marking now">' + cur.names.map(function (nm, p) { return '<button type="button" class="sm-tab" data-p="' + p + '" aria-pressed="' + (p === me) + '">' + esc(nm) + '</button>'; }).join('') + '</div>';
    h += '<div class="sm-cards">' + cur.names.map(function (nm, p) { var d = done(cur, p), pc = Math.round(d * 100 / n); return '<div class="sm-card"><b>' + esc(nm) + '</b><span>' + d + ' of ' + n + ' · ' + pc + '%</span><div class="sm-bar" role="progressbar" aria-valuenow="' + pc + '" aria-valuemin="0" aria-valuemax="100" aria-label="' + esc(nm) + '"><i style="width:' + pc + '%"></i></div></div>'; }).join('') + '</div>';
    var tg = together(cur);
    h += '<p class="sm-tog">Both learned ' + (cur.names.length > 2 ? '(all) ' : '') + '<b>' + tg + '</b> ' + (tg === 1 ? bk.unit : bk.units) + ' · left together <b>' + (n - tg) + '</b></p>';
    // קצב
    var left = n - done(cur, me), pace = '';
    if (full) pace = '🎉 ' + esc(cur.names[me]) + ' finished! ' + (tg === n ? 'And everyone has finished – mazal tov on the siyum!' : 'Waiting for the other study partners.');
    else {
      if (cur.goal) { var dl = daysBetween(today, cur.goal); pace = dl >= 0 ? 'Until ' + heb(parse(cur.goal)) + ' there are ' + (dl + 1) + ' days left: <b>' + (Math.ceil(left / (dl + 1) * 10) / 10) + '</b> ' + bk.units + ' a day for ' + esc(cur.names[me]) + '.' : 'The target date has passed. Left: ' + left + ' ' + bk.units + '.'; }
      var el = Math.max(1, daysBetween(cur.st, today) + 1), dn = done(cur, me);
      if (dn > 0 && el >= 2) { var rate = dn / el, fin = new Date(); fin.setDate(fin.getDate() + Math.ceil(left / rate)); pace += (pace ? ' ' : '') + 'At your pace so far (' + (Math.round(rate * 10) / 10) + ' a day) you finish on ' + heb(fin) + '.'; }
      if (!pace) pace = 'Left: ' + left + ' ' + bk.units + '. Set a target to see how many a day.';
    }
    h += '<p class="sm-pace" aria-live="polite">' + pace + '</p>';
    var nx = myBits.indexOf(0);
    if (nx >= 0) h += '<button type="button" class="btn btn-gold btn-block" id="sm-next">✓ I learned: ' + bk.label(nx) + (bk.link ? '' : '') + '</button>' + (bk.link ? '<p class="sm-open"><a class="gold" target="_blank" rel="noopener" href="' + bk.link(nx) + '">Open ' + bk.label(nx) + ' on Sefaria →</a></p>' : '');
    h += '<div class="sm-grid" id="sm-grid" role="group" aria-label="Marking ' + esc(bk.unit) + 's of ' + esc(cur.names[me]) + '">';
    for (var i = 0; i < n; i++) { var all = A.every(function (a) { return a[i]; }); h += '<button type="button" class="sm-c' + (myBits[i] ? ' on' : '') + (all ? ' all' : '') + '" data-i="' + i + '" aria-pressed="' + (!!myBits[i]) + '" aria-label="' + bk.label(i) + '">' + (cur.ty === 'g' ? gem(bk.s + i) : (i + 1)) + '</button>'; }
    h += '</div><p class="sm-leg"><span class="sm-c on" aria-hidden="true"></span> I learned · <span class="sm-c on all" aria-hidden="true"></span> everyone learned</p>';
    if (tg === n) h += '<div class="sm-done"><b>Mazal tov, you finished!</b> <a class="btn btn-gold btn-sm" href="/kodesh/teuda/">Print a siyum certificate</a> <a class="btn btn-line btn-sm" href="/limudim/kvutza/">What to learn next?</a></div>';
    $('sm-view').innerHTML = h;
    $('sm-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Siyum board ' + bk.name + ' – our board. Mark and stay in sync here (open it, mark, and send me the updated link):\n' + shareUrl());
  }
  function shareUrl() { return 'https://hakelim.com/limudim/siyum-masechet/?utm_source=share&utm_medium=whatsapp&utm_campaign=limud-luach#p=' + enc(cur); }
  function setBit(p, i, v) { var a = bits(cur, p); a[i] = v ? 1 : 0; cur.d[p] = { p: pack(a), ts: Date.now() }; persist(); }

  $('sm-view').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.p != null) { me = +t.dataset.p; render(); return; }
    if (t.id === 'sm-next') { var a = bits(cur, me), k = a.indexOf(0); if (k >= 0) { setBit(me, k, 1); used({ act: 'next' }); render(); var nb = $('sm-next'); if (nb) nb.focus(); } return; }
    if (t.dataset.i != null) { var i = +t.dataset.i, on = !bits(cur, me)[i]; setBit(me, i, on); used({ act: 'cell' }); render(); var c = document.querySelector('.sm-c[data-i="' + i + '"]'); if (c) c.focus(); }
  });
  function toast(m) { $('sm-copy-st').textContent = m; }
  $('sm-copy').addEventListener('click', function () {
    var u = shareUrl(); used({ act: 'copy' });
    if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { toast('The updated link was copied. Send it to your chavruta.'); }, function () { toast('Could not copy. You can copy it from the address bar.'); });
    else toast('You can copy the link from the address bar.');
  });
  $('sm-wa').addEventListener('click', function () { used({ act: 'wa' }); });
  $('sm-ics').addEventListener('click', function () {
    var bk = book(cur), nx = bits(cur, me).indexOf(0), end = cur.goal ? cur.goal.replace(/-/g, '') : '';
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim//siyum//HE', 'BEGIN:VEVENT', 'UID:siyum-' + cur.id + '@hakelim.com', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + today.replace(/-/g, '') + 'T080000', 'DTEND:' + today.replace(/-/g, '') + 'T083000', 'RRULE:FREQ=DAILY' + (end ? ';UNTIL=' + end + 'T235959' : ';COUNT=' + Math.max(1, bk.n)), 'SUMMARY:' + (nx >= 0 ? 'Learning ' + bk.name + ' – ' + bk.label(nx) : 'Learning ' + bk.name), 'DESCRIPTION:Open the board: https://hakelim.com/limudim/siyum-masechet/', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Daily study', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'limud-yomi.ics'; document.body.appendChild(a); a.click(); a.remove(); used({ act: 'ics' });
  });
  $('sm-again').addEventListener('click', function () { if (confirm('Open a new board? The current board stays saved in the link you already sent.')) { cur = null; try { history.replaceState(null, '', location.pathname); } catch (e) {} render(); } });

  // ---------- טעינה: קישור נכנס / מה ששמור ----------
  var m = (location.hash.match(/p=([A-Za-z0-9_-]+)/) || [])[1], inc = m ? dec(m) : null;
  if (inc && inc.id && inc.names && inc.d) {
    var loc = load(KEY + '-' + inc.id, null); cur = loc ? merge(loc, inc) : inc;
    me = Math.min(me, cur.names.length - 1); persist(); used({ act: 'open', merged: !!loc });
    $('sm-note').hidden = false; $('sm-note').textContent = loc ? 'The board was updated from the link you received. Choose who you are above, then mark.' : 'The shared board is open. Choose who you are above, then mark.';
  } else { var last = load(KEY + '-last', null), s = last && load(KEY + '-' + last, null); if (s && s.names) { cur = s; try { history.replaceState(null, '', location.pathname + '#p=' + enc(cur)); } catch (e) {} } }
  render();
})();
