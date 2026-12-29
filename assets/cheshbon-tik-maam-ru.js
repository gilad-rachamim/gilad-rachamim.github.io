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
    var s = '<h2>🧾 Счета для отчёта по НДС</h2><p class="hint">Сфотографируйте каждый счёт за период и отметьте, доход это или расход. Файл попадает прямо к бухгалтеру, и он видит итог.</p>';
    s += '<div class="tk-up"><label class="tk-m">Отчётность<select data-v-freq><option value="2"' + (st.freq === 2 ? ' selected' : '') + '>Раз в два месяца</option><option value="1"' + (st.freq === 1 ? ' selected' : '') + '>Ежемесячно</option></select></label>' +
      '<label class="tk-m">Период<select data-v-per>' + O.map(function (k) { return '<option value="' + k + '"' + (k === st.key ? ' selected' : '') + '>' + esc(M.label(k, st.freq)) + '</option>'; }).join('') + '</select></label></div>';
    if (due) s += '<p class="hint">Срок отчётности: ' + esc(lab()) + ': <b>' + CH.heDate(due) + '</b></p>';
    if (pend) s += card();
    else {
      s += '<div class="seg" role="group" aria-label="Тип счёта" data-v-kind>' + M.KINDS.map(function (k) { return '<button type="button" data-v="' + k.k + '" aria-pressed="' + (st.kind === k.k) + '">' + esc(k.t) + '</button>'; }).join('') + '</div>' +
        '<p class="hint">' + esc(M.kind(st.kind).h) + '</p>' +
        '<label class="btn btn-gold btn-sm tk-file">📷 Сфотографировать счёт или выбрать файл<input type="file" accept="image/*,application/pdf" multiple data-v-file></label>';
    }
    if (L.length) {
      s += '<ul class="tk-files">' + L.map(function (r) {
        var w = M.checks(r, st.key, st.freq, L);
        return '<li><span><b>' + esc(M.kind(r.k).t) + '</b> · ' + esc(r.who || r.doc.name) + (r.tot ? ' · <bdi>' + CH.money(r.tot) + '</bdi>' : '') + (r.d ? ' · ' + CH.heDate(CH.date(r.d)) : '') +
          (w.length ? '<br><small class="mm-w">⚠ ' + w.map(esc).join(' · ') + '</small>' : '') + '</span><button type="button" data-v-del="' + esc(r.doc.id) + '" aria-label="Удалить ' + esc(r.doc.name) + '">✕</button></li>';
      }).join('') + '</ul>';
      if (o.saleVat || o.inVat) s += '<div class="res">' + M.resHtml(o, 'Ваш итог за ' + lab(), null) + '<p class="hint">Окончательную сумму проверяет и определяет бухгалтер.</p></div>';
      s += '<div class="btns"><button class="btn btn-line btn-sm" type="button" data-v-done>✓ Период закончен (счетов: ' + L.length + ')</button></div>';
    } else s += '<p class="hint">Вы ещё не загрузили счета за ' + esc(lab()) + '.</p>';
    s += '<p class="msg" id="tik-vat-msg" aria-live="polite"></p>';
    box.innerHTML = s;
  }
  function card() {
    var p = pend, r = p.r, s = '<div class="tk-ai" role="group" aria-label="Данные счёта"><p class="tk-ai-f">📄 ' + esc(p.file.name || 'Фото') + ' · ' + esc(M.kind(r.k).t) + '</p>';
    if (p.stage === 'ask') return s + '<p><b>Считать сумму, дату и поставщика из счёта?</b></p><p class="hint">Изображение отправляется на автоматическое распознавание и не сохраняется. Перед загрузкой проверьте, что считано.</p><div class="btns"><button class="btn btn-gold btn-sm" type="button" data-v-ai="yes">Да, считать</button><button class="btn btn-line btn-sm" type="button" data-v-ai="no">Нет, напишу сам</button><button class="btn btn-line btn-sm" type="button" data-v-ai="cancel">Отмена</button></div></div>';
    if (p.stage === 'read') return s + '<p class="tk-ai-wait">Читаем счёт…</p></div>';
    var exp = r.k === 'exp' || r.k === 'eq';
    function f(k, l, attr) { return '<label class="tk-m' + (k === 'who' ? ' tk-m-w' : '') + '">' + l + '<input ' + attr + ' data-v-f="' + k + '" value="' + esc(r[k] == null || (k === 'vat' && r.auto) ? '' : r[k]) + '" autocomplete="off"></label>'; }
    s += (p.note ? '<p class="hint">' + esc(p.note) + '</p>' : '') + '<div class="tk-up">' +
      f('tot', 'Сумма с НДС', 'type="text" inputmode="decimal" maxlength="12"') + f('d', 'Дата', 'type="date"') +
      (r.k !== 'zero' ? f('vat', 'НДС (пусто = авто)', 'type="text" inputmode="decimal" maxlength="12"') : '') +
      f('who', r.k === 'sale' ? 'Клиент' : 'Поставщик', 'type="text" maxlength="60"') +
      (exp ? f('osek', 'Х.П. поставщика', 'type="text" inputmode="numeric" maxlength="12" dir="ltr"') : '') +
      f('no', 'Номер счёта', 'type="text" maxlength="20" dir="ltr"') +
      (exp ? f('hk', 'Номер выделения (если есть)', 'type="text" inputmode="numeric" maxlength="9" dir="ltr"') : '') + '</div>' +
      '<p class="hint">Заполнять всё не обязательно. Каждая указанная деталь избавляет бухгалтера от набора.</p><div class="btns"><button class="btn btn-gold btn-sm" type="button" data-v-ai="up">Загрузить бухгалтеру</button><button class="btn btn-line btn-sm" type="button" data-v-ai="cancel">Отмена</button></div></div>';
    return s;
  }
  function vals() { [].forEach.call(box.querySelectorAll('[data-v-f]'), function (el) { pend.r[el.getAttribute('data-v-f')] = el.value.trim(); }); }

  function upload(list) { // [{file, r}]
    var c = T.conn, i = 0, okN = 0; busy++;
    function next() {
      if (i >= list.length) { busy--; if (okN) { CH.used(TOOL, 'vat_upload'); load(); msg((okN === 1 ? 'Счёт загружен' : 'Загружено счетов: ' + okN + ' ') + ' ✓ Уже у бухгалтера.'); } return; }
      var it = list[i++], r = it.r;
      msg('Загружаем ' + i + ' из ' + list.length + '…');
      r.tot = CH.num(r.tot); if (!(r.tot > 0)) r.tot = 0;
      r.vat = r.vat === '' || r.vat == null ? '' : CH.num(r.vat); if (r.vat !== '' && !isFinite(r.vat)) r.vat = '';
      r.osek = String(r.osek || '').replace(/\D/g, ''); r.hk = String(r.hk || '').replace(/\D/g, '');
      if (r.tot) M.fix(r); else r.vat = 0;
      T.prep(it.file).then(function (x) {
        if (!x) { msg('Не удалось прочитать файл ' + (it.file.name || '')); return next(); }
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
          if (res.found) { var o = M.fromRead(res); Object.keys(o).forEach(function (k) { p.r[k] = o[k]; }); p.note = 'Считано из счёта. Проверьте данные и при необходимости исправьте.'; }
          else p.note = res.error === 'quota' ? 'Дневной лимит автоматического распознавания исчерпан. Можно заполнить здесь.' : 'Не удалось прочитать счёт. Заполните здесь или загрузите без данных.';
          render();
        }).catch(function () { if (pend !== p) return; p.stage = 'edit'; p.note = 'Нет связи с автоматическим распознаванием. Можно заполнить здесь.'; render(); });
      }
      return;
    }
    var d = e.target.closest('[data-v-del]');
    if (d && !busy) {
      if (!confirm('Удалить счёт из папки у бухгалтера?')) return;
      T.call(T.conn.u, { a: 'cDel', t: T.conn.t, id: d.getAttribute('data-v-del') }).then(load);
      return;
    }
    if (e.target.closest('[data-v-done]')) {
      var n = M.mine(docs, st.key, st.freq).length;
      T.call(T.conn.u, { a: 'cVatDone', t: T.conn.t, label: lab(), n: n }).then(function (r) {
        if (r.ok) { msg('Мы сообщили бухгалтеру, что вы закончили ' + lab() + ' ✓'); CH.used(TOOL, 'vat_done'); return; }
        // הקוד אצל רואה החשבון עוד בגרסה ישנה (לפני 6): הודעה בווטסאפ במקום
        var u = CH.wa('Здравствуйте, загрузка счетов для отчёта по НДС закончена за ' + lab() + ' (' + n + ' счетов) в папке документов.');
        CH.$('tik-vat-msg').innerHTML = 'Можно сообщить бухгалтеру в WhatsApp: <a class="gold" href="' + esc(u) + '" target="_blank" rel="noopener">Отправить сообщение</a>';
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
    var s = '<h2 id="cd-vat-h">🧾 Отчёт по НДС для всех клиентов</h2><p class="hint">Клиенты-самозанятые загружают счета в ящик «Счета для отчёта по НДС» на своей странице. Здесь по каждому клиенту виден период: к оплате или к возврату, кто ещё не загрузил и что нужно проверить перед вводом.</p>' +
      '<div class="tk-up"><label class="tk-m">Отчётность<select data-c-freq><option value="2"' + (st.freq === 2 ? ' selected' : '') + '>Раз в два месяца</option><option value="1"' + (st.freq === 1 ? ' selected' : '') + '>Ежемесячно</option></select></label>' +
      '<label class="tk-m">Период<select data-c-per>' + O.map(function (k) { return '<option value="' + k + '"' + (k === st.key ? ' selected' : '') + '>' + esc(M.label(k, st.freq)) + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn btn-line btn-sm" type="button" data-c-reload>Обновить</button></div>';
    var due = M.due(st.key); if (due) s += '<p class="hint">Срок отчётности: ' + esc(lab()) + ': <b>' + CH.heDate(due) + '</b></p>';
    R = [];
    if (loading) s += '<p class="msg">Загружаем с Диска…</p>';
    else if (data && data.err) s += '<p class="msg">' + esc(data.err) + '</p>';
    else if (data) {
      if (data.ver < 6) s += '<p class="hint">⬆ Стоит обновить код в Google до версии 6: снова скопируйте код сверху, вставьте вместо старого и сохраните, затем «Развернуть» ← «Управление развёртываниями» ← «Изменить» ← «Новая версия» ← «Развернуть». Тогда клиенты смогут нажимать «Я закончил» для каждого периода, а ZIP будет включать только этот период.</p>';
      R = rows();
      if (!R.length) s += '<p class="hint">Клиентов-самозанятых пока нет. Клиент, открытый как «осек», видит ящик НДС на своей странице.</p>';
      else {
        var miss = R.filter(function (x) { return !x.L.length; });
        s += '<div class="tbl-wrap"><table class="cd-vat"><thead><tr><th>Клиент</th><th>Счета</th><th>Сделки без НДС</th><th>НДС со сделок</th><th>Входящий НДС</th><th>К оплате / возврату</th></tr></thead><tbody>' + R.map(function (x, i) {
          var has = x.L.length > 0;
          var h = '<tr class="cd-vat-row ' + (!has ? '' : x.bad ? 'is-bad' : 'is-ok') + '"><td><button type="button" class="cd-vlink" data-c-open="' + i + '" aria-expanded="' + !!open[x.c.t] + '">' + esc(x.c.name) + '</button>' +
            (x.done ? ' <span class="badge-done">✓ Закончил</span>' : '') + (x.bad ? ' <span class="warn">⚠ ' + x.bad + ' проверить</span>' : '') + '</td>' +
            '<td class="n">' + (has ? x.L.length : '<span class="hint">Ещё не загрузил</span>') + '</td>' +
            '<td class="n">' + (has ? CH.money(x.o.saleNet) : '') + '</td><td class="n">' + (has ? CH.money(x.o.saleVat) : '') + '</td><td class="n">' + (has ? CH.money(x.o.inVat) : '') + '</td>' +
            '<td class="n ' + (x.o.pay >= 0 ? 'pay' : 'ref') + '">' + (has ? (x.o.pay >= 0 ? '' : 'Возврат ') + CH.money(Math.abs(x.o.pay)) : '') + '</td></tr>';
          if (open[x.c.t]) {
            h += '<tr><td colspan="6">' + (has ? '<ul class="tk-files">' + x.L.map(function (r) {
              var w = M.checks(r, st.key, st.freq, x.L);
              return '<li><span><b>' + esc(M.kind(r.k).t) + '</b> · <a class="gold" href="' + esc(r.doc.url) + '" target="_blank" rel="noopener">' + esc(r.who || r.doc.name) + '</a>' + (r.no ? ' #' + esc(r.no) : '') +
                (r.osek ? ' · Х.П. ' + esc(r.osek) : '') + (r.d ? ' · ' + CH.heDate(CH.date(r.d)) : '') + ' · <bdi>' + CH.money(r.tot) + '</bdi> (НДС ' + CH.money(r.vat) + ')' +
                (w.length ? '<br><small class="mm-w">⚠ ' + w.map(esc).join(' · ') + '</small>' : '') + '</span></li>';
            }).join('') + '</ul>' : '') +
              '<div class="btns">' + (has ? '<button class="btn btn-gold btn-sm" type="button" data-c-zip="' + i + '">📦 ZIP за период</button><button class="btn btn-line btn-sm" type="button" data-c-sum="' + i + '">Итог клиенту в WhatsApp</button>' : '') +
              '<button class="btn btn-line btn-sm" type="button" data-c-rem="' + i + '">Напоминание в WhatsApp</button></div><p class="msg" id="cd-vm-' + i + '"></p></td></tr>';
          }
          return h;
        }).join('') + '</tbody></table></div>';
        if (miss.length) s += '<p class="hint">Ещё не загрузили за ' + esc(lab()) + ': ' + miss.map(function (x) { return esc(x.c.name); }).join(', ') + '.</p>';
        s += '<div class="btns"><button class="btn btn-gold btn-sm" type="button" data-c-csv>⬇ Все счета периода в Excel</button></div>';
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
      goWa('Здравствуйте, ' + x.c.name + ', напоминаем об отчёте по НДС за ' + lab() + (due ? ' (срок отчётности ' + CH.heDate(due) + ')' : '') + '.\n' + (x.L.length ? 'Получено ' + x.L.length + ' счетов. Если есть ещё, ' : '') +
        'сфотографируйте каждый счёт в ящике «Счета для отчёта по НДС» и отметьте доход или расход:\n' + link(x.c) + '\nСпасибо!\n' + (cfg().office || ''));
    }
    else if (b.hasAttribute('data-c-sum')) { x = R[+b.getAttribute('data-c-sum')]; CH.used(TOOL, 'vat_summary'); goWa('Здравствуйте, ' + x.c.name + ',\n' + M.text(x.o, lab(), M.due(st.key)) + '\n\n' + (cfg().office || '')); }
    else if (b.hasAttribute('data-c-zip')) {
      var i = +b.getAttribute('data-c-zip'), m = CH.$('cd-vm-' + i); x = R[i]; m.textContent = 'Упаковываем счета…';
      T.call(cfg().u, { a: 'mBundle', key: cfg().key, t: x.c.t, year: st.key.split('-')[0], ids: x.L.map(function (r) { return r.doc.id; }), label: 'НДС ' + lab() }).then(function (r) {
        m.innerHTML = r.ok ? 'Готово (' + r.files + ' файлов' + (r.sel ? '' : ', весь год: код в Google старой версии') + '): <a class="gold" href="' + esc(r.url) + '" target="_blank" rel="noopener">Открыть на Диске и скачать</a>' : esc(T.err(r.err));
        if (r.ok) CH.used(TOOL, 'vat_zip');
      }).catch(function () { m.textContent = T.err('net'); });
    }
    else if (b.hasAttribute('data-c-csv')) {
      var out = [['Клиент'].concat(M.HEAD).concat(['Ссылка'])];
      R.forEach(function (y) { y.L.forEach(function (r) { out.push([y.c.name].concat(M.row(r, M.checks(r, st.key, st.freq, y.L))).concat([r.doc.url])); }); });
      out.push([]); out.push(['Клиент', 'Сделки без НДС', 'НДС со сделок', 'Освобождённые / нулевые', 'Входящий НДС на оборудование', 'Прочий входящий НДС', 'К оплате (+) / к возврату (-)', 'Счета']);
      R.forEach(function (y) { if (y.L.length) out.push([y.c.name, y.o.saleNet, y.o.saleVat, y.o.zeroNet, y.o.eqVat, y.o.expVat, y.o.pay, y.L.length]); });
      CH.csv('otchet-nds-' + lab().replace(/\s+/g, '-') + '-vse-klienty.csv', out); CH.used(TOOL, 'vat_csv');
    }
  });
  document.addEventListener('cheder:on', function () { box.hidden = false; load(); });
  document.addEventListener('cheder:off', function () { box.hidden = true; data = null; });
})();
