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
    var NAMES = ["над вином", "Шеаколь бара лихводо", "Йоцер а-адам", "Ашер яцар эт а-адам бецальмо", "Сос тасис", "Самеах тесамах", "Ашер бара сасон ве-симха"];
    function draw() {
      for (var i = 1; i <= 7; i++) {
        var v = (names[i - 1] || "").trim(), w = document.querySelector('.sb-who[data-i="' + i + '"]');
        if (w) { w.textContent = v ? "Произносит: " + v : ""; w.hidden = !v; }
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
      var t = "Распределение семи благословений:\n" + (lines.length ? lines.join("\n") : "(благословляющие ещё не выбраны)") + "\nПолный текст: https://hakelim.com/kodesh/sheva-brachot/";
      ev("share"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
    });
    draw();
  }

  /* ---------- אגרת הרמב"ן ---------- */
  if (TOOL === "igeret_haramban") {
    var DN = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "суббота"];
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
      $("ig-status").textContent = "Сегодня " + DN[today] + ": отрывок на сегодня отмечен на полях. На этой неделе вы прочитали " + n + " из 7 частей";
      $("ig-fill").style.width = Math.round(n / 7 * 100) + "%";
      $("ig-weeks").textContent = "Всё послание прочитано полностью раз: " + (st.total || 0) + ". Отметки хранятся только в телефоне.";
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
        "SUMMARY:Чтение послания Рамбана", "DESCRIPTION:https://hakelim.com/kodesh/igeret-haramban/",
        "URL:https://hakelim.com/kodesh/igeret-haramban/", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
      a.download = "igeret-haramban.ics"; document.body.appendChild(a); a.click(); a.remove();
      ev("igeret_ics");
    });

    // מילון: עוטפים מילים ב-span אחרי הטעינה. הטקסט עצמו לא משתנה
    var DICT = {
      "בנחת": "приятно, спокойно и без гнева",
      "נחת": "приятно, спокойно и без гнева",
      "הענוה": "скромность: не считать себя выше других",
      "ענוה": "скромность: не считать себя выше других",
      "היראה": "трепет: сознание, что стоишь перед Творцом, и страх согрешить",
      "רמה": "рима: червь. Смысл: человек мал и недолговечен",
      "ותולעה": "и червь",
      "המתגאה": "тот, кто считает себя великим и превозносится",
      "מורד": "тот, кто бунтует и не принимает власти",
      "המקום": "обозначение Творца мира",
      "שפלים": "те, кто чувствует себя малыми и скромными",
      "אפרש": "объясню",
      "כפוף": "склонённый вниз",
      "רש": "бедняк",
      "חיב": "обязан, виновен",
      "שוגג": "тот, кто ошибся неумышленно",
      "מזיד": "тот, кто сделал намеренно",
      "תפשפש": "хорошо проверь и поищи",
      "רעיוניך": "твои мысли",
      "תפחת": "убавлять, уменьшать",
      "לקימה": "исполнить её",
      "הצפון": "сохранённое и приготовленное",
      "ומכונת": "и направленная, прямая",
      "זכה": "чистая и непорочная",
      "להתבושש": "стыдиться",
      "ותתביש": "и устыдишься"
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
      ["yerushalaim", "Иерусалим", 31.778, 35.235], ["tel-aviv", "Тель-Авив", 32.08, 34.78], ["haifa", "Хайфа", 32.79, 34.99],
      ["beer-sheva", "Беэр-Шева", 31.25, 34.79], ["petah-tikva", "Петах-Тиква", 32.09, 34.88], ["rishon-lezion", "Ришон-ле-Цион", 31.97, 34.79],
      ["netanya", "Нетания", 32.32, 34.85], ["ashdod", "Ашдод", 31.8, 34.65], ["bnei-brak", "Бней-Брак", 32.08, 34.83],
      ["holon", "Холон", 32.02, 34.78], ["ramat-gan", "Рамат-Ган", 32.07, 34.82], ["bat-yam", "Бат-Ям", 32.02, 34.75],
      ["rehovot", "Реховот", 31.89, 34.81], ["ashkelon", "Ашкелон", 31.67, 34.57], ["beit-shemesh", "Бейт-Шемеш", 31.71, 35.0],
      ["modiin", "Модиин", 31.9, 35.0], ["herzliya", "Герцлия", 32.17, 34.84], ["kfar-saba", "Кфар-Саба", 32.18, 34.91],
      ["raanana", "Раанана", 32.18, 34.87], ["hadera", "Хадера", 32.44, 34.92], ["lod", "Лод", 31.95, 34.89],
      ["ramla", "Рамла", 31.93, 34.87], ["kiryat-gat", "Кирьят-Гат", 31.61, 34.77], ["dimona", "Димона", 31.07, 35.03],
      ["eilat", "Эйлат", 29.557, 34.952], ["hevron", "Хеврон и Кирьят-Арба", 31.53, 35.1], ["tveria", "Тверия", 32.79, 35.53],
      ["tzfat", "Цфат", 32.965, 35.496], ["afula", "Афула", 32.61, 35.29], ["akko", "Акко", 32.93, 35.08],
      ["nahariya", "Нагария", 33.01, 35.1], ["karmiel", "Кармиэль", 32.92, 35.3], ["kiryat-shmona", "Кирьят-Шмона", 33.2, 35.57]
    ];
    var sel = $("hv-city"), res = $("hv-res"), KC = "kodesh-havdala-city", city = load(KC, "yerushalaim");
    sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>"; }).join("");
    if (!CITIES.some(function (c) { return c[0] === city; })) city = "yerushalaim";
    sel.value = city;
    var tf = new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jerusalem" });
    var df = new Intl.DateTimeFormat("ru-RU", { weekday: "long", day: "numeric", month: "numeric", timeZone: "Asia/Jerusalem" });
    // החישוב רץ ב-Worker, כדי שספריית הלוח (כבדה) לא תחסום את הדף בטעינה
    var wk = null;
    try { wk = new Worker("/assets/kodesh-havdala-worker.js"); } catch (e) {}
    if (wk) wk.onmessage = function (m) {
      var r = m.data, c = CITIES.filter(function (x) { return x[0] === r.id; })[0];
      if (!c || r.id !== sel.value) return;
      if (!r.tz) { res.textContent = "Не удалось рассчитать время для этого города."; return; }
      var line = "Исход шаббата в городе " + c[1] + ": " + tf.format(new Date(r.tz)) + ", " + df.format(new Date(r.sat));
      res.textContent = line;
      paper.setAttribute("data-print", "Авдала. " + line);
    };
    function calc() {
      var c = CITIES.filter(function (x) { return x[0] === sel.value; })[0] || CITIES[0];
      if (!wk) { res.textContent = "Браузер не поддерживает расчёт времени."; return; }
      wk.postMessage({ id: c[0], lat: c[2], lon: c[3], now: Date.now() });
    }
    sel.addEventListener("change", function () { save(KC, sel.value); calc(); ev("havdala_city", { city: sel.value }); });
    calc();
  }
})();
