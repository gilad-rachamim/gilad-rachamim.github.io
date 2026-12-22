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
    var NAMES = ["Sur le vin", "Qui a tout créé pour Sa gloire", "Qui a formé l’homme", "Qui a créé l’homme à Son image", "Soss tassis", "Samea’h tessama’h", "Qui a créé la joie et l’allégresse"];
    function draw() {
      for (var i = 1; i <= 7; i++) {
        var v = (names[i - 1] || "").trim(), w = document.querySelector('.sb-who[data-i="' + i + '"]');
        if (w) { w.textContent = v ? "Récite : " + v : ""; w.hidden = !v; }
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
      var t = "Répartition des sept bénédictions :\n" + (lines.length ? lines.join("\n") : "(aucun récitant choisi pour l’instant)") + "\nTexte complet : https://hakelim.com/kodesh/sheva-brachot/";
      ev("share"); window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener");
    });
    draw();
  }

  /* ---------- אגרת הרמב"ן ---------- */
  if (TOOL === "igeret_haramban") {
    var DN = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Chabbat"];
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
      $("ig-status").textContent = "Aujourd’hui, " + DN[today] + " : la partie du jour est marquée en marge. Vous avez lu " + n + " partie(s) sur 7 cette semaine";
      $("ig-fill").style.width = Math.round(n / 7 * 100) + "%";
      $("ig-weeks").textContent = "Vous avez terminé toute la lettre " + (st.total || 0) + " fois. Les coches sont enregistrées uniquement sur ce téléphone.";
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
        "SUMMARY:Lecture de l’Iguéret HaRamban", "DESCRIPTION:https://hakelim.com/kodesh/igeret-haramban/",
        "URL:https://hakelim.com/kodesh/igeret-haramban/", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
      a.download = "igeret-haramban.ics"; document.body.appendChild(a); a.click(); a.remove();
      ev("igeret_ics");
    });

    // מילון: עוטפים מילים ב-span אחרי הטעינה. הטקסט עצמו לא משתנה
    var DICT = {
      "בנחת": "avec douceur, calmement et sans colère",
      "נחת": "avec douceur, calmement et sans colère",
      "הענוה": "humilité : ne pas se sentir plus grand que les autres",
      "ענוה": "humilité : ne pas se sentir plus grand que les autres",
      "היראה": "crainte : savoir qu’on se tient devant le Créateur, et redouter de fauter",
      "רמה": "rima : ver. Sens : l’homme est petit et éphémère",
      "ותולעה": "et un vermisseau",
      "המתגאה": "celui qui se sent grand et se montre hautain",
      "מורד": "celui qui se rebelle et refuse l’autorité",
      "המקום": "désignation du Créateur du monde",
      "שפלים": "ceux qui se sentent petits et modestes",
      "אפרש": "j’expliquerai",
      "כפוף": "incliné vers le bas",
      "רש": "pauvre",
      "חיב": "coupable, redevable",
      "שוגג": "celui qui s’est trompé sans le vouloir",
      "מזיד": "celui qui a agi intentionnellement",
      "תפשפש": "examine attentivement et cherche",
      "רעיוניך": "tes pensées",
      "תפחת": "tu diminueras, tu réduiras",
      "לקימה": "l’accomplir",
      "הצפון": "ce qui est réservé et préparé",
      "ומכונת": "et droite, bien dirigée",
      "זכה": "pure et nette",
      "להתבושש": "avoir honte",
      "ותתביש": "et tu auras honte"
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
      ["yerushalaim", "Jérusalem", 31.778, 35.235], ["tel-aviv", "Tel-Aviv", 32.08, 34.78], ["haifa", "Haïfa", 32.79, 34.99],
      ["beer-sheva", "Beer-Sheva", 31.25, 34.79], ["petah-tikva", "Petah Tikva", 32.09, 34.88], ["rishon-lezion", "Rishon LeZion", 31.97, 34.79],
      ["netanya", "Netanya", 32.32, 34.85], ["ashdod", "Ashdod", 31.8, 34.65], ["bnei-brak", "Bnei Brak", 32.08, 34.83],
      ["holon", "Holon", 32.02, 34.78], ["ramat-gan", "Ramat Gan", 32.07, 34.82], ["bat-yam", "Bat Yam", 32.02, 34.75],
      ["rehovot", "Rehovot", 31.89, 34.81], ["ashkelon", "Ashkelon", 31.67, 34.57], ["beit-shemesh", "Beit Shemesh", 31.71, 35.0],
      ["modiin", "Modiin", 31.9, 35.0], ["herzliya", "Herzliya", 32.17, 34.84], ["kfar-saba", "Kfar Saba", 32.18, 34.91],
      ["raanana", "Raanana", 32.18, 34.87], ["hadera", "Hadera", 32.44, 34.92], ["lod", "Lod", 31.95, 34.89],
      ["ramla", "Ramla", 31.93, 34.87], ["kiryat-gat", "Kiryat Gat", 31.61, 34.77], ["dimona", "Dimona", 31.07, 35.03],
      ["eilat", "Eilat", 29.557, 34.952], ["hevron", "Hébron et Kiryat Arba", 31.53, 35.1], ["tveria", "Tibériade", 32.79, 35.53],
      ["tzfat", "Safed", 32.965, 35.496], ["afula", "Afoula", 32.61, 35.29], ["akko", "Acre", 32.93, 35.08],
      ["nahariya", "Nahariya", 33.01, 35.1], ["karmiel", "Karmiel", 32.92, 35.3], ["kiryat-shmona", "Kiryat Shmona", 33.2, 35.57]
    ];
    var sel = $("hv-city"), res = $("hv-res"), KC = "kodesh-havdala-city", city = load(KC, "yerushalaim");
    sel.innerHTML = CITIES.map(function (c) { return '<option value="' + c[0] + '">' + c[1] + "</option>"; }).join("");
    if (!CITIES.some(function (c) { return c[0] === city; })) city = "yerushalaim";
    sel.value = city;
    var tf = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jerusalem" });
    var df = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "numeric", timeZone: "Asia/Jerusalem" });
    // החישוב רץ ב-Worker, כדי שספריית הלוח (כבדה) לא תחסום את הדף בטעינה
    var wk = null;
    try { wk = new Worker("/assets/kodesh-havdala-worker.js"); } catch (e) {}
    if (wk) wk.onmessage = function (m) {
      var r = m.data, c = CITIES.filter(function (x) { return x[0] === r.id; })[0];
      if (!c || r.id !== sel.value) return;
      if (!r.tz) { res.textContent = "Impossible de calculer l’heure pour cette ville."; return; }
      var line = "Sortie du Chabbat à " + c[1] + ": " + tf.format(new Date(r.tz)) + ", " + df.format(new Date(r.sat));
      res.textContent = line;
      paper.setAttribute("data-print", "Havdala. " + line);
    };
    function calc() {
      var c = CITIES.filter(function (x) { return x[0] === sel.value; })[0] || CITIES[0];
      if (!wk) { res.textContent = "Le navigateur ne permet pas de calculer l’heure."; return; }
      wk.postMessage({ id: c[0], lat: c[2], lon: c[3], now: Date.now() });
    }
    sel.addEventListener("change", function () { save(KC, sel.value); calc(); ev("havdala_city", { city: sel.value }); });
    calc();
  }
})();
