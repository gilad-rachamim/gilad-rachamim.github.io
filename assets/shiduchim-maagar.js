// "קשר לחיים" – המאגר, שלב א: העלאת הכרטיס לאישור (דף kartis) ומצב הכרטיס (דף sheli).
// הכרטיס והתמונה נלקחים מהדפדפן ('sh-kartis', 'sh-photo') ונשלחים רק אחרי ההסכמות. הקוד האישי ('sh-me') רק בגוף POST.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function say(node, text, bad) { node.textContent = text; node.className = 'sh-msg' + (bad ? ' err' : ''); }
  function ga(name) { try { if (window.gtag) gtag('event', name); } catch (e) {} }
  var api = window.shApi;
  if (!api) return;
  var ERR = {
    consent: 'צריך לסמן את ההסכמות כדי להעלות.',
    gender: 'בכרטיס סומן מין אחר מזה שבהרשמה. תקנו בשאלה הראשונה של הכרטיס.',
    age: 'צריך לכתוב בכרטיס גיל, 18 ומעלה.',
    area: 'צריך לבחור בכרטיס אזור (שאלה "באיזה אזור?").',
    name: 'צריך לכתוב בכרטיס שם פרטי.',
    big: 'התמונה גדולה מדי. בחרו תמונה אחרת.',
    photo: 'לא הצלחנו לקרוא את התמונה. בחרו תמונה אחרת.',
    limit: 'הגעתם למספר העדכונים להיום. אפשר שוב מחר.'
  };
  var OFFLINE = 'אין חיבור לשרת כרגע. נסו שוב בעוד כמה דקות.';
  function errText(j) { return ERR[j.error] || 'לא הצלחנו לשמור כרגע. נסו שוב בעוד כמה דקות.'; }

  // ---------- קישור כניסה למייל (בשני הדפים) ----------
  var lf = $('ma-login');
  if (lf) lf.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('ma-login-msg'), email = lf.elements.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say(msg, 'כתובת המייל לא נראית תקינה.', true); return; }
    say(msg, 'שולח…');
    api('/login', { email: email }).then(function (j) {
      if (j.ok) say(msg, 'אם המייל הזה רשום אצלנו, קישור כניסה בדרך אליו. בדקו גם בספאם. פתחו אותו באותו טלפון.');
      else say(msg, j.error === 'limit' ? 'יותר מדי בקשות היום. נסו שוב מחר.' : OFFLINE, true);
    }).catch(function () { say(msg, OFFLINE, true); });
  });

  function noToken() { set('sh-me', ''); }

  // ---------- דף הכרטיס: העלאה ----------
  var openBtn = $('ma-open');
  if (openBtn) (function () {
    var form = $('ma-form'), joinBox = $('ma-join'), state = $('ma-state'), msg = $('ma-msg'), photoBox = $('ma-photo');
    function local() { try { return JSON.parse(get('sh-kartis') || 'null') || {}; } catch (e) { return {}; } }
    function built() { var k = local(); return Object.keys(k).some(function (x) { return x !== 'theme' && k[x]; }); }
    function mode() { if (!get('sh-photo')) return 'none'; var r = form.querySelector('[name="mode"]:checked'); return r ? r.value : 'all'; }
    function syncPhoto() {
      var has = !!get('sh-photo');
      photoBox.hidden = !has;
      $('ma-nophoto').hidden = has;
      $('ma-photook').hidden = mode() === 'none';
    }
    form.addEventListener('change', syncPhoto);
    function needJoin() { form.hidden = true; joinBox.hidden = false; openBtn.parentNode.hidden = true; }
    function open() {
      if (!built()) { say(state, 'קודם ממלאים את הכרטיס שלמעלה (זו עדיין הדוגמה), ואז מעלים אותו.', true); return; }
      say(state, '');
      if (!get('sh-me')) { needJoin(); return; }
      joinBox.hidden = true; form.hidden = false; openBtn.parentNode.hidden = true; syncPhoto();
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    openBtn.addEventListener('click', function () { ga('sh_card_open'); open(); });
    var yes = $('ma-yes');
    if (yes) yes.addEventListener('click', function (e) { e.preventDefault(); ga('sh_card_yes'); open(); $('maagar').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    $('ma-tojoin').addEventListener('click', function () { set('sh-back', 'kartis'); });
    if (lf) lf.addEventListener('submit', function () { set('sh-back', 'kartis'); });

    // התמונה מצוירת מחדש (מוחק נתוני מיקום) ומוקטנת: עד 800 פיקסלים ועד 150KB
    function shrink(url) {
      return new Promise(function (ok, no) {
        var im = new Image();
        im.onload = function () {
          var sides = [800, 640, 480], qs = [0.85, 0.72, 0.6, 0.48], out = '';
          for (var s = 0; s < sides.length; s++) {
            var k = Math.min(1, sides[s] / Math.max(im.width, im.height)), c = document.createElement('canvas');
            c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
            c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            for (var q = 0; q < qs.length; q++) {
              out = c.toDataURL('image/jpeg', qs[q]);
              if (out.length * 0.75 <= 150 * 1024) { ok(out); return; }
            }
          }
          ok(out);
        };
        im.onerror = no;
        im.src = url;
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, m = mode(), t = get('sh-me'), btn = form.querySelector('[type="submit"]');
      btn.disabled = true; say(msg, 'מעלה את הכרטיס…');
      var fail = function (text) { btn.disabled = false; say(msg, text, true); };
      var ready = m === 'none' ? Promise.resolve('') : shrink(get('sh-photo'));
      ready.then(function (jpg) {
        return api('/card/save', { t: t, card: local(), publish: true, declare: true, photoOk: m !== 'none', photoMode: m, suggest: f.suggest.checked }).then(function (j) {
          if (j.error === 'token') { noToken(); needJoin(); btn.disabled = false; return; }
          if (!j.ok) { fail(errText(j)); return; }
          return (jpg ? api('/card/photo', { t: t, jpg: jpg }) : Promise.resolve({ ok: true })).then(function (p) {
            if (!p.ok) { fail('הפרטים נשמרו, אבל התמונה לא עלתה. ' + errText(p)); return; }
            btn.disabled = false; say(msg, ''); form.hidden = true; $('ma-done').hidden = false;
            $('ma-done').scrollIntoView({ behavior: 'smooth', block: 'center' });
            ga('sh_card_upload'); if (window.toolUsed) window.toolUsed('shiduchim_kartis', { how: 'maagar' });
          });
        });
      }).catch(function () { fail(OFFLINE); });
    });

    // הגיעו לערוך ממכשיר אחר (אין כאן כרטיס): מביאים את הכרטיס השמור מהשרת
    if (get('sh-me') && !built()) api('/card/mine', { t: get('sh-me') }).then(function (j) {
      if (!j.ok || !j.card || built()) return;
      var k = {};
      Object.keys(j.card).forEach(function (x) { k[x] = String(j.card[x]); });
      set('sh-kartis', JSON.stringify(k));
      if (j.photo) set('sh-photo', j.photo);
      location.reload();
    }).catch(function () {});

    // חזרה אחרי הרשמה או כניסה
    if (location.hash === '#maagar' && get('sh-me') && built()) open();
  })();

  // ---------- הדף האישי: מצב הכרטיס ----------
  var mine = $('mc-box');
  if (mine) (function () {
    var msg = $('mc-msg'), t = get('sh-me');
    function out() { mine.hidden = true; $('mc-none').hidden = true; $('mc-login').hidden = false; say(msg, ''); }
    function empty() {
      mine.hidden = true; $('mc-none').hidden = false; say(msg, '');
      var k = {}; try { k = JSON.parse(get('sh-kartis') || 'null') || {}; } catch (e) {}
      if (Object.keys(k).some(function (x) { return x !== 'theme' && k[x]; }))
        $('mc-none').innerHTML = '<b>הכרטיס שלך מוכן בטלפון הזה ✓ נשאר רק "כן".</b><div class="sh-row" style="margin-top:.6rem"><a class="sh-big" href="/kelim/shiduchim/kartis/#maagar">כן, להעלות אותו</a></div>';
    }
    function show(j) {
      say(msg, '');
      mine.hidden = false;
      var S = {
        pending: 'הכרטיס התקבל ומחכה לאישור.',
        approved: 'הכרטיס אושר ✓ הוא שמור ויופיע כשהמאגר ייפתח.',
        rejected: 'צריך תיקון קטן לפני אישור: ' + j.note,
        hidden: 'הכרטיס מוסתר כרגע לבדיקה.'
      };
      $('mc-state').textContent = S[j.state] || '';
      var box = $('mc-modes');
      box.hidden = j.photoMode === 'none';
      $('mc-nophoto').hidden = j.photoMode !== 'none';
      Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', b.value === j.photoMode ? 'true' : 'false'); });
    }
    function load() {
      api('/card/mine', { t: t }).then(function (j) {
        if (j.error === 'token') { noToken(); out(); return; }
        if (!j.ok) { say(msg, OFFLINE, true); return; }
        if (!j.card) empty(); else show(j);
      }).catch(function () { say(msg, OFFLINE, true); });
    }
    if (!t) { out(); return; }
    $('mc-modes').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.value === 'none' && !window.confirm('למחוק את התמונה מהמאגר? כדי להחזיר אותה צריך להעלות מחדש.')) return;
      api('/card/mode', { t: t, photoMode: b.value }).then(function (j) { if (j.ok) load(); else say(msg, errText(j), true); }).catch(function () { say(msg, OFFLINE, true); });
    });
    $('mc-del').addEventListener('click', function () {
      if (!window.confirm('למחוק את הכרטיס והתמונה מהמאגר? ההרשמה לרשימה נשארת.')) return;
      api('/card/delete', { t: t }).then(function (j) { if (j.ok) { empty(); say(msg, 'הכרטיס והתמונה נמחקו מהשרת.'); } else say(msg, errText(j), true); }).catch(function () { say(msg, OFFLINE, true); });
    });
    load();
  })();
})();
