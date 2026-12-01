// "לחופה" – משותף לכל דפי /kelim/shiduchim/: פס ההקדשה, קליטת קישור הזמנה (?h=), הצטרפות לרשימת הפתיחה,
// אזור אישי (פנוי/תפוס, הזמנת חברים, מתנות). שרת: tools/shiduchim-worker. הקוד האישי נשמר ב-localStorage 'sh-me'.
(function () {
  'use strict';
  var API = 'https://shiduchim.gilad4049.workers.dev';
  try { var o = localStorage.getItem('sh-api'); if (o && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = o; } catch (e) {}
  var HOME = 'https://hakelim.com/kelim/shiduchim/';
  var HELP_WA = 'https://wa.me/972584049049?text=' + encodeURIComponent('היי גילעד, הצטרפתי ל"לחופה" ואין לי כרגע את מי להזמין. אשמח לכרטיס המעוצב :)');
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim', { how: how }); }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function api(path, data) {
    var init = data ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {};
    return fetch(API + path, init).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  }
  window.shApi = api;

  // ---------- קישור הזמנה: ?h=CODE ----------
  var h = new URLSearchParams(location.search).get('h');
  if (h && /^[0-9A-Za-z]{5,12}$/.test(h)) set('sh-ref', h);

  // ---------- פס ההקדשה ----------
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var banners = document.querySelectorAll('[data-sh-banner]');
  if (banners.length) fetch('/assets/shiduchim-hakdashot.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
    var t = today(), hit = (j.list || []).filter(function (x) { return x.from <= t && t <= x.to; })[0];
    if (!hit) return;
    Array.prototype.forEach.call(banners, function (b) {
      b.textContent = hit.text;
      b.appendChild(el('small', '', 'זכות הרבים – כל שידוך שנפתח עכשיו בזכותכם'));
    });
  }).catch(function () {});

  // ---------- מונה ----------
  var cnt = $('sh-count');
  function counter() {
    if (!cnt) return;
    api('/count').then(function (j) {
      if (typeof j.n !== 'number') return;
      cnt.textContent = '';
      if (!j.n) { cnt.textContent = 'הרשימה נפתחה עכשיו. אפשר להיות מהראשונים.'; }
      else { cnt.appendChild(el('b', '', String(j.n))); cnt.appendChild(document.createTextNode(j.n === 1 ? ' כבר ברשימת הפתיחה' : ' כבר ברשימת הפתיחה')); }
      cnt.hidden = false;
    }).catch(function () {});
  }
  counter();

  // ---------- הצטרפות ----------
  var form = $('sh-join'), me = $('sh-mebox');
  var ERR = {
    email: 'כתובת המייל לא נראית תקינה.', gender: 'בחרו: גבר או אישה.', age: 'ההצטרפות מגיל 18.', area: 'בחרו אזור.',
    agree: 'צריך לאשר את ההצהרה כדי להצטרף.', limit: 'נרשמו הרבה מאותה רשת היום. נסו שוב מחר.'
  };
  function say(node, text, bad) { node.textContent = text; node.className = 'sh-msg' + (bad ? ' err' : ''); }
  function pressed(group) { var b = form.querySelector('[data-g="' + group + '"] [aria-pressed="true"]'); return b ? b.value : ''; }
  if (form) {
    form.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g] button'); if (!b) return;
      Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
    // מילוי מראש מהכרטיס שכבר נבנה בטלפון
    try {
      var k = JSON.parse(get('sh-kartis') || 'null');
      if (k) {
        if (k.age) form.elements.age.value = k.age;
        if (k.area) form.elements.area.value = k.area;
        if (k.gender) { var gb = form.querySelector('[data-g="gender"] [value="' + k.gender + '"]'); if (gb) gb.click(); }
      }
    } catch (e) {}
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('sh-join-msg'), btn = form.querySelector('[type="submit"]');
      var d = { email: form.elements.email.value.trim(), gender: pressed('gender'), age: parseInt(form.elements.age.value, 10), area: form.elements.area.value,
        status: pressed('status') || 'free', agree: form.elements.agree.checked, ref: get('sh-ref') };
      var bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) ? 'email' : !d.gender ? 'gender' : !(d.age >= 18 && d.age <= 99) ? 'age' : !d.area ? 'area' : !d.agree ? 'agree' : '';
      if (bad) { say(msg, ERR[bad], true); return; }
      btn.disabled = true; say(msg, 'שומר…');
      api('/join', d).then(function (j) {
        btn.disabled = false;
        if (j.error) { say(msg, ERR[j.error] || 'לא הצלחנו לשמור כרגע. נסו שוב בעוד כמה דקות.', true); return; }
        if (j.exists) { say(msg, 'המייל הזה כבר ברשימה. האזור האישי נפתח בטלפון שבו נרשמתם, או בקישור האישי ששמרתם.'); return; }
        set('sh-me', j.token); used('join'); say(msg, ''); counter(); showMe(true);
      }).catch(function () { btn.disabled = false; say(msg, 'אין חיבור לשרת כרגע. נסו שוב בעוד כמה דקות.', true); });
    });
  }

  // ---------- אזור אישי ----------
  function showMe(scroll) {
    var t = get('sh-me');
    if (!me || !t) return;
    api('/me', { t: t }).then(function (j) {
      if (j._status === 404) { set('sh-me', ''); return; }
      if (j.ok) render(j, t, scroll);
    }).catch(function () {});
  }
  function render(j, t, scroll) {
    var invite = HOME + '?h=' + j.code, mine = HOME + '#me=' + t;
    if (form) form.hidden = true;
    me.hidden = false;
    $('sh-free').setAttribute('aria-pressed', j.status === 'free' ? 'true' : 'false');
    $('sh-taken').setAttribute('aria-pressed', j.status === 'taken' ? 'true' : 'false');
    $('sh-state').textContent = j.status === 'free' ? 'מסומן אצלנו: פנוי/ה.' : 'מסומן אצלנו: תפוס/ה כרגע. בהצלחה! אפשר לחזור ל"פנוי/ה" בכל רגע.';
    $('sh-refs').textContent = j.referrals === 0 ? 'עוד לא נרשמו חברים דרך הקישור שלכם.' : j.referrals === 1 ? 'חבר אחד כבר נרשם דרככם. עוד אחד והכרטיס הזהוב שלכם!' : j.referrals + ' חברים נרשמו דרככם. תודה!';
    var gold = j.referrals >= 2;
    $('sh-gold').hidden = !gold; $('sh-nogold').hidden = gold;
    if (gold) set('sh-zahav', '1');
    var text = 'הצטרפתי ל"לחופה" – שידוכים למי שבאמת רוצה להתחתן, בחינם ובמתנות. מכירים אותי, אז אולי גם לכם מתאים? ' + invite;
    $('sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
    $('sh-help').href = HELP_WA;
    $('sh-copy').onclick = function () { copy(text, this, 'הועתק ✓'); used('invite_copy'); };
    $('sh-copyme').onclick = function () { copy(mine, this, 'הקישור האישי הועתק ✓'); };
    $('sh-wa').onclick = function () { used('invite_wa'); };
    if (scroll) me.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function copy(text, btn, done) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = done; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('להעתקה:', text); });
  }
  if (me) {
    me.addEventListener('click', function (e) {
      var s = e.target.closest('[data-status]'), t = get('sh-me');
      if (s) api('/status', { t: t, status: s.getAttribute('data-status') }).then(function (j) { if (j.ok) { render(j, t); used('status'); } })
        .catch(function () { $('sh-state').textContent = 'לא הצלחנו לעדכן כרגע. נסו שוב.'; });
      if (e.target.closest('#sh-leave') && window.confirm('להסיר אתכם מרשימת הפתיחה? הפרטים יימחקו.')) {
        api('/leave', { t: t }).then(function (j) { if (j.ok) { set('sh-me', ''); me.hidden = true; if (form) { form.hidden = false; form.reset(); say($('sh-join-msg'), 'הפרטים נמחקו. תמיד אפשר לחזור.'); } counter(); } }).catch(function () {});
      }
      if (e.target.closest('#sh-print30')) {
        document.body.appendChild($('sh-30'));
        document.body.classList.add('sh-printing'); used('print30'); window.print();
        setTimeout(function () { document.body.classList.remove('sh-printing'); }, 500);
      }
    });
    showMe(location.hash === '#me');
  }
})();
