/* שלושת דפי kodesh: ספירת סממני הקטורת, "שניים מקרא ואחד תרגום" בפרשת המן, ומעקב 40 יום לפרק שירה.
   הטקסט עצמו כתוב ב-HTML (tools/make_segulot.py), כאן רק הכלים. הכול נשמר בטלפון בלבד. */
(function () {
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function used(tool, how) { try { if (window.toolUsed) window.toolUsed(tool, { how: how }); } catch (e) {} }
  function dayKey(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  // ---------- קטורת: ספירת 11 הסממנים ----------
  var sm = document.getElementById("sg-sam");
  if (sm) {
    var chips = [].slice.call(sm.querySelectorAll("[data-sam]"));
    var out = document.getElementById("sg-sam-out");
    var on = {};
    var draw = function () {
      var n = 0;
      chips.forEach(function (c) {
        var is = !!on[c.getAttribute("data-sam")];
        c.setAttribute("aria-pressed", is ? "true" : "false");
        if (is) n++;
      });
      if (n === chips.length) out.textContent = "✓ Les onze aromates ont tous été dits";
      else if (!n) out.textContent = "Appuyez sur chaque aromate quand vous le dites. Il en reste 11.";
      else out.textContent = (n === 1 ? "Un aromate dit" : "Aromates dits : " + n) + " sur 11. Il manque encore : " + chips.filter(function (c) { return !on[c.getAttribute("data-sam")]; }).map(function (c) { return c.getAttribute("data-sam"); }).join(", ");
    };
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        var k = c.getAttribute("data-sam");
        on[k] = !on[k];
        try { if (on[k] && navigator.vibrate) navigator.vibrate(15); } catch (e) {}
        draw(); used("pitum-haketoret", "add");
      });
    });
    document.getElementById("sg-sam-reset").addEventListener("click", function () { on = {}; draw(); });
    draw();
  }

  // ---------- פרשת המן ----------
  var hm = document.getElementById("sg-haman");
  if (hm) {
    var tgl = document.getElementById("sg-targum");
    var paper = document.getElementById("kr-paper");
    var verses = [].slice.call(paper.querySelectorAll(".sg-v"));
    var LAB = ["J’ai lu le texte (1)", "J’ai lu le texte (2)", "J’ai lu le Targoum", "✓ Verset terminé"];
    var st = load("kodesh-haman", { mode: false, y: 0, p: {} });
    if (st.y !== new Date().getFullYear()) { st.y = new Date().getFullYear(); st.p = {}; }
    var prog = document.getElementById("sg-prog");
    var paint = function () {
      paper.classList.toggle("sg-two", !!st.mode);
      tgl.setAttribute("aria-pressed", st.mode ? "true" : "false");
      tgl.textContent = st.mode ? "✓ Chnaïm mikra véè’had targoum" : "Chnaïm mikra véè’had targoum";
      var done = 0;
      verses.forEach(function (v, i) {
        var n = st.p[i] || 0, b = v.querySelector("button");
        if (n >= 3) done++;
        b.textContent = LAB[Math.min(n, 3)];
        v.classList.toggle("done", n >= 3);
      });
      prog.hidden = !st.mode;
      prog.textContent = (done === 1 ? "Un verset terminé sur " + verses.length : "Versets terminés : " + done + " sur " + verses.length + " versets");
    };
    verses.forEach(function (v, i) {
      v.querySelector("button").addEventListener("click", function () {
        st.p[i] = ((st.p[i] || 0) + 1) % 4;
        save("kodesh-haman", st); paint(); used("parashat-haman", "add");
      });
    });
    tgl.addEventListener("click", function () { st.mode = !st.mode; save("kodesh-haman", st); paint(); used("parashat-haman", "add"); });
    paint();

    // יום שלישי של פרשת בשלח (לפי לוח hebcal)
    var DATES = ["2027-01-19", "2028-02-08"];
    var today = dayKey(new Date());
    var next = DATES.filter(function (d) { return d >= today; })[0];
    var when = document.getElementById("sg-when");
    var cal = document.getElementById("sg-cal");
    if (next) {
      var p = next.split("-");
      var days = Math.round((Date.UTC(+p[0], p[1] - 1, +p[2]) - Date.UTC.apply(null, today.split("-").map(function (x, i) { return i === 1 ? x - 1 : +x; }))) / 864e5);
      var nice = +p[2] + "." + +p[1] + "." + p[0];
      when.textContent = days === 0 ? "Aujourd’hui, mardi de la paracha Bechala’h (" + nice + ")" : "Mardi de la paracha Bechala’h : " + nice + (days === 1 ? " – demain" : " – dans " + days + " jours");
      var ymd = next.replace(/-/g, "");
      var end = new Date(Date.UTC(+p[0], p[1] - 1, +p[2] + 1)).toISOString().slice(0, 10).replace(/-/g, "");
      cal.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Dire la Parachat haMan") + "&dates=" + ymd + "/" + end + "&details=" + encodeURIComponent("https://hakelim.com/kodesh/parashat-haman/");
      cal.hidden = false;
      cal.addEventListener("click", function () { used("parashat-haman", "calendar"); });
    }
  }

  // ---------- פרק שירה: 40 יום והמשך מאיפה שעצרתם ----------
  var sh = document.getElementById("sg-shira");
  if (sh) {
    var s = load("kodesh-shira", { days: [], at: "" });
    var grid = document.getElementById("sg-40");
    var info = document.getElementById("sg-40-out");
    var mark = document.getElementById("sg-mark");
    var streak = function () {
      // ספירה רצופה שמסתיימת היום או אתמול
      var d = new Date(), n = 0;
      if (s.days.indexOf(dayKey(d)) < 0) d.setDate(d.getDate() - 1);
      while (s.days.indexOf(dayKey(d)) >= 0) { n++; d.setDate(d.getDate() - 1); }
      return n;
    };
    var show = function () {
      var n = Math.min(streak(), 40), is = s.days.indexOf(dayKey(new Date())) >= 0;
      grid.innerHTML = "";
      for (var i = 1; i <= 40; i++) {
        var c = document.createElement("span");
        c.textContent = i;
        if (i <= n) c.className = "on";
        grid.appendChild(c);
      }
      info.textContent = n >= 40 ? "✓ Vous avez terminé 40 jours d’affilée" : n ? "Série de " + (n === 1 ? "un jour" : n + " jours") + " sur 40" : "Vous n’avez pas encore commencé. Après la lecture, appuyez sur le bouton.";
      mark.textContent = is ? "✓ Lu aujourd’hui (annuler)" : "J’ai lu aujourd’hui";
      mark.setAttribute("aria-pressed", is ? "true" : "false");
    };
    mark.addEventListener("click", function () {
      var k = dayKey(new Date()), i = s.days.indexOf(k);
      if (i >= 0) s.days.splice(i, 1); else s.days.push(k);
      s.days = s.days.slice(-60);
      save("kodesh-shira", s); show(); used("perek-shira", "add");
    });
    document.getElementById("sg-40-reset").addEventListener("click", function () {
      if (!s.days.length || window.confirm("Réinitialiser le suivi ?")) { s.days = []; save("kodesh-shira", s); show(); }
    });
    show();

    // הפרק של היום: ראשון–שישי פרק אחד ביום
    var wd = new Date().getDay();
    var td = document.getElementById("sg-today");
    if (wd <= 5) { td.setAttribute("href", "#p" + (wd + 1)); td.textContent = "Le chapitre du jour : chapitre " + ["1", "2", "3", "4", "5", "6"][wd]; }

    var items = [].slice.call(document.querySelectorAll("#kr-paper .sg-line"));
    var resume = document.getElementById("sg-resume");
    var setAt = function () {
      items.forEach(function (el) { el.classList.toggle("at", el.id === s.at); });
      resume.hidden = !s.at;
    };
    items.forEach(function (el) {
      el.addEventListener("click", function () { s.at = s.at === el.id ? "" : el.id; save("kodesh-shira", s); setAt(); });
    });
    resume.addEventListener("click", function () {
      var el = document.getElementById(s.at);
      if (el) el.scrollIntoView({ block: "center" });
    });
    setAt();
  }
})();
