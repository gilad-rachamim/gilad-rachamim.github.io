// מגירת דוח המע"מ בפורטל הלקוחות של רואה החשבון. נטען אחרי cheshbon-maam.js (המנוע) ו-cheshbon-tik.js (החיבור).
// אצל הלקוח (/kelim/cheshbon/tik/ עם קישור אישי): בוחרים תקופה, מצלמים חשבוניות ומסמנים הכנסה / הוצאה / ציוד.
// אצל רואה החשבון (/kelim/cheshbon/tik/cheder/): סיכום לכל לקוח לתקופה, מי לא העלה, מה לבדוק, ZIP ואקסל.
// הקבצים עוברים ישר לגוגל דרייב של המשרד; פרטי החשבונית נשמרים בשדה "הערה" בגיליון שלו.
(function () {
  'use strict';
  var CH = window.CH, M = window.MAAM;
  if (!CH || !M) return;
  // החשבוניות של תקופה: לפי התאריך שבחשבונית, ובלי תאריך – לפי שם התקופה שנבחרה בהעלאה
  M.mine = function (all, key, freq) {
    var rg = M.range(key, freq), L = M.label(key, freq);
    var out = all.filter(function (d) { return d.drawer === M.DRAWER; }).map(function (d) {
      var r = M.decode(d.note) || M.fix({ k: 'exp', tot: d.amount || 0 }); r.doc = d; return r;
    }).filter(function (r) { return r.d ? r.d >= rg[0] && r.d <= rg[1] : (r.doc.month === L || L.indexOf(String(r.doc.month).split(' ')[0]) >= 0); });
    return M.sort(out);
  };
  M.recent = function (freq, n) { var t = CH.iso(new Date()); return M.periods(freq).filter(function (k) { return M.range(k, freq)[0] <= t; }).slice(-n).reverse(); };
})();

