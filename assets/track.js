// מעקב Google Analytics 4: אירועי המרה (לידים, ווטסאפ, טלפון, איש קשר, PDF).
// נטען רק כש-GA_ID מוגדר ב-build.py. בלי gtag – לא עושה כלום.
// הכלים של גילעד רחמים (/kelim/, /kodesh/): האירועים tool_use{site,tool}, tool_install, request_tool, donate_click, share
// נשלחים מ-assets/kelim.js (window.toolUsed / window.kelimEv), שנטען רק בדפים האלה.
(function () {
  function ev(name, params) { if (window.gtag) window.gtag('event', name, params || {}); }
  // פלייליסט לברית: אירוע נפרד לכל סגנון (playlist_dati וכו'), כדי שבדוח האירועים יופיעו חמש שורות בלי שום הגדרה.
  // נמדד גם קישור לספוטיפי וגם כפתור הנגן, כי לחיצה בתוך הנגן עצמו לא נספרת.
  document.addEventListener('click', function (e) {
    var p = e.target.closest && e.target.closest('[data-playlist]');
    if (!p) return;
    ev('playlist_' + p.getAttribute('data-playlist'), { style: p.getAttribute('data-style'), action: p.tagName === 'A' ? 'open_spotify' : 'play_here', page: location.pathname });
  }, true);
  // טופס הכיבודים: נספר רק כשיש מה לשלוח. נמדדים מספר המכובדים והנוסח, בלי שמות.
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-kibudim-send]');
    if (!b || b.getAttribute('data-ready') !== '1') return;
    ev('kibudim_send', { page: location.pathname, honors: Number(b.getAttribute('data-count')), nusach: b.getAttribute('data-nusach') });
  }, true);
  // כלי ההורים (מעקב אחרי הברית, פרטים למוהל): נספר רק כשיש מה לשלוח, בלי שום תוכן.
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-maasi-send]');
    if (!b || b.getAttribute('data-ready') !== '1') return;
    ev('maasi_send', { page: location.pathname, tool: b.getAttribute('data-maasi-send'), items: Number(b.getAttribute('data-count')) });
  }, true);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href');
    var where = { page: location.pathname };
    // דף המוהלים: שליחה להורים היא לא פנייה אליי, לכן אירוע נפרד לכל כלי (share_parents_hazmana וכו') ולא whatsapp_click.
    if (a.hasAttribute('data-share')) { ev('share_parents_' + a.getAttribute('data-share'), where); return; }
    // תוסף הכרום: כל לחיצה על "להוסיף לכרום" (קישור לחנות), עם המקום בדף שממנו לחצו.
    // הורדת אפליקציה (כרגע APK מהאתר; כשתעלה ל-Play הקישור יתחלף לחנות והאירוע יישאר): app_download{app, store}
    if (a.hasAttribute('data-app-dl')) { ev('app_download', { page: location.pathname, app: a.getAttribute('data-app-dl'), store: /play\.google\.com/.test(h) ? 'play' : 'apk' }); return; }
    if (/chromewebstore\.google\.com/.test(h)) {
      // בטלפון אי אפשר להתקין תוסף: במקום לפתוח את החנות שולחים את הקישור למחשב (למטה).
      if (window.hkPhone) { e.preventDefault(); window.hkSendToPc(a.getAttribute('data-store') || ''); return; }
      ev('tosaf_store_click', { page: location.pathname, from: a.getAttribute('data-store') || '' });
      if (document.body.getAttribute('data-tool') === 'machshev_chatima_tosaf' && window.toolUsed) window.toolUsed('', { how: 'store' });
      return;
    }
    if (/wa\.me|whatsapp/.test(h)) ev('whatsapp_click', where);
    else if (/t\.me\//.test(h)) ev('telegram_click', { page: location.pathname, bot: h.split('t.me/')[1].split('?')[0] });
    else if (h.indexOf('tel:') === 0) ev('phone_click', where);
    else if (/\.vcf($|\?)/.test(h)) ev('save_contact', where);
    else if (/\.pdf($|\?)/.test(h)) ev('guide_download', { page: location.pathname, file: h.split('?')[0].split('/').pop() });
    else if (/\/mohel\/shirim\//.test(h)) ev('shirim_click', where);
  }, true);
  // ליד = הגעה לעמוד התודה עם פרטים ב-hash (אמין יותר מאירוע submit, שנחתך במעבר דף).
  // נספר פעם אחת לכל ליד, גם אם מרעננים את עמוד התודה.
  if (location.pathname === '/mohel/todah/' && /(^|[#&])n=/.test(location.hash)) {
    var key = 'mohel-lead-counted-' + location.hash;
    var seen = false;
    try { seen = sessionStorage.getItem(key); sessionStorage.setItem(key, '1'); } catch (err) {}
    if (!seen) {
      var src = '';
      try { src = (JSON.parse(sessionStorage.getItem('mohel-utm') || '{}').utm_source) || ''; } catch (err) {}
      ev('generate_lead', { page: document.referrer ? new URL(document.referrer).pathname : '', source: src });
    }
  }
})();

