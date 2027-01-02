/* תיקון הכללי: סימון פרקים שנשמר ליום, המשך מאיפה שעצרת, ספירת סיומים */
(function () {
  var secs = [].slice.call(document.querySelectorAll(".tk-ps"));
  if (!secs.length) return;
  var KEY = "kodesh-tikun-progress", st = { day: "", done: [], times: 0, counted: false };
  var d = new Date(), today = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  try { var s = JSON.parse(localStorage.getItem(KEY) || "{}"); for (var k in s) st[k] = s[k]; } catch (e) {}
  if (st.day !== today) { st.day = today; st.done = []; st.counted = false; }
  function $(i) { return document.getElementById(i); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function ev(n) { try { if (window.gtag) gtag("event", n, { tool: "tikun_haklali" }); } catch (e) {} }
  function next() { return secs.filter(function (s) { return st.done.indexOf(s.getAttribute("data-ps")) < 0; })[0]; }
  function go(t) { if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }
  function draw() {
    var n = st.done.length;
    secs.forEach(function (s) {
      var on = st.done.indexOf(s.getAttribute("data-ps")) >= 0, b = s.querySelector(".tk-done");
      b.setAttribute("aria-pressed", on ? "true" : "false");
      var name = s.querySelector("h2").textContent.replace("Psaumes ", "");
      b.textContent = on ? "✓ " + name + " lu" : "J’ai terminé : " + name;
    });
    $("tk-status").textContent = n === secs.length ? "✓ Vous avez terminé les dix psaumes" : n + " sur " + secs.length + " psaumes";
    $("tk-fill").style.width = (100 * n / secs.length) + "%";
    $("tk-go").textContent = n === 0 ? "Commencer" : n === secs.length ? "Aller à la prière finale" : "Reprendre où je me suis arrêté";
    $("tk-days").textContent = st.times ? "Nombre de fois où vous avez terminé le Tikoun sur ce téléphone : " + st.times : "Les coches sont enregistrées sur le téléphone uniquement et remises à zéro chaque nouveau jour.";
  }
  secs.forEach(function (s) {
    s.querySelector(".tk-done").addEventListener("click", function () {
      var id = s.getAttribute("data-ps"), i = st.done.indexOf(id);
      if (i < 0) st.done.push(id); else st.done.splice(i, 1);
      if (st.done.length === secs.length && !st.counted) { st.times++; st.counted = true; ev("tikun_complete"); }
      save(); draw();
      if (i < 0) go(next() || $("after"));
    });
  });
  $("tk-go").addEventListener("click", function () {
    go(st.done.length === 0 ? $("before") : next() || $("after")); ev("tikun_go");
  });
  $("tk-reset").addEventListener("click", function () { st.done = []; st.counted = false; save(); draw(); });
  $("s1-print").addEventListener("click", function () { ev("print"); window.print(); });
  draw();
})();
