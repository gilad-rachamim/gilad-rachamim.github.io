(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(n) { try { if (window.gtag) window.gtag("event", "tool_use", { tool_name: n }); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function share(text, url, out) {
    if (navigator.share) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    var all = text + "\n" + url;
    if (navigator.clipboard) navigator.clipboard.writeText(all).then(function () { out.textContent = "הועתק. אפשר להדביק בווטסאפ."; }, function () { out.textContent = all; });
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
      count.textContent = all.length ? "נמצאו " + all.length + (all.length > 150 ? ", מוצגים 150 הראשונים" : "") : "לא נמצא. נסו פחות אותיות, או מילה אחת מהפירוש.";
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
      if (!words.length) res.innerHTML = "<p>לא מצאנו בטקסט מילים עם גרשיים או גרש. הדביקו טקסט שיש בו קיצורים.</p>";
      else res.innerHTML = rows + (miss.length ? "<p>לא נמצאו במאגר: " + esc(miss.join(", ")) + "</p>" : "");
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
    var h = '<svg class="g25-fig" viewBox="0 0 306 306" role="img" aria-label="טבלה של 3 על 3 צורות, המשבצת הימנית התחתונה חסרה">';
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
    { c: matrix(function (r, c) { return { s: S[r], n: c + 1 }; }), w: [{ s: "t", n: 2 }, { s: "s", n: 3 }, { s: "c", n: 3 }, { s: "t", n: 1 }, { s: "t", n: 4 }], e: "בכל שורה אותה צורה, ומספר הצורות עולה: 1, 2, 3." },
    { c: matrix(function (r, c) { return { s: S[(r + c) % 3], f: r === 0 ? 0 : r === 1 ? 1 : 2 }; }), w: [{ s: "s", f: 1 }, { s: "c", f: 2 }, { s: "t", f: 2 }, { s: "s", f: 0 }, { s: "d", f: 2 }], e: "בכל שורה ובכל עמודה מופיעה כל צורה פעם אחת, וכל שורה צבועה בגוון אחד." },
    { c: matrix(function (r, c) { return { a: r * 90 + c * 45 }; }), w: [{ a: 225 }, { a: 315 }, { a: 180 }, { a: 90 }, { a: 0 }], e: "החץ מסתובב 45 מעלות עם כיוון השעון בכל משבצת בשורה. בשורה השלישית: 180, 225, 270." },
    { c: matrix(function (r, c) { return { s: S[(c + 2 * r) % 3], n: ((r + c) % 3) + 1 }; }), w: [{ s: "s", n: 3 }, { s: "s", n: 1 }, { s: "s", n: 2 }, { s: "t", n: 2 }, { s: "c", n: 3 }], e: "בכל שורה ועמודה יש כל צורה פעם אחת וכל כמות פעם אחת. חסר עיגול, פעמיים." },
    { c: matrix(function (r, c) { var a = [[0], [3], [6]][r], b = [[2], [5], [1]][r]; return { seg: c === 0 ? a : c === 1 ? b : a.concat(b) }; }), w: [{ seg: [6] }, { seg: [1] }, { seg: [6, 2] }, { seg: [7, 1] }, { seg: [6, 1, 4] }], e: "המשבצת השלישית בכל שורה היא חיבור הקווים של שתי הראשונות." },
    { c: matrix(function (r, c) { return { s: ["c", "s", "d"][r], n: r + c + 1 > 5 ? 5 : r + c + 1, f: c }; }), w: [{ s: "d", n: 4, f: 2 }, { s: "d", n: 5, f: 1 }, { s: "s", n: 5, f: 2 }, { s: "d", n: 3, f: 2 }, { s: "c", n: 5, f: 2 }], e: "הצורה נקבעת לפי השורה, הגוון לפי העמודה, והכמות עולה באחד בכל צעד ימינה ובכל צעד למטה: 5 מעוינים מלאים." },
    { c: matrix(function (r, c) { var a = [[0, 3, 4], [6, 7, 1], [0, 2, 4]][r], b = [[0, 5], [1, 4], [2, 3]][r]; var x = a.filter(function (i) { return b.indexOf(i) < 0; }).concat(b.filter(function (i) { return a.indexOf(i) < 0; })); return { seg: c === 0 ? a : c === 1 ? b : x }; }), w: [{ seg: [0, 2, 3, 4] }, { seg: [0, 4] }, { seg: [2] }, { seg: [0, 2, 3] }, { seg: [3, 4] }], e: "בעמודה השלישית נשארים רק הקווים שמופיעים באחת משתי המשבצות, ולא בשתיהן. הקו התחתון מופיע בשתיהן ולכן נעלם." },
    { c: matrix(function (r, c) { return { a: (r * 90 + c * 135) % 360, f: (r + c) % 2 ? 0 : 2 }; }), w: [{ a: 90, f: 0 }, { a: 45, f: 2 }, { a: 135, f: 2 }, { a: 270, f: 2 }, { a: 315, f: 0 }], e: "החץ מסתובב 135 מעלות בכל צעד, והצבע מתחלף לסירוגין. התשובה: 90 מעלות, מלא." }
  ];
  M.forEach(function (m) { var last = m.c[8]; if (last.a != null) last.a %= 360; m.c.forEach(function (x) { if (x.a != null) x.a %= 360; }); });

  /* ---------- סדרות, אנלוגיות, סיבוב ---------- */
  var SER = [
    ["3, 6, 12, 24, ?", ["36", "48", "30", "42", "46", "50"], 1, "כל מספר כפול 2."],
    ["2, 5, 10, 17, 26, ?", ["35", "36", "37", "39", "34", "41"], 2, "ההפרשים 3, 5, 7, 9, ולכן הבא 11."],
    ["81, 27, 9, 3, ?", ["0", "2", "1", "6", "9", "3"], 2, "מחלקים ב-3 בכל צעד."],
    ["1, 4, 2, 8, 6, 24, 22, ?", ["88", "20", "44", "66", "90", "26"], 0, "לסירוגין כופלים ב-4 ומחסרים 2: 22 כפול 4."],
    ["2, 3, 5, 9, 17, ?", ["31", "33", "34", "26", "29", "35"], 1, "כל מספר הוא הקודם כפול 2 פחות 1."],
    ["5, 7, 12, 19, 31, ?", ["43", "48", "50", "52", "46", "62"], 2, "כל מספר הוא סכום שני הקודמים."]
  ];
  var ANA = [
    ["מפתח הוא למנעול כמו סיסמה ל...", ["מקלדת", "חשבון", "מסך", "סוד"], 1, "המפתח פותח את המנעול, והסיסמה פותחת את החשבון."],
    ["שעה היא לדקה כמו מטר ל...", ["קילומטר", "משקל", "סנטימטר", "אורך"], 2, "היחידה הגדולה מול יחידה קטנה ממנה מאותו סוג."],
    ["זרע הוא לעץ כמו ביצה ל...", ["קן", "ציפור", "נוצה", "חלמון"], 1, "ממה שהדבר מתפתח אל מה שהוא נעשה."],
    ["איזו מילה יוצאת דופן?", ["כינור", "גיטרה", "חליל", "נבל"], 2, "בחליל נושפים. בשלושת האחרים מפיקים צליל ממיתרים."],
    ["כל הפרחים בגינה אדומים. חלק מהצמחים בגינה אינם אדומים. מה נובע בוודאות?", ["אין פרחים בגינה", "חלק מהצמחים בגינה אינם פרחים", "כל האדומים הם פרחים", "חלק מהפרחים אינם צמחים"], 1, "צמח שאינו אדום אינו יכול להיות פרח בגינה."]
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
      Q.push({ type: "צורות", q: "איזו צורה משלימה את הטבלה?", fig: gridSvg(m.c), opts: o.map(function (k) { return cellSvg(all[k]); }), keys: o.map(function (k) { return key(all[k]); }), a: o.indexOf(0), e: m.e });
    });
    SER.forEach(function (s) { Q.push({ type: "מספרים", q: "מה המספר הבא בסדרה?", fig: '<p class="g25-seq">' + s[0] + "</p>", opts: s[1], a: s[2], e: s[3] }); });
    ANA.forEach(function (s) { Q.push({ type: "מילים והיגיון", q: s[0], fig: "", opts: s[1], a: s[2], e: s[3], two: true }); });
    SHAPES.forEach(function (p, i) {
      var m = mirror(p), right = rot(p, 1 + (i % 3)), all = [right, rot(m, 0), rot(m, 1), rot(m, 2)], o = shuffle(4, 5 + i * 91);
      Q.push({ type: "ראייה מרחבית", q: "איזו אפשרות היא אותה צורה אחרי סיבוב, בלי היפוך?", fig: polySvg(normPts(p), "הצורה המקורית"), opts: o.map(function (k) { return polySvg(all[k]); }), keys: o.map(function (k) { return JSON.stringify(all[k]); }), a: o.indexOf(0), e: "שלוש האפשרויות האחרות הן תמונת ראי של הצורה, ולא משנה איך מסובבים אותן הן לא יתלכדו איתה.", two: true });
    });
    return Q;
  }

  function iq(root) {
    var Q = questions(), box = $("[data-box]", root), i = 0, ans = [], t0 = 0;
    function show(focus) {
      var q = Q[i];
      box.innerHTML = '<div class="g25-card"><p>שאלה ' + (i + 1) + " מתוך " + Q.length + " · " + q.type + '</p><div class="g25-bar"><i style="width:' + (i / Q.length * 100) + '%"></i></div><p class="g25-q" tabindex="-1">' + q.q + "</p>" + q.fig + '<div class="g25-opts' + (q.two ? " g25-two" : "") + '">' + q.opts.map(function (o, k) { return '<button type="button" data-o="' + k + '" aria-label="אפשרות ' + (k + 1) + (q.keys ? "" : ": " + esc(o)) + '">' + o + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="g25-btn" data-back>לשאלה הקודמת</button>' : "") + "</div>";
      if (focus) $(".g25-q", box).focus({ preventScroll: true });
      $$("[data-o]", box).forEach(function (b) { b.addEventListener("click", function () { ans[i] = +b.getAttribute("data-o"); i++; if (i < Q.length) show(true); else finish(); }); });
      var back = $("[data-back]", box); if (back) back.addEventListener("click", function () { i--; show(true); });
    }
    function finish() {
      var by = {}, right = 0;
      Q.forEach(function (q, k) { var t = by[q.type] = by[q.type] || [0, 0]; t[1]++; if (ans[k] === q.a) { t[0]++; right++; } });
      var min = Math.max(1, Math.round((Date.now() - t0) / 60000));
      var level = right >= 21 ? "מצוין. פתרתם כמעט הכול, כולל השאלות הקשות." : right >= 16 ? "טוב מאוד. רוב הכללים זוהו." : right >= 10 ? "בינוני וטוב. יש סוגי שאלות ששווה לתרגל." : "התחלה. קראו את ההסברים ונסו שוב בעוד כמה ימים.";
      var h = '<div class="g25-card"><h3 tabindex="-1" data-h>ענית נכון על ' + right + " מתוך " + Q.length + "</h3><p>" + level + " זמן: בערך " + min + " דקות.</p><ul>";
      Object.keys(by).forEach(function (t) { h += "<li>" + t + ": " + by[t][0] + " מתוך " + by[t][1] + '<div class="g25-bar"><i style="width:' + (by[t][0] / by[t][1] * 100) + '%"></i></div></li>'; });
      h += '</ul><p class="g25-note">זה תרגול להנאה ולא אבחון. זו אינה מנת משכל, כי לשם כך צריך מבחן מתוקנן שמעביר איש מקצוע.</p><p><button type="button" class="g25-btn g25-main" data-share>לשתף את התוצאה</button> <button type="button" class="g25-btn" data-again>להתחיל מחדש</button></p><p data-msg role="status"></p></div><h3>הסברים לכל השאלות</h3>';
      Q.forEach(function (q, k) {
        var ok = ans[k] === q.a;
        h += '<details class="g25-card"><summary>שאלה ' + (k + 1) + " · " + q.type + ' · <span class="' + (ok ? "g25-ok" : "g25-no") + '">' + (ok ? "נכון" : "לא נכון") + '</span></summary><p class="g25-q">' + q.q + "</p>" + q.fig + '<p>התשובה הנכונה:</p><div class="g25-opts"><button type="button" disabled>' + q.opts[q.a] + "</button></div><p>" + q.e + "</p></details>";
      });
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("עניתי נכון על " + right + " מתוך " + Q.length + " במבחן. כמה תצליחו?", "https://hakelim.com/kelim/chashiva/mivchan-iq/?utm_source=share&utm_medium=result", $("[data-msg]", box)); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; t0 = Date.now(); show(true); });
      track("iq_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { t0 = Date.now(); this.parentNode.hidden = true; show(true); track("iq_start"); });
    root.g25 = { questions: Q };
  }

  /* ---------- מבחן אישיות: חמש התכונות הגדולות, פריטי IPIP (נחלת הכלל), תרגום שלנו ---------- */
  var TRAITS = [
    ["מוחצנות", "כמה אנרגיה מגיעה לכם מאנשים ומפעילות.", "אתם נוטים לשקט, להקשבה ולמעגל קטן. זה יתרון בעבודה שדורשת ריכוז. לפני אירוע גדול כדאי להשאיר זמן להיטען.", "אתם מתאימים את עצמכם: נהנים מחברה וצריכים גם שקט. שימו לב אחרי אילו ימים אתם מותשים ואחרי אילו מלאים.", "אתם נטענים מאנשים, יוזמים שיחה ונוח לכם במרכז. כדאי לפנות מקום בשיחה למי שמדבר פחות."],
    ["נעימות", "כמה אתם קשובים לאחרים ונוטים לשיתוף פעולה.", "אתם ישירים ושומרים על האינטרס שלכם. זה עוזר במשא ומתן. כדאי לבדוק איך הדברים נשמעים בצד השני.", "אתם יודעים גם לוותר וגם לעמוד על שלכם. בחרו מראש מתי כל אחד מהם.", "אתם חמים ושמים לב לרגשות. שימו לב לא לומר כן כשאתם מתכוונים לא."],
    ["מצפוניות", "סדר, התמדה ועמידה במה שהתחלתם.", "אתם גמישים וספונטניים. כדי שדברים לא ייפלו, קבעו תזכורת אחת ומקום קבוע לחפצים.", "אתם מסודרים כשצריך. רשימה קצרה של שלושה דברים ביום תחזק את ההתמדה.", "אתם מתכננים, מדייקים ומסיימים. הרשו לעצמכם שלא כל דבר חייב להיות מושלם."],
    ["יציבות רגשית", "כמה קל לכם להישאר רגועים תחת לחץ.", "אתם מרגישים דברים בעוצמה ודואגים. שינה, תנועה ושיחה עם אדם קרוב עוזרים. אם זה מכביד ביום-יום, כדאי לדבר עם איש מקצוע.", "לחץ משפיע עליכם לפעמים. שימו לב מה מדליק אותו ומה מרגיע.", "אתם רגועים ברוב המצבים. זכרו שאחרים סביבכם אולי דואגים יותר, ושווה לשאול."],
    ["פתיחות", "סקרנות, דמיון ועניין ברעיונות חדשים.", "אתם מעשיים ומעדיפים את המוכר והבדוק. זה חוסך טעויות. פעם בחודש נסו דבר אחד חדש.", "אתם משלבים בין חדש למוכר לפי העניין.", "רעיונות, דמיון וחשיבה מופשטת מושכים אתכם. בחרו רעיון אחד והביאו אותו עד הסוף."]
  ];
  var ITEMS = [
    "במפגשים אני בדרך כלל במרכז העניינים", "-לא ממש אכפת לי מה עובר על אחרים", "אני מגיע מוכן / מגיעה מוכנה", "-אני נלחץ / נלחצת בקלות", "יש לי אוצר מילים עשיר",
    "-אני לא מהמדברים", "אנשים מעניינים אותי", "-החפצים שלי נשארים פזורים", "רוב הזמן אני רגוע / רגועה", "-קשה לי להבין רעיונות מופשטים",
    "נוח לי בחברת אנשים", "-יוצא לי לפגוע באנשים בדברים שיוצאים לי מהפה", "יש לי תשומת לב לפרטים", "-יש לי נטייה לדאוג", "יש לי דמיון חי",
    "-אני נשאר / נשארת ברקע", "קל לי להזדהות עם מה שאחרים מרגישים", "-אני עושה בלגן מדברים", "-לעתים רחוקות יש לי מצב רוח ירוד|+", "-רעיונות מופשטים לא מעניינים אותי",
    "אני פותח / פותחת שיחות", "-הבעיות של אחרים לא מעניינות אותי", "מטלות אצלי נעשות מיד", "-הדעת שלי מוסחת ומופרעת בקלות", "עולים לי רעיונות מצוינים",
    "-אין לי הרבה מה לומר", "יש לי לב רך", "-קורה לי הרבה לשכוח להחזיר דברים למקום", "-אני מתעצבן / מתעצבנת בקלות", "-הדמיון שלי לא משהו",
    "באירועים אני מדבר / מדברת עם הרבה אנשים שונים", "-אין לי עניין של ממש באחרים", "חשוב לי סדר", "-מצב הרוח שלי משתנה הרבה", "אני קולט / קולטת דברים מהר",
    "-לא נוח לי למשוך תשומת לב", "אני מפנה זמן לאחרים", "-יוצא לי להתחמק מחובות", "-יש לי תנודות תכופות במצב הרוח", "יוצא לי להשתמש במילים גבוהות",
    "לא מפריע לי להיות במרכז תשומת הלב", "רגשות של אחרים עוברים אליי", "אני עובד / עובדת לפי לוח זמנים", "-קל לעצבן אותי", "אני מקדיש / מקדישה זמן לחשוב על דברים",
    "-ליד זרים אני שקט / שקטה", "אנשים מרגישים בנוח לידי", "אני מדקדק / מדקדקת בעבודה שלי", "-אני מרגיש / מרגישה לעתים קרובות עצוב / עצובה", "יש לי שפע של רעיונות"
  ];
  /* לכל פריט: תכונה לפי המקום במחזור של חמש, וכיוון */
  var KEYS = ITEMS.map(function (s, i) {
    var t = i % 5, minus = s.charAt(0) === "-", text = s.replace(/^-/, "");
    var plus = /\|\+$/.test(text); text = text.replace(/\|\+$/, "");
    return { t: t, rev: minus && !plus, text: text };
  });
  var LIKERT = ["בכלל לא מתאים לי", "לא ממש מתאים", "באמצע", "די מתאים", "מתאים לי מאוד"];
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
      box.innerHTML = '<div class="g25-card"><p>משפט ' + (i + 1) + " מתוך " + KEYS.length + '</p><div class="g25-bar"><i style="width:' + (i / KEYS.length * 100) + '%"></i></div><p class="g25-q" tabindex="-1">' + k.text + '</p><div class="g25-likert">' + LIKERT.map(function (l, v) { return '<button type="button" data-v="' + (v + 1) + '">' + l + "</button>"; }).join("") + "</div>" + (i ? '<button type="button" class="g25-btn" data-back>למשפט הקודם</button>' : "") + "</div>";
      if (focus) $(".g25-q", box).focus({ preventScroll: true });
      $$("[data-v]", box).forEach(function (b) { b.addEventListener("click", function () { ans[i] = +b.getAttribute("data-v"); i++; if (i < KEYS.length) show(true); else finish(); }); });
      var back = $("[data-back]", box); if (back) back.addEventListener("click", function () { i--; show(true); });
    }
    function finish() {
      var s = score(ans), h = '<div class="g25-card"><h3 tabindex="-1" data-h>הפרופיל שלכם</h3><p>הציון בכל תכונה הוא מ-0 עד 100 על הסולם של השאלון עצמו. זה לא אחוזון ולא השוואה לאוכלוסייה.</p></div>';
      TRAITS.forEach(function (t, k) {
        var v = s[k], txt = v < 40 ? t[2] : v > 60 ? t[4] : t[3];
        h += '<div class="g25-card"><h3>' + t[0] + ": " + v + '</h3><div class="g25-bar"><i style="width:' + v + '%"></i></div><p>' + t[1] + "</p><p>" + txt + "</p>" + (other ? "<p><b>מי ששיתף איתכם: " + other[k] + "</b>" + (Math.abs(other[k] - v) <= 12 ? " · אתם דומים כאן." : " · כאן יש ביניכם הבדל, נושא טוב לשיחה.") + '</p><div class="g25-bar"><i style="width:' + other[k] + '%;background:#0a7d3f"></i></div>' : "") + "</div>";
      });
      h += '<p><button type="button" class="g25-btn g25-main" data-share>לשלוח לחבר להשוואה</button> <button type="button" class="g25-btn" data-again>להתחיל מחדש</button></p><p data-msg role="status"></p>';
      box.innerHTML = h;
      $("[data-h]", box).focus();
      $("[data-share]", box).addEventListener("click", function () { share("עשיתי מבחן אישיות. תעשו גם ותראו איפה אנחנו דומים ושונים:", "https://hakelim.com/kelim/chashiva/mivchan-ishiut/?utm_source=share&utm_medium=compare#r=" + s.join("-"), $("[data-msg]", box)); track("ishiut_share"); });
      $("[data-again]", box).addEventListener("click", function () { i = 0; ans = []; show(true); });
      track("ishiut_finish");
    }
    $("[data-start]", root).addEventListener("click", function () { this.parentNode.hidden = true; show(true); track("ishiut_start"); });
    root.g25 = { keys: KEYS, score: score };
  }

  var map = { rashei: rashei, iq: iq, ishiut: ishiut };
  $$("[data-g25]").forEach(function (el) { var f = map[el.getAttribute("data-g25")]; if (f) f(el); });
})();
