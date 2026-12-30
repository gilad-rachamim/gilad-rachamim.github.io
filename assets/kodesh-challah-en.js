/* הפרשת חלה: מחשבון לפי טבלת פניני הלכה, ורשימת שמות שנשמרת בטלפון */
(function () {
  function $(i) { return document.getElementById(i); }
  var posek = $("ch-posek"), flour = $("ch-flour"), kg = $("ch-kg"), paper = $("kr-paper");
  if (!flour || !paper) return;
  function ev(n) { try { if (window.gtag) gtag("event", n, { tool: "hafrashat_challah" }); } catch (e) {} }
  function fmt(g) { return (g / 1000).toFixed(3) + ' kg'; }
  function morocco(g) {
    if (flour.value !== "white" && flour.value !== "whole") return "The Rav answered about wheat flour. For other flour, ask a rav.";
    if ($("ch-cook").checked) return "Dough for frying, like sfenj: the Rav answered that challah is not separated at all. For dough for cooking, ask a rav.";
    if (g < 1500) return "Do not separate (less than a kilo and a half). Check whether there are doughs that combine.";
    if ($("ch-juice").checked && !$("ch-minor").checked) return "With fruit juice or milk without water, the Rav answered: separate with a blessing. With eggs only, ask a rav.";
    if ($("ch-minor").checked) return "There is no answer from the Rav here about the case you marked. Ask a rav.";
    return "Separate challah with a blessing.";
  }
  function calc() {
    var o = flour.options[flour.selectedIndex], br = +o.getAttribute("data-br"), no = +o.getAttribute("data-no");
    var g = Math.round(parseFloat(String(kg.value).replace(",", ".")) * 1000), r;
    if (!(g > 0)) r = "Enter the flour weight.";
    else if (posek && posek.value === "ma") r = morocco(g);
    else if (g < no) r = "According to the table this is below the amount for separating (without a blessing from " + fmt(no) + "). Check whether there are other doughs that combine with it.";
    else if (g < br) r = "Separate without a blessing. With a blessing only from " + fmt(br) + ".";
    else {
      var why = [];
      if ($("ch-cook").checked) why.push("dough for cooking or frying");
      if ($("ch-juice").checked) why.push("kneaded without a liquid that counts");
      if ($("ch-minor").checked) why.push("grain is not the majority");
      r = why.length ? "Separate without a blessing (" + why.join(", ") + ")." : "Separate challah with a blessing.";
    }
    $("ch-res").textContent = r;
    $("ch-other").textContent = paper.getAttribute("data-nusach") === "sef"
      ? 'Sephard siddur: with a blessing from 1560 grams; as an act of piety without a blessing from about 1.5 kg; according to the Chazon Ish, 2250 grams.'
      : "Siddur of the Edot HaMizrach: with a blessing from 1566.5 grams; according to the Ben Ish Chai, 2497 grams.";
  }
  [posek, flour, kg, $("ch-cook"), $("ch-juice"), $("ch-minor")].filter(Boolean).forEach(function (el) {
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
      b.setAttribute("aria-label", "Delete " + x.n);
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
    var t = "Names for prayer at hafrashat challah:\n" + names.map(line).join("\n") + "\nhttps://hakelim.com/kodesh/hafrashat-challah/";
    ev("share"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
  });
  $("s1-print").addEventListener("click", function () { ev("print"); window.print(); });
  draw();
})();
