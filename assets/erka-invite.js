/* הרשמה לערכת שולחן השבת בדפי תודה (26.12.2026). אותם שדות כמו בדף /matana/parasha/. */
(function () {
  var URL_ = "https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec";
  try { if (localStorage.getItem("hk-erka-in")) return; } catch (e) {}
  var host = document.querySelector("main") || document.body;
  var box = document.createElement("section");
  box.className = "no-print";
  box.dir = "rtl";
  box.style.cssText = "box-sizing:border-box;max-width:30rem;margin:1.5rem auto;padding:1.1rem;border:3px solid #ffc21a;border-radius:16px;background:#001a5c;color:#fff;text-align:center";
  box.innerHTML = '<h2 style="margin:0 0 .4rem;color:#fff;font-size:1.35rem">🕯️ קבלו ערכה לשולחן השבת, בכל יום חמישי</h2>' +
    '<p style="margin:0 0 .8rem;color:#fff">10 דברי תורה של דקה, חידון לילדים ושאלה שפותחת שיחה. בחינם.</p>' +
    '<form style="display:flex;flex-direction:column;gap:.6rem;text-align:right">' +
    '<input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none">' +
    '<input type="email" name="email" required autocomplete="email" placeholder="המייל שלכם" aria-label="מייל" dir="ltr" style="font:inherit;font-size:1.1rem;min-height:52px;box-sizing:border-box;width:100%;padding:.4rem .8rem;border-radius:12px;border:2px solid #8a98a8;background:#fff;color:#14202b;text-align:right">' +
    '<label style="display:flex;gap:.5rem;align-items:flex-start;font-size:.9rem;line-height:1.4;color:#fff"><input type="checkbox" name="מאשר/ת קבלת עדכונים" value="כן" required oninvalid="this.setCustomValidity(\'כדי לקבל את המתנה צריך לסמן את תיבת האישור\')" onchange="this.setCustomValidity(\'\')" style="width:24px;height:24px;flex:none;margin:0"><span>אני מאשר/ת לקבל במייל את המתנה וגם עדכונים והצעות (כולל פרסומות). אפשר להסיר בכל רגע.</span></label>' +
    '<button type="submit" style="font:inherit;font-weight:900;font-size:1.2rem;min-height:54px;border-radius:14px;cursor:pointer;background:#ffc21a;color:#14202b;border:0">שלחו לי את הערכה</button>' +
    '<p role="status" style="margin:0;color:#fff;font-weight:bold"></p></form>';
  host.appendChild(box);
  var f = box.querySelector("form");
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!f.reportValidity() || f.elements._honey.value) return;
    var fd = new FormData(f), q = new URLSearchParams(location.search), btn = f.querySelector("button"), msg = f.querySelector("[role=status]");
    fd.append("מקור", "מתנה: parasha");
    fd.append("_page", location.pathname);
    fd.append("ref", "erka-toda");
    ["utm_source", "utm_medium", "utm_campaign", "utm_content"].forEach(function (k) { if (q.get(k)) fd.append(k, q.get(k)); });
    btn.disabled = true; msg.textContent = "שולח…";
    /* 29.12.2026: לא מחכים לתשובת השרת (היא איטית ואטומה) - אחרי שנייה מציגים "נרשמתם"; כשל רשת עדיין מוצג */
    var sent = fetch(URL_, { method: "POST", body: fd, mode: "no-cors", keepalive: true });
    var shown = false, ok = function () {
      if (shown) return;
      shown = true;
      try { localStorage.setItem("hk-erka-in", String(Date.now())); } catch (x) {}
      if (window.gtag) gtag("event", "generate_lead", { page: "parasha", channel: "erka-toda" });
      btn.hidden = true;
      msg.textContent = "נרשמתם! הערכה בדרך למייל.";
    };
    var t = setTimeout(ok, 1000);
    sent.then(function () { clearTimeout(t); ok(); }, function () {
      clearTimeout(t); shown = true; btn.hidden = false; btn.disabled = false; msg.textContent = "לא נשלח, נסו שוב";
    });
  });
})();
