/* הפרשת חלה: מחשבון לפי טבלת פניני הלכה, ורשימת שמות שנשמרת בטלפון */
(function () {
  function $(i) { return document.getElementById(i); }
  var posek = $("ch-posek"), flour = $("ch-flour"), kg = $("ch-kg"), paper = $("kr-paper");
  if (!posek || !flour || !paper) return;
  function ev(n) { try { if (window.gtag) gtag("event", n, { tool: "hafrashat_challah" }); } catch (e) {} }
  function fmt(g) { return (g / 1000).toFixed(3).replace('.', ',') + ' кг'; }
  function morocco(g) {
    if (flour.value !== "white" && flour.value !== "whole") return "Рав отвечал о пшеничной муке. Про другую муку спросите рава.";
    if ($("ch-cook").checked) return "Тесто для жарки, например для сфинджа (пончиков): рав ответил, что халу не отделяют вовсе. О тесте для варки спросите рава.";
    if (g < 1500) return 'Не отделяют (меньше полутора кило). Проверьте, нет ли кусков теста, которые объединяются.';
    if ($("ch-juice").checked && !$("ch-minor").checked) return "Если тесто замешано на фруктовом соке или молоке без воды, рав ответил: отделяют с благословением. Только на яйцах – спросите рава.";
    if ($("ch-minor").checked) return "Для отмеченного вами случая здесь нет ответа рава. Спросите рава.";
    return "Халу отделяют с благословением.";
  }
  function calc() {
    var o = flour.options[flour.selectedIndex], br = +o.getAttribute("data-br"), no = +o.getAttribute("data-no");
    var g = Math.round(parseFloat(String(kg.value).replace(",", ".")) * 1000), r;
    if (!(g > 0)) r = "Введите вес муки.";
    else if (posek.value === "ma") r = morocco(g);
    else if (g < no) r = "По таблице здесь нет меры для отделения (без благословения отделяют от " + fmt(no) + "). Проверьте, нет ли кусков теста, которые объединяются.";
    else if (g < br) r = "Отделяют без благословения. С благословением только от " + fmt(br) + ".";
    else {
      var why = [];
      if ($("ch-cook").checked) why.push("тесто для варки или жарки");
      if ($("ch-juice").checked) why.push("замешано без важной для этого жидкости");
      if ($("ch-minor").checked) why.push("злак не составляет большинства");
      r = why.length ? "Отделяют без благословения (" + why.join(", ") + ")." : "Халу отделяют с благословением.";
    }
    $("ch-res").textContent = r;
    $("ch-other").textContent = paper.getAttribute("data-nusach") === "sef"
      ? 'Сидур Сфарад: с благословением от 1560 г; по обычаю благочестия без благословения примерно от 1,5 кг; по Хазон Ишу 2250 г.'
      : "Сидур Эдот а-Мизрах: с благословением от 1566,5 г; по Бен Иш Хаю 2497 г.";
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
      b.setAttribute("aria-label", "Удалить " + x.n);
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
    var t = "Имена для молитвы при отделении халы:\n" + names.map(line).join("\n") + "\nhttps://hakelim.com/kodesh/hafrashat-challah/";
    ev("share"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
  });
  $("s1-print").addEventListener("click", function () { ev("print"); window.print(); });
  draw();
})();
