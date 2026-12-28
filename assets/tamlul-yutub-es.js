/* תמלול מיוטיוב + תמלול שיעורי כולל נחלת אבות (22.11.2026).
   הדף שולח קישור ל-Worker kelim-yutub, שואל כל כמה שניות מה המצב, ובסוף מציג PDF, Word וטקסט.
   מספר המשימה נשמר בכתובת (#t=...) כדי שאפשר יהיה לסגור את הדף ולחזור, או לשלוח את הקישור הלאה. */
(function () {
  'use strict';
  // שתי כתובות לאותו שרת: סינון אינטרנט שחוסם אחת מהן לא עוצר את הכלי (23.11.2026)
  var APIS = ['https://yt.hakelim.com', 'https://kelim-yutub.gilad4049.workers.dev'];
  var API = APIS[0];
  // fetch עם מגבלת זמן (27.12.2026): שרת שלא עונה נחשב כישלון, ולא ממתינים לו לנצח
  function req(url, opts, ms, as) {
    var ac = window.AbortController ? new AbortController() : null, t = ac && setTimeout(function () { ac.abort(); }, ms);
    return fetch(url, ac ? Object.assign({}, opts, { signal: ac.signal }) : opts).then(function (r) { return r[as || 'json'](); })
      .then(function (x) { clearTimeout(t); return x; }, function (e) { clearTimeout(t); throw e; });
  }
  function call(path, opts, n, ms) {
    n = n || 0; ms = ms || 20000;
    return req(API + path, opts, ms).catch(function (e) {
      if (n >= APIS.length * 2 - 1) throw e;
      API = APIS[(APIS.indexOf(API) + 1) % APIS.length];
      return new Promise(function (ok) { setTimeout(ok, n < APIS.length - 1 ? 0 : 1500); }).then(function () { return call(path, opts, n + 1, ms); });
    });
  }
  // שפה (18.12.2026): עברית כברירת מחדל, צרפתית לפי <html lang>. הודעות שהשרת מחזיר בעברית לא מוצגות בשפה אחרת
  var L = (document.documentElement.getAttribute('lang') || 'he').slice(0, 2);
  var T = function (d) { return d[L] || d.he; };
  var HE = /[\u0590-\u05FF]/;
  var M = function (s, fb) { return (s && (L === 'he' || !HE.test(s))) ? s : fb; };
  var E_GEN = T({ he: 'משהו השתבש. אפשר לנסות שוב.', fr: 'Un problème est survenu. Vous pouvez réessayer.' });
  var root = document.getElementById('yt-tool');
  if (!root) return;
  var NA = root.getAttribute('data-mode') === 'na';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('yt-form'), inp = $('yt-url'), by = $('yt-by'), times = $('yt-times'), go = $('yt-go');
  var box = $('yt-status'), msg = $('yt-msg'), bar = $('yt-bar'), res = $('yt-result'), err = $('yt-err');
  var timer = null, started = 0, lastStatus = '', heard = 0, misses = 0;

  function ev(name, extra) { try { if (window.kelimEv) window.kelimEv(name, extra || {}); } catch (e) { /* בלי מדידה */ } }
  function show(el, on) { if (el) el.hidden = !on; }
  // בזמן עבודה הטופס והכפתור נעלמים, כדי שיהיה ברור שלא צריך ללחוץ על שום דבר (23.11.2026)
  function showForm(on) { form.style.display = on ? '' : 'none'; }
  function fail(text, upload) {
    err.textContent = text;
    if (upload) {                       // השרת לא נגיש: מציעים העלאת קובץ, מסלול אחר שלא עובר ביוטיוב
      var a = document.createElement('a'); a.href = T({ he: '/kelim/tamlul/es/', es: '/kelim/tamlul/es/' }); a.textContent = T({ he: 'enviar el archivo de la grabación', es: 'enviar el archivo de la grabación' });
      err.appendChild(document.createTextNode(T({ he: ' ¿Tiene la grabación como archivo? Puede ', es: ' ¿Tiene la grabación como archivo? Puede ' }))); err.appendChild(a); err.appendChild(document.createTextNode('.'));
    }
    show(err, true); show(box, false); go.disabled = false; showForm(true);
  }
  function fmtDur(s) { s = s | 0; var h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? h + T({ he: ' h ', es: ' h ' }) + m + T({ he: ' min', es: ' min' }) : m + T({ he: ' min', es: ' min' }); }

  function normalize(v) {
    v = (v || '').trim();
    if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v;
    return v;
  }
  function looksOk(v) {
    if (/^https?:\/\/(www\.)?nahalat-avot\.com\/lesson\/[\w%-]+\/?$/i.test(v)) return true;
    if (NA) return false;
    return /^https?:\/\/((www|m|music)\.)?(youtube\.com\/(watch\?|shorts\/|live\/|embed\/)|youtu\.be\/)/i.test(v);
  }

  function setProgress(j) {
    show(box, true); show(err, false); showForm(false);
    var text = M(j.msg, T({ he: 'Procesando la clase', es: 'Procesando la clase' })), note = T({ he: 'No hace falta hacer clic en nada. Puede dejar la página abierta, o cerrarla y volver más tarde: el resultado lo esperará aquí.', es: 'No hace falta hacer clic en nada. Puede dejar la página abierta, o cerrarla y volver más tarde: el resultado lo esperará aquí.' });
    if (j.status === 'queued') {
      text = j.pos > 1 ? T({ he: 'Solicitud recibida. En la fila, posición ', es: 'Solicitud recibida. En la fila, posición ' }) + j.pos : T({ he: 'Solicitud recibida. El servidor se está activando y la transcripción comenzará sola', es: 'Solicitud recibida. El servidor se está activando y la transcripción comenzará sola' });
      note = T({ he: 'No hace falta hacer clic en nada. La activación suele tardar uno o dos minutos, a veces hasta un cuarto de hora, y luego unos minutos de transcripción. Puede cerrar la página y volver más tarde.', es: 'No hace falta hacer clic en nada. La activación suele tardar uno o dos minutos, a veces hasta un cuarto de hora, y luego unos minutos de transcripción. Puede cerrar la página y volver más tarde.' });
      if (j.shabbat) { text = T({ he: 'En Shabat la herramienta descansa. El enlace queda en la fila y la transcripción estará lista al terminar Shabat', es: 'En Shabat la herramienta descansa. El enlace queda en la fila y la transcripción estará lista al terminar Shabat' }); note = ''; }
    }
    msg.textContent = text;
    var nt = $('yt-note');
    if (!nt) { nt = document.createElement('p'); nt.id = 'yt-note'; nt.style.cssText = 'margin:.5rem 0 0;text-align:center'; box.appendChild(nt); }
    nt.textContent = note;
    var pct = j.status === 'queued' ? 3 : Math.max(5, j.pct || 5);
    bar.style.width = pct + '%';
    bar.parentNode.setAttribute('aria-valuenow', String(pct));
  }

  function render(j) {
    show(box, false); show(err, false); go.disabled = false; showForm(true);
    $('yt-r-title').textContent = j.title || T({ he: 'La clase', es: 'La clase' });
    var meta = [j.channel, j.date, j.dur ? fmtDur(j.dur) : '', j.words ? Number(j.words).toLocaleString(T({ he: 'es-419', es: 'es-419' })) + T({ he: ' palabras', es: ' palabras' }) : ''].filter(Boolean).join(' · ');
    $('yt-r-meta').textContent = meta;
    $('yt-pdf').href = API + j.pdf; $('yt-docx').href = API + j.docx; $('yt-txt').href = API + j.txt;
    $('yt-view').href = API + j.pdf + '?view=1';
    show($('yt-sumrow'), !!j.sum);
    if (j.sum && $('yt-sum')) { $('yt-sum').href = API + j.sum + '?view=1'; $('yt-sumpdf').href = API + j.sum; $('yt-sumdocx').href = API + j.sumdocx;
      if ($('yt-sumbw')) { $('yt-sumbw').hidden = !j.sumbw; if (j.sumbw) $('yt-sumbw').href = API + j.sumbw + '?view=1'; } }
    var share = $('yt-share');
    if (share) share.href = 'https://wa.me/?text=' + encodeURIComponent((j.title || T({ he: 'Clase', es: 'Clase' })) + T({ he: ' – la clase por escrito, para descargar en PDF o en Word:\n', es: ' – la clase por escrito, para descargar en PDF o en Word:\n' }) + location.href.split('#')[0] + '#t=' + j.id);
    show(res, true);
    var pre = $('yt-text');
    pre.textContent = T({ he: 'Cargando el texto…', es: 'Cargando el texto…' });
    req(API + j.txt, {}, 30000, 'text').then(function (t) {
      pre.textContent = '';
      t.split('\n').forEach(function (line) {            // כותרות מודגשות, השאר טקסט רגיל
        var m = /^(#{1,2}) (.*)$/.exec(line), el;
        if (m) { el = document.createElement('strong'); el.className = m[1].length === 1 ? 'yt-t1' : 'yt-t2'; el.textContent = m[2]; }
        else el = document.createTextNode(line);
        pre.appendChild(el); pre.appendChild(document.createTextNode('\n'));
      });
      pre.setAttribute('data-full', '1');
    }).catch(function () { pre.textContent = T({ he: 'El texto completo está en los archivos para descargar.', es: 'El texto completo está en los archivos para descargar.' }); });
    try { res.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { /* דפדפן ישן */ }
  }

  function poll(id) {
    clearTimeout(timer);
    call('/status/' + id, {}, 0, 12000).then(function (j) {
      heard = Date.now(); misses = 0;
      if (!j.ok) { fail(M(j.msg, T({ he: 'No se encontró esta transcripción. Puede pegar el enlace de nuevo.', es: 'No se encontró esta transcripción. Puede pegar el enlace de nuevo.' }))); return; }
      if (j.status === 'done') {
        if (lastStatus && lastStatus !== 'done' && window.toolUsed) window.toolUsed(null, { kind: j.kind, dur_min: Math.round((j.dur || 0) / 60) });
        lastStatus = 'done'; render(j); return;
      }
      if (j.status === 'failed') { ev('yutub_fail', { kind: j.kind }); fail(M(j.msg, E_GEN)); return; }
      lastStatus = j.status; setProgress(j);
      timer = setTimeout(function () { poll(id); }, document.hidden ? 15000 : 5000);
    }).catch(function () {   // a minute and a half without an answer: show a message and bring the form back; the job id stays in the URL
      if (++misses >= 2 && Date.now() - heard > 90000) {
        fail(T({ he: 'El servidor de transcripción no responde. Si la transcripción ya comenzó, sigue en marcha allí: actualice la página en unos minutos. Si se repite, probablemente el filtro de internet de su conexión la bloquea.', es: 'El servidor de transcripción no responde. Si la transcripción ya comenzó, sigue en marcha allí: actualice la página en unos minutos. Si se repite, probablemente el filtro de internet de su conexión la bloquea.' }));
        return;
      }
      timer = setTimeout(function () { poll(id); }, 10000);
    });
  }

  function submit(url) {
    show(err, false); show(res, false);
    if (!looksOk(url)) {
      fail(NA ? T({ he: 'Pegue aquí el enlace de la página de una clase del sitio Nahalat Avot, por ejemplo https://nahalat-avot.com/lesson/...', es: 'Pegue aquí el enlace de la página de una clase del sitio Nahalat Avot, por ejemplo https://nahalat-avot.com/lesson/...' }) : T({ he: 'Este enlace no parece un video de YouTube. Pegue el enlace completo, por ejemplo https://www.youtube.com/watch?v=...', es: 'Este enlace no parece un video de YouTube. Pegue el enlace completo, por ejemplo https://www.youtube.com/watch?v=...' }));
      return;
    }
    go.disabled = true; started = Date.now(); lastStatus = 'new';
    setProgress({ status: 'queued', pos: 1 });
    call('/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: url, by: by ? by.value : '', times: !!(times && times.checked) }) })
      .then(function (j) {
        if (!j.ok) { fail(M(j.msg, E_GEN)); return; }
        ev('yutub_submit', { kind: j.kind, cached: j.status === 'done' ? 1 : 0 });
        try { history.replaceState(null, '', location.pathname + location.search + '#t=' + j.id); } catch (e) { location.hash = 't=' + j.id; }
        heard = Date.now(); misses = 0; poll(j.id);
      })
      .catch(function () { fail(T({ he: 'No pudimos conectar con el servidor de transcripción. Puede intentarlo de nuevo en un momento. Si vuelve a ocurrir, probablemente el filtro de internet de su conexión está bloqueando ', es: 'No pudimos conectar con el servidor de transcripción. Puede intentarlo de nuevo en un momento. Si vuelve a ocurrir, probablemente el filtro de internet de su conexión está bloqueando ' }) + (NA ? T({ he: 'esta herramienta.', es: 'esta herramienta.' }) : T({ he: 'la transcripción de YouTube.', es: 'la transcripción de YouTube.' })), true); });
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); submit(normalize(inp.value)); });

  var copy = $('yt-copy');
  if (copy) copy.addEventListener('click', function () {
    var t = $('yt-text').textContent;
    var done = function () { copy.textContent = T({ he: 'Copiado ✓', es: 'Copiado ✓' }); setTimeout(function () { copy.textContent = T({ he: 'Copiar el texto', es: 'Copiar el texto' }); }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, function () {});
  });

  // חזרה לדף עם #t=<משימה>, או כניסה מהאתר של הכולל עם ?s=<שם השיעור בכתובת>
  var m = location.hash.match(/t=([a-f0-9]{16})/);
  var q = new URLSearchParams(location.search);
  if (m) { started = heard = Date.now(); setProgress({ status: 'queued', pos: 1 }); poll(m[1]); }
  else if (NA && /^[\w-]{3,120}$/.test(q.get('s') || '')) { inp.value = 'https://nahalat-avot.com/lesson/' + q.get('s'); submit(inp.value); }
  else if (!NA && q.get('u')) { inp.value = normalize(q.get('u')); }
})();
