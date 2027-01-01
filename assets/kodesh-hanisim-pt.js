/* על הניסים: החג נבחר לבד לפי הלוח העברי של הדפדפן, והיום מתחלף בשקיעה.
   לבדיקה: ?d=2026-12-04 (ו-&e=1 לאחרי השקיעה). */
(function () {
  var paper = document.getElementById("kr-paper");
  if (!paper) return;
  var btns = document.querySelectorAll("[data-set-hol]");
  var NAMES = { ch: "Chanucá", pu: "Purim" };
  var GEM = "1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30".split(" ");
  var ORD = "primeiro segundo terceiro quarto quinto sexto sétimo oitavo".split(" ");
  var DAYS = ["Domingo", "Segunda-feira", "Terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "Shabat"];
  var MONTHS = { Tishri: "Tishrei", Heshvan: "Cheshvan", Kislev: "Kislev", Tevet: "Tevet", Shevat: "Shevat", Adar: "Adar", "Adar I": "Adar I", "Adar II": "Adar II", Nisan: "Nisan", Iyar: "Iyar", Sivan: "Sivan", Tamuz: "Tamuz", Av: "Av", Elul: "Elul" };
  function ev(n, p) { try { if (window.gtag) gtag("event", n, Object.assign({ tool: "al_hanisim" }, p || {})); } catch (e) {} }
  function setHol(h) {
    paper.setAttribute("data-holiday", h);
    btns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-set-hol") === h ? "true" : "false"); });
    document.getElementById("hn-hlabel").textContent = NAMES[h];
  }
  btns.forEach(function (b) {
    b.addEventListener("click", function () { setHol(b.getAttribute("data-set-hol")); ev("hanisim_holiday", { holiday: b.getAttribute("data-set-hol") }); });
  });
  var pr = document.getElementById("hn-print");
  if (pr) pr.addEventListener("click", function () { ev("hanisim_print"); window.print(); });

  var fmt;
  try { fmt = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long" }); } catch (e) { return; }
  function heb(d) {
    var o = {};
    fmt.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { day: parseInt(o.day, 10), month: o.month };
  }
  function add(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  // מספר הנר (1 עד 8) אם התאריך בחנוכה, אחרת 0
  function chanukaDay(d) {
    for (var k = 0; k < 8; k++) { var h = heb(add(d, -k)); if (h.month === "Kislev" && h.day === 25) return k + 1; }
    return 0;
  }
  function isAdarPurim(m) { return m === "Adar" || m === "Adar II"; }
  function status(d) {
    var c = chanukaDay(d);
    if (c) return { h: "ch", text: "Hoje é o " + ORD[c - 1] + " dia de Chanucá: diga Al HaNissim na Amidá e no Birchat Hamazon." };
    var h = heb(d);
    if (isAdarPurim(h.month) && h.day === 14) return { h: "pu", text: "Hoje é Purim (14 de Adar): diga Al HaNissim. Em Jerusalém, ele é dito amanhã, no dia 15." };
    if (isAdarPurim(h.month) && h.day === 15) return { h: "pu", text: "Hoje é Shushan Purim: em Jerusalém, diz-se Al HaNissim. Os locais que celebraram ontem não o dizem." };
    for (var i = 1; i < 420; i++) {
      var x = add(d, i), hx = heb(x);
      var next = (hx.month === "Kislev" && hx.day === 25) ? "ch" : (isAdarPurim(hx.month) && hx.day === 14) ? "pu" : "";
      if (next) {
        var t = i === 1 ? (next === "ch" ? "Chanucá começa hoje à noite: a partir do Arvit, diga Al HaNissim." : "Purim começa hoje à noite: a partir do Arvit, diga Al HaNissim.")
          : NAMES[next] + " em " + i + " dias. Al HaNissim ainda não é dito hoje.";
        return { h: next, text: t };
      }
    }
    return null;
  }
  var q = new URLSearchParams(location.search), m = (q.get("d") || "").match(/^(\d{4})-(\d\d)-(\d\d)$/);
  var now = new Date();
  var base = m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  var mon = base.getMonth(), sunset = (mon >= 9 || mon <= 2) ? 17 : 19;
  var box = document.getElementById("hn-today"), eve = document.getElementById("hn-eve");
  eve.checked = m ? q.get("e") === "1" : now.getHours() >= sunset;
  function show() {
    var d = eve.checked ? add(base, 1) : base;
    var s = status(d), h = heb(d);
    document.getElementById("hn-date").textContent = "Dia " + DAYS[d.getDay()] + ", " + GEM[h.day - 1] + " em " + (MONTHS[h.month] || h.month) + (eve.checked ? " (após o pôr do sol)" : "");
    document.getElementById("hn-msg").textContent = s ? s.text : "";
    if (s) setHol(s.h);
    box.hidden = false;
  }
  eve.addEventListener("change", show);
  show();
})();
