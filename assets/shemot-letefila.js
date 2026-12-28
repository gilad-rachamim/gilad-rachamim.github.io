// רשימת שמות לתפילה: קהילתית, בקישור. השרת: tools/tehillim-worker (נתיבי /l)
(function () {
  'use strict';
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local ? 'http://localhost:8788' : 'https://kodesh-tehillim.gilad4049.workers.dev';
  var PAGE = location.origin + location.pathname;
  var CATS = { refua: 'לרפואה שלמה', yoledet: 'ליולדות', zivug: 'לזיווג', hatzlacha: 'להצלחה', niftar: 'לעילוי נשמה' };
  var $ = function (i) { return document.getElementById(i); };
  function ls(k, v) {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  var q = new URLSearchParams(location.search);
  var ID = (q.get('l') || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  var hashA = (location.hash.match(/a=([a-z0-9]+)/) || [])[1];
  var admins = ls('shemot-adm') || {};
  if (ID && hashA) {
    admins[ID] = hashA; ls('shemot-adm', admins);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }
  var ADM = admins[ID] || '';
  var TOK = ls('shemot-tok');
  if (!TOK) { TOK = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); ls('shemot-tok', TOK); }
  var S = null, CAT = 'all', KLALI = 'klali000';
  // קישור של רשימה לא אמור להופיע בגוגל
  function noindex() { var m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'; document.head.appendChild(m); }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  function err(id, msg) { var e = $(id); e.textContent = msg || ''; e.hidden = !msg; }
  function call(path, body) {
    var c = new AbortController(), timer = setTimeout(function () { c.abort(); }, 15000);
    return fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal } : { signal: c.signal })
      .then(function (r) { return r.json(); })
      .then(function (d) { clearTimeout(timer); if (d.error) throw new Error(d.error); return d; },
        function () { clearTimeout(timer); throw new Error('אין חיבור לשרת. בדקו את הרשת ונסו שוב.'); });
  }

  // ---------- פתיחת רשימה ----------
  function initNew() {
    $('sh-new').hidden = false;
    var mine = ls('shemot-lists') || [];
    if (mine.length) {
      $('sh-mine').hidden = false;
      mine.forEach(function (x) {
        var li = el('li'), a = el('a', 'gold', x.n);
        a.href = PAGE + '?l=' + x.id; li.appendChild(a); $('sh-mine-list').appendChild(li);
      });
    }
    $('sh-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = $('sh-title').value.trim();
      if (!n) return err('sh-err', 'כתבו את שם הרשימה');
      $('sh-create').disabled = true; err('sh-err');
      call('/l', { n: n }).then(function (d) {
        mine.unshift({ id: d.id, n: n }); ls('shemot-lists', mine.slice(0, 20));
        ID = d.id; ADM = d.a; admins[ID] = ADM; ls('shemot-adm', admins);
        try { history.pushState(null, '', PAGE + '?l=' + ID); } catch (e) {}
        $('sh-new').hidden = true; initView(); window.scrollTo(0, 0);
      }).catch(function (e) { $('sh-create').disabled = false; err('sh-err', e.message); });
    });
  }

  // ---------- הרשימה ----------
  function full(x) { return x.n + (x.par ? ' ' + x.bb + ' ' + x.par : ''); }
  function live(cat) { return S.names.filter(function (x) { return !x.old && (cat === 'all' || x.c === cat); }); }
  function act(path, body) {
    body.t = TOK; if (ADM) body.a = ADM;
    return call('/l/' + ID + '/' + path, body).then(function (d) { err('sh-list-err'); if (d.s) { S = d.s; draw(); } return d; })
      .catch(function (e) { err('sh-list-err', e.message); throw e; });
  }
  function small(text, fn) {
    var b = el('button', 'sh-mini', text); b.type = 'button';
    b.addEventListener('click', fn); return b;
  }
  function row(x) {
    var li = el('li'), name = el('span', 'sh-name', full(x));
    if (x.perm) name.appendChild(el('small', '', ' · קבוע'));
    li.appendChild(name);
    var tools = el('span', 'sh-tools');
    if (x.old) tools.appendChild(small('לחדש ל-30 יום', function () { act('renew', { k: x.k }).catch(function () {}); }));
    if (ADM) tools.appendChild(small(x.perm ? 'לבטל קבוע' : 'קבוע', function () { act('admin', { op: 'perm', k: x.k }).catch(function () {}); }));
    if (ADM || x.mine) tools.appendChild(small('להסיר', function () {
      if (confirm('להסיר את ' + full(x) + ' מהרשימה?')) act('del', { k: x.k }).catch(function () {});
    }));
    if (ID === KLALI && !ADM && !x.mine) tools.appendChild(small('לדווח', function () {
      if (confirm('לדווח שהשם ' + full(x) + ' לא במקום?')) act('report', { k: x.k }).then(function () { alert('תודה, הדיווח התקבל.'); }).catch(function () {});
    }));
    if (ADM && x.rep) {
      name.appendChild(el('small', 'sh-err', ' · דווח ' + x.rep));
      tools.appendChild(small('השם תקין', function () { act('admin', { op: 'restore', k: x.k }).catch(function () {}); }));
    }
    li.appendChild(tools);
    return li;
  }
  function draw() {
    $('sh-h').textContent = S.n;
    var box = $('sh-names'); box.textContent = '';
    Object.keys(CATS).forEach(function (c) {
      var list = live(c);
      if (!list.length || (CAT !== 'all' && CAT !== c)) return;
      box.appendChild(el('h3', '', CATS[c] + ' (' + list.length + ')'));
      var ul = el('ul', 'sh-ul'); list.forEach(function (x) { ul.appendChild(row(x)); }); box.appendChild(ul);
    });
    if (!box.firstChild) box.appendChild(el('p', 'sh-empty', 'אין עדיין שמות כאן. הוסיפו את השם הראשון.'));
    var old = S.names.filter(function (x) { return x.old; });
    $('sh-old').hidden = !old.length;
    $('sh-old-ul').textContent = '';
    old.forEach(function (x) { $('sh-old-ul').appendChild(row(x)); });
    var link = API + '/lj/' + ID;
    $('sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent('שמות לתפילה – ' + S.n + '. כנסו, התפללו והוסיפו שם:\n' + link);
    $('sh-link').setAttribute('data-link', link);
    $('sh-siyum').hidden = !S.sid;
    if (S.sid) $('sh-siyum').href = '/kodesh/tehillim/?s=' + S.sid;
    $('sh-siyum-new').hidden = !ADM;
    $('sh-siyum-new').textContent = S.sid ? 'לפתוח סיום תהילים חדש לרשימה' : 'לפתוח סיום תהילים על כל הרשימה';
    $('sh-admin').hidden = !ADM;
    $('sh-del').hidden = ID === KLALI;
    $('sh-consent-w').hidden = ID !== KLALI;
  }
  function copy(text, btn) {
    var was = btn.textContent;
    var done = function () { btn.textContent = 'הועתק ✓'; setTimeout(function () { btn.textContent = was; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { prompt('העתיקו:', text); });
    else prompt('העתיקו:', text);
  }
  function load() {
    return call('/l/' + ID + '?t=' + TOK + (ADM ? '&a=' + ADM : '')).then(function (d) { S = d; err('sh-list-err'); draw(); })
      .catch(function (e) { if (!S) $('sh-h').textContent = 'הרשימה לא נטענה'; err('sh-list-err', e.message); });
  }
  function initView() {
    noindex(); $('sh-new').hidden = true; $('sh-view').hidden = false;
    $('sh-add').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = $('sh-n').value.trim();
      if (!n) return err('sh-add-err', 'כתבו שם');
      if (!$('sh-par').value.trim()) return err('sh-add-err', 'כתבו את שם האם. לא יודעים? כתבו חוה');
      if (ID === KLALI && !$('sh-consent').checked) return err('sh-add-err', 'סמנו שקיבלתם רשות להוסיף את השם');
      err('sh-add-err'); $('sh-add-go').disabled = true;
      act('add', { n: n, par: $('sh-par').value.trim(), bb: $('sh-bb').value, c: $('sh-c').value }).then(function () {
        $('sh-n').value = ''; $('sh-par').value = '';
      }).catch(function (e) { err('sh-add-err', e.message); }).then(function () { $('sh-add-go').disabled = false; });
    });
    $('sh-filter').addEventListener('change', function () { CAT = this.value; if (S) draw(); });
    $('sh-big').addEventListener('click', function () {
      var on = $('sh-view').classList.toggle('sh-pray');
      this.textContent = on ? 'לחזור לתצוגה רגילה' : 'תצוגת תפילה באותיות גדולות';
    });
    $('sh-copy').addEventListener('click', function () {
      if (!S) return;
      var text = Object.keys(CATS).filter(function (c) { return live(c).length && (CAT === 'all' || CAT === c); })
        .map(function (c) { return CATS[c] + ':\n' + live(c).map(full).join('\n'); }).join('\n\n');
      copy(text, this);
    });
    $('sh-link').addEventListener('click', function () { copy(this.getAttribute('data-link'), this); });
    $('sh-adm-link').addEventListener('click', function () { copy(PAGE + '?l=' + ID + '#a=' + ADM, this); });
    $('sh-del').addEventListener('click', function () {
      if (!confirm('למחוק את כל הרשימה? אי אפשר לשחזר.')) return;
      act('admin', { op: 'delete' }).then(function () { location.href = PAGE; }).catch(function () {});
    });
    $('sh-siyum-new').addEventListener('click', function () {
      var btn = this; btn.disabled = true;
      call('/s', { m: { p: 'zchut', n: 'כל הרשומים ברשימת ' + S.n, mo: 'perek', r: 1 } }).then(function (d) {
        var ta = ls('kodesh-tehillim-adm') || {}; ta[d.id] = d.a; ls('kodesh-tehillim-adm', ta);
        return act('admin', { op: 'siyum', sid: d.id });
      }).catch(function (e) { err('sh-list-err', e.message); }).then(function () { btn.disabled = false; });
    });
    load();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });
  }

  window.addEventListener('popstate', function () { location.reload(); });
  if (ID) initView(); else initNew();
})();
