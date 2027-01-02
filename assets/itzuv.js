/* העיצוב המאושר לדפי הכלים: פס התקדמות, הטיית תלת-ממד, נחיתת כרטיסים, דפדוף עם עומק. */
(function () {
  'use strict';
  var d = document, still = matchMedia('(prefers-reduced-motion: reduce)').matches ||
    d.body.classList.contains('hk-calm');
  d.body.classList.add('hk-iz');
  // מחוון גלילה: עיגול צף עם טבעת ואחוזים; לחיצה מחזירה לראש הדף
  var up = d.createElement('button'), pct;
  up.type = 'button'; up.className = 'hk-up no-print';
  up.setAttribute('aria-label', ({ en: 'Back to top', fr: 'Retour en haut', ru: 'Наверх', es: 'Volver arriba', pt: 'Voltar ao topo' })[(d.documentElement.lang || '').slice(0, 2)] || 'חזרה לראש הדף');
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
  }, { rootMargin: '0px 0px -5% 0px' });
  var stage = d.querySelector('.hk-stage');
  if (stage) { stage.classList.add('hk-wait'); io.observe(stage); }
  // מקטע ארוך לא מוסתר: ההטיה (rotateX) על אלפי פיקסלים זורקת אותו אל מחוץ לתצוגה, ה-observer לא רואה אותו והוא נשאר לבן.
  var max = innerHeight * 1.5;
  var wait = [].filter.call(d.querySelectorAll('main .k-sec, main > section'), function (s) {
    return s.offsetHeight < max && s.getBoundingClientRect().top > innerHeight;
  });
  wait.forEach(function (s) { s.classList.add('hk-rise'); });
  // לפי המקום בפריסה ולא לפי IntersectionObserver: ההטיה מזיזה את התיבה המוקרנת, ומקטע שגדל אחרי הטעינה היה נשאר שקוף.
  var queued = 0;
  function rise() {
    queued = 0;
    wait = wait.filter(function (s) {
      var y = 0, n = s;
      while (n) { y += n.offsetTop; n = n.offsetParent; }
      if (y > pageYOffset + innerHeight * .95) return true;
      s.classList.add('hk-rise-go');
      s.classList.remove('hk-rise');
      return false;
    });
    if (!wait.length) removeEventListener('scroll', soon);
  }
  function soon() { if (!queued) queued = requestAnimationFrame(rise); }
  addEventListener('scroll', soon, { passive: true });
  addEventListener('load', soon);
  // גם כשהפריסה זזה בלי גלילה (content-visibility, תמונות): בודקים שוב, אחרת מקטע שנכנס למסך נשאר לבן.
  if (window.ResizeObserver) new ResizeObserver(soon).observe(d.body);
  // רשת ביטחון (reveal-net): אחרי כמה שניות שום דבר לא נשאר שקוף, גם אם המעקב אחרי הגלילה נכשל.
  setTimeout(function () {
    wait = [];
    [].forEach.call(d.querySelectorAll('.hk-rise,.hk-wait'), function (s) { s.classList.add('hk-rise-go'); s.classList.remove('hk-rise', 'hk-wait'); });
  }, 6000);
})();

/* כלי פסקים (26.12.2026): תיבת שאלה בראש הדף כשהכלי נמצא עמוק, ו"שאלו רב" מקושר לוואטסאפ של הרב. */
(function () {
  'use strict';
  var d = document;
  if ((d.documentElement.lang || 'he').slice(0, 2) !== 'he') return;
  var q = d.querySelector('[data-pk="q"],[data-g54-q],[data-bs="q"],[data-to="q"],[data-hk="q"],[data-tv="q"],[data-tm="q"]');
  if (!q) return;
  var card = q.closest('.g49-card,.g54-card') || q.parentNode;
  function wa(text) { return 'https://wa.me/972525439581?text=' + encodeURIComponent('שלום הרב, ' + (text || 'יש לי שאלה') + ' - ' + d.title.split(/[,–|-]/)[0].trim()); }
  function link(node) {
    var parts = node.nodeValue.split('שאלו רב'), f = d.createDocumentFragment();
    parts.forEach(function (p, i) {
      if (i) {
        var a = d.createElement('a');
        a.className = 'hk-ask'; a.href = wa(q.value.trim()); a.target = '_blank'; a.rel = 'noopener';
        a.textContent = 'שאלו רב'; f.appendChild(a);
      }
      f.appendChild(d.createTextNode(p));
    });
    node.parentNode.replaceChild(f, node);
  }
  function scan(root) {
    var w = d.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, found = [];
    while ((n = w.nextNode())) {
      if (n.nodeValue.indexOf('שאלו רב') > -1 && !n.parentNode.closest('a,button,script,style,option,summary,h1,h2,label')) found.push(n);
    }
    found.forEach(link);
  }
  var main = d.querySelector('main') || d.body;
  scan(main);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'characterData') { if (m.target.parentNode) scan(m.target.parentNode); return; }
      [].forEach.call(m.addedNodes, function (x) { if (x.nodeType === 1) scan(x); else if (x.nodeType === 3 && x.parentNode) scan(x.parentNode); });
    });
  }).observe(card.parentNode, { childList: true, subtree: true, characterData: true });

  var head = d.querySelector('main h1');
  if (!head || card.getBoundingClientRect().top + scrollY < innerHeight * 1.5) return;
  var box = d.createElement('form');
  box.className = 'hk-top no-print';
  box.innerHTML = '<label for="hk-top-q">קרה משהו? כתבו וקבלו תשובה</label>' +
    '<div><input id="hk-top-q" type="search" autocomplete="off"><button type="submit">קבלו תשובה</button></div>' +
    '<a target="_blank" rel="noopener">לא מצאתם? שאלו את הרב שאול עזריאל בוואטסאפ</a>';
  var inp = box.querySelector('input'), ask = box.querySelector('a');
  inp.placeholder = q.placeholder || '';
  if (q.getAttribute('list')) inp.setAttribute('list', q.getAttribute('list'));
  ask.href = wa('');
  inp.addEventListener('input', function () { ask.href = wa(inp.value.trim()); });
  box.addEventListener('submit', function (e) {
    e.preventDefault();
    q.value = inp.value;
    q.dispatchEvent(new Event('input', { bubbles: true }));
    card.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (!inp.value.trim()) q.focus({ preventScroll: true });
    if (window.gtag) window.gtag('event', 'psak_top_search');
  });
  head.after(box);
})();

