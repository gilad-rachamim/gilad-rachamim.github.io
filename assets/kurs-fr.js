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

/* חלון תחתון לקורס (16.12.2026, גילעד). רק אחרי שכלי הצליח (toolUsed) או בגלילה של 40% מהדף, לעולם לא בכניסה לדף.
   מוצג רק בדפים שיש בהם פס הקורס (kurs-band) – כך כל ההחרגות (מצוקה, תפילה, אבל, שפות, אפליקציה) חלות גם כאן.
   פעם ב-30 יום. אירועים: kurs_pop (show / yes / no / store). */
(function () {
  var K = "hk-kurs-pop", EVERY = 30 * 864e5, orig = window.toolUsed, touched = false, queued = false;
  if (!orig) return;
  document.addEventListener("pointerdown", function () { touched = true; }, { once: true, capture: true });
  document.addEventListener("keydown", function () { touched = true; }, { once: true, capture: true });
  function ev(a) { if (window.gtag) gtag("event", "kurs_pop", { action: a, tool: document.body.getAttribute("data-tool") || location.pathname }); }
  function recent() { try { return Date.now() - (+localStorage.getItem(K) || 0) < EVERY; } catch (e) { return true; } }
  function show() {
    var band = document.querySelector(".kurs-band");
    if (!band || !band.offsetParent || recent()) return;
    try { localStorage.setItem(K, String(Date.now())); } catch (e) { return; }
    var box = document.createElement("aside");
    box.className = "kurs-pop no-print";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-labelledby", "kurs-pop-h");
    box.innerHTML = '<button type="button" class="kurs-pop-x" data-p="no" aria-label="Fermer">×</button>' +
      '<span class="kurs-pop-g" aria-hidden="true">🎁</span>' +
      '<b id="kurs-pop-h">12 requêtes prêtes à l’emploi pour Claude, en cadeau</b>' +
      '<p>Copiez, collez, et ça marche. Gratuit, directement par e-mail.</p>' +
      '<a class="kurs-pop-yes" data-p="gift" href="/matana/claude/?utm_source=pop">Recevoir le cadeau (en hébreu)</a>' +
      '<a class="kurs-pop-wa" data-p="wa" href="https://wa.me/972584049049?text=' + encodeURIComponent('Cadeau') + '" rel="noopener">Envie aussi d’un guide bonus ? Écrivez-moi « Cadeau » sur WhatsApp</a>' +
      '<a class="kurs-pop-store" data-p="yes" data-kurs="popup" href="/kelim/claude/kurs/?utm_source=pop">Et le cours Claude complet, 147 ₪ (en hébreu) →</a>';
    var nav = document.querySelector(".hk-bnav");
    if (nav && nav.offsetHeight) box.style.bottom = (nav.offsetHeight + 8) + "px";
    box.addEventListener("click", function (e) {
      var t = e.target.closest("[data-p]");
      if (!t) return;
      ev(t.getAttribute("data-p"));
      if (t.tagName === "BUTTON") box.remove();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") box.remove(); });
    document.body.appendChild(box);
    ev("show");
  }
  /* גם בגלילה: מי שהגיע ל-40% מהדף (לא בדפי השינה) */
  var t0 = Date.now();
  addEventListener("scroll", function () {
    var h = document.documentElement;
    if (queued || Date.now() - t0 < 8000 || /^\/nefesh\/(shena|meditatzia|raash-lavan|neshima|rega|hetkef)/.test(location.pathname)) return;
    if ((scrollY + innerHeight) / h.scrollHeight < .4) return;
    var a = document.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    queued = true; show();
  }, { passive: true });
  window.toolUsed = function () {
    var r = orig.apply(this, arguments);
    if (touched && !queued) { queued = true; setTimeout(show, 6000); }
    return r;
  };
})();