// =================== אצל הלקוח ===================
(function () {
  'use strict';
  var CH = window.CH, M = window.MAAM, T = window.TIK;
  var box = CH && CH.$('tik-vat');
  if (!box || !M || !T) return;
  var esc = CH.esc, TOOL = 'cheshbon_tik', info = null, docs = [], pend = null, busy = 0;
  var st = CH.load('tik-vat', null) || { freq: 2, kind: 'exp' };
  st.key = M.current(st.freq);
  function save() { CH.save('tik-vat', { freq: st.freq, kind: st.kind }); }
  function lab() { return M.label(st.key, st.freq); }
  function year() { return st.key.split('-')[0]; }
  function msg(t) { var m = CH.$('tik-vat-msg'); if (m) m.textContent = t; }

  function load() {
    var c = T.conn; if (!c) return;
    T.call(c.u, { a: 'cInfo', t: c.t, year: year() }).then(function (r) { if (r.ok) { docs = r.docs || []; render(); } }).catch(function () {});
  }
  function render() {
    var L = M.mine(docs, st.key, st.freq), o = M.calc(L), due = M.due(st.key), O = M.recent(st.freq, 6);
    if (O.indexOf(st.key) < 0) O.unshift(st.key);
    var s = '<h2>🧾 Notas fiscais para a declaração de IVA</h2><p class="hint">Fotografe cada nota fiscal do período e indique se é uma receita ou uma despesa. O arquivo vai direto para o contador, que vê o resumo.</p>';
    s += '<div class="tk-up"><label class="tk-m">Declaração<select data-v-freq><option value="2"' + (st.freq === 2 ? ' selected' : '') + '>Bimestral</option><option value="1"' + (st.freq === 1 ? ' selected' : '') + '>Mensal</option></select></label>' +
      '<label class="tk-m">Período<select data-v-per>' + O.map(function (k) { return '<option value="' + k + '"' + (k === st.key ? ' selected' : '') + '>' + esc(M.label(k, st.freq)) + '</option>'; }).join('') + '</select></label></div>';
    if (due) s += '<p class="hint">Data de declaração de ' + esc(lab()) + ': <b>' + CH.heDate(due) + '</b></p>';
    if (pend) s += card();
    else {
      s += '<div class="seg" role="group" aria-label="Tipo de nota fiscal" data-v-kind>' + M.KINDS.map(function (k) { return '<button type="button" data-v="' + k.k + '" aria-pressed="' + (st.kind === k.k) + '">' + esc(k.t) + '</button>'; }).join('') + '</div>' +
        '<p class="hint">' + esc(M.kind(st.kind).h) + '</p>' +
        '<label class="btn btn-gold btn-sm tk-file">📷 Fotografar uma nota fiscal ou escolher um arquivo<input type="file" accept="image/*,application/pdf" multiple data-v-file></label>';
    }
    if (L.length) {
      s += '<ul class="tk-files">' + L.map(function (r) {
        var w = M.checks(r, st.key, st.freq, L);
        return '<li><span><b>' + esc(M.kind(r.k).t) + '</b> · ' + esc(r.who || r.doc.name) + (r.tot ? ' · <bdi>' + CH.money(r.tot) + '</bdi>' : '') + (r.d ? ' · ' + CH.heDate(CH.date(r.d)) : '') +
          (w.length ? '<br><small class="mm-w">⚠ ' + w.map(esc).join(' · ') + '</small>' : '') + '</span><button type="button" data-v-del="' + esc(r.doc.id) + '" aria-label="Excluir ' + esc(r.doc.name) + '">✕</button></li>';
      }).join('') + '</ul>';
      if (o.saleVat || o.inVat) s += '<div class="res">' + M.resHtml(o, 'Seu resumo de ' + lab(), null) + '<p class="hint">O contador revisa e define o valor final.</p></div>';
      s += '<div class="btns"><button class="btn btn-line btn-sm" type="button" data-v-done>✓ Concluí este período (' + L.length + ' notas fiscais)</button></div>';
    } else s += '<p class="hint">Você ainda não adicionou notas fiscais de ' + esc(lab()) + '.</p>';
    s += '<p class="msg" id="tik-vat-msg" aria-live="polite"></p>';
    box.innerHTML = s;
  }
  function card() {
    var p = pend, r = p.r, s = '<div class="tk-ai" role="group" aria-label="Detalhes da nota fiscal"><p class="tk-ai-f">📄 ' + esc(p.file.name || 'photo') + ' · ' + esc(M.kind(r.k).t) + '</p>';
    if (p.stage === 'ask') return s + '<p><b>Ler o valor, a data e o fornecedor na nota fiscal?</b></p><p class="hint">A imagem é enviada para uma leitura automática e não é guardada. Revise o que foi lido antes do envio.</p><div class="btns"><button class="btn btn-gold btn-sm" type="button" data-v-ai="yes">Sim, ler</button><button class="btn btn-line btn-sm" type="button" data-v-ai="no">Não, eu digito</button><button class="btn btn-line btn-sm" type="button" data-v-ai="cancel">Cancelar</button></div></div>';
    if (p.stage === 'read') return s + '<p class="tk-ai-wait">Lendo a nota fiscal…</p></div>';
    var exp = r.k === 'exp' || r.k === 'eq';
    function f(k, l, attr) { return '<label class="tk-m' + (k === 'who' ? ' tk-m-w' : '') + '">' + l + '<input ' + attr + ' data-v-f="' + k + '" value="' + esc(r[k] == null || (k === 'vat' && r.auto) ? '' : r[k]) + '" autocomplete="off"></label>'; }
    s += (p.note ? '<p class="hint">' + esc(p.note) + '</p>' : '') + '<div class="tk-up">' +
      f('tot', 'Valor total com IVA', 'type="text" inputmode="decimal" maxlength="12"') + f('d', 'Data', 'type="date"') +
      (r.k !== 'zero' ? f('vat', 'IVA (vazio = automático)', 'type="text" inputmode="decimal" maxlength="12"') : '') +
      f('who', r.k === 'sale' ? 'Cliente' : 'Fornecedor', 'type="text" maxlength="60"') +
      (exp ? f('osek', 'Nº de empresa do fornecedor', 'type="text" inputmode="numeric" maxlength="12" dir="ltr"') : '') +
      f('no', 'Número da nota fiscal', 'type="text" maxlength="20" dir="ltr"') +
      (exp ? f('hk', 'Número de alocação (se houver)', 'type="text" inputmode="numeric" maxlength="9" dir="ltr"') : '') + '</div>' +
      '<p class="hint">Não é obrigatório preencher tudo. Cada dado que você informar economiza trabalho do contador.</p><div class="btns"><button class="btn btn-gold btn-sm" type="button" data-v-ai="up">Enviar ao contador</button><button class="btn btn-line btn-sm" type="button" data-v-ai="cancel">Cancelar</button></div></div>';
    return s;
  }
  function vals() { [].forEach.call(box.querySelectorAll('[data-v-f]'), function (el) { pend.r[el.getAttribute('data-v-f')] = el.value.trim(); }); }

  function upload(list) { // [{file, r}]
    var c = T.conn, i = 0, okN = 0; busy++;
    function next() {
      if (i >= list.length) { busy--; if (okN) { CH.used(TOOL, 'vat_upload'); load(); msg((okN === 1 ? 'A nota fiscal foi enviada' : 'Envio concluído: ' + okN + ' notas fiscais') + ' ✓ O contador já a tem.'); } return; }
      var it = list[i++], r = it.r;
      msg('Enviando ' + i + ' de ' + list.length + '…');
      r.tot = CH.num(r.tot); if (!(r.tot > 0)) r.tot = 0;
      r.vat = r.vat === '' || r.vat == null ? '' : CH.num(r.vat); if (r.vat !== '' && !isFinite(r.vat)) r.vat = '';
      r.osek = String(r.osek || '').replace(/\D/g, ''); r.hk = String(r.hk || '').replace(/\D/g, '');
      if (r.tot) M.fix(r); else r.vat = 0;
      T.prep(it.file).then(function (x) {
        if (!x) { msg('Não foi possível ler o arquivo ' + (it.file.name || '')); return next(); }
        return T.call(c.u, { a: 'cUp', t: c.t, year: year(), drawer: M.DRAWER, month: lab(), amount: r.tot || '', note: M.encode(r), name: x.name, mime: x.mime, data: x.data })
          .then(function (res) { if (res.ok) okN++; else msg(T.err(res.err)); next(); });
      }).catch(function () { msg(T.err('net')); busy--; });
    }
    next();
  }

  box.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-v-freq]')) { st.freq = +t.value; st.key = M.current(st.freq); save(); render(); load(); }
    else if (t.matches('[data-v-per]')) { var y0 = year(); st.key = t.value; render(); if (year() !== y0) load(); }
    else if (t.matches('[data-v-file]') && t.files && t.files.length) {
      var fs = [].slice.call(t.files); t.value = '';
      if (fs.length > 1) { upload(fs.map(function (f) { return { file: f, r: { k: st.kind } }; })); return; }
      pend = { file: fs[0], r: { k: st.kind }, stage: info && info.ai && T.canRead(fs[0]) ? 'ask' : 'edit', note: '' }; render();
    }
  });
  box.addEventListener('click', function (e) {
    var kb = e.target.closest('[data-v-kind] button[data-v]');
    if (kb) { st.kind = kb.getAttribute('data-v'); save(); render(); return; }
    var a = e.target.closest('[data-v-ai]');
    if (a && pend) {
      var act = a.getAttribute('data-v-ai'), p = pend;
      if (act === 'cancel') { pend = null; render(); }
      else if (act === 'no') { p.stage = 'edit'; render(); }
      else if (act === 'up') { vals(); pend = null; render(); upload([{ file: p.file, r: p.r }]); }
      else if (act === 'yes') {
        p.stage = 'read'; render(); CH.used(TOOL, 'vat_ai_read');
        T.read(info.ai, p.file).then(function (res) {
          if (pend !== p) return; p.stage = 'edit';
          if (res.found) { var o = M.fromRead(res); Object.keys(o).forEach(function (k) { p.r[k] = o[k]; }); p.note = 'Lido da nota fiscal. Revise se os dados estão corretos e corrija se for preciso.'; }
          else p.note = res.error === 'quota' ? 'A leitura automática atingiu o limite do dia. Você pode digitar aqui.' : 'Não foi possível ler a nota fiscal. Você pode digitar aqui ou enviar sem dados.';
          render();
        }).catch(function () { if (pend !== p) return; p.stage = 'edit'; p.note = 'Sem conexão com a leitura automática. Você pode digitar aqui.'; render(); });
      }
      return;
    }
    var d = e.target.closest('[data-v-del]');
    if (d && !busy) {
      if (!confirm('Excluir a nota fiscal da pasta do contador?')) return;
      T.call(T.conn.u, { a: 'cDel', t: T.conn.t, id: d.getAttribute('data-v-del') }).then(load);
      return;
    }
    if (e.target.closest('[data-v-done]')) {
      var n = M.mine(docs, st.key, st.freq).length;
      T.call(T.conn.u, { a: 'cVatDone', t: T.conn.t, label: lab(), n: n }).then(function (r) {
        if (r.ok) { msg('Avisamos o contador que você terminou ' + lab() + ' ✓'); CH.used(TOOL, 'vat_done'); return; }
        // הקוד אצל רואה החשבון עוד בגרסה ישנה (לפני 6): הודעה בווטסאפ במקום
        var u = CH.wa('Olá, terminei de enviar as notas fiscais para a declaração de IVA de ' + lab() + ' (' + n + ' notas fiscais) para a pasta de documentos.');
        CH.$('tik-vat-msg').innerHTML = 'Você pode avisar o contador pelo WhatsApp: <a class="gold" href="' + esc(u) + '" target="_blank" rel="noopener">enviar uma mensagem</a>';
      }).catch(function () { msg(T.err('net')); });
    }
  });

  document.addEventListener('tik:info', function (e) {
    info = e.detail || {};
    var keys = String(info.drawers || '').split(',').filter(Boolean);
    var on = keys.length ? keys.indexOf('hotzaot') >= 0 || keys.indexOf('hachnasot') >= 0 : info.type === 'osek';
    box.hidden = !on;
    if (on && !busy) load();
  });
})();

