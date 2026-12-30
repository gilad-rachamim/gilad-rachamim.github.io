/* הפרשת חלה: מחשבון לפי טבלת פניני הלכה, ורשימת שמות שנשמרת בטלפון */
(function () {
  function $(i) { return document.getElementById(i); }
  var posek = $("ch-posek"), flour = $("ch-flour"), kg = $("ch-kg"), paper = $("kr-paper");
  if (!flour || !paper) return;
  function ev(n) { try { if (window.gtag) gtag("event", n, { tool: "hafrashat_challah" }); } catch (e) {} }
  function fmt(g) { return (g / 1000).toFixed(3) + ' kg'; }
  function morocco(g) {
    if (flour.value !== "white" && flour.value !== "whole") return "Le Rav a répondu au sujet de la farine de blé. Pour une autre farine, interrogez un rav.";
    if ($("ch-cook").checked) return "Pâte à frire, comme les sfenj : le Rav a répondu qu’on ne prélève pas du tout. Pour une pâte destinée à être bouillie, interrogez un rav.";
    if (g < 1500) return "On ne prélève pas (moins d’un kilo et demi). Vérifiez s’il y a des pâtes qui s’additionnent.";
    if ($("ch-juice").checked && !$("ch-minor").checked) return "Avec du jus de fruits ou du lait, sans eau, le Rav a répondu : on prélève avec bénédiction. Avec des œufs seuls, interrogez un rav.";
    if ($("ch-minor").checked) return "Il n’y a pas ici de réponse du Rav sur le cas que vous avez coché. Interrogez un rav.";
    return "On prélève la hallah avec bénédiction.";
  }
  function calc() {
    var o = flour.options[flour.selectedIndex], br = +o.getAttribute("data-br"), no = +o.getAttribute("data-no");
    var g = Math.round(parseFloat(String(kg.value).replace(",", ".")) * 1000), r;
    if (!(g > 0)) r = "Saisissez le poids de la farine.";
    else if (posek && posek.value === "ma") r = morocco(g);
    else if (g < no) r = "D’après le tableau, la mesure n’est pas atteinte (sans bénédiction, on prélève dès" + fmt(no) + "). Vérifiez s’il y a des pâtes qui s’additionnent.";
    else if (g < br) r = "On prélève sans bénédiction. Avec bénédiction seulement dès" + fmt(br) + ".";
    else {
      var why = [];
      if ($("ch-cook").checked) why.push("pâte destinée à être bouillie ou frite");
      if ($("ch-juice").checked) why.push("pétrie sans liquide qui compte");
      if ($("ch-minor").checked) why.push("la céréale n’est pas majoritaire");
      r = why.length ? "On prélève sans bénédiction (" + why.join(", ") + ")." : "On prélève la hallah avec bénédiction.";
    }
    $("ch-res").textContent = r;
    $("ch-other").textContent = paper.getAttribute("data-nusach") === "sef"
      ? 'Siddour Sefard : avec bénédiction dès 1560 g ; par piété, sans bénédiction dès environ 1,5 kg ; Hazon Ich : 2250 g.'
      : "Siddour Edot HaMizrah : avec bénédiction dès 1566,5 g ; Ben Ich Haï : 2497 g.";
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
      b.setAttribute("aria-label", "Supprimer" + x.n);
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
    var t = "Noms pour la prière lors du prélèvement de la hallah :\n" + names.map(line).join("\n") + "\nhttps://hakelim.com/kodesh/hafrashat-challah/";
    ev("share"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
  });
  $("s1-print").addEventListener("click", function () { ev("print"); window.print(); });
  draw();
})();
