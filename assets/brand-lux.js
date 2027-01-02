/* כפתור "לשמור את הדף" בדף מתנה אישי (brand.json: "lux"). */
(function () {
  "use strict";
  var b = document.querySelector(".lx-save"), hint = document.querySelector(".lx-hint");
  if (!b) return;
  var url = location.origin + location.pathname;
  function say(t) { if (hint) hint.textContent = t; }
  function copy() {
    if (!navigator.clipboard) return say(url);
    navigator.clipboard.writeText(url).then(function () { say("הקישור הועתק. אפשר להדביק אותו בהודעה לעצמך ✨"); }, function () { say(url); });
  }
  b.addEventListener("click", function () {
    try { window.gtag && window.gtag("event", "brand_save_click"); } catch (e) {}
    if (navigator.share) navigator.share({ title: document.title, url: url }).catch(function (e) { if (!e || e.name !== "AbortError") copy(); });
    else copy();
  });
})();
