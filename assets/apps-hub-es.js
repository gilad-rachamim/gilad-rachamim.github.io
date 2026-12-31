/* דף האפליקציות: סינון לפי תחום, ומסך לכל אפליקציה (#app-slug) עם הקודמת/הבאה והחלקה. */
(function () {
  var box = document.getElementById('ap-data'), dlg = document.getElementById('ap-screen');
  if (!box) return;
  var apps = JSON.parse(box.textContent), cur = -1, pushed = false, opener = null;
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (id) { return document.getElementById(id); };
  var all = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  function apply(c) {
    all('.ap-filters button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === c)); });
    all('.ap-grid [data-cat], .ap-strip-shots [data-cat]').forEach(function (el) { el.hidden = c !== 'all' && el.getAttribute('data-cat') !== c; });
    ['live', 'soon'].forEach(function (id) { var s = $(id); if (s) s.hidden = !s.querySelector('.ap-card:not([hidden])'); });
    $('ap-status').textContent = 'Mostrando ' + all('.ap-grid .ap-card:not([hidden])').length + ' aplicaciones';
  }
  all('.ap-filters button').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-filter');
      if (document.startViewTransition && !calm.matches) document.startViewTransition(function () { apply(c); });
      else apply(c);
      if (window.gtag) gtag('event', 'app_filter', { category: c });
    });
  });

  if (!dlg || !dlg.showModal) return;
  function find(slug) { for (var i = 0; i < apps.length; i++) if (apps[i].s === slug) return i; return -1; }
  function fill(i, dir) {
    var a = apps[i]; cur = i;
    dlg.style.setProperty('--ap', a.c);
    var ic = $('ap-s-icon'); ic.src = '/assets/apps/icon-' + a.s + '-192.webp'; ic.alt = 'Ícono de la aplicación: ' + a.n;
    $('ap-s-name').textContent = a.n;
    $('ap-s-line').textContent = a.l;
    $('ap-s-tags').textContent = '';
    a.t.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; $('ap-s-tags').appendChild(li); });
    var m = $('ap-s-main');
    m.removeAttribute('data-app-dl'); m.removeAttribute('data-mv');
    m.hidden = !(a.dl || a.join);
    if (a.dl) { m.href = a.dl; m.textContent = '▶ Disponible en Google Play'; m.setAttribute('data-app-dl', a.s); m.setAttribute('data-mv', 'app_' + a.s + '_screen'); }
    else if (a.join) { m.href = a.join; m.textContent = 'Únase como probador'; m.setAttribute('data-mv', 'apps_join'); }
    var sh = $('ap-s-shot'); sh.hidden = !a.shot;
    if (a.shot) { sh.src = '/assets/apps/shot-' + a.s + '.webp'; sh.alt = 'Captura de pantalla de la aplicación ' + a.n; }
    $('ap-s-about').textContent = a.a;
    $('ap-s-note').textContent = a.note; $('ap-s-note').hidden = !a.note;
    var site = $('ap-s-site'); site.hidden = !a.site; if (a.site) site.href = a.site;
    $('ap-s-count').textContent = (i + 1) + ' de ' + apps.length;
    $('ap-s-prev').textContent = apps[(i + apps.length - 1) % apps.length].n;
    $('ap-s-next').textContent = apps[(i + 1) % apps.length].n;
    var body = $('ap-s-body'); body.scrollTop = 0; body.className = 'ap-s-body';
    if (dir) { void body.offsetWidth; body.classList.add(dir > 0 ? 'from-next' : 'from-prev'); }
    if (window.gtag) gtag('event', 'app_screen', { app: a.s });
  }
  function step(d) {
    var i = (cur + d + apps.length) % apps.length;
    fill(i, d);
    history.replaceState(history.state, '', '#app-' + apps[i].s);
  }
  function sync() {
    var m = /^#app-([a-z0-9_]+)$/.exec(location.hash), i = m ? find(m[1]) : -1;
    if (i < 0) { if (dlg.open) dlg.close(); return; }
    if (dlg.open && i === cur) return;
    fill(i, 0);
    if (!dlg.open) { dlg.showModal(); $('ap-s-name').focus(); }
  }
  function close() {
    if (pushed) { pushed = false; history.back(); return; }
    history.replaceState(null, '', location.pathname + location.search);
    dlg.close();
  }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-app-open]');
    if (o && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault(); opener = o; pushed = true;
      history.pushState(null, '', '#app-' + o.getAttribute('data-app-open'));
      sync(); return;
    }
    var b = e.target.closest('[data-ap]');
    if (!b) return;
    var act = b.getAttribute('data-ap');
    if (act === 'close') close(); else step(act === 'next' ? 1 : -1);
  });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  dlg.addEventListener('close', function () { pushed = false; 
    /* Esc פעמיים סוגר בלי לעבור דרך close(): מנקים את הכתובת */
    if (/^#app-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    if (opener) { opener.focus({ preventScroll: true }); opener = null; } });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(-1); }
  });
  var x0 = null, y0 = 0;
  dlg.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    /* ימין לשמאל: הבאה נמצאת משמאל, ולכן גוררים ימינה */
    if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx > 0 ? 1 : -1);
  }, { passive: true });
  addEventListener('popstate', function () { pushed = false; sync(); });
  addEventListener('hashchange', sync);
  sync();
})();
