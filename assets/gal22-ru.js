(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var num = function (v) { var s = String(v).trim().replace(",", "."); if (s === "") return null; var n = Number(s); return isFinite(n) ? n : null; };
  var fmt = function (n) {
    if (!isFinite(n)) return "Слишком большое число";
    var a = Math.abs(n);
    if (a !== 0 && (a >= 1e15 || a < 1e-6)) return n.toExponential(4);
    return String(Number(n.toPrecision(7)));
  };
  var ltr = function (s) { return '<bdi dir="ltr">' + s + "</bdi>"; };
  function show(out, cls, html) { out.className = "g17-out " + cls; out.innerHTML = html; }

  /* ---------- ממיר מידות: לכל יחידה מקדם ליחידת הבסיס ---------- */
  var CATS = {
    len: { n: "Длина", a: "cm", b: "in", u: { mm: ["Миллиметр", 0.001], cm: ["Сантиметр", 0.01], m: ["Метр", 1], km: ["Километр", 1000], "in": ["Дюйм", 0.0254], ft: ["Фут", 0.3048], yd: ["Ярд", 0.9144], mi: ["Миля", 1609.344] } },
    wt: { n: "Вес", a: "kg", b: "lb", u: { mg: ["Миллиграмм", 0.000001], g: ["Грамм", 0.001], kg: ["Килограмм", 1], t: ["Тонна", 1000], oz: ["Унция", 0.028349523125], lb: ["Фунт", 0.45359237] } },
    vol: { n: "Объём", a: "gal", b: "l", u: { ml: ["Миллилитр", 0.001], l: ["Литр", 1], m3: ["Кубометр", 1000], gal: ["Американский галлон", 3.785411784], igal: ["Британский галлон", 4.54609], cup: ["Американская чашка", 0.2365882365], tbsp: ["Столовая ложка (15 мл)", 0.015], tsp: ["Чайная ложка (5 мл)", 0.005], floz: ["Жидкая унция (амер.)", 0.0295735295625] } },
    area: { n: "Площадь", a: "dunam", b: "m2", u: { cm2: ["см²", 0.0001], m2: ["Квадратный метр", 1], dunam: ["Дунам", 1000], ha: ["Гектар", 10000], km2: ["км²", 1000000], ft2: ["Квадратный фут", 0.09290304], acre: ["Акр", 4046.8564224] } },
    temp: { n: "Температура", a: "f", b: "c", u: { c: ["Цельсий"], f: ["Фаренгейт"], k: ["Кельвин"] } },
    spd: { n: "Скорость", a: "kmh", b: "mph", u: { kmh: ["км/ч", 1 / 3.6], mph: ["Миля в час", 0.44704], ms: ["Метр в секунду", 1], kn: ["Морской узел", 1852 / 3600] } },
    data: { n: "Объём данных", a: "gb", b: "mb", u: { kb: ["Килобайт (KB)", 1 / 1024], mb: ["Мегабайт (MB)", 1], gb: ["Гигабайт (GB)", 1024], tb: ["Терабайт (TB)", 1048576] } }
  };
  function toC(v, u) { return u === "c" ? v : u === "f" ? (v - 32) * 5 / 9 : v - 273.15; }
  function fromC(c, u) { return u === "c" ? c : u === "f" ? c * 9 / 5 + 32 : c + 273.15; }
  function conv(cat, v, a, b) { return cat === "temp" ? fromC(toC(v, a), b) : v * CATS[cat].u[a][1] / CATS[cat].u[b][1]; }
  function units(root) {
    var cs = $("[data-cat]", root), A = $("[data-a]", root), B = $("[data-b]", root), V = $("[data-v]", root), out = $("[data-out]", root);
    function fill() {
      var c = CATS[cs.value], html = Object.keys(c.u).map(function (k) { return '<option value="' + k + '">' + c.u[k][0] + "</option>"; }).join("");
      A.innerHTML = html; B.innerHTML = html; A.value = c.a; B.value = c.b;
    }
    function run() {
      var cat = cs.value, x = num(V.value), c = CATS[cat];
      if (x === null) return show(out, "g17-bad", "Введите число.");
      var r = conv(cat, x, A.value, B.value);
      var rows = Object.keys(c.u).filter(function (k) { return k !== A.value; }).map(function (k) { return "<tr><th>" + c.u[k][0] + "</th><td>" + ltr(fmt(conv(cat, x, A.value, k))) + "</td></tr>"; }).join("");
      show(out, "g17-ok", '<p class="g17-big">' + ltr(fmt(x)) + " " + c.u[A.value][0] + " = " + ltr(fmt(r)) + " " + c.u[B.value][0] + '</p><table class="g17-tb"><tbody>' + rows + "</tbody></table>");
    }
    cs.addEventListener("change", function () { fill(); run(); });
    [A, B, V].forEach(function (e) { e.addEventListener("input", run); e.addEventListener("change", run); });
    $("[data-swap]", root).addEventListener("click", function () { var t = A.value; A.value = B.value; B.value = t; run(); });
    fill(); run();
  }

  /* ---------- מד זווית ---------- */
  function angle(root) {
    var mode = $("[data-mode]", root), out = $("[data-out]", root);
    function sync() { $$("[data-pane]", root).forEach(function (p) { p.hidden = p.getAttribute("data-pane") !== mode.value; }); }
    var cv = $("canvas", root), cx = cv.getContext("2d"), img = null;
    var P, drag = -1;
    function reset() { P = [{ x: cv.width * 0.85, y: cv.height * 0.8 }, { x: cv.width * 0.2, y: cv.height * 0.8 }, { x: cv.width * 0.65, y: cv.height * 0.2 }]; }
    function deg() {
      var a = Math.atan2(P[0].y - P[1].y, P[0].x - P[1].x), b = Math.atan2(P[2].y - P[1].y, P[2].x - P[1].x);
      var d = Math.abs(a - b) * 180 / Math.PI;
      return d > 180 ? 360 - d : d;
    }
    function draw() {
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.fillStyle = "#f4f7ff"; cx.fillRect(0, 0, cv.width, cv.height);
      if (img) cx.drawImage(img, 0, 0, cv.width, cv.height);
      var k = cv.width / (cv.clientWidth || cv.width);
      cx.lineWidth = 4 * k; cx.strokeStyle = "#0a5cff";
      cx.beginPath(); cx.moveTo(P[0].x, P[0].y); cx.lineTo(P[1].x, P[1].y); cx.lineTo(P[2].x, P[2].y); cx.stroke();
      P.forEach(function (p, i) { cx.beginPath(); cx.arc(p.x, p.y, 13 * k, 0, 7); cx.fillStyle = i === 1 ? "#d92d20" : "#ffd166"; cx.fill(); cx.lineWidth = 2 * k; cx.strokeStyle = "#14213d"; cx.stroke(); });
      var d = deg();
      cx.font = "bold " + Math.round(26 * k) + "px sans-serif"; cx.textAlign = "center";
      cx.lineWidth = 5 * k; cx.strokeStyle = "#fff"; cx.fillStyle = "#14213d";
      var tx = P[1].x + 45 * k, ty = P[1].y - 18 * k;
      cx.strokeText(d.toFixed(1) + "°", tx, ty); cx.fillText(d.toFixed(1) + "°", tx, ty);
      if (mode.value === "photo") show(out, "g17-ok", '<p class="g17-big">Угол: ' + ltr(d.toFixed(1) + "°") + "</p><p>Дополнительный угол до 180: " + ltr((180 - d).toFixed(1) + "°") + "</p>");
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; }
    cv.addEventListener("pointerdown", function (e) {
      var p = pos(e), best = 1e9;
      P.forEach(function (q, i) { var d = Math.hypot(q.x - p.x, q.y - p.y); if (d < best) { best = d; drag = i; } });
      cv.setPointerCapture(e.pointerId); P[drag] = p; draw(); e.preventDefault();
    });
    cv.addEventListener("pointermove", function (e) { if (drag >= 0) { P[drag] = pos(e); draw(); } });
    cv.addEventListener("pointerup", function () { drag = -1; });
    cv.addEventListener("pointercancel", function () { drag = -1; });
    $("[data-file]", root).addEventListener("change", function () {
      var f = this.files && this.files[0]; if (!f) return;
      var url = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var s = Math.min(1, 1000 / Math.max(im.width, im.height));
        cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
        img = im; reset(); draw(); URL.revokeObjectURL(url);
      };
      im.onerror = function () { show(out, "g17-bad", "Файл не открылся как изображение. Попробуйте файл JPG или PNG."); };
      im.src = url;
    });
    $("[data-reset]", root).addEventListener("click", function () { img = null; cv.width = 640; cv.height = 420; reset(); draw(); });

    var zero = 0, last = null, on = false;
    function tilt(e) {
      if (e.beta === null || e.gamma === null) return;
      var o = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      last = o === 90 || o === -90 || o === 270 ? e.beta : e.gamma;
      if (mode.value === "phone") show(out, "g17-ok", '<p class="g17-big">' + ltr(Math.abs(last - zero).toFixed(1) + "°") + "</p><p>Уклон: " + ltr((Math.tan(Math.min(89.9, Math.abs(last - zero)) * Math.PI / 180) * 100).toFixed(1) + "%") + "</p>");
    }
    $("[data-start]", root).addEventListener("click", function () {
      function go() { if (on) return; on = true; addEventListener("deviceorientation", tilt); show(out, "", "Приложите боковую грань телефона к поверхности."); setTimeout(function () { if (last === null) show(out, "g17-bad", "Нет данных от датчика. На компьютере датчика нет: откройте страницу на телефоне или измерьте по фото."); }, 2000); }
      var D = window.DeviceOrientationEvent;
      if (!D) return show(out, "g17-bad", "Браузер не поддерживает датчик. Можно измерить по фото.");
      if (D.requestPermission) D.requestPermission().then(function (r) { if (r === "granted") go(); else show(out, "g17-bad", "Нет разрешения на доступ к датчику."); }).catch(function () { show(out, "g17-bad", "Нет разрешения на доступ к датчику."); });
      else go();
    });
    $("[data-zero]", root).addEventListener("click", function () { if (last !== null) zero = last; });

    function slope() {
      var h = num($("[data-h]", root).value), w = num($("[data-w]", root).value);
      if (h === null || !(w > 0)) return show(out, "g17-bad", "Введите высоту и горизонтальную длину больше нуля.");
      var d = Math.atan(h / w) * 180 / Math.PI;
      show(out, "g17-ok", '<p class="g17-big">Угол: ' + ltr(d.toFixed(2) + "°") + "</p><p>Уклон: " + ltr(fmt(h / w * 100) + "%") + " ; длина диагонали: " + ltr(fmt(Math.hypot(h, w))) + "</p>");
    }
    $$("[data-h],[data-w]", root).forEach(function (i) { i.addEventListener("input", slope); });
    mode.addEventListener("change", function () {
      sync();
      if (mode.value === "photo") draw(); else if (mode.value === "slope") slope(); else show(out, "", "Нажмите «Включить».");
    });
    reset(); sync(); draw();
  }

  /* ---------- מידות נעליים: [ס"מ, אירופה, ארה"ב, בריטניה] ---------- */
  var SHOE = {
    men: [[24, 38.5, 6, 5.5], [25, 40, 7, 6], [26, 41, 8, 7], [27, 42.5, 9, 8], [28, 44, 10, 9], [29, 45, 11, 10], [30, 46, 12, 11], [31, 47.5, 13, 12]],
    women: [[22, 35, 5, 2.5], [23, 36.5, 6, 3.5], [24, 38, 7, 4.5], [25, 39, 8, 5.5], [26, 40.5, 9, 6.5], [27, 42, 10, 7.5]],
    kids: [[10, 17, 2, 1], [12, 20, 4, 3], [14, 23, 7, 6], [16, 26, 9.5, 8.5], [18, 29, 11.5, 10.5], [20, 32, 1, 13.5], [22, 35, 3.5, 2.5]]
  };
  var half = function (n) { return Math.round(n * 2) / 2; };
  function interp(t, from, x, to) {
    for (var i = 1; i < t.length; i++) {
      if (x <= t[i][from] || i === t.length - 1) {
        var a = t[i - 1], b = t[i];
        return a[to] + (x - a[from]) * (b[to] - a[to]) / (b[from] - a[from]);
      }
    }
  }
  function shoes(root) {
    var G = $("[data-g]", root), S = $("[data-sys]", root), V = $("[data-v]", root), out = $("[data-out]", root);
    function run() {
      var t = SHOE[G.value], col = +S.value, x = num(V.value), kids = G.value === "kids";
      var min = t[0][col], max = t[t.length - 1][col];
      if (kids && col > 1) return show(out, "g17-bad", "У детей размеры США и Великобритании в середине шкалы начинаются заново. Переводите по сантиметрам или по европейскому размеру.");
      if (x === null || x < min - 1 || x > max + 1) return show(out, "g17-bad", "Введите значение от " + min + " до " + max + ".");
      var cm = col === 0 ? x : interp(t, col, x, 0);
      var eu = col === 1 ? x : half(interp(t, 0, cm, 1));
      var head = "<p class=\"g17-big\">Европейский размер: " + ltr(fmt(eu)) + "</p><p>Длина стопы: около " + ltr(fmt(Math.round(cm * 10) / 10)) + " см</p>";
      if (!kids) head += "<p>США: " + ltr(fmt(half(interp(t, 0, cm, 2)))) + " ; Великобритания: " + ltr(fmt(half(interp(t, 0, cm, 3)))) + "</p>";
      show(out, "g17-ok", head + "<p>Размер приблизительный. У разных производителей он отличается, поэтому сверьтесь и с таблицей бренда.</p>");
    }
    G.addEventListener("change", function () { var t = SHOE[G.value]; if (+S.value === 0) V.value = t[Math.floor(t.length / 2)][0]; run(); });
    S.addEventListener("change", function () { var t = SHOE[G.value]; V.value = t[Math.floor(t.length / 2)][+S.value]; run(); });
    V.addEventListener("input", run);
    run();
  }

  var M = { units: units, angle: angle, shoes: shoes };
  $$("[data-g22]").forEach(function (r) { M[r.getAttribute("data-g22")](r); });
})();
