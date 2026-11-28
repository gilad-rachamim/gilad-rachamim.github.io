// פרגון – האפליקציה. בלי ספריות ובלי צד שלישי (חוץ מכפתור הכניסה של גוגל).
// כל טקסט של משתמשים נכנס לדף רק כטקסט (textContent), אף פעם לא כ-HTML.
(function () {
  'use strict';
  var LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = LOCAL ? location.origin : 'https://pirgun.gilad4049.workers.dev';
  var CLIENT_ID = '811978831024-vp67lekd6gmffh9sq07jqapvjvmdpudn.apps.googleusercontent.com';
  var TOKEN = 'pirgun_token', COMMUNITY = 'pirgun_community';
  var KINDS = [['heart', '❤️', 'אהבתי'], ['clap', '👏', 'כל הכבוד'], ['smile', '😊', 'שימח אותי'], ['thanks', '🙏', 'תודה']];
  var REASONS = [['kids', 'פגיעה בילד'], ['my_photo', 'תמונה שלי בלי רשות'], ['hurt', 'פוגע או מבייש'], ['immodest', 'לא צנוע'], ['privacy', 'פרטים אישיים'], ['ads', 'פרסומת'], ['other', 'אחר']];
  var TYPES = [['family', 'משפחה'], ['class', 'כיתה או מחזור'], ['synagogue', 'בית כנסת'], ['other', 'אחר']];
  var ERRORS = {
    login: 'צריך להיכנס מחדש.', frozen: 'החשבון מוקפא. אפשר לפנות לנאמן הרשת.', terms: 'צריך לאשר את התקנון.',
    invite: 'ההזמנה לא תקפה: אולי כבר נוצלה או שפג תוקפה. בקשו הזמנה חדשה.', name: 'צריך שם מלא: שם פרטי ושם משפחה.',
    adult: 'ההצטרפות מגיל 18 בלבד.', quota: 'הגעת למכסת ההזמנות. הזמנות פתוחות נסגרות אחרי שבוע.', no_invites: 'כרגע אין לך אפשרות להזמין.',
    vouch: 'צריך לסמן את הערבות.', already: 'כבר יש לך חברות בקהילה הזאת.', empty: 'אין מה לפרסם: כתבו משהו או צרפו תמונה.',
    text_long: 'הטקסט ארוך מדי.', forbidden_language: 'זה לא יעלה: יש בטקסט שפה לא ראויה.', forbidden_link: 'זה לא יעלה: קישורים כאלה אסורים.',
    slow_down: 'הרבה פעולות בזמן קצר. נסו שוב בעוד שעה.', too_big: 'הקובץ גדול מדי.', too_many: 'אפשר עד 4 תמונות בפוסט.',
    bad_image: 'התמונה לא תקינה.', last_manager: 'אי אפשר להשאיר את הקהילה בלי מנהל. קודם ממנים מנהל נוסף.',
    not_pending: 'זה כבר טופל.', admin_only: 'את הפעולה הזאת יכול לבצע רק נאמן הרשת. אפשר לשלוח דיווח.', not_found: 'זה כבר לא זמין.',
    network: 'אין חיבור לשרת. בדקו את האינטרנט ונסו שוב.',
    link: 'קישור הקהילה לא תקף: אולי בוטל או שפג תוקפו. בקשו מהמנהל קישור חדש.',
    declined: 'הבקשה לא אושרה. אפשר לדבר עם מנהל הקהילה.', queue_full: 'יש כרגע הרבה בקשות שמחכות למנהל. נסו בעוד כמה ימים.',
    push_off: 'התראות עדיין לא מופעלות.', push_endpoint: 'הדפדפן הזה לא נתמך להתראות.'
  };

  var $ = function (id) { return document.getElementById(id); };
  var main = $('main'), tabs = $('tabs'), picker = $('community');
  var me = null, terms = null, communities = [], current = null, view = 'wall';
  var urls = [], viewSeq = 0;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  var token = store(TOKEN);
  // קוד שהגיע בקישור: נשמר עד שמשתמשים בו (גם אם הדף נטען מחדש), ונמחק מהכתובת
  var inviteCode = '', joinCode = '', openQueue = false;
  function session(k, v) { try { if (v === undefined) return sessionStorage.getItem(k) || ''; if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) { } return ''; }
  function setCodes(invite, join) { inviteCode = invite; joinCode = join; session('pirgun_invite', invite); session('pirgun_join', join); }
  function readHash() {
    var i = (location.hash.match(/invite=([a-z0-9]{24})/) || [])[1] || '', jn = (location.hash.match(/join=([a-z0-9]{24})/) || [])[1] || '';
    var q = location.hash === '#queue';
    if (i || jn) setCodes(i, jn);
    if (q) openQueue = true;
    if (i || jn || q) history.replaceState(history.state, '', location.pathname);
    return !!(i || jn || q);
  }
  inviteCode = session('pirgun_invite'); joinCode = session('pirgun_join');
  readHash();

  function h(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs || {}) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    add(el, Array.prototype.slice.call(arguments, 2));
    return el;
  }
  function add(el, kids) {
    kids.forEach(function (c) {
      if (Array.isArray(c)) add(el, c);
      else if (c !== null && c !== undefined && c !== false) el.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
    });
    return el;
  }
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.timer); toast.timer = setTimeout(function () { t.classList.remove('on'); }, 5000);
  }
  function explain(e) { return ERRORS[e && e.code] || 'משהו השתבש. נסו שוב.'; }

  function request(method, path, data, type) {
    var headers = {};
    if (token) headers.Authorization = 'Bearer ' + token;
    var body = data;
    if (data instanceof Blob) headers['Content-Type'] = type || data.type;
    else if (data !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(data); }
    return fetch(API + path, { method: method, headers: headers, body: body, cache: 'no-store', credentials: 'omit' }).then(function (r) {
      if (r.ok) return r;
      return r.json().catch(function () { return {}; }).then(function (j) { var e = new Error(j.error || 'error'); e.code = j.error; e.status = r.status; throw e; });
    }, function () { var e = new Error('network'); e.code = 'network'; throw e; });
  }
  function api(method, path, data) { return request(method, path, data).then(function (r) { return r.json(); }); }
  // פעולה של כפתור: ננעל בזמן הביצוע, מציג שגיאה בעברית, ומטפל בכניסה שפגה
  function act(btn, fn) {
    if (btn) btn.disabled = true;
    return fn().catch(function (e) {
      if (e.code === 'login') { logout(); }
      if (e.code === 'terms') { refresh(); }
      toast(explain(e));
    }).then(function () { if (btn) btn.disabled = false; });
  }
  function button(label, fn, cls) {
    return h('button', { type: 'button', class: cls || '', onclick: function () { var b = this; act(b, function () { return Promise.resolve(fn(b)); }); } }, label);
  }
  function when(ms) { return new Date(ms).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function field(label, input) { var id = 'f' + (field.n = (field.n || 0) + 1); input.id = id; return [h('label', { for: id }, label), input]; }
  function check(label) { var box = h('input', { type: 'checkbox' }); return { box: box, el: h('label', { class: 'check' }, box, h('span', null, label)) }; }

  function dialog(title, content, okLabel, onOk) {
    var d = h('dialog', { 'aria-label': title });
    var close = function () { d.close(); d.remove(); };
    add(d, [h('h2', null, title), content, h('div', { class: 'row' },
      onOk && button(okLabel, function () { return Promise.resolve(onOk()).then(function (keep) { if (keep !== false) close(); }); }),
      h('button', { type: 'button', class: 'line', onclick: close }, onOk ? 'ביטול' : 'סגירה'))]);
    d.addEventListener('cancel', function () { d.remove(); });
    document.body.appendChild(d); d.showModal();
  }
  function confirmDo(title, text, label, fn) { dialog(title, h('p', null, text), label, fn); }

  function show() {
    urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; viewSeq++;
    main.textContent = ''; add(main, Array.prototype.slice.call(arguments));
  }
  function chrome(on) { tabs.hidden = !on; picker.hidden = !on || !communities.length; }
  function logout() {
    if (token) stopPush().catch(function () {});
    clearDrafts();
    token = null; me = null; communities = []; store(TOKEN, null);
    if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
    chrome(false); loginView();
  }

  /* ---------- כניסה והצטרפות ---------- */
  // דפדפן שמוטמע בתוך אפליקציה: גוגל לא מאפשרת להיכנס ממנו
  function embedded() {
    var ua = navigator.userAgent;
    if (/FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat|Twitter|TikTok|musical_ly|LinkedInApp|GSA\/|WhatsApp|Telegram/i.test(ua)) return true;
    if (/Android.*; wv\)/.test(ua)) return true;
    return /iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua) && !navigator.standalone;
  }
  function pageLink(kind, code) { return location.origin + location.pathname + (code ? '#' + kind + '=' + code : ''); }
  function copy(input) {
    input.select();
    if (!navigator.clipboard) return toast('סמנו והעתיקו ביד.');
    return navigator.clipboard.writeText(input.value).then(function () { toast('הועתק.'); }, function () { toast('סמנו והעתיקו ביד.'); });
  }
  function openOutside(tryAnyway) {
    var link = inviteCode ? pageLink('invite', inviteCode) : pageLink('join', joinCode);
    var input = h('input', { type: 'text', readonly: true, dir: 'ltr', value: link });
    var android = /Android/i.test(navigator.userAgent);
    return h('div', { class: 'card' }, h('h1', null, 'לפתוח בדפדפן'),
      h('p', null, 'נפתחתם מתוך אפליקציה אחרת, ושם גוגל לא מאפשרת להיכנס. פותחים את אותו קישור בדפדפן הרגיל של הטלפון.'),
      android ? h('div', { class: 'row' }, h('a', { class: 'btn', href: 'intent://' + link.replace(/^https?:\/\//, '') + '#Intent;scheme=' + location.protocol.slice(0, -1) + ';package=com.android.chrome;end' }, 'לפתוח בכרום'))
        : h('p', null, 'מקישים על התפריט (⋯ או סמל השיתוף) ובוחרים "פתח בדפדפן" או "Open in Safari".'),
      field('או להעתיק את הקישור ולהדביק בדפדפן', input),
      h('div', { class: 'row' }, button('להעתיק', function () { return copy(input); }, 'line'), button('לנסות להיכנס כאן בכל זאת', tryAnyway, 'line')));
  }
  function loginView(anyway) {
    chrome(false);
    if (!API) return show(h('div', { class: 'card' }, h('h1', null, 'פרגון נפתח בקרוב'),
      h('p', null, 'הרשת עדיין לא פתוחה להצטרפות. כשתיפתח, נכנסים מכאן עם הזמנה מחבר.'),
      h('p', null, h('a', { href: '../' }, 'מה זה פרגון?'))));
    if (anyway !== true && !LOCAL && embedded()) return show(openOutside(function () { loginView(true); }));
    var asking = !!joinCode && !inviteCode;
    var name = h('input', { type: 'text', maxlength: 60, autocomplete: 'name' });
    var adult = check('אני בן 18 ומעלה.');
    var code = h('input', { type: 'text', maxlength: 200, autocomplete: 'off', dir: 'ltr', value: inviteCode });
    var join = asking
      ? h('div', null, field('שם מלא (כך יראו אותך בקהילה)', name), adult.el,
        h('p', { class: 'meta' }, 'מנהל הקהילה יראה את השם ואת כתובת המייל של חשבון גוגל, ויחליט אם לאשר.'),
        h('p', { class: 'meta' }, 'כבר יש לכם חשבון בפרגון? פשוט ממשיכים עם גוגל.'))
      : h('details', { open: !!inviteCode }, h('summary', null, 'פעם ראשונה כאן? יש לי הזמנה'),
        field('קוד ההזמנה', code), field('שם מלא (כך יראו אותך בקהילה)', name), adult.el);
    var msg = h('p', { class: 'note', hidden: true, role: 'alert' });
    function send(cred) {
      var data = cred;
      var c = (code.value.match(/[a-z0-9]{24}/) || [''])[0];
      if (asking) {
        // מי שכבר רשום נכנס בלי למלא כלום; אדם חדש צריך שם ואישור גיל
        data.join = joinCode; data.fullName = name.value; data.adultOk = adult.box.checked;
      } else if (join.open) { data.invite = c || code.value.trim(); data.fullName = name.value; data.adultOk = adult.box.checked; }
      msg.hidden = true;
      return api('POST', '/auth', data).then(function (j) {
        if (j.requested) { setCodes('', ''); return requestedView(j.community); }
        token = j.token; store(TOKEN, token); if (!asking) setCodes('', ''); apply(j); view = 'wall'; route();
      }).catch(function (e) {
        msg.textContent = e.code === 'invite' && !asking && !join.open ? 'לא מצאנו חשבון. להצטרפות צריך הזמנה או קישור קהילה.' : explain(e);
        msg.hidden = false;
        if (e.code === 'invite') join.open = true;
        if (e.code === 'link') setCodes('', '');
      });
    }
    var gbtn = h('div', { class: 'row' });
    var box = h('div', { class: 'card' }, h('h1', null, asking ? 'בקשת הצטרפות לקהילה' : 'כניסה לפרגון'),
      h('p', null, asking ? 'ממלאים שם מלא וממשיכים עם גוגל. הכניסה נפתחת אחרי שמנהל הקהילה מאשר.' : 'רשת נקייה, לקהילות סגורות. מצטרפים בהזמנה, או בקישור קהילה ובאישור מנהל.'), join, msg, gbtn);
    if (LOCAL) {
      var sub_ = h('input', { type: 'text', maxlength: 40, dir: 'ltr' }), mail = h('input', { type: 'text', maxlength: 80, dir: 'ltr' });
      add(box, [h('div', { class: 'note' }, 'כניסת בדיקה (רק על המחשב הזה)', field('מזהה בדיקה', sub_), field('כתובת בדיקה (לא חובה)', mail),
        h('div', { class: 'row' }, button('כניסת בדיקה', function () { return send({ dev: { sub: sub_.value, email: mail.value } }); })))]);
    }
    show(box);
    if (!LOCAL) google_(gbtn, function (r) { send({ credential: r.credential }); });
  }
  function requestedView(community) {
    chrome(false);
    show(h('div', { class: 'card' }, h('h1', null, 'הבקשה נשלחה'),
      h('p', null, 'מנהל הקהילה "' + community + '" צריך לאשר. אחרי האישור נכנסים כאן עם אותו חשבון גוגל.'),
      h('p', { class: 'meta' }, 'בקשה שלא טופלה נמחקת אחרי שבועיים.'),
      h('div', { class: 'row' }, button('לבדוק אם אושרתי', function () { if (token) return refresh(); loginView(); }, 'line'))));
  }
  function google_(slot, cb) {
    if (!$('gsi')) document.head.appendChild(h('script', { id: 'gsi', src: 'https://accounts.google.com/gsi/client', async: true }));
    var tries = 0;
    (function wait() {
      if (window.google && google.accounts && google.accounts.id) {
        google.accounts.id.initialize({ client_id: CLIENT_ID, callback: cb, ux_mode: 'popup', auto_select: false });
        google.accounts.id.renderButton(slot, { theme: 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', locale: 'he' });
      } else if (tries++ < 60 && slot.isConnected) setTimeout(wait, 250);
      else if (slot.isConnected) slot.textContent = 'הכניסה של גוגל לא נטענה. נסו לרענן.';
    })();
  }
  function termsView() {
    chrome(false);
    var ok = check('קראתי את התקנון ואני מסכים לו.');
    show(h('div', { class: 'card' }, h('h1', null, 'לפני שמתחילים'),
      h('ul', null,
        h('li', null, 'מגיל 18 בלבד, ובשם מלא.'),
        h('li', null, 'שפה נקייה, בלי ביוש, חרם או לשון הרע.'),
        h('li', null, 'תמונות צנועות בלבד, ורק ברשות מי שמצולם. כל תמונה מחכה לאישור של אדם.'),
        h('li', null, 'בלי פרסומות ובלי מכירות.'),
        h('li', null, 'ראיתם משהו שפוגע? מדווחים.')),
      h('p', null, h('a', { href: '../takanon/', target: '_blank', rel: 'noopener' }, 'התקנון המלא (טיוטה)')),
      ok.el, h('div', { class: 'row' },
        button('אישור והמשך', function () {
          if (!ok.box.checked) return toast('צריך לסמן את האישור.');
          return api('POST', '/terms/accept', { version: terms.version }).then(function () { terms.accepted = true; route(); });
        }),
        button('יציאה', logout, 'line'))));
  }
  function apply(j) {
    me = j.user; terms = j.terms; communities = j.communities;
    var saved = store(COMMUNITY);
    current = communities.filter(function (c) { return c.id === (current ? current.id : saved); })[0] || communities[0] || null;
    picker.textContent = '';
    communities.forEach(function (c) { picker.appendChild(h('option', { value: c.id }, c.name)); });
    if (current) picker.value = current.id;
  }
  function refresh() { return api('GET', '/me').then(function (j) { apply(j); route(); }); }
  picker.addEventListener('change', function () {
    current = communities.filter(function (c) { return c.id === picker.value; })[0]; store(COMMUNITY, current.id); route();
  });

  function managed() { return communities.filter(function (c) { return c.role === 'manager'; }); }
  function go(v) { if (v !== view) { view = v; history.pushState({ view: v }, ''); } route(); }
  function route() {
    if (!me) return loginView();
    if (!terms.accepted) return termsView();
    if (inviteCode) return redeemView();
    if (joinCode) return joinView();
    chrome(true);
    // הגיעו מהתראה: ישר לתור
    if (openQueue) {
      openQueue = false;
      if ((!current || current.role !== 'manager') && managed().length) { current = managed()[0]; picker.value = current.id; }
      view = current && current.role === 'manager' ? 'queue' : me.admin ? 'admin' : 'wall';
    }
    var isMgr = current && current.role === 'manager';
    var list = [['wall', 'הקיר'], ['people', 'חברים'], isMgr && ['queue', 'לאישור'], me.admin && ['admin', 'נאמן'], ['mine', 'שלי']].filter(Boolean);
    if (!list.some(function (t) { return t[0] === view; })) view = 'wall';
    if (!history.state || history.state.view !== view) history.replaceState({ view: view }, '');
    tabs.textContent = '';
    list.forEach(function (t) {
      tabs.appendChild(h('button', { type: 'button', 'data-view': t[0], 'data-label': t[1], 'aria-current': view === t[0] ? 'page' : null, onclick: function () { go(t[0]); } }, t[1]));
    });
    badges();
    if (current && current.welcomed === false && view === 'wall') return welcomeView();
    if (!current && (view === 'wall' || view === 'people')) {
      return show(h('div', { class: 'card' }, h('h1', null, 'עדיין אין לך קהילה'), h('p', null, me.admin ? 'פותחים קהילה בלשונית "נאמן".' : 'בקשו ממנהל הקהילה הזמנה או קישור קהילה, ופתחו את הקישור שיישלח.')));
    }
    show(h('p', { class: 'empty' }, 'טוען…'));
    var seq = viewSeq;
    var load = { wall: wallView, people: peopleView, queue: queueView, admin: adminView, mine: mineView }[view];
    act(null, function () { return load(function () { return seq === viewSeq; }); });
  }
  function redeemView() {
    chrome(false);
    show(h('div', { class: 'card' }, h('h1', null, 'קיבלת הזמנה לקהילה'), h('div', { class: 'row' },
      button('להצטרף', function () {
        var code = inviteCode; setCodes('', '');
        return api('POST', '/invite/redeem', { code: code }).then(function (j) { current = { id: j.community }; view = 'wall'; return refresh(); })
          .catch(function (e) { route(); throw e; });
      }),
      button('לא עכשיו', function () { setCodes('', ''); route(); }, 'line'))));
  }
  function joinView() {
    chrome(false);
    show(h('div', { class: 'card' }, h('h1', null, 'קיבלתם קישור לקהילה'),
      h('p', null, 'שולחים בקשה, ומנהל הקהילה מאשר. הוא יראה את השם ואת כתובת המייל שלכם.'), h('div', { class: 'row' },
        button('לשלוח בקשת הצטרפות', function () {
          var code = joinCode; setCodes('', '');
          return api('POST', '/join/request', { code: code }).then(function (j) {
            show(h('div', { class: 'card' }, h('h1', null, 'הבקשה נשלחה'), h('p', null, 'מנהל הקהילה "' + j.community + '" צריך לאשר.'),
              h('div', { class: 'row' }, button('להמשיך', refresh))));
          }).catch(function (e) { route(); throw e; });
        }),
        button('לא עכשיו', function () { setCodes('', ''); route(); }, 'line'))));
  }
  // מספרים על הלשוניות "לאישור" ו"נאמן"
  function badges() {
    if (!me || !(me.admin || (current && current.role === 'manager'))) return;
    api('GET', '/pending' + (current ? '?c=' + current.id : '')).then(function (j) {
      [['queue', j.n], ['admin', j.admin]].forEach(function (x) {
        var b = tabs.querySelector('[data-view="' + x[0] + '"]');
        if (!b) return;
        b.textContent = b.getAttribute('data-label');
        if (x[1]) { b.appendChild(h('span', { class: 'badge' }, x[1])); b.setAttribute('aria-label', b.getAttribute('data-label') + ', ' + x[1] + ' מחכים'); }
        else b.removeAttribute('aria-label');
      });
    }).catch(function () {});
  }

  /* ---------- מסך פתיחה ---------- */
  var installEvent = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvent = e; });
  function installHelp() {
    if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) return null;
    return h('div', { class: 'card' }, h('h2', null, 'להוסיף לטלפון'),
      installEvent ? h('div', { class: 'row' }, button('להתקין את פרגון', function () { var e = installEvent; installEvent = null; e.prompt(); }, 'line'))
        : h('p', null, /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'בספארי: סמל השיתוף ← "הוסף למסך הבית".' : 'בתפריט הדפדפן (⋮) בוחרים "הוספה למסך הבית" או "התקנת אפליקציה".'));
  }
  function rulesList() {
    return h('ul', null,
      h('li', null, 'שפה נקייה, בלי ביוש, חרם או לשון הרע.'),
      h('li', null, 'תמונות צנועות בלבד, ורק ברשות מי שמצולם. כל תמונה מחכה לאישור של אדם.'),
      h('li', null, 'בלי פרסומות ובלי מכירות.'),
      h('li', null, 'ראיתם משהו שפוגע? מדווחים.'));
  }
  function rulesCard(c) {
    return [rulesList(), c.strictness ? h('div', { class: 'note' }, h('b', null, 'בקהילה הזאת גם: '), h('span', { class: 'text' }, c.strictness)) : null];
  }
  function welcomeView() {
    var c = current;
    var line = h('textarea', { maxlength: 200, rows: 2 });
    function done() { return api('POST', '/welcome', { c: c.id }).then(function () { c.welcomed = true; route(); }); }
    show(h('h1', null, 'ברוכים הבאים ל' + c.name),
      h('div', { class: 'card' }, h('h2', null, 'כללי הקהילה'), rulesCard(c)),
      installHelp(),
      h('div', { class: 'card' }, h('h2', null, 'היכרות קצרה'), field('ספרו על עצמכם בשורה (לא חובה)', line),
        h('div', { class: 'row' },
          button('להיכנס לקיר', function () {
            var text = line.value.trim();
            if (!text) return done();
            return api('POST', '/post', { c: c.id, text: text, hasImages: false }).then(function (j) {
              if (j.post.status !== 'visible') toast('ההיכרות תופיע אחרי שמנהל יאשר.');
              line.value = '';
              return done();
            });
          }),
          button('לדלג', done, 'line'))));
  }

  /* ---------- תמונות ---------- */
  // הקטנה בדפדפן: ציור מחדש על קנבס מוחק גם את המידע הנסתר (מיקום, מצלמה)
  function shrink(file) {
    return createImageBitmap(file, { imageOrientation: 'from-image' }).then(function (bmp) {
      var steps = [[1600, .85], [1600, .7], [1280, .7], [960, .65]];
      function attempt(i) {
        var s = Math.min(1, steps[i][0] / Math.max(bmp.width, bmp.height));
        var c = h('canvas'); c.width = Math.max(1, Math.round(bmp.width * s)); c.height = Math.max(1, Math.round(bmp.height * s));
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
        return new Promise(function (res) { c.toBlob(res, 'image/jpeg', steps[i][1]); }).then(function (blob) {
          if (blob && blob.size <= 1400 * 1024) return blob;
          if (i + 1 < steps.length) return attempt(i + 1);
          var e = new Error('too_big'); e.code = 'too_big'; throw e;
        });
      }
      return attempt(0);
    }, function () { var e = new Error('bad_image'); e.code = 'bad_image'; throw e; });
  }
  // הורדה עם הכרטיס בכותרת: לתמונה אין כתובת ציבורית
  function photo(path, w, ht, alt) {
    var img = h('img', { alt: alt, width: w, height: ht });
    // בודקים שהתמונה עדיין בדף (ולא מספר מסך): בתור האישור היא נוצרת לפני שהמסך מוצג
    var load = function () {
      request('GET', path).then(function (r) { return r.blob(); }).then(function (b) {
        if (!img.isConnected) return;
        var u = URL.createObjectURL(b); urls.push(u); img.src = u;
      }).catch(function () { img.alt = 'התמונה לא זמינה'; });
    };
    if (window.IntersectionObserver) {
      var io = new IntersectionObserver(function (list) { if (list[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '400px' });
      io.observe(img);
    } else load();
    return img;
  }

  /* ---------- הקיר ---------- */
  var STATUS = { pending: 'מחכה לאישור מנהל. כרגע רק אתם רואים את זה.', rejected: 'לא אושר לפרסום.', hidden: 'הוסתר בעקבות דיווח, עד לבדיקה.' };
  // טיוטה לכל קהילה: הטקסט נשמר גם אחרי סגירה, התמונות – כל עוד האפליקציה פתוחה
  var DRAFT = 'pirgun_draft_', drafts = {};
  function draft(cid) { return drafts[cid] || (drafts[cid] = { text: store(DRAFT + cid) || '', files: [], busy: '', done: 0, total: 0 }); }
  function dropFile(f) { if (f.preview) URL.revokeObjectURL(f.preview); f.preview = null; }
  function clearDraft(cid) { if (drafts[cid]) drafts[cid].files.forEach(dropFile); delete drafts[cid]; store(DRAFT + cid, null); }
  function clearDrafts() {
    Object.keys(drafts).forEach(clearDraft);
    try { Object.keys(localStorage).filter(function (k) { return k.indexOf(DRAFT) === 0; }).forEach(function (k) { localStorage.removeItem(k); }); } catch (e) { }
  }
  function composer() {
    var cid = current.id, d = draft(cid);
    var card = h('div', { class: 'card', id: 'composer' });
    var text = h('textarea', { maxlength: 2000, value: d.text, oninput: function () { d.text = this.value; store(DRAFT + cid, d.text || null); } });
    var files = h('input', { type: 'file', accept: 'image/*', multiple: true, onchange: function () {
      var added = Array.prototype.slice.call(this.files);
      if (d.files.length + added.length > 4) toast(ERRORS.too_many);
      added.slice(0, 4 - d.files.length).forEach(function (f) { d.files.push({ file: f }); });
      this.value = ''; previews();
    } });
    var strip = h('div', { class: 'previews' }), status = h('div', { role: 'status' });
    var send = button('לפרסם', publish);
    function previews() {
      strip.textContent = '';
      d.files.forEach(function (f, i) {
        if (!f.preview) f.preview = URL.createObjectURL(f.file);
        strip.appendChild(h('figure', null, h('img', { src: f.preview, alt: 'תצוגה מקדימה של תמונה ' + (i + 1) }),
          !d.busy && h('button', { type: 'button', class: 'line', 'aria-label': 'להסיר את תמונה ' + (i + 1), onclick: function () { dropFile(f); d.files.splice(i, 1); previews(); } }, 'להסיר')));
      });
    }
    function progress() {
      status.textContent = '';
      send.disabled = text.disabled = files.disabled = !!d.busy;
      if (d.busy) add(status, [h('p', { class: 'meta' }, d.busy), d.total ? h('progress', { max: d.total, value: d.done, 'aria-label': 'התקדמות ההעלאה' }) : null]);
    }
    d.redraw = function () { previews(); progress(); };
    function say(msg) { d.busy = msg; if (d.redraw) d.redraw(); }
    function publish() {
      if (d.busy) return;
      if (!d.text.trim() && !d.files.length) return toast(ERRORS.empty);
      var body = d.text;
      d.total = d.files.length; d.done = 0; say(d.total ? 'מקטין את התמונות…' : 'שולח…');
      // קודם מקטינים את כל התמונות, כדי לא ליצור פוסט שהתמונות שלו נכשלות
      return Promise.all(d.files.map(function (f) { return shrink(f.file); })).then(function (blobs) {
        return api('POST', '/post', { c: cid, text: body, hasImages: blobs.length > 0 }).then(function (j) {
          var failed = 0;
          return blobs.reduce(function (p, blob, i) {
            return p.then(function () {
              say('מעלה תמונה ' + (i + 1) + ' מתוך ' + blobs.length);
              return request('POST', '/image?post=' + j.post.id, blob, 'image/jpeg').catch(function () { failed++; }).then(function () { d.done = i + 1; });
            });
          }, Promise.resolve()).then(function () {
            clearDraft(cid);
            toast(failed ? 'הפוסט נשמר, אבל ' + failed + ' תמונות לא עלו.' : blobs.length || j.post.status !== 'visible' ? 'נשלח. מה שצריך אישור יופיע אחרי שמנהל יאשר.' : 'פורסם.');
            if (view === 'wall') route();
          });
        });
      }).catch(function (e) { d.total = 0; say(''); throw e; });
    }
    add(card, [field('על מה לפרגן היום?', text), field('תמונות (עד 4, כל אחת מחכה לאישור)', files), strip, status, h('div', { class: 'row' }, send)]);
    d.redraw();
    return card;
  }
  function reportDialog(type, id) {
    var sel = h('select', null, REASONS.map(function (r) { return h('option', { value: r[0] }, r[1]); }));
    sel.selectedIndex = REASONS.length - 1;
    var note = h('textarea', { maxlength: 500 });
    dialog('דיווח', h('div', null, field('מה הבעיה?', sel), field('פרטים (לא חובה)', note)), 'לשלוח דיווח', function () {
      return api('POST', '/report', { type: type, id: id, reason: sel.value, note: note.value, c: current && current.id }).then(function (j) {
        if (j.noReviewer) dialog('הדיווח נשמר, אבל אין מי שיבדוק', h('div', null,
          h('p', null, 'כרגע אין ברשת אדם אחר שיכול לבדוק את הדיווח הזה.' + (j.contact ? ' אפשר לפנות ישירות אל: ' + j.contact : '')),
          h('p', null, 'ילד בסכנה או פגיעה בילד – להתקשר 100, או 105 לפגיעה ברשת.')));
        else toast(j.urgent ? 'הדיווח נשלח כדחוף. אם ילד בסכנה עכשיו – להתקשר 100, או 105 לפגיעה ברשת.' : 'תודה, הדיווח נשלח.');
        if (type !== 'person') route();
      });
    });
  }
  function blockPerson(id, name) {
    confirmDo('לחסום את ' + name + '?', 'לא תראו זה את הפוסטים והתגובות של זה. אפשר לבטל בלשונית "שלי".', 'לחסום', function () {
      return api('POST', '/block', { person: id }).then(route);
    });
  }
  function postCard(p, isNew, isMgr) {
    var card = h('article', { class: 'card' + (isNew ? ' new' : '') });
    add(card, [h('div', null, h('span', { class: 'who' }, p.author), ' ', h('span', { class: 'meta' }, when(p.at) + (isNew ? ' · חדש' : ''))),
      p.text && h('div', { class: 'text' }, p.text),
      p.status && STATUS[p.status] && h('div', { class: 'note' }, STATUS[p.status])]);
    if (p.images.length) card.appendChild(h('div', { class: 'photos' }, p.images.map(function (i) {
      var alt = 'תמונה ש' + p.author + ' שיתף';
      if (i.status === 'visible') return h('figure', null, photo('/image/' + i.id, i.w, i.h, alt), !p.mine && h('button', { type: 'button', class: 'line', onclick: function () { reportDialog('image', i.id); } }, 'דיווח על התמונה'));
      return h('figure', { class: 'note' }, 'תמונה: ' + (STATUS[i.status] || ''), i.canAppeal && h('div', { class: 'row' }, button('לבקש בדיקה חוזרת', function () {
        return api('POST', '/appeal', { image: i.id }).then(route);
      }, 'line')));
    })));
    if (!p.status || p.status === 'visible') {
      var kinds = h('div', { class: 'row kinds' });
      KINDS.forEach(function (k) {
        var mine = p.pargunim.mine === k[0], n = p.pargunim.counts[k[0]] || 0;
        var b = button(k[1] + (n ? ' ' + n : ''), function () {
          return api('POST', '/pargun', { post: p.id, kind: mine ? null : k[0] }).then(function () {
            // מעדכנים רק את הכרטיס, כדי לא לטעון את הקיר מחדש
            if (p.pargunim.mine) p.pargunim.counts[p.pargunim.mine]--;
            p.pargunim.names = p.pargunim.names.filter(function (x) { return x.name !== me.name; });
            p.pargunim.mine = mine ? null : k[0];
            if (!mine) { p.pargunim.counts[k[0]] = (p.pargunim.counts[k[0]] || 0) + 1; p.pargunim.names.push({ name: me.name }); }
            var next = postCard(p, isNew, isMgr); card.replaceWith(next);
          });
        });
        b.setAttribute('aria-pressed', mine ? 'true' : 'false'); b.setAttribute('aria-label', k[2] + (n ? ', ' + n : ''));
        kinds.appendChild(b);
      });
      card.appendChild(kinds);
      var text = h('textarea', { maxlength: 600, rows: 2 });
      var comments = h('details', { open: !!p.open }, h('summary', null, p.comments.length ? 'תגובות (' + p.comments.length + ')' : 'להגיב'),
        p.comments.map(function (c) {
          return h('div', { class: 'comment' }, h('span', { class: 'who' }, c.author), ' ', h('span', { class: 'meta' }, when(c.at)),
            h('div', { class: 'text' }, c.text), c.status && STATUS[c.status] && h('div', { class: 'note' }, STATUS[c.status]),
            h('div', { class: 'row' },
              !c.mine && h('button', { type: 'button', class: 'line', onclick: function () { reportDialog('comment', c.id); } }, 'דיווח'),
              (c.mine || isMgr) && h('button', { type: 'button', class: 'danger', onclick: function () {
                confirmDo('למחוק את התגובה?', 'אי אפשר לבטל.', 'למחוק', function () { return api('DELETE', '/comment?id=' + c.id).then(route); });
              } }, 'מחיקה')));
        }),
        field('התגובה שלך', text), h('div', { class: 'row' }, button('לשלוח', function () {
          return api('POST', '/comment', { post: p.id, text: text.value }).then(function (j) {
            if (j.comment.status !== 'visible') toast('התגובה מחכה לאישור מנהל.');
            p.comments.push({ id: j.comment.id, author: me.name, mine: true, text: text.value.trim(), at: Date.now(), status: j.comment.status });
            p.open = true; card.replaceWith(postCard(p, isNew, isMgr));
          });
        })));
      card.appendChild(comments);
    }
    card.appendChild(h('details', null, h('summary', null, 'עוד'), h('div', { class: 'row' },
      p.pargunim.names.length ? h('div', { class: 'meta' }, 'פרגנו: ' + p.pargunim.names.map(function (x) { return x.name; }).join(', ')) : null,
      !p.mine && h('button', { type: 'button', class: 'line', onclick: function () { reportDialog('post', p.id); } }, 'דיווח על הפוסט'),
      !p.mine && h('button', { type: 'button', class: 'line', onclick: function () { blockPerson(p.authorId, p.author); } }, 'לחסום את הכותב'),
      (p.mine || isMgr) && h('button', { type: 'button', class: 'danger', onclick: function () {
        confirmDo('למחוק את הפוסט?', 'הפוסט, התמונות והתגובות יימחקו.', 'למחוק', function () { return api('DELETE', '/post?id=' + p.id).then(route); });
      } }, 'מחיקה'))));
    return card;
  }
  // 20 פוסטים בכל פעם, בלי גלילה אינסופית: אחרי החדשים כתוב "סיימת להיום"
  function wallView(alive) {
    var cid = current.id;
    return api('GET', '/feed?c=' + cid).then(function (j) {
      if (!alive()) return;
      var list = h('div'), more = h('div', { class: 'row' }), isMgr = j.role === 'manager', ended = false, seen = j.seenAt;
      function done() {
        return h('div', { class: 'done' }, h('b', null, 'סיימת להיום ✔'), 'ראית את כל מה שחדש. אפשר לסגור את הטלפון בלב שקט.');
      }
      function render(page) {
        page.posts.forEach(function (p) {
          // הסדר וה"חדש" לפי זמן הפרסום: תמונה שאושרה עכשיו חדשה גם אם נכתבה אתמול
          var pub = p.pub || p.at, isNew = seen > 0 && pub > seen && !p.mine;
          if (!ended && seen > 0 && pub <= seen) { ended = true; list.appendChild(done()); }
          list.appendChild(postCard(p, isNew, isMgr));
        });
        if (!page.next && !ended && list.childNodes.length) { ended = true; list.appendChild(done()); }
        more.textContent = '';
        if (page.next) more.appendChild(button('להציג פוסטים ישנים יותר', function () {
          return api('GET', '/feed?c=' + cid + '&before=' + page.next).then(function (n) { if (alive()) render(n); });
        }, 'line'));
      }
      show(composer(), list, more);
      render(j);
      if (!j.posts.length) list.appendChild(h('p', { class: 'empty' }, 'הקיר עוד ריק. תנו את הפרגון הראשון.'));
    });
  }

  /* ---------- חברים והזמנות ---------- */
  function shareLink(link, label, message) {
    var input = h('input', { type: 'text', readonly: true, dir: 'ltr', value: link });
    return [field(label, input), h('div', { class: 'row' }, button('להעתיק', function () { return copy(input); }, 'line'),
      navigator.share ? button('לשתף', function () { return navigator.share({ text: message, url: link }).catch(function () {}); }, 'line') : null)];
  }
  function linkCard(cid, alive) {
    var out = h('div'), state = h('p', { class: 'meta' }), row = h('div', { class: 'row' });
    function draw(expiresAt) {
      state.textContent = expiresAt ? 'יש קישור פעיל עד ' + when(expiresAt) + '. את הקישור עצמו רואים רק כשיוצרים אותו.' : 'אין כרגע קישור פעיל.';
      row.textContent = '';
      add(row, [button(expiresAt ? 'להחליף בקישור חדש' : 'ליצור קישור קהילה', function () {
        return api('POST', '/link', { c: cid }).then(function (r) {
          draw(r.expiresAt); out.textContent = '';
          add(out, shareLink(pageLink('join', r.code), 'קישור קהילה, תקף לשבועיים', 'בקשת הצטרפות לקהילה שלנו בפרגון'));
        });
      }), expiresAt ? button('לבטל את הקישור', function () {
        return api('POST', '/link/revoke', { c: cid }).then(function () { out.textContent = ''; draw(null); toast('הקישור בוטל.'); });
      }, 'danger') : null]);
    }
    api('GET', '/link?c=' + cid).then(function (j) { if (alive()) draw(j.expiresAt); }).catch(function () {});
    return h('div', { class: 'card' }, h('h2', null, 'קישור לכל הקהילה'),
      h('p', null, 'קישור אחד לשלוח לקבוצה. הוא לא מכניס אף אחד: כל אדם שולח בקשה, ואתם מאשרים אותו בלשונית "לאישור".'), state, row, out);
  }
  function peopleView(alive) {
    var cid = current.id;
    return api('GET', '/community/members?c=' + cid).then(function (j) {
      if (!alive()) return;
      var mine = j.members.filter(function (m) { return m.id === me.id; })[0] || {};
      var isMgr = mine.role === 'manager';
      var vouch = check('המוזמן מעל גיל 18, אני מכיר אותו וערב לו.');
      var out = h('div');
      var invite = me.canInvite && h('div', { class: 'card' }, h('h2', null, 'להזמין חבר'), vouch.el, h('div', { class: 'row' }, button('ליצור קישור הזמנה', function () {
        if (!vouch.box.checked) return toast(ERRORS.vouch);
        return api('POST', '/invite', { c: cid, vouch: true }).then(function (r) {
          var link = location.origin + location.pathname + '#invite=' + r.code;
          out.textContent = '';
          add(out, shareLink(link, 'קישור לאדם אחד, תקף לשבוע', 'הזמנה לקהילה שלנו בפרגון'));
        });
      })), out);
      var community = current;
      var rules = h('details', { class: 'card' }, h('summary', null, 'כללי הקהילה'), rulesCard(community),
        h('p', null, h('a', { href: '../takanon/', target: '_blank', rel: 'noopener' }, 'התקנון המלא (טיוטה)')));
      show(h('h1', null, 'חברי הקהילה (' + j.members.length + ')'), rules, isMgr && me.canInvite ? linkCard(cid, alive) : null, invite, j.members.map(function (m) {
        var self = m.id === me.id;
        return h('div', { class: 'card' }, h('span', { class: 'who' }, m.name), ' ',
          h('span', { class: 'meta' }, [m.role === 'manager' ? 'מנהל' : '', m.invitedBy ? 'בהזמנת ' + m.invitedBy : '', m.status && m.status !== 'active' ? 'מוקפא' : '', m.blocked ? 'חסום אצלך' : ''].filter(Boolean).join(' · ')),
          !self && h('details', null, h('summary', null, 'פעולות'), h('div', { class: 'row' },
            h('button', { type: 'button', class: 'line', onclick: function () { reportDialog('person', m.id); } }, 'דיווח'),
            m.blocked ? button('לבטל חסימה', function () { return api('POST', '/block', { person: m.id, on: false }).then(route); }, 'line')
              : h('button', { type: 'button', class: 'line', onclick: function () { blockPerson(m.id, m.name); } }, 'חסימה'),
            isMgr && button(m.role === 'manager' ? 'להוריד מניהול' : 'למנות למנהל', function () {
              return api('POST', '/community/role', { c: cid, person: m.id, role: m.role === 'manager' ? 'member' : 'manager' }).then(route);
            }, 'line'),
            isMgr && m.canFreeze && h('button', { type: 'button', class: 'danger', onclick: function () {
              confirmDo('להקפיא את ' + m.name + '?', 'החשבון ייחסם מיד בכל הקהילות עד שנאמן הרשת ישחרר.', 'להקפיא', function () { return api('POST', '/admin/freeze', { person: m.id, action: 'freeze' }).then(route); });
            } }, 'הקפאה'),
            isMgr && (m.role !== 'manager' || me.admin) && h('button', { type: 'button', class: 'danger', onclick: function () {
              confirmDo('להוציא את ' + m.name + ' מהקהילה?', 'כדי לחזור תידרש הזמנה חדשה.', 'להוציא', function () { return api('POST', '/community/remove', { c: cid, person: m.id }).then(route); });
            } }, 'הוצאה מהקהילה'))));
      }), h('div', { class: 'row' }, h('button', { type: 'button', class: 'danger', onclick: function () {
        confirmDo('לצאת מהקהילה?', 'לא תראו יותר את התוכן שלה.', 'לצאת', function () { return api('POST', '/community/leave', { c: cid }).then(function () { current = null; return refresh(); }); });
      } }, 'לצאת מהקהילה')));
    });
  }

  /* ---------- תור המנהל והנאמן ---------- */
  function decide(type, id, action) {
    return api('POST', '/queue/decide', { type: type, id: id, action: action }).then(function (j) {
      if (j.stillOpen) toast('הוסתר. הדיווח נשאר פתוח לנאמן הרשת.');
      route();
    });
  }
  function pendingCard(type, x) {
    return h('div', { class: 'card' }, h('span', { class: 'who' }, x.author), ' ', h('span', { class: 'meta' }, when(x.at) + (x.appealed ? ' · ביקשו בדיקה חוזרת' : '')),
      x.text && h('div', { class: 'text' }, x.text),
      type === 'image' && h('div', { class: 'photos' }, photo('/queue/image/' + x.id, null, null, 'תמונה שמחכה לאישור')),
      h('div', { class: 'row' }, button('לאשר', function () { return decide(type, x.id, 'approve'); }), button('לדחות', function () { return decide(type, x.id, 'reject'); }, 'danger')));
  }
  function reportCard(r) {
    var reason = (REASONS.filter(function (x) { return x[0] === r.reason; })[0] || [])[1] || r.reason;
    var what = { post: 'פוסט', comment: 'תגובה', image: 'תמונה', person: 'אדם' }[r.type];
    var photos = h('div', { class: 'photos' });
    return h('div', { class: 'card' }, h('div', { class: 'who' }, 'דיווח על ' + what + ': ' + reason),
      h('div', { class: 'meta' }, 'של ' + r.ownerName + ' · דיווח: ' + r.reporter + ' · ' + when(r.created_at)),
      r.note && h('div', { class: 'note' }, r.note), r.text && h('div', { class: 'text' }, r.text),
      // תמונה מדווחת נטענת רק בלחיצה, כדי שאף אחד לא ייחשף אליה בלי לרצות
      r.images.length ? [h('div', { class: 'row' }, button('להציג את התמונה', function (b) {
        r.images.forEach(function (id) { photos.appendChild(photo('/queue/image/' + id, null, null, 'תמונה שדווחה')); }); b.hidden = true;
      }, 'line')), photos] : null,
      h('div', { class: 'row' },
        button(r.type === 'person' ? 'טופל' : 'להסתיר', function () { return decide('report', r.id, 'remove'); }, 'danger'),
        (r.reason !== 'kids' || me.admin) && button(r.type === 'person' ? 'אין בעיה' : 'להשאיר גלוי', function () { return decide('report', r.id, 'keep'); }, 'line'),
        me.admin && h('button', { type: 'button', class: 'danger', onclick: function () { freezeDialog(r.owner, r.ownerName); } }, 'הקפאה או הרחקה')));
  }
  function joinCard(x) {
    var vouch = check('מעל גיל 18, אני מכיר את האדם וערב לו.');
    function send(action) {
      return api('POST', '/join/decide', { id: x.id, action: action, vouch: vouch.box.checked }).then(route);
    }
    return h('div', { class: 'card' }, h('div', { class: 'who' }, 'בקשת הצטרפות: ' + x.name),
      h('div', { class: 'meta' }, [x.email, x.existing ? 'כבר חבר ברשת' : '', when(x.at)].filter(Boolean).join(' · ')),
      vouch.el, h('div', { class: 'row' },
        button('לאשר', function () { if (!vouch.box.checked) return toast(ERRORS.vouch); return send('approve'); }),
        button('לסרב', function () { return send('reject'); }, 'danger')));
  }
  // כל התמונות בתצוגה אחת. אפשר לסמן תמונה רק אחרי שהיא נטענה ונראתה על המסך, ואין "לסמן הכול"
  function reviewImages(list, alive) {
    if (!list.length) return null;
    var boxes = [], send = h('button', { type: 'button', disabled: true }, 'לאשר את המסומנות');
    function count() {
      var n = boxes.filter(function (b) { return b.box.checked; }).length;
      send.disabled = !n; send.textContent = n ? 'לאשר את המסומנות (' + n + ')' : 'לאשר את המסומנות';
    }
    send.addEventListener('click', function () {
      var chosen = boxes.filter(function (b) { return b.box.checked; });
      send.disabled = true;
      var ok = 0, failed = null;
      chosen.reduce(function (p, b, i) {
        return p.then(function () {
          if (!alive()) return;
          send.textContent = 'מאשר ' + (i + 1) + ' מתוך ' + chosen.length;
          return api('POST', '/queue/decide', { type: 'image', id: b.id, action: 'approve' }).then(function () { ok++; }, function (e) { failed = e; });
        });
      }, Promise.resolve()).then(function () {
        toast(failed ? 'אושרו ' + ok + '. ' + explain(failed) : 'אושרו ' + ok + ' תמונות.');
        if (alive()) route();
      });
    });
    var cards = list.map(function (x) {
      var pick = check('ראיתי, לאשר'); pick.box.disabled = true; pick.box.addEventListener('change', count);
      boxes.push({ id: x.id, box: pick.box });
      var img = photo('/queue/image/' + x.id, null, null, 'תמונה ש' + x.author + ' שלח ומחכה לאישור');
      img.addEventListener('load', function () { whenSeen(img, function () { pick.box.disabled = false; }); });
      return h('div', { class: 'card review' }, h('span', { class: 'who' }, x.author), ' ', h('span', { class: 'meta' }, when(x.at) + (x.appealed ? ' · ביקשו בדיקה חוזרת' : '')),
        x.text && h('div', { class: 'text' }, x.text), h('div', { class: 'photos' }, img), pick.el,
        h('div', { class: 'row' }, button('לדחות', function () { return decide('image', x.id, 'reject'); }, 'danger')));
    });
    return [h('h2', null, 'תמונות (' + list.length + ')'), cards, h('div', { class: 'bulk' }, send)];
  }
  function whenSeen(el, fn) {
    if (!window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (list) {
      var e = list[list.length - 1];
      if (e.intersectionRatio >= .6) { io.disconnect(); fn(); }
    }, { threshold: [.6] });
    io.observe(el);
  }
  function span(ms) {
    var m = Math.round(ms / 60000);
    return m < 60 ? m + ' דקות' : m < 48 * 60 ? Math.round(m / 60) + ' שעות' : Math.round(m / 1440) + ' ימים';
  }
  function statsCard(s) {
    return h('div', { class: 'card' }, h('h2', null, 'השבוע בקהילה'), h('ul', null,
      h('li', null, 'נכנסו: ' + s.entered7 + ' מתוך ' + s.members),
      h('li', null, 'פרסמו: ' + s.posted7),
      h('li', null, s.medianWait === null ? 'עדיין לא אושרו תמונות החודש.' : 'תמונה חיכתה לאישור בדרך כלל ' + span(s.medianWait) + ' (30 יום אחרונים).'),
      s.oldestPending === null ? null : h('li', null, 'התמונה שמחכה הכי הרבה: ' + span(s.oldestPending))),
      h('p', { class: 'meta' }, 'ספירות בלבד, בלי מעקב אחרי אנשים.'));
  }

  /* ---------- התראות ---------- */
  function registration() { return 'serviceWorker' in navigator && window.PushManager ? navigator.serviceWorker.getRegistration() : Promise.resolve(null); }
  function stopPush() {
    var auth = token;
    return registration().then(function (reg) { return reg && reg.pushManager.getSubscription(); }).then(function (sub) {
      if (!sub) return;
      return fetch(API + '/push/off', { method: 'POST', headers: { Authorization: 'Bearer ' + auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }), credentials: 'omit' })
        .catch(function () {}).then(function () { return sub.unsubscribe(); });
    });
  }
  function pushCard(alive) {
    var card = h('div', { class: 'card', hidden: true });
    Promise.all([api('GET', '/push/key'), registration()]).then(function (res) {
      var key = res[0].key, reg = res[1];
      if (!alive() || !key || !reg || !window.Notification) return;
      return reg.pushManager.getSubscription().then(function (sub) {
        function draw(on) {
          card.textContent = ''; card.hidden = false;
          add(card, [h('h2', null, 'התראה לטלפון'),
            h('p', null, on ? 'התראות פועלות במכשיר הזה.' : 'התראה כשמשהו מחכה לאישור או כשיש דיווח.'),
            h('p', { class: 'meta' }, 'בלי תוכן בהתראה, עד אחת בעשר דקות, ובלי התראות בשבת ובחג.'),
            h('div', { class: 'row' }, on ? button('לכבות במכשיר הזה', function () { return stopPush().then(function () { draw(false); }); }, 'line')
              : button('להפעיל התראות', function () {
                return Notification.requestPermission().then(function (p) {
                  if (p !== 'granted') return toast('ההתראות חסומות בדפדפן. אפשר לאפשר אותן בהגדרות האתר.');
                  var raw = atob(key.replace(/-/g, '+').replace(/_/g, '/'));
                  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, function (c) { return c.charCodeAt(0); }) })
                    .then(function (s) { return api('POST', '/push', { endpoint: s.endpoint }); }).then(function () { draw(true); });
                });
              }))]);
        }
        draw(!!sub);
        // המכשיר כבר רשום בדפדפן: מוודאים שגם השרת יודע (למשל אחרי כניסה מחדש)
        if (sub) api('POST', '/push', { endpoint: sub.endpoint }).catch(function () {});
      });
    }).catch(function () {});
    return card;
  }
  function queueView(alive) {
    var cid = current.id;
    return Promise.all([api('GET', '/queue?c=' + cid), api('GET', '/stats?c=' + cid)]).then(function (res) {
      if (!alive()) return;
      var q = res[0], joins = q.joins || [];
      var n = q.reports.length + q.images.length + q.posts.length + q.comments.length + joins.length;
      show(h('h1', null, 'מחכה לאישור (' + n + ')'),
        q.reports.map(reportCard),
        joins.map(joinCard),
        reviewImages(q.images, alive),
        q.posts.map(function (x) { return pendingCard('post', x); }),
        q.comments.map(function (x) { return pendingCard('comment', x); }),
        !n && h('p', { class: 'empty' }, 'הכול טופל.'),
        pushCard(alive), statsCard(res[1]));
    });
  }
  function freezeDialog(id, name) {
    var sel = h('select', null, [['freeze', 'להקפיא'], ['unfreeze', 'לשחרר מהקפאה'], ['expel', 'להרחיק מהרשת']].map(function (a) { return h('option', { value: a[0] }, a[1]); }));
    dialog('טיפול בחשבון: ' + name, field('פעולה', sel), 'לבצע', function () {
      return api('POST', '/admin/freeze', { person: id, action: sel.value }).then(route);
    });
  }
  function adminMember(cid, m) {
    var manage = m.role === 'manager';
    return h('div', { class: 'comment' }, h('span', { class: 'who' }, m.name), ' ',
      h('span', { class: 'meta' }, [manage ? 'מנהל' : '', m.admin ? 'נאמן הרשת' : '', m.status === 'frozen' ? 'מוקפא' : m.status === 'expelled' ? 'הורחק' : ''].filter(Boolean).join(' · ')),
      h('div', { class: 'row' },
        m.status === 'active' && button(manage ? 'להוריד מניהול' : 'למנות למנהל', function () {
          return api('POST', '/community/role', { c: cid, person: m.id, role: manage ? 'member' : 'manager' }).then(route);
        }, 'line'),
        m.id !== me.id && !m.admin && h('button', { type: 'button', class: 'line', onclick: function () { freezeDialog(m.id, m.name); } }, 'הקפאה או הרחקה'),
        h('button', { type: 'button', class: 'line', onclick: function () {
          var full = h('input', { type: 'text', maxlength: 60, value: m.name });
          dialog('תיקון שם', field('שם מלא', full), 'לשמור', function () { return api('POST', '/admin/rename', { person: m.id, fullName: full.value }).then(route); });
        } }, 'תיקון שם')));
  }
  function adminCommunity(c) {
    var people = h('div');
    return h('div', { class: 'card' }, h('span', { class: 'who' }, c.name), ' ', h('span', { class: 'meta' }, 'חברים: ' + c.members),
      c.managers.length ? h('div', { class: 'meta' }, 'מנהלים: ' + c.managers.join(', '))
        : h('div', { class: 'note' }, 'אין מנהל פעיל. צריך למנות אחד.'),
      h('div', { class: 'row' }, button('להציג חברים', function (btn) {
        return api('GET', '/admin/members?c=' + c.id).then(function (j) {
          people.textContent = '';
          add(people, j.members.length ? j.members.map(function (m) { return adminMember(c.id, m); }) : [h('p', { class: 'meta' }, 'אין חברים.')]);
          btn.hidden = true;
        });
      }, 'line')), people);
  }
  function adminView(alive) {
    return Promise.all([api('GET', '/admin/reports'), api('GET', '/admin/overview')]).then(function (res) {
      if (!alive()) return;
      var q = res[0], o = res[1];
      var name = h('input', { type: 'text', maxlength: 60 }), strict = h('textarea', { maxlength: 500 });
      var type = h('select', null, TYPES.map(function (t) { return h('option', { value: t[0] }, t[1]); }));
      show(h('h1', null, 'נאמן הרשת'), q.reports.map(reportCard), q.images.map(function (x) { return pendingCard('image', x); }),
        !q.reports.length && !q.images.length && h('p', { class: 'empty' }, 'אין דיווחים שמחכים לנאמן.'),
        o.frozen.length ? [h('h2', null, 'חשבונות מוקפאים (' + o.frozen.length + ')'), o.frozen.map(function (p) {
          return h('div', { class: 'card' }, h('span', { class: 'who' }, p.name), ' ', h('span', { class: 'meta' }, p.communities || ''),
            h('div', { class: 'row' }, h('button', { type: 'button', class: 'line', onclick: function () {
              confirmDo('לשחרר את ' + p.name + ' מהקפאה?', 'החשבון והתוכן שלו יחזרו להיות פעילים.', 'לשחרר', function () { return api('POST', '/admin/freeze', { person: p.id, action: 'unfreeze' }).then(route); });
            } }, 'שחרור מהקפאה')));
        })] : null,
        h('h2', null, 'כל הקהילות (' + o.communities.length + ')'), o.communities.map(adminCommunity),
        h('div', { class: 'card' }, h('h2', null, 'לפתוח קהילה'), field('שם הקהילה', name), field('סוג', type), field('החמרה על כללי הרשת (לא חובה)', strict),
          h('div', { class: 'row' }, button('לפתוח', function () {
            return api('POST', '/community', { name: name.value, type: type.value, strictness: strict.value }).then(function (j) { current = j.community; view = 'people'; return refresh(); });
          }))));
    });
  }

  /* ---------- שלי ---------- */
  function mineView(alive) {
    return api('GET', '/blocks').then(function (j) {
      if (!alive()) return;
      show(h('h1', null, me.name),
        h('div', { class: 'card' }, h('h2', null, 'חסומים'), j.blocked.length ? j.blocked.map(function (p) {
          return h('div', { class: 'row' }, h('span', null, p.name), button('לבטל חסימה', function () { return api('POST', '/block', { person: p.id, on: false }).then(route); }, 'line'));
        }) : h('p', { class: 'meta' }, 'אין.')),
        h('div', { class: 'card' }, h('h2', null, 'המידע שלי'),
          h('div', { class: 'row' }, button('להוריד את המידע שלי', function () {
            return request('GET', '/me/export').then(function (r) { return r.blob(); }).then(function (b) {
              var u = URL.createObjectURL(b), a = h('a', { href: u, download: 'pirgun-my-data.json' });
              document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 10000);
            });
          }, 'line')),
          h('p', null, h('a', { href: '../takanon/', target: '_blank', rel: 'noopener' }, 'תקנון ופרטיות'), ' · ', h('a', { href: '../yeladim/', target: '_blank', rel: 'noopener' }, 'ילדים ובטיחות'))),
        h('div', { class: 'row' }, button('יציאה מהחשבון', logout, 'line'),
          h('button', { type: 'button', class: 'danger', onclick: function () {
            var word = h('input', { type: 'text', maxlength: 10, autocomplete: 'off' });
            dialog('מחיקת החשבון', h('div', null, h('p', null, 'הפוסטים, התמונות והתגובות יימחקו ואי אפשר לשחזר. תוכן שנמצא בבדיקה בעקבות דיווח נשמר עד לסיומה. מנהל יחיד של קהילה עם חברים נוספים ממנה קודם מנהל אחר.'), field('כדי לאשר כתבו: מחיקה', word)), 'למחוק את החשבון', function () {
              if (word.value.trim() !== 'מחיקה') { toast('צריך לכתוב "מחיקה".'); return false; }
              return api('DELETE', '/me', { confirm: 'מחיקה' }).then(function () { logout(); toast('החשבון נמחק.'); });
            });
          } }, 'מחיקת החשבון')));
    });
  }

  window.addEventListener('hashchange', function () { if (readHash()) route(); });
  // "חזור" בטלפון חוזר למסך הקודם
  window.addEventListener('popstate', function (e) {
    Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (d) { d.remove(); });
    if (!me) return;
    view = (e.state && e.state.view) || 'wall'; route();
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && me && !tabs.hidden) badges(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', function (e) {
    if (e.data === 'queue' && me) { openQueue = true; route(); }
  });
  function start() {
    if (!API || !token) return loginView();
    api('GET', '/me').then(function (j) { apply(j); route(); }).catch(function (e) {
      if (e.code === 'login') return logout();
      show(h('div', { class: 'card' }, h('p', null, explain(e)), h('div', { class: 'row' }, button('לנסות שוב', start), button('יציאה', logout, 'line'))));
    });
  }
  if ('serviceWorker' in navigator && !LOCAL) navigator.serviceWorker.register('sw.js').catch(function () {});
  start();
})();
