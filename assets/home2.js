/* דף הבית 17.12.2026: תפריט שמסמן את האזור, קרוסלת ספרים, מונים, הדגמת חתימה והמלצת קורס בגלילה */
(function () {
  var d = document, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  function ev(n, p) { if (window.gtag) gtag("event", n, p || {}); }
  function all(s) { return [].slice.call(d.querySelectorAll(s)); }

  var links = all('.h-nav a[href^="#"]');
  function mark() {
    var cur = null;
    links.forEach(function (a) { var t = d.querySelector(a.getAttribute("href")); if (t && t.getBoundingClientRect().top < innerHeight * .45) cur = a; });
    links.forEach(function (a) { a.classList.toggle("on", a === cur); });
  }
  addEventListener("scroll", mark, { passive: true });

  /* לולאה בטלפון: עותק של כל הספרים מכל צד; כשהגלילה נעצרת על עותק, קופצים בשקט לספר המקורי */
  var car = d.querySelector(".h-car");
  if (car && car.children.length > 1 && matchMedia("(max-width:759px)").matches) (function () {
    var real = [].slice.call(car.children), n = real.length, wait;
    function copy(a) { var c = a.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; return c; }
    real.forEach(function (a) { car.appendChild(copy(a)); });
    real.forEach(function (a) { car.insertBefore(copy(a), real[0]); });
    function mid(el) { var r = el.getBoundingClientRect(); return r.left + r.width / 2; }
    function jump(from, to) {
      car.style.scrollSnapType = "none";
      car.scrollLeft += mid(to) - mid(from);
      car.style.scrollSnapType = "";
    }
    function settle() {
      var m = mid(car), best = 0;
      [].forEach.call(car.children, function (el, i) { if (Math.abs(mid(el) - m) < Math.abs(mid(car.children[best]) - m)) best = i; });
      if (best < n) jump(car.children[best], car.children[best + n]);
      else if (best >= 2 * n) jump(car.children[best], car.children[best - n]);
    }
    car.scrollLeft += mid(real[0]) - mid(car);
    car.addEventListener("scroll", function () { clearTimeout(wait); wait = setTimeout(settle, 140); }, { passive: true });
  })();

  all("[data-car]").forEach(function (b) {
    b.addEventListener("click", function () {
      var c = d.querySelector(".h-car");
      c.scrollBy({ left: +b.getAttribute("data-car") * (c.firstElementChild.offsetWidth + 16), behavior: still ? "auto" : "smooth" });
    });
  });

  if (!still && window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        var el = e.target, full = el.textContent, n = parseInt(full, 10), t0 = null;
        if (!n) return;
        requestAnimationFrame(function step(t) {
          t0 = t0 || t;
          var k = Math.min(1, (t - t0) / 900);
          el.textContent = k < 1 ? Math.round(n * k) + full.replace(/\d+/, "") : full;
          if (k < 1) requestAnimationFrame(step);
        });
      });
    });
    all("[data-count]").forEach(function (el) { io.observe(el); });
  }

  var pad = d.querySelector(".h-pad");
  if (pad) {
    var cv = pad.querySelector("canvas"), x = cv.getContext("2d"), down = false, signed = false;
    var done = d.querySelector(".h-done"), clr = d.querySelector("[data-clear]");
    x.lineWidth = 6; x.lineCap = "round"; x.lineJoin = "round"; x.strokeStyle = "#0a2a8a";
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    pad.querySelector("[data-sign]").addEventListener("click", function () { pad.classList.add("on"); ev("sign_demo", { action: "open" }); });
    cv.addEventListener("pointerdown", function (e) { if (!pad.classList.contains("on")) return; down = true; var p = pos(e); x.beginPath(); x.moveTo(p[0], p[1]); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", function (e) { if (!down) return; var p = pos(e); x.lineTo(p[0], p[1]); x.stroke(); });
    cv.addEventListener("pointerup", function () { if (!down) return; down = false; done.hidden = clr.hidden = false; if (!signed) { signed = true; ev("sign_demo", { action: "signed" }); } });
    clr.addEventListener("click", function () { x.clearRect(0, 0, cv.width, cv.height); done.hidden = clr.hidden = true; });
  }

  var send = d.querySelector("[data-send]");
  if (send) send.addEventListener("click", function () {
    var u = "https://chromewebstore.google.com/detail/ckjmijllmaoooihonpedfajaofhbegfg?utm_source=hakelim&utm_medium=send_self";
    ev("tosaf_send");
    if (navigator.share) navigator.share({ title: "תוסף לחתימה על PDF בג׳ימייל", url: u }).catch(function () {});
    else location.href = "https://wa.me/?text=" + encodeURIComponent("תוסף לחתימה על PDF בג׳ימייל (להתקנה במחשב): " + u);
  });

  /* המלצת קורס תוך כדי גלילה: אחרי 30 שניות ו-60% מהדרך עד אזור הקורס והלאה; פעם ב-30 יום (מפתח משותף עם החלון שבכלים) */
  var K = "hk-kurs-pop", start = Date.now(), shown = false;
  function recent() { try { return Date.now() - (+localStorage.getItem(K) || 0) < 30 * 864e5; } catch (e) { return true; } }
  function pop() {
    var h = d.documentElement;
    if (shown || recent() || h.classList.contains("in-app") || h.classList.contains("hk-app")) return;
    if (Date.now() - start < 8000 || (scrollY + innerHeight) / h.scrollHeight < .4) return;
    var a = d.activeElement;
    if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
    var k = d.getElementById("kurs"), r = k && k.getBoundingClientRect();
    if (r && r.top < innerHeight && r.bottom > 0) return;
    shown = true;
    try { localStorage.setItem(K, String(Date.now())); } catch (e) { return; }
    var box = d.createElement("aside");
    box.className = "kurs-pop no-print";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-labelledby", "kurs-pop-h");
    box.innerHTML = '<button type="button" class="kurs-pop-x" data-p="no" aria-label="סגירה">×</button>' +
      '<span class="kurs-pop-g" aria-hidden="true">🎁</span>' +
      '<b id="kurs-pop-h">12 בקשות מוכנות ל-Claude, מתנה</b>' +
      '<p>מעתיקים, מדביקים, וזה עובד. בחינם, ישר למייל.</p>' +
      '<a class="kurs-pop-yes" data-p="gift" href="/matana/claude/?utm_source=pop">לקבל את המתנה</a>' +
      '<a class="kurs-pop-wa" data-p="wa" href="https://wa.me/972584049049?text=' + encodeURIComponent('מתנה') + '" rel="noopener">רוצים גם מדריך בונוס? כתבו לי "מתנה" בוואטסאפ</a>' +
      '<a class="kurs-pop-store" data-p="yes" data-kurs="popup" href="/kelim/claude/kurs/?utm_source=pop">ולקורס Claude המלא, 147 ₪ ←</a>';
    var nav = d.querySelector(".hk-bnav");
    if (nav && nav.offsetHeight) box.style.bottom = (nav.offsetHeight + 8) + "px";
    box.addEventListener("click", function (e) {
      var t = e.target.closest("[data-p]");
      if (!t) return;
      ev("kurs_pop", { action: t.getAttribute("data-p"), tool: "kelim_home" });
      if (t.tagName === "BUTTON") box.remove();
    });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") box.remove(); });
    d.body.appendChild(box);
    ev("kurs_pop", { action: "show", tool: "kelim_home" });
  }
  addEventListener("scroll", pop, { passive: true });
})();

/* קיפול רשימות ארוכות בטלפון. התוכן נשאר בדף (גוגל), רק מוסתר עד לחיצה */
(function () {
  if (location.hash.length > 1) return;
  [["#movilim .mv-grid", "להציג עוד כלים"], ["#movilim .mv-chips", "להציג עוד אפשרויות"], ["#tchumim .dom", "להציג את כל התחומים"]].forEach(function (p) {
    var el = document.querySelector(p[0]);
    if (!el || el.children.length < 8) return;
    el.classList.add("h-fold");
    var b = document.createElement("button");
    b.type = "button"; b.className = "h-more"; b.textContent = p[1] + " ↓";
    b.addEventListener("click", function () { el.classList.remove("h-fold"); b.remove(); if (window.gtag) gtag("event", "home_more", { list: p[0] }); });
    el.parentNode.insertBefore(b, el.nextSibling);
  });
})();
