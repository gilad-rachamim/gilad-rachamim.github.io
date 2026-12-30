/* החדשות ב-3 דקות – מציג את הסיכום האחרון מהשרת kelim-news (tools/news-worker). */
(function () {
  'use strict';
  var API = 'https://kelim-news.gilad4049.workers.dev';
  var TOOL = 'chadashot';
  var KEY = 'kelim_chadashot_topics';
  var NAMES = { main: 'L\'essentiel', haredi: 'Communauté haredi', economy: 'Économie et votre portefeuille', good: '☀️ Bonne nouvelle de la semaine' };
  var $ = function (id) { return document.getElementById(id); };
  var ed = null;
  var PAGE = 'https://hakelim.com/kelim/machshev/chadashot/';
  var PHONE = 'Sur un téléphone casher : 077-2253345 poste 8 (en hébreu)';
  // מאיפה הגיעו (utm_source בקישור) – נספר בשרת וב-Google Analytics
  var FROM = (function () {
    var s = '';
    try { s = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase(); } catch (e) {}
    if (s === 'facebook') s = 'fb';
    return ['fb', 'wa', 'wag', 'qr', 'share', 'home', 'tg'].indexOf(s) > -1 ? s : 'web';
  })();
  function friendText() {
    return 'J\'ai trouvé quelque chose de bien : un résumé d\'actualité serein 3 fois par jour. 5 points courts, sans rafraîchir toutes les quinze minutes. Ligne éditoriale casher, gratuit et sans publicité.\n' +
      PAGE + '?utm_source=share\n' + PHONE;
  }

  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shown() { var t = load(); return ['main'].concat(['haredi', 'economy'].filter(function (k) { return t[k] !== false; })).concat(['good']); }

  function nextRun() {
    var h = new Date().getHours();
    return h < 7 ? '07:00' : h < 13 ? '13:00' : h < 20 ? '20:00' : 'Demain à 07:00';
  }

  function render() {
    if (!ed) return;
    $('nw-ed').textContent = 'Résumé ' + ed.name + ' – ' + ed.date.day + ', ' + ed.date.he;
    $('nw-when').textContent = 'Publié à ' + ed.time + ' · Prochain : ' + nextRun();
    var note = $('nw-note');
    if (ed.mode === 'titles') { note.hidden = false; note.textContent = 'Cette fois, seulement les gros titres de chaque site, avec un lien. Le résumé complet, rédigé dans nos propres mots, arrive bientôt.'; }
    else note.hidden = true;
    var html = '';
    shown().forEach(function (sec) {
      var pts = (ed.sections && ed.sections[sec]) || [];
      if (!pts.length) return;
      html += '<section class="nw-sec"><h2>' + NAMES[sec] + '</h2><ol class="nw-list">';
      pts.forEach(function (p, i) {
        html += '<li>' + esc(p.text) + '<div class="nw-src">' + p.sources.map(function (s) {
          return '<a href="' + esc(s.link) + '" target="_blank" rel="noopener nofollow">' + esc(s.name) + '</a>';
        }).join('') + '<button type="button" class="no-print" data-sec="' + sec + '" data-i="' + i + '">J\'ai trouvé une erreur</button></div></li>';
      });
      html += '</ol></section>';
    });
    $('nw-body').innerHTML = html || '<p class="nw-wait">Ce résumé ne contient aucun point.</p>';
    $('nw-wa').href = 'https://wa.me/?text=' + encodeURIComponent(asText());
    var wag = ed.links && ed.links.wag;
    if (wag && /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/.test(wag)) { $('nw-wag-a').href = wag; $('nw-wag').hidden = false; }
    var wa = ed.links && ed.links.wa;
    if (wa && /^https:\/\/(www\.)?whatsapp\.com\/channel\//.test(wa)) { $('nw-chan-a').href = wa; $('nw-chan').hidden = false; }
    var tg = ed.links && ed.links.tg;
    if (tg && /^https:\/\/t\.me\/[A-Za-z0-9_]+$/.test(tg)) { $('nw-tg-a').href = tg; $('nw-tg').hidden = false; }
  }

  function asText() {
    if (!ed) return '';
    var out = ['📰 L\'actualité en 3 minutes – ' + ed.name + ', ' + ed.date.day + ' ' + ed.date.he, ''];
    shown().forEach(function (sec) {
      var pts = (ed.sections && ed.sections[sec]) || [];
      if (!pts.length) return;
      if (sec !== 'main') out.push('', '*' + NAMES[sec] + '*');
      pts.forEach(function (p, i) { out.push((i + 1) + '. ' + p.text); });
    });
    out.push('', 'Tous les points avec un lien vers la source :', PAGE + '?utm_source=wa', PHONE);
    return out.join('\n');
  }

  function renderOld(list) {
    var box = $('nw-old-list'), html = '';
    (list || []).slice(1, 7).forEach(function (e) {
      html += '<h3>' + esc(e.name) + ' – ' + esc(e.date.day) + ', ' + esc(e.date.he) + ' (' + esc(e.time) + ')</h3>';
      ((e.sections && e.sections.main) || []).forEach(function (p, i) { html += '<p>' + (i + 1) + '. ' + esc(p.text) + '</p>'; });
    });
    box.innerHTML = html || '<p>Aucun pour l\'instant.</p>';
    if (window.chadashotMissed) window.chadashotMissed(list, ed && ed.at);
  }

  function report(sec, i) {
    var p = ed.sections[sec][+i];
    var note = window.prompt('Qu\'est-ce qui est inexact ? (Vous pouvez aussi laisser ce champ vide)\n\n' + p.text, '');
    if (note === null) return;
    fetch(API + '/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: p.text, note: note }) })
      .then(function () { alert('Merci ! Nous vérifierons et corrigerons.'); }).catch(function () { alert('Non envoyé. Réessayez plus tard.'); });
    used('report');
  }

  // ---------- התראות (Web Push) – ה-sw.js של הכלים מציג אותן ----------
  var VAPID = 'BPxymKHPzzngtKfi76udfvM1hE6-kUOHtVsS0pZbjd1d9TBLs-o0b4oiIoAPQ8-jHWU99FjEHLL60iC49mrGPyc';
  function b64ToBytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var r = atob(s + '==='.slice((s.length + 3) % 4)); var a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  function pushMsg(t) { $('nw-push-msg').textContent = t; }
  function bellState(on) { $('nw-bell').textContent = on ? '🔕 Désactiver les notifications' : '🔔 Recevoir 3 fois par jour'; $('nw-bell').dataset.on = on ? '1' : ''; }
  function initPush() {
    var ua = navigator.userAgent;
    $('nw-join-tg').addEventListener('click', function () { used('join_telegram'); });
    $('nw-chrome').addEventListener('click', function () { used('open_chrome'); });
    if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) {
      $('nw-bell').hidden = true;
      if (/iPhone|iPad/.test(ua)) $('nw-ios').hidden = false;
      else if (/Android/.test(ua)) { $('nw-chrome').hidden = false; pushMsg('Les notifications ne peuvent pas être activées ici. Ouvrez la page dans Chrome et touchez la cloche.'); }
      else pushMsg('Ce navigateur ne prend pas en charge les notifications. Vous pouvez recevoir le résumé sur Telegram.');
      return;
    }
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { bellState(!!sub); }).catch(function () {});
    $('nw-bell').addEventListener('click', function () {
      var btn = this, done = function () { btn.disabled = false; };
      btn.disabled = true;
      navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription().then(function (sub) {
          if (btn.dataset.on && sub) {
            return fetch(API + '/unsubscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: sub.endpoint }) })
              .catch(function () {}).then(function () { return sub.unsubscribe(); })
              .then(function () { bellState(false); pushMsg('Notifications désactivées. Vous pouvez les réactiver à tout moment.'); used('push_off'); });
          }
          return Notification.requestPermission().then(function (perm) {
            if (perm !== 'granted') { if (/; wv\)|FBAN|FBAV|Instagram/.test(navigator.userAgent)) $('nw-chrome').hidden = false; pushMsg('Les notifications sont bloquées dans votre navigateur. Vous pouvez les autoriser dans les paramètres du site (le cadenas à côté de l\'adresse) et réessayer.'); return; }
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID) }).then(function (s) {
              return fetch(API + '/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: s.endpoint }) });
            }).then(function (r) {
              if (!r.ok) throw new Error('subscribe');
              bellState(true); pushMsg('Parfait ! Vous recevrez une notification à la parution du résumé : 07:00, 13:00, 20:00, et à la sortie de Chabbat (samedi soir). Prochain : ' + nextRun() + '.'); used('push_on');
              if (window.gtag) window.gtag('event', 'push_subscribe', { tool: TOOL });
              reg.showNotification('Inscription confirmée ✓ L\'actualité en 3 minutes', { body: 'Le prochain résumé arrivera ici : ' + nextRun(), icon: '/assets/icon-kelim-192.png', lang: 'he', dir: 'rtl', tag: 'kelim-news', data: { url: '/kelim/machshev/chadashot/' } }).catch(function () {});
            });
          });
        });
      }).catch(function () { pushMsg('L\'inscription n\'a pas fonctionné. Réessayez dans un instant.'); }).then(done, done);
    });
  }

  function init() {
    // מי שהגיע מסטטוס או מקישור ששותף: ישר לכפתור ההצטרפות
    if (/utm_source=(whatsapp|share|openchrome)/.test(location.search)) setTimeout(function () { $('nw-push').scrollIntoView({ block: 'center' }); }, 300);
    initPush();
    var t = load();
    document.querySelectorAll('#nw-topics input').forEach(function (cb) {
      cb.checked = t[cb.dataset.topic] !== false;
      cb.addEventListener('change', function () { var o = load(); o[cb.dataset.topic] = cb.checked; save(o); render(); used('topic'); });
    });
    $('nw-body').addEventListener('click', function (e) { var b = e.target.closest('button[data-sec]'); if (b) report(b.dataset.sec, b.dataset.i); });
    $('nw-copy').addEventListener('click', function () {
      var txt = asText(), btn = this;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
        btn.textContent = 'Copié ✓'; setTimeout(function () { btn.textContent = 'Copier le résumé'; }, 2000);
      }).catch(function () { window.prompt('Copiez à partir d\'ici :', txt); });
      used('copy');
    });
    $('nw-wa').addEventListener('click', function () { used('wa'); });
    $('nw-friend').href = 'https://wa.me/?text=' + encodeURIComponent(friendText());
    $('nw-friend').addEventListener('click', function () { used('friend'); });
    $('nw-wag-a').addEventListener('click', function () { used('group'); });
    $('nw-chan-a').addEventListener('click', function () { used('channel'); });
    $('nw-tg-a').addEventListener('click', function () { used('telegram'); });
    $('nw-fb').addEventListener('click', function () { used('facebook'); });
    // 24.11.2026: שמע וסרטון של המהדורה + מהירות + שיתוף רחב
    (function () {
      var au = $('nw-audio'); if (!au) return;
      var FILES = 'https://kelim-news.gilad4049.workers.dev/media/latest.';
      function ga(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) {} }
      var sp = parseFloat(localStorage.getItem('nw-speed') || '1') || 1;
      function setSpeed(v) {
        sp = v; au.playbackRate = v; try { localStorage.setItem('nw-speed', String(v)); } catch (e) {}
        document.querySelectorAll('.nw-speeds [data-speed]').forEach(function (b) { b.classList.toggle('on', parseFloat(b.dataset.speed) === v); });
      }
      setSpeed(sp);
      au.addEventListener('play', function () { au.playbackRate = sp; ga('news_audio_play'); used('audio'); });
      document.querySelectorAll('.nw-speeds [data-speed]').forEach(function (b) {
        b.addEventListener('click', function () { setSpeed(parseFloat(b.dataset.speed)); ga('news_speed', { speed: b.dataset.speed }); });
      });
      $('nw-dl').addEventListener('click', function () { ga('news_download', { kind: 'mp3' }); });
      var vd = $('nw-video'), vt = $('nw-vtoggle');
      vt.addEventListener('click', function () {
        if (vd.hidden) { if (!vd.src) vd.src = FILES + 'mp4'; vd.hidden = false; vt.textContent = 'Masquer la vidéo'; vd.play().catch(function () {}); }
        else { vd.pause(); vd.hidden = true; vt.textContent = '🎬 Regarder la vidéo'; }
      });
      vd.addEventListener('play', function () { ga('news_video_play'); used('video'); });
      // שיתוף: קישור לדף + שורה קצרה; מהטלפון – חלון השיתוף המובנה (ווטסאפ, טלגרם, מייל וכל אפליקציה אחרת)
      var LINK = PAGE + '?utm_source=share', MSG = 'L\'actualité en 3 minutes : un résumé serein, à écouter également et sous forme de courte vidéo. Gratuit.', ENC = encodeURIComponent;
      $('nw-s-wa').href = 'https://wa.me/?text=' + ENC(MSG + '\n' + LINK);
      $('nw-s-tg').href = 'https://t.me/share/url?url=' + ENC(LINK) + '&text=' + ENC(MSG);
      $('nw-s-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + ENC(LINK);
      $('nw-s-mail').href = 'mailto:?subject=' + ENC('Les nouvelles en 3 minutes') + '&body=' + ENC(MSG + '\n' + LINK);
      $('nw-s-sms').href = 'sms:?&body=' + ENC(MSG + ' ' + LINK);
      ['wa', 'tg', 'fb', 'mail', 'sms'].forEach(function (k) { $('nw-s-' + k).addEventListener('click', function () { ga('news_share', { via: k }); used('share_' + k); }); });
      $('nw-s-copy').addEventListener('click', function () {
        var b = this; (navigator.clipboard ? navigator.clipboard.writeText(LINK) : Promise.reject()).then(function () {
          b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier le lien'; }, 2000);
        }).catch(function () { window.prompt('Copiez à partir d\'ici :', LINK); });
        ga('news_share', { via: 'copy' }); used('share_copy');
      });
      var ns = $('nw-nativeshare');
      if (navigator.share) ns.addEventListener('click', function () { navigator.share({ title: 'Les nouvelles en 3 minutes', text: MSG, url: LINK }).catch(function () {}); ga('news_share', { via: 'native' }); used('share_native'); });
      else ns.hidden = true;
    })();

    fetch(API + '/latest?from=' + FROM, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || j.empty) {
        $('nw-ed').textContent = 'Le premier résumé arrive bientôt';
        $('nw-body').innerHTML = '<p class="nw-wait">Prochain résumé : ' + nextRun() + '.</p>';
        return;
      }
      ed = j; render(); used('view');
      return fetch(API + '/history').then(function (r) { return r.json(); }).then(renderOld);
    }).catch(function () {
      $('nw-ed').textContent = 'Le résumé ne s\'est pas chargé';
      $('nw-body').innerHTML = '<p class="nw-wait">Le filtre de contenu de votre téléphone bloque peut-être le serveur des résumés. Vous pouvez l\'écouter (en hébreu) sur la ligne des outils : 077-2253345, poste 8.</p>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