// דקות פעילות (נקבע 11.11.2026): גוגל סופר זמן בעיקר בדיווח אחד ביציאה מהדף, ובטלפון הוא נאבד
// הרבה (סוגרים אפליקציה, נועלים מסך). אחי של גילעד שיחק רבע שעה בשחור ופתור ובדוח יצא 0 שניות.
// לכן כל דקה שהדף גלוי ובפוקוס נשלח active_minute. כל אירוע כזה נושא איתו גם את הזמן שנצבר (_et),
// כך שגם מדד "משך ההתעניינות" של גוגל מתעדכן, ומה שנאבד ביציאה הוא לכל היותר דקה.
// בדוח: אירועים ← active_minute לפי נתיב הדף = כמה דקות אנשים היו בכל דף.
(function () {
  if (!window.gtag) return;
  var STEP = 5000, MIN = 60000, CAP = 240;
  var acc = 0, n = 0, last = Date.now();
  function active() { return document.visibilityState === 'visible' && (!document.hasFocus || document.hasFocus()); }
  function tick() {
    var now = Date.now(), d = now - last;
    last = now;
    if (!active() || d > STEP * 3) return; // מחשב שנרדם או לשונית ברקע – לא נספר
    acc += d;
    if (acc >= MIN && n < CAP) {
      acc -= MIN; n++;
      window.gtag('event', 'active_minute', { page: location.pathname, minute: n });
    }
  }
  setInterval(tick, STEP);
  document.addEventListener('visibilitychange', function () { last = Date.now(); });
})();

// על מה לחצו (19.11.2026): link_click לכל קישור בדפי המוהל. בדפי הכלים (body[data-site]) זה נשלח מ-kelim.js, לכן לא כאן.
// בלי query string ובלי מידע אישי; קישורי הפוטר (footer_click) לא נספרים פעמיים.
(function () {
  document.addEventListener('click', function (e) {
    if (!window.gtag || document.body.hasAttribute('data-site')) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.closest('[data-ft],[data-copy],[data-share-tool]')) return;
    var raw = a.getAttribute('href') || '';
    if (raw.charAt(0) === '#' || /^javascript:/i.test(raw)) return;
    var u; try { u = new URL(a.href, location.href); } catch (err) { return; }
    var web = /^https?:$/.test(u.protocol);
    var area = a.closest('header,nav') ? 'header' : a.closest('footer') ? 'footer' : a.closest('form') ? 'tool' : 'body';
    window.gtag('event', 'link_click', {
      site: 'mohel', page: location.pathname,
      link_url: web ? (u.hostname + u.pathname).slice(0, 100) : u.protocol.replace(':', ''),
      link_text: (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
      link_area: area, outbound: web && u.hostname !== location.hostname ? 'true' : 'false'
    });
  }, true);
})();

