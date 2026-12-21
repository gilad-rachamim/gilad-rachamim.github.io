/* טופס הזמנה לכלי ממותג: בונה הודעת וואטסאפ מוכנה אל גילעד. בלי שרת, בלי שמירה, בלי חיוב. */
(function () {
  "use strict";
  var f = document.querySelector("[data-order]"); if (!f) return;
  var $ = function (s) { return f.querySelector(s); };
  var go = $("[data-o-go]"), sum = $("[data-o-sum]");
  var plans = { "290": "Un outil à votre marque (290 ₪)", "590": "Pack d’outils pour votre site (590 ₪)", "990": "Entreprise numérique (990 ₪)" };
  function upd() {
    var tools = [].map.call(f.querySelectorAll("input[name=tool]:checked"), function (i) { return i.value; });
    var pl = $("[data-o-plan]"), plan = pl ? pl.value : "", max = plan === "290" ? 1 : 3;
    var name = $("[data-o-name]").value.trim(), tel = $("[data-o-phone]").value.trim();
    var msg = "Bonjour Gilad Rachamim, je viens de la page : " + (f.getAttribute("data-o-from") || "Calculateur pour experts-comptables") + " et j’aimerais voir un aperçu à mes couleurs.\n" +
      (plan ? "Formule : " + plans[plan] + "\n" : "") + "Outils : " + (tools.join(", ") || "Pas encore choisi") +
      "\nNom du cabinet : " + (name || "—") + "\nWhatsApp pour les demandes : " + (tel || "—") +
      "\nSite : " + $("[data-o-site]").value + "\nCouleur : " + $("[data-o-color]").value +
      "\n(J’enverrai le logo plus tard dans la conversation)" + (src ? "\n[" + src + "]" : "");
    go.href = "https://wa.me/972584049049?text=" + encodeURIComponent(msg);
    sum.textContent = tools.length > max ? "Cette formule comprend au maximum " + (max === 1 ? "un outil" : "trois outils") + ". Vous pouvez continuer, nous ajusterons ensemble." : (tools.length === 0 ? "Aucun outil choisi pour l’instant, " : tools.length === 1 ? "Un outil choisi, " : "Vous avez choisi " + tools.length + " outils, ") + (plan ? plans[plan] : "aperçu offert") + ".";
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
