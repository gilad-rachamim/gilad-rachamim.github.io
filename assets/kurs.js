/* הפניות לקורס + קישור שותף (24.11.2026).
   1) כל a[data-kurs] שולח אירוע GA4 kurs_click עם placement.
   2) ?s=<קוד> נשמר 30 יום ב-localStorage ושולח shutaf_visit; כפתורי קנייה a[data-kurs-buy="kurs|kvutza|bdika|skilim|shivuk|kartis"]
      מוחלפים לקישור של אותו שותף מתוך /assets/shutafim-kurs.json. קוד לא מוכר = הקישור הרגיל.
   3) קישורים לדף הקורס נושאים את קוד השותף הלאה. */
(function () {
  var K = "kurs-s", DAY = 864e5, MAXD = 30;
  var q = new URLSearchParams(location.search), code = (q.get("s") || "").toLowerCase();
  if (code && !/^[a-z0-9_-]{2,30}$/.test(code)) code = "";
  var st = null;
  try { st = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) {}
  if (st && Date.now() - st.t > MAXD * DAY) st = null;
  if (code && (!st || st.c !== code)) {
    st = { c: code, t: Date.now() };
    try { localStorage.setItem(K, JSON.stringify(st)); } catch (e) {}
    if (window.gtag) gtag("event", "shutaf_visit", { code: code });
  }
  var cur = st && st.c;
  var links = document.querySelectorAll('a[href*="/kelim/claude/kurs/"]');
  if (cur) for (var i = 0; i < links.length; i++) {
    var u = links[i].getAttribute("href");
    if (u.indexOf("s=") < 0) links[i].setAttribute("href", u + (u.indexOf("?") < 0 ? "?" : "&") + "s=" + cur);
  }
  var buys = document.querySelectorAll("[data-kurs-buy]");
  if (cur && buys.length) {
    fetch("/assets/shutafim-kurs.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (m) {
      var o = m && m[cur]; if (!o) return;
      for (var j = 0; j < buys.length; j++) { var h = o[buys[j].getAttribute("data-kurs-buy")]; if (h && /^https:\/\/payhip\.com\//.test(h)) buys[j].setAttribute("href", h); }
    }).catch(function () {});
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-kurs]");
    if (a && window.gtag) gtag("event", "kurs_click", { placement: a.getAttribute("data-kurs"), shutaf: cur || "" });
    var f = e.target.closest && e.target.closest("[data-founder]");
    if (f && window.gtag) gtag("event", "founder_click", { placement: f.getAttribute("data-founder"), tool: document.body.getAttribute("data-tool") || location.pathname });
    var w = e.target.closest && e.target.closest("[data-shutaf-wa]");
    if (w && window.gtag) gtag("event", "shutaf_wa_click", { source: w.getAttribute("data-shutaf-wa") });
    var m = e.target.closest && e.target.closest("[data-shutaf]");
    if (m && window.gtag) gtag("event", "shutaf_click", { amount: m.getAttribute("data-shutaf"), source: m.getAttribute("data-src") || "" });
  });
  document.addEventListener("toggle", function (e) {
    var d = e.target;
    if (d && d.open && d.hasAttribute && d.hasAttribute("data-bonus-faq") && window.gtag) {
      var sm = d.querySelector("summary");
      gtag("event", "bonus_faq_open", { question: sm ? sm.textContent.slice(0, 80) : "" });
    }
  }, true);
})();

/* חלון תחתון: קורס Claude, ובביקור אחר הספר "איך לחיות כמו מיליארדרים" (25.12.2026, גילעד).
   רק אחרי שכלי הצליח (toolUsed) או בגלילה של 40% מהדף, לעולם לא בכניסה. לכל היותר חלון אחד בביקור,
   כל אחד פעם ב-30 יום, יום לפחות ביניהם, וסגירה משתיקה את שניהם לשבוע.
   רק בדפים שיש בהם פס הקורס (kurs-band) ובדף הבית, כך שהחרגות המצוקה, התפילה, האבל, השפות והאפליקציה חלות גם כאן.
   אירועים: matana_pop (show / yes / no), kurs_pop (show / yes / no / gift / wa), sefer_pop (show / yes / no), erka_pop (show / open / no).
   ערכת שולחן שבת (25.12.2026): סוג שלישי בתור, ובקדימות מרביעי עד שישי בצהריים ובדפי הפרשה והסיפורים.
   לא מוצגת משישי 14:00 עד מוצאי שבת, לא בחג, ולא למי שכבר נרשם. */
