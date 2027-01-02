// SPDX-License-Identifier: GPL-3.0-or-later
/* ממשק כלי טהרת המשפחה (/kodesh/tahara/...). הרעיון באדיבות אהרן גרינברג.
   החישוב כולו ב-assets/tahara-core.js (עם מקורות ב-docs/tahara-rules.md). כאן רק ממשק, שמירה ושיתוף.
   הנתונים נשמרים רק בטלפון (localStorage, ואפשר בהצפנה עם קוד). לא נשלח שום נתון אישי לשרת או לאנליטיקס.
   מצבים: <div data-th-app="vestot|tevila|luach|full">. */
(function () {
  'use strict';
  var KEY = 'kelim-tahara-v1';
  var C, H;
  var CITIES = [
    ['yerushalaim', 'Иерусалим', 31.778, 35.235], ['tel-aviv', 'Тель-Авив', 32.08, 34.78], ['haifa', 'Хайфа', 32.79, 34.99],
    ['beer-sheva', 'Беэр-Шева', 31.25, 34.79], ['bnei-brak', 'Бней-Брак', 32.084, 34.834], ['beit-shemesh', 'Бейт-Шемеш', 31.747, 34.988],
    ['netanya', 'Нетания', 32.32, 34.85], ['ashdod', 'Ашдод', 31.8, 34.65], ['modiin-ilit', 'Модиин-Илит', 31.932, 35.044],
    ['elad', 'Эльад', 32.052, 34.951], ['tveria', 'Тверия', 32.79, 35.53], ['tzfat', 'Цфат', 32.965, 35.496],
    ['kiryat-shmona', 'Кирьят-Шмона', 33.2, 35.57], ['eilat', 'Эйлат', 29.557, 34.952]
  ];
  var DESC = {
    sephardi_ovadia: 'Она бейнонит в 30-й день в ту же ону, когда началось кровотечение, без ор заруа. Эфсек таара на четвёртый день.',
    morocco: 'Расчёт онот как у сефардов; эфсек таара с пятого дня. Вопросы без задокументированного источника помечены: спросить раввина.',
    ben_ish_chai: 'Она бейнонит в 30-й день, ор заруа – «следует ужесточить». Эфсек на пятый день – проверьте у раввина.',
    ashkenaz: '30-й день и также весет а-ходеш (Хохмат адам), с ор заруа. Эфсек таара на пятый день (Рема).',
    chabad: 'Она бейнонит на целые сутки – ночь и день 30-го числа. Афлага считается от окончания кровотечения.'
  };
  var SRC = {
    beinonit: 'Шулхан арух, Йоре деа 189:1; Хохмат адам 112:5', beinonit_24h: 'Шулхан арух а-Рав, гл. 189',
    chodesh: 'Шулхан арух, Йоре деа 189:2, 6; Хохмат адам 112:6',
    haflaga: 'Шулхан арух, Йоре деа 189:2; Хохмат адам 112:7', old_haflaga: 'Рема, Йоре деа 189:13; Хохмат адам 112:20',
    kavua: 'Шулхан арух, Йоре деа 189:2, 6; отмена – 189:2', or_zarua: 'Шах, Йоре деа 184, п. 7'
  };
  var ALERT = {
    hefsek_yom_tov: 'День эфсека – праздник. Проверенный источник для расчёта не найден – спросите раввина.',
    hefsek_shabbat: 'День эфсека – шаббат: стоит заранее выяснить у раввина, что подготовить до шаббата.',
    leil_shabbat: 'Ночь твилы – ночь шаббата. По Рема разрешено окунаться, если нельзя было окунуться раньше; если можно было раньше – есть места, где принято запрещать (Рема, Йоре деа 197:2). Проверьте у раввина и в микве.',
    motzei_shabbat: 'Ночь твилы – исход шаббата. По Рема, там, где принято ужесточать в ночь шаббата (когда можно было окунуться раньше), не окунаются и на исходе шаббата (Рема, Йоре деа 197:2). Проверьте у раввина, а также порядок подготовки.',
    yom_tov: 'Ночь твилы – ночь праздника. Проверенный источник не найден – спросите раввина.',
    postponed_yom_kippur: 'Первоначальная ночь – ночь Йом Кипура, в неё нельзя окунаться (Шулхан арух, Орах хаим 613:12). Твила переносится на следующую ночь.',
    postponed_tisha_bav: 'Первоначальная ночь – ночь 9 ава, в неё не окунаются (Шулхан арух, Орах хаим 554:8). Твила переносится на следующую ночь.'
  };
  var EXTRA_RAV = {
    guf: 'Весет а-гуф (телесные признаки) или весет из-за еды или усилия – инструмент не считает',
    tashmish: 'Кровь из-за близости – немедленно спросите раввина'
  };

  /* ---------- כלים קטנים ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gd(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function bd(d) { return '<bdi dir="ltr">' + gd(d) + '</bdi>'; }
  function hm(d) { return '<bdi dir="ltr">' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + '</bdi>'; }
  function todayYmd() { return C.ymd(new Date()); }
  function absToday() { return C.absFromYmd(todayYmd()); }
  function city(id) { for (var i = 0; i < CITIES.length; i++) if (CITIES[i][0] === id) return CITIES[i]; return CITIES[0]; }
  function geo() { var c = city(S.city); return { lat: c[2], lng: c[3], elev: 0, tz: 'Asia/Jerusalem' }; }
  function zm(date) { var g = geo(); return new H.Zmanim(new H.GeoLocation('', g.lat, g.lng, 0, g.tz), date, false); }
  function when(abs, onah) {
    var d = C.describe(abs, onah);
    if (onah === 'day') return '' + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ') – <b>днём</b>, от восхода до захода солнца';
    return '<b>Ночь</b> ' + esc(d.hebrew) + ' – с захода солнца накануне: ' + C.DOW[d.dowEve] + ' ' + bd(d.gregEve) + ' и до восхода';
  }
  function heb(abs) { return esc(C.describe(abs, 'day').hebrew); }
  function dayLine(abs) { var d = C.describe(abs, 'day'); return '' + C.DOW[d.dow] + ', ' + esc(d.hebrew) + ' (' + bd(d.greg) + ')'; }
  function monthOf(hebrew) { var a = hebrew.split(' '); return a.slice(1, -1).join(' '); }

  /* ---------- סיכום: בינונית → חודש → הפלגה (לפי סדר העדיפות) ---------- */
  function sumHtml(r, p, title) {
    if (!r) return '';
    var ch = r.chodesh, h = '<div class="th-sum"><p class="th-k">' + title + '</p><p class="th-sum-from">' + when(r.last.abs, r.last.onah) + '</p><ol class="th-sumlist">';
    h += '<li><span class="th-n">1</span><div><b>Она бейнонит</b> – 30-й день от начала кровотечения (день начала – день 1)<span class="th-when">' + when(r.beinonit.abs, r.beinonit.onah) + '</span></div></li>';
    var mName = monthOf(r.last.hebrew), chTxt;
    if (ch.edge) chTxt = 'Кровотечение 30-го числа, а следующий месяц неполный – соответствующей даты нет. Показаны оба дня как сомнительные, спросите раввина.';
    else if (r.sameDay) chTxt = 'Месяц ' + esc(mName) + ' неполный (29 дней), поэтому она по числу месяца выпадает <b>вместе с она бейнонит</b>.';
    else chTxt = 'Месяц ' + esc(mName) + ' полный (30 дней), поэтому она по числу месяца – <b>на день позже</b> она бейнонит (31-й день от начала кровотечения).';
    h += '<li><span class="th-n">2</span><div><b>Она по числу месяца</b> – то же еврейское число следующего месяца, в ту же ону' +
      ch.list.map(function (o) { return '<span class="th-when">' + when(o.abs, o.onah) + '</span>'; }).join('') + '<small>' + chTxt + '</small></div></li>';
    if (r.haflaga) h += '<li><span class="th-n">3</span><div><b>Она афлаги</b> – ' + r.haflaga.len + ' дн., как от' + heb(r.haflaga.from.abs) + ' до ' + heb(r.last.abs) +
      (p && p.haflagaFrom === 'end' ? ' (по этому методу – от окончания кровотечения)' : ' (считаются оба дня кровотечений)') + '<span class="th-when">' + when(r.haflaga.abs, r.haflaga.onah) + '</span></div></li>';
    else h += '<li><span class="th-n">3</span><div><b>Она афлаги</b> – <span class="th-sm">чтобы узнать интервал, нужно и предыдущее кровотечение. Добавьте его.</span></div></li>';
    h += '</ol>';
    var notes = [];
    if (!p || p.beinonit !== '24h') notes.push('<b>Крети у-Плети</b> (Тиферет Исраэль) – при она бейнонит опасаются всех суток 30-го дня, то есть также:' + when(r.notes.hakarti.abs, r.notes.hakarti.onah) +
      '. Бах и Сидрей таара не согласны: только та она, в которую началось кровотечение. Калькулятор эту ону не добавляет.');
    if (!p || !p.orZarua) notes.push('<b>Ор заруа</b> – воздержание также в предыдущую ону (всего 24 часа): ' + when(r.notes.orZarua.abs, r.notes.orZarua.onah) +
      '. Маран в «Бейт Йосеф»: «излишняя строгость»; Шах её учитывает. По выбранному вами методу калькулятор её не добавляет.');
    else notes.push('<b>Ор заруа</b> – по выбранному вами методу калькулятор добавляет и предыдущую ону (в полном списке).');
    h += '<details class="th-sumnotes"><summary>Примечания: Крети у-Плети и ор заруа</summary>' + notes.map(function (n) { return '<p>' + n + '</p>'; }).join('') + '</details>';
    h += '<p class="th-note"><b>Проверка в ону воздержания:</b> достаточно проверить себя один раз в течение оны. Некоторые по раву Мордехаю Элияху проверяют в начале и в конце оны. Если она не проверила, близость запрещена, пока не проверит. А если хотят близости после оны – она просто проверяется перед этим и свободно разрешена.</p>';
    h += '<p class="th-note">Это общепринятые дни воздержания. Некоторые писали, что по мнению Марана женщине без постоянного весета достаточно одной она бейнонит, но большинство современных постановителей учитывают также число месяца и афлагу. По любому вопросу спросите раввина.</p></div>';
    return h;
  }
  function draftList(r) {
    var di = C.idxOf(r.abs, r.onah);
    var l = S.sightings.filter(function (q) { return !q.missed && C.idxOf(q.abs, q.onah) < di; });
    l.push({ abs: r.abs, onah: r.onah });
    return l;
  }
  function b64e(str) { return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return decodeURIComponent(escape(atob(s))); }
  function bytes2b64(u) { var s = ''; u = new Uint8Array(u); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function b642bytes(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  /* ---------- שמירה: ממשק אחד (גם לאפליקציה בהמשך) ---------- */
  var Store = {
    key: null, salt: null,
    raw: function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    write: function (o) { try { localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } },
    encrypted: function () { var r = this.raw(); return !!(r && r.enc); },
    derive: function (code, salt) {
      var enc = new TextEncoder();
      return crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']).then(function (base) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      });
    },
    load: function () { var r = this.raw(); return r && !r.enc ? r : null; },
    unlock: function (code) {
      var r = this.raw(), self = this, salt = b642bytes(r.salt);
      return this.derive(code, salt).then(function (key) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b642bytes(r.iv) }, key, b642bytes(r.data)).then(function (buf) {
          self.key = key; self.salt = salt; return JSON.parse(new TextDecoder().decode(buf));
        });
      }).catch(function () { return null; });
    },
    save: function (st) {
      if (!this.key) return Promise.resolve(this.write(st));
      var self = this, iv = crypto.getRandomValues(new Uint8Array(12));
      return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, this.key, new TextEncoder().encode(JSON.stringify(st))).then(function (ct) {
        return self.write({ enc: 1, v: 1, salt: bytes2b64(self.salt), iv: bytes2b64(iv), data: bytes2b64(ct) });
      });
    },
    setLock: function (code, st) {
      var self = this; this.salt = crypto.getRandomValues(new Uint8Array(16));
      return this.derive(code, this.salt).then(function (k) { self.key = k; return self.save(st); });
    },
    removeLock: function (st) { this.key = null; this.salt = null; return this.save(st); },
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) {} this.key = null; this.salt = null; }
  };
  window.TaharaStore = Store;

  /* ---------- מצב ---------- */
  function blank() { return { v: 1, preset: null, custom: null, city: 'yerushalaim', sightings: [], status: {}, cycle: { start: null, hefsek: null } }; }
  var S = blank(), VIEW = false, MODE = 'full', ROOT = null, calY, calM;
  function preset() {
    if (!S.preset) return null;
    if (S.preset === 'custom') return C.customPreset((S.custom || {}).base || 'sephardi_ovadia', (S.custom || {}).over || {});
    return C.PRESETS[S.preset] || null;
  }
  function persist() { if (!VIEW) Store.save(S); }
  function sanitize(o) {
    var st = blank();
    if (!o || typeof o !== 'object') return st;
    if (o.preset === 'custom' || C.PRESETS[o.preset]) st.preset = o.preset;
    if (o.custom && typeof o.custom === 'object') st.custom = { base: C.PRESETS[o.custom.base] ? o.custom.base : 'sephardi_ovadia', over: o.custom.over || {} };
    if (city(o.city)[0] === o.city) st.city = o.city;
    (Array.isArray(o.sightings) ? o.sightings : []).forEach(function (q) {
      if (!q || typeof q.abs !== 'number' || (q.onah !== 'day' && q.onah !== 'night')) return;
      var x = { abs: Math.round(q.abs), onah: q.onah };
      if (q.doubt) x.doubt = true; if (q.missed) x.missed = true;
      if (typeof q.endAbs === 'number') x.endAbs = Math.round(q.endAbs);
      if (q.afterNetzMin > 0) x.afterNetzMin = Math.min(720, Math.round(q.afterNetzMin));
      st.sightings.push(x);
    });
    if (o.status && typeof o.status === 'object') ['pregnant', 'nursing', 'menopause', 'pill', 'guf', 'tashmish'].forEach(function (k) { if (o.status[k]) st.status[k] = true; });
    if (o.cycle) { if (typeof o.cycle.start === 'number') st.cycle.start = o.cycle.start; if (typeof o.cycle.hefsek === 'number') st.cycle.hefsek = o.cycle.hefsek; }
    return st;
  }
  function has(m) { return MODE === 'full' || m.indexOf(MODE) >= 0; }

  /* ---------- בניית הממשק ---------- */
  function shell() {
    var h = '';
    if (VIEW) h += '<div class="th-view" role="status"><b>Это календарь, которым с вами поделились по ссылке.</b> Он у вас не сохраняется. <button type="button" class="btn btn-line btn-sm" id="th-keep">Сохранить у себя</button> <button type="button" class="btn btn-line btn-sm" id="th-leave">Вернуться к моему календарю</button></div>';
    h += '<section class="th-box" id="th-method" aria-labelledby="th-method-h"><h2 class="th-h" id="th-method-h">По какому методу?</h2>' +
      '<p class="th-note">Инструмент не выбирает за вас. Выберите свой обычай, а если раввин сказал иначе – «Мой раввин сказал иначе».</p><div class="th-presets" role="radiogroup" aria-label="Метод">';
    Object.keys(C.PRESETS).forEach(function (id) {
      h += '<label class="th-p"><input type="radio" name="th-preset" value="' + id + '"><span><b>' + esc(C.PRESETS[id].name) + '</b><small>' + esc(DESC[id] || '') + '</small></span></label>';
    });
    h += '<label class="th-p"><input type="radio" name="th-preset" value="custom"><span><b>Мой раввин сказал иначе</b><small>Начните с одного метода и измените то, что сказал раввин.</small></span></label></div>' +
      '<div id="th-custom" class="k-form" hidden><div class="th-grid">' +
      sel('th-c-base', 'На основе', Object.keys(C.PRESETS).map(function (k) { return [k, C.PRESETS[k].name]; })) +
      sel('th-c-bein', 'Она бейнонит', [['onah', '30-й день – та она, когда началось кровотечение'], ['24h', '30-й день – ночь и день'], ['31', '30-й день и число месяца']]) +
      sel('th-c-oz', 'Ор заруа', [['false', 'нет'], ['recommended', 'следует ужесточить'], ['true', 'да']]) +
      sel('th-c-min', 'Дней до эфсек таара (включая день начала)', [['4', '4 дня'], ['5', '5 дней'], ['6', '6 дней'], ['7', '7 дней']]) +
      sel('th-c-old', 'Неотменённые предыдущие афлаги', [['true', 'Опасается их'], ['ask', 'Показывать по строгому мнению и спрашивать'], ['false', 'Не опасается']]) +
      sel('th-c-from', 'Отсчёт афлаги', [['start', 'От начала кровотечения'], ['end', 'От окончания кровотечения']]) +
      '</div></div><div id="th-pinfo" class="th-pinfo" aria-live="polite"></div></section>';
    h += '<div id="th-body">';
    if (has(['vestot', 'luach'])) h += entryHtml();
    if (has(['vestot', 'luach'])) h += '<section class="th-box" id="th-res" aria-labelledby="th-res-h"><h2 class="th-h" id="th-res-h">Оноты, когда нужно воздерживаться</h2><div id="th-res-in" aria-live="polite"></div></section>';
    if (has(['luach'])) h += '<section class="th-box" id="th-cal" aria-labelledby="th-cal-h"><h2 class="th-h" id="th-cal-h">Календарь на месяц</h2><div id="th-cal-in"></div></section>';
    if (has(['tevila', 'luach'])) h += tevHtml();
    h += dataHtml() + '</div>';
    h += '<p class="disclaimer th-disc">Инструмент считает по выбранному вами методу и по источникам, указанным на странице. Он не выносит постановлений и не заменяет раввина. При любом сомнении и везде, где написано «спросите раввина», спрашивайте раввина. Идея – с любезного согласия Аарона Гринберга.</p>';
    return h;
  }
  function sel(id, label, opts) {
    return '<div class="field"><label for="' + id + '">' + label + '</label><select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></div>';
  }
  function entryHtml() {
    return '<section class="th-box" id="th-entry" aria-labelledby="th-entry-h"><h2 class="th-h" id="th-entry-h">Добавить начало кровотечения</h2><form class="k-form" id="th-form" novalidate onsubmit="return false">' +
      '<div class="th-grid">' + sel('th-city', 'Город (для времени захода солнца)', CITIES.map(function (c) { return [c[0], c[1]]; })) +
      '<div class="field"><label for="th-date">Дата начала кровотечения</label><input id="th-date" type="date"></div>' +
      '<div class="field"><label for="th-time">Время <span class="opt">(если не помните – оставьте пустым)</span></label><input id="th-time" type="time"></div></div>' +
      '<div class="field" id="th-notime"><span class="label">Когда примерно?</span><div class="radios">' +
      '<label><input type="radio" name="th-nt" value="day" checked> Днём (между восходом и заходом)</label>' +
      '<label><input type="radio" name="th-nt" value="eve"> Вечером или ночью, после захода солнца</label>' +
      '<label><input type="radio" name="th-nt" value="dawn"> Под утро, до восхода</label></div></div>' +
      '<div class="field" id="th-near" hidden><span class="label" id="th-near-l"></span><div class="radios" id="th-near-r"></div></div>' +
      '<div class="field" id="th-endf" hidden><label for="th-end">Когда закончилось кровотечение? <span class="opt">(по методу Хабада афлага считается от окончания)</span></label><input id="th-end" type="date"></div>' +
      '<details class="th-more"><summary>Кровотечение продолжалось после восхода?</summary><div class="field"><label for="th-netz">Сколько минут после восхода <span class="opt">(только если началось ночью)</span></label><input id="th-netz" type="number" min="0" max="720" inputmode="numeric"></div></details>' +
      '<p class="th-prev" id="th-prev" aria-live="polite"></p><div id="th-quick" aria-live="polite"></div>' +
      '<div class="share-row"><button class="btn btn-gold" type="button" id="th-add">Добавить</button></div></form>' +
      '<h3 class="th-h3">Сохранённые записи</h3><ul class="th-list" id="th-list"></ul>' +
      '<details class="th-more" id="th-status"><summary>Особое состояние (беременность, кормление и другое)</summary><div class="radios th-checks">' +
      chk('pregnant', 'Уже установленная беременность') + chk('nursing', 'Кормлю грудью (до 24 месяцев после родов)') + chk('menopause', 'Менопауза / три месяца без кровотечения') +
      chk('pill', 'Таблетки или гормональное лечение') + chk('guf', 'Весет а-гуф (телесные признаки перед кровотечением)') + chk('tashmish', 'Кровь из-за близости') +
      '</div><p class="th-note">В этих случаях закон меняется. Инструмент не считает сам – он показывает «спросите раввина».</p></details></section>';
  }
  function chk(k, t) { return '<label class="check"><input type="checkbox" data-st="' + k + '"> <span>' + t + '</span></label>'; }
  function tevHtml() {
    return '<section class="th-box" id="th-tev" aria-labelledby="th-tev-h"><h2 class="th-h" id="th-tev-h">Расчёт ночи твилы</h2><form class="k-form" novalidate onsubmit="return false"><div class="th-grid">' +
      '<div class="field"><label for="th-tstart">Первый день кровотечения</label><input id="th-tstart" type="date"></div>' +
      '<div class="field"><label for="th-thef">День фактического эфсека <span class="opt">(если был позже; иначе оставьте пустым)</span></label><input id="th-thef" type="date"></div>' +
      (MODE === 'tevila' ? sel('th-tcity', 'Город (для времени выхода звёзд)', CITIES.map(function (c) { return [c[0], c[1]]; })) : '') +
      '</div></form><div id="th-tev-in" aria-live="polite"></div></section>';
  }
  function dataHtml() {
    return '<section class="th-box th-data" id="th-data" aria-labelledby="th-data-h"><h2 class="th-h" id="th-data-h">Ваши данные</h2>' +
      '<p class="th-note">Всё хранится только в этом телефоне. Никакие данные не отправляются на сервер и в статистику сайта (там считаются только входы на страницу).</p>' +
      '<div class="share-row">' +
      '<button class="btn btn-line btn-sm" type="button" id="th-ics">В календарь (файл ‎.ics)</button>' +
      (inApp() ? '<button class="btn btn-line btn-sm" type="button" id="th-remind-on">Включить напоминания в телефоне</button><button class="btn btn-line btn-sm" type="button" id="th-remind-off">Выключить напоминания</button>' : '') +
      '<button class="btn btn-line btn-sm" type="button" id="th-print">Распечатать</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-share">Ссылка для мужа</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-lockb">Код блокировки</button>' +
      '<button class="btn btn-line btn-sm" type="button" id="th-backup">Копия в файл</button>' +
      '<label class="btn btn-line btn-sm th-file">Восстановить из копии<input type="file" id="th-restore" accept=".json,application/json"></label>' +
      '<button class="btn btn-line btn-sm th-danger" type="button" id="th-wipe">Удалить всё</button></div>' +
      '<div id="th-share-box" class="th-warn" hidden><p><b>Осторожно:</b> тот, у кого есть ссылка, видит все записи и даты. Отправляйте только мужу, не в группу.</p>' +
      '<div class="share-row"><a class="btn btn-gold btn-sm" id="th-share-wa" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Отправить в WhatsApp</a><button class="btn btn-line btn-sm" type="button" id="th-share-copy">Скопировать ссылку</button></div></div>' +
      '<form id="th-lock-box" class="k-form th-warn" hidden novalidate onsubmit="return false"><div class="field"><label for="th-code" id="th-code-l">Новый код блокировки (от 4 цифр)</label><input id="th-code" type="password" inputmode="numeric" autocomplete="new-password" minlength="4"></div>' +
      '<p class="th-note">Без кода открыть данные нельзя, и у нас тоже нет способа его восстановить. Если забыли – можно только всё удалить и начать заново.</p>' +
      '<div class="share-row"><button class="btn btn-gold btn-sm" type="button" id="th-code-ok">Сохранить код</button><button class="btn btn-line btn-sm" type="button" id="th-code-off" hidden>Убрать код</button></div></form>' +
      '<p class="th-msg" id="th-msg" role="status"></p></section>';
  }

  /* ---------- שיטה ---------- */
  function syncMethod() {
    var radios = ROOT.querySelectorAll('input[name="th-preset"]');
    radios.forEach(function (r) { r.checked = r.value === S.preset; r.disabled = VIEW; });
    var cu = $('th-custom'); cu.hidden = S.preset !== 'custom';
    if (S.preset === 'custom') {
      var c = S.custom || { base: 'sephardi_ovadia', over: {} }, p = preset();
      $('th-c-base').value = c.base; $('th-c-bein').value = p.beinonit; $('th-c-oz').value = String(p.orZarua);
      $('th-c-min').value = String(p.minDays); $('th-c-old').value = String(p.oldHaflagot); $('th-c-from').value = p.haflagaFrom;
    }
    $('th-body').hidden = !S.preset;
    var p2 = preset(), info = '';
    if (!p2) info = '<p class="th-pick">Выберите метод – и появится калькулятор.</p>';
    else {
      info = '<p>Метод: <b>' + esc(p2.name) + '</b>. Дней до эфсек таара: ' + p2.minDays + ' (включая день начала).</p>';
      if (p2.sources) info += '<details><summary>Источники этого метода</summary><ul>' + Object.keys(p2.sources).map(function (k) { return '<li>' + esc(p2.sources[k]) + '</li>'; }).join('') + '</ul></details>';
      if (p2.id === 'morocco') info += '<p class="th-alert">' + esc(p2.dochak) + '</p>';
      (p2.notes || []).forEach(function (n) { info += '<p class="th-note">' + esc(n) + '</p>'; });
      if ((p2.unverified || []).length) info += '<div class="th-unv"><b>Что в этом методе не проверено</b> (показано по строгому мнению, спросите раввина):<ul>' + p2.unverified.map(function (k) { return '<li>' + esc(C.RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
    }
    $('th-pinfo').innerHTML = info;
  }
  function readCustom() {
    var base = $('th-c-base').value, bp = C.PRESETS[base], over = {};
    var v = { beinonit: $('th-c-bein').value, orZarua: { 'false': false, 'true': true, recommended: 'recommended' }[$('th-c-oz').value],
      minDays: +$('th-c-min').value, oldHaflagot: { 'false': false, 'true': true, ask: 'ask' }[$('th-c-old').value], haflagaFrom: $('th-c-from').value };
    Object.keys(v).forEach(function (k) { if (v[k] !== bp[k]) over[k] = v[k]; });
    return { base: base, over: over };
  }

  /* ---------- הזנת ראייה ---------- */
  var nearPick = null, touched = false;
  function draft() {
    var ds = $('th-date').value; if (!ds) return null;
    var a = ds.split('-').map(Number), t = $('th-time').value, r;
    if (t) {
      r = C.onahFromClock(a[0], a[1], a[2], t, geo());
      if (r.near && nearPick) {
        var base = C.absFromYmd(ds);
        if (nearPick === 'before') { r.onah = r.near === 'sunset' ? 'day' : 'night'; r.abs = base; }
        else if (nearPick === 'after') { r.onah = r.near === 'sunset' ? 'night' : 'day'; r.abs = r.near === 'sunset' ? base + 1 : base; }
        else r.doubt = true;
      }
    } else {
      var nt = (ROOT.querySelector('input[name="th-nt"]:checked') || {}).value || 'day', ab = C.absFromYmd(ds);
      r = nt === 'day' ? { abs: ab, onah: 'day' } : nt === 'eve' ? { abs: ab + 1, onah: 'night' } : { abs: ab, onah: 'night' };
    }
    return r;
  }
  function onEntry(ev) {
    if (ev && (ev.target.id === 'th-date' || ev.target.id === 'th-time' || ev.target.id === 'th-city')) nearPick = null;
    if (ev && ev.target && (ev.target.id === 'th-date' || ev.target.id === 'th-time' || ev.target.name === 'th-nt')) touched = true;
    var t = $('th-time').value; $('th-notime').hidden = !!t;
    var r = draft(), near = $('th-near'), p;
    if (r && r.near && t) {
      near.hidden = false;
      var ss = r.near === 'sunset';
      $('th-near-l').innerHTML = ss ? 'Время близко к заходу солнца (' + hm(r.sunset) + ', выход звёзд ' + hm(r.tzeit) + '). Когда это было?' : 'Время близко к восходу (' + hm(r.sunrise) + '). Когда это было?';
      var opts = ss ? [['before', 'До захода солнца'], ['after', 'После выхода звёзд'], ['between', 'Между ними / не уверена']] : [['before', 'До восхода'], ['after', 'После восхода'], ['between', 'Не уверена']];
      $('th-near-r').innerHTML = opts.map(function (o) { return '<label><input type="radio" name="th-np" value="' + o[0] + '"' + (nearPick === o[0] ? ' checked' : '') + '> ' + o[1] + '</label>'; }).join('');
    } else near.hidden = true;
    p = preset(); $('th-endf').hidden = !(p && p.haflagaFrom === 'end');
    $('th-prev').innerHTML = !r ? '' : (r.near && t && !nearPick) ? 'Выберите выше, когда именно.' :
      'Записано как: ' + when(r.abs, r.onah) + (r.doubt ? ' <span class="th-tag">сомнение – спросите раввина</span>' : '');
    var qk = $('th-quick'), ok = touched && r && !(r.near && t && !nearPick) && !r.doubt && p;
    qk.innerHTML = ok ? sumHtml(C.summary(draftList(r), p), p, 'Что следует из этой записи – ещё до сохранения') : '';
  }
  function addSighting() {
    var r = draft(), msg = $('th-prev');
    if (!r) { msg.textContent = 'Выберите дату.'; $('th-date').focus(); return; }
    if (r.near && $('th-time').value && !nearPick) { msg.textContent = 'Выберите, было ли это до или после.'; return; }
    if (r.abs > absToday() + 1) { msg.textContent = 'Эта дата в будущем.'; return; }
    var q = { abs: r.abs, onah: r.onah };
    if (r.doubt) q.doubt = true;
    var e = $('th-end').value; if (e && !$('th-endf').hidden) q.endAbs = Math.max(C.absFromYmd(e), r.abs);
    var nz = +$('th-netz').value; if (nz > 0 && r.onah === 'night') q.afterNetzMin = Math.min(720, Math.round(nz));
    if (S.sightings.some(function (x) { return x.abs === q.abs && x.onah === q.onah && !x.missed; })) { msg.textContent = 'Эта запись уже есть.'; return; }
    S.sightings.push(q); S.sightings.sort(function (a, b) { return C.idxOf(a.abs, a.onah) - C.idxOf(b.abs, b.onah); });
    S.cycle = { start: q.abs, hefsek: null };
    $('th-time').value = ''; $('th-end').value = ''; $('th-netz').value = ''; nearPick = null; touched = false;
    persist(); renderAll(); msg.innerHTML = 'Добавлено. Результаты ниже обновлены.';
  }
  function renderList() {
    var ul = $('th-list'); if (!ul) return;
    if (!S.sightings.length) { ul.innerHTML = '<li class="th-empty">Записей пока нет. Добавьте последнее кровотечение, а если можно – и два-три предыдущих.</li>'; return; }
    var prevSeen = null, pr = preset();
    ul.innerHTML = S.sightings.map(function (q, i) {
      var gap = '';
      if (!q.missed) { if (prevSeen) gap = ' <span class="th-gap">Афлага: ' + C.haflagaLen(prevSeen, q, pr) + ' дн.</span>'; prevSeen = q; }
      return '<li' + (q.missed ? ' class="th-missed"' : '') + '><span>' + (q.missed ? 'Прошла без кровотечения: ' : '') + when(q.abs, q.onah) +
        (q.doubt ? ' <span class="th-tag">сомнение по времени</span>' : '') + (q.endAbs != null ? ' · закончилось ' + bd(C.describe(q.endAbs, 'day').greg) : '') +
        (q.afterNetzMin ? ' · продолжалось ' + q.afterNetzMin + ' мин. после восхода' : '') + gap + '</span>' +
        (VIEW ? '' : '<button type="button" class="th-x" data-del="' + i + '" aria-label="Удалить запись">✕</button>') + '</li>';
    }).reverse().join('');
  }

  /* ---------- תוצאות ---------- */
  var RES = null;
  function compute() {
    var p = preset(); if (!p) return null;
    RES = C.compute(S.sightings, p, S.status);
    ['guf', 'tashmish'].forEach(function (k) { if (S.status[k] && RES.needRav.indexOf(k) < 0) RES.needRav.push(k); });
    return RES;
  }
  function checkNote(o, p) {
    var t = 'Проверка в эту ону обязательна. Если не проверила – близость запрещена, пока не проверит; если хотят близости после оны – она проверяется перед этим и свободно разрешена.';
    if (o.type === 'beinonit' || o.alsoBeinonit || o.rule === 'kavua') return t + ' (Шулхан арух, Йоре деа 189:4; Рема 184:9)';
    return t;
  }
  function renderRes() {
    var box = $('th-res-in'); if (!box) return;
    var p = preset(), r = RES;
    if (!S.sightings.filter(function (q) { return !q.missed; }).length && !S.status.pregnant) { box.innerHTML = '<p class="th-empty">Добавьте начало кровотечения, и оноты появятся здесь.</p>'; return; }
    var h = '', today = absToday();
    if (r.needRav.length) h += '<div class="th-rav"><b>Спросите раввина:</b><ul>' + r.needRav.map(function (k) { return '<li>' + esc(C.RAV[k] || EXTRA_RAV[k] || k) + '</li>'; }).join('') + '</ul></div>';
    if (r.fixed) h += '<p class="th-fixed">Определён: <b>' + esc(C.LABEL[r.fixed.kind === 'chodesh' ? 'chodesh_kavua' : 'haflaga_kavua']) + '</b>. Постоянный весет отменяется только после трёх раз, прошедших без кровотечения.</p>';
    if (!r.fixed && !S.status.pregnant) h += sumHtml(C.summary(S.sightings, p), p, 'Главное – по последнему кровотечению');
    if (r.onot.length) h += '<h3 class="th-h3">Все оноты по порядку</h3>';
    if (!r.onot.length) h += '<p class="th-empty">' + (S.status.pregnant ? 'При установленной беременности инструмент не считает оноты – спросите раввина.' : 'Сейчас нет онот для расчёта.') + '</p>';
    else {
      h += '<ol class="th-onot">';
      C.merge(r.onot).forEach(function (o) {
        var past = o.abs < today, oz = o.parts.every(function (x) { return x.type === 'or_zarua'; });
        var lbl = o.parts.map(function (x) { return (C.LABEL[x.type] || x.type) + (x.alsoBeinonit ? ' (также она бейнонит)' : '') + (x.recommended ? ' – следует ужесточить' : ''); })
          .filter(function (v, i, a) { return a.indexOf(v) === i; }).join(' + ');
        var why = o.parts.map(function (x) { return '<p>' + esc(x.why) + '. <span class="th-src">Источник: ' + esc(SRC[x.rule] || 'См. таблицу источников на странице') + '</span></p>'; }).join('');
        var cn = o.parts.map(function (x) { return checkNote(x, p); }).sort(function (a, b) { return b.length - a.length; })[0];
        h += '<li class="th-on' + (o.doubt ? ' th-doubt' : '') + (past ? ' th-past' : '') + (oz ? ' th-oz' : '') + '">' +
          '<span class="th-lbl">' + esc(lbl) + (o.doubt ? ' <span class="th-tag">сомнение – спросите раввина</span>' : '') + '</span>' +
          '<span class="th-when">' + when(o.abs, o.onah) + (o.type === 'chodesh_partial' ? ' – только до ' + o.untilNetzPlusMin + ' мин. после восхода' : '') + '</span>' +
          '<details><summary>Почему?</summary>' + why + '<p>' + cn + '</p></details>' +
          (past && !VIEW && !oz ? '<button type="button" class="btn btn-line btn-sm th-miss" data-miss="' + o.abs + ':' + o.onah + '">Она прошла без кровотечения</button>' : '') + '</li>';
      });
      h += '</ol>';
      if (r.onot.some(function (o) { return o.doubt; })) h += '<p class="th-note">Там, где есть сомнение, инструмент показывает обе возможности и не выбирает между ними.</p>';
    }
    h += '<div class="share-row"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(C.ravText(S.sightings, p, r)) + '"><svg class="ic"><use href="#wa"/></svg> Отправить вопрос раввину</a></div>' +
      '<p class="th-note">Сообщение раввину содержит только еврейские даты и метод – без имени и телефона. Его можно прочитать перед отправкой.</p>';
    box.innerHTML = h;
  }

  /* ---------- ליל טבילה ---------- */
  var TEV = null;
  function renderTev() {
    var box = $('th-tev-in'); if (!box) return;
    var p = preset(); TEV = null;
    var s = $('th-tstart'), hf = $('th-thef');
    if (S.cycle.start != null) s.value = C.describe(S.cycle.start, 'day').ymd; else if (!s.value) s.value = '';
    hf.value = S.cycle.hefsek != null ? C.describe(S.cycle.hefsek, 'day').ymd : '';
    if (S.cycle.start == null) { box.innerHTML = '<p class="th-empty">Выберите первый день кровотечения.</p>'; return; }
    var m = TEV = C.mikveh(S.cycle.start, p, S.cycle.hefsek);
    var zH = zm(m.hefsek.greg), zT = zm(m.tevila.gregEve);
    var h = (p.id === 'morocco' ? '<p class="th-alert">' + esc(p.dochak) + '</p>' : '') + '<div class="res th-tres"><p class="th-k">Ночь твилы</p><p class="th-big">Ночь ' + esc(m.tevila.hebrew) + '</p>' +
      '<p class="th-sub">Вечер после дня: ' + C.DOW[m.tevila.dowEve] + ', ' + bd(m.tevila.gregEve) + ', после выхода звёзд (примерно ' + hm(zT.tzeit()) + ' · ' + esc(city(S.city)[1]) + ')</p></div>' +
      '<ol class="th-steps">' +
      '<li><b>Эфсек таара:</b> ' + C.DOW[m.hefsek.dow] + ', ' + esc(m.hefsek.hebrew) + ' (' + bd(m.hefsek.greg) + '), до захода солнца (' + hm(zH.sunset()) + '), а предпочтительно до общинной вечерней молитвы.' +
      (m.hefsekLate ? ' <span class="th-tag">по указанному вами дню</span>' : ' <span class="th-sm">(день №' + m.minDays + ' , включая день начала)</span>') + '</li>' +
      '<li><b>Семь чистых дней:</b>' + dayLine(m.cleanFirst.abs) + ' – ' + dayLine(m.cleanLast.abs) + '. Изначально проверяются дважды в день: утром и незадолго до захода солнца.</li>' +
      '<li><b>Твила:</b> в ночь после седьмого дня, после выхода звёзд. На седьмой день не окунаются.</li></ol>';
    if (m.postponedFrom) h += '<p class="th-alert">Первоначальная ночь была: ночь ' + esc(m.postponedFrom.hebrew) + '.</p>';
    m.alerts.forEach(function (a) { if (ALERT[a]) h += '<p class="th-alert">' + esc(ALERT[a]) + '</p>'; });
    h += '<details><summary>Почему?</summary><p>Дни ожидания перед эфсеком: у ашкеназов 5 дней, включая день начала (Рема, Йоре деа 196:11). У сефардов 4 дня, включая день начала, по «Таарат а-байт» (вторичный источник). По обычаю Марокко изначально 5 дней (рав Шауль Азриэль), а в крайней необходимости есть основание облегчить по Марану. В непроверенном методе – 5 по строгому мнению, с проверкой у раввина. Семь чистых дней начинаются на следующий день после эфсека (Шулхан арух 196:1), а твила – в ночь после седьмого (Шулхан арух 197:3).</p>' +
      '<p>Увидели кровь в течение семи дней, даже в конце седьмого, – начинайте заново с эфсек таара (Шулхан арух 196:10). Введите новую дату выше.</p></details>';
    box.innerHTML = h;
  }

  /* ---------- לוח חודשי ---------- */
  function marks() {
    var M = {};
    function put(ymd, cls, t) { (M[ymd] = M[ymd] || []).push([cls, t]); }
    function key(abs, onah) { var d = C.describe(abs, onah); return onah === 'night' ? d.ymdEve : d.ymd; }
    S.sightings.forEach(function (q) { if (!q.missed) put(key(q.abs, q.onah), 'see', 'Кровотечение' + (q.onah === 'night' ? ' ночью' : '')); });
    if (RES) C.merge(RES.onot).forEach(function (o) { put(key(o.abs, o.onah), o.doubt ? 'on dbt' : 'on', (o.type === 'or_zarua' ? 'Ор заруа' : 'Она') + (o.onah === 'night' ? ' – с вечера' : ' – днём')); });
    if (TEV) {
      put(TEV.hefsek.ymd, 'hef', 'Эфсек таара');
      for (var i = 0; i < 7; i++) put(C.describe(TEV.cleanFirst.abs + i, 'day').ymd, 'clean', 'Чистый день ' + (i + 1));
      put(TEV.tevila.ymdEve, 'tev', 'Ночь твилы – с вечера');
    }
    return M;
  }
  function renderCal() {
    var box = $('th-cal-in'); if (!box) return;
    if (calY == null) { var n = new Date(); calY = n.getFullYear(); calM = n.getMonth(); }
    var M = marks(), first = new Date(calY, calM, 1), days = new Date(calY, calM + 1, 0).getDate(), td = todayYmd();
    var GM = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
    var h1 = new H.HDate(first), h2 = new H.HDate(new Date(calY, calM, days));
    var h = '<div class="th-calbar"><button type="button" class="th-nav" id="th-prevm" aria-label="Предыдущий месяц">›</button><p><b>' + GM[calM] + ' ' + calY + '</b><small>' +
      esc(h1.renderGematriya(true).replace(/^\S+\s/, '')) + ' – ' + esc(h2.renderGematriya(true).replace(/^\S+\s/, '')) + '</small></p><button type="button" class="th-nav" id="th-nextm" aria-label="Следующий месяц">‹</button></div>' +
      '<table class="th-caltab"><caption class="sr-only">Календарь чистоты:' + GM[calM] + ' ' + calY + '</caption><thead><tr>' + ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Шаб'].map(function (d) { return '<th scope="col">' + d + '</th>'; }).join('') + '</tr></thead><tbody><tr>';
    for (var i = 0; i < first.getDay(); i++) h += '<td></td>';
    for (var d = 1; d <= days; d++) {
      var g = new Date(calY, calM, d, 12), y = C.ymd(g), hd = new H.HDate(g), mk = M[y] || [], di = C.dayInfo(hd.abs());
      var cls = [y === td ? 'th-today' : '', di.shabbat ? 'th-shab' : '', di.chag ? 'th-chag' : ''].filter(Boolean).join(' ');
      var hdTxt = hd.getDate() === 1 || d === 1 ? H.gematriya(hd.getDate()) + ' ' + monthOf(hd.renderGematriya(true)) : H.gematriya(hd.getDate());
      var hol = (di.shabbat && !di.chag ? ['Шаббат'] : []).concat(di.names);
      h += '<td class="' + cls + '"><span class="th-dn">' + d + '</span><span class="th-hd">' + esc(hdTxt) + '</span>' +
        (hol.length ? '<span class="th-hol">' + esc(hol.join(' · ')) + '</span>' : '') +
        mk.map(function (x) { return '<span class="th-mk th-' + x[0].split(' ').join(' th-') + '">' + esc(x[1]) + '</span>'; }).join('') + '</td>';
      if (g.getDay() === 6 && d < days) h += '</tr><tr>';
    }
    var end = new Date(calY, calM, days).getDay(); for (var j = end; j < 6; j++) h += '<td></td>';
    h += '</tr></tbody></table><p class="th-legend"><span class="th-mk th-see">кровотечение</span><span class="th-mk th-on">она воздержания</span><span class="th-mk th-on th-dbt">сомнение</span><span class="th-mk th-hef">эфсек</span><span class="th-mk th-clean">чистый</span><span class="th-mk th-tev">твила</span><span class="th-lg-shab">шаббат</span><span class="th-lg-chag">праздник</span></p>' +
      '<p class="th-note">Ночная она отмечена в тот день, вечером которого она начинается («с вечера»). Возле каждой григорианской даты – еврейская; праздники по обычаю Земли Израиля.</p>';
    box.innerHTML = h;
  }

  /* ---------- יומן, שיתוף, גיבוי, נעילה ---------- */
  function ics() {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim//tahara//HE', 'CALSCALE:GREGORIAN'], now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    function ev(ymd, title, desc) {
      var d = ymd.replace(/-/g, ''), a = ymd.split('-').map(Number), nx = C.ymd(new Date(a[0], a[1] - 1, a[2] + 1, 12)).replace(/-/g, '');
      L.push('BEGIN:VEVENT', 'UID:' + d + '-' + Math.random().toString(36).slice(2) + '@hakelim.com', 'DTSTAMP:' + now, 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + nx, 'SUMMARY:' + title, 'DESCRIPTION:' + desc, 'END:VEVENT');
    }
    var n = 0, today = absToday();
    if (RES) C.merge(RES.onot).forEach(function (o) { if (o.abs < today) return; var d = C.describe(o.abs, o.onah); ev(o.onah === 'night' ? d.ymdEve : d.ymd, o.onah === 'night' ? 'Она – с вечера' : 'Она – днём', (C.LABEL[o.type] || '') + (o.doubt ? ' (сомнение)' : '') + ' – ' + d.hebrew); n++; });
    if (TEV && TEV.tevila.abs >= today) { ev(TEV.hefsek.ymd, 'Эфсек', 'до захода солнца – ' + TEV.hefsek.hebrew); ev(TEV.tevila.ymdEve, 'Ночь Т', 'после выхода звёзд – ночь ' + TEV.tevila.hebrew); n += 2; }
    L.push('END:VCALENDAR');
    if (!n) { msg('Нет ближайших дат для экспорта.'); return; }
    download('tahara.ics', L.join('\r\n'), 'text/calendar;charset=utf-8'); msg('Создан файл календаря, дат в нём: ' + n + ' . Названия в календаре нейтральные.');
  }
  // תזכורות מקומיות – רק באפליקציית Google Play. הדף שולח לאפליקציה רק רשימת זמנים (מילישניות)
  // דרך קישור פנימי; האפליקציה שומרת ומתזמנת בטלפון, בלי שרת. נוסח ההתראה דיסקרטי.
  function inApp() { return document.documentElement.classList.contains('in-app'); }
  function remind(on) {
    var times = [];
    function at(ymd, h) { var a = ymd.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2], h, 0).getTime(); }
    var today = absToday();
    if (on) {
      if (RES) C.merge(RES.onot).forEach(function (o) { if (o.abs < today) return; var d = C.describe(o.abs, o.onah); times.push(o.onah === 'night' ? at(d.ymdEve, 19) : at(d.ymd, 7)); });
      if (TEV && TEV.tevila.abs >= today) { times.push(at(TEV.hefsek.ymd, 14)); times.push(at(TEV.tevila.ymdEve, 18)); }
      times = times.filter(function (t) { return t > Date.now(); });
      if (!times.length) { msg('Нет ближайших дат для напоминания.'); return; }
    }
    msg(on ? 'Включаем напоминания…' : 'Выключаем напоминания…');
    location.href = 'hakelim-tahara://remind?t=' + times.join(',');
  }
  function shareUrl() { return location.origin + '/kodesh/tahara/luach-tahara/#s=' + b64e(JSON.stringify({ preset: S.preset, custom: S.custom, city: S.city, sightings: S.sightings, status: S.status, cycle: S.cycle })); }
  function msg(t) { var m = $('th-msg'); if (m) m.textContent = t; }
  function wire() {
    ROOT.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'th-preset') {
        S.preset = t.value;
        if (t.value === 'custom' && !S.custom) S.custom = { base: 'sephardi_ovadia', over: {} };
        persist(); renderAll(); return;
      }
      if (/^th-c-/.test(t.id)) {
        if (t.id === 'th-c-base') S.custom = { base: t.value, over: {} }; else S.custom = readCustom();
        persist(); renderAll(); return;
      }
      if (t.id === 'th-city' || t.id === 'th-tcity') { S.city = t.value; persist(); onEntryIf(e); renderAll(); return; }
      if (t.name === 'th-np') { nearPick = t.value; onEntry(); return; }
      if (t.dataset && t.dataset.st) { if (t.checked) S.status[t.dataset.st] = true; else delete S.status[t.dataset.st]; persist(); renderAll(); return; }
      if (t.id === 'th-tstart') { S.cycle.start = t.value ? C.absFromYmd(t.value) : null; S.cycle.hefsek = null; persist(); renderAll(); return; }
      if (t.id === 'th-thef') { S.cycle.hefsek = t.value ? C.absFromYmd(t.value) : null; persist(); renderAll(); return; }
      if (t.id === 'th-restore' && t.files && t.files[0]) {
        var fr = new FileReader();
        fr.onload = function () {
          try { var o = JSON.parse(fr.result); if (!o || o.app !== 'kelim-tahara') throw 0; S = sanitize(o.data); persist(); renderAll(); msg('Копия восстановлена.'); }
          catch (er) { msg('Этот файл не является копией календаря чистоты.'); }
          t.value = '';
        };
        fr.readAsText(t.files[0]);
      }
    });
    ROOT.addEventListener('input', function (e) { onEntryIf(e); });
    ROOT.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      var id = t.id;
      if (id === 'th-add') return addSighting();
      if (t.dataset.del != null) {
        var i = +t.dataset.del; if (!confirm('Удалить запись?')) return;
        S.sightings.splice(i, 1); persist(); renderAll(); return;
      }
      if (t.dataset.miss) { var p = t.dataset.miss.split(':'); S.sightings.push({ abs: +p[0], onah: p[1], missed: true }); persist(); renderAll(); return; }
      if (id === 'th-prevm' || id === 'th-nextm') { calM += id === 'th-prevm' ? -1 : 1; if (calM < 0) { calM = 11; calY--; } if (calM > 11) { calM = 0; calY++; } renderCal(); return; }
      if (id === 'th-ics') return ics();
      if (id === 'th-remind-on') return remind(true);
      if (id === 'th-remind-off') return remind(false);
      if (id === 'th-print') return window.print();
      if (id === 'th-share') {
        var b = $('th-share-box'); b.hidden = !b.hidden; if (b.hidden) return;
        $('th-share-wa').href = 'https://wa.me/?text=' + encodeURIComponent('Наш календарь (открывается только у тех, у кого есть ссылка):\n' + shareUrl()); return;
      }
      if (id === 'th-share-copy') { navigator.clipboard.writeText(shareUrl()).then(function () { msg('Ссылка скопирована. Отправляйте только мужу.'); }, function () { msg('Не удалось скопировать.'); }); return; }
      if (id === 'th-lockb') { var lb = $('th-lock-box'); lb.hidden = !lb.hidden; $('th-code-off').hidden = !Store.key; $('th-code-l').textContent = Store.key ? 'Новый код вместо существующего' : 'Новый код блокировки (от 4 цифр)'; return; }
      if (id === 'th-code-ok') {
        var c = $('th-code').value; if (c.length < 4) { msg('Код слишком короткий – минимум 4 цифры.'); return; }
        Store.setLock(c, S).then(function () { $('th-code').value = ''; $('th-lock-box').hidden = true; msg('Сохранено. Теперь данные зашифрованы, и при следующем входе потребуется код.'); }); return;
      }
      if (id === 'th-code-off') { Store.removeLock(S).then(function () { $('th-lock-box').hidden = true; msg('Код убран.'); }); return; }
      if (id === 'th-backup') {
        download('tahara-gibui-' + todayYmd() + '.json', JSON.stringify({ app: 'kelim-tahara', v: 1, saved: todayYmd(), data: S }, null, 1), 'application/json');
        msg('Файл копии создан. Он не зашифрован – храните его в личном месте.'); return;
      }
      if (id === 'th-wipe') {
        if (!confirm('Удалить все данные из этого телефона? Отменить нельзя.')) return;
        Store.clear(); S = blank(); mount(ROOT); msg('Всё удалено.'); return;
      }
      if (id === 'th-keep') { if (!confirm('Сохранить этот календарь у себя? Он заменит то, что сохранено у вас сейчас.')) return; VIEW = false; history.replaceState(null, '', location.pathname); persist(); mount(ROOT); return; }
      if (id === 'th-leave') { VIEW = false; history.replaceState(null, '', location.pathname); start(ROOT); return; }
    });
  }
  function onEntryIf(e) { if ($('th-date') && e && e.target && (/^th-(date|time|city|end|netz)$/.test(e.target.id) || e.target.name === 'th-nt')) onEntry(e); }

  function renderAll() {
    syncMethod();
    if (!preset()) return;
    if ($('th-city')) $('th-city').value = S.city;
    if ($('th-tcity')) $('th-tcity').value = S.city;
    ROOT.querySelectorAll('[data-st]').forEach(function (c) { c.checked = !!S.status[c.dataset.st]; c.disabled = VIEW; });
    compute();
    renderList();
    if ($('th-date')) { $('th-date').max = todayYmd(); if (!$('th-date').value) $('th-date').value = todayYmd(); onEntry(); }
    renderRes(); renderTev(); renderCal();
    if (VIEW) ROOT.querySelectorAll('#th-entry form, #th-tev form, #th-data .share-row button:not(#th-ics):not(#th-print)').forEach(function (x) { x.hidden = true; });
  }
  function mount(root) { ROOT = root; root.innerHTML = shell(); renderAll(); }
  function start(root) {
    ROOT = root;
    var hs = location.hash.match(/^#s=([\w-]+)/);
    if (hs) { try { S = sanitize(JSON.parse(b64d(hs[1]))); VIEW = true; mount(root); return; } catch (e) {} }
    if (Store.encrypted() && !Store.key) {
      root.innerHTML = '<form class="k-form th-box th-lock" novalidate onsubmit="return false"><h2 class="th-h">Календарь заблокирован</h2><div class="field"><label for="th-un">Код блокировки</label><input id="th-un" type="password" inputmode="numeric" autocomplete="current-password"></div>' +
        '<div class="share-row"><button class="btn btn-gold" type="submit" id="th-un-ok">Открыть</button><button class="btn btn-line btn-sm th-danger" type="button" id="th-un-wipe">Забыла – удалить всё</button></div><p class="th-msg" id="th-un-msg" role="status"></p></form>';
      $('th-un-ok').onclick = function () {
        Store.unlock($('th-un').value).then(function (d) { if (!d) { $('th-un-msg').textContent = 'Неверный код.'; return; } S = sanitize(d); mount(root); });
      };
      $('th-un-wipe').onclick = function () { if (confirm('Удалить все данные? Отменить нельзя.')) { Store.clear(); S = blank(); mount(root); } };
      return;
    }
    S = sanitize(Store.load()); mount(root);
  }
  function init() {
    H = window.hebcal; C = window.TaharaCore;
    var roots = document.querySelectorAll('[data-th-app]');
    if (!roots.length) return;
    if (!H || !C) { roots.forEach(function (r) { r.innerHTML = '<p class="th-empty">Калькулятор не загрузился. Обновите страницу.</p>'; }); return; }
    Object.keys(EXTRA_RAV).forEach(function (k) { if (!C.RAV[k]) C.RAV[k] = EXTRA_RAV[k]; });
    MODE = roots[0].getAttribute('data-th-app') || 'full';
    wire.call(null, ROOT = roots[0]);
    start(roots[0]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}());
