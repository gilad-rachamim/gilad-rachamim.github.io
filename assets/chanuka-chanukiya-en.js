// חנוכייה משותפת בקישור: פותחים חנוכייה (לעילוי נשמה, לרפואה, של קהילה...), שולחים קישור,
// וכל מי שנכנס מדליק נר עם הקדשה. השרת: tools/chanuka-worker (Cloudflare, נמחק לבד אחרי 90 יום).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('chk-app')) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? 'http://127.0.0.1:8789' : 'https://kodesh-chanuka.gilad4049.workers.dev';
  var VER = 1;   // גרסת השרת: הבקשות מופיעות רק משרת v2 ומעלה
  // בקשות מתחת לחנוכייה: [עם שם, בלי שם]
  var KIND = {
    refua: ['For the recovery of', 'For a full recovery'], zivug: ['To find a good match for', 'To find a good match'], parnasa: ['For a good livelihood for', 'For a good livelihood'],
    banim: ['For the blessing of children for', 'For the blessing of children'], shalom: ['For peace at home for', 'For peace at home'], yeshua: ['For salvation for', 'For salvation'],
    hatzlacha: ['For the success of', 'For success'], other: ['A request for', 'A request']
  };
  // שם ה' נכתב ה׳; מילים פוגעניות ופרטי קשר נחסמים (אותה רשימה כמו בשרת)
  function holyName(s) { return s.replace(/י[\s'"׳״-]*ה[\s'"׳״-]*ו[\s'"׳״-]*ה/g, 'ה׳').replace(/אלוהים/g, 'אלוקים'); }
  var BAD_SUB = ['שרמוט', 'זונה', 'כוסאמ', 'כוס אמ', 'כוסעמ', 'מניאק', 'קוקסינ', 'בןזונה', 'ימח שמ', 'מוות ל', 'שימות', 'שתמות', 'נאצי', 'fuck', 'shit', 'bitch', 'cunt', 'porn', 'dick', 'whore', 'slut', 'nigg', 'פורנו', 'סקס'];
  var BAD_WORD = /(^|[^א-ת])[והשלבכמ]?(זין|חרא|זבל|דפוק|מפגר|אידיוט|טמבל|כלב|חזיר|לעזאזל|תמות)([^א-ת]|$)/;
  function badWords(s) { var t = s.toLowerCase(); return BAD_SUB.some(function (w) { return t.indexOf(w) >= 0; }) || BAD_WORD.test(t); }
  function contactInfo(s) { return /\d[\d\s-]{6,}\d/.test(s) || /https?:|www\.|\.com|\.co\.il|@/i.test(s); }
  function reqTitle(k, who) { var a = KIND[k] || KIND.other; return who ? (/(^|\s)ל$/.test(a[0]) ? a[0] + who : a[0] + ' ' + who) : a[1]; }
  var PHR = { niftar: 'in memory of', refua: 'for the recovery of', hatzlacha: 'for the success of', zivug: 'for a good match for', zchut: 'in the merit of' };
  var store = {
    get: function (k) { try { return localStorage.getItem('chk-' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('chk-' + k, v); } catch (e) {} }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tok() { var t = store.get('t'); if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('t', t); } return t; }
  function api(path, body) {
    return fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'Error'); return d; }); });
  }
  function ded(p, pt, who) {
    if (!who) return '';
    var ph = p === 'other' ? pt : PHR[p] || '';
    return ph ? (/(^|\s)ל$/.test(ph) ? ph + who : ph + ' ' + who) : who;
  }
  function title(m) {
    if (m.p === 'kehila') return m.n;
    return 'Menorah ' + ded(m.p, m.pt, m.n + (m.par ? (m.bb === 'בת' ? ' daughter of ' : ' son of ') + m.par : ''));
  }
  function menorah(n) {
    var lit = Math.min(8, n), h = '<div class="cn-menorah" aria-hidden="true">';
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (i <= lit ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }
  function purposeFields(pre) {
    return '<div class="field"><label for="' + pre + '-p">Dedication</label><select id="' + pre + '-p">' +
      (pre === 'nw' ? '<option value="kehila">Menorah of a community / family / group</option>' : '<option value="">No dedication – just light</option>') +
      '<option value="niftar">In memory of</option><option value="refua">For the recovery of</option><option value="hatzlacha">For the success of</option><option value="zivug">For a good match for</option><option value="zchut">In the merit of</option><option value="other">Other (write it)</option></select></div>' +
      '<div class="field" id="' + pre + '-pt-w" hidden><label for="' + pre + '-pt">Dedication wording</label><input id="' + pre + '-pt" maxlength="30" placeholder="for soldiers’ safety and for"></div>' +
      '<div class="chk-row" id="' + pre + '-who"><div class="field"><label for="' + pre + '-n" id="' + pre + '-n-l">Name</label><input id="' + pre + '-n" maxlength="50"></div>' +
      '<div class="field chk-bb" id="' + pre + '-bb-w"><label for="' + pre + '-bb">Son / daughter</label><select id="' + pre + '-bb"><option value="בן">son of</option><option value="בת">daughter of</option></select></div>' +
      '<div class="field" id="' + pre + '-par-w"><label for="' + pre + '-par">Mother’s / father’s name <span class="opt">(optional)</span></label><input id="' + pre + '-par" maxlength="40"></div></div>';
  }
  function wirePurpose(pre) {
    function upd() {
      var p = $(pre + '-p').value;
      $(pre + '-pt-w').hidden = p !== 'other';
      $(pre + '-who').hidden = pre !== 'nw' && !p;
      var kehila = p === 'kehila';
      $(pre + '-bb-w').hidden = kehila; $(pre + '-par-w').hidden = kehila;
      $(pre + '-n-l').textContent = kehila ? 'Menorah name' : 'Name';
      $(pre + '-n').placeholder = kehila ? 'Ohel Moshe Synagogue menorah' : '';
    }
    $(pre + '-p').onchange = upd; upd();
  }

  // ---------- פתיחת חנוכייה ----------
  function newForm() {
    var mine = []; try { mine = JSON.parse(store.get('mine') || '[]'); } catch (e) {}
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(3) + '<h2>Open a shared menorah</h2><p class="cn-sm">Fill in the details, get a link and send it to family and friends. Everyone who enters lights a candle.</p></div>' +
      '<form class="k-form chk-form" id="nw" novalidate>' + purposeFields('nw') +
      '<div class="field"><label for="nw-x">A few words <span class="opt">(optional)</span></label><textarea id="nw-x" rows="2" maxlength="200" placeholder="Dad loved Chanukah. Let’s light in his memory."></textarea></div>' +
      '<div class="field"><label for="nw-cr">Opened by <span class="opt">(optional)</span></label><input id="nw-cr" maxlength="40" placeholder="The Cohen family"></div>' +
      '<button class="btn btn-gold" type="submit">Open the menorah</button><p class="chk-err" id="nw-err" role="alert"></p></form>' +
      '<p class="cn-note">Just want to light a candle? <a href="?h=kn7cgpdj">Light one on the Kli Kodesh menorah, open to everyone</a>.</p>' +
      (mine.length ? '<h3 class="chk-h3">Menorahs I opened on this phone</h3><ul class="chk-mine">' + mine.map(function (x) { return '<li><a href="?h=' + esc(x[0]) + '">' + esc(x[1]) + '</a></li>'; }).join('') + '</ul>' : '');
    wirePurpose('nw');
    $('nw').onsubmit = function (e) {
      e.preventDefault();
      var m = { p: $('nw-p').value, pt: $('nw-pt').value, n: $('nw-n').value.trim(), bb: $('nw-bb').value, par: $('nw-par').value, x: $('nw-x').value, cr: $('nw-cr').value };
      if (!m.n) { $('nw-err').textContent = m.p === 'kehila' ? 'Write a name for the menorah.' : 'Write the name.'; return; }
      $('nw-err').textContent = 'Opening…';
      api('/h', { m: m }).then(function (d) {
        store.set('a-' + d.id, d.a);
        mine.unshift([d.id, title(m)]); store.set('mine', JSON.stringify(mine.slice(0, 20)));
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'add' });
        location.href = '?h=' + d.id + '&new=1';
      }).catch(function (er) { $('nw-err').textContent = er.message; });
    };
  }

  // ---------- חנוכייה פתוחה ----------
  var H = null, ADMIN = null;
  function show(id) {
    // קישור ניהול (#a=...) – שומר את המפתח בטלפון הזה ומוחק אותו מהכתובת
    var ha = /#a=([a-z0-9]{14})$/.exec(location.hash);
    if (ha) { store.set('a-' + id, ha[1]); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    ADMIN = store.get('a-' + id);
    $('chk-app').innerHTML = '<p class="cn-sm">Loading the menorah…</p>';
    api('/h/' + id).then(function (s) { H = s; draw(); }).catch(function (er) {
      $('chk-app').innerHTML = '<div class="cn-box"><p>' + esc(er.message) + '</p><a class="btn btn-gold" href="./">Open a new menorah</a></div>';
    });
  }
  function shareUrl() { return (LOCAL ? location.origin + location.pathname + '?h=' : API + '/j/') + H.id; }
  function draw() {
    var m = H.m, isNew = /[?&]new=1/.test(location.search);
    var f = m.bb === 'בת', TO = { niftar: f ? ' for the elevation of her soul' : ' for the elevation of his soul', refua: f ? ' for her recovery' : ' for his recovery', hatzlacha: f ? ' for her success' : ' for his success', zchut: f ? ' in her merit' : ' in his merit' };
    var wa = title(m) + ' 🕎\n' + (m.x ? m.x + '\n' : '') + 'Come in and light a candle' + (TO[m.p] || '') + ' – every candle adds light:\n' + shareUrl();
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(H.n) +
      '<h2>' + esc(title(m)) + '</h2>' + (m.x ? '<p class="cn-sm">' + esc(m.x) + '</p>' : '') +
      '<p class="chk-cnt"><b>' + H.n + '</b> ' + (H.n === 1 ? 'candle lit' : 'candles lit') + '</p>' + (m.cr ? '<p class="cn-sm">Opened by: ' + esc(m.cr) + '</p>' : '') + '</div>' +
      (isNew ? '<p class="cn-note">Your menorah is open! Now send the link to family and friends.' + (ADMIN ? ' The menorah can be managed only from this phone.' : '') + '</p>' : '') +
      '<div class="actions"><a class="btn btn-gold" id="chk-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(wa) + '"><svg class="ic"><use href="#wa"/></svg> Send the link</a>' +
      '<button class="btn btn-line" type="button" id="chk-copy">Copy link</button></div>' +
      '<form class="k-form chk-form" id="lt" novalidate><h3 class="chk-h3">Light a candle</h3>' +
      '<div class="field"><label for="lt-w">Your name <span class="opt">(optional)</span></label><input id="lt-w" maxlength="40" value="' + esc(store.get('w') || '') + '"></div>' +
      purposeFields('lt') +
      '<div class="field"><label for="lt-x">A short blessing <span class="opt">(optional)</span></label><input id="lt-x" maxlength="100" placeholder="May there be great light"></div>' +
      '<button class="btn btn-gold" type="submit">🕯️ Light a candle</button><p class="chk-err" id="lt-err" role="alert"></p></form>' +
      (VER >= 2 ? bakashot() : '') +
      '<h3 class="chk-h3">Candles lit so far</h3><div class="chk-wall" id="chk-wall">' + wall() + '</div>' +
      (ADMIN ? '<details class="cn-d chk-adm"><summary>Manage (on this phone only)</summary><p class="cn-sm">Tapping “Hide” next to a candle removes it from the list. The menorah is deleted automatically after 90 days.</p><p class="cn-sm">To manage from another phone too: <button type="button" class="chk-hide" id="chk-alink">Copy management link</button> (do not share it!)</p><button class="btn btn-line btn-sm" type="button" id="chk-del">Delete the menorah now</button></details>' : '') +
      '<p class="note"><a href="./">Open a new menorah</a></p>';
    wirePurpose('lt');
    $('chk-copy').onclick = function () {
      var b = this; (navigator.clipboard ? navigator.clipboard.writeText(shareUrl()) : Promise.reject()).then(function () { b.textContent = 'Copied ✓'; }).catch(function () { prompt('The link:', shareUrl()); });
    };
    $('chk-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'wa' }); };
    $('lt').onsubmit = function (e) {
      e.preventDefault();
      var p = $('lt-p').value, b = { t: tok(), w: $('lt-w').value, p: p, pt: $('lt-pt').value, n: p ? $('lt-n').value.trim() : '', bb: $('lt-bb').value, par: $('lt-par').value, x: $('lt-x').value };
      if (p && !b.n) { $('lt-err').textContent = 'Write the name for the dedication, or choose “No dedication”.'; return; }
      store.set('w', b.w);
      $('lt-err').textContent = 'Lighting…';
      api('/h/' + H.id + '/light', b).then(function (d) {
        H = d.s; draw();
        var w = $('chk-wall'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'light' });
      }).catch(function (er) { $('lt-err').textContent = er.message; });
    };
    if (VER >= 2) wireBakashot();
    if (ADMIN) {
      [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
      });
      [].forEach.call(document.querySelectorAll('[data-hide]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hide', k: +x.getAttribute('data-hide') }).then(function (d) { H = d.s; draw(); }); };
      });
      $('chk-alink').onclick = function () {
        var u = location.origin + location.pathname + '?h=' + H.id + '#a=' + ADMIN, b = this;
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Copied ✓'; }).catch(function () { prompt('Management link:', u); });
      };
      $('chk-del').onclick = function () {
        if (!confirm('Delete the menorah and all its candles? This cannot be undone.')) return;
        api('/h/' + H.id + '/admin', { a: ADMIN, op: 'delete' }).then(function () { location.href = './'; });
      };
    }
  }
  // ---------- בקשות מתחת לחנוכייה ----------
  function bakashot() {
    var r = H.r || [];
    return '<section class="chk-bq" aria-labelledby="bq-h"><h3 class="chk-h3" id="bq-h">Requests under the menorah</h3>' +
      '<p class="cn-sm">Leave a short request under the menorah – for healing, a match, a livelihood. Everyone who enters can answer amen to it.</p>' +
      '<details class="cn-d" id="bq-d"' + (r.length ? '' : ' open') + '><summary>Leave a request</summary>' +
      '<form class="k-form" id="bq" novalidate>' +
      '<div class="field"><label for="bq-k">What is the request for</label><select id="bq-k">' +
      '<option value="refua">For healing</option><option value="zivug">For a good match</option><option value="parnasa">For a good livelihood</option>' +
      '<option value="banim">For the blessing of children</option><option value="shalom">For peace at home</option><option value="yeshua">For salvation</option>' +
      '<option value="hatzlacha">For success</option><option value="other">Another request</option></select></div>' +
      '<div class="chk-row"><div class="field"><label for="bq-n">First name <span class="opt">(optional)</span></label><input id="bq-n" maxlength="30" autocomplete="off"></div>' +
      '<div class="field"><label for="bq-bb">Son / daughter</label><select id="bq-bb"><option value="בן">son of</option><option value="בת">daughter of</option></select></div>' +
      '<div class="field"><label for="bq-par">Mother’s name <span class="opt">(optional)</span></label><input id="bq-par" maxlength="30" autocomplete="off"></div></div>' +
      '<div class="field"><label for="bq-x" id="bq-x-l">In your own words <span class="opt">(optional, up to 80 characters)</span></label><input id="bq-x" maxlength="80" placeholder="May they come home safe and sound"></div>' +
      '<p class="cn-sm chk-priv">No family name, phone or address. A first name and the mother’s name are enough.</p>' +
      '<button class="btn btn-gold" type="submit">Leave the request</button><p class="chk-err" id="bq-err" role="alert"></p></form></details>' +
      '<div class="chk-wall" id="bq-wall">' + reqWall() + '</div></section>';
  }
  function reqWall() {
    var r = H.r || [];
    if (!r.length) return '<p class="cn-sm">No requests yet. You can leave the first one.</p>';
    return (H.nr > r.length ? '<p class="cn-sm">' + H.nr + ' requests. Showing the latest ones.</p>' : '') + r.map(function (x) {
      // [k, סוג, שם, טקסט, זמן, אמן]
      var said = store.get('am-' + H.id + '-' + x[0]);
      return '<div class="chk-c chk-r"><div><b>' + esc(reqTitle(x[1], String(x[2] || '').replace(' בן ', ' son of ').replace(' בת ', ' daughter of '))) + '</b>' + (x[3] ? '<span class="bl">' + esc(x[3]) + '</span>' : '') + '</div>' +
        '<div class="chk-am"><button type="button" class="btn btn-line btn-sm" data-amen="' + x[0] + '"' + (said ? ' disabled' : '') + '>' + (said ? 'You said amen ✓' : 'Amen') + '</button>' +
        (x[5] ? '<small>' + x[5] + ' said amen</small>' : '') +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide-r="' + x[0] + '">Hide</button>' : '') + '</div></div>';
    }).join('');
  }
  function wireBakashot() {
    function upd() {
      var o = $('bq-k').value === 'other';
      $('bq-x-l').innerHTML = o ? 'The request in a few words <span class="opt">(up to 80 characters)</span>' : 'In your own words <span class="opt">(optional, up to 80 characters)</span>';
    }
    $('bq-k').onchange = upd; upd();
    $('bq').onsubmit = function (e) {
      e.preventDefault();
      var b = { t: tok(), k: $('bq-k').value, n: holyName($('bq-n').value.trim()), bb: $('bq-bb').value, par: holyName($('bq-par').value.trim()), x: holyName($('bq-x').value.trim()) };
      var all = b.n + ' ' + b.par + ' ' + b.x;
      if (b.k === 'other' && !b.x) { $('bq-err').textContent = 'Write the request in a few words.'; return; }
      if (badWords(all)) { $('bq-err').textContent = 'Please use clean language. This is a request under the menorah.'; return; }
      if (contactInfo(all)) { $('bq-err').textContent = 'No phone numbers or links – only a first name and the mother’s name.'; return; }
      $('bq-err').textContent = 'Saving…';
      api('/h/' + H.id + '/ask', b).then(function (d) {
        H = d.s; draw();
        var w = $('bq-h'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'bakasha' });
      }).catch(function (er) { $('bq-err').textContent = er.message; });
    };
    wireAmen();
  }
  function wireAmen() {
    [].forEach.call(document.querySelectorAll('[data-amen]'), function (x) {
      x.onclick = function () {
        var k = +x.getAttribute('data-amen');
        x.disabled = true;
        api('/h/' + H.id + '/amen', { t: tok(), k: k }).then(function (d) {
          store.set('am-' + H.id + '-' + k, '1');
          H = d.s;
          $('bq-wall').innerHTML = reqWall(); wireAmen(); wireHideR();
          if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'amen' });
        }).catch(function (er) { x.disabled = false; x.textContent = er.message; });
      };
    });
  }
  function wireHideR() {
    if (!ADMIN) return;
    [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
      x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
    });
  }
  function wall() {
    if (!H.c.length) return '<p class="cn-sm">No candles lit yet. Light the first one!</p>';
    return H.c.map(function (x) {
      // [k, מי, מטרה, ניסוח, שם, ברכה, זמן]
      var d = ded(x[2], x[3], String(x[4] || '').replace(' בן ', ' son of ').replace(' בת ', ' daughter of '));
      return '<div class="chk-c"><span class="fl" aria-hidden="true"></span><div><b>' + esc(x[1] || 'Candle') + '</b>' +
        (d ? '<span>' + esc(d) + '</span>' : '') + (x[5] ? '<span class="bl">' + esc(x[5]) + '</span>' : '') + '</div>' +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide="' + x[0] + '">Hide</button>' : '') + '</div>';
    }).join('');
  }

  // קודם בודקים שהשרת חי. אם לא – הודעה רגועה במקום שגיאה.
  var m = /[?&]h=([a-z0-9]{6,12})/.exec(location.search);
  var ctl = window.AbortController ? new AbortController() : null;
  if (ctl) setTimeout(function () { ctl.abort(); }, 8000);
  fetch(API + '/ping', ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (d) {
    if (!d || !d.ok) throw new Error('x');
    VER = +d.v || 1;
    if (m) show(m[1]); else newForm();
  }).catch(function () {
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(1) + '<h2>The shared menorah opens soon</h2><p class="cn-sm">We are getting it ready for the holiday. Meanwhile you can use the eight-candle board.</p></div>';
  });
})();
