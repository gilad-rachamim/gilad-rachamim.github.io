// אישורי הגעה ורשימת מוזמנים – הכלים של גילעד רחמים (/kelim/eruim/ishurim/)
// כלי עצמאי: יוצרים אירוע, שולחים קישור בווטסאפ, ורואים בלוח מי מגיע / אולי / לא, וכמה אנשים.
// השרת: Worker eruim-rsvp (tools/eruim-rsvp-worker), אותו שרת של אישורי ההגעה במחולל ההזמנות.
//   בשרת: פרטי האירוע ותשובות האורחים (נמחקים 30 יום אחרי האירוע).
//   בטלפון בלבד (localStorage): רשימת המוזמנים והטלפונים, וקישור הניהול.
// שם האירוע נשמר בשדה host של השרת (שדה טקסט קיים), כדי שהכלי יעבוד גם בלי שינוי בשרת.
// שני מצבים באותו קובץ: הלוח (#ish) ודף האורח (#ga, /kelim/eruim/ishurim/a/?e=ID&g=CODE&n=NAME).
(function () {
  'use strict';
  var BASE = '/kelim/eruim/ishurim/', HAZ = '/kelim/eruim/hazmana/';
  var STORE = 'eruim-ishurim-evs';
  var DAYS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Chabbat'];

  function $(s) { return document.querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function used(how, x) { try { if (window.toolUsed) window.toolUsed('eruim_ishurim', Object.assign({ how: how }, x || {})); } catch (e) {} }
  // השרת: קודם rsvp.hakelim.com (עובר גם ברשתות מסוננות שחוסמות workers.dev), ואם לא עונה – הכתובת הישנה.
  // כישלון רשת (חסימה, דף חסימה של סינון, תקיעה) עובר לכתובת הבאה; שגיאה אמיתית של השרת (JSON) לא.
  var APIS = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? ['http://localhost:8788'] : ['https://rsvp.hakelim.com', 'https://eruim-rsvp.gilad4049.workers.dev'];
  var API = APIS[0], apiOk = '';
  var NET_ERR = 'La connexion a échoué';
  function api(path, body, method) {
    var o = { method: method || (body ? 'POST' : 'GET'), headers: {} };
    if (body) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(body); }
    // שליחה (POST) אחרי שכבר ידוע איזה שרת עונה – רק אליו, כדי לא לרשום תשובה פעמיים
    var list = apiOk ? (o.method !== 'GET' ? [apiOk] : [apiOk].concat(APIS.filter(function (b) { return b !== apiOk; }))) : APIS.slice();
    function at(i) {
      var base = list[i], ctl = window.AbortController ? new AbortController() : null, tm = 0, oo = Object.assign({}, o);
      if (ctl) { oo.signal = ctl.signal; tm = setTimeout(function () { ctl.abort(); }, 9000); }
      return fetch(base + path, oo).then(function (r) {
        if (!/json/.test(r.headers.get('Content-Type') || '')) throw new Error('net');
        return r.json().then(function (j) {
          clearTimeout(tm); apiOk = API = base;
          if (!r.ok) { var e = new Error(j.error || ('Erreur ' + r.status)); e.api = 1; throw e; }
          return j;
        }, function () { throw new Error('net'); });
      }).catch(function (x) {
        clearTimeout(tm);
        if (x && x.api) throw x;
        if (i + 1 < list.length) return at(i + 1);
        var e = new Error(NET_ERR); e.net = 1; throw e;
      });
    }
    return at(0);
  }
  function copy(text, btn) {
    var done = function () { if (!btn) return; var o = btn.innerHTML; btn.textContent = 'Copié ✓'; setTimeout(function () { btn.innerHTML = o; }, 1800); };
    var fb = function () { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fb); else fb();
  }

  // ---------- תאריך (עברי ולועזי) ----------
  var enFmt = null; try { enFmt = new Intl.DateTimeFormat('en-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  var MONTHS = { tishri: 'Tichri', tishrei: 'Tichri', heshvan: 'Hechvan', cheshvan: 'Hechvan', kislev: 'Kislev', tevet: 'Tevet', shevat: 'Chevat', 'adar i': 'Adar I', 'adar ii': 'Adar II', adar: 'Adar', nisan: 'Nissan', iyar: 'Iyar', sivan: 'Sivan', tamuz: 'Tamouz', av: 'Av', elul: 'Eloul' };
  function gem(n) { return n === 1 ? '1er' : String(n);
    var ones = ['', '', '', '', '', '', '', '', '', ''], tens = ['', '', '', '', '', '', '', '', '', ''], hunds = ['', '', '', '', ''], s = '';
    while (n >= 400) { s += ''; n -= 400; }
    s += hunds[Math.floor(n / 100)]; n %= 100;
    if (n === 15) s += ''; else if (n === 16) s += ''; else { s += tens[Math.floor(n / 10)]; s += ones[n % 10]; }
    return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
  }
  function hebrew(d) {
    if (!enFmt) return '';
    var o = {}; enFmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return gem(parseInt(o.day, 10)) + ' ' + (MONTHS[(o.month || '').toLowerCase()] || o.month) + ' ' + o.year;
  }
  function parseDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; }
  function whenText(d) {
    var dt = parseDate(d.dt); if (!dt) return '';
    var h = hebrew(dt), g = dt.getDate() + '.' + (dt.getMonth() + 1) + '.' + dt.getFullYear();
    return (dt.getDay() === 6 ? 'Chabbat, ' : '' + DAYS[dt.getDay()] + ', ') + (h ? h + ' (' + g + ')' : g) + (d.tm ? ', à ' + d.tm.replace(/^0(\d)/, '$1') : '');
  }
  function isPast(d) { var dt = parseDate(d.dt), t = new Date(); t.setHours(0, 0, 0, 0); return dt && dt < t; }
  function titleOf(d, ev) { return (ev && ev.t) || d.host || [d.nm1, d.nm2].filter(Boolean).join(' et ') || 'La fête'; }
  // קישור Waze / Google Maps שהודבק בכתובת או במקום: הוא הניווט, ולא חלק מהטקסט
  var NAV_RE = /(?:https?:\/\/)?(?:(?:www\.|ul\.)?waze\.com\/|maps\.app\.goo\.gl\/|goo\.gl\/maps\/|(?:www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+\/)[^\s]*/i;
  function navLink(d) { var m = ((d.ad || '') + ' ' + (d.pl || '')).match(NAV_RE); return m ? (/^https?:/i.test(m[0]) ? m[0] : 'https://' + m[0]).replace(/[.,;:)\]]+$/, '') : ''; }
  function noNav(s) { return NAV_RE.test(s || '') ? s.replace(NAV_RE, ' ').replace(/(?:(?:נסיעה|ניווט)\s+(?:עם|ב-?)\s*)?(?:Waze|וויז)(?:\s+אל)?/i, ' ').replace(/\s+/g, ' ').replace(/^[\s,:;–—-]+|[\s,:;–—-]+$/g, '') : (s || ''); }
  function navQ(d) { return noNav(d.ad) || noNav(d.pl); }
  function gcalUrl(d) {
    var p = d.dt.replace(/-/g, ''), dates;
    if (d.tm) {
      var t = d.tm.split(':').map(Number), e = new Date(2000, 0, 1, t[0] + 4, t[1]), end = parseDate(d.dt);
      if (t[0] + 4 >= 24) end.setDate(end.getDate() + 1);
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      dates = p + 'T' + pad(t[0]) + pad(t[1]) + '00/' + end.getFullYear() + pad(end.getMonth() + 1) + pad(end.getDate()) + 'T' + pad(e.getHours()) + pad(e.getMinutes()) + '00&ctz=Asia/Jerusalem';
    } else {
      var n = parseDate(d.dt); n.setDate(n.getDate() + 1);
      dates = p + '/' + n.getFullYear() + String(n.getMonth() + 1).padStart(2, '0') + String(n.getDate()).padStart(2, '0');
    }
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(titleOf(d)) + '&dates=' + dates + '&location=' + encodeURIComponent([noNav(d.pl), noNav(d.ad)].filter(Boolean).join(', '));
  }
  function telIntl(t) {
    var n = (t || '').replace(/[^\d+]/g, '');
    if (!n) return '';
    if (n[0] === '+') return n.slice(1);
    if (/^0\d{8,9}$/.test(n)) return '972' + n.slice(1);
    return n;
  }

  // =========================================================
  // דף האורח
  // =========================================================
  var ga = $('#ga');
  if (ga) { guestPage(); return; }
  function guestPage() {
    var q = new URLSearchParams(location.search), eid = (q.get('e') || '').replace(/[^a-z0-9]/g, '');
    var gcode = (q.get('g') || '').replace(/[^a-z0-9]/g, '').slice(0, 10), gname = (q.get('n') || '').slice(0, 60);
    if (!eid) { $('#ga-missing').hidden = false; return; }
    api('/ev/' + eid).then(function (j) { show(j); }, function (x) {
      if (!x.net && /לא נמצא|404/.test(x.message)) $('#ga-missing').hidden = false; else { $('#ga-down').hidden = false; used('down'); }
    });
    function show(j) {
      var d = j.d || {}, f = $('#ga-form'), done = $('#ga-done'), KEY = 'eruim-ishur-' + eid + (gcode ? '-' + gcode : ''), mine = null;
      document.title = titleOf(d) + ' – Confirmation de présence';
      $('#ga-title').textContent = titleOf(d);
      $('#ga-when').textContent = whenText(d);
      $('#ga-place').textContent = [noNav(d.pl), noNav(d.ad)].filter(Boolean).join(', ');
      if (navQ(d) || navLink(d)) {
        $('#ga-waze').href = /waze\.com\//i.test(navLink(d)) ? navLink(d) : 'https://waze.com/ul?q=' + encodeURIComponent(navQ(d)) + '&navigate=yes';
        $('#ga-maps').href = navLink(d) && !/waze\.com\//i.test(navLink(d)) ? navLink(d) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(navQ(d));
      } else $('#ga-nav').hidden = true;
      $('#ga-gcal').href = gcalUrl(d);
      if (!(j.v >= 2)) $('#ga-maybe-l').remove(); // שרת ישן: בלי "אולי"
      ga.hidden = false;
      if (isPast(d)) { $('#ga-after').hidden = false; $('#ga-links').hidden = true; return; }
      try { mine = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
      if (gname && gname.length > 1) { $('#ga-hi').textContent = 'Bonjour ' + gname + ' ! Les organisateurs seraient heureux de savoir si vous venez.'; }
      // שדה הכמות גלוי מראש (כדי שיידעו שאפשר), ומוסתר רק ב"לא נוכל"; ב"מגיעים" חובה למלא
      function toggle() { var ok = f.querySelector('input[name=ok]:checked'), v = ok ? ok.value : ''; $('#ga-cwrap').hidden = v === '0'; $('#ga-cwrap label').textContent = v === '2' ? 'Si vous venez, combien serez-vous ?' : 'Combien serez-vous ? (enfants compris)'; f.elements.c.required = v === '1'; }
      function fill(a) { f.elements.n.value = a.n || ''; f.elements.note.value = a.note || ''; f.elements.c.value = a.c || 1; var r = f.querySelector('input[name=ok][value="' + a.ok + '"]'); if (r) r.checked = true; }
      function showDone(a) {
        f.hidden = true; done.hidden = false;
        $('#ga-done-txt').textContent = a.ok === 1 ? 'Merci ! Réponse enregistrée : ' + (a.c > 1 ? a.c + ' présents' : 'présent') + '. Au plaisir de fêter ensemble 🎉' : a.ok === 2 ? 'Merci ! « Peut-être » enregistré. Quand vous saurez, revenez sur le lien pour mettre à jour.' : 'Merci pour votre réponse. À bientôt pour d’autres fêtes !';
      }
      f.addEventListener('change', toggle);
      if (mine) { fill(mine); showDone(mine); } else { if (gname) f.elements.n.value = gname; toggle(); }
      $('#ga-edit').addEventListener('click', function () { done.hidden = true; f.hidden = false; toggle(); });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = f.querySelector('input[name=ok]:checked'), err = $('#ga-err');
        if (!ok) { err.textContent = 'Indiquez si vous venez'; err.hidden = false; return; }
        if (!f.reportValidity()) return;
        var btn = f.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Envoi…'; err.hidden = true;
        var body = { aid: mine && mine.aid, n: f.elements.n.value.trim(), c: f.elements.c.value, ok: +ok.value, note: f.elements.note.value.trim(), website: f.elements.website.value };
        if (gcode) body.g = gcode;
        api('/ev/' + eid + '/rsvp', body).then(function (r) {
          mine = { aid: r.aid, n: body.n, c: +body.c, ok: body.ok, note: body.note };
          try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch (x) {}
          showDone(mine); used('answer', { ok: body.ok, personal: gcode ? 1 : 0 });
        }, function (x) { err.textContent = x.net ? 'Impossible de joindre le serveur des confirmations. Réessayez, ou répondez aux organisateurs par message.' : ((x.net && x.message) || 'L’envoi a échoué. Réessayez.'); err.hidden = false; }).then(function () { btn.disabled = false; btn.textContent = 'Envoyer la réponse'; });
      });
      $('#ga-box').hidden = false;
    }
  }

  // =========================================================
  // הלוח של בעלי השמחה
  // =========================================================
  var root = $('#ish');
  if (!root) return;
  var st = { evs: {}, cur: '' };
  try { var sv = JSON.parse(localStorage.getItem(STORE) || 'null'); if (sv && sv.evs) st = sv; } catch (e) {}
  function save() { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch (e) {} }
  var ALPHA = 'abcdefghjkmnpqrstuvwxyz23456789';
  function rid(n) { var s = ''; var a = new Uint8Array(n); (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < n; i++) s += ALPHA[a[i] % ALPHA.length]; return s; }

  // קישור ניהול שהגיע בכתובת (מטלפון אחר, או מלוח המעקב של מחולל ההזמנות)
  (function importFromUrl() {
    var q = new URLSearchParams(location.search), id = (q.get('e') || '').replace(/[^a-z0-9]/g, ''), tok = (q.get('t') || '').replace(/[^a-z0-9]/g, '');
    if (!id || !tok) return;
    var ev = st.evs[id] || { id: id, g: [] };
    ev.tok = tok;
    if (q.get('src') === 'h') ev.src = 'h';
    if (q.get('ttl')) ev.t = q.get('ttl').slice(0, 90);
    st.evs[id] = ev; st.cur = id; save();
    used('import', { src: ev.src || 'i' });
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  })();

  var data = null, filter = 'all';
  var form = $('#ish-form');
  function cur() { return st.evs[st.cur]; }
  function guestBase(ev) { return location.origin + (ev.src === 'h' ? HAZ + 'v/' : BASE + 'a/') + '?e=' + ev.id; }
  function personalUrl(ev, g) { return guestBase(ev) + '&g=' + g.c + '&n=' + encodeURIComponent(g.n); }
  function adminUrl(ev) { return location.origin + BASE + 'fr/?e=' + ev.id + '&t=' + ev.tok + (ev.src === 'h' ? '&src=h' : '') + (ev.t ? '&ttl=' + encodeURIComponent(ev.t) : ''); }
  function norm(s) { return String(s || '').replace(/["'״׳.,\-–()]/g, ' ').replace(/^\s*(משפחת|משפ׳|מש׳)\s+/, '').replace(/\s+/g, ' ').trim(); }

  function showView(v) {
    form.hidden = v !== 'form'; $('#ish-ev').hidden = v !== 'ev';
    var ids = Object.keys(st.evs);
    $('#ish-mine').hidden = !ids.length;
    $('#ish-evs').innerHTML = ids.map(function (id) {
      var e = st.evs[id];
      return '<li><a href="#" data-ev="' + id + '"' + (id === st.cur && v === 'ev' ? ' aria-current="true"' : '') + '><b>' + esc(e.t || e.title || 'Événement') + '</b><small>' + esc(e.when || '') + (e.g && e.g.length ? ' · ' + e.g.length + ' invité(s) dans la liste' : '') + '</small></a></li>';
    }).join('');
  }
  $('#ish-evs').addEventListener('click', function (e) {
    var a = e.target.closest('[data-ev]'); if (!a) return; e.preventDefault();
    st.cur = a.getAttribute('data-ev'); save(); openEv();
  });
  $('#ish-new').addEventListener('click', function () { newForm(null, true); });
  $('#f-cancel').addEventListener('click', function () { if (cur()) openEv(); else newForm(); });

  // ---------- יצירה ועריכה ----------
  var editing = false;
  function newForm(ev, focus) {
    editing = !!ev; form.reset();
    $('#ish-form-h').textContent = ev ? 'Modifier l’événement' : 'Nouvel événement';
    $('#f-go').textContent = ev ? 'Enregistrer' : 'Créer le lien de confirmation';
    $('#f-cancel').hidden = !Object.keys(st.evs).length;
    if (ev && data) { var d = data.d; form.elements.host.value = titleOf(d, ev); ['dt', 'tm', 'pl', 'ad'].forEach(function (k) { form.elements[k].value = d[k] || ''; }); }
    $('#f-err').hidden = true;
    showView('form');
    if (focus) setTimeout(function () { form.elements.host.focus(); }, 50);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#f-err'), el = form.elements;
    err.hidden = true;
    if (!el.host.value.trim()) { err.textContent = 'Écrivez le nom de l’événement'; err.hidden = false; el.host.focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(el.dt.value)) { err.textContent = 'Choisissez une date'; err.hidden = false; el.dt.focus(); return; }
    var d = { host: el.host.value.trim(), dt: el.dt.value, tm: el.tm.value, pl: el.pl.value.trim(), ad: el.ad.value.trim() };
    var btn = $('#f-go'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Un instant…';
    var ev = cur(), p;
    if (editing && ev) {
      var full = Object.assign({}, data.d, d); // שומרים שדות אחרים של האירוע
      p = api('/ev/' + ev.id + '/update?t=' + encodeURIComponent(ev.tok), { d: full }).then(function () { ev.t = ''; used('edit'); });
    } else {
      p = api('/ev', { d: d, website: el.website.value }).then(function (j) {
        st.evs[j.id] = { id: j.id, tok: j.tok, g: [] }; st.cur = j.id; used('create');
      });
    }
    p.then(function () { save(); openEv(); }, function (x) { err.textContent = (x.net && x.message) || 'L’enregistrement a échoué. Vérifiez votre connexion et réessayez.'; err.hidden = false; })
      .then(function () { btn.disabled = false; btn.textContent = label; });
  });

  // ---------- הלוח ----------
  function openEv() {
    var ev = cur(); if (!ev) { newForm(); return; }
    data = null; filter = 'all'; pic = { key: '', file: null }; picMsg('');
    $('#pic-prev').removeAttribute('src'); $('#pic-prev').hidden = true; $('#ev-pic-wa').hidden = true;
    document.querySelectorAll('#ev-tabs [data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-f') === 'all' ? 'true' : 'false'); });
    $('#ev-title').textContent = ev.t || ev.title || 'Chargement…'; $('#ev-when').textContent = ev.when || '';
    $('#ev-list').innerHTML = '<li class="eh-empty">Chargement…</li>';
    showView('ev');
    drawGuests();
    load();
    try { window.scrollTo({ top: root.offsetTop - 70, behavior: 'smooth' }); } catch (e) {}
  }
  function load() {
    var ev = cur(); if (!ev) return Promise.resolve();
    $('#ev-err').hidden = true;
    return api('/ev/' + ev.id + '/admin?t=' + encodeURIComponent(ev.tok)).then(function (j) {
      if (cur() !== ev) return;
      data = j; ev.title = titleOf(j.d, ev); ev.when = whenText(j.d); save();
      show();
    }, function (x) {
      var gone = /לא נמצא|לא תקין|403|404/.test(x.message);
      $('#ev-err').textContent = gone ? 'Cet événement n’est plus sur le serveur (supprimé, ou plus de 30 jours ont passé). Vous pouvez le retirer de votre liste.' : ((x.net && x.message) || 'La connexion a échoué') + '. Essayez « Actualiser » dans un instant.';
      $('#ev-err').hidden = false;
      if (gone) $('#ev-list').innerHTML = '<li class="eh-empty"><button class="btn btn-line" type="button" id="ev-forget">Retirer de ma liste</button></li>';
      else $('#ev-list').innerHTML = '';
    });
  }
  root.addEventListener('click', function (e) {
    if (e.target.id !== 'ev-forget') return;
    delete st.evs[st.cur]; st.cur = Object.keys(st.evs)[0] || ''; save();
    if (st.cur) openEv(); else newForm();
  });
  function answers() {
    if (!data) return [];
    return Object.keys(data.answers || {}).map(function (k) { return Object.assign({ id: k }, data.answers[k]); }).sort(function (a, b) { return a.ts < b.ts ? 1 : -1; });
  }
  // מי מהמוזמנים ענה: לפי הקוד מהקישור האישי, ואם אין – לפי השם
  function matchGuests() {
    var ev = cur(), A = answers(), byG = {}, byN = {}, out = {};
    A.forEach(function (a) { if (a.g) byG[a.g] = a; else { var k = norm(a.n); if (k && !byN[k]) byN[k] = a; } });
    (ev.g || []).forEach(function (g) { out[g.c] = byG[g.c] || byN[norm(g.n)] || null; });
    return out;
  }
  function chip(a) {
    if (!a) return '<span class="chip wait">Sans réponse</span>';
    if (a.ok === 1) return '<span class="chip yes">Présents' + (a.c > 1 ? ' · ' + a.c : '') + '</span>';
    if (a.ok === 2) return '<span class="chip maybe">Peut-être' + (a.c > 1 ? ' · ' + a.c : '') + '</span>';
    return '<span class="chip no">Absents</span>';
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  // ---------- image de l’invitation ----------
  function imgUrl(id, img) { return API + '/img/' + id + '.jpg?v=' + encodeURIComponent(img.v); }
  // avec image : le lien passe par le serveur, qui affiche l’image dans l’aperçu WhatsApp
  var SHARE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? API : 'https://rsvp.hakelim.com';
  function linkOf(ev) { return data && data.img ? SHARE + '/i/' + ev.id + (ev.src === 'h' ? '?v=h' : '') : guestBase(ev); }
  function inviteMsg(ev, d) { return titleOf(d, ev) + '\n' + whenText(d) + (noNav(d.pl) ? '\n' + noNav(d.pl) : '') + '\n\nDites-nous si vous venez. La page de réponse est en hébreu (מגיעים = oui, אולי = peut-être, לא נוכל = non). Confirmez en un clic :\n' + linkOf(ev); }
  var pic = { key: '', file: null }; // הקובץ מוכן מראש: navigator.share דורש לחיצה טרייה
  function canFiles() { try { return !!(navigator.share && navigator.canShare && navigator.canShare({ files: [new File(['x'], 'a.jpg', { type: 'image/jpeg' })] })); } catch (e) { return false; } }
  function drawPic(ev) {
    var img = data && data.img, key = img ? ev.id + ':' + img.v : '';
    $('#pic-prev').hidden = !img; $('#pic-del').hidden = !img;
    $('#pic-pick-t').textContent = img ? 'Changer l’image' : '🖼 Ajouter une image d’invitation';
    if (img && $('#pic-prev').getAttribute('src') !== imgUrl(ev.id, img)) $('#pic-prev').src = imgUrl(ev.id, img);
    if (pic.key !== key) {
      pic = { key: key, file: null };
      if (img && canFiles()) fetch(imgUrl(ev.id, img)).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
        if (pic.key !== key) return;
        pic.file = new File([b], 'hazmana.jpg', { type: 'image/jpeg' }); show();
      }).catch(function () { if (pic.key === key) pic.key = ''; });
    }
    $('#ev-pic-wa').hidden = !pic.file;
    $('#pic-share-hint').hidden = !pic.file;
  }
  function sharePic(text, done) {
    if (!pic.file) return;
    navigator.share({ files: [pic.file], text: text }).then(function () { used('share_pic'); if (done) done(); }, function (x) {
      if (x && x.name !== 'AbortError') alert('Le partage n’a pas fonctionné dans ce navigateur. Utilisez le bouton WhatsApp habituel.');
    });
  }
  // הקטנה בטלפון לפני ההעלאה: JPEG עד 300KB בערך
  function shrink(file, square) { // square: תמונה ריבועית עם כל ההזמנה, לתצוגה מקדימה גדולה בווטסאפ
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('Impossible de lire l’image. Choisissez un fichier JPG ou PNG.')); };
      im.onload = function () {
        URL.revokeObjectURL(u);
        var max = square ? 1080 : 1350, q = 0.9;
        (function draw() {
          var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
          var w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
          c.width = square ? Math.max(w, h) : w; c.height = square ? Math.max(w, h) : h;
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
          if (square) { // השוליים בצבע הרקע של ההזמנה (לפי הפינה שלה)
            x.drawImage(im, 2, 2, 1, 1, 0, 0, c.width, c.height);
          }
          x.drawImage(im, Math.round((c.width - w) / 2), Math.round((c.height - h) / 2), w, h);
          c.toBlob(function (b) {
            if (!b) return no(new Error('Impossible de traiter l’image'));
            if (b.size <= 300 * 1024 || max <= 700) return ok(b);
            if (q > 0.72) q -= 0.08; else max = Math.round(max * 0.85);
            draw();
          }, 'image/jpeg', q);
        })();
      };
      im.src = u;
    });
  }
  function picMsg(t) { var m = $('#pic-msg'); m.textContent = t; m.hidden = !t; }
  $('#pic-file').addEventListener('change', function (e) {
    var file = e.target.files && e.target.files[0], ev = cur(); e.target.value = '';
    if (!file || !ev || !data) return;
    picMsg('Envoi de l’image…');
    var up = function (b, og) {
      return fetch(API + '/ev/' + ev.id + '/image?t=' + encodeURIComponent(ev.tok) + (og ? '&og=1' : ''), { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: b })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.img) throw new Error(j.error || 'L’envoi de l’image a échoué'); return j; }); }, function () { throw new Error(NET_ERR); });
    };
    Promise.all([shrink(file), shrink(file, true)]).then(function (b) {
      return up(b[0]).then(function () { return up(b[1], true); });
    }).then(function (j) {
      if (cur() !== ev) return;
      data.img = j.img; picMsg('Image enregistrée ✓ Elle apparaîtra dans l’aperçu du lien et sur la page des invités.'); show(); used('image_up');
    }, function (x) { picMsg((x && x.message) || 'L’envoi de l’image a échoué'); });
  });
  $('#pic-del').addEventListener('click', function () {
    var ev = cur(); if (!ev || !data || !confirm('Retirer l’image de l’invitation ?')) return;
    api('/ev/' + ev.id + '/noimage?t=' + encodeURIComponent(ev.tok), {}).then(function () { data.img = null; picMsg('Image retirée'); show(); }, function (x) { picMsg(x.message); });
  });
  $('#ev-pic-wa').addEventListener('click', function () { if (data) sharePic(inviteMsg(cur(), data.d)); });
  function show() {
    var ev = cur(), d = data.d, A = answers();
    var yes = A.filter(function (a) { return a.ok === 1; }), maybe = A.filter(function (a) { return a.ok === 2; }), no = A.filter(function (a) { return !a.ok; });
    var people = yes.reduce(function (s, a) { return s + (+a.c || 1); }, 0);
    var m = matchGuests(), wait = (ev.g || []).filter(function (g) { return !m[g.c]; });
    $('#ev-title').textContent = titleOf(d, ev);
    $('#ev-when').textContent = whenText(d) + (noNav(d.pl) ? ' · ' + noNav(d.pl) : '');
    $('#ev-edit').hidden = ev.src === 'h'; // הזמנה מהמחולל: עורכים שם, כדי לא לדרוס את פרטי ההזמנה
    $('#st-people').textContent = people; $('#st-yes').textContent = yes.length; $('#st-maybe').textContent = maybe.length; $('#st-no').textContent = no.length;
    $('#st-wait').textContent = wait.length; $('#st-wait-box').hidden = !(ev.g && ev.g.length); $('#tab-wait').hidden = !(ev.g && ev.g.length);
    var link = linkOf(ev), ul = $('#ev-list'), list;
    drawPic(ev);
    $('#ev-short').textContent = link.replace(/^https?:\/\//, '');
    $('#ev-view').href = guestBase(ev);
    var msg = inviteMsg(ev, d);
    $('#ev-wa').href = 'https://wa.me/?text=' + encodeURIComponent(msg);
    $('#ev-remind').href = 'https://wa.me/?text=' + encodeURIComponent('Rappel : ' + titleOf(d, ev) + ', ' + whenText(d) + ' 🎉\nPas encore répondu ? La page de réponse est en hébreu (מגיעים = oui, אולי = peut-être, לא נוכל = non). Confirmez ici en un clic : ' + link);
    $('#ev-self').href = 'https://wa.me/?text=' + encodeURIComponent('Tableau des confirmations – ' + titleOf(d, ev) + ' (à garder, ne pas transmettre aux invités) : ' + adminUrl(ev));
    if (filter === 'wait') {
      ul.innerHTML = wait.length ? wait.map(function (g) { return '<li class="eh-row"><span class="who">' + esc(g.n) + '</span>' + chip(null) + '</li>'; }).join('') : '<li class="eh-empty">Tous les invités de la liste ont répondu 🎉</li>';
    } else {
      list = filter === 'yes' ? yes : filter === 'maybe' ? maybe : filter === 'no' ? no : A;
      var gName = {}; (ev.g || []).forEach(function (g) { gName[g.c] = g.n; });
      ul.innerHTML = list.length ? list.map(function (a) {
        var t = new Date(a.ts), from = a.g && gName[a.g] && norm(gName[a.g]) !== norm(a.n) ? ' <small class="meta">(' + esc(gName[a.g]) + ')</small>' : '';
        return '<li class="eh-row"><span class="who">' + esc(a.n) + from + '</span>' + chip(a) +
          (a.note ? '<span class="meta">💬 ' + esc(a.note) + '</span>' : '') + '<span class="meta">' + t.getDate() + '.' + (t.getMonth() + 1) + ' ' + pad(t.getHours()) + ':' + pad(t.getMinutes()) + '</span></li>';
      }).join('') : '<li class="eh-empty">' + (A.length ? 'Aucune réponse avec ce filtre.' : 'Pas encore de réponses. Envoyez le lien aux invités, elles apparaîtront ici.') + '</li>';
    }
    drawGuests(m);
    showView('ev');
  }
  document.querySelectorAll('#ev-tabs [data-f]').forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.getAttribute('data-f');
      document.querySelectorAll('#ev-tabs [data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (data) show();
    });
  });
  $('#ev-refresh').addEventListener('click', function () { load(); used('refresh'); });
  $('#ev-edit').addEventListener('click', function () { if (data) newForm(cur()); });
  $('#ev-copy').addEventListener('click', function (e) { copy(linkOf(cur()), e.currentTarget); used('copy_link'); });
  $('#ev-wa').addEventListener('click', function () { used('share_wa'); });
  $('#ev-remind').addEventListener('click', function () { used('remind_all'); });
  $('#ev-self').addEventListener('click', function () { used('self'); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && !$('#ish-ev').hidden) load(); });

  // ---------- רשימת המוזמנים (רק בטלפון) ----------
  function parseLines(txt) {
    var out = [];
    txt.split(/\r?\n/).forEach(function (line) {
      line = line.replace(/\t/g, ' ').trim(); if (!line) return;
      var pm = line.match(/(\+?\d[\d\s\-–]{7,}\d)/), p = pm ? pm[1].replace(/[^\d+]/g, '') : '';
      var n = (pm ? line.replace(pm[1], ' ') : line).replace(/^[\s,;:\-–|]+|[\s,;:\-–|]+$/g, '').replace(/\s*[,;|]\s*/g, ' ').replace(/\s+/g, ' ').slice(0, 60);
      if (!n && p) n = p;
      if (n) out.push({ n: n, p: p });
    });
    return out;
  }
  // בחירה מרובה מאנשי הקשר (Chrome באנדרואיד). במכשיר בלי תמיכה – הכפתור לא מופיע, ומדביקים כרגיל.
  (function () {
    var ta = $('#g-paste');
    if (!ta || !navigator.contacts || !navigator.contacts.select || !window.ContactsManager) return;
    var b = document.createElement('button'), h = document.createElement('p');
    b.type = 'button'; b.id = 'g-contacts'; b.className = 'btn btn-line btn-block'; b.textContent = '📇 Choisir dans les contacts';
    h.className = 'eh-hint'; h.textContent = 'Cochez les personnes, choisissez le côté puis ajoutez à la liste.';
    ta.parentNode.insertBefore(b, ta); ta.parentNode.insertBefore(h, ta);
    b.addEventListener('click', function () {
      navigator.contacts.select(['name', 'tel'], { multiple: true }).then(function (list) {
        var lines = (list || []).map(function (c) {
          var tels = (c.tel || []).map(function (t) { return String(t).replace(/[^\d+]/g, ''); }).filter(Boolean);
          var tel = tels.filter(function (t) { return /^(05|\+?9725)/.test(t); })[0] || tels[0] || '';
          return [String((c.name || [])[0] || '').replace(/\s+/g, ' ').trim(), tel].filter(Boolean).join(' ');
        }).filter(Boolean);
        if (!lines.length) return;
        ta.value = (ta.value.trim() ? ta.value.trim() + '\n' : '') + lines.join('\n');
        used('contacts_pick', { n: lines.length });
      }, function () {});
    });
  })();
  $('#g-add').addEventListener('click', function () {
    var ev = cur(), ta = $('#g-paste'); if (!ev) return;
    var L = parseLines(ta.value); if (!L.length) { ta.focus(); return; }
    ev.g = ev.g || [];
    var seen = {}; ev.g.forEach(function (g) { seen[norm(g.n) + '|' + g.p] = 1; });
    var codes = {}; ev.g.forEach(function (g) { codes[g.c] = 1; });
    var added = 0;
    L.forEach(function (x) {
      var k = norm(x.n) + '|' + x.p; if (seen[k]) return; seen[k] = 1;
      var c; do { c = rid(4); } while (codes[c]); codes[c] = 1;
      ev.g.push({ c: c, n: x.n, p: x.p }); added++;
    });
    save(); ta.value = '';
    used('guests_add', { n: added });
    if (data) show(); else drawGuests();
  });
  // הרשימה מחולקת: מחכים לתשובה (עם הזמנה / תזכורת אישית), אולי, אישרו, לא מגיעים.
  // g.s = מתי נפתחה לו הודעה בפעם האחרונה (רק בטלפון), כדי לדעת אם לשלוח הזמנה או תזכורת.
  function dm(ts) { var t = new Date(ts); return t.getDate() + '.' + (t.getMonth() + 1); }
  function waText(ev, g, a, d) {
    var link = personalUrl(ev, g), t = titleOf(d, ev) + ', ' + whenText(d);
    if (a && a.ok === 2) return 'Bonjour ' + g.n + ' !\nPetit rappel : ' + t + '.\nVous avez répondu « peut-être ». Quand vous saurez, mettez à jour ici. La page de réponse est en hébreu (מגיעים = oui, אולי = peut-être, לא נוכל = non).\n' + link;
    if (g.s) return 'Bonjour ' + g.n + ' ! 🎉\nRappel : ' + t + '.\nNous n’avons pas encore votre réponse. La page de réponse est en hébreu (מגיעים = oui, אולי = peut-être, לא נוכל = non). Répondez ici en un clic :\n' + link;
    return 'Bonjour ' + g.n + ' !\nVous êtes invités : ' + t + '.\nDites-nous si vous venez. La page de réponse est en hébreu (מגיעים = oui, אולי = peut-être, לא נוכל = non). Confirmez en un clic :\n' + link;
  }
  function waHref(ev, g, a, d) { var tel = telIntl(g.p); return tel ? 'https://wa.me/' + tel + '?text=' + encodeURIComponent(waText(ev, g, a, d)) : ''; }
  function needs(g, m) { var a = m[g.c]; return !a || a.ok === 2; }
  var round = {}; // מי כבר נפתח בסבב הנוכחי של "הבא בתור"
  function nextInQueue(ev, m) {
    return (ev.g || []).filter(function (g) { return !m[g.c] && telIntl(g.p) && !round[g.c]; })[0] ||
      (ev.g || []).filter(function (g) { return m[g.c] && m[g.c].ok === 2 && telIntl(g.p) && !round[g.c]; })[0] || null;
  }
  function drawGuests(m) {
    var ev = cur(), ul = $('#g-list'); if (!ev) return;
    m = m || (data ? matchGuests() : {});
    var G = ev.g || [], d = data ? data.d : {};
    function row(g) {
      var a = m[g.c], act = '', meta = [];
      if (data && needs(g, m)) {
        var href = waHref(ev, g, a, d), lbl = (a || g.s) ? 'Rappel' : 'Invitation';
        act = href ? '<a class="go" href="' + href + '" target="_blank" rel="noopener" data-wa="' + g.c + '"><svg class="ic"><use href="#wa"/></svg> ' + lbl + '</a>'
          : '<button class="go line" type="button" data-copy="' + g.c + '">Copier le lien</button>';
        if (a) act = chip(a) + act;
      } else if (a) act = chip(a);
      if (g.s && needs(g, m)) meta.push('Envoyé le ' + dm(g.s));
      if (g.p) meta.push('<span dir="ltr">' + esc(g.p) + '</span>');
      return '<li class="' + (a && a.ok !== 2 ? 'ans' : '') + '"><span class="nm">' + esc(g.n) + '</span><span class="acts">' + act + '</span><button class="x" type="button" data-del="' + g.c + '" aria-label="Retirer ' + esc(g.n) + '">×</button>' + (meta.length ? '<span class="ph">' + meta.join(' · ') + '</span>' : '') + '</li>';
    }
    if (!data) { ul.innerHTML = G.map(row).join(''); }
    else {
      var groups = [
        ['wait', 'En attente de réponse', G.filter(function (g) { return !m[g.c]; })],
        ['maybe', 'Ont dit « peut-être »', G.filter(function (g) { return m[g.c] && m[g.c].ok === 2; })],
        ['yes', 'Ont confirmé', G.filter(function (g) { return m[g.c] && m[g.c].ok === 1; })],
        ['no', 'Absents', G.filter(function (g) { return m[g.c] && !m[g.c].ok; })]
      ];
      ul.innerHTML = groups.filter(function (x) { return x[2].length; }).map(function (x) {
        var ppl = x[0] === 'yes' ? ' · ' + x[2].reduce(function (s, g) { return s + (+m[g.c].c || 1); }, 0) + ' personnes' : '';
        return '<li class="gh gh-' + x[0] + '">' + x[1] + ' (' + x[2].length + ppl + ')</li>' + x[2].map(row).join('');
      }).join('');
    }
    var n = G.length, ans = G.filter(function (g) { return m[g.c]; }).length, left = G.filter(function (g) { return needs(g, m); }).length;
    $('#g-sum').hidden = !n;
    $('#g-sum').textContent = !n ? '' : !data ? 'Chargement des réponses…' : 'Réponses : ' + ans + ' sur ' + n + '. ' + (left ? 'Ceux qui confirment passent automatiquement dans « Ont confirmé ». À côté de ceux qui n’ont pas encore répondu, un bouton d’invitation ou de rappel ouvre le message personnel dans WhatsApp. C’est vous qui appuyez sur envoyer.' : 'Tout le monde a répondu 🎉');
    var q = $('#g-next'), nx = data ? nextInQueue(ev, m) : null;
    q.hidden = !data || !left;
    if (nx) {
      var lbl = m[nx.c] ? 'Rappel' : nx.s ? 'Rappel' : 'Invitation';
      q.href = waHref(ev, nx, m[nx.c], d); q.setAttribute('data-wa', nx.c); q.removeAttribute('aria-disabled');
      q.innerHTML = '<svg class="ic"><use href="#wa"/></svg> Suivant : ' + lbl + ' à ' + esc(nx.n);
    } else if (data && left) {
      q.removeAttribute('href'); q.removeAttribute('data-wa'); q.setAttribute('aria-disabled', 'true');
      q.textContent = Object.keys(round).length ? 'Vous avez fait tout le tour ✓ (un clic lance un nouveau tour)' : 'Aucun téléphone pour ceux sans réponse : copiez-leur le lien';
    }
  }
  $('#g-next').addEventListener('click', function (e) {
    var q = e.currentTarget, c = q.getAttribute('data-wa');
    if (!c) { e.preventDefault(); if (Object.keys(round).length) { round = {}; drawGuests(); } return; }
    round[c] = 1; markSent(c); used('remind_next');
  });
  function markSent(c) {
    var ev = cur(); (ev.g || []).forEach(function (g) { if (g.c === c) g.s = Date.now(); }); save();
    setTimeout(function () { drawGuests(); }, 400);
  }
  $('#g-list').addEventListener('click', function (e) {
    var ev = cur(), b = e.target.closest('button,a'); if (!b || !ev) return;
    if (b.hasAttribute('data-del')) {
      var c = b.getAttribute('data-del');
      ev.g = ev.g.filter(function (g) { return g.c !== c; }); save();
      if (data) show(); else drawGuests();
    } else if (b.hasAttribute('data-copy')) {
      var g = ev.g.filter(function (x) { return x.c === b.getAttribute('data-copy'); })[0];
      if (g) { copy(personalUrl(ev, g), b); used('copy_personal'); }
    } else if (b.hasAttribute('data-wa')) { markSent(b.getAttribute('data-wa')); used('remind_one'); }
  });

  // ---------- סיכום, ייצוא ומחיקה ----------
  function statusText(a) { return !a ? 'Sans réponse' : a.ok === 1 ? 'Présents' : a.ok === 2 ? 'Peut-être' : 'Absents'; }
  $('#ev-copylist').addEventListener('click', function (e) {
    if (!data) return;
    var ev = cur(), A = answers(), m = matchGuests(), out = [titleOf(data.d, ev), whenText(data.d), ''];
    [[1, 'Présents'], [2, 'Peut-être'], [0, 'Absents']].forEach(function (s) {
      var L = A.filter(function (a) { return (a.ok || 0) === s[0]; });
      if (!L.length) return;
      var sum = s[0] ? ' (' + L.reduce(function (t, a) { return t + (+a.c || 1); }, 0) + ' personnes)' : '';
      out.push(s[1] + ' – ' + L.length + sum + ':');
      L.forEach(function (a) { out.push('• ' + a.n + (a.c > 1 ? ' – ' + a.c : '') + (a.note ? ' – ' + a.note : '')); });
      out.push('');
    });
    var W = (ev.g || []).filter(function (g) { return !m[g.c]; });
    if (W.length) { out.push('Pas encore de réponse – ' + W.length + ':'); W.forEach(function (g) { out.push('• ' + g.n); }); }
    copy(out.join('\n').trim(), e.currentTarget); used('copy_list');
  });
  $('#ev-csv').addEventListener('click', function () {
    if (!data) return;
    var ev = cur(), A = answers(), m = matchGuests(), gBy = {};
    (ev.g || []).forEach(function (g) { gBy[g.c] = g; });
    var q = function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var used2 = {}, rows = [['Nom', 'Réponse', 'Nombre', 'Remarque', 'Dans la liste', 'Téléphone', 'Quand']];
    (ev.g || []).forEach(function (g) { var a = m[g.c]; if (a) used2[a.id] = 1; rows.push([a ? a.n : g.n, statusText(a), a && a.ok ? a.c : '', a ? a.note : '', g.n, g.p, a ? a.ts.slice(0, 16).replace('T', ' ') : '']); });
    A.forEach(function (a) { if (!used2[a.id]) rows.push([a.n, statusText(a), a.ok ? a.c : '', a.note, '', '', a.ts.slice(0, 16).replace('T', ' ')]); });
    var csv = '﻿' + rows.map(function (r) { return r.map(q).join(';'); }).join('\r\n');
    var el = document.createElement('a'); el.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    el.download = 'ishurei-hagaa-' + (data.d.dt || ev.id) + '.csv'; document.body.appendChild(el); el.click(); setTimeout(function () { el.remove(); }, 1000);
    used('csv');
  });
  $('#ev-del').addEventListener('click', function () {
    var ev = cur(); if (!ev) return;
    if (!confirm('Supprimer maintenant l’événement et toutes les réponses ? Impossible à annuler. La liste des invités sur ce téléphone sera aussi supprimée.')) return;
    api('/ev/' + ev.id + '/delete?t=' + encodeURIComponent(ev.tok), {}).then(function () {
      delete st.evs[ev.id]; st.cur = Object.keys(st.evs)[0] || ''; save(); used('delete');
      if (st.cur) openEv(); else newForm();
    }, function (x) { alert(x.net ? x.message : 'La suppression a échoué. Réessayez.'); });
  });

  // ---------- התחלה ----------
  if (cur()) openEv();
  else {
    var ids = Object.keys(st.evs);
    if (ids.length) { st.cur = ids[0]; openEv(); } else newForm();
  }
  // השרת לא זמין (חסום ברשת, או נפל): מסתירים את הטופס ומציעים את הרשימה הפשוטה
  api('/ev/ping00').catch(function (x) {
    if (!x.net) return;
    $('#ish-off').hidden = false;
    if (!Object.keys(st.evs).length) form.hidden = true;
  });
  window.__ish = { st: function () { return st; }, parseLines: parseLines, norm: norm, load: load };
})();
