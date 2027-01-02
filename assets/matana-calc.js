// מחשבון מנה קטן בדף המתנה לעסקים (29.11.2026). אותו חישוב כמו assets/esek-tmchur.js. הכול בדפדפן, בלי שמירה ובלי שליחה.
(function () {
  var box = document.getElementById('mana');
  if (!box) return;
  var $ = function (id) { return document.getElementById(id); };
  var waste = +box.getAttribute('data-waste'), target = +box.getAttribute('data-target'), vat = +box.getAttribute('data-vat');
  var utm = new URLSearchParams(location.search).get('utm_content') || '', sent = false;
  function ga(name) { try { if (window.gtag) gtag('event', name, { page: 'esek', utm_content: utm }); } catch (e) {} }
  function num(id) { var n = parseFloat(String($(id).value).replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(n) ? n : 0; }
  function money(n) { var v = Math.round(n * 100) / 100; return v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' ₪'; }
  function calc() {
    var sum = num('mc-main') + num('mc-rest') + num('mc-pack'), price = num('mc-price'), qty = num('mc-qty');
    var cost = sum * (1 + waste / 100), sugg = Math.ceil(cost / (target / 100) * (1 + vat / 100));
    var now = $('mc-now'), month = $('mc-month');
    $('mc-cost').textContent = sum > 0 ? money(cost) : '–';
    $('mc-sugg').textContent = sum > 0 ? sugg + ' ₪' : '–';
    now.hidden = !(sum > 0 && price > 0);
    month.hidden = now.hidden || !(qty > 0);
    if (now.hidden) return;
    var ex = price / (1 + vat / 100), prof = ex - cost;
    now.innerHTML = 'במחיר שלכם: ' + (prof < 0 ? 'הפסד' : 'רווח') + ' <b>' + money(Math.abs(prof)) + '</b> למנה, חומרי גלם <b>' + (Math.round(cost / ex * 1000) / 10) + '%</b>';
    var m = Math.round(prof * qty), mr = Math.round((sugg / (1 + vat / 100) - cost) * qty);
    month.innerHTML = (m < 0 ? 'הפסד' : 'רווח') + ' בחודש: <b>' + money(Math.abs(m)) + '</b>. במחיר המומלץ: <b>' + money(mr) + '</b>';
  }
  box.addEventListener('input', function () { calc(); if (!sent) { sent = true; ga('matana_calc_use'); } });
  box.addEventListener('focusin', function (e) { if (e.target.tagName === 'INPUT') { document.body.classList.add('mc-typing'); e.target.select(); } });
  box.addEventListener('focusout', function () { document.body.classList.remove('mc-typing'); });
  $('mc-cta').addEventListener('click', function () { ga('matana_calc_cta'); });
  calc(); // אם הדפדפן שחזר ערכים (חזרה אחורה), התוצאה תואמת אותם
})();
