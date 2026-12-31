/* חלון קטן בדף התמלול: אולפן ההקלטות והקריוקי. אחרי כ-5 שניות, פעם ב-7 ימים, לא בזמן הקלטה או תמלול. */
(function () {
  var KEY = 'kl_shir_pop', WEEK = 7 * 24 * 60 * 60 * 1000;
  var last = 0;
  try { last = +localStorage.getItem(KEY) || 0; } catch (e) { return; }
  if (Date.now() - last < WEEK) return;

  function busy() {
    var rec = document.getElementById('tl-rec'), st = document.getElementById('tl-status'), multi = document.getElementById('tl-multi'), file = document.getElementById('tl-file');
    return (rec && rec.classList.contains('on')) || (st && !st.hidden) || (multi && !multi.hidden) || (file && file.files && file.files.length);
  }
  function track(what) { if (window.gtag) window.gtag('event', 'shir_pop', { what: what }); }

  setTimeout(function () {
    if (busy() || document.hidden) return;
    try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
    var box = document.createElement('aside');
    box.className = 'no-app no-print';
    box.setAttribute('aria-label', 'Studio d’enregistrement et de karaoké');
    box.style.cssText = 'position:fixed;z-index:60;bottom:12px;inset-inline-start:12px;width:min(20rem,calc(100vw - 24px));box-sizing:border-box;padding:1rem;border-radius:16px;background:#14213d;border:2px solid #e8b84b;box-shadow:0 10px 30px rgba(0,0,0,.45);color:#fff;text-align:center';
    box.innerHTML =
      '<button type="button" aria-label="Fermer" style="position:absolute;top:2px;inset-inline-end:4px;width:44px;height:44px;border:0;background:none;color:#fff;font-size:1.5rem;cursor:pointer">×</button>' +
      '<p style="margin:0 2rem .2rem;font-weight:700;font-size:1.15rem;color:#fff">🎤 Vous voulez aussi chanter ? Karaoké gratuit</p>' +
      '<p style="margin:0 0 .7rem;font-size:.95rem;color:#dfe6f5">Enregistrez au studio ou choisissez une chanson, directement sur le site</p>' +
      '<a class="btn btn-gold btn-block" data-mv="pop_ulpan" href="/kelim/shir/ulpan/">⏺ Vers le studio d’enregistrement</a>' +
      '<a class="btn btn-line btn-block" data-mv="pop_karaoke" href="/kelim/shir/ulpan/#ul-find" style="margin-top:.5rem;color:#fff;background:transparent;border:2px solid #e8b84b">🔎 Choisir une chanson karaoké</a>';
    box.addEventListener('click', function (e) {
      var link = e.target.closest('a[data-mv]');
      if (link) track(link.getAttribute('data-mv'));
      if (e.target.closest('button')) { track('close'); box.remove(); }
    });
    document.body.appendChild(box);
    track('show');
    var rec = document.getElementById('tl-rec'), file = document.getElementById('tl-file');
    if (rec) rec.addEventListener('click', function () { box.remove(); });
    if (file) file.addEventListener('change', function () { box.remove(); });
  }, 5000);
})();
