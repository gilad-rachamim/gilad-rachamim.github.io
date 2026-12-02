/* אשר יצר: הדפסת כרטיס הברכה בנוסח שנבחר */
(function () {
  var b = document.getElementById("s1-print");
  if (!b) return;
  b.addEventListener("click", function () {
    try { if (window.gtag) gtag("event", "print", { tool: "asher_yatzar" }); } catch (e) {}
    window.print();
  });
})();
