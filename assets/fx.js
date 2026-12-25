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
  for (var j = 0; j < els.length; j++) {
    if (els[j].getBoundingClientRect().top < innerHeight || els[j].classList.contains("rv")) continue;
    els[j].classList.add("fx-wait"); io.observe(els[j]);
  }
})();
