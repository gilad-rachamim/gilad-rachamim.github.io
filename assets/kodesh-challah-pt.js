/* הפרשת חלה: מחשבון לפי טבלת פניני הלכה, ורשימת שמות שנשמרת בטלפון */
(function () {
  function $(i) { return document.getElementById(i); }
  var flour = $("ch-flour"), kg = $("ch-kg"), paper = $("kr-paper");
  if (!flour || !paper) return;
  function ev(n) { try { if (window.gtag) gtag("event", n, { tool: "hafrashat_challah" }); } catch (e) {} }
  function fmt(g) { return (g / 1000).toFixed(3).replace('.', ',') + ' kg'; }
  function calc() {
    var o = flour.options[flour.selectedIndex], br = +o.getAttribute("data-br"), no = +o.getAttribute("data-no");
    var g = Math.round(parseFloat(String(kg.value).replace(",", ".")) * 1000), r;
    if (!(g > 0)) r = "Digite o peso da farinha.";
    else if (g < no) r = "Segundo a tabela, não se atinge a medida (sem berachá separa-se a partir de " + fmt(no) + "). Verifique se há massas que se somam.";
    else if (g < br) r = "Separa-se sem berachá. Com berachá somente a partir de " + fmt(br) + ".";
    else {
      var why = [];
      if ($("ch-cook").checked) why.push("massa destinada a ser cozida em água ou frita");
      if ($("ch-juice").checked) why.push("amassada sem um líquido que conte");
      if ($("ch-minor").checked) why.push("o cereal não é maioria");
      r = why.length ? "Separa-se sem berachá (" + why.join(", ") + ")." : "Separa-se a chalá com berachá.";
    }
    $("ch-res").textContent = r;
    $("ch-other").textContent = paper.getAttribute("data-nusach") === "sef"
      ? 'Sidur Sefarad: com berachá a partir de 1560 g; como prática piedosa, sem berachá a partir de aproximadamente 1,5 kg; Chazon Ish: 2250 g.'
      : "Sidur Edot HaMizrach: com berachá a partir de 1566,5 g; Ben Ish Chai: 2497 g.";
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
      b.setAttribute("aria-label", "Excluir " + x.n);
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
    var t = "Nomes por quem pedir ao separar a chalá:\n" + names.map(line).join("\n") + "\nhttps://hakelim.com/kodesh/hafrashat-challah/pt/";
    ev("share"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
  });
  $("s1-print").addEventListener("click", function () { ev("print"); window.print(); });
  draw();
})();
