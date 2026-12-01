/* על הניסים: החג נבחר לבד לפי הלוח העברי של הדפדפן, והיום מתחלף בשקיעה.
   לבדיקה: ?d=2026-12-04 (ו-&e=1 לאחרי השקיעה). */
(function () {
  var paper = document.getElementById("kr-paper");
  if (!paper) return;
  var btns = document.querySelectorAll("[data-set-hol]");
  var NAMES = { ch: "חנוכה", pu: "פורים" };
  var GEM = "א ב ג ד ה ו ז ח ט י יא יב יג יד טו טז יז יח יט כ כא כב כג כד כה כו כז כח כט ל".split(" ");
  var ORD = "ראשון שני שלישי רביעי חמישי שישי שביעי שמיני".split(" ");
  var DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];
  var MONTHS = { Tishri: "תשרי", Heshvan: "חשוון", Kislev: "כסלו", Tevet: "טבת", Shevat: "שבט", Adar: "אדר", "Adar I": "אדר א'", "Adar II": "אדר ב'", Nisan: "ניסן", Iyar: "אייר", Sivan: "סיוון", Tamuz: "תמוז", Av: "אב", Elul: "אלול" };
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
    if (c) return { h: "ch", text: "היום היום ה" + ORD[c - 1] + " של חנוכה: אומרים על הניסים בתפילה ובברכת המזון." };
    var h = heb(d);
    if (isAdarPurim(h.month) && h.day === 14) return { h: "pu", text: "היום פורים (י\"ד באדר): אומרים על הניסים. בירושלים אומרים מחר, בט\"ו." };
    if (isAdarPurim(h.month) && h.day === 15) return { h: "pu", text: "היום שושן פורים: בירושלים אומרים על הניסים. במקומות שחגגו אתמול לא אומרים." };
    for (var i = 1; i < 420; i++) {
      var x = add(d, i), hx = heb(x);
      var next = (hx.month === "Kislev" && hx.day === 25) ? "ch" : (isAdarPurim(hx.month) && hx.day === 14) ? "pu" : "";
      if (next) {
        var t = i === 1 ? (next === "ch" ? "חנוכה מתחיל הלילה: מערבית אומרים על הניסים." : "פורים מתחיל הלילה: מערבית אומרים על הניסים.")
          : NAMES[next] + " בעוד " + i + " ימים. היום עוד לא אומרים על הניסים.";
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
    document.getElementById("hn-date").textContent = "יום " + DAYS[d.getDay()] + ", " + GEM[h.day - 1] + " ב" + (MONTHS[h.month] || h.month) + (eve.checked ? " (אחרי השקיעה)" : "");
    document.getElementById("hn-msg").textContent = s ? s.text : "";
    if (s) setHol(s.h);
    box.hidden = false;
  }
  eve.addEventListener("change", show);
  show();
})();
