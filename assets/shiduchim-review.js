// "קשר לחיים" – מצב הבודק (/kelim/shiduchim/review/): אותו ממשק של דף המאגר (shiduchim-daf.js) על כרטיסי הדגמה.
// מהשרת מגיעים רק קוד הכניסה וכרטיסי ההדגמה. כל הפעולות מדומות בזיכרון הדפדפן: בלי כתיבה למאגר ובלי מיילים.
// לא נוגע ב-'sh-me' של נרשם אמיתי. נטען לפני shiduchim-daf.js.
(function () {
  'use strict';
  var API = 'https://shiduchim.gilad4049.workers.dev';
  try { var o = localStorage.getItem('sh-api'); if (o && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = o; } catch (e) {}

  var all = [], pairs = {}, blocked = {}, nextPid = 1;
  var CONTACT = 'Sample contact: demo@example.com';

  function relOf(id) { return pairs[id] ? pairs[id].rel : ''; }
  function photoOf(c) { return c.photo === 'mutual' && relOf(c.id) === 'open' ? 'yes' : c.photo; }
  function find(id) { return all.filter(function (c) { return c.id === id && !blocked[c.id]; })[0]; }
  function byPid(pid) { return Object.keys(pairs).filter(function (id) { return pairs[id].pid === pid; })[0]; }

  var SIM = {
    '/browse': function (d) {
      var shown = all.filter(function (c) { return !blocked[c.id]; });
      var found = shown.filter(function (c) {
        var k = c.card;
        return k.age >= (Number(d.ageMin) || 0) && k.age <= (Number(d.ageMax) || 999)
          && (!d.areas || !d.areas.length || d.areas.indexOf(k.area) >= 0)
          && (!d.marital || !d.marital.length || d.marital.indexOf(k.status) >= 0);
      });
      return { ok: true, state: 'open', viewer: 'DEMO', total: shown.length, found: found.length, page: 0, more: false, limit: false,
        cards: found.map(function (c) { return { id: c.id, card: c.card, photo: photoOf(c), active: true, rel: relOf(c.id) }; }) };
    },
    '/propose': function (d) {
      if (!find(d.id)) return { error: 'notfound' };
      if (pairs[d.id]) return { error: 'exists' };
      pairs[d.id] = { pid: nextPid++, rel: 'sent' };
      return { ok: true };
    },
    '/answer': function (d) {
      var id = byPid(d.id);
      if (!id) return { error: 'notfound' };
      pairs[id].rel = d.yes ? 'open' : 'done';
      return { ok: true, rel: pairs[id].rel };
    },
    '/close': function (d) {
      var id = byPid(d.id);
      if (id) pairs[id].rel = 'done';
      return { ok: true };
    },
    '/mine': function () {
      var items = Object.keys(pairs).map(function (key) {
        var c = find(Number(key)), p = pairs[key];
        if (!c) return null;
        // בהדגמה הצד השני "מאשר" בקשה שנשלחה, כדי להראות את המסלול עד הסוף
        if (p.rel === 'sent' && p.seen) p.rel = 'open';
        p.seen = true;
        var item = { id: p.pid, who: c.id, rel: p.rel, paused: false };
        if (p.rel === 'done') item.name = c.card.name;
        else { item.card = c.card; item.photo = photoOf(c); if (p.rel === 'open') item.contact = CONTACT; }
        return item;
      }).filter(Boolean);
      return { ok: true, state: 'open', viewer: 'DEMO', items: items };
    },
    '/report': function () { return { ok: true }; },
    '/block': function (d) { blocked[d.id] = true; delete pairs[d.id]; return { ok: true }; },
    '/status': function () { return { ok: true }; }
  };

  window.shApi = function (path, data) {
    return Promise.resolve(SIM[path] ? SIM[path](data || {}) : { error: 'notfound' });
  };
  var SILHOUETTE = '<svg viewBox="0 0 100 100" width="100%" height="100%" role="img" aria-label="DEMO illustration, not a photo">'
    + '<circle cx="50" cy="38" r="18" fill="#94a3b8"/><path d="M16 96c2-24 16-34 34-34s32 10 34 34z" fill="#94a3b8"/></svg>';
  window.shDemo = { start: null, photo: function (holder) { holder.innerHTML = SILHOUETTE; } };

  function server(path, data) {
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); });
  }
  var form = document.getElementById('rv-form'), note = document.getElementById('rv-msg');
  function store(v) { try { if (v) sessionStorage.setItem('sh-review', v); else sessionStorage.removeItem('sh-review'); } catch (e) {} }
  function open(t) {
    return server('/review/browse', { t: t }).then(function (j) {
      if (!j.ok) { store(''); return; }
      all = j.cards;
      // בקשה נכנסת אחת מראש, כדי שאפשר לנסות גם לענות
      pairs = {}; pairs[all[all.length - 1].id] = { pid: nextPid++, rel: 'incoming' };
      form.hidden = true; note.textContent = '';
      document.getElementById('rv-demo').hidden = false;
      window.shDemo.start();
    });
  }
  var OFFLINE = 'The server is not reachable right now. Please try again in a few minutes.';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    note.textContent = 'Checking…';
    server('/review/enter', { code: form.elements.code.value.trim() }).then(function (j) {
      if (j.ok) { store(j.t); return open(j.t); }
      note.textContent = j.error === 'limit' ? 'Too many attempts today. Please try again tomorrow.' : 'The code is not valid.';
    }).catch(function () { note.textContent = OFFLINE; });
  });
  document.addEventListener('DOMContentLoaded', function () {
    var t = '';
    try { t = sessionStorage.getItem('sh-review') || ''; } catch (e) {}
    if (t) open(t).catch(function () { note.textContent = OFFLINE; });
  });
})();
