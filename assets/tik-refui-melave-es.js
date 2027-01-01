// התיק הרפואי: מלווה ומשפחה, וחיבור הכול למקום אחד (ייבוא מכלים באתר, דף עובדות לוועדה, קישורים).
// הכול במכשיר. מכלים אחרים רק קוראים ומעתיקים, אחרי אישור. למלווה יוצא רק מה שסומן במפורש.
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports;
  var M = node ? require('./tik-refui-megamot.js') : root.TR && root.TR.m;
  var Z = node ? require('./tik-refui-merkaz.js') : root.TR && root.TR.merkaz;
  var D = node ? require('./tik-refui-db.js') : root.TR && root.TR.db;
  if (!M || !Z || !D) return;

  var KOACH = 'imp-koach';
  var DATE = /^\d{4}-\d{2}-\d{2}$/, TIME = /^\d{2}:\d{2}$/;
  function r1(v) { return Math.round(v * 10) / 10; }
  function mean(a) { return r1(a.reduce(function (x, y) { return x + y; }, 0) / a.length); }

  // ---------- ייבוא ----------
  // get(key) מחזיר את הערך המפוענח מהאחסון המקומי, או null
  function reminders(raw, today) {
    var items = raw && Array.isArray(raw.items) ? raw.items : [], out = [];
    var freq = { d: 'day', n: 'day', w: 'week', m: 'month', y: 'year', o: 'once' };
    items.forEach(function (it) {
      if (!it || it.ex || !it.n || !freq[it.r] || !DATE.test(it.s || '')) return;
      if ((it.e && it.e < today) || (it.r === 'o' && it.s < today)) return;
      var times = (Array.isArray(it.times) ? it.times : []).filter(function (t) { return TIME.test(t); });
      (times.length ? times : ['']).forEach(function (time) {
        var x = {
          id: 'tz-' + it.id + (time ? '-' + time.replace(':', '') : ''), kind: 'free', date: it.s, time: time,
          text: it.n + (it.w ? ' – ' + it.w : '') + (it.o ? ' · ' + it.o : ''),
          freq: freq[it.r], every: it.r === 'n' ? Math.max(1, +it.every || 1) : 1, days: it.r === 'w' ? (it.days || []).map(Number) : []
        };
        if (it.e) x.till = it.e;
        out.push(x);
      });
    });
    return out;
  }
  function koachDays(raw) {
    return Object.keys(raw && typeof raw === 'object' ? raw : {}).filter(function (d) { return DATE.test(d) && raw[d] && raw[d].v >= 1 && raw[d].v <= 5; })
      .sort().map(function (d) { return [d, +raw[d].v]; });
  }
  function oldFrom(get) {
    var t = get('kelim-trufot'), m = get('kelim-madadim'), r = get('kelim-rofe');
    return {
      meds: t && Array.isArray(t.meds) ? t.meds.filter(Boolean) : [], allerg: (t && t.allerg) || '',
      madadim: m && Array.isArray(m.list) ? m.list.filter(Boolean) : [],
      rofe: r && Object.keys(r).some(function (k) { return typeof r[k] === 'string' && r[k].trim(); }) ? r : null
    };
  }
  var SOURCES = [
    { id: 'trufot', name: 'Mis medicamentos', url: '/kelim/briut/trufot/', unit: 'Medicamentos' },
    { id: 'madadim', name: 'registro de mediciones de salud', url: '/kelim/briut/madadim/', unit: 'Mediciones' },
    { id: 'rofe', name: 'Preparación para el médico', url: '/kelim/briut/rofe/', unit: 'Página' },
    { id: 'tizkorot', name: 'recordatorios', url: '/kelim/briut/tizkorot/', unit: 'recordatorios' },
    { id: 'koach', name: 'Cuánta energía tengo hoy', url: '/nefesh/koach/', unit: 'días' }
  ];
  // מעתיק מקור אחד אל התיק. מוסיף רק מה שחסר, ולא דורס. מחזיר כמה נוספו
  function bring(s, id, get, today) {
    var old = oldFrom(get), n;
    var none = { meds: [], allerg: '', madadim: [], rofe: null };
    if (id === 'trufot') { n = D.importOld(s, Object.assign(none, { meds: old.meds, allerg: old.allerg }), today); return n.meds; }
    if (id === 'madadim') return D.importOld(s, Object.assign(none, { madadim: old.madadim }), today).events;
    if (id === 'rofe') return D.importOld(s, Object.assign(none, { rofe: old.rofe }), today).events;
    var p = s.profile = s.profile || {};
    n = 0;
    if (id === 'tizkorot') {
      var add = reminders(get('kelim-tizkorot'), today);
      if (!add.length) return 0;
      var rem = p.rem && typeof p.rem === 'object' ? p.rem : (p.rem = {});
      rem.own = rem.own || [];
      add.forEach(function (x) { if (!M.byId(rem.own, x.id)) { rem.own.push(x); n++; } });
    }
    if (id === 'koach') {
      var days = koachDays(get('nefesh-koach'));
      if (!days.length) return 0;
      if (!M.byId(M.custom(s), KOACH)) (p.custom = p.custom || []).push({ id: KOACH, name: 'Energía', type: 'number', unit: 'de 5', good: 'up', freq: 'day' });
      days.forEach(function (d) {
        var lid = 'koach-' + d[0];
        if (M.byId(s.logs, lid)) return;
        var values = {}; values[KOACH] = d[1];
        s.logs.push({ id: lid, date: d[0], values: values, by: 'me' }); n++;
      });
    }
    return n;
  }
  // אילו מקורות מחזיקים משהו שעוד לא בתיק. עובד על עותק, לא נוגע בתיק
  function found(s, get, today) {
    return SOURCES.map(function (src) {
      var copy = D.normalize(JSON.parse(JSON.stringify(s)));
      return Object.assign({ n: bring(copy, src.id, get, today) }, src);
    }).filter(function (x) { return x.n > 0; });
  }

  // ---------- מה מחכה ----------
  function week(s, today) {
    var t = M.num(today), end = M.fromNum(t + 6), out = [];
    (s.doctors || []).forEach(function (d) {
      var day = String(d.next || '').slice(0, 10);
      if (day >= today && day <= end) out.push({ date: day, time: String(d.next).slice(11, 16), text: 'Cita: ' + d.name });
    });
    ((s.profile && s.profile.rem && s.profile.rem.own) || []).forEach(function (r) {
      if (!r || !DATE.test(r.date || '') || !r.text) return;
      var day = Z.nextOn(r, today);
      if (day && day <= end) out.push({ date: day, time: r.time || '', text: (r.kind === 'vaada' ? 'Comité: ' : '') + r.text });
    });
    return out.sort(function (a, b) { return (a.date + a.time) < (b.date + b.time) ? -1 : 1; });
  }
  function weekLine(x) { return M.he(x.date) + (x.time ? ' ' + x.time : '') + ' · ' + x.text; }

  // ---------- עובדות מהיומן ----------
  // a,b: מספרי ימים (M.num). שורה לכל מדד שיש בו רישום
  function facts(s, a, b) {
    var out = [];
    var ids = M.shown(s);
    M.METRICS.concat(M.custom(s).filter(M.isScale)).forEach(function (m) {
      if (ids.indexOf(m.id) < 0) return;
      var vals = M.series(s.logs, m.id).filter(function (p) { return p[0] >= a && p[0] <= b; }).map(function (p) { return p[1]; });
      if (vals.length) out.push([m.name, 'Promedio ' + mean(vals) + ' de 10 · ' + (vals.length === 1 ? 'Un día' : vals.length + ' días') + ' con un registro']);
    });
    M.custom(s).filter(function (c) { return !M.isScale(c); }).forEach(function (c) {
      var f = M.trackFact(s, c, a, b);
      if (f) out.push([c.name, f]);
    });
    return out;
  }
  function weekEvents(s, today) {
    var t = M.num(today);
    return (s.events || []).filter(function (e) { return M.num(e.date) >= t - 6 && M.num(e.date) <= t; })
      .sort(function (a, b) { return M.num(b.date) - M.num(a.date); }).slice(0, 15);
  }
  // הסיכום למלווה: רק מה שסומן. בלי סימון – כלום
  function digest(s, today, pick) {
    var t = M.num(today), parts = [];
    var put = function (title, lines) { if (lines.length) parts.push([title, lines]); };
    if (pick.week) put('Lo que viene esta semana', week(s, today).map(weekLine));
    if (pick.logs) put('Cómo fue la semana pasada', facts(s, t - 6, t).map(function (f) { return f[0] + ': ' + f[1]; }));
    var ids = pick.events || [];
    put('Cosas que pasaron', weekEvents(s, today).filter(function (e) { return ids.indexOf(e.id) >= 0; }).map(function (e) { return M.he(e.date) + ' · ' + e.text; }));
    if (pick.meds) put('Medicamentos', (s.meds || []).filter(function (m) { return !m.stop && m.kind !== 'treatment'; }).map(function (m) { return m.name + (m.dose ? ' ' + m.dose : '') + (m.when ? ' · ' + m.when : ''); }));
    var note = String(pick.note || '').trim();
    return { k: 'm', at: today, name: pick.name ? (s.profile && s.profile.name) || '' : '', note: note, parts: parts };
  }

  var api = { SOURCES: SOURCES, reminders: reminders, bring: bring, found: found, week: week, facts: facts, digest: digest, weekEvents: weekEvents };
  if (node) { module.exports = api; return; }

  // ========== המסך ==========
  var TR = root.TR, C = TR.core, acts = TR.acts, views = TR.views;
  if (!C) return;
  TR.melave = api;
  var esc = C.esc, btn = C.btn, doc = root.document;
  var PAGE = 'https://hakelim.com/kelim/briut/tik-refui/';
  function S() { return TR.state; }
  function get(k) { try { return JSON.parse(root.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function back() { return btn('tab', '← Volver', 'home', 'tr-quiet'); }
  function screen(title, body) { return '<div class="tr-bayit"><h3 tabindex="-1">' + title + '</h3>' + body + '</div>'; }
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function check(id, label, on, attr) { return '<label class="tr-check"><input type="checkbox" ' + (attr || 'data-pick') + '="' + esc(id) + '"' + (on ? ' checked' : '') + '> <span>' + label + '</span></label>'; }
  function picked(attr) { return [].map.call(doc.querySelectorAll('#tr-app [' + attr + ']:checked, .tr-sheet [' + attr + ']:checked'), function (el) { return el.getAttribute(attr); }); }
  function link(href, text, note) { return '<li><a href="' + href + '">' + text + '</a>' + (note ? ' <small>' + note + '</small>' : '') + '</li>'; }

  // ---------- בית המלווה ----------
  function lines() {
    var all = root.Rega && root.Rega.LINES;
    return all ? '<nav class="tr-lines" aria-label="Líneas de apoyo">' + all.map(function (l) { return '<a href="' + esc(l.href) + '"><b dir="ltr">' + esc(l.num) + '</b> <span>' + esc(l.name) + '</span></a>'; }).join('') + '</nav>' : '';
  }
  function companionHome() {
    var w = week(S(), C.today()).map(weekLine);
    var seen = (S().events || []).filter(function (e) { return e.by === 'companion'; }).slice(-3).reverse();
    return screen('Soy acompañante',
      '<div class="tr-card"><div class="tr-f"><label for="tr-seen">Lo que veo desde afuera</label><textarea id="tr-seen" rows="3" maxlength="500" placeholder="Brevemente, lo que vi"></textarea></div>' +
      check('show', 'Incluir también en la página del médico', false, 'data-seen') + '<div class="tr-row">' + btn('seen_save', 'guardar', '', 'tr-main') + '</div>' +
      '<p class="tr-mute">Se marcará como "Observación del acompañante".</p>' + (seen.length ? ul(seen.map(function (e) { return M.he(e.date) + ' · ' + e.text; })) : '') + '</div>' +
      '<div class="tr-card"><h3>Lo que viene esta semana</h3>' + (w.length ? ul(w) : '<p class="tr-mute">No hay citas ni recordatorios registrados para la próxima semana.</p>') + '</div>' +
      '<div class="tr-card"><h3>También para usted</h3><ul>' + link('/nefesh/mishpacha/', 'Explicación para la familia') + link('/kelim/shikum/shaot/', 'Registro de horas del acompañante') + link('/nefesh/rega/', 'Un momento difícil: respiración y anclaje') + '</ul></div>' +
      lines() + '<div class="tr-row">' + btn('who_me', 'Volver a "Yo"', '', 'tr-sm') + btn('tab', 'El archivo completo', 'all', 'tr-sm') + '</div>');
  }
  var oldHome = views.home;
  views.home = function () { return S().profile.companion ? companionHome() : oldHome(); };
  acts.seen_save = function () {
    var el = doc.getElementById('tr-seen'), text = el && el.value.trim();
    if (!text) { C.toast('Primero escriba lo que vio.'); return; }
    S().events.push({ id: D.uid(), date: C.today(), text: text, show: picked('data-seen').length > 0, doctorIds: [], by: 'companion' });
    C.used('seen'); C.save('Guardado ✓');
  };
  function who(on) { S().profile.companion = on; C.used(on ? 'who_companion' : 'who_me'); C.save(); C.go('home'); }
  acts.who_me = function () { who(false); };
  acts.who_companion = function () { who(true); };

  var oldSettings = views.settings;
  if (oldSettings) views.settings = function () {
    var on = !!S().profile.companion;
    var b = function (act, label, sel) { return '<button type="button" class="tr-b' + (sel ? ' tr-on' : '') + '" data-act="' + act + '" aria-pressed="' + sel + '">' + (sel ? '✔ ' : '') + label + '</button>'; };
    return oldSettings() + '<div class="tr-bayit tr-settings"><div class="tr-set" role="group" aria-label="Quién lo está usando ahora"><h4>Quién lo está usando ahora</h4><div class="tr-grid">' + b('who_me', 'I', !on) + b('who_companion', 'Acompañante', on) + '</div><p class="tr-mute">El acompañante tiene una pantalla de inicio separada, y sus registros se marcan.</p></div></div>';
  };

  // ---------- הסיכום השבועי למלווה ----------
  acts.digest = function () {
    var ev = weekEvents(S(), C.today());
    C.sheet('Resumen semanal para un acompañante', '<p>Marque lo que incluir. Lo que no esté marcado no sale del celular.</p>' +
      check('week', 'Lo que viene esta semana (citas y recordatorios)') + check('logs', 'Cómo fue la semana (promedios de los registros)') + check('meds', 'Mis medicamentos') + check('name', 'my name') +
      (ev.length ? '<h4>Cosas que pasaron: cada una por separado</h4>' + ev.map(function (e) { return check(e.id, esc(M.he(e.date) + ' · ' + e.text), false, 'data-ev'); }).join('') : '') +
      '<div class="tr-f"><label for="tr-help">Cómo puede ayudarme (opcional)</label><textarea id="tr-help" rows="3" maxlength="500"></textarea></div>' +
      '<div class="tr-row">' + btn('digest_make', '🔒 Crear un enlace cifrado', '', 'tr-main') + '</div>');
  };
  acts.digest_make = function () {
    var pick = { events: picked('data-ev'), note: (doc.getElementById('tr-help') || {}).value };
    picked('data-pick').forEach(function (k) { pick[k] = true; });
    var x = digest(S(), C.today(), pick), code = D.linkCode();
    if (!x.parts.length && !x.note) { C.toast('Marque o escriba al menos una cosa.'); return; }
    D.seal(x, code).then(function (blob) {
      TR.link = PAGE + '#m=' + blob; TR.code = D.showCode(code);
      C.used('digest');
      C.sheet('El enlace para su acompañante está listo', digestHtml(x) + '<p>Código para abrir: <b class="tr-code" dir="ltr">' + TR.code + '</b></p><p class="tr-mute">Dé el código por separado del enlace.</p><div class="tr-row">' +
        btn('digest_wa', 'Enviar por WhatsApp', '', 'tr-main') + btn('link_copy', 'Copiar el enlace') + btn('code_copy', 'Copiar el código') + '</div>');
    }, function () { C.toast('Este navegador no admite cifrado.'); });
  };
  acts.digest_wa = function () { C.wa('Mi resumen semanal (se abre con un código que daré por separado):\n' + TR.link); };
  function digestHtml(x) {
    var parts = Array.isArray(x.parts) ? x.parts : [];
    return '<div class="tr-card"><p class="tr-mute">' + (x.name ? esc(x.name) + ' · ' : '') + 'Al ' + M.he(x.at || '') + '</p>' + (x.note ? '<h4>Cómo puede ayudar</h4><p>' + esc(x.note) + '</p>' : '') +
      parts.filter(Array.isArray).map(function (p) { return '<h4>' + esc(p[0]) + '</h4>' + ul(Array.isArray(p[1]) ? p[1] : []); }).join('') + '</div>';
  }
  // הצד של מי שקיבל את הקישור: רק קריאה, שום דבר לא נשמר
  TR.showDigest = function (x) {
    C.used('open_digest');
    C.sheet('Un resumen semanal compartido con usted', digestHtml(x) + '<p><a href="/nefesh/mishpacha/">Explicación para la familia</a></p>' + lines(), 'tr-full');
  };
  var oldMore = views.more;
  if (oldMore) views.more = function () {
    return '<div class="tr-card"><h3>Resumen semanal para un acompañante</h3><p class="tr-mute">Enlace cifrado. Usted elige qué incluir.</p><div class="tr-row">' + btn('digest', 'Elegir y crear', '', 'tr-sm') + btn('tab', 'Traer lo que ya registré', 'import', 'tr-sm') + btn('tab', 'Más herramientas del sitio', 'links', 'tr-sm') + '</div></div>' + oldMore();
  };

  // ---------- להביא את מה שכבר רשמתי ----------
  var real = null;
  views.import = function () {
    if (S().demo) return screen('Traer lo que ya registré', '<p>Este es el ejemplo. Primero abra su propio archivo, luego importe en él.</p><div class="tr-row">' + btn('import_open', 'Abrir mi archivo', '', 'tr-main') + '</div>' + back());
    var list = found(S(), get, C.today());
    return screen('Traer lo que ya registré', (list.length ?
      '<p>Encontrado en este celular, en otras herramientas del sitio. Se copia al archivo; la herramienta original queda como está.</p>' + list.map(function (x) { return check(x.id, '<b>' + x.name + '</b> – ' + (x.id === 'rofe' ? 'Lo que escribí' : x.n + ' ' + x.unit), true, 'data-src'); }).join('') +
      '<div class="tr-row">' + btn('bring', 'Importar lo seleccionado', '', 'tr-main') + '</div>' :
      '<p>No hay nada nuevo para importar por ahora desde las otras herramientas de este celular.</p>') +
      '<p class="tr-mute">No se importa nada del diario de grabaciones: <a href="/nefesh/yoman/">allí la grabación se envía para transcripción</a>.</p>' + back());
  };
  acts.import_open = function () {
    D.load().then(function (mine) { TR.setState(mine || D.empty()); C.go('import'); }, function () { C.toast('El navegador no permite guardar (quizás navegación privada).'); });
  };
  acts.bring = function () {
    var ids = picked('data-src'), n = 0;
    if (!ids.length) { C.toast('Nada seleccionado.'); return; }
    ids.forEach(function (id) { n += bring(S(), id, get, C.today()); });
    C.used('import'); C.save('Importado ' + n + '. Las herramientas originales siguen como estaban.');
  };
  acts.import_old = function () {
    if (S().demo) { acts.import_open(); return; }
    C.go('import');
  };

  // ---------- עוד כלים ----------
  views.links = function () {
    var g = function (title, items) { return '<h4>' + title + '</h4><ul>' + items.join('') + '</ul>'; };
    return screen('Más herramientas del sitio',
      g('Mente', [link('/nefesh/hayom/', 'Mi día'), link('/nefesh/michtav/', 'Carta para el próximo momento'), link('/nefesh/tmicha/', 'Apoyo'), link('/nefesh/koach/', 'Cuánta energía tengo'), link('/nefesh/yoman/', 'Diario de voz', '(la grabación se envía para transcripción)'), link('/kelim/tipul-post-trauma/', 'Terapeutas recomendados por veteranos de combate con TEPT', '(página aparte, se conecta al servidor)')]) +
      g('Comité y rehabilitación', [link('/kelim/shikum/vaada/', 'Preparación para una comisión médica'), link('/kelim/shikum/tik/', 'Expediente para el Departamento de Rehabilitación'), link('/kelim/shikum/yoman/', 'Diario de dolor y funcionamiento'), link('/kelim/shikum/shaot/', 'Horas de acompañamiento')]) +
      g('Recordatorios y familia', [link('/kelim/briut/tizkorot/', 'Recordatorios de medicamentos'), link('/kelim/machshev/tizkoret/', 'Recordatorios para cualquier cosa'), link('/nefesh/mishpacha/', 'Explicación para la familia')]) + back());
  };

  // ---------- דף עובדות לוועדה ----------
  var oldRights = views.rights;
  if (oldRights) views.rights = function () {
    return oldRights() + '<div class="tr-card"><h3>Hoja de datos para el comité, a partir del diario</h3><p class="tr-mute">Lo que pasó, lo que se registró y lo que se intentó. Solo hechos. Revísela antes de entregarla.</p><div class="tr-row">' +
      [3, 6, 12].map(function (n) { return btn('facts', n + ' meses', String(n), 'tr-sm'); }).join('') + '</div></div>';
  };
  acts.facts = function (months) {
    var s = S(), t = M.num(C.today()), a = t - Math.round((+months || 3) * 30.4);
    var inside = function (d) { return M.num(d) >= a && M.num(d) <= t; };
    var ev = (s.events || []).filter(function (e) { return inside(e.date); }).sort(function (x, y) { return M.num(x.date) - M.num(y.date); });
    var f = facts(s, a, t), recent = facts(s, t - 29, t), treat = TR.linesText ? TR.linesText().split('\n').filter(Boolean) : [];
    var visits = (s.visits || []).filter(function (v) { return inside(v.date); }).length;
    var part = function (title, rows) { return rows.length ? '<h3>' + title + '</h3>' + ul(rows) : ''; };
    var row = function (x) { return x[0] + ': ' + x[1]; };
    TR.printable = '<h2>Hechos del diario' + (s.profile.name ? ' – ' + esc(s.profile.name) : '') + '</h2><p>' + M.he(M.fromNum(a)) + ' a ' + M.he(C.today()) + (visits ? ' · Visitas registradas: ' + visits : '') + '</p>' +
      part('Qué pasó', ev.map(function (e) { return M.he(e.date) + ' · ' + e.text + (e.by === 'companion' ? ' (observación de un cuidador)' : ''); })) +
      part('Registros de todo el período', f.map(row)) + part('Registros de los últimos 30 días', recent.map(row)) + part('Tratamientos y medicamentos probados', treat) +
      '<p class="tr-mute">Autoinforme. No es un historial médico ni una determinación de elegibilidad.</p>';
    C.used('facts');
    C.sheet('Hoja de datos para el comité', TR.printable + '<div class="tr-row">' + btn('print', 'Imprimir / PDF', '', 'tr-main') + '</div><p><a href="/kelim/shikum/vaada/">Cómo prepararse para un comité médico</a></p>', 'tr-wide');
  };
})(typeof window !== 'undefined' ? window : this);
