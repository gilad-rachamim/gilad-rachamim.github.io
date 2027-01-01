// התיק הרפואי: אחסון בטלפון (IndexedDB), הצפנה לקישור ולגיבוי, ייבוא מכלים קיימים, ונתוני הדוגמה.
// שום דבר כאן לא נשלח לרשת. נטען גם ב-node לבדיקות (ההצפנה והדוגמה).
(function (root) {
  'use strict';
  // IDB_VER = גרסת המסד (לא מעלים אותה: לשונית ישנה הייתה חוסמת). VER = גרסת התיק (state.v), לפיה עושים העברות.
  var DB = 'kelim-tik-refui', IDB_VER = 1, VER = 1;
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
    // שדות שהקוד הזה לא מכיר (נוספו בגרסה חדשה) עוברים כמו שהם, כדי ששמירה לא תמחק אותם
    Object.keys(x).forEach(function (k) { if (['v', 'demo', 'profile', '__proto__', 'constructor', 'prototype'].indexOf(k) < 0 && LISTS.indexOf(k) < 0) s[k] = x[k]; });
    if (newer(x)) s.v = x.v;
    return s;
  }
  // תיק שנשמר בגרסה חדשה יותר מהקוד שרץ: קוראים בלבד
  function newer(x) { return !!x && typeof x.v === 'number' && isFinite(x.v) && x.v > VER; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function megamot() { return typeof module !== 'undefined' && module.exports ? require('./tik-refui-megamot.js') : root.TR.m; }

  // ---------- IndexedDB ----------
  var dbp = null;
  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var q = indexedDB.open(DB, IDB_VER), failed = false;
      q.onupgradeneeded = function () { var d = q.result; if (!d.objectStoreNames.contains('state')) d.createObjectStore('state'); if (!d.objectStoreNames.contains('files')) d.createObjectStore('files'); };
      q.onsuccess = function () {
        var d = q.result;
        if (failed) { d.close(); return; }
        d.onversionchange = function () { d.close(); dbp = null; };
        res(d);
      };
      q.onerror = function () { dbp = null; rej(q.error); };
      q.onblocked = function () { failed = true; dbp = null; rej(new Error('blocked')); };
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
  // rev = מספר השמירה. עותק ישן יותר ממה ששמור (או תיק שנמחק בינתיים) = נשמר בלשונית אחרת
  function stale(old, state) { var mine = state.rev || 0; return old ? (old.rev || 0) > mine : mine > 0; }
  var channel = null, hooks = { stale: null, changed: null };
  function listen(onStale, onChanged) {
    hooks.stale = onStale; hooks.changed = onChanged;
    if (channel || typeof BroadcastChannel === 'undefined') return;
    channel = new BroadcastChannel('tik-refui');
    channel.onmessage = function () { if (hooks.changed) hooks.changed(); };
  }
  // לא כותבים דוגמה, לא דורסים תיק מגרסה חדשה, ולא דורסים מה שנשמר בלשונית אחרת
  function save(state) {
    if (state.demo) return Promise.reject(new Error('demo'));
    if (newer(state)) return Promise.reject(new Error('newer'));
    var stop = '', before = state.rev;
    return tx('state', 'readwrite', function (s) {
      var g = s.get('main');
      g.onsuccess = function () {
        if (newer(g.result)) stop = 'newer';
        else if (stale(g.result, state)) stop = 'stale';
        else { state.rev = (state.rev || 0) + 1; s.put(JSON.parse(JSON.stringify(state)), 'main'); }
      };
    }).then(function () {
      if (!stop) { if (channel) channel.postMessage('saved'); return; }
      if (stop === 'stale' && hooks.stale) hooks.stale();
      throw new Error(stop);
    }, function (e) { state.rev = before; throw e; });
  }
  // ---------- ביטול שחזור: המצב שלפני השחזור נשמר שבוע באותו מחסן ----------
  var UNDO_MS = 7 * 86400000;
  function rawState(k) { return tx('state', 'readonly', function (s) { return s.get(k); }); }
  function keepPrev() {
    return rawState('main').then(function (x) {
      if (!x) return 0;
      var at = Date.now();
      return tx('state', 'readwrite', function (s) { s.put({ at: at, state: x }, 'prev'); }).then(function () { return at; });
    });
  }
  function dropPrev() { return tx('state', 'readwrite', function (s) { s.delete('prev'); }); }
  function fileIds(state) { return (state && state.docs || []).map(function (d) { return d.fileId; }).filter(Boolean); }
  // אחרי שבוע: מוחקים את העותק, ואת הקבצים שרק הוא הצביע עליהם. מחזיר מתי נשמר, או 0
  function prevAt() {
    return rawState('prev').then(function (p) {
      if (!p) return 0;
      if (Date.now() - p.at < UNDO_MS) return p.at;
      return rawState('main').then(function (now) {
        var used = fileIds(now);
        return fileIds(p.state).filter(function (id) { return used.indexOf(id) < 0; })
          .reduce(function (q, id) { return q.then(function () { return delFile(id); }); }, Promise.resolve())
          .then(dropPrev).then(function () { return 0; });
      });
    });
  }
  function undoRestore() {
    return Promise.all([rawState('prev'), rawState('main')]).then(function (r) {
      if (!r[0]) throw new Error('no-prev');
      var s = normalize(r[0].state);
      s.rev = r[1] && r[1].rev || 0;
      return save(s).then(dropPrev).then(function () { return s; });
    });
  }
  function writable() { return tx('state', 'readonly', function (s) { return s.get('main'); }).then(function (x) { if (newer(x)) throw new Error('newer'); }); }
  function putFile(id, blob) { return tx('files', 'readwrite', function (s) { s.put(blob, id); }); }
  function getFile(id) { return tx('files', 'readonly', function (s) { return s.get(id); }); }
  function delFile(id) { return writable().then(function () { return tx('files', 'readwrite', function (s) { s.delete(id); }); }); }
  function wipe() { return writable().then(function () { return tx('state', 'readwrite', function (s) { s.clear(); }); }).then(function () { return tx('files', 'readwrite', function (s) { s.clear(); }); }); }

  // ---------- כתיבה בזמן שמוצגת הדוגמה: מה שהמשתמש הוסיף עובר לתיק שלו ----------
  // before = הדוגמה לפני הכתיבה, now = אחריה, mine = התיק הקיים (או null). לא דורסים כלום, ושום דבר מהדוגמה לא עובר.
  function adopt(before, now, mine) {
    var copy = function (o) { return JSON.parse(JSON.stringify(o)); };
    var out = normalize(copy(mine || empty())), count = 0, stand = {};
    var ids = function (list) { var m = {}; (list || []).forEach(function (o) { m[o.id] = o; }); return m; };
    var demoDocs = ids(before.doctors), demoMeds = ids(before.meds);
    // שאלה, ביקור או בקשה חייבים מטפל כדי להופיע: במקום המטפל שבדוגמה נוצר "המטפל שלי"
    function standIn(id) {
      if (stand[id]) return stand[id];
      var d = (now.doctors || []).filter(function (x) { return x.id === id; })[0] || demoDocs[id];
      var n = { id: uid(), name: 'Mon thérapeute (à mettre à jour)', kind: d.kind || '', field: 'Autre', metrics: [], top: [] };
      if (d.next && d.next !== demoDocs[id].next) n.next = d.next;
      out.doctors.push(n);
      return (stand[id] = n.id);
    }
    LISTS.forEach(function (k) {
      var was = ids(before[k]), have = ids(out[k]);
      (now[k] || []).forEach(function (item) {
        if (was[item.id] || have[item.id]) return;
        var o = copy(item);
        if ((k === 'changes' || k === 'medlog') && demoMeds[o.medId]) return;
        if (o.doctorId && demoDocs[o.doctorId]) o.doctorId = k === 'questions' || k === 'visits' || k === 'requests' ? standIn(o.doctorId) : '';
        if (o.doctorIds) o.doctorIds = o.doctorIds.filter(function (d) { return !demoDocs[d]; });
        out[k].push(o); count++;
      });
    });
    Object.keys(now.profile || {}).forEach(function (k) {
      var a = before.profile[k], b = now.profile[k], cur = out.profile[k];
      // סימונים על נתוני הדוגמה והגדרות תצוגה אינם "משהו שנכתב": לא שואלים עליהם
      if (k === 'took' || k === 'did' || k === 'sv' || JSON.stringify(a) === JSON.stringify(b)) return;
      if (k === 'settings') { if (!cur) out.profile[k] = copy(b); return; }
      if (k === 'custom' || k === 'tracks') {
        var old = (a || []).map(function (x) { return JSON.stringify(x); });
        b.forEach(function (x) { if (old.indexOf(JSON.stringify(x)) < 0 && (cur || []).indexOf(x) < 0) { (out.profile[k] = out.profile[k] || []).push(copy(x)); count++; } });
      } else if (!cur || (Array.isArray(cur) && !cur.length)) { out.profile[k] = copy(b); count++; }
    });
    return { state: out, count: count };
  }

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
  // קוד לקישור המוצפן: 10 תווים בלי דומים (0/O, 1/I/L). בית מעל הכפולה האחרונה נזרק, כדי שלא תהיה הטיה
  var ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', FAIR = 256 - 256 % ABC.length;
  function linkCode() {
    var out = '', a = new Uint8Array(16);
    while (out.length < 10) {
      C.getRandomValues(a);
      for (var i = 0; i < a.length && out.length < 10; i++) if (a[i] < FAIR) out += ABC[a[i] % ABC.length];
    }
    return out;
  }
  function showCode(code) { return code.slice(0, 5) + '-' + code.slice(5); }
  // מה שהוקלד → מה שהוצפן: בלי מקף ורווחים, באותיות גדולות (קוד ישן של 6 ספרות נשאר כמו שהוא)
  function cleanCode(typed) { return String(typed).toUpperCase().replace(/[^A-Z0-9]/g, ''); }

  // ---------- גיבוי: כל התיק כולל הקבצים, מוצפן בסיסמה ----------
  function toDataUrl(blob) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(blob); }); }
  // הגיבוי נבנה כולו בזיכרון: מעל BACKUP_MAX הדפדפן לא יצליח להכין או לפתוח אותו
  var BACKUP_BIG = 80 * 1048576, BACKUP_MAX = 250 * 1048576;
  function filesSize(state) {
    var total = 0;
    return state.docs.reduce(function (p, d) { return p.then(function () { return d.fileId && !d.draft ? getFile(d.fileId).then(function (b) { total += b && b.size || 0; }) : null; }); }, Promise.resolve()).then(function () { return total; });
  }
  function exportBackup(state, pass) {
    var files = {};
    // טיוטות שעוד לא אושרו לא נכנסות לגיבוי
    state = Object.assign({}, state, { docs: state.docs.filter(function (d) { return !d.draft; }) });
    var ids = state.docs.map(function (d) { return d.fileId; }).filter(Boolean);
    return filesSize(state).then(function (n) { if (n > BACKUP_MAX) throw new Error('too-big'); })
      .then(function () { return ids.reduce(function (p, id) { return p.then(function () { return getFile(id).then(function (b) { return b ? toDataUrl(b).then(function (u) { files[id] = u; }) : null; }); }); }, Promise.resolve()); })
      .then(function () { return seal({ app: 'tik-refui', at: new Date().toISOString(), state: state, files: files }, pass); });
  }
  function importBackup(str, pass) {
    return unseal(str, pass).then(function (o) {
      if (!o || o.app !== 'tik-refui') throw new Error('not-backup');
      if (newer(o.state)) throw new Error('newer');
      // רק קבצים שמוטמעים בגיבוי עצמו (data:), כדי שגיבוי זדוני לא יגרום לפנייה לרשת
      var ids = Object.keys(o.files || {}).filter(function (id) { return /^[A-Za-z0-9_-]+$/.test(id) && /^data:/.test(String(o.files[id])); });
      return ids.reduce(function (p, id) { return p.then(function () { return fetch(o.files[id]).then(function (r) { return r.blob(); }).then(function (b) { return putFile(id, b); }); }); }, Promise.resolve())
        .then(load)
        .then(function (now) {
          var s = normalize(megamot().cleanBackup(o.state)), have = {};
          // השחזור ממשיך את ספירת השמירות של הטלפון הזה, לא של הטלפון שגיבה
          delete s.rev;
          if (now && now.rev) s.rev = now.rev;
          s.docs.forEach(function (d) { have[d.id] = true; });
          // מסמכים שמחכים לאישור לא נמצאים בגיבוי, ולכן השחזור לא מוחק אותם
          if (now) now.docs.forEach(function (d) { if (d.draft && !have[d.id]) s.docs.push(d); });
          return s;
        });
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
  var TIMES = { b: 'morning', c: 'noon', e: 'evening', l: 'Avant le sommeil' };
  function importOld(state, old, today) {
    var n = { meds: 0, events: 0 };
    old.meds.forEach(function (x) {
      if (!x.n || state.meds.some(function (m) { return m.name === x.n; })) return;
      state.meds.push({ id: uid(), name: x.n, dose: x.d || '', when: String(x.t || '').split('').map(function (c) { return TIMES[c]; }).filter(Boolean).join(', '), reason: x.o || '', doctorId: '', rx: 'ok', metrics: [] });
      n.meds++;
    });
    if (old.allerg && !state.profile.allergies) state.profile.allergies = old.allerg;
    old.madadim.slice(-60).forEach(function (x) {
      var kind = { bp: 'Tension artérielle', sug: 'Sucre', kg: 'Poids', hr: 'Pouls', tmp: 'brown' }[x.k];
      var id = 'mad-' + x.id;
      if (!kind || x.a === undefined || state.events.some(function (e) { return e.id === id; })) return;
      var val = x.k === 'bp' ? x.a + '/' + x.b + (x.p ? ' (pouls ' + x.p + ')' : '') : x.a;
      state.events.push({ id: id, date: String(x.w || today).slice(0, 10), text: 'Mesure – ' + kind + ': ' + val + (x.n ? ' · ' + x.n : ''), show: false, doctorIds: [], by: 'me' });
      n.events++;
    });
    if (old.rofe && !state.events.some(function (e) { return e.id === 'rofe-import'; })) {
      var all = Object.keys(old.rofe).map(function (k) { return typeof old.rofe[k] === 'string' ? old.rofe[k].trim() : ''; }).filter(Boolean).join(' · ');
      if (all) { state.events.push({ id: 'rofe-import', date: today, text: 'Étagère de préparation aux consultations : ' + all.slice(0, 600), show: true, doctorIds: [], by: 'me' }); n.events++; }
    }
    return n;
  }

  // ---------- דוגמה מלאה (בדויה לגמרי) ----------
  function demo(today) {
    var M = megamot();
    var t = M.num(today || M.iso()), d = function (back) { return M.fromNum(t - back); };
    var s = empty(); s.demo = true;
    s.profile.name = 'Exemple – Danny'; s.profile.age = '34'; s.profile.allergies = 'Pénicilline'; s.profile.diagnoses = 'Exemple : douleurs dorsales chroniques, troubles du sommeil';
    s.profile.contactName = 'Exemple de personne à contacter'; s.profile.contactPhone = '050-0000000'; s.profile.metrics = ['mood', 'sleep', 'pain', 'anxiety', 'func']; s.profile.tracks = ['btl'];
    s.doctors = [
      { id: 'd1', name: 'Dr Levy (exemple)', field: 'Esprit', place: 'Exemple de clinique', freq: 'Une fois par mois', next: M.fromNum(t + 4) + 'T10:30', metrics: ['mood', 'sleep', 'func'], top: ['Sommeil', 'Le nouveau médicament', 'Lettre à la commission'] },
      { id: 'd2', name: 'Dr Cohen (exemple)', field: 'pain', place: 'Exemple de clinique de la douleur', freq: 'Tous les 3 mois', next: M.fromNum(t + 18) + 'T09:00', metrics: ['pain', 'func'], top: [] },
      { id: 'd3', kind: 'talk', name: 'Noa (thérapeute fictive, à titre d\'exemple)', field: 'Esprit', other: 'Assistant social clinicien', place: 'Exemple de cabinet', freq: 'Une fois par semaine', next: M.fromNum(t + 6) + 'T17:00', metrics: ['mood', 'sleep', 'anxiety', 'func'], top: [],
        goals: [{ id: 'o1', text: 'Sortir de chez soi une fois par jour', marks: [[d(13), 'same'], [d(6), 'up']] }, { id: 'o2', text: 'Une routine calme au coucher', marks: [[d(13), 'down'], [d(6), 'same']] }] }
    ];
    s.visits = [
      { id: 'v1', doctorId: 'd2', date: d(70), decided: 'Poursuivre la kinésithérapie et revenir dans 3 mois.' },
      { id: 'v2', doctorId: 'd1', date: d(52), decided: 'Noter son sommeil dans un journal.' },
      { id: 'v3', doctorId: 'd1', date: d(22), decided: 'Débuter un traitement pour le sommeil et l\'humeur, bilan dans un mois.' },
      { id: 'v4', doctorId: 'd3', date: d(13), came: 'Difficulté à sortir de chez soi', took: 'Commencer par une courte marche' },
      { id: 'v5', doctorId: 'd3', date: d(6), came: 'Nuits et tensions avant le sommeil', took: 'Respiration avant d\'éteindre la lumière' }
    ];
    s.meds = [
      { id: 'm1', name: 'Duloxétine', dose: '30 mg', when: 'morning', times: ['08:00'], doctorId: 'd1', reason: 'Humeur', start: d(21), perDay: 1, pillsLeft: 28, leftDate: d(22), rx: 'ok', metrics: ['mood', 'sleep'] },
      { id: 'm2', name: 'Étoricoxib', dose: '60 mg', when: 'Matin et soir', times: ['08:00', '20:00'], doctorId: 'd2', reason: 'Douleurs dorsales', start: d(70), perDay: 2, pillsLeft: 82, leftDate: d(22), rx: 'ok', metrics: ['pain', 'func'] },
      { id: 'm3', name: 'Trazodone', dose: '50 mg', when: 'Avant le sommeil', doctorId: 'd1', reason: 'Sommeil', start: d(150), stop: d(60), stopReason: 'Somnolence le matin', metrics: ['sleep'] }
    ];
    s.profile.took = { date: d(0), keys: ['m1-0800'] };
    s.changes = [
      { id: 'c0', medId: 'm3', date: d(150), type: 'start', dose: '50 mg' }, { id: 'c1', medId: 'm3', date: d(60), type: 'stop', reason: 'Somnolence le matin' },
      { id: 'c2', medId: 'm2', date: d(70), type: 'start', dose: '60 mg' }, { id: 'c3', medId: 'm1', date: d(21), type: 'start', dose: '30 mg', reason: 'Humeur et sommeil' }
    ];
    s.medlog = [{ id: 'l1', medId: 'm1', date: d(14), help: 'some', side: ['Nausées'] }, { id: 'l2', medId: 'm1', date: d(2), help: 'some', side: ['Bouche sèche'] }, { id: 'l3', medId: 'm3', date: d(62), help: 'no', side: ['Somnolence'] }];
    for (var i = 41; i >= 0; i--) {
      if (i % 7 === 3) continue;
      var after = i <= 20, w = (i * 7) % 3 - 1;
      s.logs.push({ id: 'g' + i, date: d(i), by: 'me', values: { mood: (after ? 6 : 4) + w, sleep: (after ? 4 : 6) + (i % 2 ? 0 : w), pain: 6 + w, anxiety: (after ? 5 : 6) + w, func: (after ? 6 : 5) + (i % 3 ? 0 : w) } });
    }
    s.events = [
      { id: 'e1', date: d(9), text: 'Une nuit avec presque pas de sommeil, je me suis levé quatre fois', show: true, doctorIds: ['d1'], by: 'me' },
      { id: 'e2', date: d(5), text: 'Douleur intense après une longue station assise', show: true, doctorIds: ['d2'], by: 'me' },
      { id: 'e3', date: d(2), text: 'Je suis allé faire les courses seul, c\'était stressant mais je l\'ai fait', show: true, doctorIds: ['d3'], by: 'me' }
    ];
    s.tasks = [{ id: 't1', doctorId: 'd1', text: 'Prise de sang', type: 'test', due: d(-3), done: false }, { id: 't2', doctorId: 'd2', text: 'Adressage en kinésithérapie', type: 'referral', due: d(-20), expires: d(-45), done: true, doneAt: d(40) }, { id: 't3', doctorId: 'd3', text: 'Trois minutes de respiration avant le sommeil', type: 'practice', dates: [d(5), d(3), d(1)], done: false }];
    s.docs = [{ id: 'x1', doctorId: 'd1', visitId: 'v3', date: d(22), title: 'Compte rendu de consultation (exemple)', text: 'Date de consultation : exemple\nMotif principal : troubles du sommeil\nRecommandations : débuter duloxétine 30 mg, suivi dans un mois' }];
    s.questions = [{ id: 'q1', doctorId: 'd1', text: 'Dans combien de temps le médicament doit-il agir ?', done: false }, { id: 'q2', doctorId: 'd3', text: 'Comment gérer la file d\'attente au supermarché', done: false }];
    return s;
  }

  var api = { VER: VER, stale: stale, listen: listen, keepPrev: keepPrev, dropPrev: dropPrev, prevAt: prevAt, undoRestore: undoRestore, newer: newer, adopt: adopt, empty: empty, normalize: normalize,uid: uid, load: load, save: save, putFile: putFile, getFile: getFile, delFile: delFile, wipe: wipe, seal: seal, unseal: unseal, linkCode: linkCode, showCode: showCode, cleanCode: cleanCode,exportBackup: exportBackup, filesSize: filesSize, BACKUP_BIG: BACKUP_BIG, BACKUP_MAX: BACKUP_MAX, importBackup: importBackup, oldData: oldData, importOld: importOld, demo: demo };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else (root.TR = root.TR || {}).db = api;
})(typeof window !== 'undefined' ? window : this);
