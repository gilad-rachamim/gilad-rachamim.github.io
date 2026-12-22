// "קשר לחיים" – משותף לכל דפי /kelim/shiduchim/: פס ההקדשה, קליטת קישור הזמנה (?h=), הצטרפות לרשימת הפתיחה,
// אזור אישי (פנוי/תפוס, הזמנת חברים, מתנות). שרת: tools/shiduchim-worker. הקוד האישי נשמר ב-localStorage 'sh-me'.
(function () {
  'use strict';
  var API = 'https://shiduchim.gilad4049.workers.dev';
  try { var o = localStorage.getItem('sh-api'); if (o && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) API = o; } catch (e) {}
  var HOME = 'https://hakelim.com/kelim/shiduchim/';
  var HELP_WA = 'https://wa.me/972584049049?text=' + encodeURIComponent('Bonjour Gilad Rachamim, je me suis inscrit à « Kesher LaHaïm » et je n’ai personne à inviter pour l’instant. J’aimerais recevoir la fiche décorée :)');
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim', { how: how }); }
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function api(path, data) {
    var init = data ? { method: 'POST', keepalive: path === '/ev', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {};
    return fetch(API + path, init).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  }
  window.shApi = api;

  // ---------- מקור הגעה (utm) ומדידה אנונימית: רק סוג אירוע + מקור, בלי פרטים אישיים ----------
  var qs = new URLSearchParams(location.search);
  (function () {
    var s = (qs.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 20);
    var c = (qs.get('utm_campaign') || '').toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 18);
    var v = s ? (c ? s + '|' + c : s) : (qs.get('h') ? 'invite' : '');
    if (v && !get('sh-src')) set('sh-src', v);
  })();
  // once=true: פעם אחת לכל מכשיר ולכל סוג, כדי שהמספרים יהיו של אנשים ולא של לחיצות חוזרות
  function ev(type, once) {
    try {
      if (once) { if (get('sh-ev-' + type)) return; set('sh-ev-' + type, '1'); }
      api('/ev', { t: type, src: get('sh-src') }).catch(function () {});
      if (type === 'share_click') ga('sh_share', {});
    } catch (e) {}
  }
  function ga(name, p) { try { if (window.gtag) gtag('event', name, p || {}); } catch (e) {} }
  window.shEv = ev;
  // קישור לשיתוף: הקישור האישי אם כבר הצטרפו, אחרת קישור הדף עם utm (כדי שנדע שהגיעו מחבר)
  var REF_UTM = '&utm_source=whatsapp&utm_medium=nirshamim';
  function mine(code) { return HOME + '?h=' + code + REF_UTM; }
  window.shInvite = function (camp) {
    var c = get('sh-code');
    return c ? mine(c) : HOME + '?utm_source=invite&utm_campaign=' + (camp || 'share');
  };
  // לחיצות לכל מדרגה בסולם (7.12.2026): שותפים במיזם, הקדשה, כלי האירועים. נספרות גם ב-GA4 וגם בלוח
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a'); if (!a) return;
    var h = a.getAttribute('href') || '';
    var kind = a.getAttribute('data-sh') === 'shutaf' || a.hasAttribute('data-shutaf-wa') || h.indexOf('/kelim/shutafim/') === 0 ? 'shutaf'
      : h.indexOf('/kelim/shiduchim/hakdasha/') === 0 ? 'hakdasha' : h.indexOf('/kelim/eruim/') === 0 ? 'chupa' : '';
    if (a.getAttribute('data-sh') === 'share') ev('share_click');
    if (!kind) return;
    ga('sh_' + kind + '_click', { page: location.pathname, transport_type: 'beacon' });
    ev(kind + '_click');
  });
  // חזרה מהמייל לכלי
  if (qs.get('utm_source') === 'mail') { ga('sh_mail_back', { campaign: qs.get('utm_campaign') || '' }); ev('mail_back'); }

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
      b.appendChild(el('small', '', 'Le mérite collectif : chaque chidoukh qui démarre maintenant est grâce à vous'));
    });
  }).catch(function () {});

  // ---------- מונה ----------
  var cnt = $('sh-count');
  function counter() {
    if (!cnt) return;
    api('/count').then(function (j) {
      if (typeof j.n !== 'number') return;
      cnt.textContent = '';
      if (!j.n) { cnt.textContent = 'La liste vient d’ouvrir. Soyez parmi les premiers.'; }
      else { cnt.appendChild(el('b', '', String(j.n))); cnt.appendChild(document.createTextNode(j.open ? ' sont déjà inscrits' : ' sont déjà inscrits')); }
      cnt.hidden = false;
      var cc = $('sh-cards');
      if (cc && j.cards >= 20) { cc.textContent = ''; cc.appendChild(el('b', '', String(j.cards))); cc.appendChild(document.createTextNode(' fiches chidoukh déjà créées ici')); cc.hidden = false; }
    }).catch(function () {});
  }
  counter();

  // טקסטים שמתחלפים בפתיחה: השרת אומר אם המאגר פתוח
  var when = document.querySelectorAll('[data-sh-when]');
  if (when.length) api('/count').then(function (j) {
    if (!j.open) return;
    Array.prototype.forEach.call(when, function (n) { n.hidden = n.getAttribute('data-sh-when') !== 'open'; });
  }).catch(function () {});

  // ---------- להזמין: ווטסאפ, העתקה ומודעה לסטטוס, עם הקישור האישי ----------
  var SHARE = '« Kesher LaHaïm » vient d’ouvrir : des rencontres en vue du mariage, gratuites, et chaque fiche est vérifiée personnellement. J’ai pensé à toi 💚';
  function poster(done) {
    var c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = 1080; c.height = 1920;
    var g = x.createLinearGradient(0, 0, 1080, 1920); g.addColorStop(0, '#d6185e'); g.addColorStop(1, '#ff8a3d');
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
    x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#fff';
    function line(t, y, size) { x.font = '800 ' + size + 'px Heebo, Arial, sans-serif'; x.fillText(t, 540, y, 980); }
    line('Envie de', 330, 150); line('vous marier ?', 500, 170);
    x.fillStyle = '#ffe14d'; line('Gratuit !', 760, 240);
    x.fillStyle = '#fff'; line('Kesher LaHaïm 💍', 1000, 120);
    line('Rencontres sérieuses vers le mariage', 1120, 66); line('Chaque fiche est vérifiée', 1220, 66);
    line('Sans abonnement, sans publicité', 1320, 66); line('☕ Le premier café est offert', 1420, 66);
    x.fillStyle = '#fff'; x.fillRect(90, 1530, 900, 150);
    x.fillStyle = '#b1104c'; x.direction = 'ltr'; line('hakelim.com/kelim/shiduchim', 1630, 58);
    x.direction = 'rtl'; x.fillStyle = '#fff'; line('Projet de ‘hessed, non lucratif', 1800, 50);
    c.toBlob(done, 'image/png');
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-sh-invite]'), function (box) {
    var where = box.getAttribute('data-sh-invite'), row = el('div', 'sh-row'), note = el('p', 'sh-msg', '');
    function url() { return window.shInvite(where); }
    var wa = el('a', 'sh-big', 'Envoyer à un ami sur WhatsApp'); wa.target = '_blank'; wa.rel = 'noopener';
    function fill() { wa.href = 'https://wa.me/?text=' + encodeURIComponent(SHARE + url()); }
    fill(); wa.addEventListener('click', function () { fill(); ev('share_click'); });
    var cp = el('button', 'btn btn-line', 'Copier le lien'); cp.type = 'button';
    cp.addEventListener('click', function () {
      ev('share_click');
      var u = url();
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(function () { note.textContent = 'Lien copié ✓'; }, function () { note.textContent = u; });
      else note.textContent = u;
    });
    var ad = el('button', 'btn btn-line', 'Affiche pour le statut'); ad.type = 'button';
    ad.addEventListener('click', function () {
      poster(function (b) {
        ev('share_click');
        var f = new File([b], 'kesher-lachaim.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], text: SHARE + url() }).catch(function () {}); return; }
        var a = el('a'); a.href = URL.createObjectURL(b); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
        note.textContent = 'L’affiche est téléchargée. Publiez-la en statut et ajoutez le lien.';
      });
    });
    row.appendChild(wa); row.appendChild(cp); row.appendChild(ad); box.appendChild(row); box.appendChild(note);
  });

  // ---------- הצטרפות ----------
  var form = $('sh-join'), me = $('sh-mebox');
  var ERR = {
    email: 'L’adresse e-mail ne semble pas valide.', gender: 'Choisissez : homme ou femme.', age: 'L’inscription est ouverte à partir de 18 ans.', area: 'Choisissez une région.',
    agree: 'Il faut accepter la déclaration pour s’inscrire.', limit: 'Trop d’inscriptions depuis le même réseau aujourd’hui. Réessayez demain.'
  };
  function say(node, text, bad) { node.textContent = text; node.className = 'sh-msg' + (bad ? ' err' : ''); }
  function pressed(group) { var b = form.querySelector('[data-g="' + group + '"] [aria-pressed="true"]'); return b ? b.value : ''; }
  if (form) {
    form.addEventListener('click', function (e) {
      var b = e.target.closest('[data-g] button'); if (!b) return;
      Array.prototype.forEach.call(b.parentNode.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
    // מילוי מראש של המייל למי שהגיע מדף המתנה "30 שאלות" (4.12.2026)
    try { var pm = get('sh-prefill'); if (pm && !form.elements.email.value) form.elements.email.value = pm; } catch (e) {}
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
        status: pressed('status') || 'free', shabbat: pressed('shabbat'), agree: form.elements.agree.checked, ref: get('sh-ref'), src: get('sh-src') };
      var bad = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) ? 'email' : !d.gender ? 'gender' : !(d.age >= 18 && d.age <= 99) ? 'age' : !d.area ? 'area' : !d.agree ? 'agree' : '';
      if (bad) { say(msg, ERR[bad], true); return; }
      btn.disabled = true; say(msg, 'Enregistrement…');
      join(d).then(function (j) {
        btn.disabled = false;
        if (j.error) { say(msg, ERR[j.error] || 'Impossible d’enregistrer pour l’instant. Réessayez dans quelques minutes.', true); return; }
        if (j.exists) { say(msg, 'Cet e-mail est déjà sur la liste. L’espace personnel s’ouvre sur le téléphone utilisé pour l’inscription, ou via le lien envoyé par e-mail.'); loginButton(msg, d.email); return; }
        say(msg, ''); counter(); showMe(true); goBack(msg);
      }).catch(function () { btn.disabled = false; say(msg, 'Pas de connexion au serveur pour le moment. Réessayez dans quelques minutes.', true); });
    });
  }

  // הרשמה אחת לכל המקומות (דף הפתיחה, ובונה הכרטיס שרושם ומעלה בלחיצה אחת)
  function join(d) {
    return api('/join', d).then(function (j) {
      if (j.error || j.exists) return j;
      set('sh-me', j.token); set('m30-kg', d.gender); kitMail(d.email, d.gender, j.token, j.code); used('join'); set('sh-prefill', ''); if (d.ref) ga('sh_ref_join', { src: get('sh-src') }); try { if (window.gtag) gtag('event', 'sh_join', { src: get('sh-src') }); if (window.fbq) fbq('track', 'CompleteRegistration', { content_name: 'kesher_lachaim_join' }); } catch (e2) {}
      return j;
    });
  }
  window.shJoin = join;
  window.shJoinErr = ERR;

  // מי שהגיע להירשם מתוך בונה הכרטיס חוזר לשם להעלות אותו (השהיה קצרה כדי שהמדידה והמייל יישלחו)
  function goBack(msg) {
    var to = { kartis: '/kelim/shiduchim/kartis/#maagar', maagar: '/kelim/shiduchim/maagar/' }[get('sh-back')];
    if (!to) return;
    set('sh-back', '');
    if (msg) say(msg, 'Inscription réussie ! Nous vous ramenons…');
    setTimeout(function () { location.href = to; }, 1500);
  }
  function loginButton(msg, email) {
    var b = el('button', 'btn btn-line btn-sm', 'M’envoyer un lien de connexion par e-mail'); b.type = 'button';
    b.onclick = function () {
      b.disabled = true;
      api('/login', { email: email }).then(function (j) { say(msg, j.ok ? 'Un lien de connexion arrive par e-mail. Vérifiez aussi les spams.' : 'Envoi impossible pour l’instant. Réessayez plus tard.', !j.ok); })
        .catch(function () { b.disabled = false; });
    };
    msg.appendChild(document.createElement('br')); msg.appendChild(b);
  }

  // 5.12.2026: המתנה השנייה (מה כותבים אחרי הפגישה) נשלחת גם במייל, דרך צינור הלידים (מקור "קשר לחיים: הצטרפות")
  function kitMail(email, g, token, code) {
    try {
      var fd = new FormData();
      fd.append('email', email); fd.append('מקור', 'קשר לחיים: הצטרפות'); fd.append('מגדר', g); fd.append('קוד', token || ''); fd.append('הזמנה', code || ''); fd.append('_page', location.pathname);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { fd.append(k, qs.get(k) || ''); });
      fetch('https://script.google.com/macros/s/AKfycbxgWe4xxaclqfzmOD_E0hOg2XDr2genZZyvAcf0hpHw_AHkgvQAqDop-XjdURdARYNx-Q/exec', { method: 'POST', body: fd, mode: 'no-cors', keepalive: true }).catch(function () {});
    } catch (e) {}
  }

  // ---------- אזור אישי ----------
  function showMe(scroll) {
    var t = get('sh-me');
    if (!me || !t) return;
    api('/me', { t: t }).then(function (j) {
      if (j._status === 404) { set('sh-me', ''); return; }
      if (j.ok) { render(j, t, scroll); if (location.hash === '#me') goBack(); }
    }).catch(function () {});
  }
  function render(j, t, scroll) {
    set('sh-code', j.code);
    var invite = mine(j.code), personal = HOME + '#me=' + t;
    if (form) form.hidden = true;
    me.hidden = false;
    $('sh-free').setAttribute('aria-pressed', j.status === 'free' ? 'true' : 'false');
    $('sh-taken').setAttribute('aria-pressed', j.status === 'taken' ? 'true' : 'false');
    $('sh-state').textContent = j.status === 'free' ? 'Votre statut chez nous : disponible.' : 'Votre statut chez nous : pris(e) en ce moment. Bonne chance ! Vous pouvez repasser à « Disponible » à tout moment.';
    $('sh-refs').textContent = j.referrals === 0 ? 'Aucun ami ne s’est encore inscrit avec votre lien.' : j.referrals === 1 ? 'Un ami s’est déjà inscrit grâce à vous. Encore un et la fiche dorée est à vous !' : j.referrals + ' amis se sont inscrits grâce à vous. Merci !';
    var gold = j.referrals >= 2;
    $('sh-gold').hidden = !gold; $('sh-nogold').hidden = gold;
    if (gold) set('sh-zahav', '1');
    var text = 'Je me suis inscrit à « Kesher LaHaïm » : des chidoukhim pour ceux qui veulent vraiment se marier, gratuits et avec des cadeaux. Vous me connaissez, alors cela pourrait peut-être vous convenir aussi ?' + invite;
    $('sh-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
    $('sh-help').href = HELP_WA;
    if ($('sh-sheli')) $('sh-sheli').href = '/kelim/shiduchim/sheli/?c=' + j.code;
    $('sh-copy').onclick = function () { copy(text, this, 'Copié ✓'); used('invite_copy'); ev('share_click'); };
    $('sh-copyme').onclick = function () { copy(personal, this, 'Lien personnel copié ✓'); };
    $('sh-wa').onclick = function () { used('invite_wa'); ev('share_click'); };
    if (scroll) me.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function copy(text, btn, done) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = done; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('À copier :', text); });
  }
  if (me) {
    me.addEventListener('click', function (e) {
      var s = e.target.closest('[data-status]'), t = get('sh-me');
      if (s) api('/status', { t: t, status: s.getAttribute('data-status') }).then(function (j) { if (j.ok) { render(j, t); used('status'); } })
        .catch(function () { $('sh-state').textContent = 'Mise à jour impossible pour l’instant. Réessayez.'; });
      if (e.target.closest('#sh-leave') && window.confirm('Vous retirer de la liste d’ouverture ? Vos données seront effacées.')) {
        api('/leave', { t: t }).then(function (j) { if (j.ok) { set('sh-me', ''); me.hidden = true; if (form) { form.hidden = false; form.reset(); say($('sh-join-msg'), 'Vos données ont été effacées. Vous pouvez toujours revenir.'); } counter(); } }).catch(function () {});
      }
      // "התארסתי": סימון בלבד, לא נשלחת שום הודעה
      if (e.target.closest('#sh-engaged') && window.confirm('Mazal tov ! Indiquer que vous vous êtes fiancé(e) ?')) {
        api('/status', { t: t, status: 'engaged' }).then(function (j) { if (j.ok) { render(j, t); $('sh-state').textContent = 'Mazal tov !! 🎉 Puissiez-vous construire un foyer fidèle en Israël.'; used('engaged'); ev('engaged', true); } })
          .catch(function () { $('sh-state').textContent = 'Mise à jour impossible pour l’instant. Réessayez.'; });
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
