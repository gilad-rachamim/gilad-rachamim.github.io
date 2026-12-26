/* העיצוב המאושר לדפי הכלים: פס התקדמות, הטיית תלת-ממד, נחיתת כרטיסים, דפדוף עם עומק. */
(function () {
  'use strict';
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches ||
    d.body.classList.contains('hk-calm');
  d.body.classList.add('hk-iz');
  // מחוון גלילה: עיגול צף עם טבעת ואחוזים; לחיצה מחזירה לראש הדף
  var up = d.createElement('button'), pct;
  up.type = 'button'; up.className = 'hk-up no-print';
  up.setAttribute('aria-label', ({ en: 'Back to top', fr: 'Retour en haut', ru: 'Наверх', es: 'Volver arriba' })[(d.documentElement.lang || '').slice(0, 2)] || 'חזרה לראש הדף');
  up.innerHTML = '<span aria-hidden="true">▲<b>0%</b></span>';
  pct = up.querySelector('b'); d.body.appendChild(up);
  up.addEventListener('click', function () { scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); });
  addEventListener('scroll', function () {
    var h = d.documentElement.scrollHeight - innerHeight, p = h > 0 ? Math.min(1, scrollY / h) : 0;
    up.classList.toggle('on', scrollY > 200);
    up.style.setProperty('--p', Math.round(p * 100) + '%');
    pct.textContent = Math.round(p * 100) + '%';
  }, { passive: true });

  d.querySelectorAll('main .k-sec .dom, main .k-sec ul.list').forEach(function (car) {
    var cards = [].slice.call(car.children);
    // רשימות ארוכות ורשימות עם שדות נשארות כמו שהן
    if (cards.length < 3 || cards.length > 12 || car.querySelector('input,select,textarea')) return;
    car.classList.add('hk-car');
    var dots = d.createElement('div'); dots.className = 'hk-dots'; dots.setAttribute('aria-hidden', 'true');
    cards.forEach(function () { dots.appendChild(d.createElement('i')); });
    car.after(dots);
    var raf = 0;
    function turn() {
      raf = 0;
      var box = car.getBoundingClientRect(), mid = box.left + box.width / 2, best = 0, min = 1e9;
      cards.forEach(function (c, i) {
        var r = c.getBoundingClientRect(), off = (r.left + r.width / 2 - mid) / box.width;
        if (Math.abs(off) < min) { min = Math.abs(off); best = i; }
        if (still) return;
        var k = Math.max(-1, Math.min(1, off));
        c.style.setProperty('--turn', (-28 * k).toFixed(1) + 'deg');
        c.style.setProperty('--s', (1 - Math.abs(k) * .12).toFixed(3));
      });
      [].forEach.call(dots.children, function (x, i) { x.className = i === best ? 'on' : ''; });
    }
    car.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(turn); }, { passive: true });
    turn();
  });

  var mic = d.querySelector('.hk-art');
  if (mic && !still) addEventListener('pointermove', function (e) {
    mic.style.setProperty('--ry', ((e.clientX / innerWidth - .5) * 24).toFixed(1) + 'deg');
    mic.style.setProperty('--rx', ((.5 - e.clientY / innerHeight) * 12).toFixed(1) + 'deg');
  }, { passive: true });

  if (still || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('hk-rise-go');
      e.target.classList.remove('hk-wait', 'hk-rise');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  var stage = d.querySelector('.hk-stage');
  if (stage) { stage.classList.add('hk-wait'); io.observe(stage); }
  d.querySelectorAll('main .k-sec, main > section').forEach(function (s) {
    if (s.getBoundingClientRect().top > innerHeight) { s.classList.add('hk-rise'); io.observe(s); }
  });
})();
