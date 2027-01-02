// service worker של תת-אתר בהכלים של גילעד רחמים (נוצר ע"י build.py, לא לערוך את העותק בתיקיית האתר).
// דפים: קודם רשת, ואם אין אינטרנט – מהשמור. קבצים קבועים (css/js/גופנים): קודם שמור.
// בקשות לשרתים אחרים (התמלול, גוגל) לא נוגעים בהן.
var CACHE = 'nefesh-30d03e8b2e';
var PRECACHE = ["/nefesh/dopamine/en/", "/nefesh/dopamine/es/", "/nefesh/dopamine/fr/", "/nefesh/dopamine/", "/nefesh/dopamine/pt/", "/nefesh/dopamine/ru/", "/nefesh/en/", "/nefesh/es/", "/nefesh/fomo/en/", "/nefesh/fomo/es/", "/nefesh/fomo/fr/", "/nefesh/fomo/", "/nefesh/fomo/pt/", "/nefesh/fomo/ru/", "/nefesh/fr/", "/nefesh/gaslighting/en/", "/nefesh/gaslighting/es/", "/nefesh/gaslighting/fr/", "/nefesh/gaslighting/", "/nefesh/gaslighting/pt/", "/nefesh/gaslighting/ru/", "/nefesh/hayom/en/", "/nefesh/hayom/es/", "/nefesh/hayom/fr/", "/nefesh/hayom/", "/nefesh/hayom/pt/", "/nefesh/hayom/ru/", "/nefesh/hetkef-charada/en/", "/nefesh/hetkef-charada/es/", "/nefesh/hetkef-charada/fr/", "/nefesh/hetkef-charada/", "/nefesh/hetkef-charada/pt/", "/nefesh/hetkef-charada/ru/", "/nefesh/", "/nefesh/koach/en/", "/nefesh/koach/es/", "/nefesh/koach/fr/", "/nefesh/koach/", "/nefesh/koach/pt/", "/nefesh/koach/ru/", "/nefesh/meditatzia-leshena/en/", "/nefesh/meditatzia-leshena/es/", "/nefesh/meditatzia-leshena/fr/", "/nefesh/meditatzia-leshena/", "/nefesh/meditatzia-leshena/pt/", "/nefesh/meditatzia-leshena/ru/", "/nefesh/michtav/en/", "/nefesh/michtav/es/", "/nefesh/michtav/fr/", "/nefesh/michtav/", "/nefesh/michtav/pt/", "/nefesh/michtav/ru/", "/nefesh/mishpacha/en/", "/nefesh/mishpacha/es/", "/nefesh/mishpacha/fr/", "/nefesh/mishpacha/", "/nefesh/mishpacha/pt/", "/nefesh/mishpacha/ru/", "/nefesh/neshima/en/", "/nefesh/neshima/es/", "/nefesh/neshima/fr/", "/nefesh/neshima/", "/nefesh/neshima/pt/", "/nefesh/neshima/ru/", "/nefesh/pt/", "/nefesh/raash-lavan/en/", "/nefesh/raash-lavan/es/", "/nefesh/raash-lavan/fr/", "/nefesh/raash-lavan/", "/nefesh/raash-lavan/pt/", "/nefesh/raash-lavan/ru/", "/nefesh/rega/en/", "/nefesh/rega/es/", "/nefesh/rega/fr/", "/nefesh/rega/", "/nefesh/rega/pt/", "/nefesh/rega/ru/", "/nefesh/ru/", "/nefesh/shena/en/", "/nefesh/shena/es/", "/nefesh/shena/fr/", "/nefesh/shena/", "/nefesh/shena/pt/", "/nefesh/shena/ru/", "/nefesh/tmicha/en/", "/nefesh/tmicha/es/", "/nefesh/tmicha/fr/", "/nefesh/tmicha/", "/nefesh/tmicha/pt/", "/nefesh/tmicha/ru/", "/nefesh/yoman/en/", "/nefesh/yoman/es/", "/nefesh/yoman/fr/", "/nefesh/yoman/", "/nefesh/yoman/pt/", "/nefesh/yoman/ru/", "/assets/site.css?v=20b6dc74", "/assets/kelim.css?v=aae84442", "/assets/theme.css?v=d2bbc432", "/assets/fx.js?v=e47e380f", "/assets/kelim.js?v=e0e1da7b", "/assets/hk-ux.js?v=9e9e2b6c", "/assets/hakraa-daf.js?v=863827b6", "/assets/track.js?v=82cf3e75", "/assets/discover.js?v=15761855", "/assets/discover2.js?v=a4179b91", "/assets/helper.js?v=7828b039", "/assets/fonts/FrankRuhlLibre-wght.woff", "/assets/fonts/Assistant-wght.woff", "/assets/icon-nefesh-192.png", "/assets/nefesh.css?v=8c5dff16", "/assets/nefesh.js?v=bca6cf7c", "/assets/rega-core.js?v=dfbf6bdf", "/assets/rega-core.css?v=cc4159d6", "/assets/neshima.js?v=b68cfe24", "/assets/hetkef.js?v=e21e2494", "/assets/raash.js?v=a22d06e6", "/assets/shena.js?v=8e8f6401", "/assets/shena-data.js?v=01780fa2", "/assets/shena.css?v=62e3785a", "/assets/hk/11b9edc510.js", "/assets/hk/238e583e49.css", "/assets/hk/240cbb01cb.js", "/assets/hk/50825dc033.js", "/assets/hk/562cc7464b.js", "/assets/hk/5d64bc656b.css", "/assets/hk/83c281e14f.js", "/assets/hk/97e22785a5.js", "/assets/hk/f6d4a1c3d6.css", "/assets/hk/fa9ee89b74.css"];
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
