(function () {
  function off(tz, d) {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
      .formatToParts(d).forEach(function (x) { p[x.type] = +x.value; });
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - d.getTime()) / 60000);
  }
  var rows = Array.prototype.slice.call(document.querySelectorAll("[data-g60] tr[data-tz]"));
  if (!rows.length) return;
  function tick() {
    var d = new Date();
    rows.forEach(function (r) {
      var tz = r.getAttribute("data-tz");
      r.querySelector("[data-t]").textContent = new Intl.DateTimeFormat("es-419", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).format(d);
      var h = (off(tz, d) - off("Asia/Jerusalem", d)) / 60;
      r.querySelector("[data-d]").textContent = h === 0 ? "Sem diferença" : Math.abs(h) + (Math.abs(h) === 1 ? " hora " : " horas ") + (h > 0 ? "de adiantamento" : "de atraso");
    });
  }
  tick(); setInterval(tick, 1000);
})();
