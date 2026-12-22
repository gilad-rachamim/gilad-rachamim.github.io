(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
  var fmt = function (n) { return String(Math.round(n * 10000) / 10000); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  var lock = null;
  function awake() { if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { lock = l; }).catch(function () {}); }

  /* ---- מסך לבן: בהירות, גוון ואור טבעת ---- */
  function white(root) {
    var box = null, bright = $("[data-bright]", root), tone = $("[data-tone]", root), ring = false;
    var tones = { day: [255, 255, 255], warm: [255, 214, 170], cool: [214, 232, 255], red: [255, 70, 50] };
    function color() {
      var c = tones[tone.value] || tones.day, k = bright.value / 100;
      return "rgb(" + Math.round(c[0] * k) + "," + Math.round(c[1] * k) + "," + Math.round(c[2] * k) + ")";
    }
    function paint() {
      $("[data-preview]", root).style.background = color();
      if (!box) return;
      box.style.background = ring ? "#000" : color();
      box.firstChild.style.borderColor = ring ? color() : "transparent";
    }
    function close() {
      if (!box) return;
      box.remove(); box = null;
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      if (lock) { lock.release(); lock = null; }
    }
    function open(isRing) {
      close(); ring = isRing;
      box = document.createElement("div");
      box.className = "g14-full";
      var frame = document.createElement("div");
      frame.className = "g14-ring";
      var tip = document.createElement("span");
      tip.textContent = "Touchez ou appuyez sur Échap pour quitter";
      frame.appendChild(tip); box.appendChild(frame);
      box.addEventListener("click", close);
      document.body.appendChild(box);
      paint();
      var f = box.requestFullscreen || box.webkitRequestFullscreen;
      if (f) { try { var p = f.call(box); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
      awake();
      setTimeout(function () { tip.style.opacity = "0"; }, 2500);
    }
    document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    bright.addEventListener("input", function () { $("[data-bright-out]", root).textContent = bright.value + "%"; paint(); });
    tone.addEventListener("change", paint);
    $("[data-white]", root).addEventListener("click", function () { open(false); });
    $("[data-ring]", root).addEventListener("click", function () { open(true); });
    paint();
  }

  /* ---- מחשבון שברים ---- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function mixed(n, d) {
    var s = n < 0 ? "−" : "", a = Math.abs(n), w = Math.floor(a / d), r = a % d;
    if (!r) return s + w;
    return s + (w ? w + " et" : "") + r + "/" + d;
  }
  function fractions(root) {
    var out = $("[data-out]", root);
    function read(p) {
      var w = $("[data-w" + p + "]", root).value.trim(), n = $("[data-n" + p + "]", root).value.trim(), d = $("[data-d" + p + "]", root).value.trim();
      if (!w && !n) return null;
      var wn = w ? num(w) : 0, nn = n ? num(n) : 0, dn = d ? num(d) : 1;
      if (wn === null || nn === null || dn === null || wn % 1 || nn % 1 || dn % 1) return "int";
      if (dn === 0) return "zero";
      var sign = (wn < 0 || /^-/.test(w)) !== (nn < 0) !== (dn < 0) ? -1 : 1;
      var whole = Math.abs(wn), top = Math.abs(nn), bot = Math.abs(dn);
      var steps = whole && top ? (sign < 0 ? "−" : "") + whole + " et" + top + "/" + bot + " = " + (sign < 0 ? "−" : "") + (whole * bot + top) + "/" + bot : "";
      return { n: sign * (whole * bot + top), d: bot, steps: steps };
    }
    function show(lines) {
      out.textContent = "";
      lines.forEach(function (l) { var p = document.createElement("p"); var b = document.createElement("bdi"); b.textContent = l; p.appendChild(b); out.appendChild(p); });
    }
    function finish(n, d, lines) {
      if (d < 0) { n = -n; d = -d; }
      var g = gcd(n, d);
      if (g > 1) lines.push("On simplifie par" + g + ": " + n + "/" + d + " = " + n / g + "/" + d / g);
      n /= g; d /= g;
      var res = d === 1 ? String(n) : n + "/" + d;
      lines.unshift("Résultat : " + res + (Math.abs(n) > d && d > 1 ? " (nombre fractionnaire : " + mixed(n, d) + ")" : ""));
      lines.push("En nombre décimal : " + fmt(n / d) + " · en pourcentage : " + fmt(n / d * 100) + "%");
      show(lines);
    }
    $("[data-go]", root).addEventListener("click", function () {
      var a = read(1), b = read(2), op = $("[data-op]", root).value, lines = [];
      if (a === "int" || b === "int") return show(["Dans les cases des fractions, saisissez uniquement des nombres entiers."]);
      if (a === "zero" || b === "zero") return show(["Le dénominateur ne peut pas être zéro."]);
      if (!a) return show(["Remplissez au moins la première fraction."]);
      if (a.steps) lines.push("Conversion en fraction impropre : " + a.steps);
      if (!b) return finish(a.n, a.d, lines);
      if (b.steps) lines.push("Conversion en fraction impropre : " + b.steps);
      var s = function (x) { return x.n + "/" + x.d; };
      if (op === "+" || op === "-") {
        var l = a.d / gcd(a.d, b.d) * b.d, x = a.n * (l / a.d), y = b.n * (l / b.d), r = op === "+" ? x + y : x - y;
        if (a.d !== b.d) lines.push("Dénominateur commun " + l + ": " + x + "/" + l + " et" + y + "/" + l);
        lines.push((op === "+" ? "On additionne" : "On soustrait") + " les numérateurs : " + x + (op === "+" ? " + " : " − ") + y + " = " + r + ", et le dénominateur reste " + l);
        return finish(r, l, lines);
      }
      if (op === "*") {
        lines.push("On multiplie les numérateurs entre eux et les dénominateurs entre eux : (" + a.n + "×" + b.n + ")/(" + a.d + "×" + b.d + ") = " + a.n * b.n + "/" + a.d * b.d);
        return finish(a.n * b.n, a.d * b.d, lines);
      }
      if (op === "/") {
        if (b.n === 0) return show(["Impossible de diviser par zéro."]);
        lines.push("Pour diviser, on inverse la seconde fraction et on multiplie : " + s(a) + " × " + b.d + "/" + b.n + " = " + a.n * b.d + "/" + a.d * b.n);
        return finish(a.n * b.d, a.d * b.n, lines);
      }
      var u = a.n * b.d, v = b.n * a.d;
      show([s(a) + (u > v ? " est plus grand que" : u < v ? " est plus petit que" : " est égal à") + s(b), "Avec le dénominateur commun " + a.d * b.d + " , on compare les numérateurs : " + u + " contre " + v]);
    });
  }

  /* ---- היקף מעגל ---- */
  function circle(root) {
    var v = $("[data-v]", root), kind = $("[data-kind]", root), pi = $("[data-pi]", root), out = $("[data-out]", root);
    function run() {
      var x = num(v.value);
      if (!v.value.trim()) { out.textContent = "Saisissez un seul nombre, le reste est calculé aussitôt."; return; }
      if (x === null || x <= 0) { out.textContent = "Il faut un nombre positif."; return; }
      var p = pi.value === "pi" ? Math.PI : +pi.value, k = kind.value, r, how, ps = pi.value === "pi" ? "π" : pi.value;
      if (k === "r") { r = x; how = "Périmètre = 2 × " + ps + " × " + fmt(x); }
      else if (k === "d") { r = x / 2; how = "Périmètre = " + ps + " × " + fmt(x); }
      else if (k === "c") { r = x / (2 * p); how = "Rayon = " + fmt(x) + " ÷ (2 × " + ps + ")"; }
      else { r = Math.sqrt(x / p); how = "Rayon = √(" + fmt(x) + " ÷ " + ps + ")"; }
      out.textContent = "";
      [how, "Périmètre : " + fmt(2 * p * r), "Rayon : " + fmt(r), "Diamètre : " + fmt(2 * r), "Aire : " + fmt(p * r * r), "Demi-cercle (arc et diamètre) : " + fmt(p * r + 2 * r)].forEach(function (t) {
        var e = document.createElement("p"), b = document.createElement("bdi"); b.textContent = t; e.appendChild(b); out.appendChild(e);
      });
    }
    [v, kind, pi].forEach(function (el) { el.addEventListener("input", run); el.addEventListener("change", run); });
    run();
  }

  /* ---- מקליט קול ---- */
  function recorder(root) {
    var go = $("[data-rec]", root), pause = $("[data-pause]", root), stop = $("[data-stop]", root), time = $("[data-time]", root),
      msg = $("[data-msg]", root), list = $("[data-list]", root), bar = $("[data-level]", root);
    var rec = null, stream = null, ctx = null, parts = [], ms = 0, last = 0, timer = null, count = 0, busy = false;
    function mm(t) { var s = Math.floor(t / 1000); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }
    function buttons(on) { go.disabled = on; pause.disabled = !on; stop.disabled = !on; }
    function release() {
      clearInterval(timer);
      if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
      if (ctx) ctx.close();
      stream = null; ctx = null; bar.style.width = "0";
      if (lock) { lock.release(); lock = null; }
    }
    function save() {
      var type = rec.mimeType || "audio/webm", blob = new Blob(parts, { type: type }), url = URL.createObjectURL(blob);
      var ext = type.indexOf("mp4") > -1 ? "m4a" : type.indexOf("ogg") > -1 ? "ogg" : "webm";
      var li = document.createElement("li"), name = document.createElement("strong"), au = document.createElement("audio"), a = document.createElement("a"), del = document.createElement("button");
      count++;
      name.textContent = "Enregistrement " + count + " · " + mm(ms) + " · " + Math.max(1, Math.round(blob.size / 1024)) + " KB";
      au.controls = true; au.src = url;
      a.href = url; a.download = "haklata-" + count + "." + ext; a.textContent = "⬇️ Télécharger"; a.className = "g14-dl";
      del.type = "button"; del.textContent = "Supprimer";
      del.addEventListener("click", function () { URL.revokeObjectURL(url); li.remove(); });
      li.appendChild(name); li.appendChild(au); li.appendChild(a); li.appendChild(del);
      list.insertBefore(li, list.firstChild);
      msg.textContent = "L’enregistrement est prêt. Cliquez sur lecture pour l’écouter, et sur « Télécharger » pour le sauvegarder.";
    }
    function meter() {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return function () {};
      ctx = new C();
      var an = ctx.createAnalyser(); an.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(an);
      var buf = new Uint8Array(an.fftSize);
      return function () {
        an.getByteTimeDomainData(buf);
        var max = 0; for (var i = 0; i < buf.length; i++) max = Math.max(max, Math.abs(buf[i] - 128));
        bar.style.width = Math.min(100, max) + "%";
      };
    }
    go.addEventListener("click", function () {
      if (busy) return;
      if (!navigator.mediaDevices || !window.MediaRecorder) { msg.textContent = "Ce navigateur ne permet pas l’enregistrement. Ouvrez la page avec une version récente de Chrome ou Safari."; return; }
      busy = true; msg.textContent = "Autorisez l’accès au micro…";
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        busy = false; stream = s; parts = []; ms = 0; last = Date.now();
        rec = new MediaRecorder(s);
        rec.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); };
        rec.onstop = function () { save(); release(); buttons(false); pause.textContent = "⏸️ Pause"; };
        rec.start(1000);
        var level = meter();
        timer = setInterval(function () {
          var now = Date.now();
          if (rec.state === "recording") { ms += now - last; level(); }
          last = now; time.textContent = mm(ms);
        }, 100);
        buttons(true); awake(); msg.textContent = "Enregistrement…";
      }).catch(function () { busy = false; release(); msg.textContent = "Pas d’accès au micro. Autorisez-le avec l’icône près de la barre d’adresse, puis réessayez."; });
    });
    pause.addEventListener("click", function () {
      if (!rec) return;
      if (rec.state === "recording") { rec.pause(); pause.textContent = "▶️ Reprendre"; msg.textContent = "En pause."; bar.style.width = "0"; }
      else if (rec.state === "paused") { rec.resume(); pause.textContent = "⏸️ Pause"; msg.textContent = "Enregistrement…"; }
    });
    stop.addEventListener("click", function () { if (rec && rec.state !== "inactive") rec.stop(); });
    window.addEventListener("beforeunload", function (e) { if (stream) { e.preventDefault(); e.returnValue = ""; } });
    buttons(false);
  }

  /* ---- מונה לחיצות ---- */
  function counter(root) {
    var KEY = "g14-counters", data = store.get(KEY) || { list: [{ name: "Compteur 1", v: 0 }], cur: 0 };
    var big = $("[data-big]", root), sel = $("[data-sel]", root), name = $("[data-name]", root), goal = $("[data-goal]", root), step = $("[data-step]", root),
      msg = $("[data-msg]", root), sound = $("[data-sound]", root), audio = null;
    function cur() { return data.list[data.cur] || data.list[0]; }
    function draw() {
      var c = cur();
      big.textContent = c.v;
      sel.textContent = "";
      data.list.forEach(function (x, i) { var o = document.createElement("option"); o.value = i; o.textContent = x.name + " (" + x.v + ")"; sel.appendChild(o); });
      sel.value = data.cur;
      if (document.activeElement !== name) name.value = c.name;
      if (document.activeElement !== goal) goal.value = c.goal || "";
      msg.textContent = c.goal ? (c.v >= c.goal ? "Objectif atteint : " + c.goal + " 🎉" : "Encore " + (c.goal - c.v) + " avant l’objectif " + c.goal) : "";
      store.set(KEY, data);
    }
    function beep(f) {
      if (!sound.checked) return;
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      audio = audio || new C();
      var o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = f; g.gain.value = 0.15; o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + 0.07);
    }
    function add(sign) {
      var c = cur(), s = Math.max(1, Math.round(num(step.value) || 1)), before = c.v;
      c.v = Math.max(0, c.v + sign * s);
      var hit = c.goal && before < c.goal && c.v >= c.goal;
      beep(hit ? 1320 : sign > 0 ? 880 : 440);
      if (navigator.vibrate) navigator.vibrate(hit ? [120, 60, 120] : 25);
      draw();
    }
    $("[data-plus]", root).addEventListener("click", function () { add(1); });
    $("[data-minus]", root).addEventListener("click", function () { add(-1); });
    $("[data-reset]", root).addEventListener("click", function () { if (cur().v && !confirm("Remettre à zéro le compteur «" + cur().name + " » ?")) return; cur().v = 0; draw(); });
    sel.addEventListener("change", function () { data.cur = +sel.value; draw(); });
    name.addEventListener("change", function () { cur().name = name.value.trim() || "Compteur " + (data.cur + 1); draw(); });
    goal.addEventListener("input", function () { var g = Math.round(num(goal.value) || 0); cur().goal = g > 0 ? g : 0; draw(); });
    $("[data-new]", root).addEventListener("click", function () { data.list.push({ name: "Compteur " + (data.list.length + 1), v: 0 }); data.cur = data.list.length - 1; draw(); });
    $("[data-del]", root).addEventListener("click", function () {
      if (!confirm("Supprimer le compteur «" + cur().name + " » ?")) return;
      data.list.splice(data.cur, 1);
      if (!data.list.length) data.list.push({ name: "Compteur 1", v: 0 });
      data.cur = 0; draw();
    });
    document.addEventListener("keydown", function (e) {
      if (/^(INPUT|SELECT|TEXTAREA|BUTTON|SUMMARY|A)$/.test((e.target.tagName || ""))) return;
      if (e.code === "Space" || e.key === "ArrowUp") { e.preventDefault(); if (!e.repeat) add(1); }
      else if (e.key === "ArrowDown") { e.preventDefault(); add(-1); }
    });
    draw();

    /* מבחן לחיצות בשנייה */
    var tap = $("[data-cps]", root), res = $("[data-cps-out]", root), n = 0, running = false, cool = false;
    tap.addEventListener("click", function () {
      if (cool) return;
      if (!running) {
        running = true; n = 0;
        var end = Date.now() + 10000;
        var t = setInterval(function () {
          var left = end - Date.now();
          if (left > 0) { res.textContent = "Il reste " + (left / 1000).toFixed(1) + " secondes · " + n + " clics"; return; }
          clearInterval(t); running = false; cool = true; setTimeout(function () { cool = false; tap.textContent = "Réessayer"; }, 1500);
          var best = Math.max(n, store.get("g14-cps") || 0); store.set("g14-cps", best);
          res.textContent = n + " clics en 10 secondes = " + (n / 10).toFixed(1) + " par seconde. Votre record : " + best + ".";
          tap.textContent = "Temps écoulé";
        }, 100);
      }
      n++; tap.textContent = "Cliquez ! " + n;
    });
  }

  var map = { white: white, fractions: fractions, circle: circle, recorder: recorder, counter: counter };
  $$("[data-g14]").forEach(function (r) { var f = map[r.getAttribute("data-g14")]; if (f) f(r); });
})();
