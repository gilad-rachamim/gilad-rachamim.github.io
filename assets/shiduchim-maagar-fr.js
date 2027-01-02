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
    consent: 'Cochez les consentements pour ajouter la fiche.',
    gender: 'La fiche indique un autre sexe que celui de l’inscription. Corrigez à la première question de la fiche.',
    age: 'Indiquez un âge dans la fiche, 18 ans ou plus.',
    area: 'Choisissez une région dans la fiche (question « Dans quelle région ? »).',
    name: 'Indiquez un prénom dans la fiche.',
    big: 'La photo est trop grande. Choisissez-en une autre.',
    photo: 'Nous n’avons pas pu lire la photo. Choisissez-en une autre.',
    limit: 'Vous avez atteint le nombre de mises à jour pour aujourd’hui. Réessayez demain.'
  };
  var OFFLINE = 'Pas de connexion au serveur pour le moment. Réessayez dans quelques minutes.';
  ERR.contact = 'Indiquez comment vous contacter (téléphone, e-mail, parent ou chadkhan).';
  function errText(j) { return ERR[j.error] || 'Enregistrement impossible pour le moment. Réessayez dans quelques minutes.'; }

  // ---------- קוד מהמייל: נשארים בדף ובדפדפן שבו הכרטיס שמור ----------
  function codeBox(after, email, done) {
    var box = $('ma-code');
    if (box) box.parentNode.removeChild(box);
    set('sh-wait', JSON.stringify({ e: email, t: Date.now() }));
    box = document.createElement('div'); box.id = 'ma-code'; box.style.margin = '.8rem 0';
    var p = document.createElement('p'), i = document.createElement('input'), b = document.createElement('button'), m = document.createElement('p');
    p.textContent = 'Nous avons envoyé un code à 6 chiffres par e-mail (vérifiez aussi les spams). Saisissez-le ici, sans fermer la page :';
    i.type = 'text'; i.inputMode = 'numeric'; i.autocomplete = 'one-time-code'; i.maxLength = 8; i.dir = 'ltr';
    i.setAttribute('aria-label', 'Code reçu par e-mail'); i.placeholder = '______';
    i.style.cssText = 'font-size:1.6rem;letter-spacing:.3em;text-align:center;width:10ch;max-width:100%';
    b.type = 'button'; b.className = 'sh-big'; b.textContent = 'Valider le code'; b.style.margin = '.5rem';
    m.setAttribute('role', 'status');
    function send() {
      var otp = i.value.replace(/\D/g, '');
      if (otp.length !== 6) { i.focus(); return; }
      b.disabled = true; say(m, 'Vérification…');
      api('/login/code', { email: email, otp: otp }).then(function (j) {
        b.disabled = false;
        if (!j.ok) { say(m, j.error === 'code' ? 'Code incorrect ou expiré. Vous pouvez en demander un nouveau.' : j.error === 'limit' ? 'Trop de tentatives aujourd’hui. Réessayez demain.' : OFFLINE, true); return; }
        set('sh-me', j.token); set('sh-wait', ''); set('sh-back', ''); if (window.shEv) window.shEv('code_ok', true);
        box.parentNode.removeChild(box); done();
      }).catch(function () { b.disabled = false; say(m, OFFLINE, true); });
    }
    b.addEventListener('click', send);
    // Enter בשדה הקוד לא שולח את הטופס שמסביב
    i.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); send(); } });
    i.addEventListener('input', function () { if (i.value.replace(/\D/g, '').length === 6) send(); });
    [p, i, b, m].forEach(function (x) { box.appendChild(x); });
    after.parentNode.insertBefore(box, after.nextSibling);
  }
  function waiting() { try { var w = JSON.parse(get('sh-wait') || 'null'); return w && Date.now() - w.t < 1800000 ? w.e : ''; } catch (e) { return ''; } }

  // ---------- קישור כניסה למייל (בשני הדפים) ----------
  var lf = $('ma-login');
  if (lf) lf.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = $('ma-login-msg'), email = lf.elements.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say(msg, 'L’adresse e-mail ne semble pas valide.', true); return; }
    say(msg, 'Envoi…');
    api('/login', { email: email }).then(function (j) {
      if (j.ok) { say(msg, 'Si cet e-mail est enregistré chez nous, un lien de connexion est en route. Vérifiez aussi les spams. Ouvrez-le sur le même téléphone.'); codeBox(msg, email, loggedIn); }
      else say(msg, j.error === 'limit' ? 'Trop de demandes aujourd’hui. Réessayez demain.' : OFFLINE, true);
    }).catch(function () { say(msg, OFFLINE, true); });
  });

  function noToken() { set('sh-me', ''); }
  var loggedIn = function () { location.reload(); };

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
    var newBox = $('ma-new');
    // 10.12.2026: ברגע שיש מין, גיל, אזור ושם אפשר להעלות, בלי לעבור על כל השאלות
    var now = $('ma-now');
    if (now) {
      var nowSync = function () { now.hidden = !!missing(local()) || !form.hidden; };
      ['input', 'click', 'change'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(nowSync, 0); }); });
      now.addEventListener('click', function () { ga('sh_card_now'); open(); });
      setTimeout(nowSync, 0);
    }
    // מי שעוד לא רשום: אותו טופס, עם מייל ותיבת ההסכמה של ההרשמה. קישור הכניסה מתחתיו למי שכבר רשום
    function show() {
      var guest = !get('sh-me');
      newBox.hidden = !guest; joinBox.hidden = !guest; form.hidden = false; openBtn.parentNode.hidden = true;
      if (guest && !form.elements.email.value) form.elements.email.value = get('sh-prefill');
      syncPhoto();
    }
    // בודקים את הכרטיס לפני שרושמים, כדי שלא יירשמו וההעלאה תיפול
    function missing(k) {
      return k.gender !== 'm' && k.gender !== 'f' ? 'מי' : !(+k.age >= 18 && +k.age <= 99) ? 'age' : !k.area ? 'area' : String(k.name || '').trim().length < 2 ? 'name' : '';
    }
    // מחזיר Promise: true כשיש קוד אישי ואפשר להעלות
    function ensureMe(fail) {
      if (get('sh-me')) return Promise.resolve(true);
      var k = local(), bad = missing(k), email = form.elements.email.value.trim();
      if (bad) { fail(bad === 'מי' ? 'Choisissez « Homme » ou « Femme » dans la fiche (première question).' : ERR[bad]); return Promise.resolve(false); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { fail(window.shJoinErr.email); return Promise.resolve(false); }
      if (!form.elements.agree.checked) { fail(window.shJoinErr.agree); return Promise.resolve(false); }
      return window.shJoin({ email: email, gender: k.gender, age: parseInt(k.age, 10), area: k.area, status: k.taken ? 'taken' : 'free', shabbat: '', agree: true, ref: get('sh-ref'), src: get('sh-src') }).then(function (j) {
        if (j.error) { fail(window.shJoinErr[j.error] || OFFLINE); return false; }
        if (j.exists) {
          // נרשם קיים בדפדפן הזה בלי קוד אישי: שולחים קוד למייל, והכרטיס נשאר כאן
          if (window.shEv) window.shEv('upload_exists', true);
          lf.elements.email.value = email;
          return api('/login', { email: email }).then(function (l) {
            if (!l.ok) { fail(l.error === 'limit' ? 'Trop de tentatives aujourd’hui. Réessayez demain.' : OFFLINE); return false; }
            form.querySelector('[type="submit"]').disabled = false;
            say(msg, 'Vous êtes déjà inscrit 💛 Pour ajouter la fiche, saisissez le code envoyé par e-mail.'); codeBox(msg, email, loggedIn);
            return false;
          });
        }
        newBox.hidden = true; joinBox.hidden = true; $('ma-joined').hidden = false;
        return true;
      });
    }
    function open() {
      if (!built()) { say(state, 'Remplissez d’abord la fiche ci-dessus (c’est encore l’exemple), puis ajoutez-la.', true); return; }
      say(state, '');
      show(); ev('upload_open');
      if (!form.elements.contact.value) form.elements.contact.value = local().contact || '';
      preview(); setTimeout(preview, 900);
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function ev(t) { if (window.shEv) window.shEv(t, true); }
    // 11.12.2026: מי שהוריד או שלח את הכרטיס מקבל באותו רגע הצעה להעלות אותו
    var after = $('sk-after'), uploaded = false;
    ['sk-png', 'sk-pdf', 'sk-share'].forEach(function (id) {
      var b = $(id);
      if (b && after) b.addEventListener('click', function () { if (built() && !uploaded && form.hidden) after.hidden = false; });
    });
    var again = $('ma-after');
    if (again) again.addEventListener('click', function (e) { e.preventDefault(); ga('sh_card_after'); after.hidden = true; open(); $('maagar').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    function preview() { var c = $('sk-canvas'), i = $('ma-preview'); if (!c || !i) return; try { i.src = c.toDataURL('image/jpeg', .85); i.hidden = false; } catch (e) {} }
    ['input', 'click', 'change'].forEach(function (ev) { document.addEventListener(ev, function () { if (!form.hidden) setTimeout(preview, 150); }); });
    openBtn.addEventListener('click', function () { ga('sh_card_open'); open(); });
    var yes = $('ma-yes');
    if (yes) yes.addEventListener('click', function (e) { e.preventDefault(); ga('sh_card_yes'); open(); $('maagar').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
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

    // אחרי הקוד: ממשיכים להעלות לבד (אם חסרה הסכמה אחרי טעינה מחדש, הדפדפן יבקש לסמן)
    loggedIn = function () {
      newBox.hidden = true; joinBox.hidden = true;
      if (form.hidden) { location.reload(); return; }
      say(msg, 'Parfait ✓ Cliquez maintenant pour ajouter la fiche.');
      if (form.requestSubmit) form.requestSubmit();
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, m = mode(), btn = form.querySelector('[type="submit"]');
      var contact = f.contact.value.trim();
      if (contact.length < 5) { say(msg, 'Indiquez comment vous contacter (téléphone, e-mail, parent ou chadkhan). Sans cela, impossible de vous présenter.', true); f.contact.focus(); return; }
      var k0 = local(); k0.contact = contact; set('sh-kartis', JSON.stringify(k0));
      btn.disabled = true; say(msg, 'Envoi de la fiche…');
      var fail = function (text) { btn.disabled = false; say(msg, text, true); ev('upload_fail'); };
      var ready = m === 'none' ? Promise.resolve('') : shrink(get('sh-photo'));
      ready.then(function (jpg) {
        return ensureMe(fail).then(function (ok) {
        if (!ok) return;
        var t = get('sh-me');
        return api('/card/save', { t: t, card: local(), publish: true, declare: true, photoOk: m !== 'none', photoMode: m, suggest: f.suggest.checked }).then(function (j) {
          if (j.error === 'token') { noToken(); show(); fail('Un e-mail est nécessaire pour ajouter la fiche.'); return; }
          if (!j.ok) { fail(errText(j)); return; }
          return (jpg ? api('/card/photo', { t: t, jpg: jpg }) : Promise.resolve({ ok: true })).then(function (p) {
            if (!p.ok) { fail('Les données sont enregistrées, mais la photo n’a pas été envoyée. ' + errText(p)); return; }
            btn.disabled = false; say(msg, ''); form.hidden = true; $('ma-done').hidden = false;
            $('ma-done').scrollIntoView({ behavior: 'smooth', block: 'center' });
            ga('sh_card_upload'); ev('upload_done'); uploaded = true; if (after) after.hidden = true; if (window.toolUsed) window.toolUsed('shiduchim_kartis', { how: 'maagar' });
          });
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
    // הדף נטען מחדש בזמן שחיכו לקוד (קורה בדפדפן של וואטסאפ): מחזירים את שדה הקוד
    if (!get('sh-me') && built() && waiting()) { open(); form.elements.email.value = waiting(); codeBox(msg, waiting(), loggedIn); }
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
        $('mc-none').innerHTML = '<b>Votre fiche est prête sur ce téléphone ✓ Il ne reste qu’à dire « oui ».</b><div class="sh-row" style="margin-top:.6rem"><a class="sh-big" href="/kelim/shiduchim/kartis/#maagar">Oui, l’ajouter</a></div>';
    }
    function show(j) {
      say(msg, '');
      mine.hidden = false;
      var S = {
        pending: 'Fiche reçue, en attente de validation.',
        approved: 'Fiche validée ✓ Elle est visible dans la base.',
        rejected: 'Une petite correction est nécessaire avant validation : ' + j.note,
        hidden: 'La fiche est masquée pour le moment, le temps d’une vérification.'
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
      if (b.value === 'none' && !window.confirm('Supprimer la photo de la base ? Pour la remettre, il faudra l’envoyer à nouveau.')) return;
      api('/card/mode', { t: t, photoMode: b.value }).then(function (j) { if (j.ok) load(); else say(msg, errText(j), true); }).catch(function () { say(msg, OFFLINE, true); });
    });
    $('mc-del').addEventListener('click', function () {
      if (!window.confirm('Supprimer la fiche et la photo de la base ? Votre inscription à la liste est conservée.')) return;
      api('/card/delete', { t: t }).then(function (j) { if (j.ok) { empty(); say(msg, 'La fiche et la photo ont été supprimées du serveur.'); } else say(msg, errText(j), true); }).catch(function () { say(msg, OFFLINE, true); });
    });
    load();
  })();
})();
