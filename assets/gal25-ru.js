(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(n) { try { if (window.gtag) window.gtag("event", "tool_use", { tool_name: n }); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function share(text, url, out) {
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    var all = text + "\n" + url;
    if (navigator.clipboard) navigator.clipboard.writeText(all).then(function () { out.textContent = "Скопировано. Можно вставить в WhatsApp."; }, function () { out.textContent = all; });
    else out.textContent = all;
  }

  /* ---------- ראשי תיבות ---------- */
  function rashei(root) {
    function norm(s) { return s.replace(/["'״׳`\u0591-\u05C7.]/g, "").replace(/\s+/g, " ").trim().toLowerCase(); }
    var items = null, index = null, dom = "";
    function load() {
      if (items) return;
      items = []; index = {};
      $$("[data-list] p", root).forEach(function (p) {
        var t = p.firstChild.textContent, d = p.textContent.slice(t.length).trim();
        var it = { t: t, d: d, k: norm(t), m: norm(d), g: (p.getAttribute("data-d") || "") };
        items.push(it); (index[it.k] = index[it.k] || []).push(it);
      });
    }
    function row(it) { return "<p><b>" + esc(it.t) + "</b> " + esc(it.d) + "</p>"; }
    var q = $("[data-q]", root), out = $("[data-res]", root), count = $("[data-count]", root), timer;
    function search() {
      load();
      var v = norm(q.value);
      if (!v && !dom) { out.innerHTML = ""; count.textContent = ""; return; }
      var a = [], b = [], c = [];
      items.forEach(function (it) {
        if (dom && it.g.indexOf(dom) < 0) return;
        if (!v) a.push(it);
        else if (it.k === v) a.push(it);
        else if (it.k.indexOf(v) === 0) b.push(it);
        else if (v.length > 1 && it.m.indexOf(v) >= 0) c.push(it);
      });
      var all = a.concat(b, c);
      count.textContent = all.length ? "Найдено: " + all.length + (all.length > 150 ? ", показаны первые 150" : "") : "Ничего не найдено. Попробуйте меньше букв или одно слово из расшифровки.";
      out.innerHTML = all.slice(0, 150).map(row).join("");
    }
    q.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { search(); if (q.value.length > 1) once("rashei_search"); }, 180); });
    var seen = {};
    function once(n) { if (!seen[n]) { seen[n] = 1; track(n); } }
    $$("[data-dom]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        dom = b.getAttribute("data-dom");
        $$("[data-dom]", root).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        search();
      });
    });
    function lookup(w) {
      var k = norm(w);
      if (index[k]) return index[k];
      for (var i = 1; i <= 2 && k.length - i >= 2; i++) {
        if (!/^[והבלמכשד]+$/.test(k.slice(0, i))) break;
        if (index[k.slice(i)]) return index[k.slice(i)];
      }
      return null;
    }
    $("[data-decode]", root).addEventListener("click", function () {
      load();
      var text = $("[data-text]", root).value, res = $("[data-dres]", root), done = {}, rows = "", miss = [];
      var words = text.match(/[א-ת]+(?:["״][א-ת]+)+|[א-ת]{1,5}['׳](?![א-ת])/g) || [];
      words.forEach(function (w) {
        if (done[w]) return; done[w] = 1;
        var f = lookup(w);
        if (f) rows += "<p><b>" + esc(w) + "</b> " + f.map(function (x) { return esc(x.d); }).join(" / ") + "</p>";
        else miss.push(w);
      });
      if (!words.length) res.innerHTML = "<p>Мы не нашли в тексте слов с гершаим или герешем. Вставьте текст с сокращениями.</p>";
      else res.innerHTML = rows + (miss.length ? "<p>Не найдено в базе: " + esc(miss.join(", ")) + "</p>" : "");
      track("rashei_decode");
    });
  }

  /* ---------- ציורים למבחן IQ ---------- */
  function shape(s, x, y, r, f) {
    var fill = f === 2 ? "#14213d" : f === 1 ? "#8ea6e8" : "none", a = ' fill="' + fill + '" stroke="#14213d" stroke-width="3"';
    if (s === "c") return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"' + a + "/>";
    if (s === "s") return '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + 2 * r + '" height="' + 2 * r + '"' + a + "/>";
    if (s === "t") return '<polygon points="' + x + "," + (y - r) + " " + (x + r) + "," + (y + r) + " " + (x - r) + "," + (y + r) + '"' + a + "/>";
    return '<polygon points="' + x + "," + (y - r - 2) + " " + (x + r + 2) + "," + y + " " + x + "," + (y + r + 2) + " " + (x - r - 2) + "," + y + '"' + a + "/>";
  }
  var SEG = [[20, 20, 80, 20], [20, 50, 80, 50], [20, 80, 80, 80], [20, 20, 20, 80], [50, 20, 50, 80], [80, 20, 80, 80], [20, 20, 80, 80], [80, 20, 20, 80]];
  function cellInner(c) {
    if (c.seg) return c.seg.map(function (i) { var l = SEG[i]; return '<line x1="' + l[0] + '" y1="' + l[1] + '" x2="' + l[2] + '" y2="' + l[3] + '" stroke="#14213d" stroke-width="5" stroke-linecap="round"/>'; }).join("");
    if (c.a != null) return '<g transform="rotate(' + c.a + ' 50 50)"><path d="M50 14 L70 42 H58 V84 H42 V42 H30 Z" fill="' + (c.f === 2 ? "#14213d" : "none") + '" stroke="#14213d" stroke-width="3"/></g>';
    var n = c.n || 1, pos = { 1: [[50, 50]], 2: [[30, 50], [70, 50]], 3: [[22, 50], [50, 50], [78, 50]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]] }[n];
    var r = n === 1 ? 26 : n === 3 ? 11 : 15;
    return pos.map(function (p) { return shape(c.s, p[0], p[1], r, c.f || 0); }).join("");
  }
  function key(c) { return JSON.stringify([c.s, c.n || 1, c.f || 0, c.a, c.seg && c.seg.slice().sort()]); }
  function cellSvg(c) { return '<svg viewBox="0 0 100 100" aria-hidden="true">' + cellInner(c) + "</svg>"; }
  function gridSvg(cells) {
    var h = '<svg class="g25-fig" viewBox="0 0 306 306" role="img" aria-label="Таблица фигур 3 на 3, правой нижней клетки не хватает">';
    for (var i = 0; i < 9; i++) {
      var x = (i % 3) * 102 + 2, y = Math.floor(i / 3) * 102 + 2;
      h += '<rect x="' + x + '" y="' + y + '" width="98" height="98" rx="8" fill="#fff" stroke="#0a5cff" stroke-width="2"/>';
      h += i === 8 ? '<text x="' + (x + 49) + '" y="' + (y + 65) + '" text-anchor="middle" font-size="46" font-weight="800" fill="#0a3fb5">?</text>' : '<g transform="translate(' + x + " " + y + ') scale(.98)">' + cellInner(cells[i]) + "</g>";
    }
    return h + "</svg>";
  }
  /* הטבלה מצוירת משמאל לימין, והמשבצת החסרה היא השלישית בשורה השלישית */
  function matrix(f) { var a = []; for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) a.push(f(r, c)); return a; }
  var S = ["c", "s", "t"];
  var M = [
    { c: matrix(function (r, c) { return { s: S[r], n: c + 1 }; }), w: [{ s: "t", n: 2 }, { s: "s", n: 3 }, { s: "c", n: 3 }, { s: "t", n: 1 }, { s: "t", n: 4 }], e: "В каждой строке одна и та же фигура, а число фигур растёт: 1, 2, 3." },
    { c: matrix(function (r, c) { return { s: S[(r + c) % 3], f: r === 0 ? 0 : r === 1 ? 1 : 2 }; }), w: [{ s: "s", f: 1 }, { s: "c", f: 2 }, { s: "t", f: 2 }, { s: "s", f: 0 }, { s: "d", f: 2 }], e: "В каждой строке и в каждом столбце каждая фигура встречается один раз, и каждая строка окрашена в свой оттенок." },
    { c: matrix(function (r, c) { return { a: r * 90 + c * 45 }; }), w: [{ a: 225 }, { a: 315 }, { a: 180 }, { a: 90 }, { a: 0 }], e: "Стрелка поворачивается на 45 градусов по часовой стрелке в каждой клетке строки. В третьей строке: 180, 225, 270." },
    { c: matrix(function (r, c) { return { s: S[(c + 2 * r) % 3], n: ((r + c) % 3) + 1 }; }), w: [{ s: "s", n: 3 }, { s: "s", n: 1 }, { s: "s", n: 2 }, { s: "t", n: 2 }, { s: "c", n: 3 }], e: "В каждой строке и столбце каждая фигура встречается один раз и каждое количество тоже один раз. Не хватает двух кругов." },
    { c: matrix(function (r, c) { var a = [[0], [3], [6]][r], b = [[2], [5], [1]][r]; return { seg: c === 0 ? a : c === 1 ? b : a.concat(b) }; }), w: [{ seg: [6] }, { seg: [1] }, { seg: [6, 2] }, { seg: [7, 1] }, { seg: [6, 1, 4] }], e: "Третья клетка в каждой строке — это объединение линий первых двух." },
    { c: matrix(function (r, c) { return { s: ["c", "s", "d"][r], n: r + c + 1 > 5 ? 5 : r + c + 1, f: c }; }), w: [{ s: "d", n: 4, f: 2 }, { s: "d", n: 5, f: 1 }, { s: "s", n: 5, f: 2 }, { s: "d", n: 3, f: 2 }, { s: "c", n: 5, f: 2 }], e: "Фигура определяется строкой, оттенок — столбцом, а количество растёт на один с каждым шагом вправо и с каждым шагом вниз: 5 закрашенных ромбов." },
    { c: matrix(function (r, c) { var a = [[0, 3, 4], [6, 7, 1], [0, 2, 4]][r], b = [[0, 5], [1, 4], [2, 3]][r]; var x = a.filter(function (i) { return b.indexOf(i) < 0; }).concat(b.filter(function (i) { return a.indexOf(i) < 0; })); return { seg: c === 0 ? a : c === 1 ? b : x }; }), w: [{ seg: [0, 2, 3, 4] }, { seg: [0, 4] }, { seg: [2] }, { seg: [0, 2, 3] }, { seg: [3, 4] }], e: "В третьем столбце остаются только линии, которые есть в одной из двух клеток, но не в обеих. Нижняя линия есть в обеих и поэтому исчезает." },
    { c: matrix(function (r, c) { return { a: (r * 90 + c * 135) % 360, f: (r + c) % 2 ? 0 : 2 }; }), w: [{ a: 90, f: 0 }, { a: 45, f: 2 }, { a: 135, f: 2 }, { a: 270, f: 2 }, { a: 315, f: 0 }], e: "Стрелка поворачивается на 135 градусов на каждом шаге, а цвет чередуется. Ответ: 90 градусов, закрашенная." }
  ];
  M.forEach(function (m) { var last = m.c[8]; if (last.a != null) last.a %= 360; m.c.forEach(function (x) { if (x.a != null) x.a %= 360; }); });

  /* ---------- סדרות, אנלוגיות, סיבוב ---------- */
  var SER = [
    ["3, 6, 12, 24, ?", ["36", "48", "30", "42", "46", "50"], 1, "Каждое число умножается на 2."],
    ["2, 5, 10, 17, 26, ?", ["35", "36", "37", "39", "34", "41"], 2, "Разности 3, 5, 7, 9, поэтому дальше 11."],
    ["81, 27, 9, 3, ?", ["0", "2", "1", "6", "9", "3"], 2, "На каждом шаге деление на 3."],
    ["1, 4, 2, 8, 6, 24, 22, ?", ["88", "20", "44", "66", "90", "26"], 0, "По очереди умножаем на 4 и вычитаем 2: 22 умножить на 4."],
    ["2, 3, 5, 9, 17, ?", ["31", "33", "34", "26", "29", "35"], 1, "Каждое число — это предыдущее, умноженное на 2, минус 1."],
    ["5, 7, 12, 19, 31, ?", ["43", "48", "50", "52", "46", "62"], 2, "Каждое число — сумма двух предыдущих."]
  ];
  var ANA = [
    ["Ключ — это для замка то же, что пароль для...", ["клавиатуры", "учётной записи", "экрана", "секрета"], 1, "Ключ открывает замок, а пароль открывает учётную запись."],
    ["Час относится к минуте, как метр к...", ["километру", "весу", "сантиметру", "длине"], 2, "Крупная единица по отношению к меньшей единице того же рода."],
    ["Семя — это для дерева то же, что яйцо для...", ["гнезда", "птицы", "пера", "желтка"], 1, "От того, из чего предмет развивается, к тому, чем он становится."],
    ["Какое слово лишнее?", ["Скрипка", "Гитара", "Флейта", "Арфа"], 2, "Во флейту дуют. У остальных трёх звук извлекают из струн."],
    ["Все цветы в саду красные. Некоторые растения в саду не красные. Что из этого следует наверняка?", ["В саду нет цветов", "Некоторые растения в саду — не цветы", "Всё красное — это цветы", "Некоторые цветы — не растения"], 1, "Растение, которое не красное, не может быть цветком в этом саду."]
  ];
  var SHAPES = [
    [[0, 0], [0, 1], [0, 2], [1, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3]],
    [[0, 0], [1, 0], [0, 1], [0, 2], [0, 3]],
    [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]],
    [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [0, 1]]
  ];
  function normPts(p) {
    var mx = Math.min.apply(null, p.map(function (a) { return a[0]; })), my = Math.min.apply(null, p.map(function (a) { return a[1]; }));
    return p.map(function (a) { return [a[0] - mx, a[1] - my]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  }
  function rot(p, k) { for (var i = 0; i < k; i++) p = p.map(function (a) { return [-a[1], a[0]]; }); return normPts(p); }
  function mirror(p) { return normPts(p.map(function (a) { return [-a[0], a[1]]; })); }
  function polySvg(p, label) {
    var w = Math.max.apply(null, p.map(function (a) { return a[0]; })) + 1, h = Math.max.apply(null, p.map(function (a) { return a[1]; })) + 1, ox = (100 - w * 20) / 2, oy = (100 - h * 20) / 2;
    return '<svg viewBox="0 0 100 100" ' + (label ? 'class="g25-fig" style="max-width:140px" role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + ">" + p.map(function (a) { return '<rect x="' + (ox + a[0] * 20) + '" y="' + (oy + a[1] * 20) + '" width="20" height="20" fill="#8ea6e8" stroke="#14213d" stroke-width="2"/>'; }).join("") + "</svg>";
  }
  function shuffle(n, seed) { var a = [], i; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { seed = (seed * 9301 + 49297) % 233280; var j = Math.floor(seed / 233280 * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function questions() {
    var Q = [];
    M.forEach(function (m, i) {
      var all = [m.c[8]].concat(m.w), o = shuffle(6, 11 + i * 37);
      Q.push({ type: "Фигуры", q: "Какая фигура дополняет таблицу?", fig: gridSvg(m.c), opts: o.map(function (k) { return cellSvg(all[k]); }), keys: o.map(function (k) { return key(all[k]); }), a: o.indexOf(0), e: m.e });
    });
    SER.forEach(function (s) { Q.push({ type: "Числа", q: "Какое число следующее в ряду?", fig: '<p class="g25-seq">' + s[0] + "</p>", opts: s[1], a: s[2], e: s[3] }); });
    ANA.forEach(function (s) { Q.push({ type: "Слова и логика", q: s[0], fig: "", opts: s[1], a: s[2], e: s[3], two: true }); });
    SHAPES.forEach(function (p, i) {
      var m = mirror(p), right = rot(p, 1 + (i % 3)), all = [right, rot(m, 0), rot(m, 1), rot(m, 2)], o = shuffle(4, 5 + i * 91);
      Q.push({ type: "Пространственное мышление", q: "Какой вариант — это та же фигура после поворота, без отражения?", fig: polySvg(normPts(p), "Исходная фигура"), opts: o.map(function (k) { return polySvg(all[k]); }), keys: o.map(function (k) { return JSON.stringify(all[k]); }), a: o.indexOf(0), e: "Остальные три варианта — зеркальные отражения фигуры, и как их ни поворачивай, они с ней не совпадут.", two: true });
    });
    return Q;
  }

  function iq(root) {
    var Q = questions(), box = $("[data-box]", root), i = 0, ans = [], t0 = 0;
    function show(focus) {
      var q = Q[i];
      box.innerHTML = '<div class="g25-card"><p>Вопрос ' + (i + 1) + " из " + Q.length + " · " + q.type + '</p><div class="g25-bar"><i style="width:' + (i / Q.length * 100) + '%"></i></div><p class="g25-q" tabindex="-1">' + q.q + "</p>" + q.fig + '<div class="g25-opts' + (q.two ? " g25-two" : "") + '">' + q.opts.map(function (o, k) { return '<button type="button" data-o="' + k + '" aria-label="Вариант ' + (k + 1) + (q.keys ? "" : ": " + esc(o)) + '">' + o + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="g25-btn" data-back>К предыдущему вопросу</button>' : "") + "</div>";
      if (focus) $(".g25-q", box).focus({ preventScroll: true });
      $$("[data-o]", box).forEach(function (b) { b.addEventListener("click", function () { ans[i] = +b.getAttribute("data-o"); i++; if (i < Q.length) show(true); else finish(); }); });
      var back = $("[data-back]", box); if (back) back.addEventListener("click", function () { i--; show(true); });
    }
    function finish() {
      var by = {}, right = 0;
      Q.forEach(function (q, k) { var t = by[q.type] = by[q.type] || [0, 0]; t[1]++; if (ans[k] === q.a) { t[0]++; right++; } });
      var min = Math.max(1, Math.round((Date.now() - t0) / 60000));
      var level = right >= 21 ? "Отлично. Вы решили почти всё, включая сложные вопросы." : right >= 16 ? "Очень хорошо. Большинство правил найдено." : right >= 10 ? "Средне и неплохо. Некоторые типы вопросов стоит потренировать." : "Это начало. Прочитайте объяснения и попробуйте снова через несколько дней.";
      var h = '<div class="g25-card"><h3 tabindex="-1" data-h>Правильных ответов: ' + right + " из " + Q.length + "</h3><p>" + level + " Время: около " + min + " мин.</p><ul>";
      Object.keys(by).forEach(function (t) { h += "<li>" + t + ": " + by[t][0] + " из " + by[t][1] + '<div class="g25-bar"><i style="width:' + (by[t][0] / by[t][1] * 100) + '%"></i></div></li>'; });
      h += '</ul><p class="g25-note">Это тренировка для удовольствия, а не диагностика. Это не коэффициент интеллекта: для него нужен стандартизированный тест, который проводит специалист.</p><p><button type="button" class="g25-btn g25-main" data-share>Поделиться результатом</button> <button type="button" class="g25-btn" data-again>Начать заново</button></p><p data-msg role="status"></p></div><h3>Объяснения ко всем вопросам</h3>';
      Q.forEach(function (q, k) {
        var ok = ans[k] === q.a;
        h += '<details class="g25-card"><summary>Вопрос ' + (k + 1) + " · " + q.type + ' · <span class="' + (ok ? "g25-ok" : "g25-no") + '">' + (ok ? "верно" : "неверно") + '</span></summary><p class="g25-q">' + q.q + "</p>" + q.fig + '<p>Правильный ответ:</p><div class="g25-opts"><button type="button" disabled>' + q.opts[q.a] + "</button></div><p>" + q.e + "</p></details>";
      });
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("Мой результат в тесте: " + right + " из " + Q.length + ". А сколько получится у вас?", "https://hakelim.com/kelim/chashiva/mivchan-iq/?utm_source=share&utm_medium=result", $("[data-msg]", box)); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; t0 = Date.now(); show(true); });
      track("iq_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { t0 = Date.now(); this.parentNode.hidden = true; show(true); track("iq_start"); });
    root.g25 = { questions: Q };
  }

  /* ---------- מבחן אישיות: חמש התכונות הגדולות, פריטי IPIP (נחלת הכלל), תרגום שלנו ---------- */
  var TRAITS = [
    ["Экстраверсия", "Сколько энергии вам дают люди и активная деятельность.", "Вы склонны к тишине, умению слушать и узкому кругу общения. Это плюс в работе, требующей сосредоточенности. Перед большим событием стоит оставить время на восстановление сил.", "Вы подстраиваетесь: получаете удовольствие от общества, но нуждаетесь и в тишине. Замечайте, после каких дней вы выжаты, а после каких полны сил.", "Вы заряжаетесь от людей, сами начинаете разговор и комфортно чувствуете себя в центре внимания. Стоит давать место в беседе тем, кто говорит меньше."],
    ["Доброжелательность", "Насколько вы внимательны к другим и склонны к сотрудничеству.", "Вы прямолинейны и отстаиваете свои интересы. Это помогает на переговорах. Стоит проверять, как ваши слова звучат для другой стороны.", "Вы умеете и уступать, и стоять на своём. Заранее решайте, когда что уместно.", "Вы тёплый человек и замечаете чувства. Следите, чтобы не говорить «да», когда имеете в виду «нет»."],
    ["Добросовестность", "Порядок, настойчивость и доведение начатого до конца.", "Вы гибки и спонтанны. Чтобы дела не выпадали из виду, заведите одно напоминание и постоянное место для вещей.", "Вы организованны, когда нужно. Короткий список из трёх дел на день укрепит настойчивость.", "Вы планируете, соблюдаете точность и доводите до конца. Позвольте себе, чтобы не всё было идеальным."],
    ["Эмоциональная устойчивость", "Насколько легко вам сохранять спокойствие под давлением.", "Вы сильно переживаете и беспокоитесь. Помогают сон, движение и разговор с близким человеком. Если это мешает в повседневной жизни, стоит обратиться к специалисту.", "Стресс иногда на вас влияет. Замечайте, что его запускает и что успокаивает.", "В большинстве ситуаций вы спокойны. Помните, что другие рядом с вами, возможно, волнуются сильнее, — стоит спросить."],
    ["Открытость", "Любознательность, воображение и интерес к новым идеям.", "Вы практичны и предпочитаете знакомое и проверенное. Это бережёт от ошибок. Раз в месяц пробуйте что-то новое.", "Вы сочетаете новое и привычное по обстоятельствам.", "Вас привлекают идеи, воображение и абстрактное мышление. Выберите одну идею и доведите её до конца."]
  ];
  var ITEMS = [
    "Во время встреч я обычно в центре событий", "-Меня не особо волнует, что происходит с другими", "Я прихожу подготовленным / подготовленной", "-Я легко поддаюсь стрессу", "У меня богатый словарный запас",
    "-Я не из разговорчивых", "Мне интересны люди", "-Мои вещи валяются где попало", "Большую часть времени я спокоен / спокойна", "-Мне трудно понимать абстрактные идеи",
    "Мне комфортно в компании людей", "-Бывает, что я задеваю людей неосторожным словом", "Я внимателен / внимательна к деталям", "-Я склонен / склонна беспокоиться", "У меня живое воображение",
    "-Я остаюсь на заднем плане", "Мне легко сопереживать чувствам других", "-Я разбрасываю вещи и устраиваю беспорядок", "-У меня редко бывает плохое настроение|+", "-Абстрактные идеи меня не интересуют",
    "Я начинаю разговоры", "-Чужие проблемы меня не интересуют", "Дела по дому я делаю сразу", "-Меня легко отвлечь и сбить", "Мне приходят отличные идеи",
    "-Мне почти нечего сказать", "У меня мягкое сердце", "-Я часто забываю класть вещи на место", "-Я легко раздражаюсь", "-Воображение у меня так себе",
    "На мероприятиях я разговариваю со многими разными людьми", "-Мне нет особого дела до других", "Мне важен порядок", "-У меня часто меняется настроение", "Я быстро схватываю",
    "-Мне неуютно привлекать внимание", "Я нахожу время для других", "-Бывает, что я уклоняюсь от обязанностей", "-У меня частые перепады настроения", "Мне случается употреблять умные слова",
    "Я не против быть в центре внимания", "Чувства других передаются мне", "Я работаю по расписанию", "-Меня легко разозлить", "Я уделяю время размышлениям",
    "-С незнакомыми я молчалив / молчалива", "Людям рядом со мной комфортно", "Я скрупулёзен / скрупулёзна в работе", "-Мне часто бывает грустно", "У меня масса идей"
  ];
  /* לכל פריט: תכונה לפי המקום במחזור של חמש, וכיוון */
  var KEYS = ITEMS.map(function (s, i) {
    var t = i % 5, minus = s.charAt(0) === "-", text = s.replace(/^-/, "");
    var plus = /\|\+$/.test(text); text = text.replace(/\|\+$/, "");
    return { t: t, rev: minus && !plus, text: text };
  });
  var LIKERT = ["Совсем не про меня", "Скорее не про меня", "Где-то посередине", "Скорее про меня", "Полностью про меня"];
  function score(ans) {
    var s = [0, 0, 0, 0, 0];
    KEYS.forEach(function (k, i) { s[k.t] += k.rev ? 6 - ans[i] : ans[i]; });
    return s.map(function (v) { return Math.round((v - 10) / 40 * 100); });
  }
  function ishiut(root) {
    var box = $("[data-box]", root), i = 0, ans = [], other = null;
    var m = /^#r=(\d{1,3}(?:-\d{1,3}){4})$/.exec(location.hash);
    if (m) other = m[1].split("-").map(function (x) { return Math.min(100, +x); });
    if (other) $("[data-friend]", root).hidden = false;
    function show(focus) {
      var k = KEYS[i];
      box.innerHTML = '<div class="g25-card"><p>Утверждение ' + (i + 1) + " из " + KEYS.length + '</p><div class="g25-bar"><i style="width:' + (i / KEYS.length * 100) + '%"></i></div><p class="g25-q" tabindex="-1">' + k.text + '</p><div class="g25-likert">' + LIKERT.map(function (l, v) { return '<button type="button" data-v="' + (v + 1) + '">' + l + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="g25-btn" data-back>К предыдущему утверждению</button>' : "") + "</div>";
      if (focus) $(".g25-q", box).focus({ preventScroll: true });
      $$("[data-v]", box).forEach(function (b) { b.addEventListener("click", function () { ans[i] = +b.getAttribute("data-v"); i++; if (i < KEYS.length) show(true); else finish(); }); });
      var back = $("[data-back]", box); if (back) back.addEventListener("click", function () { i--; show(true); });
    }
    function finish() {
      var s = score(ans), h = '<div class="g25-card"><h3 tabindex="-1" data-h>Ваш профиль</h3><p>Балл по каждой черте — от 0 до 100 по шкале самого опросника. Это не процентиль и не сравнение с населением.</p></div>';
      TRAITS.forEach(function (t, k) {
        var v = s[k], txt = v < 40 ? t[2] : v > 60 ? t[4] : t[3];
        h += '<div class="g25-card"><h3>' + t[0] + ": " + v + '</h3><div class="g25-bar"><i style="width:' + v + '%"></i></div><p>' + t[1] + "</p><p>" + txt + "</p>" + (other ? "<p><b>Тот, кто поделился с вами: " + other[k] + "</b>" + (Math.abs(other[k] - v) <= 12 ? " · здесь вы похожи." : " · здесь между вами есть различие, хорошая тема для разговора.") + '</p><div class="g25-bar"><i style="width:' + other[k] + '%;background:#0a7d3f"></i></div>' : "") + "</div>";
      });
      h += '<p><button type="button" class="g25-btn g25-main" data-share>Отправить другу для сравнения</button> <button type="button" class="g25-btn" data-again>Начать заново</button></p><p data-msg role="status"></p>';
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("Я прошёл тест личности. Пройдите и вы — посмотрим, в чём мы похожи и в чём различаемся:", "https://hakelim.com/kelim/chashiva/mivchan-ishiut/?utm_source=share&utm_medium=compare#r=" + s.join("-"), $("[data-msg]", box)); track("ishiut_share"); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; show(true); });
      track("ishiut_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { this.parentNode.hidden = true; show(true); track("ishiut_start"); });
    root.g25 = { keys: KEYS, score: score };
  }

  var map = { rashei: rashei, iq: iq, ishiut: ishiut };
  $$("[data-g25]").forEach(function (el) { var f = map[el.getAttribute("data-g25")]; if (f) f(el); });
})();
