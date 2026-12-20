(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var n = parseFloat(String(v).replace(",", ".")); return isFinite(n) ? n : null; };
  var fmt = function (n) { return String(Math.round(n * 10000) / 10000).replace("-0", "-0"); };

  /* ---- ממוצע בגרות ---- */
  function bagrut(root) {
    var body = $("[data-rows]", root), out = $("[data-out]", root), msg = $("[data-msg]", root);
    var DEF = [["מתמטיקה", 4], ["אנגלית", 5], ["עברית: לשון", 2], ["ספרות", 2], ["היסטוריה", 2], ["תנ\"ך", 2], ["אזרחות", 2], ["מגמה / בחירה", 5]];
    function bonusFor(name, units, grade) {
      if (grade === null || grade < 60) return 0;
      var math = /מתמט/.test(name), eng = /אנגל/.test(name);
      if (units >= 5) return math ? 35 : eng ? 25 : 20;
      if (units === 4) return math || eng ? 12.5 : 10;
      return 0;
    }
    function add(name, units) {
      var tr = document.createElement("tr");
      tr.innerHTML = '<td><input aria-label="שם המקצוע" data-n></td><td><input aria-label="יחידות לימוד" data-u type="number" min="1" max="10" inputmode="numeric"></td><td><input aria-label="ציון סופי" data-g type="number" min="0" max="100" inputmode="numeric"></td><td><input aria-label="נקודות בונוס" data-b type="number" min="0" max="50" inputmode="decimal"></td><td><button type="button" data-del aria-label="הסרת השורה">✕</button></td>';
      $("[data-n]", tr).value = name; $("[data-u]", tr).value = units;
      body.appendChild(tr);
    }
    function calc() {
      var units = 0, plain = 0, bon = 0, n = 0;
      $$("tr", body).forEach(function (tr) {
        var u = num($("[data-u]", tr).value), g = num($("[data-g]", tr).value), b = $("[data-b]", tr);
        if (!b.dataset.manual) b.value = u === null || g === null ? "" : bonusFor($("[data-n]", tr).value, u, g);
        if (u === null || g === null || u <= 0 || g < 0 || g > 100) return;
        var x = num(b.value) || 0;
        units += u; plain += u * g; bon += u * (g + x); n++;
      });
      out.textContent = n ? "ממוצע עם בונוסים: " + (bon / units).toFixed(2) : "–";
      msg.textContent = n ? "ממוצע בלי בונוסים: " + (plain / units).toFixed(2) + " · " + units + " יחידות" + (units < 20 ? " (לתעודת בגרות מלאה נדרשות לרוב 20 ומעלה)" : "") : "מלאו ציון ליד כל מקצוע. הבונוס מתמלא לבד ואפשר לשנות אותו.";
    }
    DEF.forEach(function (d) { add(d[0], d[1]); });
    root.addEventListener("input", function (e) { if (e.target.hasAttribute("data-b")) e.target.dataset.manual = e.target.value === "" ? "" : "1"; calc(); });
    root.addEventListener("click", function (e) {
      if (e.target.closest("[data-add]")) add("", "");
      if (e.target.closest("[data-del]")) e.target.closest("tr").remove();
      if (e.target.closest("[data-clear]")) { body.innerHTML = ""; DEF.forEach(function (d) { add(d[0], d[1]); }); }
      calc();
    });
    calc();
  }

  /* ---- שעון מעורר ---- */
  function alarm(root) {
    var now = $("[data-now]", root), msg = $("[data-msg]", root), input = $("[data-time]", root);
    var target = null, ringing = null, ac = null, lock = null, title = document.title;
    var two = function (n) { return (n < 10 ? "0" : "") + n; };
    function beep() {
      if (!ac) return;
      [0, 0.25, 0.5].forEach(function (t) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = "square"; o.frequency.value = 880; g.gain.value = 0.25;
        o.connect(g); g.connect(ac.destination);
        o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.15);
      });
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    }
    function unlockAudio() {
      var C = window.AudioContext || window.webkitAudioContext;
      if (C && !ac) ac = new C();
      if (ac && ac.resume) ac.resume();
    }
    function set(date) {
      target = date; unlockAudio(); stopRing();
      if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { lock = l; }).catch(function () {});
      tick();
    }
    function stopRing() { if (ringing) clearInterval(ringing); ringing = null; document.title = title; root.classList.remove("g6-ring"); }
    function off() { stopRing(); target = null; if (lock) { lock.release().catch(function () {}); lock = null; } msg.textContent = "השעון כבוי."; }
    function ring() {
      target = null; root.classList.add("g6-ring"); beep(); ringing = setInterval(beep, 1200);
      document.title = "⏰ קום! " + title; msg.textContent = "⏰ הגיע הזמן! לוחצים על כיבוי או על נודניק.";
    }
    function tick() {
      var d = new Date();
      now.textContent = two(d.getHours()) + ":" + two(d.getMinutes()) + ":" + two(d.getSeconds());
      if (!target) return;
      var left = Math.ceil((target - d) / 1000);
      if (left <= 0) return ring();
      msg.textContent = "יצלצל בשעה " + two(target.getHours()) + ":" + two(target.getMinutes()) + " · בעוד " + Math.floor(left / 3600) + ":" + two(Math.floor(left / 60) % 60) + ":" + two(left % 60);
    }
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-set")) {
        if (!input.value) { msg.textContent = "בוחרים שעה קודם."; return; }
        var p = input.value.split(":"), d = new Date(); d.setHours(+p[0], +p[1], 0, 0);
        if (d <= new Date()) d.setDate(d.getDate() + 1);
        set(d);
      }
      if (b.dataset.in) set(new Date(Date.now() + b.dataset.in * 60000));
      if (b.hasAttribute("data-snooze")) set(new Date(Date.now() + 5 * 60000));
      if (b.hasAttribute("data-off")) off();
      if (b.hasAttribute("data-test")) { unlockAudio(); beep(); }
    });
    setInterval(tick, 500); tick();
  }

  /* ---- קובייה ---- */
  function dice(root) {
    var box = $("[data-dice]", root), out = $("[data-out]", root), hist = $("[data-hist]", root);
    var count = 1, sides = 6, log = [];
    var FACE = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    function rnd(n) { var a = new Uint32Array(1), max = 4294967296 - (4294967296 % n); do { crypto.getRandomValues(a); } while (a[0] >= max); return (a[0] % n) + 1; }
    function draw(v) { box.innerHTML = v.map(function (x) { return "<span>" + (sides === 6 ? FACE[x] : x) + "</span>"; }).join(""); }
    function roll() {
      var v = [], s = 0;
      for (var i = 0; i < count; i++) { v.push(rnd(sides)); s += v[i]; }
      draw(v);
      out.textContent = count > 1 ? v.join(" + ") + " = " + s : "יצא " + s;
      log.unshift(count > 1 ? s + " (" + v.join(",") + ")" : String(s)); log = log.slice(0, 10);
      hist.textContent = "הטלות אחרונות: " + log.join(" · ");
    }
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.count) { count = +b.dataset.count; press("count", b); roll(); }
      if (b.dataset.sides) { sides = +b.dataset.sides; press("sides", b); log = []; roll(); }
      if (b.hasAttribute("data-roll")) roll();
    });
    function press(k, b) { $$("[data-" + k + "]", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }
    draw([6]);
  }

  /* ---- משוואות ---- */
  // פולינום = מערך מקדמים לפי חזקה
  function add(a, b, s) { var r = []; for (var i = 0; i < Math.max(a.length, b.length); i++) r[i] = (a[i] || 0) + s * (b[i] || 0); return r; }
  function mul(a, b) { var r = []; a.forEach(function (x, i) { b.forEach(function (y, j) { r[i + j] = (r[i + j] || 0) + x * y; }); }); if (r.length > 12) throw 0; return r; }
  function deg(p) { for (var i = p.length - 1; i > 0; i--) if (Math.abs(p[i] || 0) > 1e-12) return i; return 0; }
  function parse(src) {
    var s = src.replace(/\s+/g, "").replace(/×|·/g, "*").replace(/÷|:/g, "/").replace(/−|–/g, "-").replace(/²/g, "^2").replace(/³/g, "^3").replace(/X/g, "x").replace(/,/g, "."), i = 0;
    function expr() { var r = term(); while (s[i] === "+" || s[i] === "-") { var op = s[i++]; r = add(r, term(), op === "+" ? 1 : -1); } return r; }
    function term() {
      var r = factor();
      for (;;) {
        if (s[i] === "*") { i++; r = mul(r, factor()); }
        else if (s[i] === "/") { i++; var d = factor(); if (deg(d) > 0 || !d[0]) throw 0; r = r.map(function (c) { return (c || 0) / d[0]; }); }
        else if (s[i] === "x" || s[i] === "(") r = mul(r, factor());
        else return r;
      }
    }
    function factor() {
      if (s[i] === "-") { i++; return mul([-1], factor()); }
      if (s[i] === "+") { i++; return factor(); }
      var base;
      if (s[i] === "(") { i++; base = expr(); if (s[i++] !== ")") throw 0; }
      else if (s[i] === "x") { i++; base = [0, 1]; }
      else { var m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; base = [parseFloat(m[0])]; }
      if (s[i] === "^") { i++; var e = /^\d+/.exec(s.slice(i)); if (!e || +e[0] > 6) throw 0; i += e[0].length; var r = [1]; for (var k = 0; k < +e[0]; k++) r = mul(r, base); return r; }
      return base;
    }
    var r = expr(); if (i !== s.length) throw 0; return r;
  }
  function solve(text) {
    var sides = text.split("=");
    if (sides.length !== 2) return ["כותבים משוואה עם סימן = אחד, למשל 2x+3=11"];
    var p;
    try { p = add(parse(sides[0]), parse(sides[1]), -1); } catch (e) { return ["לא הצלחתי לקרוא את המשוואה. משתמשים ב-x, מספרים, + - * / ^ וסוגריים."]; }
    var d = deg(p), c = p[0] || 0, b = p[1] || 0, a = p[2] || 0;
    var sign = function (n) { return (n < 0 ? " - " : " + ") + fmt(Math.abs(n)); };
    if (d > 2) return ["הפותר מטפל במשוואות ממעלה ראשונה ושנייה. כאן המעלה היא " + d + "."];
    if (d === 0) return [Math.abs(c) < 1e-12 ? "כל ערך של x הוא פתרון (זהות)." : "אין פתרון: ה-x מצטמצם ונשאר שוויון לא נכון."];
    if (d === 1) return ["מעבירים הכול לאגף אחד: " + fmt(b) + "x" + sign(c) + " = 0", "מבודדים: " + fmt(b) + "x = " + fmt(-c), "x = " + fmt(-c / b)];
    var D = b * b - 4 * a * c, steps = ["צורה כללית: " + fmt(a) + "x²" + sign(b) + "x" + sign(c) + " = 0", "a = " + fmt(a) + ", b = " + fmt(b) + ", c = " + fmt(c), "דיסקרימיננטה: b² - 4ac = " + fmt(D)];
    if (D < -1e-12) return steps.concat("הדיסקרימיננטה שלילית: אין פתרון ממשי.");
    if (D < 1e-12) return steps.concat("פתרון אחד: x = " + fmt(-b / (2 * a)));
    var q = Math.sqrt(D);
    return steps.concat("נוסחת השורשים: x = (-b ± √D) / 2a", "x₁ = " + fmt((-b + q) / (2 * a)), "x₂ = " + fmt((-b - q) / (2 * a)));
  }
  function equations(root) {
    var out = $("[data-out]", root), input = $("[data-eq]", root), out2 = $("[data-out2]", root);
    function run() { out.innerHTML = ""; solve(input.value).forEach(function (t) { var li = document.createElement("li"); li.dir = "auto"; li.textContent = t; out.appendChild(li); }); }
    function sys() {
      var v = $$("[data-s]", root).map(function (x) { return num(x.value); });
      if (v.some(function (x) { return x === null; })) { out2.textContent = "ממלאים את כל ששת המספרים."; return; }
      var det = v[0] * v[4] - v[1] * v[3];
      if (Math.abs(det) < 1e-12) { out2.textContent = Math.abs(v[0] * v[5] - v[2] * v[3]) < 1e-12 && Math.abs(v[1] * v[5] - v[2] * v[4]) < 1e-12 ? "אינסוף פתרונות (אותו ישר)." : "אין פתרון (ישרים מקבילים)."; return; }
      out2.textContent = "x = " + fmt((v[2] * v[4] - v[1] * v[5]) / det) + " , y = " + fmt((v[0] * v[5] - v[2] * v[3]) / det);
    }
    root.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-go")) run();
      if (b.dataset.ex) { input.value = b.dataset.ex; run(); }
      if (b.hasAttribute("data-sys")) sys();
    });
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") run(); });
    run();
  }

  var MAP = { bagrut: bagrut, alarm: alarm, dice: dice, equations: equations };
  $$("[data-g6]").forEach(function (r) { MAP[r.dataset.g6](r); });
  window.g6solve = solve;
})();
