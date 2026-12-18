// בדיקת ח.פ / מספר עוסק / ת.ז: ספרת ביקורת בדפדפן, ושם + סטטוס מהמאגרים הפתוחים של data.gov.il.
(function () {
  'use strict';
  var CH = window.CH; if (!CH || !CH.$('osek')) return;
  var $ = CH.$, TOOL = 'cheshbon_osek', KEY = 'kelim-cheshbon-osek';
  var API = 'https://data.gov.il/api/3/action/datastore_search?resource_id=';
  var RES_CO = 'f004176c-b85f-4542-8901-7b3176f9a054';   // רשם החברות
  var RES_AM = 'be5b7935-3922-45d4-9638-08871b17ec95';   // רשם העמותות
  var cache = {};

  // ---------- ספרת ביקורת ----------
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function check(raw) {
    var d = digits(raw);
    if (!d) return { ok: false, why: 'No digits' };
    if (d.length > 9) return { ok: false, n: d, why: 'More than 9 digits' };
    if (d.length < 5) return { ok: false, n: d, why: 'Too short' };
    var n = ('000000000' + d).slice(-9), sum = 0;
    for (var i = 0; i < 9; i++) { var x = +n[i] * (i % 2 + 1); sum += x > 9 ? x - 9 : x; }
    var ok = sum % 10 === 0, r = { ok: ok, n: n, kind: kind(n) };
    if (!ok) {
      // מה הספרה האחרונה הייתה צריכה להיות
      var s8 = sum - (+n[8]); r.should = (10 - s8 % 10) % 10;
      r.why = 'The check digit doesn\'t match';
    }
    return r;
  }
  function kind(n) {
    var p = n.slice(0, 2);
    if (n[0] !== '5') return { k: 'p', t: 'Personal ID number (also their osek number)' };
    return ({
      '50': { k: 'g', t: 'Public body or authority (by prefix)' },
      '51': { k: 'c', t: 'Limited company (by prefix)' },
      '52': { k: 'c', t: 'Company (by prefix)' },
      '53': { k: 'c', t: 'Corporation (by prefix)' },
      '54': { k: 'c', t: 'Corporation (by prefix)' },
      '55': { k: 's', t: 'Registered partnership (by prefix)' },
      '56': { k: 'c', t: 'Foreign company (by prefix)' },
      '57': { k: 'c', t: 'Cooperative society (by prefix)' },
      '58': { k: 'a', t: 'Nonprofit (amuta) (by prefix)' },
      '59': { k: 'c', t: 'Corporation (by prefix)' }
    })[p] || { k: 'c', t: 'Corporation' };
  }

  // ---------- חיפוש במאגר הפתוח ----------
  function q(res, field, n) {
    var f = {}; f[field] = +n;
    return fetch(API + res + '&filters=' + encodeURIComponent(JSON.stringify(f)) + '&limit=1')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { return j && j.result && j.result.records && j.result.records[0] || null; });
  }
  function lookup(n) {
    if (cache[n]) return cache[n];
    var k = kind(n).k, p;
    if (k === 'p') p = Promise.resolve(null);
    else if (k === 'a') p = q(RES_AM, 'מספר עמותה', n).then(function (r) { return r ? am(r) : q(RES_CO, 'מספר חברה', n).then(function (c) { return c ? co(c) : null; }); });
    else p = q(RES_CO, 'מספר חברה', n).then(function (r) { return r ? co(r) : null; });
    cache[n] = p.catch(function () { delete cache[n]; return { err: 1 }; });
    return cache[n];
  }
  function clean(s) { return String(s || '').replace(/~/g, '"').replace(/\s+/g, ' ').trim(); }
  function co(r) {
    return { name: clean(r['שם חברה']), en: clean(r['שם באנגלית']), status: clean(r['סטטוס חברה']) + (r['תת סטטוס'] ? ' – ' + clean(r['תת סטטוס']) : ''),
      type: clean(r['סוג תאגיד']), city: clean(r['שם עיר']), since: clean(r['תאריך התאגדות']), rep: r['שנה אחרונה של דוח שנתי (שהוגש)'] || '',
      gov: r['חברה ממשלתית'] === 'כן', bad: clean(r['מפרה']), src: 'Registrar of Companies' };
  }
  function am(r) {
    return { name: clean(r['שם עמותה בעברית']), status: clean(r['סטטוס עמותה']), type: 'Nonprofit (amuta)' + (r['סיווג פעילות ענפי'] ? ' · ' + clean(r['סיווג פעילות ענפי']) : ''),
      city: clean(r['כתובת - ישוב']), since: clean(r['תאריך רישום עמותה']), rep: r['שנת דיווח דוח כספי אחרון'] || '', src: 'Registrar of Nonprofits' };
  }
  function active(st) { return /פעיל|רשומה/.test(st) && !/לא פעיל|מחוק|פירוק|פורק/.test(st); }

  // ---------- מספר אחד ----------
  var inp = $('os-in'), res = $('os-res'), timer, lastShown = '';
  function showOne() {
    var v = inp.value.trim();
    // הודבקו כמה מספרים (למשל מסימון בתוסף) -> עוברים לרשימה
    var many = (v.match(/\d[\d\- ]{6,}\d/g) || []).filter(function (x) { return digits(x).length >= 7 && digits(x).length <= 9; });
    if (many.length > 1) { $('os-list').value = many.map(digits).join('\n'); setMode('many'); runMany(); return; }
    if (many.length === 1) v = many[0];
    if (!digits(v)) { res.innerHTML = ''; return; }
    var c = check(v);
    if (!c.n || c.why === 'Too short') { res.innerHTML = '<p class="hint">Keep typing… (5 to 9 digits)</p>'; return; }
    var h = '<h3>' + (c.ok ? '<span class="ok">✓ The number is valid</span>' : '<span class="bad">✗ The number is not valid</span>') + '</h3>';
    h += '<div class="big" dir="ltr" style="text-align:right">' + CH.esc(c.n) + '</div>';
    if (!c.ok) h += '<p class="hint">' + CH.esc(c.why) + (c.should != null && c.n.length === 9 ? '. If the first 8 digits are correct, the last digit should be <b>' + c.should + '</b>.' : '') + ' Check whether a digit was typed wrong or two digits were swapped.</p>';
    if (c.kind) h += '<dl><dt>Type</dt><dd>' + CH.esc(c.kind.t) + '</dd></dl>';
    h += '<div id="os-reg-one"></div>';
    res.innerHTML = h;
    if (lastShown !== c.n) { lastShown = c.n; CH.used(TOOL, 'check'); }
    if (c.ok && c.kind.k !== 'p') {
      var box = $('os-reg-one'); box.innerHTML = '<p class="hint">Searching the registry…</p>';
      lookup(c.n).then(function (r) { if (inp.value.trim() && digits(inp.value).slice(-9) && lastShown === c.n) box.innerHTML = regHtml(r, c.n); });
    } else if (c.ok) {
      $('os-reg-one').innerHTML = '<p class="hint">To check whether it is registered as a licensed dealer: <a class="gold" href="https://www.misim.gov.il/emosek/wHzanatTik.aspx" target="_blank" rel="noopener">osek check at the Israel Tax Authority</a> (Hebrew site).</p>';
    }
  }
  function regHtml(r, n) {
    if (!r) return '<p class="hint">Not found in the open database. You can check with the <a class="gold" href="https://ica.justice.gov.il/GenericCorporarionInfo/SearchCorporation?unit=8" target="_blank" rel="noopener">Registrar of Companies</a> (Hebrew site).</p>';
    if (r.err) return '<p class="hint">The database did not respond just now. Please try again in a moment.</p>';
    var a = active(r.status);
    return '<dl>' +
      '<dt>Name</dt><dd><b>' + CH.esc(r.name) + '</b>' + (r.en ? '<br><span dir="ltr">' + CH.esc(r.en) + '</span>' : '') + '</dd>' +
      '<dt>Status</dt><dd class="' + (a ? 'ok' : 'warn') + '">' + CH.esc(r.status || '—') + '</dd>' +
      (r.type ? '<dt>Corporation type</dt><dd>' + CH.esc(r.type) + (r.gov ? ' · Government company' : '') + '</dd>' : '') +
      (r.city ? '<dt>City</dt><dd>' + CH.esc(r.city) + '</dd>' : '') +
      (r.since ? '<dt>Registered</dt><dd>' + CH.esc(r.since) + '</dd>' : '') +
      (r.rep ? '<dt>Latest annual report</dt><dd>' + CH.esc(r.rep) + '</dd>' : '') +
      (r.bad ? '<dt>Please note</dt><dd class="warn">Violating company according to the Registrar of Companies (for example, did not pay the annual fee or did not file a report)</dd>' : '') +
      '</dl><p class="hint">Source: ' + r.src + ', the open database on data.gov.il.</p>';
  }
  inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(showOne, 250); });
  $('os-one').addEventListener('submit', function (e) { e.preventDefault(); showOne(); });

  // ---------- רשימה ----------
  var out = $('os-out'), msg = $('os-msg'), lastRows = [], busy = false;
  function runMany() {
    if (busy) return;
    var rows = CH.rows($('os-list').value).slice(0, 2000), list = [];
    rows.forEach(function (r) {
      // התא הראשון שיש בו 5-9 ספרות הוא המספר; השאר – תיאור
      var idx = -1; r.some(function (c, i) { var d = digits(c); if (d.length >= 5 && d.length <= 9 && /^[\d\-\s]+$/.test(c)) { idx = i; return true; } return false; });
      if (idx < 0) { if (r.join('').trim() && !/מספר|ח\.?פ|עוסק|ת\.?ז/.test(r.join(' '))) list.push({ raw: r.join(' '), note: '', c: { ok: false, why: 'No number found' } }); return; }
      list.push({ raw: r[idx], note: r.filter(function (_, i) { return i !== idx; }).join(' ').trim(), c: check(r[idx]) });
    });
    if (!list.length) { msg.textContent = 'I didn\'t find any numbers. Paste a column from Excel, one number per row.'; return; }
    CH.save(KEY, { list: $('os-list').value.slice(0, 50000), reg: $('os-reg').checked });
    render(list);
    CH.used(TOOL, 'batch');
    if (!$('os-reg').checked) { msg.textContent = 'Checked ' + list.length + ' numbers.'; return; }
    var todo = list.filter(function (x) { return x.c.ok && x.c.kind.k !== 'p'; }), done = 0, i = 0;
    if (!todo.length) { msg.textContent = 'Checked ' + list.length + ' numbers.'; return; }
    busy = true; msg.textContent = 'Searching the registry: 0 of ' + todo.length + '…';
    function next() {
      if (i >= todo.length) return;
      var x = todo[i++];
      lookup(x.c.n).then(function (r) {
        x.reg = r; done++;
        msg.textContent = done < todo.length ? 'Searching the registry: ' + done + ' of ' + todo.length + '…' : 'Checked ' + list.length + ' numbers, ' + todo.length + ' of them looked up in the registry.';
        if (done === todo.length || done % 10 === 0) render(list);
        if (done === todo.length) busy = false; else next();
      });
    }
    for (var k = 0; k < 4; k++) next();
  }
  function render(list) {
    var bad = list.filter(function (x) { return !x.c.ok; }).length;
    var h = '<div class="res"><h3>' + list.length + ' numbers · <span class="ok">' + (list.length - bad) + ' valid</span>' + (bad ? ' · <span class="bad">' + bad + ' invalid</span>' : '') + '</h3>';
    h += '<div class="btns no-print"><button class="btn btn-gold btn-sm" type="button" id="os-csv">Download for Excel</button><button class="btn btn-line btn-sm" type="button" id="os-bad">Copy only the invalid ones</button><button class="btn btn-line btn-sm" type="button" onclick="window.print()">Print</button></div>';
    h += '<div class="tbl-wrap"><table><thead><tr><th>Number</th><th>Valid?</th><th>Type</th><th>Name in registry</th><th>Status</th><th>Note</th></tr></thead><tbody>';
    lastRows = [['Number', 'Valid', 'Type', 'Name in registry', 'Status', 'Corporation type', 'City', 'Latest annual report', 'Note']];
    list.forEach(function (x) {
      var r = x.reg && !x.reg.err ? x.reg : null, st = r ? r.status : (x.reg && x.reg.err ? 'Database did not respond' : (x.reg === null && x.c.ok && x.c.kind.k !== 'p' ? 'Not found' : ''));
      var okTxt = x.c.ok ? 'Valid' : 'Invalid' + (x.c.should != null && x.c.n && x.c.n.length === 9 ? ' (should be ' + x.c.should + ' at the end?)' : '');
      h += '<tr class="' + (x.c.ok ? 'is-ok' : 'is-bad') + '"><td class="n">' + CH.esc(x.c.n || x.raw) + '</td><td>' + (x.c.ok ? '<span class="ok">✓</span>' : '<span class="bad">' + CH.esc(okTxt) + '</span>') + '</td><td>' + CH.esc(x.c.kind ? x.c.kind.t.replace(/ \(.*\)/, '') : '') + '</td><td>' + CH.esc(r ? r.name : '') + '</td><td' + (r && !active(r.status) ? ' class="warn"' : '') + '>' + CH.esc(st) + '</td><td>' + CH.esc(x.note) + '</td></tr>';
      lastRows.push([x.c.n || x.raw, okTxt, x.c.kind ? x.c.kind.t : '', r ? r.name : '', st, r ? r.type : '', r ? r.city : '', r ? r.rep : '', x.note]);
    });
    h += '</tbody></table></div></div>';
    out.innerHTML = h;
    $('os-csv').onclick = function () { CH.csv('bdikat-osek-' + CH.iso(new Date()) + '.csv', lastRows); CH.used(TOOL, 'csv'); };
    $('os-bad').onclick = function () { CH.copy(list.filter(function (x) { return !x.c.ok; }).map(function (x) { return (x.c.n || x.raw) + (x.note ? '\t' + x.note : ''); }).join('\n') || '—', msg); };
  }
  $('os-go').addEventListener('click', runMany);
  $('os-many').addEventListener('submit', function (e) { e.preventDefault(); runMany(); });

  function setMode(m) {
    CH.pick($('os-mode'), m);
    $('os-one').hidden = res.hidden = m !== 'one';
    $('os-many').hidden = out.hidden = m !== 'many';
  }
  CH.seg($('os-mode'), setMode);

  // ---------- כניסה: דוגמה מלאה או מה שנשמר ----------
  var sv = CH.load(KEY, null);
  $('os-list').value = sv && sv.list ? sv.list : '510529068\tClient A (example)\n580094068\tNonprofit (example)\n123456782\tExempt dealer (example)\n510529069\tSupplier – typed wrong';
  if (sv && sv.reg === false) $('os-reg').checked = false;
  var qs = (location.search.match(/[?&]n=(\d{5,9})/) || [])[1];
  inp.value = qs || inp.value || '510529068';
  showOne();
})();
