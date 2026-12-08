// לוח המספרים הפרטי של גילעד (/kelim/shiduchim/luach/). הסוד נשמר במכשיר בלבד (sh-admin) ונשלח בכותרת X-Admin.
(function () {
  'use strict';
  var API = 'https://shiduchim.gilad4049.workers.dev';
  function $(id) { return document.getElementById(id); }
  function el(tag, text) { var n = document.createElement(tag); if (text != null) n.textContent = text; return n; }
  var key = '';
  try {
    var m = location.hash.match(/[#&]k=([0-9A-Za-z_-]{12,80})/);
    if (m) { localStorage.setItem('sh-admin', m[1]); history.replaceState(null, '', location.pathname); }
    key = localStorage.getItem('sh-admin') || '';
  } catch (e) {}
  var msg = $('lu-msg');
  if (!key) { msg.textContent = 'הדף נפתח רק עם הקישור הפרטי של גילעד.'; return; }
  function big(box, items) {
    box.textContent = '';
    items.forEach(function (it) { var d = el('div'); d.appendChild(el('b', String(it[1]))); d.appendChild(el('span', it[0])); box.appendChild(d); });
  }
  function tab(t, head, rows) {
    t.textContent = '';
    var h = el('tr'); head.forEach(function (x) { h.appendChild(el('th', x)); }); t.appendChild(h);
    rows.forEach(function (r) { var tr = el('tr'); r.forEach(function (x) { tr.appendChild(el('td', String(x))); }); t.appendChild(tr); });
  }
  fetch(API + '/stats', { headers: { 'X-Admin': key }, cache: 'no-store' }).then(function (r) {
    if (r.status === 401) { msg.textContent = 'המפתח לא מתאים. פתחו שוב את הקישור הפרטי.'; try { localStorage.removeItem('sh-admin'); } catch (e) {} throw 0; }
    return r.json();
  }).then(function (j) {
    msg.hidden = true; $('lu-body').hidden = false;
    var t = j.totals;
    var m = j.minuf || {};
    tab($('lu-minuf'), ['מה נספר', 'השבוע', 'שבוע קודם', 'סה"כ'], [['נרשמים', 'join'], ['שיתופים', 'share_click'], ['הרשמות מקישור אישי', 'invite_join'], ['לחיצות שותף', 'shutaf_click'], ['לחיצות הקדשה', 'hakdasha_click'], ['מעבר לכלי אירועים', 'chupa_click'], ['חזרה מהמייל', 'mail_back']].map(function (r) {
      var x = m[r[1]] || { week: 0, prev: 0, all: 0 }; return [r[0], x.week, x.prev, x.all];
    }));
    big($('lu-cards'), [['כרטיסים היום', t.card_built.today], ['כרטיסים השבוע', t.card_built.week], ['כרטיסים סה"כ', t.card_built.all]]);
    var g = {}; j.gender.forEach(function (x) { g[x.gender] = x.n; });
    big($('lu-join'), [['במאגר (פותחים ב-20)', j.waitlist], ['הצטרפו היום', t.join.today], ['נשים · גברים', (g.f || 0) + ' · ' + (g.m || 0)]]);
    big($('lu-meet'), [['פגישה ראשונה', t.meet_first.all], ['ממשיכים', t.meet_continue.all], ['התארסו', t.engaged.all]]);
    var src = {};
    j.bySrc.forEach(function (r) { var k = r.src || '(ישיר)'; src[k] = src[k] || { card_built: 0, join: 0 }; src[k][r.type] = r.n; });
    tab($('lu-src'), ['מקור', 'כרטיסים', 'הצטרפו'], Object.keys(src).sort(function (a, b) { return src[b].card_built + src[b].join - src[a].card_built - src[a].join; }).map(function (k) { return [k, src[k].card_built, src[k].join]; }));
    var days = {};
    j.byDay.forEach(function (r) { days[r.day] = days[r.day] || {}; days[r.day][r.type] = r.n; });
    tab($('lu-days'), ['יום', 'כרטיסים', 'הצטרפו', 'שיתופים'], Object.keys(days).sort().reverse().map(function (d) { return [d, days[d].card_built || 0, days[d].join || 0, days[d].share_click || 0]; }));
    var who = [['ברשימה', j.waitlist], ['מסומנים תפוסים', j.taken], ['הצטרפו דרך הזמנה', t.invite_join.all], ['לחיצות שיתוף', t.share_click.all]];
    j.gender.forEach(function (g) { who.push([g.gender === 'm' ? 'גברים' : 'נשים', g.n]); });
    j.area.forEach(function (a) { who.push(['אזור: ' + a.area, a.n]); });
    tab($('lu-who'), ['נתון', 'כמות'], who);
    $('lu-extra').textContent = 'בקשות הקדשה: ' + (j.hakdasha.length ? j.hakdasha.map(function (h) { return h.status + ' ' + h.n; }).join(', ') : 'אין עדיין') + '. מזמינים מובילים (3 אותיות ראשונות של הקוד): ' + (j.topInviters.length ? j.topInviters.map(function (x) { return x.c + '… ' + x.n; }).join(', ') : 'אין עדיין') + '.';
  }).catch(function (e) { if (e !== 0) msg.textContent = 'אין חיבור לשרת כרגע.'; });
})();
