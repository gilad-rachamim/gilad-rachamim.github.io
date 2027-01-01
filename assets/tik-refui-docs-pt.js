// התיק הרפואי: המסמכים (PDF, צילום, הדבקה), חילוץ לפי כללים ואישור של כל הצעה, וחיפוש.
// pdf.js וזיהוי התווים נטענים מהאתר עצמו ורק כשמוסיפים מסמך. הקובץ לא עולה לשום מקום.
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db, C = TR.core;
  if (!C) return;
  var views = TR.views, acts = TR.acts, ui = TR.ui, esc = C.esc, btn = C.btn;
  var V = '/assets/vendor/';
  function S() { return TR.state; }

  // קובץ שלא מגיע (חיבור תקוע או סינון אינטרנט) נגמר בשגיאת 'load' ולא בהמתנה בלי סוף
  function limit(ms, run) { return window.kelimOcr.guard(ms, run).catch(function (e) { throw e && e.message === 'stall' ? new Error('load') : e; }); }
  function script(src) {
    var s = document.createElement('script');
    return limit(45000, function (res, rej) { s.src = src; s.onload = res; s.onerror = function () { rej(new Error('load')); }; document.head.appendChild(s); })
      .catch(function (e) { s.remove(); throw e; });
  }
  function open(lib, buf) {
    var task = lib.getDocument({ data: buf, isEvalSupported: false });
    return limit(60000, function (ok, bad) { task.promise.then(ok, bad); }).catch(function (e) {
      if (!/load|worker/i.test(e && e.message)) throw e;
      task.destroy().catch(function () {});
      throw new Error('load');
    });
  }
  function pdfjs() {
    return (window.pdfjsLib ? Promise.resolve() : script(V + 'pdfjs/pdf.min.js')).then(function () { if (!window.pdfjsLib) throw new Error('load'); window.pdfjsLib.GlobalWorkerOptions.workerSrc = V + 'pdfjs/pdf.worker.min.js'; return window.pdfjsLib; });
  }
  function ocrWorker(onp) {
    var show = function (st, v) { onp(st === 'recognizing text' ? 'Reconhecendo letras… ' + Math.round(v * 100) + ' de 100' : 'Carregando o componente de reconhecimento…'); };
    return window.kelimOcr.worker('heb+eng', show).then(function (w) {
      return { recognize: function (img) { return window.kelimOcr.recognize(w, img, show); }, terminate: function () { return w.terminate(); } };
    });
  }
  TR.ocrWorker = ocrWorker;
  function ocr(images, onp) {
    return ocrWorker(onp).then(function (w) {
      var out = [];
      return images.reduce(function (p, img) { return p.then(function () { return w.recognize(img).then(function (r) { out.push(r.data.text); }); }); }, Promise.resolve())
        .then(function () { w.terminate(); return out.join('\n'); }, function (e) { w.terminate(); throw e; });
    });
  }
  // העמוד הראשון כתמונה לזיהוי אותיות (תמונה עוברת כמו שהיא)
  TR.pageImage = function (blob, isPdf) {
    if (!isPdf) return Promise.resolve(blob);
    return pdfjs().then(function (lib) {
      return blob.arrayBuffer().then(function (buf) { return open(lib, buf); });
    }).then(function (pdf) {
      return pdf.getPage(1).then(function (p) {
        var vp = p.getViewport({ scale: 1.5 }), cv = document.createElement('canvas');
        cv.width = vp.width; cv.height = vp.height;
        return p.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise.then(function () { return cv; });
      }).then(function (cv) { pdf.destroy(); return cv; }, function (e) { pdf.destroy(); throw e; });
    });
  };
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
  // opts: pages = כמה עמודים לקרוא, noOcr = סרוק חוזר מיד עם scan בלי זיהוי אותיות
  function readPdf(file, onp, opts) {
    opts = opts || {};
    return pdfjs().then(function (lib) {
      return file.arrayBuffer().then(function (buf) { return open(lib, buf); });
    }).then(function (pdf) {
      var n = Math.min(pdf.numPages, opts.pages || 30), texts = [], i = 0;
      var done = function (r) { pdf.destroy(); return r; }, fail = function (e) { pdf.destroy(); throw e; };
      function next() {
        if (++i > n) return texts.join('\n');
        onp('Lendo a página ' + i + ' de ' + n);
        return pdf.getPage(i).then(function (p) { return p.getTextContent(); }).then(function (c) { texts.push(pageText(c)); return next(); });
      }
      return next().then(function (text) {
        if (text.replace(/\s/g, '').length > 40) return { text: M.fixRtl(text), ocr: false };
        if (opts.noOcr) return { text: '', scan: true };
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
      }).then(done, fail);
    });
  }
  TR.readPdf = readPdf;

  // ========== 5. המסמכים ==========
  function kept() { return S().docs.filter(function (d) { return !d.draft; }); }
  views.files = function () {
    var q = (ui.q || '').trim(), waiting = S().docs.length - kept().length;
    var sidur = '<div class="tr-card">' + (waiting ? '<p class="tr-warn">' + (waiting === 1 ? 'Um documento está aguardando aprovação' : 'Há ' + waiting + ' documentos aguardando aprovação') + '</p>' + btn('sid_open', 'Continuar aprovando', '', 'tr-main') : btn('sid_open', '📂 Organize muitos documentos de uma vez')) + '</div>';
    return '<div class="tr-card"><h3>Adicionar um resumo médico</h3><p class="tr-mute">O arquivo é lido e salvo somente neste celular. Nada é enviado a um servidor.</p><div class="tr-row"><label class="tr-b tr-main tr-file">📄 PDF ou foto<input type="file" accept="application/pdf,image/*" data-chg="file_add"></label>' + btn('paste', 'Colar texto') + '</div><p class="tr-status" aria-live="polite"></p></div>' + sidur +
      (kept().length ? '<div class="tr-card">' + btn('arc_open', '⬇️ Baixar o arquivo completo') + '</div><div class="tr-chips tr-areas" role="group" aria-label="Filtrar por área">' + chips() + '</div><label class="tr-f">Pesquisar em todos os documentos <input type="search" data-q value="' + esc(q) + '" placeholder="Diagnóstico, medicamento, nome do médico"></label><div class="tr-found">' + found(q) + '</div>' : '<p class="tr-mute">Nenhum documento ainda.</p>');
  };
  // תחום להצגה בלבד: מסמך ישן בלי תחום מקבל הצעה, ושום דבר לא נכתב לרשומה
  var guesses = new WeakMap();
  function areaInfo(d) {
    var K = TR.k;
    if (K.AREAS.some(function (a) { return a[0] === d.area; })) return { area: d.area, guess: false };
    var g = guesses.get(d);
    if (!g || g.text !== d.text) guesses.set(d, g = { text: d.text, area: K.classify(d.text, d.fileName).area });
    return { area: g.area, guess: true };
  }
  TR.areaInfo = areaInfo;
  function chips() {
    var n = {};
    kept().forEach(function (d) { var k = areaInfo(d).area; n[k] = (n[k] || 0) + 1; });
    return [['', 'Todos', kept().length]].concat(TR.k.AREAS.map(function (a) { return [a[0], a[1], n[a[0]] || 0]; }))
      .map(function (a) { var on = (ui.area || '') === a[0]; return '<button type="button" class="tr-b tr-sm' + (on ? ' tr-on' : '') + '" data-act="file_area" data-id="' + a[0] + '" aria-pressed="' + on + '">' + a[1] + ' (' + a[2] + ')</button>'; }).join('');
  }
  acts.file_area = function (key) {
    ui.area = key;
    document.querySelector('.tr-areas').innerHTML = chips();
    document.querySelector('.tr-found').innerHTML = found((ui.q || '').trim());
  };
  function found(q) {
    var l = kept().filter(function (d) { return (!ui.area || areaInfo(d).area === ui.area) && (!q || (d.title + ' ' + d.text + ' ' + C.docName(d.doctorId)).toLowerCase().indexOf(q.toLowerCase()) >= 0); })
      .sort(function (a, b) { return (a.date || '') < (b.date || '') ? 1 : -1; });
    if (!l.length) return '<p class="tr-mute">Nada encontrado.</p>';
    var years = [];
    l.forEach(function (d) {
      var y = /^\d{4}/.test(d.date || '') ? d.date.slice(0, 4) : 'Sem data';
      if (!years.length || years[years.length - 1].y !== y) years.push({ y: y, items: [] });
      years[years.length - 1].items.push(d);
    });
    return years.map(function (g) { return '<h4 class="tr-year">' + g.y + '</h4><ul class="tr-list">' + g.items.map(function (d) { return item(d, q); }).join('') + '</ul>'; }).join('');
  }
  function item(d, q) {
      var snip = '', a = areaInfo(d), area = TR.k.AREAS.filter(function (z) { return z[0] === a.area; })[0][1] + (a.guess ? ' (estimada)' : '');
      if (q) { var i = d.text.toLowerCase().indexOf(q.toLowerCase()); if (i >= 0) snip = '…' + d.text.slice(Math.max(0, i - 30), i + 60).replace(/\n/g, ' ') + '…'; }
      return '<li><span><b>' + esc(d.title) + '</b> <small>' + esc([d.date ? (d.dateSrc === 'file' ? '~ ' : '') + M.he(d.date) : '', area, C.docName(d.doctorId), C.extraText(d.extra), snip].filter(Boolean).join(' · ')) + '</small></span>' + btn('file_open', 'abrir', d.id, 'tr-sm') + '</li>';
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
    if (f.size > 25 * 1048576) { C.toast('O arquivo é grande demais (acima de 25MB).'); return; }
    var isPdf = /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name);
    status('Lendo o arquivo…');
    (isPdf ? readPdf(f, status) : ocr([f], status).then(function (t) { return { text: t, ocr: true }; }))
      .catch(function (e) { return { text: '', ocr: true, failed: true, load: !!e && e.message === 'load' }; })
      .then(function (r) { status(''); review(r.text.trim(), f, r); });
  };
  acts.paste = function () {
    C.form('Cole o texto de um resumo', [{ k: 'text', l: 'O texto', t: 'area', rows: 9, req: true }], function (o, close) { close(); review(o.text, null, {}); return false; }, { ok: 'Continuar' });
  };
  var TITLES = /^(ד["״'׳]{1,2}ר|דוקטור|פרופ['׳]?|Dr\.?|Prof\.?|מר|גב['׳]?|פסיכיאטר(ית)?|פסיכולוג(ית)?|פיזיותרפיסט(ית)?|עו["״]ס|מומחה|מומחית|לדוגמה)$/i;
  function words(name) { return String(name || '').split(/[\s,()\-]+/).filter(function (w) { return w.length > 1 && !TITLES.test(w); }); }
  function read(text) {
    var x = (window.TR.k && window.TR.k.extract ? window.TR.k.extract(text) : M.extract(text)) || {};
    ['drugs', 'sections', 'goals', 'tasks'].forEach(function (k) { if (!Array.isArray(x[k])) x[k] = []; });
    return x;
  }
  var CHANGES = { start: 'Início', up: 'Aumento da dose', down: 'Redução da dose', stop: 'Suspenso' };
  function review(text, file, info) {
    var x = read(text), old = info.existing;
    var found_ = words(x.doctor);
    var match = S().doctors.filter(function (d) { var have = words(d.name); return found_.some(function (w) { return have.indexOf(w) >= 0; }); })[0];
    var medBy = function (name) { return S().meds.filter(function (m) { return m.name.toLowerCase() === String(name).toLowerCase(); })[0]; };
    var drugs = x.drugs.filter(function (d) { return d && d.name && !medBy(d.name); }).slice(0, 15);
    var changes = x.drugs.filter(function (d) { return d && d.name && medBy(d.name) && /^(up|down|stop|start)$/.test(d.change || '') && !(d.change === 'start' && !medBy(d.name).stop); }).slice(0, 10);
    var note = info.load ? '<p class="tr-warn">Não foi possível carregar o componente de leitura (conexão lenta, ou um filtro de internet está bloqueando). Você pode cancelar e tentar de novo, ou salvar o arquivo e escrever 3 linhas com os pontos principais na caixa.</p>'
      : info.failed || (file && text.replace(/\s/g, '').length < 25) ? '<p class="tr-warn">Não consegui ler nenhum texto do arquivo. Ele será salvo como está – escreva 3 linhas com os pontos principais na caixa.</p>'
      : info.ocr ? '<p class="tr-warn">O texto foi reconhecido a partir de uma imagem e pode conter erros. Vale a pena conferir.</p>' : '';
    var recs = String(x.decided || x.sections.filter(function (s) { return /המלצות|המשך|תוכנית|תכנית|הנחיות/.test(s.head); }).map(function (s) { return s.text; }).join('\n')).slice(0, 500);
    var next = String(x.next || '').trim(), nextDate = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(next) ? next : '';
    var opts = function (list) { return list.map(function (t, i) { return [String(i), t]; }); };
    var fields = [
      { k: 'title', l: 'Nome do documento', v: old ? old.title : file ? file.name.replace(/\.[a-z0-9]+$/i, '') : 'Resumo ' + (x.date ? M.he(x.date) : ''), req: true },
      { k: 'date', l: 'Data' + (x.date ? ' (encontrado no documento)' : ''), t: 'date', v: old ? old.date || x.date || '' : x.date || C.today() },
      { k: 'doctorId', l: 'Médico ou terapeuta' + (x.doctor ? ' (no documento: ' + x.doctor + ')' : ''), t: 'select', o: C.docOptions().concat(x.doctor && !match ? [['new', '+ Adicionar ' + x.doctor]] : []), v: old && old.doctorId ? old.doctorId : match ? match.id : '' },
      { k: 'visit', l: 'Registrar também como consulta na linha do tempo', t: 'check', v: !!x.date && !(old && old.visitId) },
      { k: 'decided', l: 'O que foi decidido (para a consulta)', t: 'area', v: recs },
      { k: 'text', l: 'O texto / pontos principais', t: 'area', rows: 6, v: text }
    ];
    if (drugs.length) fields.push({ k: 'drugs', l: 'Encontrei medicamentos – marque os que devo adicionar aos seus medicamentos (só se estiverem corretos)', t: 'checks', o: opts(drugs.map(function (d) { return d.name + (d.dose ? ' ' + d.dose : '') + (CHANGES[d.change] ? ' (no documento: ' + CHANGES[d.change] + ')' : ''); })) });
    if (changes.length) fields.push({ k: 'changes', l: 'Mudanças em medicamentos já listados – marque o que atualizar', t: 'checks', o: opts(changes.map(function (d) { return d.name + ': ' + CHANGES[d.change] + (d.dose && d.change !== 'stop' ? ' para ' + d.dose : ''); })) });
    if (x.goals.length) fields.push({ k: 'goals', l: 'Metas que encontrei – marque o que adicionar', t: 'checks', o: opts(x.goals) });
    if (x.tasks.length) fields.push({ k: 'tasks', l: 'Tarefas que encontrei – marque o que adicionar', t: 'checks', o: opts(x.tasks) });
    if (next) fields.push({ k: 'next', l: nextDate ? 'Registrar próxima consulta: ' + M.he(nextDate) : 'Adicionar tarefa: agendar o retorno (' + next.slice(0, 80) + ')', t: 'check' });
    C.form('Revisar e aprovar', fields, function (o) {
      var did = o.doctorId;
      if (did === 'new') { did = DB.uid(); S().doctors.push({ id: did, name: x.doctor, kind: x.type === 'psychology' ? 'talk' : '', field: x.type === 'psychology' || x.type === 'psychiatry' ? 'Mente' : 'Outro', metrics: [], top: [] }); }
      var d = C.doc(did), talk = !!d && d.kind === 'talk', by = talk ? '' : did;
      var rec = { id: DB.uid(), title: o.title, date: o.date, doctorId: did, text: o.text };
      if (old) {
        if (o.date !== (old.date || '')) old.dateSrc = 'user';
        rec = Object.assign(old, { title: o.title, date: o.date, doctorId: did, text: o.text });
      }
      if (o.visit && o.date) {
        var v = S().visits.filter(function (z) { return z.doctorId === did && z.date === o.date; })[0];
        if (!v) { v = { id: DB.uid(), doctorId: did, date: o.date, decided: o.decided }; S().visits.push(v); }
        rec.visitId = v.id;
      }
      var change = function (m, type, dose) { S().changes.push({ id: DB.uid(), medId: m.id, date: o.date || C.today(), type: type, dose: type === 'stop' ? '' : dose || '' }); };
      (o.drugs || []).forEach(function (i) {
        var z = drugs[+i], m = { id: DB.uid(), name: z.name, dose: z.dose || '', doctorId: by, rx: 'ok', metrics: [] };
        if (z.change === 'start') m.start = o.date;
        if (z.change === 'stop') m.stop = o.date;
        S().meds.push(m);
        if (CHANGES[z.change]) change(m, z.change, z.dose);
      });
      (o.changes || []).forEach(function (i) {
        var z = changes[+i], m = medBy(z.name);
        change(m, z.change, z.dose);
        if (z.change === 'stop') m.stop = o.date;
        else { if (z.dose) m.dose = z.dose; if (z.change === 'start') m.stop = ''; }
      });
      var task = function (t, type) { S().tasks.push({ id: DB.uid(), doctorId: did, text: t, type: type, dates: [], done: false }); };
      (o.goals || []).forEach(function (i) {
        var t = x.goals[+i];
        if (talk && (d.goals || []).length < 4) (d.goals = d.goals || []).push({ id: DB.uid(), text: t, marks: [] });
        else task(t, 'other');
      });
      (o.tasks || []).forEach(function (i) { task(x.tasks[+i], talk ? 'practice' : 'other'); });
      if (o.next) { if (nextDate && d) d.next = nextDate; else task('Agendar o retorno: ' + (nextDate ? M.he(nextDate) : next), 'other'); }
      if (old) { C.save('Detalhes salvos ✓'); return; }
      S().docs.push(rec);
      C.used(file ? 'doc_file' : 'doc_paste');
      if (file && !S().demo) {
        rec.fileId = rec.id; rec.fileName = file.name;
        DB.putFile(rec.id, file).then(function () { C.save('Documento salvo ✓'); }, function () { delete rec.fileId; C.save('O texto foi salvo, mas o arquivo em si não (sem espaço).'); });
      } else C.save('Documento salvo ✓');
    }, { intro: note + '<p class="tr-mute">Nada entra no seu arquivo sem a sua aprovação.</p>' });
  }
  acts.file_open = function (id) {
    var d = M.byId(S().docs, id);
    C.sheet(d.title, '<p class="tr-mute">' + esc([M.he(d.date), C.docName(d.doctorId), C.extraText(d.extra)].filter(Boolean).join(' · ')) + '</p><pre class="tr-pre">' + esc(d.text || 'Sem texto') + '</pre><div class="tr-row">' + (d.fileId ? btn('file_raw', 'Abrir o arquivo original', id, 'tr-main') : '') + (d.text ? btn('file_extract', 'Extrair dados', id) : '') + btn('file_edit', 'Editar', id) + '</div>');
  };
  acts.file_extract = function (id) {
    var d = M.byId(S().docs, id);
    review(d.text, null, { existing: d, ocr: d.ocr });
  };
  acts.file_raw = function (id) {
    var d = M.byId(S().docs, id);
    DB.getFile(d.fileId).then(function (b) { if (b) C.download(d.fileName || 'document', b); else C.toast('Arquivo não encontrado.'); });
  };
  acts.file_edit = function (id) {
    var d = M.byId(S().docs, id);
    var K = TR.k, tip = d.area ? '' : K.classify(d.text, d.fileName).area;
    var areas = [['', 'Não definido' + (tip && tip !== 'iyun' ? ' (sugestão: ' + K.AREAS.filter(function (a) { return a[0] === tip; })[0][1] + ')' : '')]].concat(K.AREAS.map(function (a) { return [a[0], a[1]]; }));
    C.form('Editar documento', [{ k: 'title', l: 'Nome', v: d.title, req: true }, { k: 'date', l: 'Data', t: 'date', v: d.date }, { k: 'area', l: 'Área', t: 'select', o: areas, v: d.area || '' }, { k: 'doctorId', l: 'doctor', t: 'select', o: C.docOptions(), v: d.doctorId }, { k: 'text', l: 'Texto', t: 'area', rows: 7, v: d.text }, { k: 'extra', l: 'Campos adicionais (opcional)', t: 'extra', v: d.extra }],
      function (o) {
        if (o.date !== (d.date || '')) d.dateSrc = 'user';
        if (o.area === (d.area || '')) delete o.area; else { d.areaSrc = 'user'; d.why = ''; }
        Object.assign(d, o); C.save('Salvo');
      },
      { del: function () { if (d.fileId && !S().demo) DB.delFile(d.fileId); S().docs = S().docs.filter(function (z) { return z.id !== id; }); C.save(); } });
  };
})();
