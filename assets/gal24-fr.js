(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function track(n) { try { if (window.gtag) window.gtag("event", "tool_use", { tool_name: n }); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function save(name, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  /* ---------- מועדי פסיכומטרי: ספירה לאחור ויומן ---------- */
  function moadim(root) {
    function day(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
    var today = new Date(); today.setHours(0, 0, 0, 0);
    function left(s) { return Math.round((day(s) - today) / 86400000); }
    function words(n) { return n === 0 ? "aujourd’hui" : n === 1 ? "demain" : "dans " + n + " jours"; }
    var items = $$("[data-exam]", root), next = null, reg = null;
    items.forEach(function (el) {
      var start = el.getAttribute("data-exam"), end = el.getAttribute("data-end") || start, dl = el.getAttribute("data-reg");
      var out = $("[data-left]", el);
      if (left(end) < 0) { el.className += " g24-past"; out.textContent = "Session passée"; return; }
      out.textContent = "Examen " + words(Math.max(0, left(start))) + (left(dl) >= 0 ? " · Les inscriptions ferment " + words(left(dl)) : " · Inscriptions closes");
      if (!next) next = el;
      if (!reg && left(dl) >= 0) reg = el;
    });
    var box = $("[data-next]", root);
    if (next) {
      var t = '<p class="g17-big">Prochaine session : ' + esc(next.getAttribute("data-name")) + " · " + words(Math.max(0, left(next.getAttribute("data-exam")))) + "</p>";
      if (reg) t += "<p>Prochaine clôture d’inscription : session " + esc(reg.getAttribute("data-name")) + ", " + words(left(reg.getAttribute("data-reg"))) + " (" + esc(reg.getAttribute("data-regtxt")) + ").</p>";
      box.innerHTML = t;
    } else box.innerHTML = "<p>Toutes les sessions du tableau sont passées. Consultez le nouveau calendrier sur le site du Centre national.</p>";
    function compact(s, plus) { var d = day(s); d.setDate(d.getDate() + (plus || 0)); return ymd(d).replace(/-/g, ""); }
    function events(el) {
      var n = el.getAttribute("data-name");
      return [
        { t: "Test psychométrique – session " + n, a: compact(el.getAttribute("data-exam")), b: compact(el.getAttribute("data-end") || el.getAttribute("data-exam"), 1), id: "exam" },
        { t: "Fin des inscriptions au psychométrique – session " + n, a: compact(el.getAttribute("data-reg")), b: compact(el.getAttribute("data-reg"), 1), id: "reg" }
      ];
    }
    var note = "Dates selon le calendrier des examens du Centre national. À vérifier sur https://www.nite.org.il/test-dates-and-prices/ . Source : https://hakelim.com/limudim/psychometri/moadim/";
    items.forEach(function (el) {
      if (/g24-past/.test(el.className)) { var bb = $("[data-btns]", el); if (bb) bb.remove(); return; }
      var g = $("[data-gcal]", el), ev = events(el)[0];
      g.href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(ev.t) + "&dates=" + ev.a + "/" + ev.b + "&details=" + encodeURIComponent(note);
      g.addEventListener("click", function () { track("psy_moadim_gcal"); });
      $("[data-ics]", el).addEventListener("click", function () {
        var stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
        var l = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//hakelim.com//psychometri//HE"];
        events(el).forEach(function (e) {
          l.push("BEGIN:VEVENT", "UID:" + e.id + "-" + e.a + "@hakelim.com", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + e.a, "DTEND;VALUE=DATE:" + e.b, "SUMMARY:" + e.t, "DESCRIPTION:" + note.replace(/,/g, "\\,"),
            "BEGIN:VALARM", "TRIGGER:-P7D", "ACTION:DISPLAY", "DESCRIPTION:" + e.t, "END:VALARM", "END:VEVENT");
        });
        l.push("END:VCALENDAR");
        save("psychometri-" + compact(el.getAttribute("data-exam")) + ".ics", l.join("\r\n"), "text/calendar;charset=utf-8");
        track("psy_moadim_ics");
      });
    });
  }

  /* ---------- דף נוסחאות: בדיקה עצמית והדפסה ---------- */
  function nusch(root) {
    var quiz = $("[data-quiz]", root), sheet = $("[data-sheet]", root);
    quiz.addEventListener("click", function () {
      var on = sheet.classList.toggle("g24-hide");
      quiz.textContent = on ? "Afficher toutes les formules" : "Auto-test : masquer les formules";
      quiz.setAttribute("aria-pressed", on);
      $$(".g24-show", sheet).forEach(function (x) { x.classList.remove("g24-show"); });
      track("psy_nuschaot_quiz");
    });
    function reveal(t) { var c = t.closest(".g24-card"); if (c && sheet.classList.contains("g24-hide")) c.classList.toggle("g24-show"); }
    sheet.addEventListener("click", function (e) { reveal(e.target); });
    sheet.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { if (sheet.classList.contains("g24-hide")) e.preventDefault(); reveal(e.target); } });
    $("[data-print]", root).addEventListener("click", function () {
      if (sheet.classList.contains("g24-hide")) quiz.click();
      track("psy_nuschaot_print"); window.print();
    });
  }

  /* ---------- שעון נוכחות ---------- */
  var KEY = "gal24_shaon", DAYS = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Chabbat"];
  function shaon(root) {
    var emp = $("[data-emp]", root), now = $("[data-now]", root), punch = $("[data-punch]", root), state = $("[data-state]", root),
      month = $("[data-month]", root), list = $("[data-list]", root), sum = $("[data-sum]", root), msg = $("[data-msg]", root),
      fd = $("[data-fd]", root), fi = $("[data-fi]", root), fo = $("[data-fo]", root), fn = $("[data-fn]", root), fs = $("[data-fsave]", root);
    var D = load(), editing = null, last = 0;
    function fresh() { return { emps: ["Moi"], cur: "Moi", recs: [] }; }
    function clean(d) {
      if (!d || !Array.isArray(d.emps) || !Array.isArray(d.recs)) return null;
      var emps = d.emps.filter(function (x) { return typeof x === "string" && x; });
      if (!emps.length) return null;
      var recs = d.recs.filter(function (r) { return r && typeof r.e === "string" && isFinite(r.in) && (r.out === null || isFinite(r.out)); })
        .map(function (r, i) { return { id: String(r.id || ("r" + i)), e: r.e, in: +r.in, out: r.out === null ? null : +r.out, note: String(r.note || "") }; });
      return { emps: emps, cur: emps.indexOf(d.cur) >= 0 ? d.cur : emps[0], recs: recs };
    }
    function load() { try { return clean(JSON.parse(localStorage.getItem(KEY))) || fresh(); } catch (e) { return fresh(); } }
    function store() {
      try { localStorage.setItem(KEY, JSON.stringify(D)); }
      catch (e) { say("Le navigateur ne permet pas d’enregistrer (peut-être en navigation privée). Les données seront effacées à la fermeture de la page.", true); }
    }
    function say(t, bad) { msg.textContent = t; msg.className = "g17-out " + (bad ? "g17-bad" : "g17-yes"); msg.hidden = false; }
    function hm(ms) { var m = Math.floor(ms / 60000); return Math.floor(m / 60) + ":" + pad(m % 60); }
    function clock(t) { var d = new Date(t); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
    function open() { return D.recs.filter(function (r) { return r.e === D.cur && r.out === null; })[0]; }
    function newId() { return "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
    function rows() {
      return D.recs.filter(function (r) { return r.e === D.cur && ymd(new Date(r.in)).slice(0, 7) === month.value; })
        .sort(function (a, b) { return a.in - b.in; });
    }
    function totals(rs) {
      var total = 0, days = {};
      rs.forEach(function (r) { if (r.out !== null) { total += r.out - r.in; days[ymd(new Date(r.in))] = 1; } });
      return { total: total, days: Object.keys(days).length };
    }
    function tick() {
      var d = new Date(), o = open();
      now.textContent = pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
      if (o) {
        state.textContent = "Au travail depuis " + clock(o.in) + (ymd(new Date(o.in)) !== ymd(d) ? " (" + ymd(new Date(o.in)).split("-").reverse().join(".") + ")" : "") + " · Temps écoulé " + hm(Date.now() - o.in) +
          (Date.now() - o.in > 16 * 3600000 ? " · Vous avez peut-être oublié de pointer la sortie. Corrigez dans le tableau." : "");
      } else state.textContent = "Pas au travail en ce moment.";
    }
    function draw() {
      emp.innerHTML = D.emps.map(function (n) { return "<option" + (n === D.cur ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("");
      var o = open();
      punch.textContent = o ? "⏹ Pointer la sortie" : "▶ Pointer l’entrée";
      punch.className = "g24-punch" + (o ? " g24-out" : "");
      var rs = rows(), t = totals(rs);
      list.innerHTML = rs.length ? rs.map(function (r) {
        var d = new Date(r.in);
        return "<tr><td>" + d.getDate() + "." + (d.getMonth() + 1) + "</td><td>" + DAYS[d.getDay()] + "</td><td>" + clock(r.in) + "</td><td>" + (r.out === null ? "–" : clock(r.out)) + "</td><td>" + (r.out === null ? "En cours" : hm(r.out - r.in)) + "</td><td>" + esc(r.note) + '</td><td class="g24-act"><button type="button" data-edit="' + esc(r.id) + '" aria-label="Modifier">✏️</button> <button type="button" data-del="' + esc(r.id) + '" aria-label="Supprimer">🗑</button></td></tr>';
      }).join("") : '<tr><td colspan="7">Aucun pointage ce mois-ci.</td></tr>';
      sum.innerHTML = "<p class=\"g17-big\">Total du mois : " + hm(t.total) + " heures</p><p>" + esc(D.cur) + " · " + t.days + " jours de travail · " + (t.total / 3600000).toFixed(2) + " heures en décimal" + (t.days ? " · moyenne par jour " + hm(t.total / t.days) : "") + "</p>";
      tick();
    }
    punch.addEventListener("click", function () {
      if (Date.now() - last < 1500) return;
      last = Date.now();
      var o = open(), t = new Date(); t.setSeconds(0, 0);
      if (o) { o.out = Math.max(o.in, t.getTime()); say(D.cur + " : sortie enregistrée à " + clock(o.out) + " (" + hm(o.out - o.in) + " heures)"); }
      else { D.recs.push({ id: newId(), e: D.cur, in: t.getTime(), out: null, note: "" }); say(D.cur + " : entrée enregistrée à " + clock(t)); }
      month.value = ymd(new Date(o ? o.in : t)).slice(0, 7);
      store(); draw(); track("shaon_punch");
    });
    emp.addEventListener("change", function () { D.cur = emp.value; reset(); store(); msg.hidden = true; draw(); });
    month.addEventListener("change", draw);
    $("[data-addemp]", root).addEventListener("click", function () {
      var el = $("[data-newemp]", root), n = el.value.trim().slice(0, 30);
      if (!n) return say("Saisissez le nom de l’employé.", true);
      if (D.emps.indexOf(n) < 0) D.emps.push(n);
      D.cur = n; el.value = ""; store(); draw(); say("Ajouté : " + n);
    });
    $("[data-delemp]", root).addEventListener("click", function () {
      if (D.emps.length < 2) return say("Il faut garder au moins un nom.", true);
      if (!window.confirm("Supprimer " + D.cur + " et tous ses pointages ?")) return;
      D.recs = D.recs.filter(function (r) { return r.e !== D.cur; });
      D.emps = D.emps.filter(function (n) { return n !== D.cur; });
      D.cur = D.emps[0]; store(); draw();
    });
    function reset() { editing = null; fs.textContent = "Ajouter un pointage"; fi.value = ""; fo.value = ""; fn.value = ""; }
    fs.addEventListener("click", function () {
      if (!fd.value || !fi.value) return say("Saisissez la date et l’heure d’entrée.", true);
      var a = new Date(fd.value + "T" + fi.value).getTime(), b = null;
      if (fo.value) { b = new Date(fd.value + "T" + fo.value); if (b.getTime() < a) b.setDate(b.getDate() + 1); b = b.getTime(); }
      var r = editing && D.recs.filter(function (x) { return x.id === editing; })[0];
      if (b === null && D.recs.some(function (x) { return x.e === D.cur && x.out === null && x !== r; })) return say("Une entrée est déjà ouverte. Saisissez une heure de sortie.", true);
      if (!r) { r = { id: newId(), e: D.cur }; D.recs.push(r); }
      r.in = a; r.out = b; r.note = fn.value.trim().slice(0, 60);
      month.value = fd.value.slice(0, 7);
      reset(); store(); draw(); say("Enregistré."); track("shaon_manual");
    });
    list.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var id = b.getAttribute("data-edit") || b.getAttribute("data-del");
      var r = D.recs.filter(function (x) { return x.id === id; })[0]; if (!r) return;
      if (b.hasAttribute("data-del")) {
        if (!window.confirm("Supprimer ce pointage ?")) return;
        D.recs.splice(D.recs.indexOf(r), 1); reset(); store(); draw(); return;
      }
      editing = id; fd.value = ymd(new Date(r.in)); fi.value = clock(r.in); fo.value = r.out === null ? "" : clock(r.out); fn.value = r.note;
      fs.textContent = "Enregistrer la modification"; fi.focus();
    });
    function cell(v) { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    $("[data-csv]", root).addEventListener("click", function () {
      var rs = rows(); if (!rs.length) return say("Rien à exporter pour ce mois.", true);
      var l = [["Nom", "Date", "Jour", "Entrée", "Sortie", "Heures", "Heures en décimal", "Remarque"]];
      rs.forEach(function (r) {
        var d = new Date(r.in), len = r.out === null ? null : r.out - r.in;
        l.push([r.e, d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear(), DAYS[d.getDay()], clock(r.in), r.out === null ? "" : clock(r.out), len === null ? "" : hm(len), len === null ? "" : (len / 3600000).toFixed(2), r.note]);
      });
      var t = totals(rs);
      l.push(["Total", "", "", "", "", hm(t.total), (t.total / 3600000).toFixed(2), ""]);
      save("nochechut-" + month.value + ".csv", "﻿" + l.map(function (r) { return r.map(cell).join(","); }).join("\r\n"), "text/csv;charset=utf-8");
      track("shaon_csv");
    });
    $("[data-print]", root).addEventListener("click", function () { track("shaon_print"); window.print(); });
    $("[data-backup]", root).addEventListener("click", function () { save("shaon-nochechut-" + ymd(new Date()) + ".json", JSON.stringify(D), "application/json"); });
    $("[data-restore]", root).addEventListener("change", function () {
      var f = this.files[0], input = this; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var d = null; try { d = clean(JSON.parse(rd.result)); } catch (e) {}
        input.value = "";
        if (!d) return say("Ce fichier n’est pas une sauvegarde du pointeur.", true);
        if (D.recs.length && !window.confirm("La sauvegarde remplacera tous les pointages existants. Continuer ?")) return;
        D = d; store(); reset(); draw(); say("Restauré : " + D.recs.length + " pointages.");
      };
      rd.readAsText(f);
    });
    window.addEventListener("storage", function (e) { if (e.key === KEY) { D = load(); draw(); } });
    month.value = ymd(new Date()).slice(0, 7);
    fd.value = ymd(new Date());
    draw();
    setInterval(tick, 1000);
  }

  var K = { moadim: moadim, nusch: nusch, shaon: shaon };
  $$("[data-g24]").forEach(function (el) { var f = K[el.getAttribute("data-g24")]; if (f) f(el); });
})();
