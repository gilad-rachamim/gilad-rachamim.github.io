(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
  var fmt = function (n) { return String(Math.round(n * 10000) / 10000); };

  function full(el) {
    var f = el.requestFullscreen || el.webkitRequestFullscreen;
    if (f) { try { var p = f.call(el); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  }
  function unfull() {
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  }
  var lock = null;
  function awake() { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { lock = l; }).catch(function () {}); }

  /* ---- מסך בצבע אחד ---- */
  function screen(root) {
    var box = null;
    function close() {
      if (!box) return;
      box.remove(); box = null; unfull();
      if (lock) { lock.release(); lock = null; }
      document.removeEventListener("keydown", key);
    }
    function key(e) { if (e.key === "Escape") close(); }
    function open(color) {
      close();
      box = document.createElement("div");
      box.className = "g13-full";
      box.style.background = color;
      var tip = document.createElement("span");
      tip.textContent = "Toque la pantalla o presione Esc para salir";
      tip.style.color = color === "#000000" ? "#888" : "#555";
      box.appendChild(tip);
      box.addEventListener("click", close);
      document.body.appendChild(box);
      full(box); awake();
      document.addEventListener("keydown", key);
      setTimeout(function () { tip.style.opacity = "0"; }, 2500);
    }
    document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement) close(); });
    $$("[data-color]", root).forEach(function (b) { b.addEventListener("click", function () { open(b.getAttribute("data-color")); }); });
    var pick = $("[data-pick]", root);
    if (pick) $("[data-open]", root).addEventListener("click", function () { open(pick.value); });
  }

  /* ---- שעון עיר ושעון עם שניות ---- */
  function offset(tz, d) {
    var p = {};
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" })
      .formatToParts(d).forEach(function (x) { p[x.type] = +x.value; });
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second) - d.getTime()) / 60000);
  }
  function clock(root) {
    var tz = root.getAttribute("data-tz") || undefined, big = $("[data-now]", root), day = $("[data-date]", root), diff = $("[data-diff]", root);
    var h12 = false, ms = false;
    function tick() {
      var d = new Date();
      var o = { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: h12, timeZone: tz };
      var t = new Intl.DateTimeFormat("en-GB", o).format(d);
      if (ms) t = t.replace(/(\d\d:\d\d:\d\d)/, "$1." + Math.floor(d.getMilliseconds() / 100));
      big.textContent = t;
      day.textContent = new Intl.DateTimeFormat("es-419", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: tz }).format(d);
      if (diff && tz) {
        var h = (offset(tz, d) - offset("Asia/Jerusalem", d)) / 60;
        var il = new Intl.DateTimeFormat("es-419", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Jerusalem" }).format(d);
        diff.textContent = "Hora en Israel: " + il + ". Diferencia: " + (h === 0 ? "ninguna" : Math.abs(h) + (Math.abs(h) === 1 ? " hora " : " horas ") + (h > 0 ? "más que en Israel" : "menos que en Israel")) + ".";
      }
    }
    tick(); setInterval(tick, 100);
    var b = $("[data-h12]", root); if (b) b.addEventListener("click", function () { h12 = !h12; tick(); });
    var m = $("[data-ms]", root); if (m) m.addEventListener("click", function () { ms = !ms; tick(); });
    var f = $("[data-full]", root); if (f) f.addEventListener("click", function () { full($("[data-face]", root)); awake(); });
    var conv = $("[data-il]", root);
    if (conv) {
      var out = $("[data-conv]", root);
      var run = function () {
        var v = conv.value.split(":"); if (v.length < 2) return;
        var d = new Date();
        var mins = (+v[0]) * 60 + (+v[1]) + offset(tz, d) - offset("Asia/Jerusalem", d);
        var shift = mins < 0 ? " (el día anterior)" : mins >= 1440 ? " (el día siguiente)" : "";
        mins = ((mins % 1440) + 1440) % 1440;
        out.textContent = "Hora en Israel: " + conv.value + ". Hora allí: " + String(Math.floor(mins / 60)).padStart(2, "0") + ":" + String(mins % 60).padStart(2, "0") + shift + ".";
      };
      conv.addEventListener("input", run); run();
    }
  }

  /* ---- פיתגורס ---- */
  function pyth(root) {
    var a = $("[data-a]", root), b = $("[data-b]", root), c = $("[data-c]", root), out = $("[data-out]", root);
    $("[data-go]", root).addEventListener("click", function () {
      var x = num(a.value), y = num(b.value), z = num(c.value);
      var n = [x, y, z].filter(function (v) { return v !== null; }).length;
      if ([x, y, z].some(function (v) { return v !== null && v <= 0; })) { out.textContent = "Cada lado debe ser un número positivo."; return; }
      if (n === 3) {
        out.textContent = Math.abs(x * x + y * y - z * z) < 1e-6 * z * z ? "Sí, es un triángulo rectángulo: " + fmt(x) + "² + " + fmt(y) + "² = " + fmt(z) + "²." : "No es rectángulo con c como hipotenusa: " + fmt(x * x + y * y) + " es distinto de " + fmt(z * z) + ".";
        return;
      }
      if (n !== 2) { out.textContent = "Complete exactamente dos lados (o tres, para comprobar)."; return; }
      if (z === null) {
        out.textContent = "Hipotenusa c = √(" + fmt(x) + "² + " + fmt(y) + "²) = √" + fmt(x * x + y * y) + " = " + fmt(Math.sqrt(x * x + y * y)) + ". Área: " + fmt(x * y / 2) + ", perímetro: " + fmt(x + y + Math.sqrt(x * x + y * y)) + ".";
      } else {
        var k = x !== null ? x : y;
        if (z <= k) { out.textContent = "La hipotenusa debe ser más larga que el cateto."; return; }
        var r = Math.sqrt(z * z - k * k);
        out.textContent = "Lado que falta = √(" + fmt(z) + "² − " + fmt(k) + "²) = √" + fmt(z * z - k * k) + " = " + fmt(r) + ". Área: " + fmt(k * r / 2) + ", perímetro: " + fmt(k + r + z) + ".";
      }
    });
  }

  /* ---- טבלה מחזורית ---- */
  function table(root) {
    var out = $("[data-out]", root), search = $("[data-q]", root), cells = $$("[data-z]", root);
    cells.forEach(function (el) {
      el.addEventListener("click", function () {
        cells.forEach(function (x) { x.classList.remove("on"); });
        el.classList.add("on");
        out.textContent = el.getAttribute("data-info");
      });
    });
    search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase();
      var hits = cells.filter(function (el) {
        var ok = !q || el.getAttribute("data-z") === q || el.getAttribute("data-s").toLowerCase() === q || (q.length > 1 && el.getAttribute("data-n").indexOf(q) === 0);
        el.classList.toggle("off", !ok);
        return ok;
      });
      if (q && hits.length === 1) out.textContent = hits[0].getAttribute("data-info");
    });
    $$("[data-cat-btn]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var c = b.getAttribute("data-cat-btn");
        cells.forEach(function (el) { el.classList.toggle("off", !!c && el.getAttribute("data-cat") !== c); });
      });
    });
  }

  var map = { screen: screen, clock: clock, pyth: pyth, table: table };
  $$("[data-g13]").forEach(function (r) { var f = map[r.getAttribute("data-g13")]; if (f) f(r); });
})();
