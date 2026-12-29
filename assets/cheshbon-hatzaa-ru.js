// הצעת מחיר ללקוח של רואה חשבון (/kelim/cheshbon/hatzaa/ + הבונה בחדר של רואה החשבון).
// ההצעה מגיעה ללקוח בקישור: עם קוד המשרד בגוגל (גרסה 5) היא נשמרת בגיליון של המשרד, והאישור נרשם שם ונשלח במייל.
// בלי חיבור – כל ההצעה בתוך הקישור עצמו (אחרי #, לא נשלח לשום שרת), והאישור נשלח בווטסאפ למשרד.
(function () {
  'use strict';
  var CH = window.CH; if (!CH) return;
  var $ = CH.$, esc = CH.esc;
  var HZ = window.HZ = {};
  var VAT = 0.18;
  var U = { m: 'в месяц', y: 'в год', '1': 'разово', h: 'в час' };
  var COLORS = ['#c9a24d', '#5fbfa6', '#7aa7e0', '#e08a72', '#b48ad6', '#e0c35a'];

  HZ.nis = function (n) { return Math.round(n).toLocaleString('ru-RU') + ' ₪'; };
  function lines(s) { return String(s || '').replace(/\r/g, '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function dPlus(iso, days) { var d = CH.date(iso) || new Date(); d.setDate(d.getDate() + (+days || 0)); return d; }
  function phoneWa(p) { p = String(p || '').replace(/\D/g, ''); if (/^0\d{8,9}$/.test(p)) p = '972' + p.slice(1); return /^\d{10,15}$/.test(p) ? p : ''; }
  function initials(o) { var w = String(o || '').replace(/["'״׳]/g, '').split(/[\s·\-–,]+/).filter(Boolean); return (w[0] ? w[0][0] : '') + (w[1] ? '·' + w[1][0] : ''); }

  // ---- סכומים ----
  HZ.totals = function (q) {
    var m = 0, y = 0, one = 0, h = 0;
    (q.it || []).forEach(function (i) { var p = +i.p || 0; if (i.u === 'm') m += p; else if (i.u === 'y') y += p; else if (i.u === '1') one += p; else if (i.u === 'h' && p) h++; });
    return { m: m, year: m * 12 + y, y: y, one: one, h: h };
  };
  HZ.summary = function (q) {
    var t = HZ.totals(q), s = [];
    if (t.m) s.push(HZ.nis(t.m) + ' в месяц (' + HZ.nis(t.year) + ' в год)');
    else if (t.year) s.push(HZ.nis(t.year) + ' в год');
    if (t.one) s.push((s.length ? 'плюс ' : '') + HZ.nis(t.one) + ' разово');
    return s.join(', ') + (s.length && q.vat === 'plus' ? ' + НДС' : '');
  };

  // ---- ההצעה עצמה: אותו עיצוב בתצוגה המקדימה, בדף הלקוח וב-PDF ----
  HZ.render = function (q, brand) {
    brand = brand || {};
    var color = COLORS.indexOf(brand.color || q.c) >= 0 ? (brand.color || q.c) : COLORS[0];
    var t = HZ.totals(q), office = q.o || 'Бюро';
    var logo = brand.logo ? '<img class="hz-logo" src="' + esc(brand.logo) + '" alt="' + esc(office) + '">' : '<span class="hz-mono" aria-hidden="true">' + esc(initials(office)) + '</span>';
    var contact = [q.ph ? '<span dir="ltr">' + esc(q.ph) + '</span>' : '', q.em ? '<span dir="ltr">' + esc(q.em) + '</span>' : ''].filter(Boolean).join(' · ');
    var dt = CH.date(q.dt) || new Date();
    var s = '<article class="hz-doc" style="--hz:' + color + '">';
    s += '<header class="hz-top"><div class="hz-brand">' + logo + '<div class="hz-o">' + (brand.logo ? '' : '<b>' + esc(office) + '</b>') + (contact ? '<span>' + contact + '</span>' : '') + '</div></div>' +
      '<div class="hz-meta"><h2>Ценовое предложение</h2>' + (q.no ? '<span>№ ' + esc(q.no) + '</span>' : '') + '<span>' + CH.heDate(dt) + (q.vd ? ' · Действительно до ' + CH.heDate(dPlus(q.dt, q.vd)) : '') + '</span></div></header>';
    if (q.cl) s += '<p class="hz-to">Кому: <b>' + esc(q.cl) + '</b></p>';
    if (q.intro) s += '<p class="hz-intro">' + esc(q.intro).replace(/\n/g, '<br>') + '</p>';
    s += '<h3 class="hz-h">Что вы получаете</h3><ul class="hz-items">' + (q.it || []).map(function (i) {
      var p = +i.p || 0, price = p ? HZ.nis(p) + ' <small>' + (U[i.u] || '') + '</small>' : '<span class="hz-inc">Включено</span>';
      var d = lines(i.d);
      return '<li><div class="hz-ih"><b>' + esc(i.n) + '</b><span class="hz-p">' + price + '</span></div>' + (d.length ? '<ul class="hz-d">' + d.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</li>';
    }).join('') + '</ul>';
    if (q.portal) {
      s += '<section class="hz-portal"><h3>Личный портал документов, входит в сопровождение</h3><p class="hz-pl">Вместо того чтобы искать чеки в конце года и отправлять снимки в WhatsApp, вы получаете от бюро личную ссылку, которая работает с телефона:</p><ul>' +
        '<li><b>Фотографируйте и отправляйте, как только появляется документ.</b> Чек, форма 106, годовая справка или счёт попадают прямо в вашу папку в бюро.</li>' +
        '<li><b>Ничего не теряется.</b> Каждый документ хранится в аккуратной папке по годам и типам, и в любой момент видно, что уже отправлено и чего ещё не хватает.</li>' +
        '<li><b>Всё подаётся вовремя.</b> Бюро следит за вашей папкой и присылает напоминание, когда чего-то не хватает, чтобы каждый отчёт был подан в срок.</li>' +
        '<li><b>Без приложения и без пароля.</b> Не нужно ехать в бюро и гоняться за бумагами.</li></ul></section>';
    }
    s += '<div class="hz-total">';
    if (t.m) s += '<div class="hz-big">' + HZ.nis(t.m) + ' <small>в месяц</small></div><div class="hz-sub">Всего ' + HZ.nis(t.year) + ' в год</div>';
    else if (t.year) s += '<div class="hz-big">' + HZ.nis(t.year) + ' <small>в год</small></div>';
    if (t.one) s += '<div class="hz-sub">' + (t.year ? 'А также ' : '') + 'разово: ' + HZ.nis(t.one) + '</div>';
    if (!t.m && !t.year && !t.one) s += '<div class="hz-sub">Цена по часам работы, как указано выше</div>';
    if (q.vat === 'inc') s += '<div class="hz-vat">Цены включают НДС</div>';
    else if (q.vat === 'plus') s += '<div class="hz-vat">Цены без НДС (' + Math.round(VAT * 100) + '%)' + (t.m ? '. В месяц с НДС: ' + HZ.nis(t.m * (1 + VAT)) : t.year ? '. В год с НДС: ' + HZ.nis(t.year * (1 + VAT)) : '') + '</div>';
    s += '</div>';
    var tr = lines(q.terms);
    if (tr.length) s += '<h3 class="hz-h">Условия</h3><ul class="hz-terms">' + tr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    s += '<footer class="hz-sign"><div>С уважением,<br><b>' + esc(q.sig || office) + '</b></div><div class="hz-ok-line" id="hz-ok-line"><span>Подтверждение клиента</span><i></i><span>Дата</span><i></i></div></footer>';
    return s + '</article>';
  };

  // ---- קידוד ההצעה לקישור (UTF-8 → base64url) ----
  HZ.pack = function (q) {
    var b = new TextEncoder().encode(JSON.stringify(q)), s = '';
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  HZ.unpack = function (s) {
    try {
      s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
      var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i);
      var q = JSON.parse(new TextDecoder().decode(b)); return q && q.it ? q : null;
    } catch (e) { return null; }
  };
  HZ.PAGE = 'https://hakelim.com/kelim/cheshbon/hatzaa/';

  // ---- דוגמה כללית (#demo) ----
  HZ.DEMO = {
    v: 1, no: '2026-001', dt: CH.iso(new Date()), vd: 30, o: 'Бюро для примера · налоговые консультации', sig: 'Бюро для примера · налоговые консультации', ph: '', em: '', c: '#c9a24d', cl: 'Исраэль Исраэли', vat: 'inc', portal: 1,
    intro: 'Рады предложить вам профессиональное и спокойное сопровождение в течение всего года. Здесь подробно указано, что именно входит и сколько это стоит.',
    it: [
      { n: 'Постоянное сопровождение в течение всего года', p: 150, u: 'm', d: 'Текущее ведение бухгалтерии\nОтчёты по НДС и авансы подоходного налога\nОтчёты в Битуах леуми\nОтветы на любые вопросы в течение года, по телефону и в WhatsApp' },
      { n: 'Годовой отчёт по подоходному налогу', p: 0, u: 'y', d: 'Подготовка и подача годового отчёта\nПроверка всех положенных вам льгот и вычетов' }
    ],
    terms: 'Оплата в начале каждого месяца, банковским переводом или постоянным поручением\nДоговор на год, расторгнуть можно, уведомив за 30 дней\nНе входит: представительство при проверке или обсуждении, отчёты за прошлые годы и зарплата сотрудников. Это по предварительной договорённости'
  };

  // =================== דף הלקוח ===================
  var page = $('hz-page');
  if (page) (function () {
    var h = window.__hzH || location.hash || '';
    try { if (h) sessionStorage.setItem('hz-h', h); else h = sessionStorage.getItem('hz-h') || ''; } catch (e) {}
    var p = new URLSearchParams(h.replace(/^#/, '')), T = window.TIK;
    var q = null, brand = {}, conn = null;
    var box = $('hz-view'), msg = $('hz-msg');

    function draw(approved, by) {
      box.innerHTML = HZ.render(q, brand); $('hz-act').hidden = false;
      var ph = phoneWa(q.ph);
      $('hz-ask').hidden = !ph;
      if (ph) $('hz-ask').href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent('Здравствуйте, у меня вопрос по ценовому предложению' + (q.no ? ' № ' + q.no : '') + ':\n');
      if (approved) done(approved, by);
      if (p.get('p') === '1') setTimeout(function () { window.print(); }, 400);
    }
    function done(at, by) {
      $('hz-form').hidden = true;
      var d = CH.date(String(at).slice(0, 10)) || new Date();
      $('hz-done').hidden = false;
      $('hz-done').innerHTML = '✓ Предложение подтверждено' + (by ? ' — <b>' + esc(by) + '</b>' : '') + ', ' + CH.heDate(d) + '. ' + (conn ? 'Подтверждение записано в бюро.' : '');
      var ol = $('hz-ok-line'); if (ol) ol.innerHTML = '<span>Подтверждено: ' + esc(by || '') + ', ' + CH.heDate(d) + '</span>';
    }

    if (p.get('d')) q = HZ.unpack(p.get('d'));
    else if (/^#?demo/.test(h)) q = JSON.parse(JSON.stringify(HZ.DEMO));
    if (q) { draw(); CH.used('cheshbon_hatzaa', 'view'); }
    else if (T && p.get('u') && p.get('q') && T.okUrl(p.get('u'))) {
      conn = { u: p.get('u'), q: p.get('q') };
      msg.textContent = 'Загружаем предложение…';
      T.call(conn.u, { a: 'qGet', q: conn.q }).then(function (r) {
        if (!r.ok) { msg.textContent = r.err === 'quote' ? 'Предложение не найдено. Попросите у бюро новую ссылку.' : T.err(r.err); return; }
        q = JSON.parse(r.data); brand = r.brand || {}; msg.textContent = ''; draw(r.approved, r.by); CH.used('cheshbon_hatzaa', 'view');
      }).catch(function () { msg.textContent = 'Сейчас нет связи с бюро. Попробуйте снова через минуту.'; });
    } else { msg.textContent = 'Здесь открывается ценовое предложение, которое вы получили от бухгалтера. Полученная ссылка неполная: откройте её снова из сообщения.'; $('hz-empty').hidden = false; }

    $('hz-print').addEventListener('click', function () { CH.used('cheshbon_hatzaa', 'print'); window.print(); });
    $('hz-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('hz-name').value.trim(), m = $('hz-fmsg');
      if (!name) { m.textContent = 'Напишите своё полное имя, чтобы бюро знало, кто подтвердил.'; $('hz-name').focus(); return; }
      var text = 'Здравствуйте, это ' + name + '. Подтверждаю ценовое предложение' + (q.no ? ' № ' + q.no : '') + (q.cl && q.cl !== name ? ' (' + q.cl + ')' : '') + ': ' + HZ.summary(q) + '.';
      if (conn) {
        m.textContent = 'Отправляем подтверждение…';
        T.call(conn.u, { a: 'qOk', q: conn.q, name: name }).then(function (r) {
          if (!r.ok) { m.textContent = T.err(r.err); return; }
          m.textContent = ''; done(r.approved, r.by); CH.used('cheshbon_hatzaa', 'approve');
        }).catch(function () { m.textContent = 'Подтверждение не отправлено. Попробуйте снова через минуту.'; });
        return;
      }
      if (/^#?demo/.test(h)) { done(new Date().toISOString(), name); m.textContent = 'Это пример, поэтому ничего не отправлено.'; return; }
      var ph = phoneWa(q.ph); CH.used('cheshbon_hatzaa', 'approve_wa');
      done(new Date().toISOString(), name);
      if (ph) location.href = 'https://wa.me/' + ph + '?text=' + encodeURIComponent(text);
      else { CH.copy(text, m); m.textContent = 'Подтверждение скопировано. Отправьте его в бюро сообщением.'; }
    });
  })();

  // =================== הבונה, בחדר של רואה החשבון ===================
  var bld = $('hz-build');
  if (!bld) return;
  var SKEY = 'hatzaa-set';
  var CAT = [
    { k: 'livui', n: 'Постоянное сопровождение осека мурше', u: 'm', d: 'Текущее ведение бухгалтерии\nОтчёты по НДС и авансы подоходного налога\nОтчёты в Битуах леуми\nОтветы на вопросы в течение года' },
    { k: 'patur', n: 'Постоянное сопровождение осека патур', u: 'm', d: 'Авансы подоходного налога и Битуах леуми\nГодовая декларация об обороте для НДС\nОтветы на вопросы в течение года' },
    { k: 'doch', n: 'Годовой отчёт по подоходному налогу (предприниматель)', u: 'y', d: 'Подготовка и подача годового отчёта\nОтчёт о прибылях и убытках\nПроверка всех льгот и вычетов' },
    { k: 'sachir', n: 'Годовой отчёт или возврат налога для наёмного работника', u: 'y', d: 'Проверка права на возврат налога\nПодготовка и подача отчёта\nСопровождение до получения возврата' },
    { k: 'hon', n: 'Декларация о капитале', u: '1', d: 'Подготовка и подача декларации о капитале\nСопровождение перед налоговым инспектором' },
    { k: 'ptiha', n: 'Открытие дела предпринимателя', u: '1', d: 'Регистрация в НДС, подоходном налоге и Битуах леуми\nКраткий инструктаж по выписке счетов' },
    { k: 'sachar', n: 'Расчётные листы для сотрудников', u: 'm', d: 'Ежемесячный расчётный лист\nОтчёт 102 в Битуах леуми и подоходный налог\nФорма 106 в конце года' },
    { k: 'sgira', n: 'Закрытие дела', u: '1', d: 'Закрытие дела в НДС, подоходном налоге и Битуах леуми\nОтчёт о закрытии' },
    { k: 'shaa', n: 'Консультация или представительство перед ведомствами', u: 'h', d: 'Встреча, беседа или представительство перед налоговым инспектором' }
  ];
  var DEF = { o: '', sig: '', ph: '', em: '', c: '', vat: 'inc', vd: 30, n: 0, intro: HZ.DEMO.intro, terms: HZ.DEMO.terms, portal: 1, cat: CAT.map(function (c) { return { k: c.k, n: c.n, u: c.u, d: c.d, p: '', on: 0 }; }) };
  var st = CH.load(SKEY, null) || JSON.parse(JSON.stringify(DEF));
  var room = CH.load('tik-cheder', null), ver = 0, brand = {}, last = { h: '', link: '' };
  if (!st.o && room && room.office) st.o = room.office;
  if (!st.sig) st.sig = st.o;

  function isPartner() { try { return /^\d{3}-?\d{5}$/.test((localStorage.getItem('kelim-partner') || '').replace(/\s/g, '')); } catch (e) { return false; } }
  function save() { CH.save(SKEY, st); }
  function no() { return new Date().getFullYear() + '-' + ('00' + ((st.n || 0) + 1)).slice(-3); }
  function quote() {
    return { v: 1, no: $('hz-no').value.trim() || no(), dt: CH.iso(new Date()), vd: +st.vd || 0, o: st.o, sig: st.sig, ph: st.ph, em: st.em, c: brand.color || st.c || '', cl: $('hz-cl').value.trim(), vat: st.vat, portal: st.portal ? 1 : 0, intro: st.intro, terms: st.terms,
      it: st.cat.filter(function (c) { return c.on && c.n; }).map(function (c) { return { n: c.n, p: +String(c.p).replace(/[^\d.]/g, '') || 0, u: c.u, d: c.d }; }) };
  }

  function rows() {
    $('hz-cat').innerHTML = st.cat.map(function (c, i) {
      return '<div class="hz-row' + (c.on ? ' is-on' : '') + '"><label class="hz-on"><input type="checkbox" data-i="' + i + '" data-f="on"' + (c.on ? ' checked' : '') + '><span class="sr">Включить</span></label>' +
        '<input class="hz-n" type="text" maxlength="70" data-i="' + i + '" data-f="n" value="' + esc(c.n) + '" aria-label="Название услуги">' +
        '<input class="hz-pr" type="text" inputmode="decimal" dir="ltr" maxlength="8" data-i="' + i + '" data-f="p" value="' + esc(c.p) + '" placeholder="0 = включено" aria-label="Цена в шекелях">' +
        '<select data-i="' + i + '" data-f="u" aria-label="За период">' + Object.keys(U).map(function (k) { return '<option value="' + k + '"' + (c.u === k ? ' selected' : '') + '>' + U[k] + '</option>'; }).join('') + '</select>' +
        '<details class="hz-more"' + (c.on ? '' : '') + '><summary>Что входит</summary><textarea data-i="' + i + '" data-f="d" rows="4" aria-label="Что входит, по строке на каждый пункт">' + esc(c.d) + '</textarea>' +
        '<button class="btn btn-line btn-sm" type="button" data-del="' + i + '">Удалить услугу</button></details></div>';
    }).join('');
  }
  function preview() { $('hz-prev').innerHTML = HZ.render(quote(), brand); $('hz-sum').textContent = HZ.summary(quote()) || 'Выберите хотя бы одну услугу'; }
  function fill() {
    ['o', 'sig', 'ph', 'em', 'intro', 'terms', 'vd'].forEach(function (k) { $('hz-' + k).value = st[k] == null ? '' : st[k]; });
    $('hz-vat').value = st.vat; $('hz-portal').checked = !!st.portal; $('hz-no').placeholder = no();
    rows(); preview();
  }

  bld.addEventListener('input', function (e) {
    var el = e.target, i = el.getAttribute('data-i');
    if (i != null) { var c = st.cat[+i], f = el.getAttribute('data-f'); c[f] = el.type === 'checkbox' ? (el.checked ? 1 : 0) : el.value; if (f === 'on') el.closest('.hz-row').classList.toggle('is-on', !!c.on); }
    else if (el.id && /^hz-(o|sig|ph|em|intro|terms|vd)$/.test(el.id)) st[el.id.slice(3)] = el.value;
    else if (el.id === 'hz-vat') st.vat = el.value;
    else if (el.id === 'hz-portal') st.portal = el.checked ? 1 : 0;
    save(); preview();
  });
  bld.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { st.cat.splice(+b.getAttribute('data-del'), 1); save(); rows(); preview(); }
    else if (b.id === 'hz-addrow') { st.cat.push({ k: 'x' + Date.now(), n: '', u: 'm', d: '', p: '', on: 1 }); save(); rows(); var ins = $('hz-cat').querySelectorAll('.hz-n'); ins[ins.length - 1].focus(); }
    else if (b.id === 'hz-reset') { if (confirm('Вернуть список услуг по умолчанию? Введённые вами цены будут удалены.')) { st.cat = JSON.parse(JSON.stringify(DEF.cat)); save(); rows(); preview(); } }
    else if (b.id === 'hz-wa') send('wa');
    else if (b.id === 'hz-copy') send('copy');
    else if (b.id === 'hz-pdf') send('pdf');
    else if (b.id === 'hz-list-r') list();
  });

  // יצירת הקישור: בגיליון של המשרד (גרסה 5) או כולו בתוך הקישור
  function link(q) {
    var h = JSON.stringify(q);
    if (last.h === h) return Promise.resolve(last.link);
    if (room && ver >= 5 && window.TIK) {
      return window.TIK.call(room.u, { a: 'mQuote', key: room.key, data: h, no: q.no, client: q.cl, month: HZ.totals(q).m, year: HZ.totals(q).year }).then(function (r) {
        if (!r.ok) throw new Error(r.err);
        last = { h: h, link: HZ.PAGE + '#u=' + encodeURIComponent(room.u) + '&q=' + r.q }; return last.link;
      });
    }
    last = { h: h, link: HZ.PAGE + '#d=' + HZ.pack(q) }; return Promise.resolve(last.link);
  }
  function copyRaw(text) { var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); }
  function send(how) {
    var q = quote(), m = $('hz-smsg');
    if (!q.it.length) { m.textContent = 'Выберите хотя бы одну услугу.'; return; }
    if (!q.cl) { m.textContent = 'Напишите имя клиента.'; $('hz-cl').focus(); return; }
    m.textContent = 'Готовим ссылку…';
    link(q).then(function (L) {
      if (!$('hz-no').value.trim()) { st.n = (st.n || 0) + 1; save(); $('hz-no').value = q.no; }
      CH.used('cheshbon_hatzaa', 'send_' + how);
      if (how === 'pdf') { m.textContent = ''; window.open(L.replace('#', '#p=1&'), '_blank', 'noopener'); return; }
      var text = 'Здравствуйте, ' + q.cl + ',\nОтправляю ценовое предложение' + (q.no ? ' № ' + q.no : '') + ' от ' + (q.o || 'бюро') + ': ' + HZ.summary(q) + '.\n\nВсе подробности и подтверждение в один клик:\n' + L + '\n\n' + (q.sig || q.o || '');
      if (how === 'wa') { m.textContent = ''; location.href = 'https://wa.me/?text=' + encodeURIComponent(text); }
      else { copyRaw(text); m.textContent = 'Сообщение со ссылкой скопировано ✓ Можно вставить в письмо или WhatsApp.'; }
      setTimeout(list, 1500);
    }).catch(function () { m.textContent = 'Не получилось сохранить предложение в таблице. Попробуйте снова через минуту.'; });
  }

  function list() {
    var box = $('hz-list');
    if (!room || ver < 5) { box.innerHTML = ''; return; }
    window.TIK.call(room.u, { a: 'mQuotes', key: room.key }).then(function (r) {
      if (!r.ok || !r.quotes.length) { box.innerHTML = ''; return; }
      box.innerHTML = '<h3>Отправленные предложения</h3><div class="tbl-wrap"><table><thead><tr><th>Клиент</th><th>Номер</th><th>В месяц</th><th>В год</th><th>Статус</th></tr></thead><tbody>' + r.quotes.slice(0, 50).map(function (x) {
        var stt = x.approved ? '<b class="hz-yes">✓ Подтверждено' + (x.by ? ' (' + esc(x.by) + ')' : '') + '</b>' : x.seen ? 'Просмотрено ' + CH.heDate(new Date(x.seen)) : 'Отправлено';
        return '<tr><td>' + esc(x.client) + '</td><td>' + esc(x.no) + '</td><td class="n">' + (x.month ? HZ.nis(x.month) : '') + '</td><td class="n">' + (x.year ? HZ.nis(x.year) : '') + '</td><td>' + stt + '</td></tr>';
      }).join('') + '</tbody></table></div><button class="btn btn-line btn-sm" type="button" id="hz-list-r">Обновить</button>';
    }).catch(function () {});
  }

  function gate() {
    var on = isPartner();
    $('hz-tool').hidden = !on; $('hz-teaser').hidden = on;
    if (!on) return;
    room = CH.load('tik-cheder', null);
    $('hz-mode').textContent = room ? 'Подключено к комнате: при создании ссылки предложение сохраняется в таблице бюро, а подтверждение клиента записывается там и приходит на почту.' : 'Без подключённой комнаты всё предложение находится внутри ссылки, и клиент подтверждает в WhatsApp на телефон бюро.';
    if (room && window.TIK) window.TIK.call(room.u, { a: 'mInfo', key: room.key }).then(function (r) {
      if (!r.ok) return;
      ver = r.ver || 1; brand = r.brand || {};
      if (!st.o && r.office) { st.o = st.sig = r.office; save(); fill(); } else preview();
      $('hz-mode').textContent = ver >= 5 ? 'Подключено к комнате ✓ Каждое предложение сохраняется в таблице «הצעות מחיר» на Диске бюро. Здесь видно, когда клиент открыл и когда подтвердил, и о подтверждении приходит письмо.' : 'Чтобы подтверждения записывались в таблицу, обновите код в Google до версии 5 (инструкции в комнате выше). До этого клиент подтверждает в WhatsApp.';
      list();
    }).catch(function () {});
  }
  var pc = $('cd-pcode'); if (pc) pc.addEventListener('input', function () { setTimeout(gate, 50); });
  fill(); gate();
})();
