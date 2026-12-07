// התיק הרפואי: אחסון בטלפון (IndexedDB), הצפנה לקישור ולגיבוי, ייבוא מכלים קיימים, ונתוני הדוגמה.
// שום דבר כאן לא נשלח לרשת. נטען גם ב-node לבדיקות (ההצפנה והדוגמה).
(function (root) {
  'use strict';
  var DB = 'kelim-tik-refui', VER = 1;
  var LISTS = ['doctors', 'visits', 'meds', 'changes', 'medlog', 'logs', 'events', 'tasks', 'docs', 'requests', 'questions'];

  function empty() {
    var s = { v: VER, demo: false, profile: { name: '', age: '', allergies: '', diagnoses: '', contactName: '', contactPhone: '', metrics: [], custom: [], tracks: [], companion: false } };
    LISTS.forEach(function (k) { s[k] = []; });
    return s;
  }
  function normalize(x) {
    var s = empty();
    if (!x || typeof x !== 'object') return s;
    LISTS.forEach(function (k) { if (Array.isArray(x[k])) s[k] = x[k].filter(function (o) { return o && typeof o === 'object'; }); });
    s.events.forEach(function (e) { if (!Array.isArray(e.doctorIds)) e.doctorIds = []; });
    Object.keys(x.profile || {}).forEach(function (k) { s.profile[k] = x.profile[k]; });
    return s;
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function megamot() { return typeof module !== 'undefined' && module.exports ? require('./tik-refui-megamot.js') : root.TR.m; }

  // ---------- IndexedDB ----------
  var dbp = null;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var q = indexedDB.open(DB, VER);
      q.onupgradeneeded = function () { var d = q.result; if (!d.objectStoreNames.contains('state')) d.createObjectStore('state'); if (!d.objectStoreNames.contains('files')) d.createObjectStore('files'); };
      q.onsuccess = function () { res(q.result); };
      q.onerror = function () { dbp = null; rej(q.error); };
    });
    return dbp;
  }
  function tx(store, mode, fn) {
    return open().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(store, mode), out = fn(t.objectStore(store));
        t.oncomplete = function () { res(out && out.result); };
        t.onerror = t.onabort = function () { rej(t.error); };
      });
    });
  }
  function load() { return tx('state', 'readonly', function (s) { return s.get('main'); }).then(function (x) { return x ? normalize(x) : null; }); }
  function save(state) { return tx('state', 'readwrite', function (s) { s.put(JSON.parse(JSON.stringify(state)), 'main'); }); }
  function putFile(id, blob) { return tx('files', 'readwrite', function (s) { s.put(blob, id); }); }
  function getFile(id) { return tx('files', 'readonly', function (s) { return s.get(id); }); }
  function delFile(id) { return tx('files', 'readwrite', function (s) { s.delete(id); }); }
  function wipe() { return tx('state', 'readwrite', function (s) { s.clear(); }).then(function () { return tx('files', 'readwrite', function (s) { s.clear(); }); }); }

  // ---------- הצפנה: JSON → דחיסה → AES-GCM (מפתח מ-PBKDF2) → base64url ----------
  var C = typeof crypto !== 'undefined' ? crypto : require('crypto').webcrypto;
  var ITER = 310000;
  function b64(u8) { var s = ''; for (var i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64(s) { var b = atob(s.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function pipe(u8, stream) { return new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer().then(function (a) { return new Uint8Array(a); }); }
  function key(pass, salt) {
    return C.subtle.importKey('raw', new TextEncoder().encode(String(pass)), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return C.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: ITER, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  // הבית הראשון: 1 = דחוס, 0 = לא (דפדפן ישן בלי CompressionStream)
  function seal(obj, pass) {
    var raw = new TextEncoder().encode(JSON.stringify(obj)), zip = typeof CompressionStream !== 'undefined';
    var salt = C.getRandomValues(new Uint8Array(16)), iv = C.getRandomValues(new Uint8Array(12));
    return (zip ? pipe(raw, new CompressionStream('deflate-raw')) : Promise.resolve(raw)).then(function (body) {
      return key(pass, salt).then(function (k) { return C.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, body); }).then(function (enc) {
        var e = new Uint8Array(enc), out = new Uint8Array(29 + e.length);
        out[0] = zip ? 1 : 0; out.set(salt, 1); out.set(iv, 17); out.set(e, 29);
        return b64(out);
      });
    });
  }
  function unseal(str, pass) {
    return Promise.resolve().then(function () {
      var u = unb64(String(str).trim()), salt = u.subarray(1, 17), iv = u.subarray(17, 29);
      return key(pass, salt).then(function (k) { return C.subtle.decrypt({ name: 'AES-GCM', iv: iv }, k, u.subarray(29)); }).then(function (a) {
        var body = new Uint8Array(a);
        return u[0] ? pipe(body, new DecompressionStream('deflate-raw')) : body;
      }).then(function (body) { return JSON.parse(new TextDecoder().decode(body)); });
    });
  }
  function code6() { var a = new Uint32Array(1); C.getRandomValues(a); return ('00000' + (a[0] % 1000000)).slice(-6); }

  // ---------- גיבוי: כל התיק כולל הקבצים, מוצפן בסיסמה ----------
  function toDataUrl(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(blob); }); }
  function exportBackup(state, pass) {
    var files = {};
    var ids = state.docs.map(function (d) { return d.fileId; }).filter(Boolean);
    return ids.reduce(function (p, id) { return p.then(function () { return getFile(id).then(function (b) { return b ? toDataUrl(b).then(function (u) { files[id] = u; }) : null; }); }); }, Promise.resolve())
      .then(function () { return seal({ app: 'tik-refui', at: new Date().toISOString(), state: state, files: files }, pass); });
  }
  function importBackup(str, pass) {
    return unseal(str, pass).then(function (o) {
      if (!o || o.app !== 'tik-refui') throw new Error('not-backup');
      // רק קבצים שמוטמעים בגיבוי עצמו (data:), כדי שגיבוי זדוני לא יגרום לפנייה לרשת
      var ids = Object.keys(o.files || {}).filter(function (id) { return /^[A-Za-z0-9_-]+$/.test(id) && /^data:/.test(String(o.files[id])); });
      return ids.reduce(function (p, id) { return p.then(function () { return fetch(o.files[id]).then(function (r) { return r.blob(); }).then(function (b) { return putFile(id, b); }); }); }, Promise.resolve())
        .then(function () { return normalize(megamot().cleanBackup(o.state)); });
    });
  }

  // ---------- ייבוא מכלים קיימים באתר (קריאה בלבד, לא מוחקים כלום) ----------
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function oldData() {
    var t = read('kelim-trufot'), m = read('kelim-madadim'), r = read('kelim-rofe');
    var meds = (t && Array.isArray(t.meds)) ? t.meds : [];
    var mad = m && Array.isArray(m.list) ? m.list : [];
    var rofe = r && Object.keys(r).some(function (k) { return typeof r[k] === 'string' && r[k].trim(); }) ? r : null;
    return { meds: meds, allerg: (t && t.allerg) || '', madadim: mad, rofe: rofe, any: !!(meds.length || mad.length || rofe) };
  }
  var TIMES = { b: 'בוקר', c: 'צהריים', e: 'ערב', l: 'לפני השינה' };
  function importOld(state, old, today) {
    var n = { meds: 0, events: 0 };
    old.meds.forEach(function (x) {
      if (!x.n || state.meds.some(function (m) { return m.name === x.n; })) return;
      state.meds.push({ id: uid(), name: x.n, dose: x.d || '', when: String(x.t || '').split('').map(function (c) { return TIMES[c]; }).filter(Boolean).join(', '), reason: x.o || '', doctorId: '', rx: 'ok', metrics: [] });
      n.meds++;
    });
    if (old.allerg && !state.profile.allergies) state.profile.allergies = old.allerg;
    old.madadim.slice(-60).forEach(function (x) {
      var kind = { bp: 'לחץ דם', sug: 'סוכר', kg: 'משקל', hr: 'דופק', tmp: 'חום' }[x.k];
      var id = 'mad-' + x.id;
      if (!kind || x.a === undefined || state.events.some(function (e) { return e.id === id; })) return;
      var val = x.k === 'bp' ? x.a + '/' + x.b + (x.p ? ' (דופק ' + x.p + ')' : '') : x.a;
      state.events.push({ id: id, date: String(x.w || today).slice(0, 10), text: 'מדידה – ' + kind + ': ' + val + (x.n ? ' · ' + x.n : ''), show: false, doctorIds: [], by: 'me' });
      n.events++;
    });
    if (old.rofe && !state.events.some(function (e) { return e.id === 'rofe-import'; })) {
      var all = Object.keys(old.rofe).map(function (k) { return typeof old.rofe[k] === 'string' ? old.rofe[k].trim() : ''; }).filter(Boolean).join(' · ');
      if (all) { state.events.push({ id: 'rofe-import', date: today, text: 'מדף ההכנה לרופא: ' + all.slice(0, 600), show: true, doctorIds: [], by: 'me' }); n.events++; }
    }
    return n;
  }

  // ---------- דוגמה מלאה (בדויה לגמרי) ----------
  function demo(today) {
    var M = megamot();
    var t = M.num(today || M.iso()), d = function (back) { return M.fromNum(t - back); };
    var s = empty(); s.demo = true;
    s.profile.name = 'דוגמה – דני'; s.profile.age = '34'; s.profile.allergies = 'פניצילין'; s.profile.diagnoses = 'דוגמה: כאב גב כרוני, קשיי שינה';
    s.profile.contactName = 'איש קשר לדוגמה'; s.profile.contactPhone = '050-0000000'; s.profile.metrics = ['mood', 'sleep', 'pain', 'anxiety', 'func']; s.profile.tracks = ['btl'];
    s.doctors = [
      { id: 'd1', name: 'ד״ר לוי (לדוגמה)', field: 'נפש', place: 'מרפאה לדוגמה', freq: 'פעם בחודש', next: M.fromNum(t + 4) + 'T10:30', metrics: ['mood', 'sleep', 'func'], top: ['השינה', 'התרופה החדשה', 'מכתב לוועדה'] },
      { id: 'd2', name: 'ד״ר כהן (לדוגמה)', field: 'כאב', place: 'מרפאת כאב לדוגמה', freq: 'כל 3 חודשים', next: M.fromNum(t + 18) + 'T09:00', metrics: ['pain', 'func'], top: [] },
      { id: 'd3', kind: 'talk', name: 'נועה (מטפלת בדויה לדוגמה)', field: 'נפש', other: 'עו״ס קלינית', place: 'קליניקה לדוגמה', freq: 'פעם בשבוע', next: M.fromNum(t + 6) + 'T17:00', metrics: ['mood', 'sleep', 'anxiety', 'func'], top: [],
        goals: [{ id: 'o1', text: 'לצאת מהבית פעם ביום', marks: [[d(13), 'same'], [d(6), 'up']] }, { id: 'o2', text: 'שגרה רגועה לפני השינה', marks: [[d(13), 'down'], [d(6), 'same']] }] }
    ];
    s.visits = [
      { id: 'v1', doctorId: 'd2', date: d(70), decided: 'להמשיך פיזיותרפיה ולחזור בעוד 3 חודשים.' },
      { id: 'v2', doctorId: 'd1', date: d(52), decided: 'מעקב שינה ביומן.' },
      { id: 'v3', doctorId: 'd1', date: d(22), decided: 'להתחיל תרופה לשינה ולמצב הרוח, לבדוק בעוד חודש.' },
      { id: 'v4', doctorId: 'd3', date: d(13), came: 'הקושי לצאת מהבית', took: 'להתחיל בהליכה קצרה' },
      { id: 'v5', doctorId: 'd3', date: d(6), came: 'הלילות והמתח לפני השינה', took: 'נשימה לפני שמכבים אור' }
    ];
    s.meds = [
      { id: 'm1', name: 'דולוקסטין', dose: '30 מ״ג', when: 'בוקר', times: ['08:00'], doctorId: 'd1', reason: 'מצב רוח', start: d(21), perDay: 1, pillsLeft: 28, leftDate: d(22), rx: 'ok', metrics: ['mood', 'sleep'] },
      { id: 'm2', name: 'אטוריקוקסיב', dose: '60 מ״ג', when: 'בוקר וערב', times: ['08:00', '20:00'], doctorId: 'd2', reason: 'כאב גב', start: d(70), perDay: 2, pillsLeft: 82, leftDate: d(22), rx: 'ok', metrics: ['pain', 'func'] },
      { id: 'm3', name: 'טרזודון', dose: '50 מ״ג', when: 'לפני השינה', doctorId: 'd1', reason: 'שינה', start: d(150), stop: d(60), stopReason: 'ישנוניות בבוקר', metrics: ['sleep'] }
    ];
    s.profile.took = { date: d(0), keys: ['m1-0800'] };
    s.changes = [
      { id: 'c0', medId: 'm3', date: d(150), type: 'start', dose: '50 מ״ג' }, { id: 'c1', medId: 'm3', date: d(60), type: 'stop', reason: 'ישנוניות בבוקר' },
      { id: 'c2', medId: 'm2', date: d(70), type: 'start', dose: '60 מ״ג' }, { id: 'c3', medId: 'm1', date: d(21), type: 'start', dose: '30 מ״ג', reason: 'מצב רוח ושינה' }
    ];
    s.medlog = [{ id: 'l1', medId: 'm1', date: d(14), help: 'some', side: ['בחילה'] }, { id: 'l2', medId: 'm1', date: d(2), help: 'some', side: ['יובש בפה'] }, { id: 'l3', medId: 'm3', date: d(62), help: 'no', side: ['ישנוניות'] }];
    for (var i = 41; i >= 0; i--) {
      if (i % 7 === 3) continue;
      var after = i <= 20, w = (i * 7) % 3 - 1;
      s.logs.push({ id: 'g' + i, date: d(i), by: 'me', values: { mood: (after ? 6 : 4) + w, sleep: (after ? 4 : 6) + (i % 2 ? 0 : w), pain: 6 + w, anxiety: (after ? 5 : 6) + w, func: (after ? 6 : 5) + (i % 3 ? 0 : w) } });
    }
    s.events = [
      { id: 'e1', date: d(9), text: 'לילה כמעט בלי שינה, קמתי ארבע פעמים', show: true, doctorIds: ['d1'], by: 'me' },
      { id: 'e2', date: d(5), text: 'כאב חזק אחרי ישיבה ארוכה', show: true, doctorIds: ['d2'], by: 'me' },
      { id: 'e3', date: d(2), text: 'יצאתי לקניות לבד, היה מלחיץ והצלחתי', show: true, doctorIds: ['d3'], by: 'me' }
    ];
    s.tasks = [{ id: 't1', doctorId: 'd1', text: 'בדיקת דם', type: 'test', due: d(-3), done: false }, { id: 't2', doctorId: 'd2', text: 'הפניה לפיזיותרפיה', type: 'referral', due: d(-20), expires: d(-45), done: true, doneAt: d(40) }, { id: 't3', doctorId: 'd3', text: 'נשימה של שלוש דקות לפני השינה', type: 'practice', dates: [d(5), d(3), d(1)], done: false }];
    s.docs = [{ id: 'x1', doctorId: 'd1', visitId: 'v3', date: d(22), title: 'סיכום ביקור (לדוגמה)', text: 'תאריך ביקור: לדוגמה\nתלונה עיקרית: קשיי שינה\nהמלצות: להתחיל דולוקסטין 30 מ״ג, מעקב בעוד חודש' }];
    s.questions = [{ id: 'q1', doctorId: 'd1', text: 'כמה זמן עד שהתרופה אמורה להשפיע?', done: false }, { id: 'q2', doctorId: 'd3', text: 'איך מתמודדים עם תור בסופר', done: false }];
    return s;
  }

  var api = { empty: empty, normalize: normalize, uid: uid, load: load, save: save, putFile: putFile, getFile: getFile, delFile: delFile, wipe: wipe, seal: seal, unseal: unseal, code6: code6, exportBackup: exportBackup, importBackup: importBackup, oldData: oldData, importOld: importOld, demo: demo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else (root.TR = root.TR || {}).db = api;
})(typeof window !== 'undefined' ? window : this);
