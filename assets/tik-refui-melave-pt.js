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
    { id: 'trufot', name: 'Meus medicamentos', url: '/kelim/briut/trufot/', unit: 'Medicamentos' },
    { id: 'madadim', name: 'registro de medidas de saúde', url: '/kelim/briut/madadim/', unit: 'Medições' },
    { id: 'rofe', name: 'Preparando para o médico', url: '/kelim/briut/rofe/', unit: 'Página' },
    { id: 'tizkorot', name: 'lembretes', url: '/kelim/briut/tizkorot/', unit: 'lembretes' },
    { id: 'koach', name: 'Quanta energia tenho hoje', url: '/nefesh/koach/', unit: 'dias' }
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
      if (!M.byId(M.custom(s), KOACH)) (p.custom = p.custom || []).push({ id: KOACH, name: 'Energia', type: 'number', unit: 'de 5', good: 'up', freq: 'day' });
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
      if (day >= today && day <= end) out.push({ date: day, time: String(d.next).slice(11, 16), text: 'Consulta: ' + d.name });
    });
    ((s.profile && s.profile.rem && s.profile.rem.own) || []).forEach(function (r) {
      if (!r || !DATE.test(r.date || '') || !r.text) return;
      var day = Z.nextOn(r, today);
      if (day && day <= end) out.push({ date: day, time: r.time || '', text: (r.kind === 'vaada' ? 'Comissão: ' : '') + r.text });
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
      if (vals.length) out.push([m.name, 'Média ' + mean(vals) + ' de 10 · ' + (vals.length === 1 ? 'Um dia' : vals.length + ' dias') + ' com um registro']);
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
    if (pick.week) put('O que vem nesta semana', week(s, today).map(weekLine));
    if (pick.logs) put('Como foi a semana passada', facts(s, t - 6, t).map(function (f) { return f[0] + ': ' + f[1]; }));
    var ids = pick.events || [];
    put('Coisas que aconteceram', weekEvents(s, today).filter(function (e) { return ids.indexOf(e.id) >= 0; }).map(function (e) { return M.he(e.date) + ' · ' + e.text; }));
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
  function back() { return btn('tab', '← Voltar', 'home', 'tr-quiet'); }
  function screen(title, body) { return '<div class="tr-bayit"><h3 tabindex="-1">' + title + '</h3>' + body + '</div>'; }
  function ul(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function check(id, label, on, attr) { return '<label class="tr-check"><input type="checkbox" ' + (attr || 'data-pick') + '="' + esc(id) + '"' + (on ? ' checked' : '') + '> <span>' + label + '</span></label>'; }
  function picked(attr) { return [].map.call(doc.querySelectorAll('#tr-app [' + attr + ']:checked, .tr-sheet [' + attr + ']:checked'), function (el) { return el.getAttribute(attr); }); }
  function link(href, text, note) { return '<li><a href="' + href + '">' + text + '</a>' + (note ? ' <small>' + note + '</small>' : '') + '</li>'; }

  // ---------- בית המלווה ----------
  function lines() {
    var all = root.Rega && root.Rega.LINES;
    return all ? '<nav class="tr-lines" aria-label="Linhas de apoio">' + all.map(function (l) { return '<a href="' + esc(l.href) + '"><b dir="ltr">' + esc(l.num) + '</b> <span>' + esc(l.name) + '</span></a>'; }).join('') + '</nav>' : '';
  }
  function companionHome() {
    var w = week(S(), C.today()).map(weekLine);
    var seen = (S().events || []).filter(function (e) { return e.by === 'companion'; }).slice(-3).reverse();
    return screen('Sou o acompanhante',
      '<div class="tr-card"><div class="tr-f"><label for="tr-seen">O que vejo de fora</label><textarea id="tr-seen" rows="3" maxlength="500" placeholder="Brevemente, o que eu vi"></textarea></div>' +
      check('show', 'Incluir também na página do médico', false, 'data-seen') + '<div class="tr-row">' + btn('seen_save', 'salvar', '', 'tr-main') + '</div>' +
      '<p class="tr-mute">Será marcado como "Observação do acompanhante".</p>' + (seen.length ? ul(seen.map(function (e) { return M.he(e.date) + ' · ' + e.text; })) : '') + '</div>' +
      '<div class="tr-card"><h3>O que vem nesta semana</h3>' + (w.length ? ul(w) : '<p class="tr-mute">Nenhuma consulta ou lembrete registrado para os próximos sete dias.</p>') + '</div>' +
      '<div class="tr-card"><h3>Para você também</h3><ul>' + link('/nefesh/mishpacha/', 'Explicação para a família') + link('/kelim/shikum/shaot/', 'Registro de horas do acompanhante') + link('/nefesh/rega/', 'Um momento difícil: respiração e ancoragem') + '</ul></div>' +
      lines() + '<div class="tr-row">' + btn('who_me', 'Voltar para "Eu"', '', 'tr-sm') + btn('tab', 'O arquivo inteiro', 'all', 'tr-sm') + '</div>');
  }
  var oldHome = views.home;
  views.home = function () { return S().profile.companion ? companionHome() : oldHome(); };
  acts.seen_save = function () {
    var el = doc.getElementById('tr-seen'), text = el && el.value.trim();
    if (!text) { C.toast('Primeiro escreva o que você viu.'); return; }
    S().events.push({ id: D.uid(), date: C.today(), text: text, show: picked('data-seen').length > 0, doctorIds: [], by: 'companion' });
    C.used('seen'); C.save('Salvo ✓');
  };
  function who(on) { S().profile.companion = on; C.used(on ? 'who_companion' : 'who_me'); C.save(); C.go('home'); }
  acts.who_me = function () { who(false); };
  acts.who_companion = function () { who(true); };

  var oldSettings = views.settings;
  if (oldSettings) views.settings = function () {
    var on = !!S().profile.companion;
    var b = function (act, label, sel) { return '<button type="button" class="tr-b' + (sel ? ' tr-on' : '') + '" data-act="' + act + '" aria-pressed="' + sel + '">' + (sel ? '✔ ' : '') + label + '</button>'; };
    return oldSettings() + '<div class="tr-bayit tr-settings"><div class="tr-set" role="group" aria-label="Quem está usando agora"><h4>Quem está usando agora</h4><div class="tr-grid">' + b('who_me', 'I', !on) + b('who_companion', 'Acompanhante', on) + '</div><p class="tr-mute">O acompanhante tem uma tela inicial separada, e os registros dele são marcados.</p></div></div>';
  };

  // ---------- הסיכום השבועי למלווה ----------
  acts.digest = function () {
    var ev = weekEvents(S(), C.today());
    C.sheet('Resumo semanal para um acompanhante', '<p>Marque o que incluir. O que não estiver marcado não sai do celular.</p>' +
      check('week', 'O que vem nesta semana (consultas e lembretes)') + check('logs', 'Como foi a semana (médias dos registros)') + check('meds', 'Meus medicamentos') + check('name', 'my name') +
      (ev.length ? '<h4>Coisas que aconteceram – cada uma separadamente</h4>' + ev.map(function (e) { return check(e.id, esc(M.he(e.date) + ' · ' + e.text), false, 'data-ev'); }).join('') : '') +
      '<div class="tr-f"><label for="tr-help">Como você pode me ajudar (opcional)</label><textarea id="tr-help" rows="3" maxlength="500"></textarea></div>' +
      '<div class="tr-row">' + btn('digest_make', '🔒 Criar um link criptografado', '', 'tr-main') + '</div>');
  };
  acts.digest_make = function () {
    var pick = { events: picked('data-ev'), note: (doc.getElementById('tr-help') || {}).value };
    picked('data-pick').forEach(function (k) { pick[k] = true; });
    var x = digest(S(), C.today(), pick), code = D.linkCode();
    if (!x.parts.length && !x.note) { C.toast('Marque ou escreva pelo menos uma coisa.'); return; }
    D.seal(x, code).then(function (blob) {
      TR.link = PAGE + '#m=' + blob; TR.code = D.showCode(code);
      C.used('digest');
      C.sheet('O link para o seu acompanhante está pronto', digestHtml(x) + '<p>Código para abrir: <b class="tr-code" dir="ltr">' + TR.code + '</b></p><p class="tr-mute">Passe o código separadamente do link.</p><div class="tr-row">' +
        btn('digest_wa', 'Enviar pelo WhatsApp', '', 'tr-main') + btn('link_copy', 'Copiar o link') + btn('code_copy', 'Copiar o código') + '</div>');
    }, function () { C.toast('Este navegador não oferece suporte a criptografia.'); });
  };
  acts.digest_wa = function () { C.wa('Meu resumo semanal (abre com um código que vou passar separadamente):\n' + TR.link); };
  function digestHtml(x) {
    var parts = Array.isArray(x.parts) ? x.parts : [];
    return '<div class="tr-card"><p class="tr-mute">' + (x.name ? esc(x.name) + ' · ' : '') + 'Em ' + M.he(x.at || '') + '</p>' + (x.note ? '<h4>Como você pode ajudar</h4><p>' + esc(x.note) + '</p>' : '') +
      parts.filter(Array.isArray).map(function (p) { return '<h4>' + esc(p[0]) + '</h4>' + ul(Array.isArray(p[1]) ? p[1] : []); }).join('') + '</div>';
  }
  // הצד של מי שקיבל את הקישור: רק קריאה, שום דבר לא נשמר
  TR.showDigest = function (x) {
    C.used('open_digest');
    C.sheet('Um resumo semanal compartilhado com você', digestHtml(x) + '<p><a href="/nefesh/mishpacha/">Explicação para a família</a></p>' + lines(), 'tr-full');
  };
  var oldMore = views.more;
  if (oldMore) views.more = function () {
    return '<div class="tr-card"><h3>Resumo semanal para um acompanhante</h3><p class="tr-mute">Link criptografado. Você escolhe o que entra.</p><div class="tr-row">' + btn('digest', 'Escolher e criar', '', 'tr-sm') + btn('tab', 'Trazer o que já registrei', 'import', 'tr-sm') + btn('tab', 'Mais ferramentas do site', 'links', 'tr-sm') + '</div></div>' + oldMore();
  };

  // ---------- להביא את מה שכבר רשמתי ----------
  var real = null;
  views.import = function () {
    if (S().demo) return screen('Trazer o que já registrei', '<p>Este é o exemplo. Primeiro abra seu próprio arquivo e depois importe para ele.</p><div class="tr-row">' + btn('import_open', 'Abrir meu arquivo', '', 'tr-main') + '</div>' + back());
    var list = found(S(), get, C.today());
    return screen('Trazer o que já registrei', (list.length ?
      '<p>Encontrado neste celular, em outras ferramentas do site. Ele é copiado para o arquivo; a ferramenta original continua como está.</p>' + list.map(function (x) { return check(x.id, '<b>' + x.name + '</b> – ' + (x.id === 'rofe' ? 'O que escrevi' : x.n + ' ' + x.unit), true, 'data-src'); }).join('') +
      '<div class="tr-row">' + btn('bring', 'Importar selecionados', '', 'tr-main') + '</div>' :
      '<p>No momento não há nada novo para importar das outras ferramentas deste celular.</p>') +
      '<p class="tr-mute">Nada é importado do diário de gravações: <a href="/nefesh/yoman/">ali a gravação é enviada para transcrição</a>.</p>' + back());
  };
  acts.import_open = function () {
    D.load().then(function (mine) { TR.setState(mine || D.empty()); C.go('import'); }, function () { C.toast('O navegador não permite salvar (talvez navegação privada).'); });
  };
  acts.bring = function () {
    var ids = picked('data-src'), n = 0;
    if (!ids.length) { C.toast('Nada selecionado.'); return; }
    ids.forEach(function (id) { n += bring(S(), id, get, C.today()); });
    C.used('import'); C.save('Importados ' + n + '. As ferramentas originais continuam como estavam.');
  };
  acts.import_old = function () {
    if (S().demo) { acts.import_open(); return; }
    C.go('import');
  };

  // ---------- עוד כלים ----------
  views.links = function () {
    var g = function (title, items) { return '<h4>' + title + '</h4><ul>' + items.join('') + '</ul>'; };
    return screen('Mais ferramentas do site',
      g('Mente', [link('/nefesh/hayom/', 'Meu dia'), link('/nefesh/michtav/', 'Carta para o próximo momento'), link('/nefesh/tmicha/', 'Apoio'), link('/nefesh/koach/', 'Quanta energia eu tenho'), link('/nefesh/yoman/', 'Diário de voz', '(a gravação é enviada para transcrição)'), link('/kelim/tipul-post-trauma/', 'Terapeutas recomendados por veteranos de combate com TEPT', '(página separada, conecta ao servidor)')]) +
      g('Comissão e reabilitação', [link('/kelim/shikum/vaada/', 'Preparando-se para uma comissão médica'), link('/kelim/shikum/tik/', 'Arquivo para o Departamento de Reabilitação'), link('/kelim/shikum/yoman/', 'Diário de dor e funcionamento'), link('/kelim/shikum/shaot/', 'Horas de acompanhante')]) +
      g('Lembretes e família', [link('/kelim/briut/tizkorot/', 'Lembretes de medicação'), link('/kelim/machshev/tizkoret/', 'Lembretes para qualquer coisa'), link('/nefesh/mishpacha/', 'Explicação para a família')]) + back());
  };

  // ---------- דף עובדות לוועדה ----------
  var oldRights = views.rights;
  if (oldRights) views.rights = function () {
    return oldRights() + '<div class="tr-card"><h3>Ficha de fatos para a comissão, a partir do diário</h3><p class="tr-mute">O que aconteceu, o que foi registrado e o que foi tentado. Somente fatos. Revise antes de entregar.</p><div class="tr-row">' +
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
    TR.printable = '<h2>Fatos do diário' + (s.profile.name ? ' – ' + esc(s.profile.name) : '') + '</h2><p>' + M.he(M.fromNum(a)) + ' a ' + M.he(C.today()) + (visits ? ' · Consultas registradas: ' + visits : '') + '</p>' +
      part('O que aconteceu', ev.map(function (e) { return M.he(e.date) + ' · ' + e.text + (e.by === 'companion' ? ' (observação de um cuidador)' : ''); })) +
      part('Registros em todo o período', f.map(row)) + part('Registros nos últimos 30 dias', recent.map(row)) + part('Tratamentos e medicamentos tentados', treat) +
      '<p class="tr-mute">Autorrelato. Não é prontuário médico nem determinação de elegibilidade.</p>';
    C.used('facts');
    C.sheet('Ficha de fatos para a comissão', TR.printable + '<div class="tr-row">' + btn('print', 'Imprimir / PDF', '', 'tr-main') + '</div><p><a href="/kelim/shikum/vaada/">Preparando-se para uma comissão médica</a></p>', 'tr-wide');
  };
})(typeof window !== 'undefined' ? window : this);
