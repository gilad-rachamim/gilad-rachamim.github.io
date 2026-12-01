/* שבע ברכות, אגרת הרמב"ן, קדיש יתום, הבדלה: שמות מברכים, קריאה שבועית, תעתיק וצאת השבת.
   כל חלק רץ רק בדף שלו. הכול נשמר בטלפון בלבד. */
(function () {
  function $(i) { return document.getElementById(i); }
  var paper = $("kr-paper");
  if (!paper) return;
  var TOOL = paper.getAttribute("data-tool");
  function ev(n, p) { try { if (window.gtag) gtag("event", n, Object.assign({ tool: TOOL }, p || {})); } catch (e) {} }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k) || "null") || d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var pr = $("s1-print");
  if (pr) pr.addEventListener("click", function () { ev("print"); window.print(); });

  /* ---------- שבע ברכות ---------- */
  if (TOOL === "sheva_brachot") {
    var KEY = "kodesh-sheva-names", names = load(KEY, []);
    var NAMES = ["על היין", "שהכל ברא לכבודו", "יוצר האדם", "אשר יצר את האדם בצלמו", "שוש תשיש", "שמח תשמח", "אשר ברא ששון ושמחה"];
    function draw() {
      for (var i = 1; i <= 7; i++) {
        var v = (names[i - 1] || "").trim(), w = document.querySelector('.sb-who[data-i="' + i + '"]');
        if (w) { w.textContent = v ? "מברך: " + v : ""; w.hidden = !v; }
      }
    }
    for (var i = 1; i <= 7; i++) {
      (function (n) {
        var el = $("sb-n" + n); if (!el) return;
        el.value = names[n - 1] || "";
        el.addEventListener("input", function () { names[n - 1] = el.value; save(KEY, names); draw(); });
      })(i);
    }
    $("sb-clear").addEventListener("click", function () {
      names = []; save(KEY, names);
      for (var i = 1; i <= 7; i++) $("sb-n" + i).value = "";
      draw(); ev("clear");
    });
    $("sb-wa").addEventListener("click", function () {
      var lines = [];
      NAMES.forEach(function (n, i) { if ((names[i] || "").trim()) lines.push((i + 1) + ". " + n + ": " + names[i].trim()); });
      var t = "חלוקת שבע הברכות:\n" + (lines.length ? lines.join("\n") : "(עוד לא נבחרו מברכים)") + "\nהנוסח המלא: https://hakelim.com/kodesh/sheva-brachot/";
      ev("share"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
    });
    draw();
  }

  /* ---------- אגרת הרמב"ן ---------- */
  if (TOOL === "igeret_haramban") {
    var DN = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
    var K = "kodesh-igeret", st = load(K, { week: "", done: [], total: 0 });
    function sunday(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return x; }
    function wkey(d) { var s = sunday(d); return s.getFullYear() + "-" + (s.getMonth() + 1) + "-" + s.getDate(); }
    var now = new Date(), wk = wkey(now);
    if (st.week !== wk) { st.week = wk; st.done = []; save(K, st); }
    var today = now.getDay(), days = [].slice.call(document.querySelectorAll(".ig-day"));
    function paint() {
      var n = st.done.length;
      days.forEach(function (s, i) {
        var b = s.querySelector(".ig-done");
        b.setAttribute("aria-pressed", st.done.indexOf(i) >= 0 ? "true" : "false");
        s.classList.toggle("today", i === today);
      });
      $("ig-status").textContent = "היום, יום " + DN[today] + ": החלק של היום מסומן בשוליים. קראתם " + n + " מתוך 7 חלקים השבוע";
      $("ig-fill").style.width = Math.round(n / 7 * 100) + "%";
      $("ig-weeks").textContent = "השלמתם את כל האגרת " + (st.total || 0) + " פעמים. הסימונים נשמרים בטלפון בלבד.";
    }
    days.forEach(function (s, i) {
      s.querySelector(".ig-done").addEventListener("click", function () {
        var k = st.done.indexOf(i);
        if (k >= 0) st.done.splice(k, 1);
        else { st.done.push(i); if (st.done.length === 7) { st.total = (st.total || 0) + 1; ev("igeret_week_done"); } }
        save(K, st); paint(); ev("igeret_mark");
      });
    });
    $("ig-go").addEventListener("click", function () {
      var s = days[today]; if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); ev("igeret_today");
    });
    $("ig-reset").addEventListener("click", function () { st.done = []; save(K, st); paint(); });
    paint();

    // קובץ יומן שבועי: נוצר בדפדפן, בשעה מקומית צפה
    $("ig-ics").addEventListener("click", function () {
      var dow = +$("ig-ics-day").value, tm = ($("ig-ics-time").value || "20:00").split(":");
      var d = new Date(); d.setHours(+tm[0], +tm[1], 0, 0);
      d.setDate(d.getDate() + ((dow - d.getDay() + 7) % 7));
      if (d < new Date()) d.setDate(d.getDate() + 7);
      function p(n) { return (n < 10 ? "0" : "") + n; }
      function f(x) { return x.getFullYear() + p(x.getMonth() + 1) + p(x.getDate()) + "T" + p(x.getHours()) + p(x.getMinutes()) + "00"; }
      var e = new Date(d.getTime() + 15 * 60000), uid = "igeret-" + f(d) + "@hakelim.com";
      var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//hakelim.com//igeret//HE", "BEGIN:VEVENT",
        "UID:" + uid, "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z",
        "DTSTART:" + f(d), "DTEND:" + f(e), "RRULE:FREQ=WEEKLY",
        "SUMMARY:קריאת אגרת הרמב\"ן", "DESCRIPTION:https://hakelim.com/kodesh/igeret-haramban/",
        "URL:https://hakelim.com/kodesh/igeret-haramban/", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
      a.download = "igeret-haramban.ics"; document.body.appendChild(a); a.click(); a.remove();
      ev("igeret_ics");
    });

    // מילון: עוטפים מילים ב-span אחרי הטעינה. הטקסט עצמו לא משתנה
    var DICT = {
      "בנחת": "בנעימות, בשקט ובלי כעס",
      "נחת": "בנעימות, בשקט ובלי כעס",
      "הענוה": "ענווה: להרגיש לא גדול מאחרים",
      "ענוה": "ענווה: להרגיש לא גדול מאחרים",
      "היראה": "יראה: הכרה שעומדים לפני הבורא, ופחד לפגוע",
      "רמה": "רימה: תולעת. הכוונה: האדם קטן ובן חלוף",
      "ותולעה": "ותולעת",
      "המתגאה": "מי שמרגיש גדול ומתנשא",
      "מורד": "מי שמתמרד ולא מקבל מרות",
      "המקום": "כינוי לבורא עולם",
      "שפלים": "מי שמרגישים קטנים וצנועים",
      "אפרש": "אסביר",
      "כפוף": "מוטה למטה",
      "רש": "עני",
      "חיב": "חייב",
      "שוגג": "מי שטעה בלי כוונה",
      "מזיד": "מי שעשה במתכוון",
      "תפשפש": "תבדוק היטב ותחפש",
      "רעיוניך": "מחשבותיך",
      "תפחת": "תחסיר, תקטין",
      "לקימה": "לקיים אותה",
      "הצפון": "השמור והמוכן",
      "ומכונת": "ומכוונת, ישרה",
      "זכה": "טהורה ונקייה",
      "להתבושש": "להתבייש",
      "ותתביש": "ותתבייש"
    };
    function strip(s) { return s.replace(/[֑-ׇ]/g, ""); }
    var def = $("ig-def");
    function wrap(node) {
      var txt = node.nodeValue, re = /[א-ת֑-ׇ"׳']+/g, m, last = 0, frag = null;
      while ((m = re.exec(txt))) {
        var plain = strip(m[0]);
        if (!Object.prototype.hasOwnProperty.call(DICT, plain)) continue;
        if (!frag) frag = document.createDocumentFragment();
        frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        var sp = document.createElement("span");
        sp.className = "ig-w"; sp.tabIndex = 0; sp.setAttribute("role", "button");
        sp.setAttribute("data-d", DICT[plain]); sp.textContent = m[0];
        frag.appendChild(sp); last = m.index + m[0].length;
      }
      if (frag) { frag.appendChild(document.createTextNode(txt.slice(last))); node.parentNode.replaceChild(frag, node); }
    }
    [].forEach.call(paper.querySelectorAll("[data-s]"), function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), list = [], n;
      while ((n = w.nextNode())) list.push(n);
      list.forEach(wrap);
    });
    function show(e) {
      var t = e.target.closest ? e.target.closest(".ig-w") : null;
      if (!t) return;
      def.textContent = t.textContent + ": " + t.getAttribute("data-d"); ev("igeret_word");
    }
    paper.addEventListener("click", show);
    paper.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(e); } });
  }

  /* ---------- קדיש ---------- */
  if (TOOL === "kaddish") {
    var tr = $("kd-tr"), KT = "kodesh-kaddish-tr";
    var on = load(KT, true);
    tr.checked = !!on; document.body.classList.toggle("kd-notr", !on);
    tr.addEventListener("change", function () {
      document.body.classList.toggle("kd-notr", !tr.checked); save(KT, tr.checked); ev("kaddish_tr", { on: tr.checked });
    });
  }

  /* ---------- הבדלה ---------- */
  if (TOOL === "havdala") {
    var CITIES = [
      ["yerushalaim", "ירושלים", 31.778, 35.235], ["tel-aviv", "תל אביב", 32.08, 34.78], ["haifa", "חיפה", 32.79, 34.99],
      ["beer-sheva", "באר שבע", 31.25, 34.79], ["petah-tikva", "פתח תקווה", 32.09, 34.88], ["rishon-lezion", "ראשון לציון", 31.97, 34.79],
      ["netanya", "נתניה", 32.32, 34.85], ["ashdod", "אשדוד", 31.8, 34.65], ["bnei-brak", "בני ברק", 32.08, 34.83],
      ["holon", "חולון", 32.02, 34.78], ["ramat-gan", "רמת גן", 32.07, 34.82], ["bat-yam", "בת ים", 32.02, 34.75],
      ["rehovot", "רחובות", 31.89, 34.81], ["ashkelon", "אשקלון", 31.67, 34.57], ["beit-shemesh", "בית שמש", 31.71, 35.0],
      ["modiin", "מודיעין", 31.9, 35.0], ["herzliya", "הרצליה", 32.17, 34.84], ["kfar-saba", "כפר סבא", 32.18, 34.91],
      ["raanana", "רעננה", 32.18, 34.87], ["hadera", "חדרה", 32.44, 34.92], ["lod", "לוד", 31.95, 34.89],
      ["ramla", "רמלה", 31.93, 34.87], ["kiryat-gat", "קריית גת", 31.61, 34.77], ["dimona", "דימונה", 31.07, 35.03],
      ["eilat", "אילת", 29.557, 34.952], ["hevron", "חברון וקריית ארבע", 31.53, 35.1], ["tveria", "טבריה", 32.79, 35.53],
      ["tzfat", "צפת", 32.965, 35.496], ["afula", "עפולה", 32.61, 35.29], ["akko", "עכו", 32.93, 35.08],
      ["nahariya", "נהריה", 33.01, 35.1], ["karmiel", "כרמיאל", 32.92, 35.3], ["kiryat-shmona", "קריית שמונה", 33.2, 35.57]
    ];
    var sel = $("hv-city"), res = $("hv-res"), KC = "kodesh-havdala-city", city = load(KC, "yerushalaim");
    sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>"; }).join("");
    if (!CITIES.some(function (c) { return c[0] === city; })) city = "yerushalaim";
    sel.value = city;
    var tf = new Intl.DateTimeFormat("he-IL", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jerusalem" });
    var df = new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "numeric", timeZone: "Asia/Jerusalem" });
    function up(d) { return new Date(Math.ceil(d.getTime() / 60000) * 60000); }
    function calc() {
      var H = window.hebcal;
      if (!H) return;
      var c = CITIES.filter(function (x) { return x[0] === sel.value; })[0] || CITIES[0];
      var gl = new H.GeoLocation("", c[2], c[3], 0, "Asia/Jerusalem"), now = new Date();
      var sat = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
      sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7));
      var tz = up(new H.Zmanim(gl, sat, false).tzeit(8.5));
      if (sat.getDay() === 6 && now > tz) {
        sat.setDate(sat.getDate() + 7); tz = up(new H.Zmanim(gl, sat, false).tzeit(8.5));
      }
      if (isNaN(tz)) { res.textContent = "לא הצלחנו לחשב את הזמן לעיר הזאת."; return; }
      var line = "צאת השבת ב" + c[1] + ": " + tf.format(tz) + ", " + df.format(sat);
      res.textContent = line;
      paper.setAttribute("data-print", "הבדלה. " + line);
    }
    sel.addEventListener("change", function () { save(KC, sel.value); calc(); ev("havdala_city", { city: sel.value }); });
    if (window.hebcal) calc();
    else { var sc = document.querySelector("script[data-hebcal]"); if (sc) sc.addEventListener("load", calc); }
  }
})();
