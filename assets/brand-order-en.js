/* טופס הזמנה לכלי ממותג: בונה הודעת וואטסאפ מוכנה אל גילעד. בלי שרת, בלי שמירה, בלי חיוב. */
(function () {
  "use strict";
  var f = document.querySelector("[data-order]"); if (!f) return;
  var $ = function (s) { return f.querySelector(s); };
  var go = $("[data-o-go]"), sum = $("[data-o-sum]");
  var plans = { "290": "One branded tool (₪290)", "590": "Site tool kit (₪590)", "990": "Digital business (₪990)" };
  function upd() {
    var tools = [].map.call(f.querySelectorAll("input[name=tool]:checked"), function (i) { return i.value; });
    var pl = $("[data-o-plan]"), plan = pl ? pl.value : "", max = plan === "290" ? 1 : 3;
    var name = $("[data-o-name]").value.trim(), tel = $("[data-o-phone]").value.trim();
    var msg = "Hi Gilad Rachamim, I came from the page '" + (f.getAttribute("data-o-from") || "Calculator for accountants") + "' and I'd love a preview in my colors.\n" +
      (plan ? "Package: " + plans[plan] + "\n" : "") + "Tools: " + (tools.join(", ") || "I haven't chosen yet") +
      "\nFirm name: " + (name || "—") + "\nWhatsApp for inquiries: " + (tel || "—") +
      "\nSite: " + $("[data-o-site]").value + "\nColor: " + $("[data-o-color]").value +
      "\n(I'll send the logo later in the chat)" + (src ? "\n[" + src + "]" : "");
    go.href = "https://wa.me/972584049049?text=" + encodeURIComponent(msg);
    sum.textContent = tools.length > max ? "This package includes up to " + (max === 1 ? "one tool" : "three tools") + ". You can continue, and we'll coordinate in the chat." : (tools.length === 0 ? "No tools selected yet, " : tools.length === 1 ? "One tool selected, " : "Selected " + tools.length + " tools, ") + (plan ? plans[plan] : "Free preview") + ".";
  }
  var src = ""; try { src = new URLSearchParams(location.search).get("utm_source") || ""; } catch (e) {}
  go.addEventListener("click", function () {
    try { if (window.toolUsed) window.toolUsed("", { how: "order" }); } catch (e) {}
    try {
      if (window.gtag) window.gtag("event", "brand_order_click", {
        plan: ($("[data-o-plan]") || {}).value || "gift", tools: f.querySelectorAll("input[name=tool]:checked").length,
        site: $("[data-o-site]").value, source: src || "direct"
      });
    } catch (e) {}
  });
  f.addEventListener("input", upd); f.addEventListener("change", upd); upd();
})();
