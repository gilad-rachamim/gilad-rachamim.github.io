(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(n) { try { if (window.gtag) window.gtag("event", n); } catch (e) {} }

  /* ---- ספירת תווים ---- */
  function chars(root) {
    var t = $("[data-text]", root), out = $("[data-stats]", root), lim = $("[data-limits]", root);
    var LIMITS = [["SMS con acentos o en hebreo", 70], ["Publicación en X", 280], ["Título de Google", 60], ["Descripción de Google", 160], ["Pie de foto de Instagram", 2200]];
    function run() {
      var v = t.value, noSp = v.replace(/\s/g, "").length;
      var words = (v.trim().match(/\S+/g) || []).length, letters = (v.match(/[A-Za-zÀ-ÖØ-öø-ÿ\u05D0-\u05EA]/g) || []).length;
      var digits = (v.match(/\d/g) || []).length, lines = v ? v.split(/\n/).length : 0, sent = (v.match(/[^.!?]+[.!?]+/g) || []).length;
      var rows = [["Caracteres (con espacios)", v.length], ["Caracteres sin espacios", noSp], ["Palabras", words], ["Letras", letters], ["Números", digits], ["Líneas", lines], ["Oraciones", sent]];
      out.innerHTML = rows.map(function (r) { return "<li><span>" + r[0] + "</span><b>" + r[1] + "</b></li>"; }).join("");
      lim.innerHTML = LIMITS.map(function (l) {
        var left = l[1] - v.length, cls = left < 0 ? "g16-over" : "g16-ok";
        return '<li class="' + cls + '"><span>' + l[0] + " (" + l[1] + ")</span><b>" + (left < 0 ? "Excedido en " + (-left) : "Quedan " + left) + "</b></li>";
      }).join("");
    }
    t.addEventListener("input", run);
    $("[data-clear]", root).addEventListener("click", function () { t.value = ""; run(); t.focus(); });
    $("[data-ex]", root).addEventListener("click", function () { t.value = "¡Hola, mundo! Este es un breve texto de ejemplo. ¿Cuántos caracteres tiene, con y sin espacios?"; run(); });
    run();
  }

  /* ---- לוח ציור ---- */
  function draw(root) {
    var cv = $("canvas", root), cx = cv.getContext("2d"), inited = false, color = "#14213d", size = 6, erase = false, down = false, last = null, hist = [];
    function fit() {
      var w = cv.parentNode.clientWidth, img = inited ? cx.getImageData(0, 0, cv.width, cv.height) : null; inited = true;
      cv.width = Math.max(280, w); cv.height = Math.round(Math.max(280, w) * 0.65);
      cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height);
      if (img) try { cx.putImageData(img, 0, 0); } catch (e) {}
      cx.lineCap = "round"; cx.lineJoin = "round";
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
    function snap() { hist.push(cx.getImageData(0, 0, cv.width, cv.height)); if (hist.length > 30) hist.shift(); }
    cv.addEventListener("pointerdown", function (e) { e.preventDefault(); snap(); down = true; last = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} cx.beginPath(); cx.fillStyle = erase ? "#fff" : color; cx.arc(last[0], last[1], size / 2, 0, 7); cx.fill(); });
    cv.addEventListener("pointermove", function (e) {
      if (!down) return; var p = pos(e);
      cx.strokeStyle = erase ? "#fff" : color; cx.lineWidth = size; cx.beginPath(); cx.moveTo(last[0], last[1]); cx.lineTo(p[0], p[1]); cx.stroke(); last = p;
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (n) { cv.addEventListener(n, function () { down = false; }); });
    $$("[data-color]", root).forEach(function (b) { b.style.background = b.getAttribute("data-color"); b.addEventListener("click", function () { color = b.getAttribute("data-color"); erase = false; $$("[data-color]", root).forEach(function (x) { x.classList.remove("on"); }); b.classList.add("on"); }); });
    $("[data-size]", root).addEventListener("input", function (e) { size = +e.target.value; });
    $("[data-erase]", root).addEventListener("click", function (e) { erase = !erase; e.target.classList.toggle("on", erase); });
    $("[data-undo]", root).addEventListener("click", function () { var h = hist.pop(); if (h) cx.putImageData(h, 0, 0); });
    $("[data-clear]", root).addEventListener("click", function () { if (confirm("¿Borrar todo el dibujo?")) { snap(); cx.fillStyle = "#fff"; cx.fillRect(0, 0, cv.width, cv.height); } });
    $("[data-save]", root).addEventListener("click", function () { var a = document.createElement("a"); a.download = "dessin.png"; a.href = cv.toDataURL("image/png"); a.click(); track("draw_save"); });
    fit(); $("[data-color]", root).classList.add("on");
    window.addEventListener("resize", function () { if (Math.abs(cv.parentNode.clientWidth - cv.width) > 40) fit(); });
  }

  /* ---- לוח הכפל להדפסה ---- */
  function times(root) {
    var n = $("[data-n]", root), mode = $("[data-mode]", root), out = $("[data-tbl]", root);
    function run() {
      var N = Math.max(2, Math.min(20, parseInt(n.value, 10) || 10)), m = mode.value, h = "";
      if (m === "grid") {
        h = '<table class="g16-grid"><thead><tr><th>×</th>';
        for (var j = 1; j <= N; j++) h += "<th>" + j + "</th>";
        h += "</tr></thead><tbody>";
        for (var i = 1; i <= N; i++) { h += "<tr><th>" + i + "</th>"; for (j = 1; j <= N; j++) h += "<td>" + i * j + "</td>"; h += "</tr>"; }
        h += "</tbody></table>";
      } else {
        h = '<div class="g16-ex">';
        for (i = 1; i <= N; i++) { h += "<div><b>Tabla del " + i + "</b>"; for (j = 1; j <= 10; j++) h += "<p>" + i + " × " + j + " = " + (m === "list" ? i * j : '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>') + "</p>"; h += "</div>"; }
        h += "</div>";
      }
      out.innerHTML = h;
    }
    [n, mode].forEach(function (e) { e.addEventListener("input", run); e.addEventListener("change", run); });
    $("[data-print]", root).addEventListener("click", function () { track("times_print"); window.print(); });
    run();
  }

  /* ---- בדיקת מיקרופון ---- */
  function mic(root) {
    var bar = $("[data-bar]", root), msg = $("[data-msg]", root), db = $("[data-db]", root), sel = $("[data-dev]", root), ctx, stream, raf, rec, chunks = [], audio = $("[data-audio]", root);
    function say(t) { msg.textContent = t; }
    function stop() { if (raf) cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); if (ctx) { try { ctx.close(); } catch (e) {} } stream = ctx = null; bar.style.width = "0"; db.textContent = "–"; }
    function start() {
      stop();
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { say("Este navegador no permite el acceso al micrófono. Pruebe con una versión reciente de Chrome o Safari."); return; }
      var c = { audio: sel.value ? { deviceId: { exact: sel.value } } : true };
      navigator.mediaDevices.getUserMedia(c).then(function (s) {
        stream = s; track("mic_test"); say("El micrófono está activo. Hable, la barra debe moverse.");
        var AC = window.AudioContext || window.webkitAudioContext; ctx = new AC();
        var an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(s).connect(an);
        var buf = new Uint8Array(an.fftSize), peak = 0;
        (function tick() {
          an.getByteTimeDomainData(buf); var sum = 0;
          for (var i = 0; i < buf.length; i++) { var v = (buf[i] - 128) / 128; sum += v * v; }
          var rms = Math.sqrt(sum / buf.length), lvl = Math.min(100, Math.round(rms * 400)); peak = Math.max(peak, lvl);
          bar.style.width = lvl + "%"; db.textContent = rms > 0.0001 ? Math.round(20 * Math.log10(rms)) + " dBFS" : "Silencio";
          raf = requestAnimationFrame(tick);
        })();
        if (navigator.mediaDevices.enumerateDevices) navigator.mediaDevices.enumerateDevices().then(function (ds) {
          var cur = sel.value; sel.innerHTML = '<option value="">Predeterminado</option>' + ds.filter(function (d) { return d.kind === "audioinput"; }).map(function (d, i) { return '<option value="' + d.deviceId + '">' + (d.label || "Micrófono " + (i + 1)) + "</option>"; }).join(""); sel.value = cur;
        });
      }).catch(function (e) {
        say(e && e.name === "NotAllowedError" ? "El acceso fue bloqueado. Toque el icono del candado junto a la dirección de la página y permita el micrófono." : "No hay ningún micrófono disponible. Revise la conexión y los permisos del sistema.");
      });
    }
    $("[data-start]", root).addEventListener("click", start);
    $("[data-stop]", root).addEventListener("click", function () { stop(); say("La prueba está detenida."); });
    sel.addEventListener("change", function () { if (stream) start(); });
    $("[data-rec]", root).addEventListener("click", function () {
      if (!stream) { say("Primero toque Iniciar."); return; }
      if (!window.MediaRecorder) { say("El navegador no permite grabar."); return; }
      chunks = []; rec = new MediaRecorder(stream); rec.ondataavailable = function (e) { chunks.push(e.data); };
      rec.onstop = function () { audio.src = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); audio.hidden = false; audio.play().catch(function () {}); say("Reproduciendo la grabación. Así se le escucha."); };
      rec.start(); say("Grabando cinco segundos..."); setTimeout(function () { if (rec.state !== "inactive") rec.stop(); }, 5000);
    });
    window.addEventListener("pagehide", stop);
  }

  /* ---- לוח חופשות ---- */
  var HF = typeof Intl !== "undefined" ? new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric" }) : null;
  var ALIAS = { Tishrei: "Tishri", Cheshvan: "Heshvan", Marcheshvan: "Heshvan", Teves: "Tevet", Shvat: "Shevat", Tammuz: "Tamuz", Nissan: "Nisan", Iyyar: "Iyar" };
  function heb(d) { var o = {}; HF.formatToParts(d).forEach(function (p) { o[p.type] = p.value; }); return { d: parseInt(o.day, 10), m: ALIAS[o.month] || o.month }; }
  var DN = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "Shabat"], MN = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function fd(d) { return DN[d.getDay()] + " " + d.getDate() + " " + MN[d.getMonth()] + " " + d.getFullYear(); }
  function vac(root) {
    var sel = $("[data-year]", root), out = $("[data-out]", root), now = new Date(), y0 = now.getMonth() >= 8 || (now.getMonth() === 7 && now.getDate() > 20) ? now.getFullYear() : now.getFullYear() - 1;
    for (var y = y0 - 1; y <= y0 + 4; y++) { var o = document.createElement("option"); o.value = y; o.textContent = "Año escolar " + y + "–" + (y + 1); if (y === y0) o.selected = true; sel.appendChild(o); }
    function find(start, end, test) { var r = []; for (var d = new Date(start); d <= end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12)) { var h = heb(d); if (test(h, d)) r.push(new Date(d)); } return r; }
    function add(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); }
    function run() {
      if (!HF) { out.innerHTML = "<p>El navegador no admite el calendario hebreo.</p>"; return; }
      var Y = parseInt(sel.value, 10), s = new Date(Y, 7, 20, 12), e = new Date(Y + 1, 8, 10, 12), list = [];
      function one(name, test, a, b, note) { var f = find(s, e, test); if (!f.length) return; var first = f[0]; list.push({ name: name, from: add(first, a), to: add(first, b), note: note || "" }); }
      one("Rosh Hashaná", function (h) { return h.m === "Tishri" && h.d === 1; }, -1, 1, "Desde la víspera de la festividad hasta el segundo día");
      one("Yom Kipur", function (h) { return h.m === "Tishri" && h.d === 10; }, -1, 0, "Desde la víspera de la festividad hasta el mismo día");
      one("Sucot", function (h) { return h.m === "Tishri" && h.d === 15; }, -1, 7, "Desde la víspera de Sucot hasta Simjat Torá");
      one("Janucá", function (h) { return h.m === "Kislev" && h.d === 25; }, 0, 7, "Los ocho días de la festividad");
      one("Purim", function (h) { return (h.m === "Adar" || h.m === "Adar II") && h.d === 14; }, 0, 0, "El día de la festividad (en algunos lugares, incluida la víspera de Purim)");
      one("Pésaj", function (h) { return h.m === "Nisan" && h.d === 15; }, -1, 7, "Desde la víspera de Pésaj hasta Isru Jag");
      one("Shavuot", function (h) { return h.m === "Sivan" && h.d === 6; }, -1, 0, "Desde la víspera de la festividad hasta la festividad");
      list.push({ name: "Vacaciones de verano", from: new Date(Y + 1, 6, 1, 12), to: new Date(Y + 1, 7, 31, 12), note: "Por lo general, del 1 de julio al 31 de agosto" });
      list.sort(function (a, b) { return a.from - b.from; });
      var today = new Date(); today.setHours(12, 0, 0, 0);
      var html = '<table class="g16-vt"><thead><tr><th>Vacaciones</th><th>Inicio</th><th>Fin</th><th>Días</th></tr></thead><tbody>', nextTxt = "";
      list.forEach(function (v) {
        var days = Math.round((v.to - v.from) / 864e5) + 1, cls = "";
        if (!nextTxt && v.to >= today) { var diff = Math.round((v.from - today) / 864e5); nextTxt = diff > 0 ? "Próximas vacaciones: " + v.name + ", en " + diff + " días (" + fd(v.from) + ")." : "Ahora de vacaciones: " + v.name + ", hasta el " + fd(v.to) + "."; cls = ' class="g16-next"'; }
        html += "<tr" + cls + "><td><b>" + v.name + "</b><small>" + v.note + "</small></td><td>" + fd(v.from) + "</td><td>" + fd(v.to) + "</td><td>" + days + "</td></tr>";
      });
      out.innerHTML = (nextTxt && Y === y0 ? '<p class="g16-big">' + nextTxt + "</p>" : "") + html + "</tbody></table>";
    }
    sel.addEventListener("change", run); $("[data-print]", root).addEventListener("click", function () { track("vac_print"); window.print(); }); run();
  }

  var map = { chars: chars, draw: draw, times: times, mic: mic, vac: vac };
  $$("[data-g16]").forEach(function (r) { var f = map[r.getAttribute("data-g16")]; if (f) f(r); });
})();
