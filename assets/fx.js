/* עומק קל: כריכות ספרים תלת-ממדיות, ועלייה עדינה של כרטיסים בגלילה. בלי JS הכול גלוי ושטוח. */
(function () {
  var imgs = document.querySelectorAll(".bk-c>img, #sfarim .h-car>a>img");
  for (var i = 0; i < imgs.length; i++) {
    var img = imgs[i], wrap = document.createElement("span"), in3d = document.createElement("span");
    in3d.className = "fx-3d";
    if (img.parentNode.classList.contains("bk-c")) { img.parentNode.insertBefore(in3d, img); in3d.appendChild(img); continue; }
    wrap.className = "fx-book"; wrap.style.width = img.style.width || "150px";
    img.style.width = "100%"; img.parentNode.insertBefore(wrap, img); wrap.appendChild(in3d); in3d.appendChild(img);
  }
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("fx-show"); e.target.classList.remove("fx-wait"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -5% 0px" });
  var els = document.querySelectorAll("main :is(.bk, .biz li, .o-card, .h-cat, .sh-card, .dom>*, .card)");
  if (els.length > 150) return; // דפי בית עם מאות כרטיסים: בלי אנימציית העלייה (חוסמת את הטלפון)
  // קודם כל המדידות ורק אז השינויים: מדידה אחרי כל שינוי מחשבת את הפריסה מחדש (18 שניות בדפי הבית בשפות עם מאות כרטיסים)
  var below = [].filter.call(els, function (el) { var r = el.getBoundingClientRect(); return !el.classList.contains("rv") && r.top >= innerHeight && r.height < innerHeight; });
  below.forEach(function (el) { el.classList.add("fx-wait"); io.observe(el); });
  // רשת ביטחון (reveal-net): אחרי כמה שניות שום דבר לא נשאר שקוף.
  setTimeout(function () { below.forEach(function (el) { if (el.classList.contains("fx-wait")) { el.classList.add("fx-show"); el.classList.remove("fx-wait"); } }); }, 6000);
})();

/* הטיה תלת-ממדית עדינה (6 מעלות) לפי מקום האצבע או העכבר, ופתיחת כריכה כשהספר במרכז המסך */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a-rm")) return;
  var SEL = ".bk, .biz li a, .o-card, .h-cat, .h-q figure, .h-ways a, .dom>a, .k-top10 li a", cur = null, raf = 0, ev = null;
  function reset() { if (cur) { cur.style.removeProperty("--rx"); cur.style.removeProperty("--ry"); cur = null; } }
  function draw() {
    raf = 0;
    if (!cur || !ev) return;
    var r = cur.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
    cur.style.setProperty("--ry", (x * 12).toFixed(1) + "deg");
    cur.style.setProperty("--rx", (-y * 12).toFixed(1) + "deg");
  }
  function move(e) {
    var el = e.target.closest && e.target.closest(SEL);
    if (el !== cur) { reset(); cur = el; if (el) el.classList.add("fx-tilt"); }
    if (!el) return;
    ev = e; if (!raf) raf = requestAnimationFrame(draw);
  }
  addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") move(e); }, { passive: true });
  addEventListener("pointerdown", move, { passive: true });
  ["pointerup", "pointercancel"].forEach(function (n) { addEventListener(n, function (e) { if (e.pointerType !== "mouse") setTimeout(reset, 180); }, { passive: true }); });
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle("fx-open", e.isIntersecting); });
  }, { rootMargin: "-35% 0px -35% 0px" });
  var books = document.querySelectorAll(".bk-c, .fx-book");
  for (var i = 0; i < books.length; i++) io.observe(books[i]);
})();