/* רשת ביטחון לניגודיות, בהיר וכהה. טקסט שיצא כמעט בצבע הרקע (כרטיס שנשאר בהיר, לוח משחק) מקבל צבע קריא. בבהיר מדלגים על טקסט בהיר שמונח על תמונה. */
(function () {
  'use strict';
  var r = document.documentElement, t = 0, mo = null;
  function rgb(s) { var m = s && s.match(/rgba?\(([^)]+)\)/); if (!m) return null; var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
  function mix(f, b) { return [0, 1, 2].map(function (i) { return f[i] * f[3] + b[i] * (1 - f[3]); }).concat(1); }
  function lum(c) { var v = [0, 1, 2].map(function (i) { var x = c[i] / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
  function bgOf(el, seen) {
    if (!el) return [255, 255, 255, 1];
    if (seen.has(el)) return seen.get(el);
    var s = getComputedStyle(el), c = rgb(s.backgroundColor), img = s.backgroundImage, res, p, all;
    if (/url\(/.test(img)) res = null;
    else if (/gradient/.test(img) && (all = img.match(/rgba?\([^)]+\)/g) || []) && (p = all.map(rgb).filter(function (x) { return x[3] > .5; })).length && (p.length === all.length || !c || c[3] < .99)) {
      res = [0, 1, 2].map(function (i) { return p.reduce(function (a, x) { return a + x[i]; }, 0) / p.length; }).concat(1);
    } else if (c && c[3] >= .99) res = c;
    else { p = bgOf(el.parentElement, seen); res = p && c && c[3] > 0 ? mix(c, p) : p; }
    seen.set(el, res);
    return res;
  }
  function onPicture(el) {
    for (var i = 0; el && el !== document.body && i < 4; i++, el = el.parentElement) if ([].some.call(el.querySelectorAll(':scope>img,:scope>video,:scope>canvas,:scope>picture'), function (m) { return getComputedStyle(m).position === 'absolute'; })) return true;
    return false;
  }
  function undo() {
    document.querySelectorAll('[data-cfix]').forEach(function (e) { e.style.removeProperty('color'); e.style.removeProperty('-webkit-text-fill-color'); e.removeAttribute('data-cfix'); });
  }
  function fix() {
    var dark = r.getAttribute('data-theme') === 'dark';
    undo();
    var seen = new Map(), done = new Set(), list = [], n, el, w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode()) && done.size < 2500) {
      el = n.parentElement;
      if (!el || done.has(el) || !n.nodeValue.trim()) continue;
      done.add(el);
      if (el.closest('script,style,svg,select,:disabled,[aria-disabled=true],[aria-hidden=true]')) continue;
      var s = getComputedStyle(el), bg, fg;
      if (s.visibility === 'hidden' || s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text' || s.textShadow !== 'none') continue;
      bg = bgOf(el, seen); fg = rgb(s.webkitTextFillColor) || rgb(s.color);
      if (!bg || !fg) continue;
      var a = lum(mix(fg, bg)), b = lum(bg);
      if (!dark && a > b && onPicture(el)) continue;
      if ((Math.max(a, b) + .05) / (Math.min(a, b) + .05) < 3) list.push([el, b > .2 ? '#0b1f23' : '#f6f1e7']);
    }
    // קודם כל המדידות ורק אז השינויים
    list.forEach(function (x) { x[0].style.setProperty('color', x[1], 'important'); x[0].style.setProperty('-webkit-text-fill-color', x[1], 'important'); x[0].setAttribute('data-cfix', ''); });
  }
  function later() { if (!t) t = setTimeout(function () { t = 0; fix(); }, 400); }
  function sync() {
    if (!mo && 'MutationObserver' in window) { mo = new MutationObserver(later); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'aria-pressed'] }); }
    later();
  }
  // בהחלפת ערכה מסירים מיד את הצבעים הקודמים, ומחשבים מחדש גם כשגיליון עיצוב מגיע באיחור
  if ('MutationObserver' in window) new MutationObserver(function () { undo(); sync(); }).observe(r, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('load', function (e) { if (mo && e.target.tagName === 'LINK') later(); }, true);
  if ('MutationObserver' in window && document.head) new MutationObserver(function () { if (mo) later(); }).observe(document.head, { childList: true });
  if (document.readyState === 'complete') sync(); else addEventListener('load', sync);
})();
