/* מוצאים קבוצה – שאלון התאמה לקבוצות ווטסאפ. הרעיון באדיבות אהרן גרינברג.
   ההתאמה מחושבת כאן בדפדפן: התשובות לשאלון לא נשלחות לשום שרת. לשרת נשלחת רק בקשה לקישור של קבוצה אחת. */
(function (root) {
  'use strict';
  var API = 'https://kelim-kvutzot.gilad4049.workers.dev';
  var OPPOSITE = { 'נשים בלבד': 'גברים בלבד', 'גברים בלבד': 'נשים בלבד' };
  var KINDS = ['שקטה – רק הודעות חשובות', 'שיחה רגועה', 'שיחה ערה'];
  var SAVE_KEY = 'kv-saved-v1', NEW_DAYS = 21;
  function isNew(g, now) { return !!g.since && ((now || Date.now()) - Date.parse(g.since)) / 864e5 <= NEW_DAYS; }
  /* חיפוש שמור: קבוצות מתאימות שעוד לא הוצגו בטלפון הזה */
  function fresh(saved, groups) {
    if (!saved || !saved.a) return [];
    var seen = saved.seen || [];
    return top(saved.a, groups, 50).filter(function (x) { return seen.indexOf(x.g.id) < 0; });
  }

  /* ניקוד: תחום עניין 30 (עד 60), אזור 25 (קבוצה ארצית 15), גיל 15 (קבוצה לכל הגילאים 10), כל "חשוב לי" 20.
     בלי אף תחום משותף ובלי אף "חשוב לי" משותף – לא מתאים. */
  function score(a, g) {
    var why = [], s = 0, i;
    var ints = (g.interests || []).filter(function (x) { return (a.interests || []).indexOf(x) >= 0; });
    var tags = (g.tags || []).filter(function (x) { return (a.tags || []).indexOf(x) >= 0; });
    for (i = 0; i < (a.tags || []).length; i++) if (OPPOSITE[a.tags[i]] && (g.tags || []).indexOf(OPPOSITE[a.tags[i]]) >= 0) return { score: 0, why: [] };
    if (!ints.length && !tags.length) return { score: 0, why: [] };
    if (ints.length) { s += Math.min(60, ints.length * 30); why.push('Общая тема: ' + ints.join(', ')); }
    if (tags.length) { s += tags.length * 20; why.push('Группа для: ' + tags.join(', ')); }
    if (a.region && g.region === a.region && a.region !== 'כל הארץ') { s += 25; why.push('В вашем районе: ' + g.region); }
    else if (g.region === 'כל הארץ') { s += 15; why.push('Общеизраильская группа – открыта для любого района'); }
    else if (a.region === 'כל הארץ') { s += 10; }
    if (a.age && (g.ages || []).indexOf(a.age) >= 0) { s += 15; why.push('Подходит для возраста ' + a.age); }
    else if (!(g.ages || []).length) { s += 10; why.push('Для любого возраста'); }
    else if (a.age) s -= 10;
    if (a.kind && g.kind) {   // סגנון: שקטה / רגועה / ערה. מי שמבקש שקט לא מקבל קבוצה ערה למעלה
      var K = KINDS.indexOf(a.kind), G2 = KINDS.indexOf(g.kind);
      if (K >= 0 && G2 >= 0) { if (K === G2) { s += 12; why.push('В желаемом стиле: ' + g.kind); } else s -= 8 * Math.abs(K - G2); }
    }
    if (g.ver) { s += VER_BONUS; why.push('Подтверждённая группа организации ' + g.ver); }   // בונוס קטן: לא עוקף התאמה טובה יותר
    return { score: Math.max(1, s), why: why };
  }
  var VER_BONUS = 8;
  /* ארגונים שותפים: מכל הקבוצות המאומתות, ארגון אחד בשורה עם מספר הקבוצות שלו */
  function partners(groups) {
    var m = {}, out = [];
    (groups || []).forEach(function (g) {
      if (!g.ver) return;
      if (!m[g.ver]) { m[g.ver] = { org: g.ver, url: g.verUrl || '', n: 0 }; out.push(m[g.ver]); }
      m[g.ver].n++; if (!m[g.ver].url && g.verUrl) m[g.ver].url = g.verUrl;
    });
    return out.sort(function (a, b) { return b.n - a.n || (a.org < b.org ? -1 : 1); });
  }
  function top(a, groups, n) {
    return groups.map(function (g) { var r = score(a, g); return { g: g, score: r.score, why: r.why }; })
      .filter(function (x) { return x.score > 0; })
      .sort(function (x, y) { return y.score - x.score || (x.g.name < y.g.name ? -1 : 1); })
      .slice(0, n || 3);
  }
  root.KvutzotMatch = { score: score, top: top, fresh: fresh, isNew: isNew, partners: partners, KINDS: KINDS, VER_BONUS: VER_BONUS };
  if (typeof module === 'object' && module.exports) { module.exports = root.KvutzotMatch; return; }
  if (typeof document === 'undefined') return;

  /* ---------- ממשק ---------- */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  function used(how) { if (window.toolUsed) window.toolUsed('kehila_kvutzot', { how: how }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function post(path, data) {
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { j._s = r.status; return j; }); });
  }
  var META = null, GROUPS = null;
  function load() {
    if (GROUPS) return Promise.resolve();
    return Promise.all([
      fetch(API + '/meta').then(function (r) { return r.json(); }),
      fetch(API + '/groups').then(function (r) { return r.json(); })
    ]).then(function (x) { META = x[0]; GROUPS = x[1].items || []; });
  }
  function chips(box, list, name) {
    box.innerHTML = list.map(function (v, i) {
      return '<label class="kv-chip"><input type="checkbox" name="' + name + '" value="' + esc(v) + '"><span>' + esc(v) + '</span></label>';
    }).join('');
  }
  function opts(sel, list, first) {
    sel.innerHTML = (first ? '<option value="">' + first + '</option>' : '') + list.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('');
  }
  function vals(form, name) { return $$('input[name="' + name + '"]:checked', form).map(function (x) { return x.value; }); }

  function answers(f) { return { interests: vals(f, 'int'), tags: vals(f, 'tag'), region: f.region.value, age: f.age.value, kind: f.kind ? f.kind.value : '' }; }
  function lsGet() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { return null; } }
  function lsSet(v) { try { if (v) localStorage.setItem(SAVE_KEY, JSON.stringify(v)); else localStorage.removeItem(SAVE_KEY); return true; } catch (e) { return false; } }
  function ids(a) { return top(a, GROUPS, 50).map(function (x) { return x.g.id; }); }
  function setForm(f, a) {
    $$('input[name="int"],input[name="tag"]', f).forEach(function (x) { x.checked = (a[x.name === 'int' ? 'interests' : 'tags'] || []).indexOf(x.value) >= 0; });
    f.region.value = a.region || ''; f.age.value = a.age || ''; if (f.kind) f.kind.value = a.kind || '';
  }
  var PAGE_URL = 'https://hakelim.com/kelim/kehila/kvutzot-whatsapp/';
  function card(x, note) {
    var g = x.g;
    var share = 'Нашлась группа WhatsApp, которая может тебе подойти: "' + g.name + '"\n' + PAGE_URL + '#g=' + g.id;
    return '<article class="kv-card" data-id="' + esc(g.id) + '">' + (note ? '<p class="kv-note">' + esc(note) + '</p>' : '') +
      '<h3>' + esc(g.name) + (isNew(g) ? ' <span class="kv-new">новая</span>' : '') + '</h3>' +
      (g.ver ? '<p class="kv-ver"><span class="kv-ver-tag">✓ Подтверждённая группа</span> организации ' + esc(g.ver) + '</p>' : '') +
      '<p class="kv-desc">' + esc(g.desc) + '</p>' +
      (g.kind ? '<p class="kv-kind">Стиль: ' + esc(g.kind) + '</p>' : '') +
      (x.why && x.why.length ? '<p class="kv-why"><b>Почему подходит:</b> ' + esc(x.why.join(' · ')) + '</p>' : '') +
      '<div class="kv-act"><button class="btn btn-gold" type="button" data-kv-link>Получить ссылку для вступления</button>' +
      '<a class="kv-share" href="https://wa.me/?text=' + encodeURIComponent(share) + '" target="_blank" rel="noopener" data-kv-share>Отправить другу</a>' +
      '<button class="kv-rep" type="button" data-kv-rep>Пожаловаться на группу</button></div><p class="kv-msg" role="status"></p></article>';
  }
  function speakable() { return 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'; }
  var SPEAK_LBL = '🔊 Прочитать мне результаты вслух';
  function readAloud(btn) {
    var ss = window.speechSynthesis;
    if (ss.speaking) { ss.cancel(); btn.textContent = SPEAK_LBL; return; }
    var txt = $$('[data-kv-res] .kv-count, [data-kv-res] .kv-card h3, [data-kv-res] .kv-desc, [data-kv-res] .kv-why').map(function (el) { return el.textContent; }).join('. ');
    var u = new SpeechSynthesisUtterance(txt); u.lang = 'ru-RU'; u.rate = 0.9;
    var he = ss.getVoices().filter(function (v) { return /^(he|iw)/i.test(v.lang); })[0]; if (he) u.voice = he;
    u.onend = function () { btn.textContent = SPEAK_LBL; };
    ss.speak(u); btn.textContent = '⏹ Остановить чтение'; used('speak');
  }

  function render(a) {
    var out = $('[data-kv-res]'), list = top(a, GROUPS, 3);
    if (!list.length) {
      out.innerHTML = '<div class="kv-empty"><p><b>Пока нет группы, которая подходит точно.</b> База только началась, и каждую группу проверяют перед публикацией.</p>' +
        '<p>Можно сообщить, что вы ищете такую группу. Без имени и телефона – мы только считаем, сколько людей этого хотят. Когда наберётся достаточно, мы поищем или откроем группу.</p>' +
        '<button class="btn btn-gold" type="button" data-kv-want>Я хочу такую группу</button><p class="kv-msg" data-kv-want-msg role="status"></p></div>';
      return;
    }
    out.innerHTML = '<p class="kv-count">' + (list.length === 1 ? 'Нашлась одна подходящая группа:' : (list.length === 2 ? 'две' : 'три') + ' самые подходящие вам группы:') + '</p>' +
      (speakable() ? '<p class="kv-tts"><button class="kv-link" type="button" data-kv-speak>' + SPEAK_LBL + '</button></p>' : '') +
      list.map(function (x) { return card(x); }).join('') +
      '<p class="kv-more">Не то, что искали? <button class="kv-link" type="button" data-kv-want>Сообщите, что ищете другую группу</button></p><p class="kv-msg" data-kv-want-msg role="status"></p>';
  }

  function drawPartners() {
    var box = $('[data-kv-partners]'); if (!box) return;
    var list = partners(GROUPS);
    box.innerHTML = list.length
      ? '<ul class="kv-partners">' + list.map(function (p) {
          var name = p.url ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener nofollow">' + esc(p.org) + '</a>' : esc(p.org);
          return '<li><span class="kv-ver-tag">✓</span> ' + name + ' <small>· ' + (p.n === 1 ? 'одна группа' : p.n + ' групп(ы)') + '</small></li>';
        }).join('') + '</ul>'
      : '<p class="kv-hint">Организаций-партнёров пока нет. Первые присоединившиеся появятся здесь.</p>';
  }
  function bars(weeks) {
    var max = Math.max.apply(null, weeks.map(function (w) { return w.n; }).concat([1]));
    return '<ul class="kv-bars">' + weeks.map(function (w, i) {
      var d = w.w.split('-');
      return '<li><span>' + (i === weeks.length - 1 ? 'На этой неделе' : +d[2] + '.' + +d[1]) + '</span><i style="width:' + Math.round(w.n / max * 100) + '%"></i><b>' + w.n + '</b></li>';
    }).join('') + '</ul>';
  }

  function init() {
    var f = $('[data-kv-form]'); if (!f) return;
    var reg = $('[data-kv-add]');
    load().then(function () {
      chips($('[data-kv-int]'), META.interests, 'int'); chips($('[data-kv-tag]'), META.tags, 'tag');
      opts(f.region, META.regions, 'Любой район'); opts(f.age, META.ages, 'Неважно');
      if (reg) {
        chips($('[data-kv-aint]'), META.interests, 'aint'); chips($('[data-kv-atag]'), META.tags, 'atag'); chips($('[data-kv-aage]'), META.ages, 'aage');
        opts(reg.region, META.regions);
      }
      drawPartners();
      if (f.kind) opts(f.kind, META.kinds || KINDS, 'Неважно');
      if (reg && reg.kind) opts(reg.kind, META.kinds || KINDS, 'Не знаю');
      var out = $('[data-kv-res]'), hm = /[#&]g=([a-z0-9]{4,20})/.exec(location.hash), saved = lsGet();
      var shared = hm && GROUPS.filter(function (g) { return g.id === hm[1]; })[0];
      if (shared) {   // חבר שלח קבוצה
        out.innerHTML = card({ g: shared, why: [] }, 'Друг прислал вам эту группу. Хотите увидеть другие? Ответьте на опрос.');
        used('shared_open');
        setTimeout(function () { out.scrollIntoView({ block: 'start' }); }, 50);
      } else if (hm) {
        out.innerHTML = '<p class="kv-err">Группы, которую вам прислали, уже нет в базе. Найдите другую с помощью опроса.</p>';
      } else if (saved && saved.a) {   // חיפוש שמור בטלפון הזה
        setForm(f, saved.a); if (f.save) f.save.checked = true;
        var nw = fresh(saved, GROUPS);
        render(saved.a);
        var forget = ' <button class="kv-link" type="button" data-kv-forget>Удалить сохранённый поиск</button>';
        out.insertAdjacentHTML('afterbegin', nw.length
          ? '<p class="kv-saved-msg"><b>🔔 ' + (nw.length === 1 ? 'Добавилась новая подходящая группа' : 'Добавилось ' + nw.length + ' новых подходящих групп') + ' по вашему сохранённому поиску.</b>' + forget + '</p>'
          : '<p class="kv-demo">Это результаты поиска, сохранённого в этом телефоне. С прошлого визита новых групп не появилось.' + forget + '</p>');
        saved.seen = ids(saved.a); lsSet(saved);
        if (nw.length) used('saved_new');
      } else {
        // דוגמה מלאה בכניסה הראשונה
        var ex = $('input[name="int"][value="ספורט והליכה"]', f); if (ex) ex.checked = true;
        f.region.value = 'ירושלים והסביבה';
        render(answers(f));
        out.insertAdjacentHTML('afterbegin', '<p class="kv-demo">Это пример: мы выбрали «спорт и прогулки» и район Иерусалима. Измените выбор и нажмите снова.</p>');
      }
    }).catch(function () {
      $('[data-kv-res]').innerHTML = '<p class="kv-err">Не удалось загрузить список групп. Проверьте подключение к интернету и обновите страницу.</p>';
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = answers(f);
      if (!a.interests.length && !a.tags.length) { $('[data-kv-res]').innerHTML = '<p class="kv-err">Выберите хотя бы один интерес.</p>'; return; }
      render(a); used('match');
      if (f.save) {
        if (f.save.checked) { if (lsSet({ a: a, seen: ids(a), at: Date.now() })) used('save'); }
        else lsSet(null);
      }
      $('[data-kv-res]').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.addEventListener('click', function (e) {
      var t = e.target, card = t.closest && t.closest('.kv-card');
      if (t.matches('[data-kv-link]') && card) {
        t.disabled = true;
        post('/link', { id: card.getAttribute('data-id') }).then(function (j) {
          var m = $('.kv-msg', card);
          if (j.link) {
            t.outerHTML = '<a class="btn btn-gold" href="' + esc(j.link) + '" target="_blank" rel="noopener nofollow">Вступить в WhatsApp</a>';
            m.innerHTML = 'Перед вступлением: прочитайте правила безопасности ниже. Если в группе что-то не так – выйдите и пожалуйтесь.' +
              ' <button class="kv-link" type="button" data-kv-broken>Ссылка не работает?</button>';
            used('link');
          } else { m.textContent = j.error || 'Что-то пошло не так. Попробуйте ещё раз.'; t.disabled = false; }
        }).catch(function () { $('.kv-msg', card).textContent = 'Нет связи. Попробуйте ещё раз.'; t.disabled = false; });
      }
      if (t.matches('[data-kv-broken]') && card) {
        t.disabled = true;
        post('/broken', { id: card.getAttribute('data-id') }).then(function () {
          t.outerHTML = '<span class="kv-ok">Спасибо. Мы попросим у администратора новую ссылку. Пока можно попробовать другую группу.</span>'; used('broken');
        }).catch(function () { t.disabled = false; });
      }
      if (t.matches('[data-kv-speak]')) readAloud(t);
      if (t.matches('[data-kv-share]')) used('share');
      if (t.matches('[data-kv-forget]')) { lsSet(null); if (f.save) f.save.checked = false; t.parentNode.textContent = 'Сохранённый поиск удалён из телефона.'; }
      if (t.matches('[data-kv-rep]') && card) {
        var why = window.prompt('Что не так с группой? (необязательно)') ;
        if (why === null) return;
        post('/report', { id: card.getAttribute('data-id'), why: why }).then(function () {
          $('.kv-msg', card).textContent = 'Спасибо. Жалоба принята. Группа, на которую пожаловались дважды, скрывается до нашей проверки.'; t.disabled = true; used('report');
        });
      }
      if (t.matches('[data-kv-want]')) {
        var a = answers(f), msg = $('[data-kv-want-msg]');
        if (!a.interests.length && !a.tags.length) { msg.textContent = 'Сначала выберите в опросе интерес.'; return; }
        t.disabled = true;
        var wl = a.interests.length ? a.interests.slice(0, 3) : [''];
        Promise.all(wl.map(function (it) { return post('/want', { interest: it, region: a.region, age: a.age, tag: a.tags[0] || '' }); })).then(function (all) {
          var j = all.filter(function (x) { return x.n; }).sort(function (x, y) { return y.n - x.n; })[0] || all[0];
          msg.textContent = j.error ? j.error : 'Записано. Спасибо! ' + (j.n > 1 ? 'Ещё ' + (j.n - 1) + ' чел. просили такую группу.' : 'Вы первые, кто попросил такую группу.');
          used('want');
        }).catch(function () { msg.textContent = 'Нет связи. Попробуйте ещё раз.'; t.disabled = false; });
      }
    });

    if (reg) reg.addEventListener('submit', function (e) {
      e.preventDefault();
      var r = $('.res', reg);
      var data = { name: reg.gname.value, desc: reg.gdesc.value, link: reg.glink.value.trim(), region: reg.region.value,
        interests: vals(reg, 'aint'), ages: vals(reg, 'aage'), tags: vals(reg, 'atag'), kind: reg.kind ? reg.kind.value : '', ok18: reg.ok18.checked, hp: reg._honey.value };
      r.textContent = 'Отправка...';
      post('/add', data).then(function (j) {
        if (j.error) { r.textContent = j.error; return; }
        reg.reset();
        r.innerHTML = '<b>Группа принята и ждёт одобрения.</b> После проверки она появится в подборе.<br>Сохраните код управления – с ним можно убрать группу когда угодно:<br><code class="kv-code" dir="ltr">' + esc(j.id) + ' / ' + esc(j.key) + '</code>';
        used('add');
      }).catch(function () { r.textContent = 'Нет связи. Попробуйте ещё раз.'; });
    });

    var rl = $('[data-kv-relink]');
    if (rl) rl.addEventListener('submit', function (e) {
      e.preventDefault();
      var parts = rl.code.value.split('/').map(function (s) { return s.trim(); }), r = $('.res', rl);
      r.textContent = 'Отправка...';
      post('/relink', { id: parts[0], key: parts[1], link: rl.nlink.value.trim() }).then(function (j) {
        r.textContent = j.ok ? (j.st === 'live' ? 'Ссылка заменена, и группа снова в подборе.' : 'Ссылка заменена.') : (j.error || 'Не получилось.');
        if (j.ok) used('relink');
      }).catch(function () { r.textContent = 'Нет связи. Попробуйте ещё раз.'; });
    });
    var stt = $('[data-kv-stats]');
    if (stt) stt.addEventListener('submit', function (e) {
      e.preventDefault();
      var parts = stt.code.value.split('/').map(function (s) { return s.trim(); }), r = $('.res', stt);
      r.textContent = 'Проверяем...';
      post('/stats', { id: parts[0], key: parts[1] }).then(function (j) {
        if (j.error) { r.textContent = j.error; return; }
        var ST = { live: 'Есть в подборе', pending: 'Ждёт проверки', hidden: 'Временно скрыта', rejected: 'Не одобрена' };
        r.innerHTML = '<b>' + esc(j.name) + '</b> · ' + (ST[j.st] || '') + (j.ver ? ' · ✓ подтверждена' : '') + '<br>' +
          'На этой неделе запросили ссылку для вступления: <b>' + j.week + '</b> · на прошлой неделе: <b>' + j.prev + '</b> · за последние восемь недель: <b>' + j.total + '</b>' +
          bars(j.weeks) + '<span class="kv-hint">Каждого человека считаем один раз в день. Мы не знаем, кто запрашивал и вступил ли он в итоге.</span>';
        used('stats');
      }).catch(function () { r.textContent = 'Нет связи. Попробуйте ещё раз.'; });
    });
    var rm = $('[data-kv-rm]');
    if (rm) rm.addEventListener('submit', function (e) {
      e.preventDefault();
      var parts = rm.code.value.split('/').map(function (s) { return s.trim(); }), r = $('.res', rm);
      post('/remove', { id: parts[0], key: parts[1] }).then(function (j) { r.textContent = j.ok ? 'Группа удалена.' : (j.error || 'Не получилось.'); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}(typeof window !== 'undefined' ? window : globalThis));
