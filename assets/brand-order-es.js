/* טופס הזמנה לכלי ממותג: בונה הודעת וואטסאפ מוכנה אל גילעד. בלי שרת, בלי שמירה, בלי חיוב. */
(function () {
  "use strict";
  var f = document.querySelector("[data-order]"); if (!f) return;
  var $ = function (s) { return f.querySelector(s); };
  var go = $("[data-o-go]"), sum = $("[data-o-sum]");
  var plans = { "290": "Una herramienta con su marca (290 ₪)", "590": "Paquete de herramientas para su sitio (590 ₪)", "990": "Empresa digital (990 ₪)" };
  function upd() {
    var tools = [].map.call(f.querySelectorAll("input[name=tool]:checked"), function (i) { return i.value; });
    var pl = $("[data-o-plan]"), plan = pl ? pl.value : "", max = plan === "290" ? 1 : 3;
    var name = $("[data-o-name]").value.trim(), tel = $("[data-o-phone]").value.trim();
    var msg = "Hola Gilad Rachamim, vengo de la página: " + (f.getAttribute("data-o-from") || "Calculadora para contadores") + " y me gustaría ver una vista previa con mis colores.\n" +
      (plan ? "Plan: " + plans[plan] + "\n" : "") + "Herramientas: " + (tools.join(", ") || "Todavía sin elegir") +
      "\nNombre del estudio: " + (name || "—") + "\nWhatsApp para consultas: " + (tel || "—") +
      "\nSitio: " + $("[data-o-site]").value + "\nColor: " + $("[data-o-color]").value +
      "\n(El logo lo enviaré más tarde en la conversación)" + (src ? "\n[" + src + "]" : "");
    go.href = "https://wa.me/972584049049?text=" + encodeURIComponent(msg);
    sum.textContent = tools.length > max ? "Este plan incluye como máximo " + (max === 1 ? "una herramienta" : "tres herramientas") + ". Puede continuar, lo ajustaremos juntos." : (tools.length === 0 ? "Por ahora no eligió ninguna herramienta, " : tools.length === 1 ? "Una herramienta elegida, " : "Eligió " + tools.length + " herramientas, ") + (plan ? plans[plan] : "vista de regalo") + ".";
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