(function () {
  var DAY = 864e5, EVERY = 30 * DAY, orig = window.toolUsed, touched = false, queued = false;
  var path = location.pathname, home = document.body.getAttribute("data-tool") === "kelim_home";
  var K = { matana: "hk-matana-pop", kurs: "hk-kurs-pop", sefer: "hk-sefer-pop", erka: "hk-erka-pop" };
  /* 30.12.2026: מתנה בהרשמה, לפי תחום הדף */
  var matanaTo = /^\/kelim\/(claude|tichnut|atarim)\//.test(path) ? "claude" : "kelim";
  /* דפי הפרשה והסיפורים בעברית: שם מוצעת רק הערכה. לא בדף השינה ולא בדף ההקדשה. */
  var kodesh = /^\/kodesh\/(sipurim|parasha)\//.test(path) && !/laila|hakdasha|\/(en|ru|fr|es)\//.test(path);
  /* שעון ישראל: שבת (משישי 14:00 עד שבת 21:00) וימים טובים, כולל ערביהם */
  function il() {
    var o = {}, now = new Date();
    new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", weekday: "short", hour: "numeric", hourCycle: "h23" })
      .formatToParts(now).forEach(function (x) { o[x.type] = x.value; });
    var h = +o.hour, tov = /^(Tishri (1|2|10|15|22)|Nisan (15|21)|Sivan 6)$/;
    function heb(t) {
      var m = {};
      new Intl.DateTimeFormat("en-US-u-ca-hebrew", { timeZone: "Asia/Jerusalem", month: "long", day: "numeric" })
        .formatToParts(t).forEach(function (x) { m[x.type] = x.value; });
      return m.month + " " + m.day;
    }
    var rest = (o.weekday === "Fri" && h >= 14) || (o.weekday === "Sat" && h < 21) ||
      (tov.test(heb(now)) && h < 21) || (h >= 14 && tov.test(heb(new Date(+now + DAY))));
    return { rest: rest, before: o.weekday === "Wed" || o.weekday === "Thu" || (o.weekday === "Fri" && h < 14) };
  }
  document.addEventListener("pointerdown", function () { touched = true; }, { once: true, capture: true });
  document.addEventListener("keydown", function () { touched = true; }, { once: true, capture: true });
  function ev(n, a) { if (window.gtag) gtag("event", n + "_pop", { action: a, tool: document.body.getAttribute("data-tool") || path }); }
  function at(k) { return +localStorage.getItem(k) || 0; }
  function pick() {
    try {
      var now = Date.now();
      if (sessionStorage.getItem("hk-pop") || now - at("hk-pop-off") < 7 * DAY || now - Math.max(at(K.matana), at(K.kurs), at(K.sefer), at(K.erka)) < DAY) return "";
      var t = il(), erka = now - at(K.erka) >= EVERY && !at("hk-erka-in") && !t.rest;
      if (erka && (t.before || kodesh)) return "erka";
      /* הספר על כסף לא מוצע למי שנמצא בדף על חוב, הלוואה או אבטלה */
      var matana = now - at(K.matana) >= EVERY && !at("hk-matana-in") && !t.rest;
      /* המתנה קודמת לחלון הקורס */
      var ok = { matana: matana, kurs: !matana && now - at(K.kurs) >= EVERY, sefer: now - at(K.sefer) >= EVERY && !/halva|chov|avtala|minus|pitur|hotzaa-lapoal/.test(path), erka: erka };
      if (kodesh && !document.querySelector(".kurs-band")) return "";
      return Object.keys(ok).filter(function (k) { return ok[k]; }).sort(function (a, b) { return at(K[a]) - at(K[b]); })[0] || "";
    } catch (e) { return ""; }
  }
  var HTML = {
    matana: '<span class="kurs-pop-g" aria-hidden="true">🎁</span>' +
      '<b id="kurs-pop-h">מתנה בחינם, באהבה</b>' +
      '<p>' + (matanaTo === "claude" ? "12 בקשות מוכנות ל-Claude" : "מתנת הכלים") + ' – השאירו מייל ונשלח לכם.</p>' +
      '<a class="kurs-pop-yes" data-p="yes" href="/matana/' + matanaTo + '/?utm_source=atar">שלחו לי</a>',
    kurs: '<span class="kurs-pop-g" aria-hidden="true">🎁</span>' +
      '<b id="kurs-pop-h">12 בקשות מוכנות ל-Claude, מתנה</b>' +
      '<p>מעתיקים, מדביקים, וזה עובד. בחינם, ישר למייל.</p>' +
      '<a class="kurs-pop-yes" data-p="gift" href="/matana/claude/?utm_source=pop">לקבל את המתנה</a>' +
      '<a class="kurs-pop-wa" data-p="wa" href="https://wa.me/972584049049?text=' + encodeURIComponent('מתנה') + '" rel="noopener">רוצים גם מדריך בונוס? כתבו לי "מתנה" בוואטסאפ</a>' +
      '<a class="kurs-pop-store" data-p="yes" data-kurs="popup" href="/kelim/claude/kurs/?utm_source=pop">ולקורס Claude המלא, 147 ₪ ←</a>',
    sefer: '<img src="/assets/sfarim-kesef-2.webp" alt="" width="90" height="128" style="display:block;margin:0 auto .5rem;border-radius:6px">' +
      '<b id="kurs-pop-h">איך לחיות כמו מיליארדרים</b>' +
      '<p>ספר על כסף לזוגות צעירים, מאת גילעד רחמים. 15 פרקים קצרים, ב-18 ₪.</p>' +
      '<a class="kurs-pop-yes" data-p="yes" href="/kelim/chanut/sefer-kesef-lezugot/?utm_source=pop">להציץ בספר</a>',
    erka: '<span class="kurs-pop-g" aria-hidden="true">🕯️</span>' +
      '<b id="kurs-pop-h">ערכת שבת במייל, כל חמישי</b>' +
      '<p>10 דברי תורה של דקה וחידון לילדים. בחינם.</p>' +
      '<button type="button" class="kurs-pop-yes" data-p="open">הירשמו לערכה</button>' +
      '<form class="erka-form" hidden method="POST" data-ref="erka-pop" action="https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec">' +
      '<input type="hidden" name="מקור" value="מתנה: parasha">' +
      '<div class="erka-hp" aria-hidden="true"><input type="text" name="_honey" tabindex="-1" autocomplete="off"></div>' +
      '<input type="email" name="email" required autocomplete="email" placeholder="המייל שלכם" aria-label="מייל" dir="ltr">' +
      '<label class="erka-chk"><input type="checkbox" name="מאשר/ת קבלת עדכונים" value="כן" required><span>אני מאשר/ת לקבל במייל את המתנה וגם עדכונים והצעות (כולל פרסומות). אפשר להסיר בכל רגע.</span></label>' +
      '<button type="submit">שלחו לי את הערכה</button><p class="erka-msg" role="status"></p></form>'
  };
  function show() {
    var band = document.querySelector(".kurs-band");
    if (!home && !kodesh && (!band || !band.offsetParent)) return;
    if (document.documentElement.classList.contains("is-app") || matchMedia("(display-mode: standalone)").matches) return;
    var n = pick(); if (!n) return;
    /* המקטע עצמו על המסך: לא מציגים מעליו את אותה הצעה, וננסה בגלילה הבאה */
    var own = document.getElementById("shabat");
    if (n === "erka" && own) { var r = own.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { queued = false; return; } }
    try { localStorage.setItem(K[n], String(Date.now())); sessionStorage.setItem("hk-pop", "1"); } catch (e) { return; }
    var box = document.createElement("aside");
    box.className = "kurs-pop no-print no-app";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-labelledby", "kurs-pop-h");
    box.innerHTML = '<button type="button" class="kurs-pop-x" data-p="no" aria-label="סגירה">×</button>' + HTML[n];
    var nav = document.querySelector(".hk-bnav");
    if (nav && nav.offsetHeight) box.style.bottom = (nav.offsetHeight + 8) + "px";
    function close() { try { localStorage.setItem("hk-pop-off", String(Date.now())); } catch (e) {} box.remove(); }
    box.addEventListener("click", function (e) {
      var t = e.target.closest("[data-p]");
      if (!t) return;
      var p = t.getAttribute("data-p");
      ev(n, p);
      if (p === "no") close();
      if (p === "open") { var f = box.querySelector("form"); f.hidden = false; t.remove(); f.querySelector("input[type=email]").focus(); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.isConnected) close(); });
    document.body.appendChild(box);
    ev(n, "show");
  }
  /* גם בגלילה: מי שהגיע ל-40% מהדף (לא בדפי השינה) */
  var t0 = Date.now();
  addEventListener("scroll", function () {
    var h = document.documentElement;
    if (queued || Date.now() - t0 < 8000 || /^\/nefesh\/(shena|meditatzia|raash-lavan|neshima|rega|hetkef)/.test(path)) return;
    if ((scrollY + innerHeight) / h.scrollHeight < .4) return;
    var a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    queued = true; show();
  }, { passive: true });
  if (orig) window.toolUsed = function () {
    var r = orig.apply(this, arguments);
    if (touched && !queued) { queued = true; setTimeout(show, 6000); }
    return r;
  };
})();

