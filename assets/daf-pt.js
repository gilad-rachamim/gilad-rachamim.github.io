/* "דף אחרי דף" בדף הבית. בלי JS או עם "פחות תנועה" הכול פשוט גולל כרגיל. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('a-rm');
  const sheets = [...document.querySelectorAll('.sheet')], n = sheets.length;
  const box = document.querySelector('.daf-box');
  const openBox = () => { if (box) box.style.backgroundPositionX = Math.round((calm ? 1 : Math.min(1, scrollY / (innerHeight * .5))) * 15) / 15 * 100 + '%'; };
  openBox();
  if (!n) return;
  const stops = sheets.map((s, i) => {
    const a = document.createElement('div'); a.className = 'stop'; s.before(a);
    const t = document.createElement('p'); t.className = 'sheet-tab'; t.textContent = 'Página ' + (i + 1) + ' de ' + n + ' · ' + s.dataset.name; s.prepend(t);
    if (i < n - 1) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sheet-next';
      b.textContent = (s.dataset.next || 'Próxima página') + ' ↓'; b.onclick = () => go(y(i + 1)); s.append(b);
    }
    return a;
  });
  const y = i => stops[i].getBoundingClientRect().top + scrollY;
  const go = top => {
    scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
    setTimeout(() => { if (Math.abs(scrollY - top) > 8) scrollTo(0, top); }, 1000);
  };
  // קישור לעוגן בתוך דף מוצמד: מחשבים את המקום לפי תחילת הדף ולא לפי המצב על המסך
  const jump = id => {
    const el = id && document.getElementById(id), s = el && el.closest('.sheet');
    if (!s) return false;
    let off = 0; for (let e = el; e && e !== s; e = e.offsetParent) off += e.offsetTop;
    go(y(sheets.indexOf(s)) + Math.max(0, off - 72));
    return true;
  };
  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && jump(a.getAttribute('href').slice(1))) { e.preventDefault(); history.pushState(null, '', a.getAttribute('href')); }
  });
  function draw() {
    openBox();
    sheets.forEach((s, i) => {
      const nx = sheets[i + 1], c = nx ? Math.max(0, Math.min(1, 1 - nx.getBoundingClientRect().top / innerHeight)) : 0;
      s.style.setProperty('--cover', calm ? 0 : (c * .5).toFixed(3));
      s.querySelector(':scope>.sheet-in').style.transform = c && !calm ? 'perspective(1200px) rotateX(' + (c * 5).toFixed(2) + 'deg) scale(' + (1 - c * .06).toFixed(4) + ')' : '';
    });
  }
  // דף גבוה מהמסך נגלל עד סופו ורק אז נדבק
  const fit = () => { sheets.forEach(s => { s.style.top = Math.min(0, innerHeight - s.offsetHeight) + 'px'; }); draw(); };
  const ro = new ResizeObserver(fit); sheets.forEach(s => ro.observe(s)); addEventListener('resize', fit);
  addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  // מקלדת: הפוקוס לעולם לא נשאר מתחת לדף אחר
  addEventListener('focusin', e => {
    const s = e.target.closest('.sheet'), i = sheets.indexOf(s), nx = i < 0 ? null : sheets[i + 1];
    if (nx && nx.getBoundingClientRect().top < innerHeight * .5 && e.target.matches(':focus-visible') && e.target.id) jump(e.target.id);
    else if (nx && nx.getBoundingClientRect().top < innerHeight * .5 && e.target.matches(':focus-visible')) go(y(i));
  });
  fit();
  /* כמה מגיעים לכל דף */
  if ('IntersectionObserver' in window) {
    const seen = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; seen.unobserve(e.target);
      if (window.gtag) gtag('event', 'daf_view', { daf: e.target.dataset.name });
    }), { rootMargin: '0px 0px -60% 0px' });
    sheets.forEach(s => seen.observe(s));
  }
  if (location.hash.length > 1) setTimeout(() => jump(location.hash.slice(1)), 300);
})();

/* "מה צריך לעשות היום?": לחיצה על צורך מציגה רק את הכלים שלו. בלי JS הכול גלוי. */
(() => {
  const grid = document.querySelector('.h-cats .h-grid');
  if (!grid) return;
  const cats = [...grid.children], bar = document.createElement('div');
  bar.className = 'h-pick'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Escolha uma necessidade');
  const names = cats.map(c => c.querySelector('h3').textContent.trim());
  const show = i => {
    cats.forEach((c, k) => { c.hidden = i >= 0 && k !== i; });
    [...bar.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === (i < 0 ? names.length : i))));
  };
  names.concat('Todas').forEach((n, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = n;
    b.onclick = () => { show(i === names.length ? -1 : i); if (window.gtag) gtag('event', 'need_pick', { need: n }); };
    bar.append(b);
  });
  grid.before(bar); show(0);
})();
