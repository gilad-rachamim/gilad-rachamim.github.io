// service worker של תת-אתר בהכלים של גילעד רחמים (נוצר ע"י build.py, לא לערוך את העותק בתיקיית האתר).
// דפים: קודם רשת, ואם אין אינטרנט – מהשמור. קבצים קבועים (css/js/גופנים): קודם שמור.
// בקשות לשרתים אחרים (התמלול, גוגל) לא נוגעים בהן.
var CACHE = 'kesef-6f8b0ba711';
var PRECACHE = ["/kesef/achuzim/en/hanacha/", "/kesef/achuzim/en/", "/kesef/achuzim/es/", "/kesef/achuzim/fr/hanacha/", "/kesef/achuzim/fr/", "/kesef/achuzim/hanacha/en/", "/kesef/achuzim/hanacha/es/", "/kesef/achuzim/hanacha/fr/", "/kesef/achuzim/hanacha/", "/kesef/achuzim/hanacha/ru/", "/kesef/achuzim/", "/kesef/achuzim/ru/hanacha/", "/kesef/achuzim/ru/", "/kesef/aplikaziat-taktziv/", "/kesef/aplikaziat-taktziv/ru/", "/kesef/ashrai/en/", "/kesef/ashrai/es/", "/kesef/ashrai/fr/", "/kesef/ashrai/", "/kesef/ashrai/ru/", "/kesef/bruto-neto/en/", "/kesef/bruto-neto/es/", "/kesef/bruto-neto/fr/", "/kesef/bruto-neto/", "/kesef/bruto-neto/ru/", "/kesef/chashmal/en/", "/kesef/chashmal/es/", "/kesef/chashmal/fr/", "/kesef/chashmal/", "/kesef/chashmal/pt/", "/kesef/chashmal/ru/", "/kesef/chufshat-leida-lagever/", "/kesef/chufshat-leida-lagever/ru/", "/kesef/delek/en/", "/kesef/delek/es/", "/kesef/delek/fr/", "/kesef/delek/", "/kesef/delek/pt/", "/kesef/delek/ru/", "/kesef/dmey-avtala/en/", "/kesef/dmey-avtala/es/", "/kesef/dmey-avtala/fr/", "/kesef/dmey-avtala/", "/kesef/dmey-avtala/ru/", "/kesef/dmey-havraa/en/", "/kesef/dmey-havraa/es/", "/kesef/dmey-havraa/fr/", "/kesef/dmey-havraa/", "/kesef/dmey-havraa/ru/", "/kesef/dmey-leida/en/", "/kesef/dmey-leida/es/", "/kesef/dmey-leida/fr/", "/kesef/dmey-leida/", "/kesef/dmey-leida/pt/", "/kesef/dmey-leida/ru/", "/kesef/en/", "/kesef/es/", "/kesef/fr/", "/kesef/gil/en/", "/kesef/gil/es/", "/kesef/gil/fr/", "/kesef/gil/", "/kesef/gil/ru/", "/kesef/gil-prisha/en/", "/kesef/gil-prisha/es/", "/kesef/gil-prisha/fr/", "/kesef/gil-prisha/", "/kesef/gil-prisha/ru/", "/kesef/halvaa/en/", "/kesef/halvaa/es/", "/kesef/halvaa/fr/", "/kesef/halvaa/", "/kesef/halvaa/ru/", "/kesef/halvaa-lelo-ribit/", "/kesef/halvaa-lelo-ribit/ru/", "/kesef/hanacha-bearnona/", "/kesef/hanacha-bearnona/ru/", "/kesef/hatzmada/en/", "/kesef/hatzmada/es/", "/kesef/hatzmada/fr/", "/kesef/hatzmada/", "/kesef/hatzmada/ru/", "/kesef/hechzer/en/", "/kesef/hechzer/es/", "/kesef/hechzer/fr/", "/kesef/hechzer/", "/kesef/hechzer/ru/", "/kesef/hodaa-mukdemet/en/", "/kesef/hodaa-mukdemet/es/", "/kesef/hodaa-mukdemet/fr/", "/kesef/hodaa-mukdemet/", "/kesef/hodaa-mukdemet/ru/", "/kesef/", "/kesef/keren-hishtalmut/", "/kesef/keren-hishtalmut/ru/", "/kesef/kitzbat-zikna/en/", "/kesef/kitzbat-zikna/es/", "/kesef/kitzbat-zikna/fr/", "/kesef/kitzbat-zikna/", "/kesef/kitzbat-zikna/ru/", "/kesef/kranot/en/", "/kesef/kranot/es/", "/kesef/kranot/fr/", "/kesef/kranot/", "/kesef/kranot/ru/", "/kesef/kupat-gemel-lehashkaa/", "/kesef/kupat-gemel-lehashkaa/ru/", "/kesef/maam/en/", "/kesef/maam/es/", "/kesef/maam/fr/", "/kesef/maam/", "/kesef/maam/ru/", "/kesef/maanak-avoda/", "/kesef/maanak-avoda/ru/", "/kesef/mas-atzmai/en/", "/kesef/mas-atzmai/es/", "/kesef/mas-atzmai/fr/", "/kesef/mas-atzmai/", "/kesef/mas-atzmai/ru/", "/kesef/mas-hagralot/en/", "/kesef/mas-hagralot/es/", "/kesef/mas-hagralot/fr/", "/kesef/mas-hagralot/", "/kesef/mas-hagralot/pt/", "/kesef/mas-hagralot/ru/", "/kesef/mas-rechisha/en/", "/kesef/mas-rechisha/es/", "/kesef/mas-rechisha/fr/", "/kesef/mas-rechisha/", "/kesef/mas-rechisha/ru/", "/kesef/mas-shevach/", "/kesef/mas-shevach/ru/", "/kesef/mashkanta-hafucha/", "/kesef/mashkanta-hafucha/ru/", "/kesef/mechir/en/", "/kesef/mechir/es/", "/kesef/mechir/fr/", "/kesef/mechir/", "/kesef/mechir/ru/", "/kesef/mechir-monit/", "/kesef/mechir-monit/ru/", "/kesef/minuyim/en/", "/kesef/minuyim/es/", "/kesef/minuyim/fr/", "/kesef/minuyim/", "/kesef/minuyim/ru/", "/kesef/mismachim/en/", "/kesef/mismachim/es/", "/kesef/mismachim/fr/", "/kesef/mismachim/", "/kesef/mismachim/ru/", "/kesef/mivtza/en/", "/kesef/mivtza/es/", "/kesef/mivtza/fr/", "/kesef/mivtza/", "/kesef/mivtza/ru/", "/kesef/nekudot-zikui/en/", "/kesef/nekudot-zikui/es/", "/kesef/nekudot-zikui/fr/", "/kesef/nekudot-zikui/", "/kesef/nekudot-zikui/ru/", "/kesef/pidyon-chufsha/en/", "/kesef/pidyon-chufsha/es/", "/kesef/pidyon-chufsha/fr/", "/kesef/pidyon-chufsha/", "/kesef/pidyon-chufsha/ru/", "/kesef/pitzuyim-pitorin/en/", "/kesef/pitzuyim-pitorin/es/", "/kesef/pitzuyim-pitorin/fr/", "/kesef/pitzuyim-pitorin/", "/kesef/pitzuyim-pitorin/ru/", "/kesef/pitzuyim-shaati/en/", "/kesef/pitzuyim-shaati/es/", "/kesef/pitzuyim-shaati/fr/", "/kesef/pitzuyim-shaati/", "/kesef/pitzuyim-shaati/pt/", "/kesef/pitzuyim-shaati/ru/", "/kesef/ribit-dribit/en/", "/kesef/ribit-dribit/es/", "/kesef/ribit-dribit/fr/", "/kesef/ribit-dribit/", "/kesef/ribit-dribit/ru/", "/kesef/ribit-vehatzmada/", "/kesef/ribit-vehatzmada/ru/", "/kesef/ru/", "/kesef/sefer-kesef/en/", "/kesef/sefer-kesef/es/", "/kesef/sefer-kesef/fr/", "/kesef/sefer-kesef/", "/kesef/sefer-kesef/pt/", "/kesef/sefer-kesef/ru/", "/kesef/shana/en/", "/kesef/shana/es/", "/kesef/shana/fr/", "/kesef/shana/", "/kesef/shana/ru/", "/kesef/shaot-avoda/en/", "/kesef/shaot-avoda/es/", "/kesef/shaot-avoda/fr/", "/kesef/shaot-avoda/", "/kesef/shaot-avoda/ru/", "/kesef/shaot-nosafot/en/", "/kesef/shaot-nosafot/es/", "/kesef/shaot-nosafot/fr/", "/kesef/shaot-nosafot/", "/kesef/shaot-nosafot/ru/", "/kesef/taktziv/en/", "/kesef/taktziv/es/", "/kesef/taktziv/fr/", "/kesef/taktziv/", "/kesef/taktziv/ru/", "/kesef/tavlat-hotzaot/", "/kesef/tavlat-hotzaot/ru/", "/kesef/tlush/en/", "/kesef/tlush/es/", "/kesef/tlush/fr/", "/kesef/tlush/", "/kesef/tlush/ru/", "/kesef/tofes-100/", "/kesef/tofes-100/ru/", "/kesef/tofes-101/", "/kesef/tofes-101/ru/", "/kesef/tofes-106/", "/kesef/tofes-106/ru/", "/kesef/tofes-119/", "/kesef/tofes-119/ru/", "/kesef/tofes-161/", "/kesef/tofes-161/ru/", "/kesef/tsua/en/", "/kesef/tsua/es/", "/kesef/tsua/fr/", "/kesef/tsua/", "/kesef/tsua/ru/", "/kesef/yeladim/en/", "/kesef/yeladim/es/", "/kesef/yeladim/fr/", "/kesef/yeladim/", "/kesef/yeladim/ru/", "/kesef/yemei-chufsha/", "/kesef/yemei-chufsha/ru/", "/kesef/yemei-machala/", "/kesef/yemei-machala/ru/", "/kesef/zchuyot-pitorin/en/", "/kesef/zchuyot-pitorin/es/", "/kesef/zchuyot-pitorin/fr/", "/kesef/zchuyot-pitorin/", "/kesef/zchuyot-pitorin/ru/", "/kesef/pt/", "/assets/site.css?v=3fffcc7e", "/assets/kelim.css?v=abe3b8ed", "/assets/theme.css?v=a08027e0", "/assets/fx.js?v=f5befef7", "/assets/kelim.js?v=333cd0cc", "/assets/hk-ux.js?v=0af3f552", "/assets/hakraa-daf.js?v=c26633ac", "/assets/track.js?v=7fdb8bd7", "/assets/discover.js?v=a732945b", "/assets/discover2.js?v=929b0847", "/assets/helper.js?v=8ebfaa8b", "/assets/fonts/FrankRuhlLibre-wght.woff", "/assets/fonts/Assistant-wght.woff", "/assets/icon-kesef-192.png", "/assets/kesef.css?v=a4d1c7af", "/assets/kesef.js?v=e3538bc2", "/assets/hk/11b9edc510.js", "/assets/hk/238e583e49.css", "/assets/hk/240cbb01cb.js", "/assets/hk/50825dc033.js", "/assets/hk/562cc7464b.js", "/assets/hk/5d64bc656b.css", "/assets/hk/83c281e14f.js", "/assets/hk/97e22785a5.js", "/assets/hk/ad4676aef4.js", "/assets/hk/f6d4a1c3d6.css", "/assets/hk/fa9ee89b74.css"];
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
