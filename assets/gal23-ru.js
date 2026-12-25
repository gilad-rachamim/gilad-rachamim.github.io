(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function show(out, cls, html) { out.className = "g17-out " + cls; out.innerHTML = html; }
  function track(n) { try { if (window.gtag) window.gtag("event", "tool_use", { tool_name: n }); } catch (e) {} }

  /* ---------- מחשבון פסיכומטרי: טבלאות ציון גלם -> סולם מתוך חוברות ההתנסות 2026 ---------- */
  var T = {
    autumn: { n: "Осень 2026",
      v: [50,51,52,53,54,55,56,57,59,61,63,65,67,69,71,73,76,78,81,83,86,89,92,94,97,100,103,106,108,111,114,117,119,122,124,127,130,132,135,137,140,142,144,145,147,148,150],
      q: [50,52,54,56,58,60,63,65,68,70,73,76,79,81,84,87,90,93,95,98,101,104,107,110,113,116,119,122,124,127,130,132,135,137,140,142,144,145,147,148,150] },
    summer: { n: "Лето 2026",
      v: [50,51,53,55,57,59,61,63,65,67,69,71,74,76,79,81,84,86,89,91,94,96,99,101,104,107,109,112,114,117,119,121,124,126,129,131,133,135,138,140,142,144,145,147,148,149,150],
      q: [50,53,56,60,63,67,70,73,77,80,84,86,88,91,93,95,98,100,103,105,108,110,113,115,117,120,122,125,127,130,132,134,136,139,141,143,144,146,147,149,150] },
    spring: { n: "Весна 2026",
      v: [50,51,52,53,54,56,58,60,62,64,66,68,70,73,75,77,79,82,84,87,89,92,95,97,100,103,106,108,111,113,116,119,121,124,126,129,131,134,136,139,141,143,144,146,147,149,150],
      q: [50,51,53,55,57,59,61,63,66,68,70,73,76,79,82,85,88,91,94,97,100,103,106,109,112,115,118,121,125,128,131,133,135,137,139,141,143,145,147,149,150] }
  };
  /* ציון משוקלל (גבול עליון) -> טווח אומדן לציון הכללי */
  var R = [[50,200,200],[55,201,233],[60,234,267],[65,268,300],[70,301,334],[75,335,367],[80,368,395],[85,396,421],[90,422,448],[95,449,474],[100,475,501],[105,502,527],[110,528,554],[115,555,580],[120,581,607],[125,608,634],[130,635,660],[135,661,687],[140,688,713],[145,714,751],[149.5,752,795],[150,800,800]];
  function range(w) { for (var i = 0; i < R.length; i++) if (w <= R[i][0] + 1e-9) return R[i]; return R[R.length - 1]; }
  function txt(w) { var r = range(w); return '<bdi dir="ltr">' + (r[1] === r[2] ? r[1] : r[1] + "–" + r[2]) + "</bdi>"; }
  var f1 = function (n) { return String(Math.round(n * 10) / 10); };
  function calc(root) {
    var S = $("[data-t]", root), V = $("[data-v]", root), Q = $("[data-q]", root), W = $("[data-w]", root), G = $("[data-g]", root), out = $("[data-out]", root), goal = $("[data-goal]", root);
    function clamp(el, max) { var n = parseInt(el.value, 10); if (isNaN(n)) return null; return Math.max(0, Math.min(max, n)); }
    function run() {
      var t = T[S.value], v = clamp(V, 46), q = clamp(Q, 40);
      if (v === null || q === null) return show(out, "g17-bad", "Укажите, сколько правильных ответов было в каждом разделе.");
      var vs = t.v[v], qs = t.q[q], w = parseInt(W.value, 10), note;
      if (isNaN(w)) { note = "Без оценки за сочинение: предполагается, что уровень письма равен уровню вербальных разделов, как в оценке по учебным пособиям."; }
      else { w = Math.max(50, Math.min(150, w)); vs = vs * 0.75 + w * 0.25; note = "С учётом сочинения с оценкой " + w + " (25% вербальной оценки)."; }
      var multi = (vs + qs) / 2, vw = (3 * vs + qs) / 4, qw = (3 * qs + vs) / 4;
      show(out, "g17-ok",
        '<p class="g17-big">Примерный общий балл: ' + txt(multi) + "</p>" +
        '<table class="g17-tb"><thead><tr><th>Оценка</th><th>Взвешенная</th><th>Примерный балл</th></tr></thead><tbody>' +
        "<tr><th>Многопрофильная</th><td>" + f1(multi) + "</td><td>" + txt(multi) + "</td></tr>" +
        "<tr><th>Упор на вербальную часть</th><td>" + f1(vw) + "</td><td>" + txt(vw) + "</td></tr>" +
        "<tr><th>Упор на количественную часть</th><td>" + f1(qw) + "</td><td>" + txt(qw) + "</td></tr></tbody></table>" +
        "<p>Вербальная оценка по шкале 50–150: <b>" + f1(vs) + "</b> · Количественная оценка: <b>" + f1(qs) + "</b></p><p>" + note + " Таблица: " + t.n + ". Это только оценочный расчёт, не официальный балл.</p>");
      target();
    }
    function target() {
      if (!goal) return;
      var t = T[S.value], g = parseInt(G.value, 10);
      if (isNaN(g) || g < 200 || g > 800) return show(goal, "g17-bad", "Укажите желаемый балл от 200 до 800.");
      var need = null;
      for (var i = 0; i < R.length; i++) if (g <= R[i][2]) { need = i === 0 ? 50 : R[i - 1][0] + (g - R[i][1]) / Math.max(1, R[i][2] - R[i][1]) * (R[i][0] - R[i - 1][0]); break; }
      var rows = "", steps = [0, -10, -5, 5, 10];
      steps.sort(function (a, b) { return a - b; }).forEach(function (d) {
        var v = -1, q = -1, i, wantV = need + d, wantQ = need - d;
        for (i = 0; i < t.v.length; i++) if (t.v[i] >= wantV) { v = i; break; }
        for (i = 0; i < t.q.length; i++) if (t.q[i] >= wantQ) { q = i; break; }
        if (v >= 0 && q >= 0) rows += "<tr><td>" + v + " из 46</td><td>" + q + " из 40</td></tr>";
      });
      show(goal, "g17-ok", "<p>Для балла " + g + " нужна взвешенная оценка примерно <b>" + f1(need) + "</b>. Несколько возможных сочетаний (правильные ответы):</p>" + (rows ? '<table class="g17-tb"><thead><tr><th>Вербальная</th><th>Количественная</th></tr></thead><tbody>' + rows + "</tbody></table>" : "<p>Цель слишком высока для таких сочетаний.</p>"));
    }
    [S, V, Q, W, G].forEach(function (e) { e.addEventListener("input", function () { run(); }); e.addEventListener("change", function () { run(); track("psychometri"); }); });
    run();
  }

  /* ---------- כרטיסיות מילים: מה שלא ידעתם חוזר, נשמר במכשיר ---------- */
  var KEY = "g23_milim_known";
  function cards(root) {
    var rows = $$("[data-words] tbody tr").map(function (tr) { return [tr.cells[0].textContent, tr.cells[1].textContent]; });
    var out = $("[data-out]", root), mode = $("[data-mode]", root), known = {};
    try { known = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
    var queue = [], cur = null, open = false;
    function save() { try { localStorage.setItem(KEY, JSON.stringify(known)); } catch (e) {} }
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
    function build() { queue = shuffle(rows.filter(function (r) { return !known[r[0]]; })); next(); }
    function count() { return Object.keys(known).length; }
    function next() {
      cur = queue.shift(); open = false; draw();
    }
    function draw() {
      var head = "<p>Вы знали " + count() + " из " + rows.length + " слов.</p>";
      if (!cur) return show(out, "g17-yes", head + '<p class="g17-big">Вы прошли все слова 🎉</p>');
      var front = mode.value === "def" ? cur[1] : cur[0], back = mode.value === "def" ? cur[0] : cur[1];
      show(out, "g17-ok", head + '<p class="g17-big" style="text-align:center">' + front + "</p>" +
        (open ? '<p style="text-align:center">' + back + '</p><p style="text-align:center"><button type="button" data-yes>✅ Знал(а)</button> <button type="button" data-no>🔁 Ещё раз</button></p>'
              : '<p style="text-align:center"><button type="button" data-open>Показать ответ</button></p>'));
    }
    out.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-open")) { open = true; return draw(); }
      if (b.hasAttribute("data-yes")) { known[cur[0]] = 1; save(); track("psychometri_milim"); }
      else queue.splice(Math.min(queue.length, 5), 0, cur);
      next();
    });
    mode.addEventListener("change", draw);
    $("[data-reset]", root).addEventListener("click", function () { if (confirm("Сбросить прогресс?")) { known = {}; save(); build(); } });
    build();
  }

  /* ---------- בדיקת שמיעה: צלילים עולים בעוצמה, אוזן אוזן. תוצאה יחסית, לא רפואית ---------- */
  var FREQ = [250, 500, 1000, 2000, 4000, 8000];
  var LEVELS = [-78, -70, -62, -54, -46, -38, -30, -22, -14];
  function hearing(root) {
    var out = $("[data-out]", root), ctx = null, osc = null, gain = null, timer = null, i = 0, ear = 0, lv = 0, res = [[], []];
    function stop() { clearInterval(timer); timer = null; if (osc) { try { osc.stop(); } catch (e) {} osc = null; } }
    function tone(f, db, pan) {
      if (osc) { try { osc.stop(); } catch (e) {} }
      var t = ctx.currentTime;
      osc = ctx.createOscillator(); gain = ctx.createGain(); osc.frequency.value = f;
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(Math.pow(10, db / 20), t + 0.08); gain.gain.setValueAtTime(Math.pow(10, db / 20), t + 0.9); gain.gain.linearRampToValueAtTime(0, t + 1);
      var last = gain;
      if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = pan; gain.connect(p); last = p; }
      osc.connect(gain); last.connect(ctx.destination); osc.start(t); osc.stop(t + 1.05);
    }
    function init() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); }
    function ask() {
      stop(); lv = 0;
      var pan = ear === 0 ? 1 : -1;
      show(out, "g17-ok", "<p>Ухо: " + (ear === 0 ? "правое" : "левое") + " · звук " + (i + 1) + " из " + FREQ.length + " (" + FREQ[i] + " Гц)</p><p class=\"g17-big\">Нажмите, как только услышите звук, даже если он очень тихий</p><p><button type=\"button\" data-heard>👂 Слышу</button> <button type=\"button\" data-stop>Стоп</button></p>");
      var play = function () {
        if (lv >= LEVELS.length) { return record(null); }
        tone(FREQ[i], LEVELS[lv], pan); lv++;
      };
      play(); timer = setInterval(play, 1600);
    }
    function record(db) {
      stop(); res[ear][i] = db; i++;
      if (i >= FREQ.length) { i = 0; ear++; }
      if (ear > 1) return finish();
      ask();
    }
    function level(db) { return db === null ? "не слышно" : String(LEVELS.indexOf(db) + 1) + " из " + LEVELS.length; }
    function finish() {
      var rows = "", gap = [];
      FREQ.forEach(function (f, k) {
        var r = res[0][k], l = res[1][k];
        var ri = r === null ? LEVELS.length + 1 : LEVELS.indexOf(r), li = l === null ? LEVELS.length + 1 : LEVELS.indexOf(l);
        if (Math.abs(ri - li) >= 3) gap.push(f);
        rows += "<tr><th>" + f + "</th><td>" + level(r) + "</td><td>" + level(l) + "</td></tr>";
      });
      var weak = res[0].concat(res[1]).filter(function (x) { return x === null || LEVELS.indexOf(x) >= 6; }).length;
      var msg = gap.length ? "<p><b>Есть заметная разница между ушами</b> на частотах " + gap.join(", ") + " Гц. Стоит обследоваться у специалиста. Внезапное снижение слуха на одном ухе – это срочно: обратитесь к ЛОР-врачу в тот же день." : weak > 2 ? "<p><b>Несколько звуков были слышны только на высокой громкости.</b> Возможно, это шум в комнате или наушники, но если это повторяется, стоит пройти профессиональную проверку слуха." : "<p><b>Заметной разницы между ушами не обнаружено.</b> Это не подтверждает, что слух в норме.";
      show(out, gap.length ? "g17-bad" : "g17-yes", '<table class="g17-tb"><thead><tr><th>Гц</th><th>Правое</th><th>Левое</th></tr></thead><tbody>' + rows + "</tbody></table>" + msg + "</p><p>Чем меньше число, тем более тихий звук вы услышали. Это относительная проверка на вашем устройстве, а не медицинское обследование.</p>");
      track("bdikat_shmia");
    }
    $("[data-start]", root).addEventListener("click", function () { stop(); init(); i = 0; ear = 0; res = [[], []]; ask(); });
    $("[data-side]", root).addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; stop(); init(); tone(1000, -30, +b.value);
    });
    var hf = $("[data-hf]", root), hfv = $("[data-hfv]", root);
    $("[data-hfplay]", root).addEventListener("click", function () { stop(); init(); tone(+hf.value, -30, 0); });
    hf.addEventListener("input", function () { hfv.textContent = hf.value; });
    out.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-heard")) record(LEVELS[Math.max(0, lv - 1)]);
      else if (b.hasAttribute("data-stop")) { stop(); show(out, "g17-ok", "<p>Проверка остановлена. Можно начать заново.</p>"); }
    });
    show(out, "g17-ok", "<p>Наденьте наушники, выставьте громкость телефона на середину и нажмите «Начать проверку».</p>");
  }

  $$("[data-g23]").forEach(function (root) {
    var k = root.getAttribute("data-g23");
    if (k === "psy") calc(root);
    else if (k === "cards") cards(root);
    else if (k === "hear") hearing(root);
  });
})();
