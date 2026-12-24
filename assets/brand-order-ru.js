/* טופס הזמנה לכלי ממותג: בונה הודעת וואטסאפ מוכנה אל גילעד. בלי שרת, בלי שמירה, בלי חיוב. */
(function () {
  "use strict";
  var f = document.querySelector("[data-order]"); if (!f) return;
  var $ = function (s) { return f.querySelector(s); };
  var go = $("[data-o-go]"), sum = $("[data-o-sum]");
  var plans = { "290": "Один брендированный инструмент (290 ₪)", "590": "Набор инструментов для сайта (590 ₪)", "990": "Цифровой бизнес (990 ₪)" };
  function upd() {
    var tools = [].map.call(f.querySelectorAll("input[name=tool]:checked"), function (i) { return i.value; });
    var pl = $("[data-o-plan]"), plan = pl ? pl.value : "", max = plan === "290" ? 1 : 3;
    var name = $("[data-o-name]").value.trim(), tel = $("[data-o-phone]").value.trim();
    var msg = "Здравствуйте, Гилад Рахамим, я пришёл со страницы " + (f.getAttribute("data-o-from") || "Калькулятор для бухгалтеров") + " и буду рад предпросмотру в моих цветах.\n" +
      (plan ? "Пакет: " + plans[plan] + "\n" : "") + "Инструменты: " + (tools.join(", ") || "Пока не выбрал") +
      "\nНазвание фирмы: " + (name || "—") + "\nWhatsApp для заявок: " + (tel || "—") +
      "\nСайт: " + $("[data-o-site]").value + "\nЦвет: " + $("[data-o-color]").value +
      "\n(Отправлю логотип позже в переписке)" + (src ? "\n[" + src + "]" : "");
    go.href = "https://wa.me/972584049049?text=" + encodeURIComponent(msg);
    sum.textContent = tools.length > max ? "В этот пакет входит до " + (max === 1 ? "одного инструмента" : "трёх инструментов") + ". Можно продолжить, договоримся в переписке." : (tools.length === 0 ? "Инструменты ещё не выбраны, " : tools.length === 1 ? "выбран один инструмент, " : "выбрано инструментов: " + tools.length + " , ") + (plan ? plans[plan] : "предпросмотр в подарок") + ".";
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
