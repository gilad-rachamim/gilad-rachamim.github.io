/* "לוח זמנים לערב שבת" (בדף /kodesh/shabat/): מתי להתחיל כל דבר, בספירה לאחור מהדלקת הנרות.
   השבת והעיר מגיעות מ-assets/kodesh-shabat.js (window.sbWeek והאירוע sb:week). נשמר לבד בטלפון (HKResult.save).
   המשימות נעשות לפי הסדר. משימה שמסומנת "יחד עם השורה הבאה" מסתיימת יחד איתה. */
(function (root) {
  'use strict';
  var DEF = [['בישול', 150], ['ניקיון', 45], ['מקלחות', 60], ['עריכת השולחן', 20], ['פלטה ומיחם', 15], ['שעון שבת ואורות', 10], ['להתלבש', 15]];
  var MARGIN = 15, ID = 'shabat-luz', MIN = 60000;
  function defaults() { return { margin: MARGIN, rows: DEF.map(function (r) { return { n: r[0], m: r[1], j: false }; }) }; }
  function num(v, d) { v = Math.round(+v); return isFinite(v) && v >= 0 ? Math.min(v, 1440) : d; }
  // לכל שורה: התחלה וסוף (במילישניות). קבוצה של שורות "יחד" מסתיימת באותה שעה, והקבוצה שלפניה מסתיימת כשמתחילה הארוכה שבהן.
  function plan(candle, st) {
    var end = +candle - st.margin * MIN, out = [], i = st.rows.length - 1;
    while (i >= 0) {
      var k = i; while (k > 0 && st.rows[k - 1].j) k--;
      var max = 0;
      for (var x = i; x >= k; x--) { var r = st.rows[x]; max = Math.max(max, r.m); out.unshift({ n: r.n, m: r.m, start: end - r.m * MIN, end: end }); }
      end -= max * MIN; i = k - 1;
    }
    return out.sort(function (a, b) { return a.start - b.start; });
  }
  function hrs(n) { return n === 1 ? 'שעה' : n === 2 ? 'שעתיים' : n + ' שעות'; }
  function mins(n) { return n === 1 ? 'דקה' : n + ' דקות'; }
  function and(s) { return (/^\d/.test(s) ? 'ו-' : 'ו') + s; }
  function left(ms) {
    var m = Math.max(1, Math.floor(ms / MIN)), h = Math.floor(m / 60), d = Math.floor(h / 24);
    if (h >= 48) return 'נשארו ' + d + ' ימים' + (h % 24 ? ' ' + and(hrs(h % 24)) : '');
    if (!h) return m === 1 ? 'נשארה דקה' : 'נשארו ' + m + ' דקות';
    return (h === 1 ? 'נשארה ' : 'נשארו ') + hrs(h) + (m % 60 ? ' ' + and(mins(m % 60)) : '');
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { plan: plan, left: left, defaults: defaults }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var box = $('sl'), H = root.HKResult;
  if (!box || !H) return;

  var tf = new Intl.DateTimeFormat('he-IL', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Jerusalem' });
  var df = new Intl.DateTimeFormat('he-IL', { weekday: 'long', timeZone: 'Asia/Jerusalem' });
  var dm = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'numeric', timeZone: 'Asia/Jerusalem' });
  function t(ms) { return tf.format(new Date(ms)); }

  var st = defaults(), sv = H.load(ID);
  if (sv && sv.d && Array.isArray(sv.d.rows)) {
    st.margin = num(sv.d.margin, MARGIN);
    st.rows = sv.d.rows.slice(0, 30).map(function (r) { return { n: String((r && r.n) || '').slice(0, 40), m: num(r && r.m, 0), j: !!(r && r.j) }; });
  }
  function used(how) { if (root.toolUsed) root.toolUsed('shabat', { how: 'luz_' + how }); }
  function save() { H.save(ID, st); }

  // השבת הקרובה שעוד לא הודלקו בה נרות
  function week() {
    var w = root.sbWeek; if (!w) return null;
    return { place: w.place, candle: Date.now() < +w.candle ? +w.candle : +w.next };
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function name(r) { return r.n.trim() || 'משימה'; }
  function when(ms, candle) { var d = df.format(new Date(ms)); return d === df.format(new Date(candle)) ? '' : d; }

  function lines(w) {
    return plan(w.candle, st).map(function (r) { var d = when(r.start, w.candle); return { at: (d ? d + ' ' : '') + t(r.start), ms: r.start, end: r.end, n: name(r), m: r.m }; });
  }
  function title(w) { return 'לוח זמנים לערב שבת, ' + df.format(new Date(w.candle)) + ' ' + dm.format(new Date(w.candle)) + ' (' + w.place + ')'; }
  function text() {
    var w = week(); if (!w) return '';
    return title(w) + '\n\n' + lines(w).map(function (r) { return r.at + ' להתחיל: ' + r.n + ' (' + mins(r.m) + ')'; }).join('\n') +
      '\n' + t(w.candle) + ' הדלקת נרות\n\nלבנות לוח משלכם: ' + location.origin + '/kodesh/shabat/';
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sheet() {
    var w = week(); if (!w) return '';
    return '<h1>' + esc(title(w)) + '</h1><table><thead><tr><th>להתחיל</th><th>מה עושים</th><th>כמה זמן</th></tr></thead><tbody>' +
      lines(w).map(function (r) { return '<tr><td>' + r.at + '</td><td>' + esc(r.n) + '</td><td>' + mins(r.m) + '</td></tr>'; }).join('') +
      '<tr><td>' + t(w.candle) + '</td><td>הדלקת נרות</td><td></td></tr></tbody></table><p>hakelim.com/kodesh/shabat/</p>';
  }

  function draw() {
    var w = week(); if (!w) return;
    var now = Date.now(), ol = $('sl-list');
    $('sl-left').textContent = left(w.candle - now);
    $('sl-sub').textContent = 'להדלקת הנרות ב' + df.format(new Date(w.candle)) + ' ' + dm.format(new Date(w.candle)) + ' בשעה ' + t(w.candle) + ' · ' + w.place;
    ol.textContent = '';
    lines(w).forEach(function (r) {
      var li = el('li'), body = el('span');
      var state = now >= r.end ? 'הזמן עבר' : now >= r.ms ? 'עכשיו' : '';
      li.appendChild(el('b', '', r.at));
      body.appendChild(el('strong', '', r.n));
      body.appendChild(el('small', '', mins(r.m) + (state ? ' · ' + state : '')));
      li.appendChild(body);
      if (state === 'עכשיו') li.className = 'on';
      ol.appendChild(li);
    });
    var end = el('li', 'candle'), s = el('span');
    end.appendChild(el('b', '', t(w.candle))); s.appendChild(el('strong', '', 'הדלקת נרות')); end.appendChild(s); ol.appendChild(end);
    $('sl-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text());
  }
  function change() { save(); draw(); }

  function field(id, label, input, cls) {
    var d = el('div', cls), l = el('label', '', label); l.htmlFor = id; input.id = id; d.appendChild(l); d.appendChild(input); return d;
  }
  function numInput(v) { var i = el('input'); i.type = 'number'; i.min = '0'; i.max = '1440'; i.step = '5'; i.inputMode = 'numeric'; i.value = v; return i; }
  function button(label, aria, fn) { var b = el('button', 'btn btn-line btn-sm', label); b.type = 'button'; if (aria) b.setAttribute('aria-label', aria); b.addEventListener('click', fn); return b; }

  function editor() {
    var host = $('sl-rows'); host.textContent = '';
    st.rows.forEach(function (r, i) {
      var li = el('li'), n = el('input'), m = numInput(r.m), c = el('input'), tools = el('div', 'sl-tools');
      n.type = 'text'; n.maxLength = 40; n.value = r.n; n.placeholder = 'למשל: קניות';
      n.addEventListener('input', function () { r.n = n.value; change(); });
      m.addEventListener('input', function () { r.m = num(m.value, 0); change(); });
      li.appendChild(field('sl-n' + i, 'מה עושים', n, 'sl-n'));
      li.appendChild(field('sl-m' + i, 'דקות', m, 'sl-m'));
      if (i < st.rows.length - 1) {
        var lab = el('label', 'sl-j'); c.type = 'checkbox'; c.checked = r.j;
        c.addEventListener('change', function () { r.j = c.checked; change(); used('join'); });
        lab.appendChild(c); lab.appendChild(document.createTextNode(' יחד עם השורה הבאה')); tools.appendChild(lab);
      }
      if (i > 0) tools.appendChild(button('▲', 'להקדים את ' + name(r), function () { st.rows.splice(i - 1, 0, st.rows.splice(i, 1)[0]); change(); editor(); $('sl-n' + (i - 1)).focus(); }));
      tools.appendChild(button('למחוק', 'למחוק את ' + name(r), function () { st.rows.splice(i, 1); change(); editor(); $('sl-add').focus(); }));
      li.appendChild(tools);
      host.appendChild(li);
    });
    $('sl-add').disabled = st.rows.length >= 30;
  }

  $('sl-margin').value = st.margin;
  $('sl-margin').addEventListener('input', function () { st.margin = num(this.value, 0); change(); });
  $('sl-add').addEventListener('click', function () { st.rows.push({ n: '', m: 15, j: false }); change(); editor(); $('sl-n' + (st.rows.length - 1)).focus(); used('add'); });
  $('sl-reset').addEventListener('click', function () { st = defaults(); H.remove(ID); $('sl-margin').value = st.margin; editor(); draw(); used('reset'); });
  $('sl-ed').addEventListener('toggle', function () { if (this.open) used('edit'); });
  $('sl-wa').addEventListener('click', function () { used('wa'); });
  H.bar($('sl-bar'), { id: ID, tool: 'shabat', title: 'לוח זמנים לערב שבת', text: text, sheet: sheet });
  box.hidden = false;
  editor();
  document.addEventListener('sb:week', draw);
  draw();
})(this);
