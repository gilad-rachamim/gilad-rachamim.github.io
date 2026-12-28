/* טופס הזמנה לכלי ממותג: בונה הודעת וואטסאפ מוכנה אל גילעד. בלי שרת, בלי שמירה, בלי חיוב. */
(function () {
  "use strict";
  var f = document.querySelector("[data-order]"); if (!f) return;
  var $ = function (s) { return f.querySelector(s); };
  var go = $("[data-o-go]"), sum = $("[data-o-sum]");
  var plans = { "290": "Uma ferramenta com sua marca (290 ₪)", "590": "Pacote de ferramentas para seu site (590 ₪)", "990": "Empresa digital (990 ₪)" };
  function upd() {
    var tools = [].map.call(f.querySelectorAll("input[name=tool]:checked"), function (i) { return i.value; });
    var pl = $("[data-o-plan]"), plan = pl ? pl.value : "", max = plan === "290" ? 1 : 3;
    var name = $("[data-o-name]").value.trim(), tel = $("[data-o-phone]").value.trim();
    var msg = "Olá Gilad Rachamim, venho da página: " + (f.getAttribute("data-o-from") || "Calculadora para contadores") + " e gostaria de ver uma prévia com minhas cores.\n" +
      (plan ? "Plano: " + plans[plan] + "\n" : "") + "Ferramentas: " + (tools.join(", ") || "Ainda sem escolher") +
      "\nNome do escritório: " + (name || "—") + "\nWhatsApp para consultas: " + (tel || "—") +
      "\nSite: " + $("[data-o-site]").value + "\nCor: " + $("[data-o-color]").value +
      "\n(O logo eu envio depois na conversa)" + (src ? "\n[" + src + "]" : "");
    go.href = "https://wa.me/972584049049?text=" + encodeURIComponent(msg);
    sum.textContent = tools.length > max ? "Este plano inclui no máximo " + (max === 1 ? "uma ferramenta" : "três ferramentas") + ". Pode continuar, ajustaremos juntos." : (tools.length === 0 ? "Por enquanto você não escolheu nenhuma ferramenta, " : tools.length === 1 ? "Uma ferramenta escolhida, " : "Você escolheu " + tools.length + " ferramentas, ") + (plan ? plans[plan] : "visualização de presente") + ".";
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
