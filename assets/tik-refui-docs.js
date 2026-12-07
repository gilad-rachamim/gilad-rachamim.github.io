// התיק הרפואי: המסמכים (PDF, צילום, הדבקה), חילוץ לפי כללים ואישור של כל הצעה, וחיפוש.
// pdf.js וזיהוי התווים נטענים מהאתר עצמו ורק כשמוסיפים מסמך. הקובץ לא עולה לשום מקום.
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db, C = TR.core;
  if (!C) return;
  var views = TR.views, acts = TR.acts, ui = TR.ui, esc = C.esc, btn = C.btn;
  var V = '/assets/vendor/';
  function S() { return TR.state; }

  function script(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { s.remove(); rej(new Error('load')); }; document.head.appendChild(s); }); }
  function pdfjs() {
    return (window.pdfjsLib ? Promise.resolve() : script(V + 'pdfjs/pdf.min.js')).then(function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = V + 'pdfjs/pdf.worker.min.js'; return window.pdfjsLib; });
  }
  function ocr(images, onp) {
    var T = V + 'tesseract/';
    return (window.Tesseract ? Promise.resolve() : script(T + 'tesseract.min.js')).then(function () {
      return window.Tesseract.createWorker('heb+eng', 1, { workerPath: T + 'worker.min.js', corePath: T + 'core/', langPath: T + 'lang', gzip: true, logger: function (m) { if (m && m.status === 'recognizing text') onp('מזהה אותיות… ' + Math.round(m.progress * 100) + '%'); } });
    }).then(function (w) {
      var out = [];
      return images.reduce(function (p, img) { return p.then(function () { return w.recognize(img).then(function (r) { out.push(r.data.text); }); }); }, Promise.resolve())
        .then(function () { w.terminate(); return out.join('\n'); }, function (e) { w.terminate(); throw e; });
    });
  }
  // שורות הטקסט לפי גובה בדף, ומימין לשמאל כשיש עברית
  function pageText(content) {
    var rows = [];
    content.items.forEach(function (it) {
      if (!it.str) return;
      var y = it.transform[5], x = it.transform[4];
      var r = rows.filter(function (o) { return Math.abs(o.y - y) < 3; })[0];
      if (!r) rows.push(r = { y: y, items: [] });
      r.items.push({ x: x, s: it.str });
    });
    return rows.sort(function (a, b) { return b.y - a.y; }).map(function (r) {
      var heb = r.items.some(function (i) { return /[א-ת]/.test(i.s); });
      return r.items.sort(function (a, b) { return heb ? b.x - a.x : a.x - b.x; }).map(function (i) { return i.s; }).join(' ').replace(/\s+/g, ' ').trim();
    }).filter(Boolean).join('\n');
  }
  TR.pageText = pageText;
  function readPdf(file, onp) {
    return pdfjs().then(function (lib) {
      return file.arrayBuffer().then(function (buf) { return lib.getDocument({ data: buf, isEvalSupported: false }).promise; });
    }).then(function (pdf) {
      var n = Math.min(pdf.numPages, 30), texts = [], i = 0;
      function next() {
        if (++i > n) return texts.join('\n');
        onp('קורא עמוד ' + i + ' מתוך ' + n);
        return pdf.getPage(i).then(function (p) { return p.getTextContent(); }).then(function (c) { texts.push(pageText(c)); return next(); });
      }
      return next().then(function (text) {
        if (text.replace(/\s/g, '').length > 40) return { text: M.fixRtl(text), ocr: false };
        // סרוק בלי שכבת טקסט: מציירים עד 5 עמודים ומזהים אותיות
        var imgs = [], j = 0;
        function draw() {
          if (++j > Math.min(n, 5)) return Promise.resolve(imgs);
          return pdf.getPage(j).then(function (p) {
            var vp = p.getViewport({ scale: 2 }), cv = document.createElement('canvas');
            cv.width = vp.width; cv.height = vp.height;
            return p.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise.then(function () { imgs.push(cv); return draw(); });
          });
        }
        return draw().then(function (all) { return ocr(all, onp); }).then(function (t) { return { text: t, ocr: true }; });
      });
    });
  }
  TR.readPdf = readPdf;

  // ========== 5. המסמכים ==========
  views.files = function () {
    var q = (ui.q || '').trim();
    return '<div class="tr-card"><h3>להוסיף סיכום רפואי</h3><p class="tr-mute">הקובץ נקרא ונשמר רק בטלפון הזה. שום דבר לא עולה לשרת.</p><div class="tr-row"><label class="tr-b tr-main tr-file">📄 PDF או צילום<input type="file" accept="application/pdf,image/*" data-chg="file_add"></label>' + btn('paste', 'להדביק טקסט') + '</div><p class="tr-status" aria-live="polite"></p></div>' +
      (S().docs.length ? '<label class="tr-f">חיפוש בכל המסמכים <input type="search" data-q value="' + esc(q) + '" placeholder="אבחנה, תרופה, שם רופא"></label><div class="tr-found">' + found(q) + '</div>' : '<p class="tr-mute">עוד אין מסמכים.</p>');
  };
  function found(q) {
    var l = S().docs.filter(function (d) { return !q || (d.title + ' ' + d.text + ' ' + C.docName(d.doctorId)).toLowerCase().indexOf(q.toLowerCase()) >= 0; })
      .sort(function (a, b) { return (a.date || '') < (b.date || '') ? 1 : -1; });
    if (!l.length) return '<p class="tr-mute">לא נמצא.</p>';
    return '<ul class="tr-list">' + l.map(function (d) {
      var snip = '';
      if (q) { var i = d.text.toLowerCase().indexOf(q.toLowerCase()); if (i >= 0) snip = '…' + d.text.slice(Math.max(0, i - 30), i + 60).replace(/\n/g, ' ') + '…'; }
      return '<li><span><b>' + esc(d.title) + '</b> <small>' + esc([M.he(d.date), C.docName(d.doctorId), snip].filter(Boolean).join(' · ')) + '</small></span>' + btn('file_open', 'לפתוח', d.id, 'tr-sm') + '</li>';
    }).join('') + '</ul>';
  }
  document.getElementById('tr-app').addEventListener('input', function (e) {
    if (!e.target.hasAttribute('data-q')) return;
    ui.q = e.target.value;
    document.querySelector('.tr-found').innerHTML = found(ui.q.trim());
  });

  function status(t) { var el = document.querySelector('.tr-status'); if (el) el.textContent = t; }
  acts.file_add = function (_, el) {
    var f = el.files && el.files[0];
    if (!f) return;
    if (f.size > 25 * 1048576) { C.toast('הקובץ גדול מדי (מעל 25MB).'); return; }
    var isPdf = /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
    status('קורא את הקובץ…');
    (isPdf ? readPdf(f, status) : ocr([f], status).then(function (t) { return { text: t, ocr: true }; }))
      .catch(function () { return { text: '', ocr: true, failed: true }; })
      .then(function (r) { status(''); review(r.text.trim(), f, r); });
  };
  acts.paste = function () {
    C.form('להדביק טקסט של סיכום', [{ k: 'text', l: 'הטקסט', t: 'area', rows: 9, req: true }], function (o, close) { close(); review(o.text, null, {}); return false; }, { ok: 'להמשיך' });
  };
  function review(text, file, info) {
    var x = M.extract(text);
    var doctors = S().doctors, match = doctors.filter(function (d) { return x.doctor && x.doctor.split(' ').slice(1).some(function (w) { return w.length > 2 && d.name.indexOf(w) >= 0; }); })[0];
    var have = S().meds.map(function (m) { return m.name.toLowerCase(); });
    var drugs = x.drugs.filter(function (d) { return have.indexOf(d.name.toLowerCase()) < 0; }).slice(0, 15);
    var note = info.failed || (file && text.replace(/\s/g, '').length < 25) ? '<p class="tr-warn">לא הצלחתי לקרוא טקסט מהקובץ. הוא יישמר כמו שהוא – כתבו 3 שורות עיקרים בתיבה.</p>'
      : info.ocr ? '<p class="tr-warn">הטקסט זוהה מתמונה ויכולות להיות טעויות. כדאי לעבור עליו.</p>' : '';
    var recs = x.sections.filter(function (s) { return /המלצות|המשך|תוכנית|תכנית|הנחיות/.test(s.head); }).map(function (s) { return s.text; }).join('\n').slice(0, 500);
    var fields = [
      { k: 'title', l: 'שם המסמך', v: file ? file.name.replace(/\.[a-z0-9]+$/i, '') : 'סיכום ' + (x.date ? M.he(x.date) : ''), req: true },
      { k: 'date', l: 'תאריך' + (x.date ? ' (מצאתי במסמך)' : ''), t: 'date', v: x.date || C.today() },
      { k: 'doctorId', l: 'רופא' + (x.doctor ? ' (במסמך: ' + x.doctor + ')' : ''), t: 'select', o: C.docOptions().concat(x.doctor && !match ? [['new', '+ להוסיף את ' + x.doctor]] : []), v: match ? match.id : '' },
      { k: 'visit', l: 'לרשום גם כביקור בציר הביקורים', t: 'check', v: !!x.date },
      { k: 'decided', l: 'מה הוחלט (לביקור)', t: 'area', v: recs },
      { k: 'text', l: 'הטקסט / העיקרים', t: 'area', rows: 6, v: text }
    ];
    if (drugs.length) fields.push({ k: 'drugs', l: 'מצאתי תרופות – לסמן את מה שלהוסיף לתרופות (רק אם אתם באמת לוקחים)', t: 'checks', o: drugs.map(function (d, i) { return [String(i), d.name + (d.dose ? ' ' + d.dose : '')]; }) });
    C.form('לבדוק ולאשר', fields, function (o) {
      var did = o.doctorId;
      if (did === 'new') { did = DB.uid(); S().doctors.push({ id: did, name: x.doctor, field: 'אחר', metrics: [], top: [] }); }
      var rec = { id: DB.uid(), title: o.title, date: o.date, doctorId: did, text: o.text };
      if (o.visit) {
        var v = S().visits.filter(function (z) { return z.doctorId === did && z.date === o.date; })[0];
        if (!v) { v = { id: DB.uid(), doctorId: did, date: o.date, decided: o.decided }; S().visits.push(v); }
        rec.visitId = v.id;
      }
      (o.drugs || []).forEach(function (i) { var d = drugs[+i]; S().meds.push({ id: DB.uid(), name: d.name, dose: d.dose, doctorId: did, rx: 'ok', metrics: [] }); });
      S().docs.push(rec);
      C.used(file ? 'doc_file' : 'doc_paste');
      if (file && !S().demo) {
        rec.fileId = rec.id; rec.fileName = file.name;
        DB.putFile(rec.id, file).then(function () { C.save('המסמך נשמר ✓'); }, function () { delete rec.fileId; C.save('הטקסט נשמר, הקובץ עצמו לא (אין מקום).'); });
      } else C.save('המסמך נשמר ✓');
    }, { intro: note + '<p class="tr-mute">שום דבר לא נכנס לתיק בלי אישור שלכם.</p>' });
  }
  acts.file_open = function (id) {
    var d = M.byId(S().docs, id);
    C.sheet(d.title, '<p class="tr-mute">' + esc([M.he(d.date), C.docName(d.doctorId)].filter(Boolean).join(' · ')) + '</p><pre class="tr-pre">' + esc(d.text || 'אין טקסט') + '</pre><div class="tr-row">' + (d.fileId ? btn('file_raw', 'לפתוח את הקובץ המקורי', id, 'tr-main') : '') + btn('file_edit', 'עריכה', id) + '</div>');
  };
  acts.file_raw = function (id) {
    var d = M.byId(S().docs, id);
    DB.getFile(d.fileId).then(function (b) { if (b) C.download(d.fileName || 'document', b); else C.toast('הקובץ לא נמצא.'); });
  };
  acts.file_edit = function (id) {
    var d = M.byId(S().docs, id);
    C.form('עריכת מסמך', [{ k: 'title', l: 'שם', v: d.title, req: true }, { k: 'date', l: 'תאריך', t: 'date', v: d.date }, { k: 'doctorId', l: 'רופא', t: 'select', o: C.docOptions(), v: d.doctorId }, { k: 'text', l: 'טקסט', t: 'area', rows: 7, v: d.text }],
      function (o) { Object.assign(d, o); C.save('נשמר'); },
      { del: function () { if (d.fileId && !S().demo) DB.delFile(d.fileId); S().docs = S().docs.filter(function (z) { return z.id !== id; }); C.save(); } });
  };
})();
