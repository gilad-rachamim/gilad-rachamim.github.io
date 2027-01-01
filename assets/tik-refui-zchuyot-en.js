// התיק הרפואי: "מה לבקש מהרופא" (מסמכים שרק המטפל נותן – בלי סכומים ובלי קביעת זכאות)
// ולשונית "עוד": פרטים, כרטיס חירום, סיכום חודשי, דפוסים, מלווה, נעילה, גיבוי.
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db, C = TR.core;
  if (!C) return;
  var views = TR.views, acts = TR.acts, ui = TR.ui, esc = C.esc, btn = C.btn;
  function S() { return TR.state; }

  var LETTER = 'A recent medical letter with a diagnosis and functional details';
  var T_SUM = 'Treatment summary from your therapist (psychologist, social worker, physiotherapist)';
  var T_FUNC = 'Functional letter from your therapist';
  var TRACKS = [
    { id: 'btl', name: 'Bituach Leumi – general disability', items: [LETTER, 'Follow-up summary (how often you\'re treated and what has been tried)', 'Medical information summary and medication list', T_SUM, T_FUNC] },
    { id: 'btl_s', name: 'Bituach Leumi – special services', items: [LETTER, 'Details of what daily help is needed (bathing, dressing, eating, moving around at home, supervision)', 'Recommendation for a companion, if the doctor thinks one is needed'] },
    { id: 'btl_n', name: 'Bituach Leumi – mobility', items: ['Specialist\'s letter on your mobility condition', 'Details of walking distance and use of assistive devices', 'Recent imaging and tests as directed by the doctor'] },
    { id: 'shikum', name: 'Ministry of Defense Rehabilitation Department', items: [LETTER, 'Recommendation for treatment or rehabilitation', 'Letter about a worsening, if there is one', 'Form or referral as required by the Department', T_SUM, T_FUNC] },
    { id: 'tax', name: 'Income tax', items: [LETTER, 'The designated medical form for the medical committee', 'Medical information summary'] },
    { id: 'kupa', name: 'Health fund', items: ['Request for approval of an off-formulary medication, with justification', 'Referral and payment commitment for a test or treatment', 'Treatment recommendation from a specialist'] },
    { id: 'tav', name: 'Disabled parking permit', items: ['Medical letter about a walking limitation', 'Medical information summary'] },
    { id: 'work', name: 'Work or studies – accommodations', items: ['Letter recommending accommodations (exactly what, and for how long)', 'Sick note for the required period', T_SUM, T_FUNC] },
    { id: 'siud', name: 'Long-term care', items: ['A recent medical letter with functional and cognitive details', 'List of medications and diagnoses'] },
    { id: 'vaada', name: 'Upcoming medical committee', items: [LETTER, 'Follow-up summary from each therapist', 'A list of all treatments tried (found here: "All the treatment lines I\'ve tried")', 'Recent test results', T_SUM, T_FUNC] }
  ];
  var WORDS = [[/PTSD|פוסט.?טראומ|דחק בתר/i, ['shikum', 'btl'], 'PTSD'], [/פיברומיאלגי|fibromyalgia/i, ['btl', 'kupa'], 'Fibromyalgia'], [/ניידות|כיסא גלגלים|קביים|הליכון|מרחק הליכה/, ['btl_n', 'tav'], 'Mobility'], [/דמנציה|אלצהיימר|השגחה/, ['siud'], 'Need for supervision'], [/נכה צה|אגף השיקום|משרד הביטחון/, ['shikum'], 'Ministry of Defense Rehabilitation Department'], [/סרטן|אונקולוג|טרשת|Crohn|קרוהן|קוליטיס/i, ['btl', 'tax'], 'Prolonged illness'], [/ADHD|הפרעת קשב|לקות למידה/i, ['work'], 'Accommodations']];

  function suggestions() {
    var text = S().docs.filter(function (d) { return !d.draft; }).map(function (d) { return d.text; }).join('\n') + '\n' + (S().profile.diagnoses || ''), have = S().profile.tracks || [], out = [];
    WORDS.forEach(function (w) { if (w[0].test(text)) w[1].forEach(function (t) { if (have.indexOf(t) < 0 && !out.some(function (o) { return o.id === t; })) out.push({ id: t, why: w[2] }); }); });
    return out.slice(0, 4);
  }
  function request(track, item) {
    if (item === T_SUM) return 'Hello, for the purpose of ' + track.name + ' I would appreciate a treatment summary. If possible, please include: how long the treatment has been going on, how often, what we\'re working on in general terms (only what is appropriate to share) and how the progress has been. Thank you.';
    if (item === T_FUNC) return 'Hello, for the purpose of ' + track.name + ' I would appreciate a functional letter. If possible, please include: how the difficulty affects daily life, work or studies, and relationships, with examples from what you\'ve seen in treatment. Thank you.';
    return 'Hello, for the purpose of ' + track.name + ' I need a document that only a treating doctor can give: ' + item + '. It\'s important that it include: the diagnosis, since when, how it affects daily functioning, and which treatments have already been tried. Thank you.';
  }
  views.rights = function () {
    var have = S().profile.tracks || [];
    var h = '<p class="tr-soft">Nothing here determines who is entitled to what. This is a list of documents worth asking your doctor for, all subject to approvals. Ask the doctor and whoever is handling the request.</p>';
    var sug = suggestions();
    if (sug.length) h += '<div class="tr-card"><h3>Possibly relevant to you (based on the documents)</h3><ul class="tr-list">' + sug.map(function (s) { return '<li><span>' + esc(M.byId(TRACKS, s.id).name) + ' <small>because this appears: ' + esc(s.why) + '</small></span>' + btn('track', 'Select', s.id, 'tr-sm') + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-card"><h3>Which tracks are relevant?</h3><div class="tr-chips">' + TRACKS.map(function (t) { return '<label class="tr-chip"><input type="checkbox" data-chg="track" data-id="' + t.id + '"' + (have.indexOf(t.id) >= 0 ? ' checked' : '') + '><span>' + t.name + '</span></label>'; }).join('') + '</div></div>';
    h += TRACKS.filter(function (t) { return have.indexOf(t.id) >= 0; }).map(function (t) {
      return '<div class="tr-card"><h3>' + t.name + '</h3><ul class="tr-list">' + t.items.map(function (item, i) {
        var r = S().requests.filter(function (z) { return z.track === t.id && z.item === item; })[0];
        return '<li><span>' + item + (r ? ' <small>' + (r.got ? '✔ Received' : 'On the visit sheet for ' + esc(C.docName(r.doctorId))) + '</small>' : '') + '</span><span class="tr-row">' +
          btn('req_text', 'Nusach', t.id + ':' + i, 'tr-sm') + (r ? (r.got ? '' : btn('req_got', 'Received', r.id, 'tr-sm')) + btn('req_off', 'Remove', r.id, 'tr-sm') : btn('req_add', 'To request', t.id + ':' + i, 'tr-sm')) + '</span></li>';
      }).join('') + '</ul></div>';
    }).join('');
    h += '<div class="tr-card"><h3>What\'s important to include in the letter</h3><ul><li>Diagnosis and since when</li><li>How it affects daily functioning, with examples</li><li>How long it has lasted and the expected outlook</li><li>Which treatments and medications were tried and what happened with them</li></ul><div class="tr-row">' + btn('lines', 'Print all the treatment lines I\'ve tried', '', 'tr-sm') + '</div></div>';
    h += '<p class="tr-mute">More tools: <a href="/kelim/shikum/tik/">File for the Rehabilitation Department</a> · <a href="/kelim/shikum/vaada/">Preparing for a medical committee</a> · <a href="/kelim/shikum/yoman/">Pain and function diary</a></p>';
    return h;
  };
  acts.track = function (id, el) {
    var t = S().profile.tracks = S().profile.tracks || [], i = t.indexOf(id), on = el.type === 'checkbox' ? el.checked : true;
    if (on && i < 0) t.push(id); if (!on && i >= 0) t.splice(i, 1);
    C.used('track'); C.save();
  };
  function parse(id) { var p = id.split(':'), t = M.byId(TRACKS, p[0]); return { t: t, item: t.items[+p[1]] }; }
  acts.req_text = function (id) {
    var p = parse(id); TR.reqText = request(p.t, p.item);
    C.sheet('Wording for a request to the doctor', '<p class="tr-q">' + esc(TR.reqText) + '</p><div class="tr-row">' + btn('req_copy', 'Copy', '', 'tr-main') + btn('req_wa', 'WhatsApp') + '</div>');
  };
  acts.req_copy = function () { C.used('req_copy'); C.copy(TR.reqText); };
  acts.req_wa = function () { C.used('req_wa'); C.wa(TR.reqText); };
  acts.req_add = function (id) {
    var p = parse(id);
    if (!S().doctors.length) { C.toast('First add a doctor in the "Doctors" tab.'); return; }
    var talk = S().doctors.filter(function (d) { return d.kind === 'talk'; })[0];
    C.form('Whom to ask?', [{ k: 'doctorId', l: 'Doctor or therapist', t: 'select', o: C.docOptions(false), v: talk && (p.item === T_SUM || p.item === T_FUNC) ? talk.id : '' }], function (o) {
      S().requests.push({ id: DB.uid(), doctorId: o.doctorId, track: p.t.id, item: p.item, got: false });
      C.used('req_add'); C.save('Added to the visit sheet ✓');
    }, { ok: 'Add' });
  };
  acts.req_got = function (id) { M.byId(S().requests, id).got = true; C.save('Marked: received'); };
  acts.req_off = function (id) { S().requests = S().requests.filter(function (r) { return r.id !== id; }); C.save(); };

  // ========== 9. עוד ==========
  function flag(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { if (v === '') localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  // שורה רגועה במסך הבית: 10 רישומים ויותר בלי שום גיבוי חדש
  TR.homeBackup = function () {
    var last = flag('tr-backup');
    if (S().demo || S().logs.filter(function (l) { return !last || l.date > last; }).length < 10) return '';
    return '<p class="tr-soft">It\'s worth saving a copy of your file – it takes a minute. ' + btn('backup', 'Save a copy', '', 'tr-sm') + '</p>';
  };
  // האם הדפדפן הבטיח לא למחוק, ומה עושים באייפון
  function storageLine() {
    if (S().demo) return '';
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var home = navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    return (TR.persisted === undefined ? '' : '<p class="tr-mute">' + (TR.persisted ? '✔ Storage is protected: the browser won\'t delete your file on its own.' : 'Storage is not protected: the browser may delete your file when space runs low or if you don\'t visit for a long time.') + '</p>') +
      (ios && !home ? '<p class="tr-mute">On iPhone, it\'s a good idea to "Add to Home Screen" (from the Share button). Save a backup first, because your file may open empty there, and then you restore it.</p>' : '');
  }
  views.more = function () {
    var p = S().profile, ms = M.monthSummary(S(), C.today()), pats = M.patterns(S(), C.today());
    var last = flag('tr-backup'), stale = !S().demo && (!last || M.num(C.today()) - M.num(last) > 30);
    var tasks = S().tasks.filter(function (k) { return !k.done && (k.type === 'test' || k.type === 'referral'); });
    return '<div class="tr-card"><h3>Your month in one line</h3><p><b>' + ms.tally + '</b></p><ul>' + ms.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><div class="tr-row">' + btn('month_wa', 'Share with a companion', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Recurring patterns</h3>' + (pats.length ? '<ul>' + pats.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '<p class="tr-mute">No clear pattern yet. The more you record, the easier it is to see.</p>') + '</div>' +
      '<div class="tr-card"><h3>Tests and referrals</h3><p>' + (tasks.length ? tasks.length + ' open: ' + esc(tasks.map(function (k) { return k.text + (k.expires && M.num(k.expires) < M.num(C.today()) ? ' (expired)' : k.waiting ? ' (awaiting a reply)' : ''); }).join(', ')) : 'No open tests or referrals.') + '</p></div>' +
      '<div class="tr-card"><h3>My details and emergency card</h3><p class="tr-mute">Medications, allergies, diagnoses and a contact person – to print for your wallet or as an image for your lock screen.</p><div class="tr-row">' + btn('profile', 'My details', '', 'tr-sm') + btn('card_print', 'Print card', '', 'tr-sm') + btn('card_img', 'Save as image', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Companion mode</h3><label class="tr-check"><input type="checkbox" data-chg="companion"' + (p.companion ? ' checked' : '') + '> <span>A partner or parent is now recording "from the side" (will be marked as a companion\'s observation)</span></label></div>' +
      '<div class="tr-card"><h3>Code lock</h3><p class="tr-mute">For a shared or borrowed phone. The lock hides the screen; it does not encrypt the data.</p><div class="tr-row">' + (flag('tr-pin') ? btn('pin_off', 'Remove lock', '', 'tr-sm') + btn('lock_now', 'Lock now', '', 'tr-sm') : btn('pin_on', 'Set a code', '', 'tr-sm')) + '</div></div>' +
      '<div class="tr-card"><h3>Backup and moving to another phone</h3><p class="' + (stale ? 'tr-warn' : 'tr-mute') + '"><b>Clearing browser data or switching phones erases the file.</b> ' + (last ? 'Last backup: ' + M.he(last) + '.' : 'No backup yet.') + ' It\'s a good idea to back up once a month.</p>' + storageLine() + '<div class="tr-row">' + btn('backup', 'Save a backup file', '', 'tr-main') + '<label class="tr-b tr-file">Restore from backup<input type="file" accept=".tik,application/octet-stream,text/plain" data-chg="restore"></label>' + (TR.undoAt ? btn('undo_restore', 'Undo the last restore', '', 'tr-sm') : '') + btn('import_old', 'Import from other tools on the site', '', 'tr-sm') + btn('wipe', 'Delete the whole file', '', 'tr-sm') + '</div></div>';
  };
  acts.month_wa = function () { var ms = M.monthSummary(S(), C.today()); C.used('month'); C.wa('My month: ' + ms.tally + '\n' + ms.lines.join('\n')); };
  acts.profile = function () {
    var p = S().profile;
    C.form('My details', [{ k: 'name', l: 'Name', v: p.name }, { k: 'age', l: 'Age (optional)', v: p.age }, { k: 'allergies', l: 'Allergies', v: p.allergies }, { k: 'diagnoses', l: 'Diagnoses', t: 'area', v: p.diagnoses }, { k: 'contactName', l: 'Emergency contact', v: p.contactName }, { k: 'contactPhone', l: 'Their phone', t: 'tel', v: p.contactPhone }],
      function (o) { Object.assign(p, o); C.save('Saved'); });
  };
  function cardLines() {
    var p = S().profile;
    return [['Name', [p.name, p.age && 'Age ' + p.age].filter(Boolean).join(', ')], ['Allergies', p.allergies || 'Not specified'], ['Diagnoses', p.diagnoses], ['Medications', S().meds.filter(function (m) { return !m.stop && m.kind !== 'treatment'; }).map(function (m) { return m.name + (m.dose ? ' ' + m.dose : ''); }).join(', ')], ['Contact', [p.contactName, p.contactPhone].filter(Boolean).join(' ')]].filter(function (l) { return l[1]; });
  }
  acts.card_print = function () {
    TR.printable = '<div class="tr-wallet"><h2>🆘 Medical emergency card</h2>' + cardLines().map(function (l) { return '<p><b>' + l[0] + ':</b> ' + esc(l[1]) + '</p>'; }).join('') + '</div>';
    acts.print();
  };
  acts.card_img = function () {
    var cv = document.createElement('canvas'), W = 1080, H = 2160; cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#b91c1c'; g.fillRect(0, 620, W, 150);
    g.direction = 'rtl'; g.textAlign = 'right';
    g.fillStyle = '#ffffff'; g.font = 'bold 66px sans-serif'; g.fillText('Medical emergency card', W - 60, 720);
    var y = 860;
    cardLines().forEach(function (l) {
      g.fillStyle = '#b45309'; g.font = 'bold 44px sans-serif'; g.fillText(l[0], W - 60, y); y += 60;
      g.fillStyle = '#111111'; g.font = '42px sans-serif';
      var line = '';
      String(l[1]).split(/\s+/).forEach(function (w) {
        if (g.measureText(line + ' ' + w).width > W - 120 && line) { g.fillText(line, W - 60, y); y += 54; line = w; }
        else line = line ? line + ' ' + w : w;
      });
      g.fillText(line, W - 60, y); y += 90;
    });
    cv.toBlob(function (b) { C.used('card_img'); C.download('kartis-cherum.png', b); });
  };
  acts.companion = function (_, el) { S().profile.companion = el.checked; C.used('companion'); C.save(); };

  // ---------- נעילה ----------
  function hash(pin) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode('tik-refui:' + pin)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
  acts.pin_on = function () {
    C.form('Lock code', [{ k: 'pin', l: 'Code of at least 4 digits', t: 'password', req: true }, { k: 'again', l: 'Again', t: 'password', req: true }], function (o) {
      if (!/^\d{4,10}$/.test(o.pin)) return 'Digits only, at least 4.';
      if (o.pin !== o.again) return 'The two codes don\'t match.';
      hash(o.pin).then(function (h) { put('tr-pin', h); C.used('pin'); C.render(); C.toast('Lock turned on'); });
    }, { intro: '<p class="tr-mute">The lock hides the screen; it does not encrypt the data. Forgot the code? Restore from a backup file, or delete the file after a 24-hour wait.</p>' });
  };
  acts.pin_off = function () { put('tr-pin', ''); C.render(); C.toast('Lock removed'); };
  acts.lock_now = lock;
  // פעולות שמחכות עד שהתיק ייפתח (למשל סיכום שחזר מהמטפל)
  var waiting = [];
  TR.locked = function () { var a = document.getElementById('tr-app'); return a.classList.contains('locked'); };
  TR.whenUnlocked = function (fn) { if (TR.locked()) waiting.push(fn); else fn(); };
  function lock() {
    if (!flag('tr-pin') || document.querySelector('.tr-lock')) return;
    C.closeSheet();
    var app = document.getElementById('tr-app');
    app.classList.add('locked');
    var el = document.createElement('div');
    el.className = 'tr-lock tr-card';
    el.innerHTML = '<h3>🔒 The file is locked</h3><form data-unlock><label class="tr-f">Code <input type="password" data-pin inputmode="numeric" autocomplete="off"></label><p class="tr-err" data-pin-err aria-live="polite"></p><div class="tr-row"><button type="submit" class="tr-b tr-main">Open</button><button type="button" class="tr-b tr-sm" data-forgot>I forgot the code</button></div></form>' +
      '<div data-lost hidden><h4>Restore from a backup file</h4><p class="tr-mute">The file will be replaced with what\'s in the backup, and the code lock will be removed.</p><label class="tr-f">Backup file <input type="file" data-bk accept=".tik,application/octet-stream,text/plain"></label><label class="tr-f">The file\'s password <input type="password" data-bk-pass autocomplete="off"></label><p class="tr-err" data-bk-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-main" data-bk-go>Restore</button></div>' +
      '<h4>No backup? Delete the file</h4><p class="tr-mute" data-wipe-info aria-live="polite"></p><label class="tr-f">To confirm, type "delete" <input type="text" data-wipe-word autocomplete="off"></label><p class="tr-err" data-wipe-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-sm" data-wipe-go></button></div></div>';
    app.insertBefore(el, app.firstChild);
    var q = function (sel) { return el.querySelector(sel); };
    q('[data-unlock]').addEventListener('submit', function (e) {
      e.preventDefault();
      hash(q('[data-pin]').value).then(function (h) {
        if (h !== flag('tr-pin')) { q('[data-pin-err]').textContent = 'Wrong code.'; return; }
        put('tr-wipe-at', ''); el.remove(); app.classList.remove('locked'); waiting.splice(0).forEach(function (fn) { fn(); });
      });
    });
    q('[data-forgot]').addEventListener('click', function () { q('[data-lost]').hidden = false; wipeText(); });

    // שחזור: הקוד מתבטל רק אחרי שהקובץ נפתח בסיסמה ונשמר
    q('[data-bk-go]').addEventListener('click', function () {
      var f = q('[data-bk]').files && q('[data-bk]').files[0], pass = q('[data-bk-pass]').value.trim(), err = q('[data-bk-err]');
      if (!f || !pass) { err.textContent = 'Choose a file and type its password.'; return; }
      err.textContent = 'Opening…';
      f.text().then(function (str) { return DB.importBackup(str, pass); }).then(function (s) {
        return DB.dropPrev().then(function () { return DB.save(s); }).then(function () { put('tr-pin', ''); put('tr-wipe-at', ''); C.used('restore'); location.reload(); }, function () { err.textContent = 'The file opened, but I couldn\'t save it. Refresh the page and try again.'; });
      }, function (e) { err.textContent = restoreError(e); });
    });

    // מחיקה: קודם בקשה, ורק 24 שעות אחריה אפשר למחוק. פתיחה עם הקוד מבטלת
    function wipeText() {
      var at = Number(flag('tr-wipe-at')) || 0, left = at - Date.now();
      q('[data-wipe-info]').textContent = !at ? 'Deletion is possible only 24 hours after the request, and it can\'t be undone afterward. Opening with the code cancels the request.'
        : left > 0 ? 'You asked to delete. It will be possible in ' + Math.ceil(left / 3600000) + ' hours. Opening with the code cancels it.'
          : '24 hours have passed. You can delete now, and there will be no way to restore without a backup file.';
      q('[data-wipe-go]').textContent = at && left <= 0 ? 'Delete now' : 'Request deletion';
      q('[data-wipe-go]').disabled = left > 0;
    }
    q('[data-wipe-go]').addEventListener('click', function () {
      var at = Number(flag('tr-wipe-at')) || 0, err = q('[data-wipe-err]');
      if (at > Date.now()) return;
      if (q('[data-wipe-word]').value.trim() !== 'to delete') { err.textContent = 'Type the word "delete".'; return; }
      err.textContent = '';
      if (!at) { put('tr-wipe-at', String(Date.now() + 86400000)); q('[data-wipe-word]').value = ''; wipeText(); return; }
      DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); }, function () { err.textContent = 'I couldn\'t delete it. Refresh the page and try again.'; });
    });
  }

  // ---------- גיבוי ושחזור ----------
  var TOO_BIG = 'The files are too large for an encrypted backup in the browser. The backup was not saved. In the Documents tab you can "Download the whole file" as an unencrypted file.';
  acts.backup = function () {
    if (S().demo) { C.toast('This is an example – there\'s nothing to back up.'); return; }
    DB.filesSize(S()).then(ask, function () { ask(0); });
  };
  function ask(size) {
    var mb = Math.round(size / 1048576);
    if (size > DB.BACKUP_MAX) { C.sheet('Encrypted backup', '<p class="tr-warn">' + C.esc(TOO_BIG) + '</p><p class="tr-mute">Files: ' + mb + 'MB.</p>'); return; }
    C.form('Encrypted backup', [{ k: 'pass', l: 'File password (at least 6 characters)', t: 'password', req: true }], function (o) {
      if (o.pass.length < 6) return 'At least 6 characters.';
      C.toast('Preparing the file…');
      DB.exportBackup(S(), o.pass).then(function (str) {
        C.download('tik-refui-' + C.today() + '.tik', new Blob([str], { type: 'application/octet-stream' }));
        put('tr-backup', C.today()); C.used('backup'); C.render();
      }).catch(function (e) {
        C.sheet('The backup was not saved', '<p class="tr-warn">' + C.esc(e && e.message === 'too-big' ? TOO_BIG : 'I couldn\'t prepare the backup file, probably because the files are too large for this phone. You can try from a computer, or "Download the whole file" in the Documents tab (not encrypted).') + '</p>');
      });
    }, { ok: 'Save file', intro: '<p class="tr-mute">Without the password the file can\'t be opened. Keep it somewhere safe.</p>' + (size > DB.BACKUP_BIG ? '<p class="tr-warn">The files weigh ' + mb + 'MB. The backup may fail on a phone. If the page closes or no file downloads, there is no backup: try from a computer, or "Download the whole file" in the Documents tab (not encrypted).</p>' : '') });
  }
  function restoreError(e) { return e && e.message === 'newer' ? 'The backup was saved in a newer version – refresh the page and try again.' : 'The password doesn\'t match, or this isn\'t a backup file of this file.'; }
  acts.restore = function (_, el) {
    var f = el.files && el.files[0];
    if (!f) return;
    f.text().then(function (str) {
      C.form('Restore from backup', [{ k: 'pass', l: 'The file\'s password', t: 'password', req: true }], function (o) {
        var err = document.querySelector('.tr-sheet .tr-err');
        err.textContent = 'Opening…';
        DB.importBackup(str, o.pass).then(function (s) {
          DB.keepPrev().catch(function () { return 0; }).then(function (at) {
            TR.undoAt = at; C.closeSheet(); TR.setState(s); C.save('File restored ✓'); C.used('restore');
          });
        }, function (e) { err.textContent = restoreError(e); });
        return false;
      }, { ok: 'Restore', intro: '<p class="tr-warn">Restoring replaces what\'s in the file now. Documents awaiting approval stay. You can undo it for a week after restoring.</p>' });
    });
  };
  acts.undo_restore = function () {
    if (!window.confirm('Bring the file back to how it was before the restore? Anything recorded since the restore will be deleted.')) return;
    DB.undoRestore().then(function (s) { TR.undoAt = 0; TR.setState(s); C.toast('Back to the file from before the restore ✓'); C.used('undo_restore'); },
      function () { C.toast('I couldn\'t undo it. Refresh the page and try again.'); });
  };
  acts.wipe = function () {
    if (S().demo) { C.toast('This is an example – there\'s nothing to delete.'); return; }
    if (window.confirm('Delete the whole medical file from this phone? This can\'t be undone.') && window.confirm('Are you sure? Backing up first is recommended.')) DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); });
  };

  var boot = TR.afterBoot;
  TR.afterBoot = function () { lock(); if (boot) boot(); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { TR.hiddenAt = Date.now(); } else if (TR.hiddenAt && Date.now() - TR.hiddenAt > 120000) lock();
  });
})();
