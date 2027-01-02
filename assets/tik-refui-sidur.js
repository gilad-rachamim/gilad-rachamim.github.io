// התיק הרפואי: לסדר הרבה מסמכים בבת אחת. הכול בטלפון: כל קובץ נשמר כטיוטה, ורק אישור מכניס אותו לתיק.
(function () {
  'use strict';
  var TR = window.TR, M = TR && TR.m, DB = TR && TR.db, C = TR && TR.core, K = TR && TR.k;
  if (!C || !K) return;
  var views = TR.views, acts = TR.acts, esc = C.esc, btn = C.btn;
  var MAX_FILES = 300, MAX_SIZE = 25 * 1048576, MAX_TEXT = 20000;
  var LABEL = {}; K.AREAS.forEach(function (a) { LABEL[a[0]] = a[1]; });
  // "לעיון" ראשונה, כי היא זו שצריכה את העין
  var ORDER = ['iyun'].concat(K.AREAS.map(function (a) { return a[0]; }).filter(function (k) { return k !== 'iyun'; }));
  var run = null; // עבודה שרצה עכשיו: { stop, text, abort }
  var report = '', edit = null, open = { iyun: true };

  function S() { return TR.state; }
  function app() { return document.getElementById('tr-app'); }
  function drafts() { return S().docs.filter(function (d) { return d.draft; }); }
  function areaOf(d) { return LABEL[d.area] ? d.area : 'iyun'; }
  function find(id) { return M.byId(S().docs, id); }
  function isPdf(type, name) { return /pdf$/i.test(type || '') || /\.pdf$/i.test(name || ''); }
  function persist() {
    return DB.save(S()).catch(function (e) {
      C.toast(e && e.message === 'newer' ? 'יש גרסה חדשה – לרענן את הדף.' : 'לא הצלחתי לשמור בטלפון (אין מקום?).');
      throw e;
    });
  }
  function byDate(a, b) { return (a.date || '') < (b.date || '') ? 1 : (a.date || '') > (b.date || '') ? -1 : 0; }
  function minutes(n) { var m = Math.max(1, Math.round(n * 20 / 60)); return m === 1 ? 'כדקה' : 'כ-' + m + ' דקות'; }

  // ---------- מאיפה עוד לאסוף ----------
  var COLLECT = [
    ['mail', 'המייל', 'לחפש: "סיכום ביקור", "מצורף", pdf'],
    ['kupa', 'קופת החולים', 'באתר או באפליקציה: סיכומים, בדיקות, מרשמים'],
    ['shikum', 'אגף השיקום', 'באזור האישי: מסמכים, החלטות, פרוטוקולי ועדות'],
    ['holim', 'בתי חולים', 'סיכומי אשפוז ומיון, דרך רשומות רפואיות'],
    ['tzava', 'התיק הרפואי הצבאי', ''],
    ['hadmaya', 'מכוני הדמיה ומעבדות', 'פענוחים ותוצאות'],
    ['prati', 'מטפלים פרטיים', 'סיכומים וחוות דעת'],
    ['phone', 'הגלריה והווטסאפ בטלפון', 'צילומים של מסמכים וקבצים ששלחו לכם']
  ];
  function collected() { var c = S().profile.collect || {}; return COLLECT.filter(function (x) { return c[x[0]]; }).length; }
  function collectHtml(ro) {
    var c = S().profile.collect || {};
    return '<details class="tr-card sid-col" data-area="collect"' + (open.collect ? ' open' : '') + '><summary><b>מאיפה עוד לאסוף</b> <span class="sid-got">אספתי ' + collected() + ' מתוך ' + COLLECT.length + '</span></summary><ul class="sid-list">' + COLLECT.map(function (x) {
      return '<li class="sid-row"><label class="tr-check"><input type="checkbox" data-chg="sid_collect" data-id="' + x[0] + '"' + (c[x[0]] ? ' checked' : '') + (ro ? ' disabled' : '') + '> <span><b>' + x[1] + '</b>' + (x[2] ? '<br><small>' + esc(x[2]) + '</small>' : '') + '</span></label>' +
        (run || ro ? '' : '<label class="tr-b tr-sm tr-file">להוסיף מסמכים<input type="file" multiple accept="application/pdf,image/*" data-chg="sid_add" aria-label="להוסיף מסמכים: ' + x[1] + '"></label>') + '</li>';
    }).join('') + '</ul></details>';
  }
  acts.sid_collect = function (key, el) {
    if (DB.newer(S())) return;
    var p = S().profile, c = Object.assign({}, p.collect);
    if (el.checked) c[key] = true; else delete c[key];
    p.collect = c;
    var got = document.querySelector('.sid-got');
    if (got) got.textContent = 'אספתי ' + collected() + ' מתוך ' + COLLECT.length;
    if (!S().demo) persist().catch(function () {});
  };

  // ---------- להוריד את כל התיק ----------
  var link = '', making = false;
  function mb(n) { return n < 1048576 ? 'פחות מ-1MB' : Math.round(n / 1048576) + 'MB'; }
  function info(d) { var a = TR.areaInfo(d); return { area: a.area, guess: a.guess, doctor: C.docName(d.doctorId) }; }
  acts.arc_open = function () {
    var docs = S().docs.filter(function (d) { return !d.draft; }), waiting = S().docs.length - docs.length;
    if (!docs.length) { C.toast('אין עוד מסמכים להוריד.'); return; }
    var by = K.AREAS.map(function (a) { var l = docs.filter(function (d) { return info(d).area === a[0]; }); return { key: a[0], label: a[1], n: l.length, guess: l.filter(function (d) { return info(d).guess; }).length }; }).filter(function (a) { return a.n; });
    C.sheet('להוריד את כל התיק', '<p class="tr-warn">הארכיון לא מוצפן. מי שמקבל אותו רואה הכול.</p><p class="tr-mute">קובץ zip אחד: תיקייה לכל תחום, ואינדקס שנפתח בדפדפן. הוא נוצר בטלפון ולא עולה לשום מקום. זה לא תחליף לגיבוי – אי אפשר לשחזר ממנו את התיק.' + (waiting ? ' מסמכים שמחכים לאישור לא נכנסים.' : '') + '</p>' +
      '<div class="tr-row">' + btn('arc_make', 'להוריד הכול (' + docs.length + ')', '', 'tr-main') + '</div><p>או רק תחום אחד:</p><div class="tr-row">' + by.map(function (a) { return btn('arc_make', a.label + ' (' + a.n + ')', a.key, 'tr-sm'); }).join('') + '</div>' +
      (by.some(function (a) { return a.guess; }) ? '<p class="tr-mute">בחלק מהמסמכים התחום משוער. לפני ששולחים תחום אחד למישהו, כדאי לבדוק מה נכנס אליו.</p>' : '') +
      '<p class="tr-status arc-status" aria-live="polite"></p><div class="tr-row arc-out"></div>');
  };
  acts.arc_make = function (only) {
    if (making) return;
    var status = document.querySelector('.arc-status'), out = document.querySelector('.arc-out');
    if (!status || !TR.zip) return;
    var say = function (t) { status.textContent = t; };
    making = true;
    if (link) URL.revokeObjectURL(link);
    link = ''; out.innerHTML = '';
    say('אוסף את המסמכים…');
    var made;
    TR.zip.archive(S().docs, K.AREAS, info, DB.getFile, C.today(), only).then(function (a) {
      made = a;
      return TR.zip.zipStore(a.entries, function (i, n) { say('מכין את הקובץ… ' + i + ' מתוך ' + n); });
    }).then(function (blob) {
      making = false;
      // קישור שלוחצים עליו: בחלק מהטלפונים הורדה אוטומטית אחרי המתנה נחסמת
      link = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.className = 'tr-b tr-main'; a.href = link; a.download = made.name; a.textContent = 'לשמור את הקובץ (' + mb(blob.size) + ')';
      out.appendChild(a);
      say('מוכן. ' + made.count + ' מסמכים.' + (made.missing ? ' ב-' + made.missing + ' מהם הקובץ המקורי לא נמצא.' : ''));
      C.used('archive');
    }).catch(function (e) {
      making = false;
      say(e && e.message === 'too-big' ? 'התיק גדול מדי לקובץ אחד. אפשר להוריד תחום אחד בכל פעם.' : 'לא הצלחתי להכין את הקובץ. אפשר לנסות תחום אחד בכל פעם, או לנסות ממחשב.');
    });
  };

  // ---------- המסך ----------
  function rowHtml(d) {
    var when = d.date ? (d.dateSrc === 'file' ? '~ ' : '') + M.he(d.date) : 'בלי תאריך';
    var on = edit && edit.id === d.id ? edit.kind : '';
    var more = '';
    if (on === 'area') more = '<div class="tr-row sid-pick">' + K.AREAS.map(function (a) { return btn('sid_move', a[1], d.id + ':' + a[0], 'tr-sm' + (areaOf(d) === a[0] ? ' tr-on' : '')); }).join('') + '</div>';
    if (on === 'date') more = '<div class="tr-row"><input type="date" class="sid-date" aria-label="תאריך המסמך" value="' + esc(d.date || '') + '">' + btn('sid_dsave', 'לשמור תאריך', d.id, 'tr-sm tr-main') + '</div>';
    return '<li class="sid-row" data-sid="' + esc(d.id) + '">' + btn('sid_file', esc(d.title), d.id, 'sid-name') +
      '<div class="tr-row">' + btn('sid_date', esc(when), d.id, 'tr-sm') + btn('sid_area', esc(LABEL[areaOf(d)]) + ' ▾', d.id, 'tr-sm') +
      (d.why ? '<small>בגלל: ' + esc(d.why) + '</small>' : d.scan ? '<small>סרוק, בלי טקסט</small>' : d.unread ? '<small>לא הצלחתי לקרוא את הקובץ – כדאי לפתוח ולבדוק</small>' : '') + '</div>' + more + '</li>';
  }
  function groupHtml(key, list) {
    return '<details class="tr-card sid-grp" data-area="' + key + '"' + (open[key] ? ' open' : '') + (list.length ? '' : ' hidden') + '><summary><b>' + esc(LABEL[key]) + '</b> <span class="sid-n">' + list.length + '</span></summary>' +
      '<ul class="sid-list">' + list.map(rowHtml).join('') + '</ul>' + (run ? '' : '<div class="tr-row">' + btn('sid_okgrp', 'לאשר את הקבוצה (<span class="sid-n">' + list.length + '</span>)', key) + '</div>') + '</details>';
  }
  views.sidur = function () {
    var l = drafts().sort(byDate), scans = l.filter(function (d) { return d.scan; }).length;
    var ro = DB.newer(S());
    var head = '<div class="tr-card"><h3>לסדר הרבה מסמכים בבת אחת</h3><p class="tr-mute">בוחרים את כל הקבצים יחד. הכלי מציע תחום ותאריך, ואתם מאשרים. הכול נשאר בטלפון הזה.</p>' +
      (ro ? '<p class="tr-warn">התיק לקריאה בלבד עד לרענון.</p>' : run ? '' : '<div class="tr-row"><label class="tr-b tr-main tr-file">📂 לבחור קבצים<input type="file" multiple accept="application/pdf,image/*" data-chg="sid_add"></label>' + btn('tab', '→ למסמכים', 'files') + '</div>') +
      '<p class="tr-status sid-status" aria-live="polite">' + esc(run ? run.text : '') + '</p>' + (run ? '<div class="tr-row">' + btn('sid_stop', 'לעצור') + '</div>' : '') +
      (report && !run ? '<p class="tr-soft sid-report">' + esc(report) + '</p>' : '') + '</div>' + collectHtml(ro);
    if (!l.length) return head;
    var groups = ORDER.map(function (k) { return groupHtml(k, l.filter(function (d) { return areaOf(d) === k; })); }).join('');
    var tools = !run && !ro && scans ? '<div class="tr-card"><p>' + (scans === 1 ? 'קובץ אחד סרוק' : scans + ' קבצים סרוקים') + ' בלי טקסט. אפשר לזהות את האותיות כאן בטלפון, כדי להציע תחום ותאריך.</p>' + btn('sid_ocr', 'לזהות טקסט ב-' + scans + ' קבצים סרוקים (' + minutes(scans) + ')') + '</div>' : '';
    var bar = run || ro ? '' : '<div class="sid-bar">' + btn('sid_okall', 'לאשר הכול (<span class="sid-total">' + l.length + '</span>)', '', 'tr-main') + btn('sid_drop', 'למחוק את הסבב', '', 'tr-del') + '</div>';
    return head + '<p><b>מחכים לאישור</b></p>' + tools + groups + bar;
  };
  function show() { if (TR.ui.tab === 'sidur') C.render(); }
  function say(t) { if (run) run.text = t; var el = document.querySelector('.sid-status'); if (el) el.textContent = t; }

  // עדכון של שורה אחת בלבד, כדי שהגלילה לא תקפוץ
  function redraw(id, moved) {
    var li = app().querySelector('[data-sid="' + id + '"]'), d = find(id);
    if (!li || !d) return;
    var box = document.createElement('ul'); box.innerHTML = rowHtml(d);
    if (!moved) { li.replaceWith(box.firstChild); return; }
    li.remove();
    app().querySelector('.sid-grp[data-area="' + areaOf(d) + '"] .sid-list').appendChild(box.firstChild);
    [].forEach.call(app().querySelectorAll('.sid-grp'), function (g) {
      var n = g.querySelectorAll('.sid-row').length;
      g.hidden = !n;
      [].forEach.call(g.querySelectorAll('.sid-n'), function (x) { x.textContent = n; });
    });
  }
  app().addEventListener('toggle', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-area');
    if (k) open[k] = e.target.open;
  }, true);

  // ---------- קליטה: קובץ אחד בכל רגע ----------
  function existing() {
    var have = {}, old = [];
    S().docs.forEach(function (d) {
      if (!d.fileName) return;
      if (d.size) have[d.fileName + '|' + d.size] = true;
      else if (d.fileId) old.push(d);
    });
    // לרשומות ישנות אין גודל שמור: לוקחים אותו מהקובץ עצמו
    return old.reduce(function (p, d) { return p.then(function () { return DB.getFile(d.fileId).then(function (b) { if (b) have[d.fileName + '|' + b.size] = true; }, function () {}); }); }, Promise.resolve()).then(function () { return have; });
  }
  function room(files) {
    var st = navigator.storage;
    if (!st || !st.estimate) return Promise.resolve(true);
    var need = files.reduce(function (n, f) { return n + (f.size <= MAX_SIZE ? f.size : 0); }, 0);
    return (st.persist ? st.persist().catch(function () {}) : Promise.resolve())
      .then(function () { return st.estimate(); })
      .then(function (e) { return !e || !e.quota || need <= (e.quota - (e.usage || 0)) * 0.8; }, function () { return true; });
  }
  function readText(f) {
    if (!isPdf(f.type, f.name)) return Promise.resolve({ text: '', scan: true });
    return TR.readPdf(f, function () {}, { pages: 3, noOcr: true }).catch(function () { return { text: '', scan: false, unread: true }; });
  }
  function addOne(f, batch) {
    var st = S(), id = DB.uid();
    return readText(f).then(function (r) {
      var text = String(r.text || '').trim(), c = K.classify(text, f.name), when = K.pickDate(text, f.name, f.lastModified, Date.now());
      return DB.putFile(id, f).then(function () {
        var rec = { id: id, title: f.name.replace(/\.[a-z0-9]+$/i, '') || f.name, date: when.date, dateSrc: when.dateSrc, doctorId: '', text: text.slice(0, MAX_TEXT), fileId: id, fileName: f.name, size: f.size, mime: f.type || '', area: c.area, areaSrc: 'auto', why: c.why, draft: true, batch: batch, scan: !!r.scan };
        if (r.unread) rec.unread = true;
        st.docs.push(rec);
        return persist().catch(function (e) {
          st.docs = st.docs.filter(function (d) { return d.id !== id; });
          return DB.delFile(id).catch(function () {}).then(function () { throw e; });
        });
      });
    });
  }
  acts.sid_add = function (_, el) {
    var all = [].slice.call(el.files || []);
    el.value = '';
    if (!all.length || run) return;
    if (S().demo) { report = 'זו דוגמה בדויה, ולכן לא קולטים כאן קבצים. לוחצים למעלה "להתחיל את התיק שלי" ובוחרים שוב.'; show(); return; }
    if (DB.newer(S())) { C.toast('יש גרסה חדשה – לרענן את הדף.'); return; }
    var files = all.slice(0, MAX_FILES), st = S(), batch = DB.uid();
    var n = { ok: 0, dup: 0, big: 0, bad: 0, empty: 0 }, why = '';
    var job = run = { stop: false, text: 'מתכונן…' };
    report = ''; edit = null;
    show();
    room(files).then(function (fits) {
      if (!fits) { why = 'אין מספיק מקום בטלפון לכל הקבצים. מפנים מקום או בוחרים פחות.'; return; }
      return existing().then(function (have) {
        return files.reduce(function (p, f, i) {
          return p.then(function () {
            if (job.stop || why) return;
            if (S() !== st) { why = 'התיק התחלף באמצע, לכן עצרתי.'; return; }
            say('קולט ' + (i + 1) + ' מתוך ' + files.length);
            var key = f.name + '|' + f.size;
            if (!isPdf(f.type, f.name) && !/^image\//.test(f.type)) { n.bad++; return; }
            if (!f.size) { n.empty++; return; }
            if (f.size > MAX_SIZE) { n.big++; return; }
            if (have[key]) { n.dup++; return; }
            return addOne(f, batch).then(function () { have[key] = true; n.ok++; }, function () { why = 'לא הצלחתי לשמור את "' + f.name + '" (כנראה אין מקום), לכן עצרתי כאן.'; });
          });
        }, Promise.resolve());
      });
    }).catch(function () { why = why || 'משהו השתבש בקליטה.'; }).then(function () {
      run = null;
      report = [why || (job.stop ? 'עצרתי.' : ''), 'נקלטו ' + n.ok + ' קבצים.', n.dup ? n.dup + ' כבר בתיק, לא נוספו שוב.' : '', n.big ? n.big + ' גדולים מדי (מעל 25MB).' : '', n.empty === 1 ? 'קובץ ריק אחד לא נוסף.' : n.empty ? n.empty + ' קבצים ריקים לא נוספו.' : '', n.bad ? n.bad + ' לא PDF ולא תמונה.' : '', all.length > MAX_FILES ? 'אפשר עד ' + MAX_FILES + ' בכל פעם – את השאר בוחרים שוב.' : ''].filter(Boolean).join(' ');
      if (n.ok) C.used('doc_batch');
      if (TR.ui.tab === 'sidur') C.render(); else C.toast('הקליטה הסתיימה: ' + n.ok + ' מסמכים מחכים לאישור.');
    });
  };
  acts.sid_stop = function () {
    if (!run) return;
    run.stop = true;
    say('עוצר…');
    if (run.abort) run.abort();
  };

  // ---------- זיהוי אותיות בקבצים הסרוקים, רק בלחיצה ----------
  function applyText(d, text) {
    d.scan = false;
    if (!text) return;
    d.text = text.slice(0, MAX_TEXT); d.ocr = true;
    if (!d.draft) return; // מה שכבר אושר לא זז
    if (d.areaSrc !== 'user') { var c = K.classify(text, d.fileName); d.area = c.area; d.why = c.why; }
    if (d.dateSrc !== 'user') { var w = K.pickDate(text, d.fileName, 0); if (w.dateSrc === 'doc') { d.date = w.date; d.dateSrc = 'doc'; } }
  }
  acts.sid_ocr = function () {
    if (run || S().demo || DB.newer(S())) return;
    var st = S(), ids = drafts().filter(function (d) { return d.scan; }).map(function (d) { return d.id; });
    if (!ids.length) return;
    var worker = null, why = '', done = 0;
    var job = run = { stop: false, text: 'טוען את זיהוי האותיות…' };
    var stopped = new Promise(function (_, rej) { job.abort = function () { rej(new Error('stop')); }; });
    stopped.catch(function () {});
    var made = TR.ocrWorker(function () {}).then(function (w) {
      if (job.ended) w.terminate(); else worker = w;
      return w;
    });
    report = ''; edit = null;
    show();
    Promise.race([made, stopped]).then(function () {
      return ids.reduce(function (p, id, i) {
        return p.then(function () {
          if (job.stop || S() !== st) return;
          var d = find(id);
          if (!d) return;
          say('מזהה אותיות: ' + (i + 1) + ' מתוך ' + ids.length);
          var one = DB.getFile(d.fileId).then(function (b) {
            if (!b) return '';
            // קובץ פגום לא עוצר את השאר
            return TR.pageImage(b, isPdf(d.mime, d.fileName)).then(function (img) {
              return worker.recognize(img).then(function (r) { if (img.getContext) img.width = 0; return r.data.text; });
            }).catch(function () { return ''; });
          });
          return Promise.race([one, stopped]).then(function (t) { applyText(d, String(t || '').trim()); done++; return persist(); });
        });
      }, Promise.resolve());
    }).catch(function () { if (!job.stop) why = 'זיהוי האותיות לא הצליח.'; }).then(function () {
      job.ended = true;
      if (worker) worker.terminate();
      run = null;
      report = [why || (job.stop ? 'עצרתי.' : ''), 'עברתי על ' + done + ' קבצים סרוקים.'].filter(Boolean).join(' ');
      show();
    });
  };

  // ---------- פעולות על שורה ----------
  acts.sid_open = function () { report = run ? report : ''; edit = null; C.go('sidur'); };
  acts.sid_file = function (id) {
    var d = find(id);
    DB.getFile(d.fileId).then(function (b) { if (b) C.download(d.fileName || 'document', b); else C.toast('הקובץ לא נמצא.'); });
  };
  function toggle(id, kind) {
    var was = edit;
    edit = was && was.id === id && was.kind === kind ? null : { id: id, kind: kind };
    if (was && was.id !== id) redraw(was.id);
    redraw(id);
  }
  acts.sid_area = function (id) { toggle(id, 'area'); };
  acts.sid_date = function (id) { toggle(id, 'date'); };
  acts.sid_move = function (v) {
    var p = v.split(':'), d = find(p[0]);
    if (!d || DB.newer(S())) return;
    var moved = areaOf(d) !== p[1];
    d.area = p[1]; d.areaSrc = 'user'; d.why = '';
    edit = null;
    redraw(d.id, moved);
    persist().then(function () { if (moved) C.toast('הועבר ל' + LABEL[p[1]]); }, function () {});
  };
  acts.sid_dsave = function (id) {
    var d = find(id), input = app().querySelector('[data-sid="' + id + '"] .sid-date');
    if (!d || !input || DB.newer(S())) return;
    d.date = input.value; d.dateSrc = 'user';
    edit = null;
    redraw(id);
    persist().catch(function () {});
  };

  // ---------- אישור ומחיקה ----------
  function approve(list) {
    if (!list.length || run) return;
    list.forEach(function (d) { delete d.draft; });
    edit = null; report = '';
    var left = drafts().length;
    if (!left) TR.ui.tab = 'files';
    C.save('אושרו ' + list.length + ' מסמכים ✓');
  }
  acts.sid_okgrp = function (key) { approve(drafts().filter(function (d) { return areaOf(d) === key; })); };
  acts.sid_okall = function () { approve(drafts()); };
  acts.sid_drop = function () {
    var list = drafts();
    if (run || !list.length || DB.newer(S())) return;
    if (!window.confirm('למחוק ' + list.length + ' מסמכים שמחכים לאישור, כולל הקבצים שנשמרו כאן? המקור בטלפון לא נמחק.')) return;
    var st = S();
    st.docs = st.docs.filter(function (d) { return !d.draft; });
    edit = null; report = '';
    // קודם שומרים את התיק, ורק אז מוחקים קבצים
    persist().then(function () {
      return list.reduce(function (p, d) { return p.then(function () { return d.fileId ? DB.delFile(d.fileId).catch(function () {}) : null; }); }, Promise.resolve());
    }).then(function () { C.toast('הסבב נמחק'); }, function () {});
    C.render();
  };
})();
