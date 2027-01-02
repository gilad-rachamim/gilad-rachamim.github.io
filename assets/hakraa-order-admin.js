/* ניהול הזמנות ההקראה. המפתח מגיע פעם אחת אחרי # בכתובת (לא נשלח לשרת של האתר) ונשמר במכשיר. */
(function () {
  'use strict';
  var root = document.getElementById('ha');
  if (!root) return;
  var API = window.HAKRAA_ORDER_API || 'https://kelim-hakraa-order.gilad4049.workers.dev';
  var KEY = 'kelim-hakraa-admin';
  var $ = function (id) { return document.getElementById(id); };
  var key = '';
  try {
    if (location.hash.length > 1) { localStorage.setItem(KEY, location.hash.slice(1)); history.replaceState(null, '', location.pathname); }
    key = localStorage.getItem(KEY) || '';
  } catch (e) { key = location.hash.slice(1); }

  function call(path, body) {
    return fetch(API + path, { method: body ? 'POST' : 'GET', headers: { 'X-Admin-Key': key }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(12000) })
      .catch(function () { throw new Error('אין חיבור לשרת. בדקו את האינטרנט ולחצו "לרענן".'); })
      .then(function (r) {
        return r.json().catch(function () { throw new Error('אין חיבור לשרת (אולי הסינון חוסם אותו).'); }).then(function (j) {
          if (r.status === 403) $('ha-login').hidden = false;
          if (!r.ok) throw new Error(j.error || 'שגיאה');
          return j;
        });
      });
  }
  function el(tag, txt, cls) { var e = document.createElement(tag); if (txt) e.textContent = txt; if (cls) e.className = cls; return e; }
  function btn(txt, fn, cls) { var b = el('button', txt, 'btn btn-sm ' + (cls || 'btn-line')); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function say(t) { $('ha-msg').textContent = t; }
  function act(no, what, extra) {
    var body = { no: no, do: what };
    for (var k in extra) body[k] = extra[k];
    call('/admin/act', body).then(function (j) {
      if (j.code) window.prompt('הקוד החדש של הלקוח (העתיקו ושלחו לו):', j.code);
      load();
    }).catch(function (e) { say(e.message); });
  }

  var LABEL = { new: 'ממתינה לאישור', approved: 'אושרה – להפיק', done: 'נסגרה', rejected: 'נדחתה' };
  var KIND = { page: 'לפי עמוד', package: 'חבילה', balance: 'מהחבילה' };
  var USE = { private: 'פרטי', content: 'תוכן', commercial: 'עסקי' };
  function card(o) {
    var c = el('li', '', 'ho-order');
    c.appendChild(el('b', '#' + o.no + ' · ' + KIND[o.kind] + ' · ' + LABEL[o.status] + (o.title ? ' · ' + o.title : '')));
    c.appendChild(el('span', o.name + ' · ' + o.pages + ' עמ׳ (' + o.words + ' מילים, ' + o.free + ' חינם) · ' + o.price + ' ₪ · ' + (o.paid ? 'שולם' : 'לא שולם') + ' · ' + USE[o.use]));
    c.appendChild(el('span', new Date(o.created).toLocaleString('he-IL') + (o.partner ? ' · שותף' : o.ask_partner ? ' · ביקש מחיר שותף' : '') +
      (o.ask_coupon ? ' · ביקש קופון' : '') + (o.ask_video ? ' · ביקש סרטון' : '') + (o.balance ? ' · יתרה ' + o.balance : '')));
    if (o.phone) {
      var a = el('a', 'ווטסאפ ' + o.phone);
      a.href = 'https://wa.me/' + o.phone.replace(/^0/, '972'); a.target = '_blank'; a.rel = 'noopener';
      c.appendChild(a);
    }
    var row = el('div', '', 'ha-row'), pre = el('pre', '', 'ha-text');
    pre.hidden = true;
    if (o.len) {
      row.appendChild(btn('להציג טקסט', function () {
        call('/admin/text?no=' + o.no).then(function (j) { pre.textContent = j.text; pre.hidden = false; }).catch(function (e) { say(e.message); });
      }));
      row.appendChild(btn('להוריד טקסט', function () {
        call('/admin/text?no=' + o.no).then(function (j) {
          var u = URL.createObjectURL(new Blob([j.text], { type: 'text/plain;charset=utf-8' })), l = el('a');
          l.href = u; l.download = 'hazmana-' + o.no + '.txt'; document.body.appendChild(l); l.click(); l.remove();
          setTimeout(function () { URL.revokeObjectURL(u); }, 5000);
        }).catch(function (e) { say(e.message); });
      }));
    }
    if (o.status === 'new') row.appendChild(btn('✓ לאשר טקסט', function () { act(o.no, 'approve'); }, 'btn-gold'));
    if (o.status !== 'rejected' && o.status !== 'done') row.appendChild(btn('✗ לדחות', function () {
      var r = window.prompt('סיבה (הלקוח יראה):', '');
      if (r !== null) act(o.no, 'reject', { reason: r });
    }));
    if (!o.paid && o.price > 0) {
      row.appendChild(btn('שולם בביט', function () { if (window.confirm('לסמן שהגיעו ' + o.price + ' ₪ בהזמנה ' + o.no + '?')) act(o.no, 'paid'); }, 'btn-gold'));
      row.appendChild(btn('לשנות מחיר', function () { var p = window.prompt('מחיר חדש בשקלים:', o.price); if (p) act(o.no, 'price', { price: p }); }));
    }
    if (o.status === 'approved' || o.status === 'done' && o.kind !== 'package') row.appendChild(btn('להדביק קישור הורדה', function () {
      var u = window.prompt('קישור להורדה (https://…):', o.url || '');
      if (u) act(o.no, 'url', { url: u });
    }, 'btn-gold'));
    if (o.status === 'approved' || o.status === 'done' && o.kind !== 'package') row.appendChild(btn('להדביק קישור כתוביות', function () {
      var u = window.prompt('קישור לקובץ SRT (https://…):', o.srt || '');
      if (u !== null) act(o.no, 'srt', { url: u });
    }));
    if (o.status === 'approved' || o.status === 'done' && o.kind !== 'package') {
      row.appendChild(btn('⬆ להעלות קבצים (MP3, SRT, MP4)', function () { pick(o.no); }, 'btn-gold'));
      if (o.url && o.token && o.url.indexOf('/m/' + o.token + '/') > 0) {
        var pl = el('a', 'לנגן'); pl.href = o.url.replace('/m/' + o.token + '/a.mp3', '/p/' + o.token); pl.target = '_blank'; pl.rel = 'noopener';
        row.appendChild(pl);
      }
    }
    if (o.fixes) {
      c.appendChild(el('span', '✏️ תיקונים: ' + JSON.parse(o.fixes).map(function (p) { return p.join(' = '); }).join(' · ') + (o.redo ? ' (בהפקה מחדש)' : '')));
      if (!o.redo) row.appendChild(btn('↻ להפיק מחדש עם התיקונים', function () { act(o.no, 'redo'); }, 'btn-gold'));
    }
    row.appendChild(btn(o.partner ? 'לבטל שותף' : 'לסמן כשותף', function () { act(o.no, 'partner', { on: !o.partner }); }));
    row.appendChild(btn('יתרה', function () { var n = window.prompt('יתרת עמודים:', o.balance); if (n !== null && n !== '') act(o.no, 'balance', { balance: n }); }));
    row.appendChild(btn('קוד חדש', function () { if (window.confirm('להחליף את הקוד? הקוד הישן יפסיק לעבוד.')) act(o.no, 'newcode'); }));
    row.appendChild(btn('למחוק פרטים', function () { if (window.confirm('למחוק לצמיתות את הטקסט, השם והטלפון של הזמנה ' + o.no + '?')) act(o.no, 'delete'); }));
    c.appendChild(row); c.appendChild(pre);
    return c;
  }

  function pick(no) {
    var i = el('input'); i.type = 'file'; i.multiple = true; i.accept = '.mp3,.srt,.mp4';
    i.addEventListener('change', function () {
      // השמע ראשון: הוא סוגר את ההזמנה
      var files = Array.prototype.slice.call(i.files).sort(function (a) { return /\.mp3$/i.test(a.name) ? -1 : 1; });
      files.reduce(function (p, f) {
        var type = f.name.split('.').pop().toLowerCase();
        return p.then(function () {
          say('מעלה ' + f.name + '…');
          return fetch(API + '/admin/upload?no=' + no + '&type=' + type, { method: 'PUT', headers: { 'X-Admin-Key': key }, body: f })
            .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'שגיאה'); }); });
        });
      }, Promise.resolve()).then(load).catch(function (e) { say(e.message); });
    });
    i.click();
  }

  function load() {
    if (!key) { $('ha-login').hidden = false; return; }
    say('טוען…');
    call('/admin/list' + ($('ha-all').checked ? '?all=1' : '')).then(function (j) {
      $('ha-login').hidden = true;
      var ul = $('ha-list');
      ul.textContent = '';
      j.items.forEach(function (o) { ul.appendChild(card(o)); });
      say(j.items.length ? j.items.length + ' הזמנות' : 'אין הזמנות פתוחות');
    }).catch(function (e) { say(e.message); });
  }
  $('ha-login').addEventListener('submit', function (ev) {
    ev.preventDefault();
    key = $('ha-key').value.trim();
    try { localStorage.setItem(KEY, key); } catch (e) {}
    load();
  });
  $('ha-reload').addEventListener('click', load);
  $('ha-all').addEventListener('change', load);
  load();
})();
