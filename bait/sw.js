// service worker של תת-אתר בהכלים של גילעד רחמים (נוצר ע"י build.py, לא לערוך את העותק בתיקיית האתר).
// דפים: קודם רשת, ואם אין אינטרנט – מהשמור. קבצים קבועים (css/js/גופנים): קודם שמור.
// בקשות לשרתים אחרים (התמלול, גוגל) לא נוגעים בהן.
var CACHE = 'bait-42ff6fd69b';
var PRECACHE = ["/bait/chayot/arnav-nanasi/", "/bait/chayot/arnav-nanasi/ru/", "/bait/chayot/dag-zahav/", "/bait/chayot/dag-zahav/ru/", "/bait/chayot/oger-sibiri/", "/bait/chayot/oger-sibiri/ru/", "/bait/chayot/sharkan/", "/bait/chayot/sharkan/ru/", "/bait/chayot/tuki-midbar/", "/bait/chayot/tuki-midbar/ru/", "/bait/en/", "/bait/es/", "/bait/etz-mishpacha-lehadpasa/", "/bait/etz-mishpacha-lehadpasa/ru/", "/bait/fr/", "/bait/gmila-mechitulim/", "/bait/gmila-mechitulim/ru/", "/bait/hodaa-ladayarim/en/", "/bait/hodaa-ladayarim/es/", "/bait/hodaa-ladayarim/fr/", "/bait/hodaa-ladayarim/", "/bait/hodaa-ladayarim/ru/", "/bait/", "/bait/kniyot/en/", "/bait/kniyot/es/", "/bait/kniyot/fr/", "/bait/kniyot/", "/bait/kniyot/ru/", "/bait/matana/bat-mitzva/", "/bait/matana/bat-mitzva/ru/", "/bait/matana/en/", "/bait/matana/es/", "/bait/matana/fr/", "/bait/matana/", "/bait/matana/la-chavera/", "/bait/matana/la-chavera/ru/", "/bait/matana/la-gever/", "/bait/matana/la-gever/ru/", "/bait/matana/la-yoledet/", "/bait/matana/la-yoledet/ru/", "/bait/matana/raayonot/", "/bait/matana/raayonot/ru/", "/bait/matana/ru/", "/bait/matana/yom-nisuin/", "/bait/matana/yom-nisuin/ru/", "/bait/matkonim/ktzitzot-of/en/", "/bait/matkonim/ktzitzot-of/es/", "/bait/matkonim/ktzitzot-of/fr/", "/bait/matkonim/ktzitzot-of/", "/bait/matkonim/ktzitzot-of/pt/", "/bait/matkonim/ktzitzot-of/ru/", "/bait/matkonim/ktzitzot-tuna/en/", "/bait/matkonim/ktzitzot-tuna/es/", "/bait/matkonim/ktzitzot-tuna/fr/", "/bait/matkonim/ktzitzot-tuna/", "/bait/matkonim/ktzitzot-tuna/pt/", "/bait/matkonim/ktzitzot-tuna/ru/", "/bait/matkonim/lechem-machmetzet/en/", "/bait/matkonim/lechem-machmetzet/es/", "/bait/matkonim/lechem-machmetzet/fr/", "/bait/matkonim/lechem-machmetzet/", "/bait/matkonim/lechem-machmetzet/pt/", "/bait/matkonim/lechem-machmetzet/ru/", "/bait/matkonim/pasta-roza/en/", "/bait/matkonim/pasta-roza/es/", "/bait/matkonim/pasta-roza/fr/", "/bait/matkonim/pasta-roza/", "/bait/matkonim/pasta-roza/pt/", "/bait/matkonim/pasta-roza/ru/", "/bait/matkonim/ugat-meyple/en/", "/bait/matkonim/ugat-meyple/es/", "/bait/matkonim/ugat-meyple/fr/", "/bait/matkonim/ugat-meyple/", "/bait/matkonim/ugat-meyple/pt/", "/bait/matkonim/ugat-meyple/ru/", "/bait/mazgan/en/", "/bait/mazgan/es/", "/bait/mazgan/fr/", "/bait/mazgan/", "/bait/mazgan/ru/", "/bait/mevi/en/", "/bait/mevi/es/", "/bait/mevi/fr/", "/bait/mevi/", "/bait/mevi/ru/", "/bait/mismachim/en/", "/bait/mismachim/es/", "/bait/mismachim/fr/", "/bait/mismachim/ikuv-yetzia/", "/bait/mismachim/ikuv-yetzia/ru/", "/bait/mismachim/", "/bait/mismachim/ru/", "/bait/mismachim/teudat-nisuin/", "/bait/mismachim/teudat-nisuin/ru/", "/bait/ru/", "/bait/shabat/en/", "/bait/shabat/es/", "/bait/shabat/fr/", "/bait/shabat/", "/bait/shabat/ru/", "/bait/shigra/en/", "/bait/shigra/es/", "/bait/shigra/fr/", "/bait/shigra/", "/bait/shigra/ru/", "/bait/toranut/en/", "/bait/toranut/es/", "/bait/toranut/fr/", "/bait/toranut/", "/bait/toranut/ru/", "/bait/tzmachim-torfim/", "/bait/tzmachim-torfim/ru/", "/bait/yochasin/", "/bait/yochasin/ru/", "/bait/pt/", "/assets/site.css?v=3fffcc7e", "/assets/kelim.css?v=abe3b8ed", "/assets/theme.css?v=a08027e0", "/assets/fx.js?v=f5befef7", "/assets/kelim.js?v=333cd0cc", "/assets/hk-ux.js?v=0af3f552", "/assets/hakraa-daf.js?v=c26633ac", "/assets/track.js?v=7fdb8bd7", "/assets/discover.js?v=a732945b", "/assets/discover2.js?v=37592526", "/assets/helper.js?v=57ce2f43", "/assets/fonts/FrankRuhlLibre-wght.woff", "/assets/fonts/Assistant-wght.woff", "/assets/icon-bait-192.png", "/assets/bait.css?v=baf16e7c", "/assets/bait.js?v=e4a0d2b0", "/assets/hk/11b9edc510.js", "/assets/hk/238e583e49.css", "/assets/hk/240cbb01cb.js", "/assets/hk/50825dc033.js", "/assets/hk/562cc7464b.js", "/assets/hk/5d64bc656b.css", "/assets/hk/83c281e14f.js", "/assets/hk/97e22785a5.js", "/assets/hk/ad4676aef4.js", "/assets/hk/f6d4a1c3d6.css", "/assets/hk/fa9ee89b74.css"];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    var site = CACHE.split('-')[0] + '-';
    return Promise.all(keys.filter(function (k) { return k.indexOf(site) === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  // קבצים ששותפו מאפליקציה אחרת (share_target ב-manifest של הכלים): שומרים רגע ב-Cache ופותחים את הכלי המתאים.
  // קובץ אחד של שמע או וידאו (הודעה קולית מווטסאפ) – כלי התמלול. PDF אחד – מילוי וחתימה. כל השאר (תמונות, כמה קבצים) – מסדר התיקיות, כמו תמיד.
  if (req.method === 'POST' && /\/machshev\/sader\/$/.test(new URL(req.url).pathname)) {
    e.respondWith(req.formData().then(function (fd) {
      var files = fd.getAll('files').filter(function (f) { return f && typeof f !== 'string'; });
      // טקסט ששותף בלי קבצים (הודעה עם קוד אימות): שומרים רגע ב-Cache ופותחים את כלי קוד האימות. לא נשלח לשום שרת.
      if (!files.length) {
        var shared = [fd.get('title'), fd.get('text'), fd.get('url')].filter(function (v) { return v && typeof v === 'string'; }).join('\n');
        return caches.delete('kod-share').then(function () { return caches.open('kod-share'); }).then(function (c) {
          return c.put('/kod-share/0', new Response(shared, { headers: { 'content-type': 'text/plain; charset=utf-8' } }));
        }).then(function () { return Response.redirect('/kelim/machshev/kod-imut/?share=1', 303); });
      }
      var AVX = { opus: 'audio/ogg', ogg: 'audio/ogg', oga: 'audio/ogg', m4a: 'audio/mp4', mp3: 'audio/mpeg', aac: 'audio/aac', amr: 'audio/amr', wav: 'audio/wav', flac: 'audio/flac', mp4: 'video/mp4', '3gp': 'video/3gpp', webm: 'video/webm', mov: 'video/quicktime' };
      var ext = files.length === 1 ? (/\.([a-z0-9]+)$/i.exec(files[0].name || '') || [])[1] : '';
      var byExt = ext ? AVX[ext.toLowerCase()] : '';
      var av = files.length === 1 && (/^(audio|video)\//.test(files[0].type || '') || !!byExt);
      // קובץ PDF בודד – הכלי למילוי וחתימה על PDF
      var pdf = files.length === 1 && (/pdf$/i.test(files[0].type || '') || /\.pdf$/i.test(files[0].name || ''));
      if (pdf) return caches.delete('chatima-share').then(function () { return caches.open('chatima-share'); }).then(function (c) {
        return c.put('/chatima-share/0', new Response(files[0], { headers: { 'content-type': 'application/pdf', 'x-name': encodeURIComponent(files[0].name || 'מסמך.pdf') } }));
      }).then(function () { return Response.redirect('/kelim/machshev/chatima/?share=1', 303); });
      // הקלטת שיחה (לפי שם הקובץ: Call recording..., call_rec, מספר טלפון ותאריך) – ליומן השיחות. הודעה קולית מווטסאפ (PTT/AUD, opus) – לתמלול כרגיל.
      var nm = av ? String(files[0].name || '') : '';
      var call = av && !/^(PTT|AUD)-/i.test(nm) && !/^(opus|ogg|oga)$/i.test(ext) && /(call|rec_|record|הקלט|שיחה|\+?\d{9,}|\d{8}[_-]?\d{6})/i.test(nm);
      var box = av ? 'tamlul-share' : 'sader-share';
      return caches.delete(box).then(function () { return caches.open(box); }).then(function (c) {
        return Promise.all(files.map(function (f, i) {
          var type = f.type && (!av || /^(audio|video)\//.test(f.type)) ? f.type : (av && byExt) || 'application/octet-stream';
          return c.put('/' + box + '/' + i, new Response(f, { headers: { 'content-type': type, 'x-name': encodeURIComponent(f.name), 'x-mod': String(f.lastModified || '') } }));
        }));
      }).then(function () { return Response.redirect(call ? '/kelim/android/yoman-sichot/?share=1' : av ? '/kelim/tamlul/?share=1' : '/kelim/machshev/sader/?share=1', 303); });
    }));
    return;
  }
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (r) {
      var copy = r.clone();
      caches.open(CACHE).then(function (c) { c.put(url.pathname, copy); });
      return r;
    }).catch(function () {
      return caches.match(url.pathname).then(function (r) { return r || caches.match(self.registration.scope); });
    }));
    return;
  }
  // קבצים גדולים (מודל הסרת הרקע של הסטודיו, 46MB): הכלי שומר אותם בעצמו, בלי הורדה חוזרת ברקע בכל שימוש
  if (/^\/assets\/vendor\/(isnet|onnxruntime-web|pyodide|speaker|tesseract|libheif|zxing)\//.test(url.pathname)) return;
  if (/^\/assets\//.test(url.pathname)) {
    e.respondWith(caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (r) {
        if (r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
        return r;
      });
      return hit || net;
    }));
  }
});