/* הרשמה לערכת שולחן השבת מדף הבית ומהחלון: אותם שדות כמו בדף /matana/parasha/. ref אומר מאיפה נרשמו. */
(function () {
  /* הודעה ברורה כשלא סימנו את תיבת האישור */
  document.addEventListener("invalid", function (e) { if (e.target.closest && e.target.closest(".erka-form") && e.target.type === "checkbox") e.target.setCustomValidity("כדי לקבל את המתנה צריך לסמן את תיבת האישור"); }, true);
  document.addEventListener("change", function (e) { if (e.target.type === "checkbox" && e.target.closest(".erka-form")) e.target.setCustomValidity(""); });
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f.classList || !f.classList.contains("erka-form")) return;
    e.preventDefault();
    if (!f.reportValidity() || f.elements._honey.value) return;
    var fd = new FormData(f), q = new URLSearchParams(location.search), ref = f.getAttribute("data-ref");
    fd.append("_page", location.pathname);
    fd.append("ref", ref);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (k) { if (q.get(k)) fd.append(k, q.get(k)); });
    var btn = f.querySelector("button[type=submit]"), msg = f.querySelector(".erka-msg");
    btn.disabled = true; msg.textContent = "שולח…";
    /* 29.12.2026: לא מחכים לתשובת השרת (היא איטית ואטומה) - אחרי שנייה מציגים "נרשמתם"; כשל רשת עדיין מוצג */
    var sent = fetch(f.action, { method: "POST", body: fd, mode: "no-cors", keepalive: true });
    var shown = false, ok = function () {
      if (shown) return;
      shown = true;
      try { localStorage.setItem("hk-erka-in", String(Date.now())); } catch (x) {}
      if (window.gtag) gtag("event", "generate_lead", { page: "parasha", channel: ref });
      if (window.fbq) fbq("track", "Lead", { content_name: "parasha" });
      btn.hidden = true;
      msg.innerHTML = 'נרשמתם! הערכה בדרך למייל. <a href="/matana/parasha/toda/" style="color:inherit">להורדה עכשיו ←</a>';
    };
    var t = setTimeout(ok, 1000);
    sent.then(function () { clearTimeout(t); ok(); }, function () {
      clearTimeout(t); shown = true; btn.hidden = false; btn.disabled = false; msg.textContent = "לא נשלח, נסו שוב";
    });
  });
})();

