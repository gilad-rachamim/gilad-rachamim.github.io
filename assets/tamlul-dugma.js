/* דף ניסיון לתמלול: פס התקדמות, הטיית תלת-ממד, נחיתת כרטיסים, דפדוף עם עומק. */
(function () {
  'use strict';
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = d.createElement('div'); bar.className = 'dg-bar no-print'; d.body.appendChild(bar);
  addEventListener('scroll', function () {
    var h = d.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
  }, { passive: true });

  d.querySelectorAll('main .k-sec .dom, main .k-sec ul.list').forEach(function (car) {
    var cards = [].slice.call(car.children);
    if (cards.length < 3) return;
    car.classList.add('dg-car');
    var dots = d.createElement('div'); dots.className = 'dg-dots'; dots.setAttribute('aria-hidden', 'true');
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

  var mic = d.querySelector('.dg-mic');
  if (mic && !still) addEventListener('pointermove', function (e) {
    mic.style.setProperty('--ry', ((e.clientX / innerWidth - .5) * 24).toFixed(1) + 'deg');
    mic.style.setProperty('--rx', ((.5 - e.clientY / innerHeight) * 12).toFixed(1) + 'deg');
  }, { passive: true });

  if (still || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('dg-rise-go');
      e.target.classList.remove('dg-wait', 'dg-rise');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  var stage = d.querySelector('.dg-stage');
  if (stage) { stage.classList.add('dg-wait'); io.observe(stage); }
  d.querySelectorAll('main .k-sec').forEach(function (s) {
    if (s.getBoundingClientRect().top > innerHeight) { s.classList.add('dg-rise'); io.observe(s); }
  });
})();