// תוסף הכרום (10.12.2026): בטלפון כפתור החנות הופך ל"שלחו לעצמכם למחשב" (אירוע send_to_pc, בלי איסוף כתובות);
// במחשב (כרום/אדג') מופיע פס התקנה בדף הבית ובדפי כלים שיש להם פונקציה בתוסף.
(function () {
  var ua = navigator.userAgent || '', uad = navigator.userAgentData;
  var phone = !!(uad && uad.mobile) || /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var LINK = 'https://hakelim.com/go/tosaf/', SEND = '📲 שלחו לעצמכם למחשב';
  window.hkPhone = phone;
  function note(text) {
    var n = document.createElement('div');
    n.setAttribute('role', 'status');
    n.textContent = text;
    n.style.cssText = 'position:fixed;left:1rem;right:1rem;bottom:5rem;z-index:90;padding:.8rem 1rem;border-radius:12px;background:#0f172a;color:#fff;font-weight:700;text-align:center';
    document.body.appendChild(n);
    setTimeout(function () { n.remove(); }, 6000);
  }
  function fallback(from) {
    function mail(copied) {
      if (window.gtag) window.gtag('event', 'send_to_pc', { page: location.pathname, from: from, how: copied ? 'copy_mail' : 'mail' });
      note(copied ? 'הקישור הועתק. אפשר להדביק בהודעה לעצמכם או לשלוח במייל.' : 'פתחו במחשב: hakelim.com/go/tosaf');
      location.href = 'mailto:?subject=' + encodeURIComponent('התוסף לכרום – לפתוח במחשב') + '&body=' + encodeURIComponent(LINK);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(LINK).then(function () { mail(true); }, function () { mail(false); });
    else mail(false);
  }
  window.hkSendToPc = function (from) {
    if (!navigator.share) { fallback(from); return; }
    navigator.share({ title: 'התוסף לכרום של הכלים', text: 'לפתוח במחשב ולהוסיף לכרום (בחינם):', url: LINK }).then(function () {
      if (window.gtag) window.gtag('event', 'send_to_pc', { page: location.pathname, from: from, how: 'share' });
    }, function (err) {
      if (err && err.name === 'AbortError') { if (window.gtag) window.gtag('event', 'send_to_pc_cancel', { page: location.pathname, from: from }); return; }
      fallback(from);
    });
  };
  // [שורה ראשית, שם המקום באירוע]
  var BAR = {
    '/kelim/': ['בתוך ג׳ימייל ווטסאפ ווב: ניסוח, תמלול הודעות קוליות וחתימה על PDF', 'bar_home'],
    '/kelim/machshev/chatima/': ['קיבלתם PDF בג׳ימייל? כפתור ״מלא וחתום״ ליד הקובץ, בלי להוריד ולהעלות', 'bar_chatima'],
    '/kelim/machshev/pdf/': ['PDF שהגיע בג׳ימייל? ממלאים וחותמים בלחיצה אחת, וגם מכווצים', 'bar_pdf'],
    '/kelim/machshev/fax/': ['טופס שצריך לחתום ולשלוח? כפתור ״מלא וחתום״ ליד כל PDF בג׳ימייל', 'bar_fax'],
    '/kelim/machshev/kartisiot/': ['שומרים ומסדרים את כל הכרטיסיות בלחיצה, ישר מכרום', 'bar_kartisiot'],
    '/kelim/machshev/yoman-ivri/': ['תאריך עברי, חגים ופרשת השבוע בתוך יומן גוגל', 'bar_yoman'],
    '/kelim/machshev/achsun-google/': ['מפנים מקום בג׳ימייל: כפתורי ניקוי ישר בתוך המייל', 'bar_achsun'],
    '/kelim/machshev/gmail/': ['ניקוי ג׳ימייל וחתימה על PDF – כפתורים ישר בתוך המייל', 'bar_gmail']
  };
  function init() {
    if (phone) {
      Array.prototype.forEach.call(document.querySelectorAll('a[href*="chromewebstore.google.com"]'), function (a) {
        a.removeAttribute('target');
        if (a.classList.contains('btn')) { a.textContent = SEND; return; }
        var done = false, walk = document.createTreeWalker(a, NodeFilter.SHOW_TEXT), t;
        while ((t = walk.nextNode())) {
          var v = t.nodeValue.replace(/להוסיף( לכרום)?( בחינם)?( ←)?\s*$/, 'שלחו לעצמכם למחשב ←');
          if (v !== t.nodeValue) { t.nodeValue = v; done = true; }
        }
        if (!done) a.appendChild(document.createTextNode(' (' + SEND + ')'));
      });
      return;
    }
    var item = BAR[location.pathname];
    if (!item || !uad) return; // userAgentData קיים רק בדפדפני Chromium – רק שם אפשר להתקין
    var h1 = document.querySelector('h1');
    if (!h1) return;
    var host = h1.closest('header') || h1;
    var bar = document.createElement('aside');
    bar.className = 'hk-extbar';
    bar.setAttribute('aria-label', 'התוסף לכרום');
    bar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.9rem;box-sizing:border-box;max-width:60rem;margin:.8rem auto;padding:.7rem 1rem;border-radius:14px;background:#0f172a;color:#fff;border:2px solid #f97316';
    var text = document.createElement('b');
    text.textContent = '🧩 ' + item[0];
    var btn = document.createElement('a');
    btn.href = 'https://chromewebstore.google.com/detail/ckjmijllmaoooihonpedfajaofhbegfg?utm_source=hakelim&utm_medium=' + item[1];
    btn.target = '_blank';
    btn.rel = 'noopener';
    btn.setAttribute('data-store', item[1]);
    btn.textContent = 'להוסיף לכרום – בחינם';
    btn.style.cssText = 'display:inline-block;padding:.5rem 1.1rem;border-radius:999px;background:#f97316;color:#1a0d00;font-weight:800;text-decoration:none';
    bar.appendChild(text);
    bar.appendChild(btn);
    host.parentNode.insertBefore(bar, host.nextSibling);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
