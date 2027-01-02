/* החדשות ב-3 דקות – מציג את הסיכום האחרון מהשרת kelim-news (tools/news-worker). */
(function () {
  'use strict';
  var API = 'https://kelim-news.gilad4049.workers.dev';
  var TOOL = 'chadashot';
  var KEY = 'kelim_chadashot_topics';
  var NAMES = { main: 'Lo esencial', haredi: 'Comunidad jaredí', economy: 'Economía y su bolsillo', good: '☀️ Buenas noticias de esta semana' };
  var $ = function (id) { return document.getElementById(id); };
  var ed = null;
  var PAGE = 'https://hakelim.com/kelim/machshev/chadashot/';
  var PHONE = 'En un teléfono kosher: 077-2253345 ext. 8 (en hebreo)';
  // מאיפה הגיעו (utm_source בקישור) – נספר בשרת וב-Google Analytics
  var FROM = (function () {
    var s = '';
    try { s = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase(); } catch (e) {}
    if (s === 'facebook') s = 'fb';
    return ['fb', 'wa', 'wag', 'qr', 'share', 'home', 'tg'].indexOf(s) > -1 ? s : 'web';
  })();
  function friendText() {
    return 'Encontré algo bueno: un resumen de noticias tranquilo 3 veces al día. 5 puntos breves, sin actualizar cada cuarto de hora. Línea editorial kosher, gratis y sin anuncios.\n' +
      PAGE + '?utm_source=share\n' + PHONE;
  }

  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shown() { var t = load(); return ['main'].concat(['haredi', 'economy'].filter(function (k) { return t[k] !== false; })).concat(['good']); }

  function nextRun() {
    var h = new Date().getHours();
    return h < 7 ? '07:00' : h < 13 ? '13:00' : h < 20 ? '20:00' : 'Mañana a las 07:00';
  }

  function render() {
    if (!ed) return;
    $('nw-ed').textContent = 'Resumen ' + ed.name + ' – ' + ed.date.day + ', ' + ed.date.he;
    $('nw-when').textContent = 'Publicado a las ' + ed.time + ' · Próximo: ' + nextRun();
    var note = $('nw-note');
    if (ed.mode === 'titles') { note.hidden = false; note.textContent = 'Esta vez solo los titulares principales de cada sitio, con un enlace. El resumen completo, con nuestras propias palabras, llegará pronto.'; }
    else note.hidden = true;
    var html = '';
    shown().forEach(function (sec) {
      var pts = (ed.sections && ed.sections[sec]) || [];
      if (!pts.length) return;
      html += '<section class="nw-sec"><h2>' + NAMES[sec] + '</h2><ol class="nw-list">';
      pts.forEach(function (p, i) {
        html += '<li>' + esc(p.text) + '<div class="nw-src">' + p.sources.map(function (s) {
          return '<a href="' + esc(s.link) + '" target="_blank" rel="noopener nofollow">' + esc(s.name) + '</a>';
        }).join('') + '<button type="button" class="no-print" data-sec="' + sec + '" data-i="' + i + '">Encontré un error</button></div></li>';
      });
      html += '</ol></section>';
    });
    $('nw-body').innerHTML = html || '<p class="nw-wait">Este resumen no tiene puntos.</p>';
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
    var out = ['📰 Las noticias en 3 minutos – ' + ed.name + ', ' + ed.date.day + ' ' + ed.date.he, ''];
    shown().forEach(function (sec) {
      var pts = (ed.sections && ed.sections[sec]) || [];
      if (!pts.length) return;
      if (sec !== 'main') out.push('', '*' + NAMES[sec] + '*');
      pts.forEach(function (p, i) { out.push((i + 1) + '. ' + p.text); });
    });
    out.push('', 'Todos los puntos con un enlace a la fuente:', PAGE + '?utm_source=wa', PHONE);
    return out.join('\n');
  }

  function renderOld(list) {
    var box = $('nw-old-list'), html = '';
    (list || []).slice(1, 7).forEach(function (e) {
      html += '<h3>' + esc(e.name) + ' – ' + esc(e.date.day) + ', ' + esc(e.date.he) + ' (' + esc(e.time) + ')</h3>';
      ((e.sections && e.sections.main) || []).forEach(function (p, i) { html += '<p>' + (i + 1) + '. ' + esc(p.text) + '</p>'; });
    });
    box.innerHTML = html || '<p>Todavía no hay nada.</p>';
    if (window.chadashotMissed) window.chadashotMissed(list, ed && ed.at);
  }

  function report(sec, i) {
    var p = ed.sections[sec][+i];
    var note = window.prompt('¿Qué está inexacto? (También puede dejarlo en blanco)\n\n' + p.text, '');
    if (note === null) return;
    fetch(API + '/report', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text: p.text, note: note }) })
      .then(function () { alert('¡Gracias! Lo revisaremos y lo corregiremos.'); }).catch(function () { alert('No se envió. Intente más tarde.'); });
    used('report');
  }

  // ---------- התראות (Web Push) – ה-sw.js של הכלים מציג אותן ----------
  var VAPID = 'BPxymKHPzzngtKfi76udfvM1hE6-kUOHtVsS0pZbjd1d9TBLs-o0b4oiIoAPQ8-jHWU99FjEHLL60iC49mrGPyc';
  function b64ToBytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var r = atob(s + '==='.slice((s.length + 3) % 4)); var a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  function pushMsg(t) { $('nw-push-msg').textContent = t; }
  function bellState(on) { $('nw-bell').textContent = on ? '🔕 Desactivar notificaciones' : '🔔 Recíbalas 3 veces al día'; $('nw-bell').dataset.on = on ? '1' : ''; }
  function initPush() {
    var ua = navigator.userAgent;
    $('nw-join-tg').addEventListener('click', function () { used('join_telegram'); });
    $('nw-chrome').addEventListener('click', function () { used('open_chrome'); });
    if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) {
      $('nw-bell').hidden = true;
      if (/iPhone|iPad/.test(ua)) $('nw-ios').hidden = false;
      else if (/Android/.test(ua)) { $('nw-chrome').hidden = false; pushMsg('No se pueden activar las notificaciones aquí. Abra la página en Chrome y toque la campana.'); }
      else pushMsg('Este navegador no admite notificaciones. Puede recibir el resumen por Telegram.');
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
              .then(function () { bellState(false); pushMsg('Notificaciones desactivadas. Puede volver a activarlas en cualquier momento.'); used('push_off'); });
          }
          return Notification.requestPermission().then(function (perm) {
            if (perm !== 'granted') { if (/; wv\)|FBAN|FBAV|Instagram/.test(navigator.userAgent)) $('nw-chrome').hidden = false; pushMsg('Las notificaciones están bloqueadas en su navegador. Puede permitirlas en la configuración del sitio (el candado junto a la dirección) e intentar de nuevo.'); return; }
            return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID) }).then(function (s) {
              return fetch(API + '/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: s.endpoint }) });
            }).then(function (r) {
              if (!r.ok) throw new Error('subscribe');
              bellState(true); pushMsg('¡Listo! Recibirá una notificación cuando salga el resumen: 07:00, 13:00, 20:00 y en Motzaei Shabat (sábado por la noche). Próximo: ' + nextRun() + '.'); used('push_on');
              if (window.gtag) window.gtag('event', 'push_subscribe', { tool: TOOL });
              reg.showNotification('Está suscrito ✓ Las noticias en 3 minutos', { body: 'El próximo resumen llegará aquí: ' + nextRun(), icon: '/assets/icon-kelim-192.png', lang: 'he', dir: 'rtl', tag: 'kelim-news', data: { url: '/kelim/machshev/chadashot/' } }).catch(function () {});
            });
          });
        });
      }).catch(function () { pushMsg('La suscripción no funcionó. Intente de nuevo en un momento.'); }).then(done, done);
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
        btn.textContent = 'Copiado ✓'; setTimeout(function () { btn.textContent = 'Copiar el resumen'; }, 2000);
      }).catch(function () { window.prompt('Copie desde aquí:', txt); });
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
        if (vd.hidden) { if (!vd.src) vd.src = FILES + 'mp4'; vd.hidden = false; vt.textContent = 'Ocultar el video'; vd.play().catch(function () {}); }
        else { vd.pause(); vd.hidden = true; vt.textContent = '🎬 Ver el video'; }
      });
      vd.addEventListener('play', function () { ga('news_video_play'); used('video'); });
      // שיתוף: קישור לדף + שורה קצרה; מהטלפון – חלון השיתוף המובנה (ווטסאפ, טלגרם, מייל וכל אפליקציה אחרת)
      var LINK = PAGE + '?utm_source=share', MSG = 'Las noticias en 3 minutos: un resumen tranquilo, también para escuchar y como video corto. Gratis.', ENC = encodeURIComponent;
      $('nw-s-wa').href = 'https://wa.me/?text=' + ENC(MSG + '\n' + LINK);
      $('nw-s-tg').href = 'https://t.me/share/url?url=' + ENC(LINK) + '&text=' + ENC(MSG);
      $('nw-s-fb').href = 'https://www.facebook.com/sharer/sharer.php?u=' + ENC(LINK);
      $('nw-s-mail').href = 'mailto:?subject=' + ENC('Las noticias en 3 minutos') + '&body=' + ENC(MSG + '\n' + LINK);
      $('nw-s-sms').href = 'sms:?&body=' + ENC(MSG + ' ' + LINK);
      ['wa', 'tg', 'fb', 'mail', 'sms'].forEach(function (k) { $('nw-s-' + k).addEventListener('click', function () { ga('news_share', { via: k }); used('share_' + k); }); });
      $('nw-s-copy').addEventListener('click', function () {
        var b = this; (navigator.clipboard ? navigator.clipboard.writeText(LINK) : Promise.reject()).then(function () {
          b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = 'Copiar enlace'; }, 2000);
        }).catch(function () { window.prompt('Copie desde aquí:', LINK); });
        ga('news_share', { via: 'copy' }); used('share_copy');
      });
      var ns = $('nw-nativeshare');
      if (navigator.share) ns.addEventListener('click', function () { navigator.share({ title: 'Las noticias en 3 minutos', text: MSG, url: LINK }).catch(function () {}); ga('news_share', { via: 'native' }); used('share_native'); });
      else ns.hidden = true;
    })();

    fetch(API + '/latest?from=' + FROM, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || j.empty) {
        $('nw-ed').textContent = 'El primer resumen llegará pronto';
        $('nw-body').innerHTML = '<p class="nw-wait">Próximo resumen: ' + nextRun() + '.</p>';
        return;
      }
      ed = j; render(); used('view');
      return fetch(API + '/history').then(function (r) { return r.json(); }).then(renderOld);
    }).catch(function () {
      $('nw-ed').textContent = 'El resumen no se cargó';
      $('nw-body').innerHTML = '<p class="nw-wait">El filtro de contenido de su teléfono puede estar bloqueando el servidor del resumen. Puede escucharlo (en hebreo) en la línea de herramientas: 077-2253345, ext. 8.</p>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
