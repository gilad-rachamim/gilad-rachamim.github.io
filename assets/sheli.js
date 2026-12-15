/* "הכלים שלי": מועדפים ואחרונים מתוך הדפדפן בלבד (hk-fav, hk-recent) + שמות מ-catalog.json. לא נשלח לשום שרת. */
(function () {
  function get(k) { try { var v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ev(n, o) { try { if (window.gtag) window.gtag('event', n, o); } catch (e) {} }
  var by = {}, fav = document.getElementById('sh-fav'), rc = document.getElementById('sh-rc');
  if (!fav || !rc) return;
  function name(u) { var x = by[u]; return x ? (x.s || x.n) : null; }
  function paint() {
    var f = get('hk-fav').filter(function (r) { return r && name(r.u); });
    fav.innerHTML = f.length ? '<ul class="sh-list">' + f.map(function (r, i) {
      return '<li><a href="' + esc(r.u) + '">' + esc(name(r.u)) + '</a>' +
        '<button type="button" data-up="' + i + '" aria-label="להעלות למעלה"' + (i === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" data-down="' + i + '" aria-label="להוריד למטה"' + (i === f.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button type="button" data-rm="' + i + '" aria-label="להסיר מהמועדפים">✕</button></li>';
    }).join('') + '</ul>' : '<p class="sh-empty">עוד אין כאן מועדפים. בכל דף כלי לוחצים על "☆ לשמור במועדפים", והכלי יופיע כאן.</p>';
    var r = get('hk-recent').filter(function (x) { return x && name(x.u) && x.u !== '/kelim/'; }).slice(0, 12);
    rc.innerHTML = r.length ? '<ul class="sh-list">' + r.map(function (x) { return '<li><a href="' + esc(x.u) + '">' + esc(name(x.u)) + '</a></li>'; }).join('') + '</ul>' : '<p class="sh-empty">עוד לא פתחתם כלים. <a class="gold" href="/kelim/">לדף הבית</a>.</p>';
  }
  fav.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var l = get('hk-fav').filter(function (r) { return r && name(r.u); }), i;
    if (b.hasAttribute('data-rm')) { i = +b.getAttribute('data-rm'); l.splice(i, 1); ev('sheli_action', { a: 'remove' }); }
    else if (b.hasAttribute('data-up')) { i = +b.getAttribute('data-up'); if (i > 0) { l.splice(i - 1, 0, l.splice(i, 1)[0]); ev('sheli_action', { a: 'move' }); } }
    else if (b.hasAttribute('data-down')) { i = +b.getAttribute('data-down'); if (i < l.length - 1) { l.splice(i + 1, 0, l.splice(i, 1)[0]); ev('sheli_action', { a: 'move' }); } }
    set('hk-fav', l); paint();
    var nb = fav.querySelector('button[data-' + (b.hasAttribute('data-rm') ? 'rm' : b.hasAttribute('data-up') ? 'up' : 'down') + '="' + (b.hasAttribute('data-rm') ? Math.min(i, l.length - 1) : (b.hasAttribute('data-up') ? Math.max(i - 1, 0) : Math.min(i + 1, l.length - 1))) + '"]');
    if (nb) nb.focus();
  });
  fetch('/assets/catalog.json').then(function (x) { return x.json(); }).then(function (c) {
    c.items.forEach(function (i) { by[i.u] = i; });
    paint(); ev('sheli_view', { fav: get('hk-fav').length });
  }).catch(function () { fav.innerHTML = '<p class="sh-empty">לא הצלחתי לטעון את הרשימה. אפשר לעבור על הכלים ב<a class="gold" href="/kelim/katalog/">קטלוג</a>.</p>'; rc.innerHTML = ''; });
})();
