/* הטמעת יוטיוב עצלה (25.11.2026): התמונה נטענת מיד, ה-iframe רק בלחיצה (youtube-nocookie). פרקים (1.12.2026): לחיצה קופצת לשנייה בסרטון.
   מדידה: GA4 video_play, video_chapter */
(function () {
  'use strict';
  var L10N = function (d) { return d[(document.documentElement.getAttribute('lang') || 'he').slice(0, 2)] || d.he; };
  function track(name, box, sec) {
    try { if (window.gtag) window.gtag('event', name, { video_id: box.getAttribute('data-id'), video_title: box.getAttribute('data-title'), video_provider: 'youtube', video_second: sec, page_path: location.pathname }); } catch (x) { /* בלי מדידה */ }
  }
  function play(box, sec) {
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + box.getAttribute('data-id') + '?autoplay=1&rel=0&hl=es-419' + (sec ? '&start=' + sec : '');
    f.title = box.getAttribute('data-title') || L10N({ he: 'Vídeo', es: 'Vídeo' });
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    box.innerHTML = ''; box.appendChild(f);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.yte-play');
    if (b) { var box = b.closest('.yte'); play(box, 0); track('video_play', box, 0); return; }
    var c = e.target.closest('a[data-yt-sec]');
    if (!c) return;
    var t = document.querySelector('.yte[data-id="' + c.getAttribute('data-yt-id') + '"]');
    if (!t) return;
    e.preventDefault();
    var sec = parseInt(c.getAttribute('data-yt-sec'), 10) || 0;
    play(t, sec); t.scrollIntoView({ behavior: 'smooth', block: 'center' }); track('video_chapter', t, sec);
  });
})();
