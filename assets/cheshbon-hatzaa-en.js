// הצעת מחיר ללקוח של רואה חשבון (/kelim/cheshbon/hatzaa/ + הבונה בחדר של רואה החשבון).
// ההצעה מגיעה ללקוח בקישור: עם קוד המשרד בגוגל (גרסה 5) היא נשמרת בגיליון של המשרד, והאישור נרשם שם ונשלח במייל.
// בלי חיבור – כל ההצעה בתוך הקישור עצמו (אחרי #, לא נשלח לשום שרת), והאישור נשלח בווטסאפ למשרד.
(function () {
  'use strict';
  var CH = window.CH; if (!CH) return;
  var $ = CH.$, esc = CH.esc;
  var HZ = window.HZ = {};
  var VAT = 0.18;
  var U = { m: 'per month', y: 'per year', '1': 'one-time', h: 'per hour' };
  var COLORS = ['#c9a24d', '#5fbfa6', '#7aa7e0', '#e08a72', '#b48ad6', '#e0c35a'];

  HZ.nis = function (n) { return Math.round(n).toLocaleString('en-US') + ' ₪'; };
  function lines(s) { return String(s || '').replace(/\r/g, '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function dPlus(iso, days) { var d = CH.date(iso) || new Date(); d.setDate(d.getDate() + (+days || 0)); return d; }
  function phoneWa(p) { p = String(p || '').replace(/\D/g, ''); if (/^0\d{8,9}$/.test(p)) p = '972' + p.slice(1); return /^\d{10,15}$/.test(p) ? p : ''; }
  function initials(o) { var w = String(o || '').replace(/["'״׳]/g, '').split(/[\s·\-–,]+/).filter(Boolean); return (w[0] ? w[0][0] : '') + (w[1] ? '·' + w[1][0] : ''); }

  // ---- סכומים ----
  HZ.totals = function (q) {
    var m = 0, y = 0, one = 0, h = 0;
    (q.it || []).forEach(function (i) { var p = +i.p || 0; if (i.u === 'm') m += p; else if (i.u === 'y') y += p; else if (i.u === '1') one += p; else if (i.u === 'h' && p) h++; });
    return { m: m, year: m * 12 + y, y: y, one: one, h: h };
  };
  HZ.summary = function (q) {
    var t = HZ.totals(q), s = [];
    if (t.m) s.push(HZ.nis(t.m) + ' per month (' + HZ.nis(t.year) + ' per year)');
    else if (t.year) s.push(HZ.nis(t.year) + ' per year');
    if (t.one) s.push((s.length ? 'plus ' : '') + HZ.nis(t.one) + ' one-time');
    return s.join(', ') + (s.length && q.vat === 'plus' ? ' + VAT' : '');
  };

  // ---- ההצעה עצמה: אותו עיצוב בתצוגה המקדימה, בדף הלקוח וב-PDF ----
  HZ.render = function (q, brand) {
    brand = brand || {};
    var color = COLORS.indexOf(brand.color || q.c) >= 0 ? (brand.color || q.c) : COLORS[0];
    var t = HZ.totals(q), office = q.o || 'The office';
    var logo = brand.logo ? '<img class="hz-logo" src="' + esc(brand.logo) + '" alt="' + esc(office) + '">' : '<span class="hz-mono" aria-hidden="true">' + esc(initials(office)) + '</span>';
    var contact = [q.ph ? '<span dir="ltr">' + esc(q.ph) + '</span>' : '', q.em ? '<span dir="ltr">' + esc(q.em) + '</span>' : ''].filter(Boolean).join(' · ');
    var dt = CH.date(q.dt) || new Date();
    var s = '<article class="hz-doc" style="--hz:' + color + '">';
    s += '<header class="hz-top"><div class="hz-brand">' + logo + '<div class="hz-o">' + (brand.logo ? '' : '<b>' + esc(office) + '</b>') + (contact ? '<span>' + contact + '</span>' : '') + '</div></div>' +
      '<div class="hz-meta"><h2>Price quote</h2>' + (q.no ? '<span>No. ' + esc(q.no) + '</span>' : '') + '<span>' + CH.heDate(dt) + (q.vd ? ' · Valid until ' + CH.heDate(dPlus(q.dt, q.vd)) : '') + '</span></div></header>';
    if (q.cl) s += '<p class="hz-to">To: <b>' + esc(q.cl) + '</b></p>';
    if (q.intro) s += '<p class="hz-intro">' + esc(q.intro).replace(/\n/g, '<br>') + '</p>';
    s += '<h3 class="hz-h">What you get</h3><ul class="hz-items">' + (q.it || []).map(function (i) {
      var p = +i.p || 0, price = p ? HZ.nis(p) + ' <small>' + (U[i.u] || '') + '</small>' : '<span class="hz-inc">Included</span>';
      var d = lines(i.d);
      return '<li><div class="hz-ih"><b>' + esc(i.n) + '</b><span class="hz-p">' + price + '</span></div>' + (d.length ? '<ul class="hz-d">' + d.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('') + '</ul>';
    if (q.portal) {
      s += '<section class="hz-portal"><h3>Personal document portal, included in ongoing support</h3><p class="hz-pl">Instead of hunting for receipts at year-end and sending photos on WhatsApp, you get a personal link from the office that works from your phone:</p><ul>' +
        '<li><b>Photograph and send as soon as a document arrives.</b> A receipt, Form 106, annual statement or invoice goes straight into your file at the office.</li>' +
        '<li><b>Nothing gets lost.</b> Every document is kept in a file organized by year and type, and you can always see what was sent and what is still missing.</li>' +
        '<li><b>Everything filed on time.</b> The office follows your file and sends a reminder when something is missing, so every report is filed by its deadline.</li>' +
        '<li><b>No app and no password.</b> No trips to the office and no chasing paperwork.</li></ul></section>';
    }
    s += '<div class="hz-total">';
    if (t.m) s += '<div class="hz-big">' + HZ.nis(t.m) + ' <small>per month</small></div><div class="hz-sub">Total ' + HZ.nis(t.year) + ' per year</div>';
    else if (t.year) s += '<div class="hz-big">' + HZ.nis(t.year) + ' <small>per year</small></div>';
    if (t.one) s += '<div class="hz-sub">' + (t.year ? 'Plus, ' : '') + 'one-time: ' + HZ.nis(t.one) + '</div>';
    if (!t.m && !t.year && !t.one) s += '<div class="hz-sub">The price is by working hours, as detailed above</div>';
    if (q.vat === 'inc') s += '<div class="hz-vat">Prices include VAT</div>';
    else if (q.vat === 'plus') s += '<div class="hz-vat">Prices before VAT (' + Math.round(VAT * 100) + '%)' + (t.m ? '. Monthly including VAT: ' + HZ.nis(t.m * (1 + VAT)) : t.year ? '. Yearly including VAT: ' + HZ.nis(t.year * (1 + VAT)) : '') + '</div>';
    s += '</div>';
    var tr = lines(q.terms);
    if (tr.length) s += '<h3 class="hz-h">Terms</h3><ul class="hz-terms">' + tr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    s += '<footer class="hz-sign"><div>Sincerely,<br><b>' + esc(q.sig || office) + '</b></div><div class="hz-ok-line" id="hz-ok-line"><span>Client approval</span><i></i><span>Date</span><i></i></div></footer>';
    return s + '</article>';
  };

  // ---- קידוד ההצעה לקישור (UTF-8 → base64url) ----
  HZ.pack = function (q) {
    var b = new TextEncoder().encode(JSON.stringify(q)), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  HZ.unpack = function (s) {
    try {
      s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
      var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i);
      var q = JSON.parse(new TextDecoder().decode(b)); return q && q.it ? q : null;
    } catch (e) { return null; }
  };
  HZ.PAGE = 'https://hakelim.com/kelim/cheshbon/hatzaa/';

  // ---- דוגמה כללית (#demo) ----
  HZ.DEMO = {
    v: 1, no: '2026-001', dt: CH.iso(new Date()), vd: 30, o: 'Sample Office · Tax Consulting', sig: 'Sample Office · Tax Consulting', ph: '', em: '', c: '#c9a24d', cl: 'Israel Israeli', vat: 'inc', portal: 1,
    intro: 'We are happy to offer you professional, worry-free support all year round. Here is exactly what is included and what it costs.',
    it: [
      { n: 'Ongoing support all year', p: 150, u: 'm', d: 'Ongoing bookkeeping\nVAT reports and income tax advances\nBituach Leumi reports\nAnswers to any question during the year, by phone and WhatsApp' },
      { n: 'Annual income tax return', p: 0, u: 'y', d: 'Preparing and filing the annual return\nChecking all the credits and deductions you are entitled to' }
    ],
    terms: 'Payment at the start of each month, by bank transfer or standing order\nThe engagement is for a year, and can be ended with 30 days’ notice\nNot included: representation in an audit or hearing, returns for earlier years and employee payroll. These are arranged in advance'
  };

  // =================== דף הלקוח ===================
  var page = $('hz-page');
  if (page) (function () {
    var h = window.__hzH || location.hash || '';
    try { if (h) sessionStorage.setItem('hz-h', h); else h = sessionStorage.getItem('hz-h') || ''; } catch (e) {}
    var p = new URLSearchParams(h.replace(/^#/, '')), T = window.TIK;
    var q = null, brand = {}, conn = null;
    var box = $('hz-view'), msg = $('hz-msg');

    function draw(approved, by) {
      box.innerHTML = HZ.render(q, brand); $('hz-act').hidden = false;
      var ph = phoneWa(q.ph);
      $('hz-ask').hidden = !ph;
      if (ph) $('hz-ask').href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent('Hello, I have a question about the price quote' + (q.no ? ' number ' + q.no : '') + ':\n');
      if (approved) done(approved, by);
      if (p.get('p') === '1') setTimeout(function () { window.print(); }, 400);
    }
    function done(at, by) {
      $('hz-form').hidden = true;
      var d = CH.date(String(at).slice(0, 10)) || new Date();
      $('hz-done').hidden = false;
      $('hz-done').innerHTML = '✓ The quote was approved' + (by ? ' by <b>' + esc(by) + '</b>' : '') + ' on ' + CH.heDate(d) + '. ' + (conn ? 'The approval was recorded at the office.' : '');
      var ol = $('hz-ok-line'); if (ol) ol.innerHTML = '<span>Approved by ' + esc(by || '') + ', ' + CH.heDate(d) + '</span>';
    }

    if (p.get('d')) q = HZ.unpack(p.get('d'));
    else if (/^#?demo/.test(h)) q = JSON.parse(JSON.stringify(HZ.DEMO));
    if (q) { draw(); CH.used('cheshbon_hatzaa', 'view'); }
    else if (T && p.get('u') && p.get('q') && T.okUrl(p.get('u'))) {
      conn = { u: p.get('u'), q: p.get('q') };
      msg.textContent = 'Loading the quote…';
      T.call(conn.u, { a: 'qGet', q: conn.q }).then(function (r) {
        if (!r.ok) { msg.textContent = r.err === 'quote' ? 'The quote was not found. Ask the office for a new link.' : T.err(r.err); return; }
        q = JSON.parse(r.data); brand = r.brand || {}; msg.textContent = ''; draw(r.approved, r.by); CH.used('cheshbon_hatzaa', 'view');
      }).catch(function () { msg.textContent = 'No connection to the office right now. Try again in a minute.'; });
    } else { msg.textContent = 'A price quote you received from your accountant opens here. The link you got is incomplete: open it again from the message.'; $('hz-empty').hidden = false; }

    $('hz-print').addEventListener('click', function () { CH.used('cheshbon_hatzaa', 'print'); window.print(); });
    $('hz-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('hz-name').value.trim(), m = $('hz-fmsg');
      if (!name) { m.textContent = 'Type your full name, so the office knows who approved.'; $('hz-name').focus(); return; }
      var text = 'Hello, this is ' + name + ' and I approve the price quote' + (q.no ? ' number ' + q.no : '') + (q.cl && q.cl !== name ? ' (' + q.cl + ')' : '') + ': ' + HZ.summary(q) + '.';
      if (conn) {
        m.textContent = 'Sending the approval…';
        T.call(conn.u, { a: 'qOk', q: conn.q, name: name }).then(function (r) {
          if (!r.ok) { m.textContent = T.err(r.err); return; }
          m.textContent = ''; done(r.approved, r.by); CH.used('cheshbon_hatzaa', 'approve');
        }).catch(function () { m.textContent = 'The approval was not sent. Try again in a minute.'; });
        return;
      }
      if (/^#?demo/.test(h)) { done(new Date().toISOString(), name); m.textContent = 'This is a sample, so nothing was sent.'; return; }
      var ph = phoneWa(q.ph); CH.used('cheshbon_hatzaa', 'approve_wa');
      done(new Date().toISOString(), name);
      if (ph) location.href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent(text);
      else { CH.copy(text, m); m.textContent = 'The approval was copied. Send it to the office in a message.'; }
    });
  })();

  // =================== הבונה, בחדר של רואה החשבון ===================
  var bld = $('hz-build');
  if (!bld) return;
  var SKEY = 'hatzaa-set';
  var CAT = [
    { k: 'livui', n: 'Ongoing support for a licensed business', u: 'm', d: 'Ongoing bookkeeping\nVAT reports and income tax advances\nBituach Leumi reports\nAnswers to questions during the year' },
    { k: 'patur', n: 'Ongoing support for an exempt dealer', u: 'm', d: 'Income tax and Bituach Leumi advances\nAnnual turnover declaration for VAT\nAnswers to questions during the year' },
    { k: 'doch', n: 'Annual income tax return (business owner)', u: 'y', d: 'Preparing and filing the annual return\nProfit and loss report\nChecking all credits and deductions' },
    { k: 'sachir', n: 'Annual return or tax refund for an employee', u: 'y', d: 'Checking eligibility for a tax refund\nPreparing and filing the return\nFollow-up until the refund arrives' },
    { k: 'hon', n: 'Capital declaration', u: '1', d: 'Preparing and filing the capital declaration\nDealing with the tax assessor' },
    { k: 'ptiha', n: 'Opening a business file', u: '1', d: 'Registration with VAT, income tax and Bituach Leumi\nShort guidance on issuing invoices' },
    { k: 'sachar', n: 'Employee pay slips', u: 'm', d: 'Monthly pay slip\nForm 102 report to Bituach Leumi and income tax\nForm 106 at year-end' },
    { k: 'sgira', n: 'Closing a file', u: '1', d: 'Closing the file with VAT, income tax and Bituach Leumi\nClosing report' },
    { k: 'shaa', n: 'Consultation or representation before the authorities', u: 'h', d: 'Meeting, call or representation before the tax assessor' }
  ];
  var DEF = { o: '', sig: '', ph: '', em: '', c: '', vat: 'inc', vd: 30, n: 0, intro: HZ.DEMO.intro, terms: HZ.DEMO.terms, portal: 1, cat: CAT.map(function (c) { return { k: c.k, n: c.n, u: c.u, d: c.d, p: '', on: 0 }; }) };
  var st = CH.load(SKEY, null) || JSON.parse(JSON.stringify(DEF));
  var room = CH.load('tik-cheder', null), ver = 0, brand = {}, last = { h: '', link: '' };
  if (!st.o && room && room.office) st.o = room.office;
  if (!st.sig) st.sig = st.o;

  function isPartner() { try { return /^\d{3}-?\d{5}$/.test((localStorage.getItem('kelim-partner') || '').replace(/\s/g, '')); } catch (e) { return false; } }
  function save() { CH.save(SKEY, st); }
  function no() { return new Date().getFullYear() + '-' + ('00' + ((st.n || 0) + 1)).slice(-3); }
  function quote() {
    return { v: 1, no: $('hz-no').value.trim() || no(), dt: CH.iso(new Date()), vd: +st.vd || 0, o: st.o, sig: st.sig, ph: st.ph, em: st.em, c: brand.color || st.c || '', cl: $('hz-cl').value.trim(), vat: st.vat, portal: st.portal ? 1 : 0, intro: st.intro, terms: st.terms,
      it: st.cat.filter(function (c) { return c.on && c.n; }).map(function (c) { return { n: c.n, p: +String(c.p).replace(/[^\d.]/g, '') || 0, u: c.u, d: c.d }; }) };
  }

  function rows() {
    $('hz-cat').innerHTML = st.cat.map(function (c, i) {
      return '<div class="hz-row' + (c.on ? ' is-on' : '') + '"><label class="hz-on"><input type="checkbox" data-i="' + i + '" data-f="on"' + (c.on ? ' checked' : '') + '><span class="sr">Include</span></label>' +
        '<input class="hz-n" type="text" maxlength="70" data-i="' + i + '" data-f="n" value="' + esc(c.n) + '" aria-label="Service name">' +
        '<input class="hz-pr" type="text" inputmode="decimal" dir="ltr" maxlength="8" data-i="' + i + '" data-f="p" value="' + esc(c.p) + '" placeholder="0 = included" aria-label="Price in shekels">' +
        '<select data-i="' + i + '" data-f="u" aria-label="Per">' + Object.keys(U).map(function (k) { return '<option value="' + k + '"' + (c.u === k ? ' selected' : '') + '>' + U[k] + '</option>'; }).join('') + '</select>' +
        '<details class="hz-more"' + (c.on ? '' : '') + '><summary>What’s included</summary><textarea data-i="' + i + '" data-f="d" rows="4" aria-label="What is included, one line per item">' + esc(c.d) + '</textarea>' +
        '<button class="btn btn-line btn-sm" type="button" data-del="' + i + '">Delete the service</button></details></div>';
    }).join('');
  }
  function preview() { $('hz-prev').innerHTML = HZ.render(quote(), brand); $('hz-sum').textContent = HZ.summary(quote()) || 'Choose at least one service'; }
  function fill() {
    ['o', 'sig', 'ph', 'em', 'intro', 'terms', 'vd'].forEach(function (k) { $('hz-' + k).value = st[k] == null ? '' : st[k]; });
    $('hz-vat').value = st.vat; $('hz-portal').checked = !!st.portal; $('hz-no').placeholder = no();
    rows(); preview();
  }

  bld.addEventListener('input', function (e) {
    var el = e.target, i = el.getAttribute('data-i');
    if (i != null) { var c = st.cat[+i], f = el.getAttribute('data-f'); c[f] = el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.value; if (f === 'on') el.closest('.hz-row').classList.toggle('is-on', !!c.on); }
    else if (el.id && /^hz-(o|sig|ph|em|intro|terms|vd)$/.test(el.id)) st[el.id.slice(3)] = el.value;
    else if (el.id === 'hz-vat') st.vat = el.value;
    else if (el.id === 'hz-portal') st.portal = el.checked ? 1 : 0;
    save(); preview();
  });
  bld.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { st.cat.splice(+b.getAttribute('data-del'), 1); save(); rows(); preview(); }
    else if (b.id === 'hz-addrow') { st.cat.push({ k: 'x' + Date.now(), n: '', u: 'm', d: '', p: '', on: 1 }); save(); rows(); var ins = $('hz-cat').querySelectorAll('.hz-n'); ins[ins.length - 1].focus(); }
    else if (b.id === 'hz-reset') { if (confirm('Restore the default list of services? The prices you typed will be erased.')) { st.cat = JSON.parse(JSON.stringify(DEF.cat)); save(); rows(); preview(); } }
    else if (b.id === 'hz-wa') send('wa');
    else if (b.id === 'hz-copy') send('copy');
    else if (b.id === 'hz-pdf') send('pdf');
    else if (b.id === 'hz-list-r') list();
  });

  // יצירת הקישור: בגיליון של המשרד (גרסה 5) או כולו בתוך הקישור
  function link(q) {
    var h = JSON.stringify(q);
    if (last.h === h) return Promise.resolve(last.link);
    if (room && ver >= 5 && window.TIK) {
      return window.TIK.call(room.u, { a: 'mQuote', key: room.key, data: h, no: q.no, client: q.cl, month: HZ.totals(q).m, year: HZ.totals(q).year }).then(function (r) {
        if (!r.ok) throw new Error(r.err);
        last = { h: h, link: HZ.PAGE + '#u=' + encodeURIComponent(room.u) + '&q=' + r.q }; return last.link;
      });
    }
    last = { h: h, link: HZ.PAGE + '#d=' + HZ.pack(q) }; return Promise.resolve(last.link);
  }
  function copyRaw(text) { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); }
  function send(how) {
    var q = quote(), m = $('hz-smsg');
    if (!q.it.length) { m.textContent = 'Choose at least one service.'; return; }
    if (!q.cl) { m.textContent = 'Type the client’s name.'; $('hz-cl').focus(); return; }
    m.textContent = 'Preparing the link…';
    link(q).then(function (L) {
      if (!$('hz-no').value.trim()) { st.n = (st.n || 0) + 1; save(); $('hz-no').value = q.no; }
      CH.used('cheshbon_hatzaa', 'send_' + how);
      if (how === 'pdf') { m.textContent = ''; window.open(L.replace('#', '#p=1&'), '_blank', 'noopener'); return; }
      var text = 'Hello ' + q.cl + ',\nAttached is the price quote' + (q.no ? ' number ' + q.no : '') + ' from ' + (q.o || 'the office') + ': ' + HZ.summary(q) + '.\n\nAll the details, and one-click approval:\n' + L + '\n\n' + (q.sig || q.o || '');
      if (how === 'wa') { m.textContent = ''; location.href = 'https://wa.me/?text=' + encodeURIComponent(text); }
      else { copyRaw(text); m.textContent = 'The message with the link was copied ✓ You can paste it into an email or WhatsApp.'; }
      setTimeout(list, 1500);
    }).catch(function () { m.textContent = 'Could not save the quote to the spreadsheet. Try again in a minute.'; });
  }

  function list() {
    var box = $('hz-list');
    if (!room || ver < 5) { box.innerHTML = ''; return; }
    window.TIK.call(room.u, { a: 'mQuotes', key: room.key }).then(function (r) {
      if (!r.ok || !r.quotes.length) { box.innerHTML = ''; return; }
      box.innerHTML = '<h3>Quotes you sent</h3><div class="tbl-wrap"><table><thead><tr><th>Client</th><th>Number</th><th>Monthly</th><th>Yearly</th><th>Status</th></tr></thead><tbody>' + r.quotes.slice(0, 50).map(function (x) {
        var stt = x.approved ? '<b class="hz-yes">✓ Approved' + (x.by ? ' (' + esc(x.by) + ')' : '') + '</b>' : x.seen ? 'Viewed ' + CH.heDate(new Date(x.seen)) : 'Sent';
        return '<tr><td>' + esc(x.client) + '</td><td>' + esc(x.no) + '</td><td class="n">' + (x.month ? HZ.nis(x.month) : '') + '</td><td class="n">' + (x.year ? HZ.nis(x.year) : '') + '</td><td>' + stt + '</td></tr>';
      }).join('') + '</tbody></table></div><button class="btn btn-line btn-sm" type="button" id="hz-list-r">Refresh</button>';
    }).catch(function () {});
  }

  function gate() {
    var on = isPartner();
    $('hz-tool').hidden = !on; $('hz-teaser').hidden = on;
    if (!on) return;
    room = CH.load('tik-cheder', null);
    $('hz-mode').textContent = room ? 'Connected to the room: when you create a link, the quote is saved in the office spreadsheet, and the client’s approval is recorded there and emailed to you.' : 'Without a connected room, the whole quote is inside the link, and the client approves on WhatsApp to the office phone.';
    if (room && window.TIK) window.TIK.call(room.u, { a: 'mInfo', key: room.key }).then(function (r) {
      if (!r.ok) return;
      ver = r.ver || 1; brand = r.brand || {};
      if (!st.o && r.office) { st.o = st.sig = r.office; save(); fill(); } else preview();
      $('hz-mode').textContent = ver >= 5 ? 'Connected to the room ✓ Every quote is saved in the "הצעות מחיר" sheet in the office’s Drive. Here you see when the client opened and approved it, and you get an email on approval.' : 'For approvals to be recorded in the spreadsheet, update the Google code to version 5 (instructions in the room above). Until then the client approves on WhatsApp.';
      list();
    }).catch(function () {});
  }
  var pc = $('cd-pcode'); if (pc) pc.addEventListener('input', function () { setTimeout(gate, 50); });
  fill(); gate();
})();
