// התיק הרפואי: "מה לבקש מהרופא" (מסמכים שרק המטפל נותן – בלי סכומים ובלי קביעת זכאות)
// ולשונית "עוד": פרטים, כרטיס חירום, סיכום חודשי, דפוסים, מלווה, נעילה, גיבוי.
(function () {
  'use strict';
  var TR = window.TR, M = TR.m, DB = TR.db, C = TR.core;
  if (!C) return;
  var views = TR.views, acts = TR.acts, ui = TR.ui, esc = C.esc, btn = C.btn;
  function S() { return TR.state; }

  var LETTER = 'Свежее медицинское письмо с диагнозом и подробным описанием функционирования';
  var T_SUM = 'Выписка о лечении от специалиста (психолог, социальный работник, физиотерапевт)';
  var T_FUNC = 'Функциональное письмо от специалиста';
  var TRACKS = [
    { id: 'btl', name: 'Битуах леуми – общая инвалидность', items: [LETTER, 'Выписка о наблюдении (частота лечения и что пробовали)', 'Сводка медицинской информации и список лекарств', T_SUM, T_FUNC] },
    { id: 'btl_s', name: 'Битуах леуми – особые услуги', items: [LETTER, 'Подробно, в чём нужна помощь в быту (мытьё, одевание, еда, передвижение по дому, присмотр)', 'Рекомендация о сопровождающем, если врач считает это нужным'] },
    { id: 'btl_n', name: 'Битуах леуми – мобильность', items: ['Письмо специалиста о состоянии мобильности', 'Подробно: расстояние ходьбы и использование вспомогательных средств', 'Свежие снимки и обследования по указанию врача'] },
    { id: 'shikum', name: 'Отдел реабилитации Министерства обороны', items: [LETTER, 'Рекомендация о лечении или реабилитации', 'Письмо об ухудшении, если есть', 'Форма или направление по требованию отдела', T_SUM, T_FUNC] },
    { id: 'tax', name: 'Подоходный налог', items: [LETTER, 'Специальная медицинская форма для медицинской комиссии', 'Сводка медицинской информации'] },
    { id: 'kupa', name: 'Больничная касса', items: ['Заявка на одобрение лекарства вне корзины с обоснованием', 'Направление и обязательство (гарантия оплаты) на обследование или лечение', 'Рекомендация о лечении от специалиста'] },
    { id: 'tav', name: 'Парковочный знак для инвалида', items: ['Медицинское письмо об ограничении при ходьбе', 'Сводка медицинской информации'] },
    { id: 'work', name: 'Работа или учёба – особые условия', items: ['Письмо с рекомендацией особых условий (каких именно и на какой срок)', 'Больничный на нужный период', T_SUM, T_FUNC] },
    { id: 'siud', name: 'Уход (сиуд)', items: ['Свежее медицинское письмо с описанием функционального и когнитивного состояния', 'Список лекарств и диагнозов'] },
    { id: 'vaada', name: 'Предстоящая медицинская комиссия', items: [LETTER, 'Выписка о наблюдении от каждого специалиста', 'Список всех испробованных методов лечения (есть здесь: «Все линии, что я пробовал»)', 'Свежие результаты обследований', T_SUM, T_FUNC] }
  ];
  var WORDS = [[/PTSD|פוסט.?טראומ|דחק בתר/i, ['shikum', 'btl'], 'Посттравматическое расстройство'], [/פיברומיאלגי|fibromyalgia/i, ['btl', 'kupa'], 'Фибромиалгия'], [/ניידות|כיסא גלגלים|קביים|הליכון|מרחק הליכה/, ['btl_n', 'tav'], 'Мобильность'], [/דמנציה|אלצהיימר|השגחה/, ['siud'], 'Необходимость присмотра'], [/נכה צה|אגף השיקום|משרד הביטחון/, ['shikum'], 'Отдел реабилитации Министерства обороны'], [/סרטן|אונקולוג|טרשת|Crohn|קרוהן|קוליטיס/i, ['btl', 'tax'], 'Длительная болезнь'], [/ADHD|הפרעת קשב|לקות למידה/i, ['work'], 'Особые условия']];

  function suggestions() {
    var text = S().docs.filter(function (d) { return !d.draft; }).map(function (d) { return d.text; }).join('\n') + '\n' + (S().profile.diagnoses || ''), have = S().profile.tracks || [], out = [];
    WORDS.forEach(function (w) { if (w[0].test(text)) w[1].forEach(function (t) { if (have.indexOf(t) < 0 && !out.some(function (o) { return o.id === t; })) out.push({ id: t, why: w[2] }); }); });
    return out.slice(0, 4);
  }
  function request(track, item) {
    if (item === T_SUM) return 'Здравствуйте! Тема обращения: ' + track.name + ' — прошу выписку о лечении. Если можно, укажите в ней: с какого времени идёт лечение, как часто, над чем в общих чертах работаем (только то, чем уместно делиться) и как шёл прогресс. Спасибо.';
    if (item === T_FUNC) return 'Здравствуйте! Тема обращения: ' + track.name + ' — прошу функциональное письмо. Если можно, укажите в нём: как трудности влияют на повседневную жизнь, работу или учёбу и отношения, с примерами из того, что вы видели в ходе лечения. Спасибо.';
    return 'Здравствуйте! Тема обращения: ' + track.name + ' — мне нужен документ, который может выдать только лечащий врач: ' + item + '. Важно, чтобы в нём были указаны: диагноз, с какого времени, как это влияет на повседневное функционирование и какое лечение уже пробовали. Спасибо.';
  }
  views.rights = function () {
    var have = S().profile.tracks || [];
    var h = '<p class="tr-soft">Здесь не определяется, кому что положено. Это список документов, которые стоит запросить у врача, и всё зависит от подтверждений. Уточните у врача и у организации, которая рассматривает заявление.</p>';
    var sug = suggestions();
    if (sug.length) h += '<div class="tr-card"><h3>Возможно, вам подойдёт (по документам)</h3><ul class="tr-list">' + sug.map(function (s) { return '<li><span>' + esc(M.byId(TRACKS, s.id).name) + ' <small>потому что встречается: ' + esc(s.why) + '</small></span>' + btn('track', 'Отметить', s.id, 'tr-sm') + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="tr-card"><h3>Какие направления вам подходят?</h3><div class="tr-chips">' + TRACKS.map(function (t) { return '<label class="tr-chip"><input type="checkbox" data-chg="track" data-id="' + t.id + '"' + (have.indexOf(t.id) >= 0 ? ' checked' : '') + '><span>' + t.name + '</span></label>'; }).join('') + '</div></div>';
    h += TRACKS.filter(function (t) { return have.indexOf(t.id) >= 0; }).map(function (t) {
      return '<div class="tr-card"><h3>' + t.name + '</h3><ul class="tr-list">' + t.items.map(function (item, i) {
        var r = S().requests.filter(function (z) { return z.track === t.id && z.item === item; })[0];
        return '<li><span>' + item + (r ? ' <small>' + (r.got ? '✔ Получено' : 'На странице к встрече у ' + esc(C.docName(r.doctorId))) + '</small>' : '') + '</span><span class="tr-row">' +
          btn('req_text', 'Текст', t.id + ':' + i, 'tr-sm') + (r ? (r.got ? '' : btn('req_got', 'Получено', r.id, 'tr-sm')) + btn('req_off', 'Убрать', r.id, 'tr-sm') : btn('req_add', 'Запросить', t.id + ':' + i, 'tr-sm')) + '</span></li>';
      }).join('') + '</ul></div>';
    }).join('');
    h += '<div class="tr-card"><h3>Что важно, чтобы было в письме</h3><ul><li>Диагноз и с какого времени</li><li>Как это влияет на повседневное функционирование, с примерами</li><li>Сколько это длится и какой прогноз</li><li>Какие методы лечения и лекарства пробовали и что из этого вышло</li></ul><div class="tr-row">' + btn('lines', 'Распечатать все линии, что я пробовал', '', 'tr-sm') + '</div></div>';
    h += '<p class="tr-mute">Ещё инструменты: <a href="/kelim/shikum/tik/ru/">папка для Отдела реабилитации</a> · <a href="/kelim/shikum/vaada/ru/">подготовка к медицинской комиссии</a> · <a href="/kelim/shikum/yoman/ru/">дневник боли и функционирования</a></p>';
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
    C.sheet('Текст просьбы врачу', '<p class="tr-q">' + esc(TR.reqText) + '</p><div class="tr-row">' + btn('req_copy', 'Копировать', '', 'tr-main') + btn('req_wa', 'WhatsApp') + '</div>');
  };
  acts.req_copy = function () { C.used('req_copy'); C.copy(TR.reqText); };
  acts.req_wa = function () { C.used('req_wa'); C.wa(TR.reqText); };
  acts.req_add = function (id) {
    var p = parse(id);
    if (!S().doctors.length) { C.toast('Сначала добавьте врача на вкладке «Врачи».'); return; }
    var talk = S().doctors.filter(function (d) { return d.kind === 'talk'; })[0];
    C.form('У кого запросить?', [{ k: 'doctorId', l: 'Врач или специалист', t: 'select', o: C.docOptions(false), v: talk && (p.item === T_SUM || p.item === T_FUNC) ? talk.id : '' }], function (o) {
      S().requests.push({ id: DB.uid(), doctorId: o.doctorId, track: p.t.id, item: p.item, got: false });
      C.used('req_add'); C.save('Добавлено на страницу к встрече ✓');
    }, { ok: 'Добавить' });
  };
  acts.req_got = function (id) { M.byId(S().requests, id).got = true; C.save('Отмечено: получено'); };
  acts.req_off = function (id) { S().requests = S().requests.filter(function (r) { return r.id !== id; }); C.save(); };

  // ========== 9. עוד ==========
  function flag(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { if (v === '') localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  // שורה רגועה במסך הבית: 10 רישומים ויותר בלי שום גיבוי חדש
  TR.homeBackup = function () {
    var last = flag('tr-backup');
    if (S().demo || S().logs.filter(function (l) { return !last || l.date > last; }).length < 10) return '';
    return '<p class="tr-soft">Стоит сохранить копию карты – это минута. ' + btn('backup', 'Сохранить копию', '', 'tr-sm') + '</p>';
  };
  // האם הדפדפן הבטיח לא למחוק, ומה עושים באייפון
  function storageLine() {
    if (S().demo) return '';
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var home = navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    return (TR.persisted === undefined ? '' : '<p class="tr-mute">' + (TR.persisted ? '✔ Хранилище защищено: браузер сам не удалит карту.' : 'Хранилище не защищено: браузер может удалить карту, когда не хватает места или вы долго не заходите.') + '</p>') +
      (ios && !home ? '<p class="tr-mute">На iPhone стоит «Добавить на экран „Домой“» (через кнопку «Поделиться»). Сначала сохраните резервную копию: там карта может открыться пустой, и тогда её восстанавливают.</p>' : '');
  }
  views.more = function () {
    var p = S().profile, ms = M.monthSummary(S(), C.today()), pats = M.patterns(S(), C.today());
    var last = flag('tr-backup'), stale = !S().demo && (!last || M.num(C.today()) - M.num(last) > 30);
    var tasks = S().tasks.filter(function (k) { return !k.done && (k.type === 'test' || k.type === 'referral'); });
    return '<div class="tr-card"><h3>Ваш месяц в одной строке</h3><p><b>' + ms.tally + '</b></p><ul>' + ms.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul><div class="tr-row">' + btn('month_wa', 'Поделиться с сопровождающим', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Повторяющиеся закономерности</h3>' + (pats.length ? '<ul>' + pats.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '<p class="tr-mute">Ясной закономерности пока нет. Чем больше записей, тем легче увидеть.</p>') + '</div>' +
      '<div class="tr-card"><h3>Обследования и направления</h3><p>' + (tasks.length ? tasks.length + ' открытых: ' + esc(tasks.map(function (k) { return k.text + (k.expires && M.num(k.expires) < M.num(C.today()) ? ' (срок истёк)' : k.waiting ? ' (ждём ответа)' : ''); }).join(', ')) : 'Нет открытых обследований или направлений.') + '</p></div>' +
      '<div class="tr-card"><h3>Мои данные и экстренная карточка</h3><p class="tr-mute">Лекарства, аллергии, диагнозы и контакт – распечатать для кошелька или сохранить картинкой на экран блокировки.</p><div class="tr-row">' + btn('profile', 'Мои данные', '', 'tr-sm') + btn('card_print', 'Распечатать карточку', '', 'tr-sm') + btn('card_img', 'Сохранить картинкой', '', 'tr-sm') + '</div></div>' +
      '<div class="tr-card"><h3>Режим сопровождающего</h3><label class="tr-check"><input type="checkbox" data-chg="companion"' + (p.companion ? ' checked' : '') + '> <span>Муж/жена или родитель сейчас записывают «со стороны» (будет отмечено как наблюдение сопровождающего)</span></label></div>' +
      '<div class="tr-card"><h3>Блокировка кодом</h3><p class="tr-mute">Для общего или чужого телефона. Блокировка скрывает экран, но не шифрует данные.</p><div class="tr-row">' + (flag('tr-pin') ? btn('pin_off', 'Отключить блокировку', '', 'tr-sm') + btn('lock_now', 'Заблокировать сейчас', '', 'tr-sm') : btn('pin_on', 'Задать код', '', 'tr-sm')) + '</div></div>' +
      '<div class="tr-card"><h3>Резервная копия и перенос на другой телефон</h3><p class="' + (stale ? 'tr-warn' : 'tr-mute') + '"><b>Очистка данных браузера или смена телефона стирают карту.</b> ' + (last ? 'Последняя копия: ' + M.he(last) + '.' : 'Копия ещё не делалась.') + ' Стоит делать копию раз в месяц.</p>' + storageLine() + '<div class="tr-row">' + btn('backup', 'Сохранить файл копии', '', 'tr-main') + '<label class="tr-b tr-file">Восстановить из копии<input type="file" accept=".tik,application/octet-stream,text/plain" data-chg="restore"></label>' + (TR.undoAt ? btn('undo_restore', 'Отменить последнее восстановление', '', 'tr-sm') : '') + btn('import_old', 'Импортировать из других инструментов сайта', '', 'tr-sm') + btn('wipe', 'Удалить всю карту', '', 'tr-sm') + '</div></div>';
  };
  acts.month_wa = function () { var ms = M.monthSummary(S(), C.today()); C.used('month'); C.wa('Мой месяц: ' + ms.tally + '\n' + ms.lines.join('\n')); };
  acts.profile = function () {
    var p = S().profile;
    C.form('Мои данные', [{ k: 'name', l: 'Имя', v: p.name }, { k: 'age', l: 'Возраст (не обязательно)', v: p.age }, { k: 'allergies', l: 'Аллергии', v: p.allergies }, { k: 'diagnoses', l: 'Диагнозы', t: 'area', v: p.diagnoses }, { k: 'contactName', l: 'Контакт на случай экстренной ситуации', v: p.contactName }, { k: 'contactPhone', l: 'Его телефон', t: 'tel', v: p.contactPhone }],
      function (o) { Object.assign(p, o); C.save('Сохранено'); });
  };
  function cardLines() {
    var p = S().profile;
    return [['Имя', [p.name, p.age && 'Возраст ' + p.age].filter(Boolean).join(', ')], ['Аллергии', p.allergies || 'Не указано'], ['Диагнозы', p.diagnoses], ['Лекарства', S().meds.filter(function (m) { return !m.stop && m.kind !== 'treatment'; }).map(function (m) { return m.name + (m.dose ? ' ' + m.dose : ''); }).join(', ')], ['Контактное лицо', [p.contactName, p.contactPhone].filter(Boolean).join(' ')]].filter(function (l) { return l[1]; });
  }
  acts.card_print = function () {
    TR.printable = '<div class="tr-wallet"><h2>🆘 Экстренная медицинская карточка</h2>' + cardLines().map(function (l) { return '<p><b>' + l[0] + ':</b> ' + esc(l[1]) + '</p>'; }).join('') + '</div>';
    acts.print();
  };
  acts.card_img = function () {
    var cv = document.createElement('canvas'), W = 1080, H = 2160; cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#b91c1c'; g.fillRect(0, 620, W, 150);
    g.direction = 'rtl'; g.textAlign = 'right';
    g.fillStyle = '#ffffff'; g.font = 'bold 66px sans-serif'; g.fillText('Экстренная медкарточка', W - 60, 720);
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
    C.form('Код блокировки', [{ k: 'pin', l: 'Код не менее чем из 4 цифр', t: 'password', req: true }, { k: 'again', l: 'Ещё раз', t: 'password', req: true }], function (o) {
      if (!/^\d{4,10}$/.test(o.pin)) return 'Только цифры, не менее 4.';
      if (o.pin !== o.again) return 'Коды не совпадают.';
      hash(o.pin).then(function (h) { put('tr-pin', h); C.used('pin'); C.render(); C.toast('Блокировка включена'); });
    }, { intro: '<p class="tr-mute">Блокировка скрывает экран, но не шифрует данные. Забыли код? Восстановите из файла копии или удалите карту после 24 часов ожидания.</p>' });
  };
  acts.pin_off = function () { put('tr-pin', ''); C.render(); C.toast('Блокировка отключена'); };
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
    el.innerHTML = '<h3>🔒 Карта заблокирована</h3><form data-unlock><label class="tr-f">Код <input type="password" data-pin inputmode="numeric" autocomplete="off"></label><p class="tr-err" data-pin-err aria-live="polite"></p><div class="tr-row"><button type="submit" class="tr-b tr-main">Открыть</button><button type="button" class="tr-b tr-sm" data-forgot>Я забыл(а) код</button></div></form>' +
      '<div data-lost hidden><h4>Восстановить из файла копии</h4><p class="tr-mute">Карта заменится содержимым файла, а блокировка кодом отключится.</p><label class="tr-f">Файл копии <input type="file" data-bk accept=".tik,application/octet-stream,text/plain"></label><label class="tr-f">Пароль файла <input type="password" data-bk-pass autocomplete="off"></label><p class="tr-err" data-bk-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-main" data-bk-go>Восстановить</button></div>' +
      '<h4>Нет копии? Удалить карту</h4><p class="tr-mute" data-wipe-info aria-live="polite"></p><label class="tr-f">Для подтверждения введите «удалить» <input type="text" data-wipe-word autocomplete="off"></label><p class="tr-err" data-wipe-err aria-live="polite"></p><div class="tr-row"><button type="button" class="tr-b tr-sm" data-wipe-go></button></div></div>';
    app.insertBefore(el, app.firstChild);
    var q = function (sel) { return el.querySelector(sel); };
    q('[data-unlock]').addEventListener('submit', function (e) {
      e.preventDefault();
      hash(q('[data-pin]').value).then(function (h) {
        if (h !== flag('tr-pin')) { q('[data-pin-err]').textContent = 'Неверный код.'; return; }
        put('tr-wipe-at', ''); el.remove(); app.classList.remove('locked'); waiting.splice(0).forEach(function (fn) { fn(); });
      });
    });
    q('[data-forgot]').addEventListener('click', function () { q('[data-lost]').hidden = false; wipeText(); });

    // שחזור: הקוד מתבטל רק אחרי שהקובץ נפתח בסיסמה ונשמר
    q('[data-bk-go]').addEventListener('click', function () {
      var f = q('[data-bk]').files && q('[data-bk]').files[0], pass = q('[data-bk-pass]').value.trim(), err = q('[data-bk-err]');
      if (!f || !pass) { err.textContent = 'Выберите файл и введите его пароль.'; return; }
      err.textContent = 'Открываем…';
      f.text().then(function (str) { return DB.importBackup(str, pass); }).then(function (s) {
        return DB.dropPrev().then(function () { return DB.save(s); }).then(function () { put('tr-pin', ''); put('tr-wipe-at', ''); C.used('restore'); location.reload(); }, function () { err.textContent = 'Файл открылся, но сохранить не удалось. Обновите страницу и попробуйте снова.'; });
      }, function (e) { err.textContent = restoreError(e); });
    });

    // מחיקה: קודם בקשה, ורק 24 שעות אחריה אפשר למחוק. פתיחה עם הקוד מבטלת
    function wipeText() {
      var at = Number(flag('tr-wipe-at')) || 0, left = at - Date.now();
      q('[data-wipe-info]').textContent = !at ? 'Удаление возможно только через 24 часа после запроса, и потом его нельзя отменить. Открытие с кодом отменяет запрос.'
        : left > 0 ? 'Вы запросили удаление. Оно станет доступно через ' + Math.ceil(left / 3600000) + ' ч. Открытие с кодом отменяет запрос.'
          : 'Прошло 24 часа. Можно удалить сейчас; без файла копии восстановить будет нельзя.';
      q('[data-wipe-go]').textContent = at && left <= 0 ? 'Удалить сейчас' : 'Запросить удаление';
      q('[data-wipe-go]').disabled = left > 0;
    }
    q('[data-wipe-go]').addEventListener('click', function () {
      var at = Number(flag('tr-wipe-at')) || 0, err = q('[data-wipe-err]');
      if (at > Date.now()) return;
      if (q('[data-wipe-word]').value.trim().toLowerCase() !== 'удалить') { err.textContent = 'Введите слово «удалить».'; return; }
      err.textContent = '';
      if (!at) { put('tr-wipe-at', String(Date.now() + 86400000)); q('[data-wipe-word]').value = ''; wipeText(); return; }
      DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); }, function () { err.textContent = 'Не удалось удалить. Обновите страницу и попробуйте снова.'; });
    });
  }

  // ---------- גיבוי ושחזור ----------
  var TOO_BIG = 'Файлы в карте слишком велики для зашифрованной копии в браузере. Копия не сохранена. На вкладке документов можно «Скачать всю карту» незашифрованным файлом.';
  acts.backup = function () {
    if (S().demo) { C.toast('Это пример – копировать нечего.'); return; }
    DB.filesSize(S()).then(ask, function () { ask(0); });
  };
  function ask(size) {
    var mb = Math.round(size / 1048576);
    if (size > DB.BACKUP_MAX) { C.sheet('Зашифрованная копия', '<p class="tr-warn">' + C.esc(TOO_BIG) + '</p><p class="tr-mute">Файлы: ' + mb + 'MB.</p>'); return; }
    C.form('Зашифрованная копия', [{ k: 'pass', l: 'Пароль для файла (не менее 6 знаков)', t: 'password', req: true }], function (o) {
      if (o.pass.length < 6) return 'Не менее 6 знаков.';
      C.toast('Готовим файл…');
      DB.exportBackup(S(), o.pass).then(function (str) {
        C.download('tik-refui-' + C.today() + '.tik', new Blob([str], { type: 'application/octet-stream' }));
        put('tr-backup', C.today()); C.used('backup'); C.render();
      }).catch(function (e) {
        C.sheet('Копия не сохранена', '<p class="tr-warn">' + C.esc(e && e.message === 'too-big' ? TOO_BIG : 'Не удалось подготовить файл копии – вероятно, файлы слишком большие для этого телефона. Попробуйте с компьютера или «Скачать всю карту» на вкладке документов (без шифрования).') + '</p>');
      });
    }, { ok: 'Сохранить файл', intro: '<p class="tr-mute">Без пароля файл открыть нельзя. Храните его в надёжном месте.</p>' + (size > DB.BACKUP_BIG ? '<p class="tr-warn">Файлы в карте весят ' + mb + 'МБ. На телефоне копия может не получиться. Если страница закрылась или файл не скачался – копии нет: попробуйте с компьютера или «Скачать всю карту» на вкладке документов (без шифрования).</p>' : '') });
  }
  function restoreError(e) { return e && e.message === 'newer' ? 'Копия сохранена в более новой версии – обновите страницу и попробуйте снова.' : 'Пароль не подходит, или это не файл копии карты.'; }
  acts.restore = function (_, el) {
    var f = el.files && el.files[0];
    if (!f) return;
    f.text().then(function (str) {
      C.form('Восстановление из копии', [{ k: 'pass', l: 'Пароль файла', t: 'password', req: true }], function (o) {
        var err = document.querySelector('.tr-sheet .tr-err');
        err.textContent = 'Открываем…';
        DB.importBackup(str, o.pass).then(function (s) {
          DB.keepPrev().catch(function () { return 0; }).then(function (at) {
            TR.undoAt = at; C.closeSheet(); TR.setState(s); C.save('Карта восстановлена ✓'); C.used('restore');
          });
        }, function (e) { err.textContent = restoreError(e); });
        return false;
      }, { ok: 'Восстановить', intro: '<p class="tr-warn">Восстановление заменяет то, что сейчас в карте. Документы, ждущие подтверждения, остаются. В течение недели восстановление можно отменить.</p>' });
    });
  };
  acts.undo_restore = function () {
    if (!window.confirm('Вернуть карту в состояние до восстановления? Всё записанное после восстановления будет удалено.')) return;
    DB.undoRestore().then(function (s) { TR.undoAt = 0; TR.setState(s); C.toast('Вернулись к карте, какой она была до восстановления ✓'); C.used('undo_restore'); },
      function () { C.toast('Отменить не удалось. Обновите страницу и попробуйте снова.'); });
  };
  acts.wipe = function () {
    if (S().demo) { C.toast('Это пример – удалять нечего.'); return; }
    if (window.confirm('Удалить всю медицинскую карту с этого телефона? Отменить будет нельзя.') && window.confirm('Вы уверены? Сначала рекомендуется сделать копию.')) DB.wipe().then(function () { put('tr-backup', ''); put('tr-pin', ''); put('tr-wipe-at', ''); location.reload(); });
  };

  var boot = TR.afterBoot;
  TR.afterBoot = function () { lock(); if (boot) boot(); };
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { TR.hiddenAt = Date.now(); } else if (TR.hiddenAt && Date.now() - TR.hiddenAt > 120000) lock();
  });
})();
