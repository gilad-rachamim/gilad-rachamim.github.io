/* דף התודה /matana/parasha/toda/: העתקת המספר ומדידת לחיצות (הורדה, הקדשה, PayPal) */
(function () {
  function ga(n) { try { if (window.gtag) gtag('event', n, { page: 'parasha' }); } catch (e) {} }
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