// התראות "החדשות ב-3 דקות" (tools/news-worker): הדחיפה מגיעה בלי תוכן, ומביאים את הסיכום האחרון מהשרת.
self.addEventListener('push', function (e) {
  var page = '/kelim/machshev/chadashot/';
  e.waitUntil(fetch('https://kelim-news.gilad4049.workers.dev/latest?from=push', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (ed) {
    var first = ed && ed.sections && ed.sections.main && ed.sections.main[0];
    var n = (ed && ed.name) || 'סיכום חדש';
    return self.registration.showNotification('החדשות ב-3 דקות – ' + (/^(בוקר|צהריים|ערב)$/.test(n) ? 'סיכום ' + n : n), {
      body: first ? first.text : 'הסיכום החדש מחכה לך', icon: '/assets/icon-kelim-192.png', badge: '/assets/icon-kelim-192.png',
      tag: 'kelim-news', lang: 'he', dir: 'rtl', data: { url: page }
    });
  }).catch(function () {
    return self.registration.showNotification('החדשות ב-3 דקות', { body: 'הסיכום החדש מחכה לך', icon: '/assets/icon-kelim-192.png', tag: 'kelim-news', lang: 'he', dir: 'rtl', data: { url: page } });
  }));
});
// הדפדפן החליף את המנוי: נרשמים מחדש כדי שההתראות לא ייפסקו בשקט
self.addEventListener('pushsubscriptionchange', function (e) {
  var old = e.oldSubscription;
  if (!old) return;
  e.waitUntil(self.registration.pushManager.subscribe(old.options).then(function (s) {
    return fetch('https://kelim-news.gilad4049.workers.dev/subscribe', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ endpoint: s.endpoint }) });
  }).catch(function () {}));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/kelim/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if (list[i].url.indexOf(url) >= 0 && 'focus' in list[i]) return list[i].focus();
    return self.clients.openWindow(url);
  }));
});
