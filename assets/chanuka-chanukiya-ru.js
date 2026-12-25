// חנוכייה משותפת בקישור: פותחים חנוכייה (לעילוי נשמה, לרפואה, של קהילה...), שולחים קישור,
// וכל מי שנכנס מדליק נר עם הקדשה. השרת: tools/chanuka-worker (Cloudflare, נמחק לבד אחרי 90 יום).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('chk-app')) return;
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? 'http://127.0.0.1:8789' : 'https://kodesh-chanuka.gilad4049.workers.dev';
  var VER = 1;   // גרסת השרת: הבקשות מופיעות רק משרת v2 ומעלה
  // בקשות מתחת לחנוכייה: [עם שם, בלי שם]
  var KIND = {
    refua: ['Для выздоровления:', 'О полном выздоровлении'], zivug: ['О достойной паре для:', 'О достойной паре'], parnasa: ['О хорошем заработке для:', 'О хорошем заработке'],
    banim: ['О здоровом потомстве для:', 'О здоровом потомстве'], shalom: ['О мире в доме для:', 'О мире в доме'], yeshua: ['О спасении для:', 'О спасении'],
    hatzlacha: ['Об успехе для:', 'Об успехе'], other: ['Просьба за:', 'Просьба']
  };
  // שם ה' נכתב ה׳; מילים פוגעניות ופרטי קשר נחסמים (אותה רשימה כמו בשרת)
  function holyName(s) { return s.replace(/י[\s'"׳״-]*ה[\s'"׳״-]*ו[\s'"׳״-]*ה/g, 'ה׳').replace(/אלוהים/g, 'אלוקים'); }
  var BAD_SUB = ['שרמוט', 'זונה', 'כוסאמ', 'כוס אמ', 'כוסעמ', 'מניאק', 'קוקסינ', 'בןזונה', 'ימח שמ', 'מוות ל', 'שימות', 'שתמות', 'נאצי', 'fuck', 'shit', 'bitch', 'cunt', 'porn', 'dick', 'whore', 'slut', 'nigg', 'פורנו', 'סקס'];
  var BAD_WORD = /(^|[^א-ת])[והשלבכמ]?(זין|חרא|זבל|דפוק|מפגר|אידיוט|טמבל|כלב|חזיר|לעזאזל|תמות)([^א-ת]|$)/;
  function badWords(s) { var t = s.toLowerCase(); return BAD_SUB.some(function (w) { return t.indexOf(w) >= 0; }) || BAD_WORD.test(t); }
  function contactInfo(s) { return /\d[\d\s-]{6,}\d/.test(s) || /https?:|www\.|\.com|\.co\.il|@/i.test(s); }
  function reqTitle(k, who) { var a = KIND[k] || KIND.other; return who ? (/(^|\s)ל$/.test(a[0]) ? a[0] + who : a[0] + ' ' + who) : a[1]; }
  var PHR = { niftar: 'в память о:', refua: 'о выздоровлении:', hatzlacha: 'об успехе:', zivug: 'о достойной паре для:', zchut: 'в заслугу:' };
  var store = {
    get: function (k) { try { return localStorage.getItem('chk-' + k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('chk-' + k, v); } catch (e) {} }
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tok() { var t = store.get('t'); if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('t', t); } return t; }
  function api(path, body) {
    return fetch(API + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'Ошибка'); return d; }); });
  }
  function ded(p, pt, who) {
    if (!who) return '';
    var ph = p === 'other' ? pt : PHR[p] || '';
    return ph ? (/(^|\s)ל$/.test(ph) ? ph + who : ph + ' ' + who) : who;
  }
  function title(m) {
    if (m.p === 'kehila') return m.n;
    return 'Ханукия ' + ded(m.p, m.pt, m.n + (m.par ? ' ' + m.bb + ' ' + m.par : ''));
  }
  function menorah(n) {
    var lit = Math.min(8, n), h = '<div class="cn-menorah" aria-hidden="true">';
    for (var i = 1; i <= 8; i++) h += '<span class="c' + (i <= lit ? ' lit' : '') + '"></span>' + (i === 4 ? '<span class="c sh lit"></span>' : '');
    return h + '</div>';
  }
  function purposeFields(pre) {
    return '<div class="field"><label for="' + pre + '-p">Посвящение</label><select id="' + pre + '-p">' +
      (pre === 'nw' ? '<option value="kehila">Ханукия общины / семьи / группы</option>' : '<option value="">Без посвящения, только зажечь</option>') +
      '<option value="niftar">В память о</option><option value="refua">О выздоровлении</option><option value="hatzlacha">Об успехе</option><option value="zivug">О достойной паре для</option><option value="zchut">В заслугу</option><option value="other">Другое (написать)</option></select></div>' +
      '<div class="field" id="' + pre + '-pt-w" hidden><label for="' + pre + '-pt">Текст посвящения</label><input id="' + pre + '-pt" maxlength="30" placeholder="за мир для солдат и"></div>' +
      '<div class="chk-row" id="' + pre + '-who"><div class="field"><label for="' + pre + '-n" id="' + pre + '-n-l">Имя</label><input id="' + pre + '-n" maxlength="50"></div>' +
      '<div class="field chk-bb" id="' + pre + '-bb-w"><label for="' + pre + '-bb">Сын / дочь</label><select id="' + pre + '-bb"><option value="בן">сын</option><option value="בת">дочь</option></select></div>' +
      '<div class="field" id="' + pre + '-par-w"><label for="' + pre + '-par">Имя матери / отца <span class="opt">(не обязательно)</span></label><input id="' + pre + '-par" maxlength="40"></div></div>';
  }
  function wirePurpose(pre) {
    function upd() {
      var p = $(pre + '-p').value;
      $(pre + '-pt-w').hidden = p !== 'other';
      $(pre + '-who').hidden = pre !== 'nw' && !p;
      var kehila = p === 'kehila';
      $(pre + '-bb-w').hidden = kehila; $(pre + '-par-w').hidden = kehila;
      $(pre + '-n-l').textContent = kehila ? 'Название ханукии' : 'Имя';
      $(pre + '-n').placeholder = kehila ? 'Ханукия синагоги «Оэль Моше»' : '';
    }
    $(pre + '-p').onchange = upd; upd();
  }

  // ---------- פתיחת חנוכייה ----------
  function newForm() {
    var mine = []; try { mine = JSON.parse(store.get('mine') || '[]'); } catch (e) {}
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(3) + '<h2>Открыть общую ханукию</h2><p class="cn-sm">Заполните данные, получите ссылку и отправьте семье и друзьям. Каждый, кто зайдёт, зажжёт свечу.</p></div>' +
      '<form class="k-form chk-form" id="nw" novalidate>' + purposeFields('nw') +
      '<div class="field"><label for="nw-x">Несколько слов <span class="opt">(не обязательно)</span></label><textarea id="nw-x" rows="2" maxlength="200" placeholder="Папа любил Хануку. Зажжём вместе в его память."></textarea></div>' +
      '<div class="field"><label for="nw-cr">Кто открывает <span class="opt">(не обязательно)</span></label><input id="nw-cr" maxlength="40" placeholder="Семья Коэн"></div>' +
      '<button class="btn btn-gold" type="submit">Открыть ханукию</button><p class="chk-err" id="nw-err" role="alert"></p></form>' +
      '<p class="cn-note">Хотите только зажечь свечу? <a href="?h=kn7cgpdj">Зажгите в ханукии Кли Кодеш, открытой для всех</a>.</p>' +
      (mine.length ? '<h3 class="chk-h3">Ханукии, открытые мной на этом телефоне</h3><ul class="chk-mine">' + mine.map(function (x) { return '<li><a href="?h=' + esc(x[0]) + '">' + esc(x[1]) + '</a></li>'; }).join('') + '</ul>' : '');
    wirePurpose('nw');
    $('nw').onsubmit = function (e) {
      e.preventDefault();
      var m = { p: $('nw-p').value, pt: $('nw-pt').value, n: $('nw-n').value.trim(), bb: $('nw-bb').value, par: $('nw-par').value, x: $('nw-x').value, cr: $('nw-cr').value };
      if (!m.n) { $('nw-err').textContent = m.p === 'kehila' ? 'Напишите название ханукии.' : 'Напишите имя.'; return; }
      $('nw-err').textContent = 'Открываем…';
      api('/h', { m: m }).then(function (d) {
        store.set('a-' + d.id, d.a);
        mine.unshift([d.id, title(m)]); store.set('mine', JSON.stringify(mine.slice(0, 20)));
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'add' });
        location.href = '?h=' + d.id + '&new=1';
      }).catch(function (er) { $('nw-err').textContent = er.message; });
    };
  }

  // ---------- חנוכייה פתוחה ----------
  var H = null, ADMIN = null;
  function show(id) {
    // קישור ניהול (#a=...) – שומר את המפתח בטלפון הזה ומוחק אותו מהכתובת
    var ha = /#a=([a-z0-9]{14})$/.exec(location.hash);
    if (ha) { store.set('a-' + id, ha[1]); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    ADMIN = store.get('a-' + id);
    $('chk-app').innerHTML = '<p class="cn-sm">Загружаем ханукию…</p>';
    api('/h/' + id).then(function (s) { H = s; draw(); }).catch(function (er) {
      $('chk-app').innerHTML = '<div class="cn-box"><p>' + esc(er.message) + '</p><a class="btn btn-gold" href="./">Открыть новую ханукию</a></div>';
    });
  }
  function shareUrl() { return (LOCAL ? location.origin + location.pathname + '?h=' : API + '/j/') + H.id; }
  function draw() {
    var m = H.m, isNew = /[?&]new=1/.test(location.search);
    var f = m.bb === 'בת', TO = { niftar: f ? ' в память о ней' : ' в память о нём', refua: f ? ' о её выздоровлении' : ' о его выздоровлении', hatzlacha: f ? ' о её успехе' : ' о его успехе', zchut: f ? ' в её заслугу' : ' в его заслугу' };
    var wa = title(m) + ' 🕎\n' + (m.x ? m.x + '\n' : '') + 'Заходите и зажгите свечу' + (TO[m.p] || '') + ' — каждая свеча добавляет света:\n' + shareUrl();
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(H.n) +
      '<h2>' + esc(title(m)) + '</h2>' + (m.x ? '<p class="cn-sm">' + esc(m.x) + '</p>' : '') +
      '<p class="chk-cnt"><b>' + H.n + '</b> ' + (H.n === 1 ? 'свеча зажжена' : 'свечей зажжено') + '</p>' + (m.cr ? '<p class="cn-sm">Открыл(а): ' + esc(m.cr) + '</p>' : '') + '</div>' +
      (isNew ? '<p class="cn-note">Ханукия открыта! Теперь отправьте ссылку семье и друзьям.' + (ADMIN ? ' Управлять ханукией можно только с этого телефона.' : '') + '</p>' : '') +
      '<div class="actions"><a class="btn btn-gold" id="chk-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(wa) + '"><svg class="ic"><use href="#wa"/></svg> Отправить ссылку</a>' +
      '<button class="btn btn-line" type="button" id="chk-copy">Копировать ссылку</button></div>' +
      '<form class="k-form chk-form" id="lt" novalidate><h3 class="chk-h3">Зажечь свечу</h3>' +
      '<div class="field"><label for="lt-w">Ваше имя <span class="opt">(не обязательно)</span></label><input id="lt-w" maxlength="40" value="' + esc(store.get('w') || '') + '"></div>' +
      purposeFields('lt') +
      '<div class="field"><label for="lt-x">Короткое благословение <span class="opt">(не обязательно)</span></label><input id="lt-x" maxlength="100" placeholder="Пусть будет много света"></div>' +
      '<button class="btn btn-gold" type="submit">🕯️ Зажечь свечу</button><p class="chk-err" id="lt-err" role="alert"></p></form>' +
      (VER >= 2 ? bakashot() : '') +
      '<h3 class="chk-h3">Зажжённые свечи</h3><div class="chk-wall" id="chk-wall">' + wall() + '</div>' +
      (ADMIN ? '<details class="cn-d chk-adm"><summary>Управление (только на этом телефоне)</summary><p class="cn-sm">Нажатие «Скрыть» рядом со свечой убирает её из списка. Ханукия удаляется сама через 90 дней.</p><p class="cn-sm">Чтобы управлять и с другого телефона: <button type="button" class="chk-hide" id="chk-alink">Копировать ссылку управления</button> (не делитесь ею!)</p><button class="btn btn-line btn-sm" type="button" id="chk-del">Удалить ханукию сейчас</button></details>' : '') +
      '<p class="note"><a href="./">Открыть новую ханукию</a></p>';
    wirePurpose('lt');
    $('chk-copy').onclick = function () {
      var b = this; (navigator.clipboard ? navigator.clipboard.writeText(shareUrl()) : Promise.reject()).then(function () { b.textContent = 'Скопировано ✓'; }).catch(function () { prompt('Ссылка:', shareUrl()); });
    };
    $('chk-wa').onclick = function () { if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'wa' }); };
    $('lt').onsubmit = function (e) {
      e.preventDefault();
      var p = $('lt-p').value, b = { t: tok(), w: $('lt-w').value, p: p, pt: $('lt-pt').value, n: p ? $('lt-n').value.trim() : '', bb: $('lt-bb').value, par: $('lt-par').value, x: $('lt-x').value };
      if (p && !b.n) { $('lt-err').textContent = 'Напишите имя для посвящения или выберите «Без посвящения».'; return; }
      store.set('w', b.w);
      $('lt-err').textContent = 'Зажигаем…';
      api('/h/' + H.id + '/light', b).then(function (d) {
        H = d.s; draw();
        var w = $('chk-wall'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'light' });
      }).catch(function (er) { $('lt-err').textContent = er.message; });
    };
    if (VER >= 2) wireBakashot();
    if (ADMIN) {
      [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
      });
      [].forEach.call(document.querySelectorAll('[data-hide]'), function (x) {
        x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hide', k: +x.getAttribute('data-hide') }).then(function (d) { H = d.s; draw(); }); };
      });
      $('chk-alink').onclick = function () {
        var u = location.origin + location.pathname + '?h=' + H.id + '#a=' + ADMIN, b = this;
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Скопировано ✓'; }).catch(function () { prompt('Ссылка управления:', u); });
      };
      $('chk-del').onclick = function () {
        if (!confirm('Удалить ханукию и все свечи? Восстановить будет нельзя.')) return;
        api('/h/' + H.id + '/admin', { a: ADMIN, op: 'delete' }).then(function () { location.href = './'; });
      };
    }
  }
  // ---------- בקשות מתחת לחנוכייה ----------
  function bakashot() {
    var r = H.r || [];
    return '<section class="chk-bq" aria-labelledby="bq-h"><h3 class="chk-h3" id="bq-h">Просьбы под ханукией</h3>' +
      '<p class="cn-sm">Оставьте под ханукией короткую просьбу: о выздоровлении, паре, заработке. Каждый, кто зайдёт, может ответить на неё «амен».</p>' +
      '<details class="cn-d" id="bq-d"' + (r.length ? '' : ' open') + '><summary>Оставить просьбу</summary>' +
      '<form class="k-form" id="bq" novalidate>' +
      '<div class="field"><label for="bq-k">О чём просьба</label><select id="bq-k">' +
      '<option value="refua">О выздоровлении</option><option value="zivug">О достойной паре</option><option value="parnasa">О хорошем заработке</option>' +
      '<option value="banim">О здоровом потомстве</option><option value="shalom">О мире в доме</option><option value="yeshua">О спасении</option>' +
      '<option value="hatzlacha">Об успехе</option><option value="other">Другая просьба</option></select></div>' +
      '<div class="chk-row"><div class="field"><label for="bq-n">Имя <span class="opt">(не обязательно)</span></label><input id="bq-n" maxlength="30" autocomplete="off"></div>' +
      '<div class="field"><label for="bq-bb">Сын / дочь</label><select id="bq-bb"><option value="בן">сын</option><option value="בת">дочь</option></select></div>' +
      '<div class="field"><label for="bq-par">Имя матери <span class="opt">(не обязательно)</span></label><input id="bq-par" maxlength="30" autocomplete="off"></div></div>' +
      '<div class="field"><label for="bq-x" id="bq-x-l">Своими словами <span class="opt">(не обязательно, до 80 знаков)</span></label><input id="bq-x" maxlength="80" placeholder="Чтобы вернулся домой здоровым и невредимым"></div>' +
      '<p class="cn-sm chk-priv">Без фамилии, телефона и адреса. Достаточно имени и имени матери.</p>' +
      '<button class="btn btn-gold" type="submit">Оставить просьбу</button><p class="chk-err" id="bq-err" role="alert"></p></form></details>' +
      '<div class="chk-wall" id="bq-wall">' + reqWall() + '</div></section>';
  }
  function reqWall() {
    var r = H.r || [];
    if (!r.length) return '<p class="cn-sm">Просьб пока нет. Оставьте первую.</p>';
    return (H.nr > r.length ? '<p class="cn-sm">' + H.nr + ' просьб. Показаны последние.</p>' : '') + r.map(function (x) {
      // [k, סוג, שם, טקסט, זמן, אמן]
      var said = store.get('am-' + H.id + '-' + x[0]);
      return '<div class="chk-c chk-r"><div><b>' + esc(reqTitle(x[1], x[2])) + '</b>' + (x[3] ? '<span class="bl">' + esc(x[3]) + '</span>' : '') + '</div>' +
        '<div class="chk-am"><button type="button" class="btn btn-line btn-sm" data-amen="' + x[0] + '"' + (said ? ' disabled' : '') + '>' + (said ? 'Вы сказали «амен» ✓' : 'Амен') + '</button>' +
        (x[5] ? '<small>' + x[5] + ' сказали «амен»</small>' : '') +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide-r="' + x[0] + '">Скрыть</button>' : '') + '</div></div>';
    }).join('');
  }
  function wireBakashot() {
    function upd() {
      var o = $('bq-k').value === 'other';
      $('bq-x-l').innerHTML = o ? 'Просьба короткими словами <span class="opt">(до 80 знаков)</span>' : 'Своими словами <span class="opt">(не обязательно, до 80 знаков)</span>';
    }
    $('bq-k').onchange = upd; upd();
    $('bq').onsubmit = function (e) {
      e.preventDefault();
      var b = { t: tok(), k: $('bq-k').value, n: holyName($('bq-n').value.trim()), bb: $('bq-bb').value, par: holyName($('bq-par').value.trim()), x: holyName($('bq-x').value.trim()) };
      var all = b.n + ' ' + b.par + ' ' + b.x;
      if (b.k === 'other' && !b.x) { $('bq-err').textContent = 'Напишите просьбу короткими словами.'; return; }
      if (badWords(all)) { $('bq-err').textContent = 'Пожалуйста, пишите чистым языком. Это просьба под ханукией.'; return; }
      if (contactInfo(all)) { $('bq-err').textContent = 'Без телефонов и ссылок: только имя и имя матери.'; return; }
      $('bq-err').textContent = 'Сохраняем…';
      api('/h/' + H.id + '/ask', b).then(function (d) {
        H = d.s; draw();
        var w = $('bq-h'); if (w) w.scrollIntoView({ block: 'start' });
        if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'bakasha' });
      }).catch(function (er) { $('bq-err').textContent = er.message; });
    };
    wireAmen();
  }
  function wireAmen() {
    [].forEach.call(document.querySelectorAll('[data-amen]'), function (x) {
      x.onclick = function () {
        var k = +x.getAttribute('data-amen');
        x.disabled = true;
        api('/h/' + H.id + '/amen', { t: tok(), k: k }).then(function (d) {
          store.set('am-' + H.id + '-' + k, '1');
          H = d.s;
          $('bq-wall').innerHTML = reqWall(); wireAmen(); wireHideR();
          if (window.toolUsed) window.toolUsed('chanuka_chanukiya', { how: 'amen' });
        }).catch(function (er) { x.disabled = false; x.textContent = er.message; });
      };
    });
  }
  function wireHideR() {
    if (!ADMIN) return;
    [].forEach.call(document.querySelectorAll('[data-hide-r]'), function (x) {
      x.onclick = function () { api('/h/' + H.id + '/admin', { a: ADMIN, op: 'hideR', k: +x.getAttribute('data-hide-r') }).then(function (d) { H = d.s; draw(); }); };
    });
  }
  function wall() {
    if (!H.c.length) return '<p class="cn-sm">Свечи пока не зажжены. Зажгите первую!</p>';
    return H.c.map(function (x) {
      // [k, מי, מטרה, ניסוח, שם, ברכה, זמן]
      var d = ded(x[2], x[3], x[4]);
      return '<div class="chk-c"><span class="fl" aria-hidden="true"></span><div><b>' + esc(x[1] || 'Свеча') + '</b>' +
        (d ? '<span>' + esc(d) + '</span>' : '') + (x[5] ? '<span class="bl">' + esc(x[5]) + '</span>' : '') + '</div>' +
        (ADMIN ? '<button type="button" class="chk-hide" data-hide="' + x[0] + '">Скрыть</button>' : '') + '</div>';
    }).join('');
  }

  // קודם בודקים שהשרת חי. אם לא – הודעה רגועה במקום שגיאה.
  var m = /[?&]h=([a-z0-9]{6,12})/.exec(location.search);
  var ctl = window.AbortController ? new AbortController() : null;
  if (ctl) setTimeout(function () { ctl.abort(); }, 8000);
  fetch(API + '/ping', ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.json(); }).then(function (d) {
    if (!d || !d.ok) throw new Error('x');
    VER = +d.v || 1;
    if (m) show(m[1]); else newForm();
  }).catch(function () {
    $('chk-app').innerHTML = '<div class="cn-box">' + menorah(1) + '<h2>Общая ханукия скоро откроется</h2><p class="cn-sm">Мы готовим её к празднику. А пока можно пользоваться табличкой восьми свечей.</p></div>';
  });
})();
