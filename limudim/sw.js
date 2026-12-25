// service worker של תת-אתר בהכלים של גילעד רחמים (נוצר ע"י build.py, לא לערוך את העותק בתיקיית האתר).
// דפים: קודם רשת, ואם אין אינטרנט – מהשמור. קבצים קבועים (css/js/גופנים): קודם שמור.
// בקשות לשרתים אחרים (התמלול, גוגל) לא נוגעים בהן.
var CACHE = 'limudim-e621cc444a';
var PRECACHE = ["/limudim/batei-sefer/en/", "/limudim/batei-sefer/fr/", "/limudim/batei-sefer/", "/limudim/chaluka/fr/", "/limudim/dapim/", "/limudim/elektroshliliyut/en/", "/limudim/elektroshliliyut/fr/", "/limudim/elektroshliliyut/", "/limudim/en/", "/limudim/fr/", "/limudim/gemara/en/", "/limudim/gemara/fr/", "/limudim/gemara/", "/limudim/gemara/milim/en/", "/limudim/gemara/milim/fr/", "/limudim/gemara/milim/", "/limudim/gemara/milim/ru/", "/limudim/gemara/milon-arami/", "/limudim/gemara/mivne/en/", "/limudim/gemara/mivne/fr/", "/limudim/gemara/mivne/", "/limudim/gemara/munachim/en/", "/limudim/gemara/munachim/fr/", "/limudim/gemara/munachim/", "/limudim/gemara/pisuk/en/", "/limudim/gemara/pisuk/fr/", "/limudim/gemara/pisuk/", "/limudim/gemara/rashei-tevot/en/", "/limudim/gemara/rashei-tevot/fr/", "/limudim/gemara/rashei-tevot/", "/limudim/gemara/rashi/en/", "/limudim/gemara/rashi/fr/", "/limudim/gemara/rashi/", "/limudim/gemara/tosafot/en/", "/limudim/gemara/tosafot/fr/", "/limudim/gemara/tosafot/", "/limudim/gemara/tosafot-mivne/en/", "/limudim/gemara/tosafot-mivne/fr/", "/limudim/gemara/tosafot-mivne/", "/limudim/hafachim/en/", "/limudim/hafachim/fr/", "/limudim/hafachim/", "/limudim/haklada/en/", "/limudim/haklada/fr/", "/limudim/haklada/", "/limudim/ilui/en/", "/limudim/ilui/fr/", "/limudim/ilui/", "/limudim/ilui/ru/", "/limudim/", "/limudim/kahoot/en/", "/limudim/kahoot/fr/", "/limudim/kahoot/", "/limudim/kahoot/ru/", "/limudim/kartisiot/en/", "/limudim/kartisiot/fr/", "/limudim/kartisiot/", "/limudim/kita/en/", "/limudim/kita/horim/", "/limudim/kita/", "/limudim/kita/makren/", "/limudim/kita/talmidim/", "/limudim/krav/", "/limudim/krav-anglit/en/", "/limudim/krav-anglit/fr/", "/limudim/krav-anglit/", "/limudim/kvutza/en/", "/limudim/kvutza/fr/", "/limudim/kvutza/", "/limudim/luach-hakefel/en/", "/limudim/luach-hakefel/fr/", "/limudim/luach-hakefel/hadpasa/en/", "/limudim/luach-hakefel/hadpasa/fr/", "/limudim/luach-hakefel/hadpasa/", "/limudim/luach-hakefel/", "/limudim/luach-hakefel/ru/", "/limudim/maarach-shiur/en/", "/limudim/maarach-shiur/fr/", "/limudim/maarach-shiur/", "/limudim/machberet/", "/limudim/machberet/kita/en/", "/limudim/machberet/kita/", "/limudim/machshevon/en/", "/limudim/machshevon/fr/", "/limudim/machshevon/", "/limudim/machshevon-ragil/en/", "/limudim/machshevon-ragil/fr/", "/limudim/machshevon-ragil/", "/limudim/machshevon-ragil/ru/", "/limudim/maslul/", "/limudim/matematika/", "/limudim/memutza-bagrut/en/", "/limudim/memutza-bagrut/fr/", "/limudim/memutza-bagrut/", "/limudim/mischak-cheshbon/en/", "/limudim/mischak-cheshbon/fr/", "/limudim/mischak-cheshbon/", "/limudim/mivchan/en/", "/limudim/mivchan/fr/", "/limudim/mivchan/", "/limudim/olami/en/", "/limudim/olami/fr/", "/limudim/olami/", "/limudim/olami/ru/", "/limudim/pomodoro/en/", "/limudim/pomodoro/fr/", "/limudim/pomodoro/", "/limudim/poter/en/", "/limudim/poter/fr/", "/limudim/poter/", "/limudim/psychometri/en/", "/limudim/psychometri/fr/", "/limudim/psychometri/", "/limudim/psychometri/milim/en/", "/limudim/psychometri/milim/", "/limudim/psychometri/milim-beanglit/", "/limudim/psychometri/moadim/en/", "/limudim/psychometri/moadim/fr/", "/limudim/psychometri/moadim/", "/limudim/psychometri/nuschaot/en/", "/limudim/psychometri/nuschaot/fr/", "/limudim/psychometri/nuschaot/", "/limudim/ru/", "/limudim/shaon-chol/en/", "/limudim/shaon-chol/fr/", "/limudim/shaon-chol/", "/limudim/shaon-etzer/en/", "/limudim/shaon-etzer/fr/", "/limudim/shaon-etzer/", "/limudim/shaon-olami/en/", "/limudim/shaon-olami/fr/", "/limudim/shaon-olami/", "/limudim/shaon-olami/ru/", "/limudim/shetach-dalton/en/", "/limudim/shetach-dalton/fr/", "/limudim/shetach-dalton/", "/limudim/siyum-masechet/en/", "/limudim/siyum-masechet/fr/", "/limudim/siyum-masechet/", "/limudim/sulam-nechashim/en/", "/limudim/sulam-nechashim/fr/", "/limudim/sulam-nechashim/", "/limudim/teoria/en/", "/limudim/teoria/fr/", "/limudim/teoria/", "/limudim/timer/10-dakot/en/", "/limudim/timer/10-dakot/fr/", "/limudim/timer/10-dakot/", "/limudim/timer/15-dakot/en/", "/limudim/timer/15-dakot/fr/", "/limudim/timer/15-dakot/", "/limudim/timer/2-dakot/en/", "/limudim/timer/2-dakot/fr/", "/limudim/timer/2-dakot/", "/limudim/timer/20-dakot/en/", "/limudim/timer/20-dakot/fr/", "/limudim/timer/20-dakot/", "/limudim/timer/3-dakot/en/", "/limudim/timer/3-dakot/fr/", "/limudim/timer/3-dakot/", "/limudim/timer/30-dakot/en/", "/limudim/timer/30-dakot/fr/", "/limudim/timer/30-dakot/", "/limudim/timer/5-dakot/en/", "/limudim/timer/5-dakot/fr/", "/limudim/timer/5-dakot/", "/limudim/timer/daka/en/", "/limudim/timer/daka/fr/", "/limudim/timer/daka/", "/limudim/timer/en/", "/limudim/timer/fr/", "/limudim/timer/", "/limudim/timer/ru/", "/limudim/yomi/", "/assets/site.css?v=dab04aaf", "/assets/kelim.css?v=1d3000b8", "/assets/kelim.js?v=f3a3530f", "/assets/hakraa-daf.js?v=d0d9063c", "/assets/track.js?v=23aa1bf6", "/assets/discover.js?v=a732945b", "/assets/discover2.js?v=e18334a0", "/assets/helper.js?v=43efab31", "/assets/fonts/FrankRuhlLibre-wght.woff", "/assets/fonts/Assistant-wght.woff", "/assets/icon-limudim-192.png", "/assets/limudim.css?v=219d1fe8", "/assets/limudim.js?v=dbd98008", "/assets/hk/238e583e49.css", "/assets/hk/240cbb01cb.js", "/assets/hk/50825dc033.js", "/assets/hk/5d64bc656b.css", "/assets/hk/83c281e14f.js", "/assets/hk/97e22785a5.js", "/assets/hk/a1a5bbcbd6.js", "/assets/hk/ad4676aef4.js", "/assets/hk/f6d4a1c3d6.css", "/assets/hk/fa9ee89b74.css"];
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
