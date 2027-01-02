/* הפרשת חלה: מחשבון לפי טבלת פניני הלכה, ורשימת שמות שנשמרת בטלפון */
(function () {
  function $(i) { return document.getElementById(i); }
  var flour = $("ch-flour"), kg = $("ch-kg"), paper = $("kr-paper");
  if (!flour || !paper) return;
  function ev(n) { try { if (window.gtag) gtag("event", n, { tool: "hafrashat_challah" }); } catch (e) {} }
  function fmt(g) { return (g / 1000).toFixed(3) + ' kg'; }
  function calc() {
    var o = flour.options[flour.selectedIndex], br = +o.getAttribute("data-br"), no = +o.getAttribute("data-no");
    var g = Math.round(parseFloat(String(kg.value).replace(",", ".")) * 1000), r;
    if (!(g > 0)) r = "Escriba el peso de la harina.";
    else if (g < no) r = "Según la tabla, no se alcanza la medida (sin bendición se separa a partir de " + fmt(no) + "). Verifique si hay masas que se suman.";
    else if (g < br) r = "Se separa sin bendición. Con bendición solo a partir de " + fmt(br) + ".";
    else {
      var why = [];
      if ($("ch-cook").checked) why.push("masa destinada a hervirse o freírse");
      if ($("ch-juice").checked) why.push("amasada sin un líquido que cuente");
      if ($("ch-minor").checked) why.push("el cereal no es mayoría");
      r = why.length ? "Se separa sin bendición (" + why.join(", ") + ")." : "Se separa la jalá con bendición.";
    }
    $("ch-res").textContent = r;
    $("ch-other").textContent = paper.getAttribute("data-nusach") === "sef"
      ? 'Sidur Sefard: con bendición a partir de 1560 g; como práctica piadosa, sin bendición desde aproximadamente 1.5 kg; Jazón Ish: 2250 g.'
      : "Sidur Edot HaMizraj: con bendición a partir de 1566.5 g; Ben Ish Jai: 2497 g.";
  }
  [flour, kg, $("ch-cook"), $("ch-juice"), $("ch-minor")].forEach(function (el) {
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
      b.setAttribute("aria-label", "Eliminar " + x.n);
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
    var t = "Nombres por quienes pedir al separar la jalá:\n" + names.map(line).join("\n") + "\nhttps://hakelim.com/kodesh/hafrashat-challah/";
    ev("share"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
  });
  $("s1-print").addEventListener("click", function () { ev("print"); window.print(); });
  draw();
})();
