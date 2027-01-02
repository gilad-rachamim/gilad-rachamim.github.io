/* הפרשת חלה: מחשבון לפי טבלת פניני הלכה, ורשימת שמות שנשמרת בטלפון */
(function () {
  function $(i) { return document.getElementById(i); }
  var posek = $("ch-posek"), flour = $("ch-flour"), kg = $("ch-kg"), paper = $("kr-paper");
  if (!posek || !flour || !paper) return;
  function ev(n) { try { if (window.gtag) gtag("event", n, { tool: "hafrashat_challah" }); } catch (e) {} }
  function fmt(g) { return (g / 1000).toFixed(3) + ' ק"ג'; }
  function morocco(g) {
    if (flour.value !== "white" && flour.value !== "whole") return "הרב ענה על קמח חיטה. לקמח אחר שאלו רב.";
    if ($("ch-cook").checked) return "בצק לטיגון, כמו ספינג': הרב ענה שלא מפרישים כלל. לבצק לבישול שאלו רב.";
    if (g < 1500) return 'לא מפרישים (פחות מקילו וחצי). בדקו אם יש בצקים שמצטרפים.';
    if ($("ch-juice").checked && !$("ch-minor").checked) return "עם מי פירות או חלב בלי מים הרב ענה: מפרישים בברכה. עם ביצים בלבד שאלו רב.";
    if ($("ch-minor").checked) return "על המקרה שסימנתם אין כאן תשובה של הרב. שאלו רב.";
    return "מפרישים חלה בברכה.";
  }
  function calc() {
    var o = flour.options[flour.selectedIndex], br = +o.getAttribute("data-br"), no = +o.getAttribute("data-no");
    var g = Math.round(parseFloat(String(kg.value).replace(",", ".")) * 1000), r;
    if (!(g > 0)) r = "הזינו את משקל הקמח.";
    else if (posek.value === "ma") r = morocco(g);
    else if (g < no) r = "לפי הטבלה אין כאן שיעור הפרשה (בלי ברכה מפרישים מ-" + fmt(no) + "). בדקו אם יש בצקים שמצטרפים.";
    else if (g < br) r = "מפרישים בלי ברכה. בברכה רק מ-" + fmt(br) + ".";
    else {
      var why = [];
      if ($("ch-cook").checked) why.push("בצק לבישול או לטיגון");
      if ($("ch-juice").checked) why.push("נלוש בלי משקה חשוב");
      if ($("ch-minor").checked) why.push("הדגן אינו רוב");
      r = why.length ? "מפרישים בלי ברכה (" + why.join(", ") + ")." : "מפרישים חלה בברכה.";
    }
    $("ch-res").textContent = r;
    $("ch-other").textContent = paper.getAttribute("data-nusach") === "sef"
      ? 'סידור ספרד: בברכה מ-1560 גרם; ממידת חסידות בלי ברכה מכ-1.5 ק"ג; לחזון איש 2250 גרם.'
      : "סידור עדות המזרח: בברכה מ-1566.5 גרם; לבן איש חי 2497 גרם.";
  }
  [posek, flour, kg, $("ch-cook"), $("ch-juice"), $("ch-minor")].forEach(function (el) {
    el.addEventListener("input", calc); el.addEventListener("change", calc);
  });
  flour.addEventListener("change", function () { ev("challah_calc"); });
  kg.addEventListener("change", function () { ev("challah_calc"); });
  new MutationObserver(calc).observe(paper, { attributes: true, attributeFilter: ["data-nusach"] });
  calc();

  var KEY = "kodesh-challah-names", names = [];
  try { names = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(names)); } catch (e) {} }
  function line(x) { return x.n + (x.f ? " – " + x.f : ""); }
  function draw() {
    var ul = $("ch-list"); ul.textContent = "";
    names.forEach(function (x, i) {
      var li = document.createElement("li"), s = document.createElement("span"), b = document.createElement("button");
      s.textContent = line(x); b.type = "button"; b.className = "tk-done"; b.textContent = "✕";
      b.setAttribute("aria-label", "למחוק את " + x.n);
      b.addEventListener("click", function () { names.splice(i, 1); save(); draw(); });
      li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
    $("ch-wa").hidden = !names.length;
  }
  $("ch-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $("ch-name").value.trim(), f = $("ch-for").value.trim();
    if (!n) return;
    names.push({ n: n, f: f }); save(); draw(); ev("challah_name");
    $("ch-name").value = ""; $("ch-for").value = ""; $("ch-name").focus();
  });
  $("ch-wa").addEventListener("click", function () {
    var t = "שמות לתפילה בהפרשת חלה:\n" + names.map(line).join("\n") + "\nhttps://hakelim.com/kodesh/hafrashat-challah/";
    ev("share"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
  });
  $("s1-print").addEventListener("click", function () { ev("print"); window.print(); });
  draw();
})();
