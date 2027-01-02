/* דף התודה /matana/parasha/toda/: העתקת המספר ומדידת לחיצות (הורדה, הקדשה, PayPal) */
(function () {
  function ga(n) { try { if (window.gtag) gtag('event', n, { page: 'parasha' }); } catch (e) {} }
  try { localStorage.setItem('hk-erka-in', String(Date.now())); } catch (e) {}
  // הקדשת העלון ישר מדף התודה (25.12.2026): אותו מבנה שדות כמו בדף /kodesh/parasha/hakdasha/
  var f = document.getElementById('hk-form');
  if (f) {
    var g = function (n) { return f.querySelector('[name="' + n + '"]').value.trim(); };
    var prev = function () { document.getElementById('hk-prev').textContent = g('hkind') + ' ' + (g('who') || '…'); };
    f.addEventListener('input', prev); f.addEventListener('change', prev);
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!f.reportValidity() || g('_honey')) return;
      var fd = new FormData(), btn = f.querySelector('button[type=submit]');
      fd.append('שם', g('name')); fd.append('טלפון', g('phone'));
      fd.append('עיר', 'הקדשת שבוע · ' + g('week'));
      fd.append('מקור', 'כלים: הקדשת שבוע · ' + g('hkind') + ' ' + g('who') + ' · ' + g('week'));
      fd.append('_page', location.pathname);
      btn.disabled = true; btn.textContent = 'שולח…';
      ga('hakdasha_submit');
      try { if (window.fbq) window.fbq('track', 'Lead', { content_name: 'hakdasha' }); } catch (x) {}
      // 29.12.2026: לא מחכים לתשובת השרת האיטית; אחרי שנייה עוברים לתשלום, וכשל רשת עדיין מוצג
      var sent = fetch(f.getAttribute('action'), { method: 'POST', body: fd, mode: 'no-cors', keepalive: true });
      var shown = false, ok = function () {
        if (shown) return; shown = true;
        f.hidden = true; var p = document.getElementById('hk-pay'); p.hidden = false; p.focus(); p.scrollIntoView({ block: 'start', behavior: 'smooth' });
      };
      var t = setTimeout(ok, 1000);
      sent.then(function () { clearTimeout(t); ok(); }, function () {
        clearTimeout(t); shown = true; f.hidden = false; document.getElementById('hk-pay').hidden = true; btn.disabled = false; btn.textContent = 'לא נשלח, נסו שוב';
      });
    });
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var a = e.target.closest('[data-ev]');
    if (a) ga(a.getAttribute('data-ev'));
    var b = e.target.closest('button[data-copy]');
    if (!b) return;
    var n = b.getAttribute('data-copy'), done = function () { b.textContent = 'הועתק ✓'; };
    var fail = function () { b.textContent = 'לא הועתק. המספר: ' + n; };
    ga('donate_copy');
    var old = function () {
      var t = document.createElement('textarea'), ok = false; t.value = n; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); t.setSelectionRange(0, n.length);
      try { ok = document.execCommand('copy'); } catch (e2) {}
      t.remove(); if (ok) done(); else fail();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(n).then(done, old); else old();
  });
})();
