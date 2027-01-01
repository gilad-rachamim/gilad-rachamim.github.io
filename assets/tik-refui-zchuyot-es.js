// התיק הרפואי: "מה לבקש מהרופא" (מסמכים שרק המטפל נותן – בלי סכומים ובלי קביעת זכאות)
// ולשונית "עוד": פרטים, כרטיס חירום, סיכום חודשי, דפוסים, מלווה, נעילה, גיבוי.
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db, C = TR.core;
  if (!C) return;
  var views = TR.views, acts = TR.acts, ui = TR.ui, esc = C.esc, btn = C.btn;
  function S() { return TR.state; }

  var LETTER = 'Una carta médica reciente con diagnóstico y detalles funcionales';
  var T_SUM = 'Resumen del tratamiento de su terapeuta (psicólogo, trabajador social, fisioterapeuta)';
  var T_FUNC = 'Carta funcional de su terapeuta';
  var TRACKS = [
    { id: 'btl', name: 'Bituach Leumi: discapacidad general', items: [LETTER, 'Resumen de seguimiento (con qué frecuencia recibe tratamiento y qué se ha probado)', 'Resumen de información médica y lista de medicamentos', T_SUM, T_FUNC] },
    { id: 'btl_s', name: 'Bituach Leumi: servicios especiales', items: [LETTER, 'Detalle de la ayuda diaria que necesita (bañarse, vestirse, comer, moverse en casa, supervisión)', 'Recomendación de acompañante, si el médico considera que es necesario'] },
    { id: 'btl_n', name: 'Bituach Leumi: movilidad', items: ['Carta del especialista sobre su condición de movilidad', 'Detalle de la distancia que puede caminar y del uso de ayudas técnicas', 'Estudios de imágenes y análisis recientes, según indique el médico'] },
    { id: 'shikum', name: 'Departamento de Rehabilitación del Ministerio de Defensa', items: [LETTER, 'Recomendación de tratamiento o rehabilitación', 'Carta sobre un empeoramiento, si lo hay', 'Formulario o derivación que exige el Departamento', T_SUM, T_FUNC] },
    { id: 'tax', name: 'Impuesto a la renta', items: [LETTER, 'El formulario médico designado para el comité médico', 'Resumen de información médica'] },
    { id: 'kupa', name: 'Obra social', items: ['Solicitud de aprobación de un medicamento fuera del formulario, con justificación', 'Derivación y compromiso de pago para un estudio o tratamiento', 'Recomendación de tratamiento de un especialista'] },
    { id: 'tav', name: 'Permiso de estacionamiento para personas con discapacidad', items: ['Carta médica sobre una limitación para caminar', 'Resumen de información médica'] },
    { id: 'work', name: 'Trabajo o estudios: adaptaciones', items: ['Carta que recomienda adaptaciones (qué exactamente y por cuánto tiempo)', 'Certificado de reposo por el período requerido', T_SUM, T_FUNC] },
    { id: 'siud', name: 'Cuidados a largo plazo', items: ['Una carta médica reciente con detalles funcionales y cognitivos', 'Lista de medicamentos y diagnósticos'] },
    { id: 'vaada', name: 'Próximo comité médico', items: [LETTER, 'Resumen de seguimiento de cada terapeuta', 'Una lista de todos los tratamientos probados (se encuentra aquí: "Todas las líneas de tratamiento que probé")', 'Resultados de análisis recientes', T_SUM, T_FUNC] }
  ];
  var WORDS = [[/PTSD|פוסט.?טראומ|דחק בתר/i, ['shikum', 'btl'], 'TEPT'], [/פיברומיאלגי|fibromyalgia/i, ['btl', 'kupa'], 'Fibromialgia'], [/ניידות|כיסא גלגלים|קביים|הליכון|מרחק הליכה/, ['btl_n', 'tav'], 'Movilidad'], [/דמנציה|אלצהיימר|השגחה/, ['siud'], 'Necesidad de supervisión'], [/נכה צה|אגף השיקום|משרד הביטחון/, ['shikum'], 'Departamento de Rehabilitación del Ministerio de Defensa'], [/סרטן|אונקולוג|טרשת|Crohn|קרוהן|קוליטיס/i, ['btl', 'tax'], 'Enfermedad prolongada'], [/ADHD|הפרעת קשב|לקות למידה/i, ['work'], 'Adaptaciones']];

  function suggestions() {
    var text = S().docs.filter(function (d) { return !d.draft; }).map(function (d) { return d.text; }).join('\n') + '\n' + (S().profile.diagnoses || ''), have = S().profile.tracks || [], out = [];
    WORDS.forEach(function (w) { if (w[0].test(text)) w[1].forEach(function (t) { if (have.indexOf(t) < 0 && !out.some(function (o) { return o.id === t; })) out.push({ id: t, why: w[2] }); }); });
    return out.slice(0, 4);
  }
  function request(track, item) {
    if (item === T_SUM) return 'Hola, con el fin de ' + track.name + ' le agradecería un resumen del tratamiento. Si es posible, incluya: desde cuándo se realiza el tratamiento, con qué frecuencia, en qué estamos trabajando en términos generales (solo lo que sea apropiado compartir) y cómo ha sido el progreso. Gracias.';
    if (item === T_FUNC) return 'Hola, con el fin de ' + track.name + ' le agradecería una carta funcional. Si es posible, incluya: cómo la dificultad afecta la vida diaria, el trabajo o los estudios y las relaciones, con ejemplos de lo que ha observado en el tratamiento. Gracias.';
    return 'Hola, con el fin de ' + track.name + ' necesito un documento que solo puede dar un médico tratante: ' + item + '. Es importante que incluya: el diagnóstico, desde cuándo, cómo afecta el funcionamiento diario y qué tratamientos ya se han probado. Gracias.';
  }
  views.rights = function () {
    var have = S().profile.tracks || [];
    var h = '<p class="tr-soft">Nada de aquí determina a qué tiene derecho cada persona. Es una lista de documentos que vale la pena pedirle a su médico, todos sujetos a aprobaciones. Consulte con el médico y con quien gestione la solicitud.</p>';
    var sug = suggestions();
    if (sug.length) h += '<div class="tr-card"><h3>Posiblemente le sirva (según los documentos)</h3><ul class="tr-list">' + sug.map(function (s) { return '<li><span>' + esc(M.byId(TRACKS, s.id).name) + ' <small>porque aparece: ' + esc(s.why) + '</small></span>' + btn('track', 'Seleccionar', s.id, 'tr-sm') + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-card"><h3>¿Qué vías son relevantes?</h3><div class="tr-chips">' + TRACKS.map(function (t) { return '<label class="tr-chip"><input type="checkbox" data-chg="track" data-id="' + t.id + '"' + (have.indexOf(t.id) >= 0 ? ' checked' : '') + '><span>' + t.name + '</span></label>'; }).join('') + '</div></div>';
    h += TRACKS.filter(function (t) { return have.indexOf(t.id) >= 0; }).map(function (t) {
      return '<div class="tr-card"><h3>' + t.name + '</h3><ul class="tr-list">' + t.items.map(function (item, i) {
        var r = S().requests.filter(function (z) { return z.track === t.id && z.item === item; })[0];
        return '<li><span>' + item + (r ? ' <small>' + (r.got ? '✔ Recibido' : 'En la hoja de consulta para ' + esc(C.docName(r.doctorId))) + '</small>' : '') + '</span><span class="tr-row">' +
          btn('req_text', 'Nusaj', t.id + ':' + i, 'tr-sm') + (r ? (r.got ? '' : btn('req_got', 'Recibido', r.id, 'tr-sm')) + btn('req_off', 'Quitar', r.id, 'tr-sm') : btn('req_add', 'Por solicitar', t.id + ':' + i, 'tr-sm')) + '</span></li>';
      }).join('') + '</ul></div>';
    }).join('');
    h += '<div class="tr-card"><h3>Qué es importante incluir en la carta</h3><ul><li>Diagnóstico y desde cuándo</li><li>Cómo afecta el funcionamiento diario, con ejemplos</li><li>Cuánto tiempo ha durado y el pronóstico esperado</li><li>Qué tratamientos y medicamentos se probaron y qué pasó con ellos</li></ul><div class="tr-row">' + btn('lines', 'Imprimir todas las líneas de tratamiento que probé', '', 'tr-sm') + '</div></div>';
    h += '<p class="tr-mute">Más herramientas: <a href="/kelim/shikum/tik/">Expediente para el Departamento de Rehabilitación</a> · <a href="/kelim/shikum/vaada/">Preparación para un comité médico</a> · <a href="/kelim/shikum/yoman/">Diario de dolor y funcionamiento</a></p>';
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
    C.sheet('Redacción para una solicitud al médico', '<p class="tr-q">' + esc(TR.reqText) + '</p><div class="tr-row">' + btn('req_copy', 'Copiar', '', 'tr-main') + btn('req_wa', 'WhatsApp') + '</div>');
  };
  acts.req_copy = function () { C.used('req_copy'); C.copy(TR.reqText); };
  acts.req_wa = function () { C.used('req_wa'); C.wa(TR.reqText); };
  acts.req_add = function (id) {
    var p = parse(id);
    if (!S().doctors.length) { C.toast('Primero agregue un médico en la pestaña "Médicos".'); return; }
    var talk = S().doctors.filter(function (d) { return d.kind === 'talk'; })[0];
    C.form('¿A quién pedírselo?', [{ k: 'doctorId', l: 'Médico o terapeuta', t: 'select', o: C.docOptions(false), v: talk && (p.item === T_SUM || p.item === T_FUNC) ? talk.id : '' }], function (o) {
      S().requests.push({ id: DB.uid(), doctorId: o.doctorId, track: p.t.id, item: p.item, got: false });
      C.used('req_add'); C.save('Agregado a la hoja de consulta ✓');
    }, { ok: 'Agregar' });
  };
  acts.req_got = function (id) { M.byId(S().requests, id).got = true; C.save('Marcado: recibido'); };
  acts.req_off = function (id) { S().requests = S().requests.filter(function (r) { return r.id !== id; }); C.save(); };

  // ========== 9. עוד ==========
  function flag(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { if (v === '') localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  // שורה רגועה במסך הבית: 10 רישומים ויותר בלי שום גיבוי חדש
  TR.homeBackup = function () {
    var last = flag('tr-backup');
    if (S().demo || S().logs.filter(function (l) { return !last || l.date > last; }).length < 10) return '';
    return '<p class="tr-soft">Vale la pena guardar una copia de su expediente; lleva un minuto. ' + btn('backup', 'Guardar una copia', '', 'tr-sm') + '</p>';
  };
  // האם הדפדפן הבטיח לא למחוק, ומה עושים באייפון
  function storageLine() {
    if (S().demo) return '';
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var home = navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    return (TR.persisted === undefined ? '' : '<p class="tr-mute">' + (TR.persisted ? '✔ El almacenamiento está protegido: el navegador no borrará su expediente por sí solo.' : 'El almacenamiento no está protegido: el navegador puede borrar su expediente cuando se quede sin espacio o si no lo visita durante mucho tiempo.') + '</p>') +
      (ios && !home ? '<p class="tr-mute">En iPhone, conviene "Agregar a la pantalla de inicio" (desde el botón Compartir). Guarde primero una copia de seguridad, porque su expediente puede abrirse vacío allí, y entonces lo restaura.</p>' : '');
  }
  views.more = function () {
    var p = S().profile, ms = M.monthSummary(S(), C.today()), pats = M.patterns(S(), C.today());
    var last = flag('tr-backup'), stale = !S().demo && (!last || M.num(C.today()) - M.num(last) > 30);
    var tasks = S().tasks.filter(function (k) { return !k.done && (k.type === 'test' || k.type === 'referral'); });
    return '<div class="tr-card"><h3>Su mes en una línea</h3><p><b>' + ms.tally + '</b></p><ul>' + ms.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><div class="tr-row">' + btn('month_wa', 'Compartir con un acompañante', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Patrones recurrentes</h3>' + (pats.length ? '<ul>' + pats.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '<p class="tr-mute">Todavía no hay un patrón claro. Cuanto más registre, más fácil será verlo.</p>') + '</div>' +
      '<div class="tr-card"><h3>Estudios y derivaciones</h3><p>' + (tasks.length ? tasks.length + ' pendientes: ' + esc(tasks.map(function (k) { return k.text + (k.expires && M.num(k.expires) < M.num(C.today()) ? ' (vencido)' : k.waiting ? ' (esperando respuesta)' : ''); }).join(', ')) : 'No hay estudios ni derivaciones pendientes.') + '</p></div>' +
      '<div class="tr-card"><h3>Mis datos y tarjeta de emergencia</h3><p class="tr-mute">Medicamentos, alergias, diagnósticos y una persona de contacto, para imprimir para su billetera o como imagen para la pantalla de bloqueo.</p><div class="tr-row">' + btn('profile', 'Mis datos', '', 'tr-sm') + btn('card_print', 'Imprimir tarjeta', '', 'tr-sm') + btn('card_img', 'Guardar como imagen', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Modo acompañante</h3><label class="tr-check"><input type="checkbox" data-chg="companion"' + (p.companion ? ' checked' : '') + '> <span>Una pareja o un padre está registrando ahora "desde el costado" (se marcará como observación de un acompañante)</span></label></div>' +
      '<div class="tr-card"><h3>Bloqueo con código</h3><p class="tr-mute">Para un celular compartido o prestado. El bloqueo oculta la pantalla; no cifra los datos.</p><div class="tr-row">' + (flag('tr-pin') ? btn('pin_off', 'Quitar bloqueo', '', 'tr-sm') + btn('lock_now', 'Bloquear ahora', '', 'tr-sm') : btn('pin_on', 'Definir un código', '', 'tr-sm')) + '</div></div>' +
      '<div class="tr-card"><h3>Copia de seguridad y cambio de celular</h3><p class="' + (stale ? 'tr-warn' : 'tr-mute') + '"><b>Borrar los datos del navegador o cambiar de celular elimina el expediente.</b> ' + (last ? 'Última copia de seguridad: ' + M.he(last) + '.' : 'Todavía no hay copia de seguridad.') + ' Es buena idea hacer una copia de seguridad una vez al mes.</p>' + storageLine() + '<div class="tr-row">' + btn('backup', 'Guardar un archivo de copia de seguridad', '', 'tr-main') + '<label class="tr-b tr-file">Restaurar desde una copia de seguridad<input type="file" accept=".tik,application/octet-stream,text/plain" data-chg="restore"></label>' + (TR.undoAt ? btn('undo_restore', 'Deshacer la última restauración', '', 'tr-sm') : '') + btn('import_old', 'Importar desde otras herramientas del sitio', '', 'tr-sm') + btn('wipe', 'Eliminar todo el archivo', '', 'tr-sm') + '</div></div>';
  };
  acts.month_wa = function () { var ms = M.monthSummary(S(), C.today()); C.used('month'); C.wa('Mi mes: ' + ms.tally + '\n' + ms.lines.join('\n')); };
  acts.profile = function () {
    var p = S().profile;
    C.form('Mis datos', [{ k: 'name', l: 'Nombre', v: p.name }, { k: 'age', l: 'Edad (opcional)', v: p.age }, { k: 'allergies', l: 'Alergias', v: p.allergies }, { k: 'diagnoses', l: 'Diagnósticos', t: 'area', v: p.diagnoses }, { k: 'contactName', l: 'Contacto de emergencia', v: p.contactName }, { k: 'contactPhone', l: 'Su teléfono', t: 'tel', v: p.contactPhone }],
      function (o) { Object.assign(p, o); C.save('Guardado'); });
  };
  function cardLines() {
    var p = S().profile;
    return [['Nombre', [p.name, p.age && 'Edad ' + p.age].filter(Boolean).join(', ')], ['Alergias', p.allergies || 'No especificado'], ['Diagnósticos', p.diagnoses], ['Medicamentos', S().meds.filter(function (m) { return !m.stop && m.kind !== 'treatment'; }).map(function (m) { return m.name + (m.dose ? ' ' + m.dose : ''); }).join(', ')], ['Contacto', [p.contactName, p.contactPhone].filter(Boolean).join(' ')]].filter(function (l) { return l[1]; });
  }
  acts.card_print = function () {
    TR.printable = '<div class="tr-wallet"><h2>🆘 Tarjeta médica de emergencia</h2>' + cardLines().map(function (l) { return '<p><b>' + l[0] + ':</b> ' + esc(l[1]) + '</p>'; }).join('') + '</div>';
    acts.print();
  };
  acts.card_img = function () {
    var cv = document.createElement('canvas'), W = 1080, H = 2160; cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#b91c1c'; g.fillRect(0, 620, W, 150);
    g.direction = 'rtl'; g.textAlign = 'right';
    g.fillStyle = '#ffffff'; g.font = 'bold 66px sans-serif'; g.fillText('Tarjeta médica de emergencia', W - 60, 720);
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
    C.form('Código de bloqueo', [{ k: 'pin', l: 'Código de al menos 4 dígitos', t: 'password', req: true }, { k: 'again', l: 'Otra vez', t: 'password', req: true }], function (o) {
      if (!/^\d{4,10}$/.test(o.pin)) return 'Solo dígitos, al menos 4.';
      if (o.pin !== o.again) return 'Los dos códigos no coinciden.';
      hash(o.pin).then(function (h) { put('tr-pin', h); C.used('pin'); C.render(); C.toast('Bloqueo activado'); });
    }, { intro: '<p class="tr-mute">El bloqueo oculta la pantalla; no cifra los datos. ¿Olvidó el código? Restaure desde un archivo de copia de seguridad, o elimine el archivo después de una espera de 24 horas.</p>' });
  };
  acts.pin_off = function () { put('tr-pin', ''); C.render(); C.toast('Bloqueo eliminado'); };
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
    el.innerHTML = '<h3>🔒 El expediente está bloqueado</h3><form data-unlock><label class="tr-f">Código <input type="password" data-pin inputmode="numeric" autocomplete="off"></label><p class="tr-err" data-pin-err aria-live="polite"></p><div class="tr-row"><button type="submit" class="tr-b tr-main">Abrir</button><button type="button" class="tr-b tr-sm" data-forgot>Olvidé el código</button></div></form>' +
      '<div data-lost hidden><h4>Restaurar desde un archivo de copia de seguridad</h4><p class="tr-mute">El expediente se reemplazará por lo que contiene la copia de seguridad, y se quitará el bloqueo por código.</p><label class="tr-f">Archivo de copia de seguridad <input type="file" data-bk accept=".tik,application/octet-stream,text/plain"></label><label class="tr-f">Contraseña del archivo <input type="password" data-bk-pass autocomplete="off"></label><p class="tr-err" data-bk-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-main" data-bk-go>Restaurar</button></div>' +
      '<h4>¿No tiene copia de seguridad? Elimine el expediente</h4><p class="tr-mute" data-wipe-info aria-live="polite"></p><label class="tr-f">Para confirmar, escriba "eliminar" <input type="text" data-wipe-word autocomplete="off"></label><p class="tr-err" data-wipe-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-sm" data-wipe-go></button></div></div>';
    app.insertBefore(el, app.firstChild);
    var q = function (sel) { return el.querySelector(sel); };
    q('[data-unlock]').addEventListener('submit', function (e) {
      e.preventDefault();
      hash(q('[data-pin]').value).then(function (h) {
        if (h !== flag('tr-pin')) { q('[data-pin-err]').textContent = 'Código incorrecto.'; return; }
        put('tr-wipe-at', ''); el.remove(); app.classList.remove('locked'); waiting.splice(0).forEach(function (fn) { fn(); });
      });
    });
    q('[data-forgot]').addEventListener('click', function () { q('[data-lost]').hidden = false; wipeText(); });

    // שחזור: הקוד מתבטל רק אחרי שהקובץ נפתח בסיסמה ונשמר
    q('[data-bk-go]').addEventListener('click', function () {
      var f = q('[data-bk]').files && q('[data-bk]').files[0], pass = q('[data-bk-pass]').value.trim(), err = q('[data-bk-err]');
      if (!f || !pass) { err.textContent = 'Elija un archivo y escriba su contraseña.'; return; }
      err.textContent = 'Abriendo…';
      f.text().then(function (str) { return DB.importBackup(str, pass); }).then(function (s) {
        return DB.dropPrev().then(function () { return DB.save(s); }).then(function () { put('tr-pin', ''); put('tr-wipe-at', ''); C.used('restore'); location.reload(); }, function () { err.textContent = 'El archivo se abrió, pero no pude guardarlo. Actualice la página e intente de nuevo.'; });
      }, function (e) { err.textContent = restoreError(e); });
    });

    // מחיקה: קודם בקשה, ורק 24 שעות אחריה אפשר למחוק. פתיחה עם הקוד מבטלת
    function wipeText() {
      var at = Number(flag('tr-wipe-at')) || 0, left = at - Date.now();
      q('[data-wipe-info]').textContent = !at ? 'La eliminación solo es posible 24 horas después de la solicitud, y después no se puede deshacer. Abrir con el código cancela la solicitud.'
        : left > 0 ? 'Pidió eliminar. Será posible en ' + Math.ceil(left / 3600000) + ' horas. Abrir con el código lo cancela.'
          : 'Han pasado 24 horas. Ya puede eliminar, y no habrá forma de restaurar sin un archivo de copia de seguridad.';
      q('[data-wipe-go]').textContent = at && left <= 0 ? 'Eliminar ahora' : 'Solicitar eliminación';
      q('[data-wipe-go]').disabled = left > 0;
    }
    q('[data-wipe-go]').addEventListener('click', function () {
      var at = Number(flag('tr-wipe-at')) || 0, err = q('[data-wipe-err]');
      if (at > Date.now()) return;
      if (q('[data-wipe-word]').value.trim() !== 'borrar') { err.textContent = 'Escriba la palabra "eliminar".'; return; }
      err.textContent = '';
      if (!at) { put('tr-wipe-at', String(Date.now() + 86400000)); q('[data-wipe-word]').value = ''; wipeText(); return; }
      DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); }, function () { err.textContent = 'No pude eliminarlo. Actualice la página e intente de nuevo.'; });
    });
  }

  // ---------- גיבוי ושחזור ----------
  var TOO_BIG = 'Los archivos son demasiado grandes para una copia de seguridad cifrada en el navegador. La copia no se guardó. En la pestaña Documentos puede "Descargar el archivo completo" como archivo sin cifrar.';
  acts.backup = function () {
    if (S().demo) { C.toast('Este es un ejemplo: no hay nada que respaldar.'); return; }
    DB.filesSize(S()).then(ask, function () { ask(0); });
  };
  function ask(size) {
    var mb = Math.round(size / 1048576);
    if (size > DB.BACKUP_MAX) { C.sheet('Copia de seguridad cifrada', '<p class="tr-warn">' + C.esc(TOO_BIG) + '</p><p class="tr-mute">Archivos: ' + mb + 'MB.</p>'); return; }
    C.form('Copia de seguridad cifrada', [{ k: 'pass', l: 'Contraseña del archivo (al menos 6 caracteres)', t: 'password', req: true }], function (o) {
      if (o.pass.length < 6) return 'Al menos 6 caracteres.';
      C.toast('Preparando el archivo…');
      DB.exportBackup(S(), o.pass).then(function (str) {
        C.download('tik-refui-' + C.today() + '.tik', new Blob([str], { type: 'application/octet-stream' }));
        put('tr-backup', C.today()); C.used('backup'); C.render();
      }).catch(function (e) {
        C.sheet('No se guardó la copia de seguridad', '<p class="tr-warn">' + C.esc(e && e.message === 'too-big' ? TOO_BIG : 'No pude preparar el archivo de copia de seguridad, probablemente porque los archivos son demasiado grandes para este celular. Puede intentar desde una computadora, o "Descargar el archivo completo" en la pestaña Documentos (sin cifrar).') + '</p>');
      });
    }, { ok: 'Guardar archivo', intro: '<p class="tr-mute">Sin la contraseña no se puede abrir el archivo. Guárdela en un lugar seguro.</p>' + (size > DB.BACKUP_BIG ? '<p class="tr-warn">Los archivos pesan ' + mb + 'MB. La copia de seguridad puede fallar en un celular. Si la página se cierra o no se descarga ningún archivo, no hay copia: intente desde una computadora, o "Descargar el archivo completo" en la pestaña Documentos (sin cifrar).</p>' : '') });
  }
  function restoreError(e) { return e && e.message === 'newer' ? 'La copia de seguridad se guardó en una versión más nueva: actualice la página e intente de nuevo.' : 'La contraseña no coincide, o este no es un archivo de copia de seguridad del expediente.'; }
  acts.restore = function (_, el) {
    var f = el.files && el.files[0];
    if (!f) return;
    f.text().then(function (str) {
      C.form('Restaurar desde copia de seguridad', [{ k: 'pass', l: 'Contraseña del archivo', t: 'password', req: true }], function (o) {
        var err = document.querySelector('.tr-sheet .tr-err');
        err.textContent = 'Abriendo…';
        DB.importBackup(str, o.pass).then(function (s) {
          DB.keepPrev().catch(function () { return 0; }).then(function (at) {
            TR.undoAt = at; C.closeSheet(); TR.setState(s); C.save('Archivo restaurado ✓'); C.used('restore');
          });
        }, function (e) { err.textContent = restoreError(e); });
        return false;
      }, { ok: 'Restaurar', intro: '<p class="tr-warn">Restaurar reemplaza lo que hay ahora en el expediente. Los documentos pendientes de aprobación se mantienen. Puede deshacerlo durante una semana después de restaurar.</p>' });
    });
  };
  acts.undo_restore = function () {
    if (!window.confirm('¿Volver el expediente a como estaba antes de la restauración? Todo lo registrado desde la restauración se eliminará.')) return;
    DB.undoRestore().then(function (s) { TR.undoAt = 0; TR.setState(s); C.toast('Volver al archivo de antes de la restauración ✓'); C.used('undo_restore'); },
      function () { C.toast('No pude deshacerlo. Actualice la página e intente de nuevo.'); });
  };
  acts.wipe = function () {
    if (S().demo) { C.toast('Este es un ejemplo: no hay nada que eliminar.'); return; }
    if (window.confirm('¿Eliminar todo el expediente médico de este celular? Esto no se puede deshacer.') && window.confirm('¿Está seguro? Se recomienda hacer una copia de seguridad antes.')) DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); });
  };

  var boot = TR.afterBoot;
  TR.afterBoot = function () { lock(); if (boot) boot(); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { TR.hiddenAt = Date.now(); } else if (TR.hiddenAt && Date.now() - TR.hiddenAt > 120000) lock();
  });
})();