// =================== בחדר של רואה החשבון ===================
(function () {
  'use strict';
  var CH = window.CH, M = window.MAAM, T = window.TIK;
  var box = CH && CH.$('cd-vat');
  if (!box || !M || !T) return;
  var esc = CH.esc, TOOL = 'cheshbon_tik_cheder';
  var st = { freq: CH.load('cd-vat-freq', 2) }, data = null, open = {}, loading = 0, R = [];
  st.key = M.current(st.freq);
  function cfg() { return CH.load('tik-cheder', null); }
  function lab() { return M.label(st.key, st.freq); }
  function link(c) { return 'https://hakelim.com/kelim/cheshbon/tik/#u=' + encodeURIComponent(cfg().u) + '&t=' + c.t; }
  function goWa(text) { location.href = 'https://wa.me/?text=' + encodeURIComponent(text); }

  function load() {
    var k = cfg(); if (!k) return;
    loading++; draw();
    var y = st.key.split('-')[0], no = function () { return {}; };
    Promise.all([T.call(k.u, { a: 'mClients', key: k.key }), T.call(k.u, { a: 'mDocs', key: k.key, year: y }), T.call(k.u, { a: 'mVat', key: k.key }).catch(no), T.call(k.u, { a: 'mInfo', key: k.key }).catch(no)])
      .then(function (r) {
        loading--;
        data = r[0].ok ? { clients: r[0].clients || [], docs: (r[1] && r[1].docs) || [], done: r[2] && r[2].ok ? r[2].done : [], ver: (r[3] && r[3].ver) || 1 } : { err: T.err(r[0].err) };
        draw();
      })
      .catch(function () { loading--; data = { err: T.err('net') }; draw(); });
  }
  function rows() {
    var out = [];
    data.clients.filter(function (c) { return c.on; }).forEach(function (c) {
      var L = M.mine(data.docs.filter(function (d) { return d.t === c.t; }), st.key, st.freq);
      if (c.type !== 'osek' && !L.length) return;
      var done = data.done.filter(function (x) { return x.t === c.t && x.label === lab(); }).pop();
      out.push({ c: c, L: L, o: M.calc(L), bad: L.filter(function (r) { return M.checks(r, st.key, st.freq, L).length; }).length, done: done });
    });
    return out;
  }
  function draw() {
    var O = M.recent(st.freq, 8); if (O.indexOf(st.key) < 0) O.unshift(st.key);
    var s = '<h2 id="cd-vat-h">🧾 Declaração de IVA de todos os clientes</h2><p class="hint">Os clientes autônomos enviam suas notas fiscais na seção « Notas fiscais para a declaração de IVA » da página deles. Aqui você vê o período de cada cliente: a pagar ou a favor, quem ainda não enviou nada e o que precisa ser revisado antes de lançar.</p>' +
      '<div class="tk-up"><label class="tk-m">Declaração<select data-c-freq><option value="2"' + (st.freq === 2 ? ' selected' : '') + '>Bimestral</option><option value="1"' + (st.freq === 1 ? ' selected' : '') + '>Mensal</option></select></label>' +
      '<label class="tk-m">Período<select data-c-per>' + O.map(function (k) { return '<option value="' + k + '"' + (k === st.key ? ' selected' : '') + '>' + esc(M.label(k, st.freq)) + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn btn-line btn-sm" type="button" data-c-reload>Atualizar</button></div>';
    var due = M.due(st.key); if (due) s += '<p class="hint">Data de declaração de ' + esc(lab()) + ': <b>' + CH.heDate(due) + '</b></p>';
    R = [];
    if (loading) s += '<p class="msg">Carregando do Drive…</p>';
    else if (data && data.err) s += '<p class="msg">' + esc(data.err) + '</p>';
    else if (data) {
      if (data.ver < 6) s += '<p class="hint">⬆ Recomenda-se atualizar o código do Google para a versão 6: copie o código de cima, cole no lugar do anterior e salve; depois Implantar → Gerenciar implantações → Editar → Nova versão → Implantar. Assim os clientes poderão clicar em « Terminei » em cada período, e o ZIP conterá apenas o período.</p>';
      R = rows();
      if (!R.length) s += '<p class="hint">Por enquanto não há clientes autônomos. Um cliente criado como « osek » vê a seção de IVA na página dele.</p>';
      else {
        var miss = R.filter(function (x) { return !x.L.length; });
        s += '<div class="tbl-wrap"><table class="cd-vat"><thead><tr><th>Cliente</th><th>Notas fiscais</th><th>Operações sem IVA</th><th>IVA cobrado</th><th>IVA dedutível</th><th>A pagar / a favor</th></tr></thead><tbody>' + R.map(function (x, i) {
          var has = x.L.length > 0;
          var h = '<tr class="cd-vat-row ' + (!has ? '' : x.bad ? 'is-bad' : 'is-ok') + '"><td><button type="button" class="cd-vlink" data-c-open="' + i + '" aria-expanded="' + !!open[x.c.t] + '">' + esc(x.c.name) + '</button>' +
            (x.done ? ' <span class="badge-done">✓ Concluído</span>' : '') + (x.bad ? ' <span class="warn">⚠ ' + x.bad + ' a revisar</span>' : '') + '</td>' +
            '<td class="n">' + (has ? x.L.length : '<span class="hint">Não enviou nada</span>') + '</td>' +
            '<td class="n">' + (has ? CH.money(x.o.saleNet) : '') + '</td><td class="n">' + (has ? CH.money(x.o.saleVat) : '') + '</td><td class="n">' + (has ? CH.money(x.o.inVat) : '') + '</td>' +
            '<td class="n ' + (x.o.pay >= 0 ? 'pay' : 'ref') + '">' + (has ? (x.o.pay >= 0 ? '' : 'A favor ') + CH.money(Math.abs(x.o.pay)) : '') + '</td></tr>';
          if (open[x.c.t]) {
            h += '<tr><td colspan="6">' + (has ? '<ul class="tk-files">' + x.L.map(function (r) {
              var w = M.checks(r, st.key, st.freq, x.L);
              return '<li><span><b>' + esc(M.kind(r.k).t) + '</b> · <a class="gold" href="' + esc(r.doc.url) + '" target="_blank" rel="noopener">' + esc(r.who || r.doc.name) + '</a>' + (r.no ? ' #' + esc(r.no) : '') +
                (r.osek ? ' · nº empresa ' + esc(r.osek) : '') + (r.d ? ' · ' + CH.heDate(CH.date(r.d)) : '') + ' · <bdi>' + CH.money(r.tot) + '</bdi> (IVA ' + CH.money(r.vat) + ')' +
                (w.length ? '<br><small class="mm-w">⚠ ' + w.map(esc).join(' · ') + '</small>' : '') + '</span></li>';
            }).join('') + '</ul>' : '') +
              '<div class="btns">' + (has ? '<button class="btn btn-gold btn-sm" type="button" data-c-zip="' + i + '">📦 ZIP do período</button><button class="btn btn-line btn-sm" type="button" data-c-sum="' + i + '">Resumo ao cliente pelo WhatsApp</button>' : '') +
              '<button class="btn btn-line btn-sm" type="button" data-c-rem="' + i + '">Lembrete pelo WhatsApp</button></div><p class="msg" id="cd-vm-' + i + '"></p></td></tr>';
          }
          return h;
        }).join('') + '</tbody></table></div>';
        if (miss.length) s += '<p class="hint">Ainda não enviaram as notas fiscais de ' + esc(lab()) + ': ' + miss.map(function (x) { return esc(x.c.name); }).join(', ') + '.</p>';
        s += '<div class="btns"><button class="btn btn-gold btn-sm" type="button" data-c-csv>⬇ Todas as notas fiscais do período para Excel</button></div>';
      }
    }
    box.innerHTML = s;
  }

  box.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-c-freq]')) { st.freq = +t.value; CH.save('cd-vat-freq', st.freq); st.key = M.current(st.freq); load(); }
    else if (t.matches('[data-c-per]')) { var y0 = st.key.split('-')[0]; st.key = t.value; if (st.key.split('-')[0] !== y0) load(); else draw(); }
  });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var x;
    if (b.hasAttribute('data-c-reload')) load();
    else if (b.hasAttribute('data-c-open')) { x = R[+b.getAttribute('data-c-open')]; open[x.c.t] = !open[x.c.t]; draw(); }
    else if (b.hasAttribute('data-c-rem')) {
      x = R[+b.getAttribute('data-c-rem')]; CH.used(TOOL, 'vat_remind');
      var due = M.due(st.key);
      goWa('Olá ' + x.c.name + ', um breve lembrete sobre a declaração de IVA de ' + lab() + (due ? ' (data da declaração ' + CH.heDate(due) + ')' : '') + '.\n' + (x.L.length ? 'Recebi ' + x.L.length + ' notas fiscais. Se houver mais, ' : '') +
        'fotografe cada nota fiscal na seção « Notas fiscais para a declaração de IVA » e indique receita ou despesa:\n' + link(x.c) + '\nObrigado!\n' + (cfg().office || ''));
    }
    else if (b.hasAttribute('data-c-sum')) { x = R[+b.getAttribute('data-c-sum')]; CH.used(TOOL, 'vat_summary'); goWa('Olá ' + x.c.name + ',\n' + M.text(x.o, lab(), M.due(st.key)) + '\n\n' + (cfg().office || '')); }
    else if (b.hasAttribute('data-c-zip')) {
      var i = +b.getAttribute('data-c-zip'), m = CH.$('cd-vm-' + i); x = R[i]; m.textContent = 'Preparando as notas fiscais…';
      T.call(cfg().u, { a: 'mBundle', key: cfg().key, t: x.c.t, year: st.key.split('-')[0], ids: x.L.map(function (r) { return r.doc.id; }), label: 'IVA ' + lab() }).then(function (r) {
        m.innerHTML = r.ok ? 'Pronto (' + r.files + ' arquivos' + (r.sel ? '' : ', o ano todo – o código do Google é de uma versão anterior') + '): <a class="gold" href="' + esc(r.url) + '" target="_blank" rel="noopener">abrir no Drive e baixar</a>' : esc(T.err(r.err));
        if (r.ok) CH.used(TOOL, 'vat_zip');
      }).catch(function () { m.textContent = T.err('net'); });
    }
    else if (b.hasAttribute('data-c-csv')) {
      var out = [['Cliente'].concat(M.HEAD).concat(['Link'])];
      R.forEach(function (y) { y.L.forEach(function (r) { out.push([y.c.name].concat(M.row(r, M.checks(r, st.key, st.freq, y.L))).concat([r.doc.url])); }); });
      out.push([]); out.push(['Cliente', 'Operações sem IVA', 'IVA cobrado', 'Isentas / alíquota zero', 'IVA dedutível equipe', 'IVA dedutível outros', 'A pagar (+) / a favor (-)', 'Notas fiscais']);
      R.forEach(function (y) { if (y.L.length) out.push([y.c.name, y.o.saleNet, y.o.saleVat, y.o.zeroNet, y.o.eqVat, y.o.expVat, y.o.pay, y.L.length]); });
      CH.csv('informe-IVA-' + lab().replace(/\s+/g, '-') + '-todos-los-clientes.csv', out); CH.used(TOOL, 'vat_csv');
    }
  });
  document.addEventListener('cheder:on', function () { box.hidden = false; load(); });
  document.addEventListener('cheder:off', function () { box.hidden = true; data = null; });
})();
