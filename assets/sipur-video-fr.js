/* סרטון הסיפור בדף הפרשה: שליחה בווטסאפ עם הקובץ עצמו, הורדה, ומדידה */
(function () {
  var box = document.querySelector('[data-video]');
  if (!box) return;
  var url = box.getAttribute('data-video'), name = url.split('/').pop().split('?')[0];
  var send = box.querySelector('[data-send]'), down = box.querySelector('a[download]');
  var file = null, loading = null, label = send.textContent;
  function ga(n) { try { if (window.gtag) gtag('event', n, { page: location.pathname }); } catch (e) {} }
  var can = false;
  try { can = !!(navigator.canShare && navigator.canShare({ files: [new File([''], name, { type: 'video/mp4' })] })); } catch (e) {}
  function load() {
    if (!loading) loading = fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
      .then(function (b) { file = new File([b], name, { type: 'video/mp4' }); })
      .catch(function (e) { loading = null; throw e; });
    return loading;
  }
  function fallback() { location.href = send.href; }
  if (down) down.addEventListener('click', function () { ga('video_download'); });
  send.addEventListener('click', function (e) {
    ga('video_share');
    if (!can) return;
    e.preventDefault();
    if (file) {
      navigator.share({ files: [file], text: send.getAttribute('data-send') }).then(
        function () { send.textContent = label; },
        function (err) { if (err && err.name !== 'AbortError') fallback(); });
      return;
    }
    send.textContent = 'Préparation de la vidéo…';
    load().then(function () { send.textContent = 'Prêt ! Appuyez ici pour envoyer'; }, fallback);
  });
  var c = navigator.connection;
  if (can && !(c && (c.saveData || /2g|3g/.test(c.effectiveType || '')))) {
    var go = function () { setTimeout(function () { load().catch(function () {}); }, 2500); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  }
})();
