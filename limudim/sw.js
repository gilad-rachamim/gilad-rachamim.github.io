// service worker של תת-אתר בהכלים של גילעד רחמים (נוצר ע"י build.py, לא לערוך את העותק בתיקיית האתר).
// דפים: קודם רשת, ואם אין אינטרנט – מהשמור. קבצים קבועים (css/js/גופנים): קודם שמור.
// בקשות לשרתים אחרים (התמלול, גוגל) לא נוגעים בהן.
var CACHE = 'limudim-98469d102e';
var PRECACHE = ["/limudim/anglit/chodashim/", "/limudim/anglit/", "/limudim/anglit/kita-bet/", "/limudim/anglit/kita-bet/ru/", "/limudim/anglit/kita-chet/", "/limudim/anglit/kita-chet/ru/", "/limudim/anglit/kita-dalet/", "/limudim/anglit/kita-dalet/ru/", "/limudim/anglit/kita-gimel/", "/limudim/anglit/kita-gimel/ru/", "/limudim/anglit/kita-hey/", "/limudim/anglit/kita-hey/ru/", "/limudim/anglit/kita-vav/", "/limudim/anglit/kita-vav/ru/", "/limudim/anglit/kita-zayin/", "/limudim/anglit/kita-zayin/ru/", "/limudim/anglit/otzar-milim/", "/limudim/anglit/shaon/", "/limudim/anglit/tzvaim/", "/limudim/atom/", "/limudim/atom/ru/", "/limudim/batei-sefer/en/", "/limudim/batei-sefer/es/", "/limudim/batei-sefer/fr/", "/limudim/batei-sefer/", "/limudim/batei-sefer/pt/", "/limudim/batei-sefer/ru/", "/limudim/chaluka/es/", "/limudim/chaluka/fr/", "/limudim/chaluka/ru/", "/limudim/chameshet-hachushim/", "/limudim/chameshet-hachushim/ru/", "/limudim/chashmal-stati/", "/limudim/chashmal-stati/ru/", "/limudim/chashmonaim/", "/limudim/chashmonaim/ru/", "/limudim/chelkei-hadibur/", "/limudim/cheshbon-kita-bet/", "/limudim/cheshbon-kita-bet/ru/", "/limudim/cheshbon-kita-gimel/", "/limudim/cheshbon-kita-gimel/ru/", "/limudim/cheshbon-kita-hey/", "/limudim/cheshbon-kita-hey/ru/", "/limudim/chozeh-versailles/", "/limudim/chozeh-versailles/ru/", "/limudim/chukei-newton/", "/limudim/chukei-newton/ru/", "/limudim/dapim/gan-chova/", "/limudim/dapim/gan-chova/ru/", "/limudim/dapim/", "/limudim/degel-israel/", "/limudim/degel-israel/ru/", "/limudim/dimyon-meshulashim/", "/limudim/dimyon-meshulashim/ru/", "/limudim/elektroshliliyut/en/", "/limudim/elektroshliliyut/es/", "/limudim/elektroshliliyut/fr/", "/limudim/elektroshliliyut/", "/limudim/elektroshliliyut/pt/", "/limudim/elektroshliliyut/ru/", "/limudim/en/", "/limudim/energia/", "/limudim/energia/ru/", "/limudim/es/", "/limudim/fotosinteza/", "/limudim/fotosinteza/ru/", "/limudim/fr/", "/limudim/gemara/en/", "/limudim/gemara/es/", "/limudim/gemara/fr/", "/limudim/gemara/", "/limudim/gemara/milim/en/", "/limudim/gemara/milim/es/", "/limudim/gemara/milim/fr/", "/limudim/gemara/milim/", "/limudim/gemara/milim/pt/", "/limudim/gemara/milim/ru/", "/limudim/gemara/milon-arami/", "/limudim/gemara/milon-arami/ru/", "/limudim/gemara/mivne/en/", "/limudim/gemara/mivne/es/", "/limudim/gemara/mivne/fr/", "/limudim/gemara/mivne/", "/limudim/gemara/mivne/pt/", "/limudim/gemara/mivne/ru/", "/limudim/gemara/munachim/en/", "/limudim/gemara/munachim/es/", "/limudim/gemara/munachim/fr/", "/limudim/gemara/munachim/", "/limudim/gemara/munachim/pt/", "/limudim/gemara/munachim/ru/", "/limudim/gemara/pisuk/en/", "/limudim/gemara/pisuk/es/", "/limudim/gemara/pisuk/fr/", "/limudim/gemara/pisuk/", "/limudim/gemara/pisuk/pt/", "/limudim/gemara/pisuk/ru/", "/limudim/gemara/pt/", "/limudim/gemara/rashei-tevot/en/", "/limudim/gemara/rashei-tevot/es/", "/limudim/gemara/rashei-tevot/fr/", "/limudim/gemara/rashei-tevot/", "/limudim/gemara/rashei-tevot/pt/", "/limudim/gemara/rashei-tevot/ru/", "/limudim/gemara/rashi/en/", "/limudim/gemara/rashi/es/", "/limudim/gemara/rashi/fr/", "/limudim/gemara/rashi/", "/limudim/gemara/rashi/pt/", "/limudim/gemara/rashi/ru/", "/limudim/gemara/ru/", "/limudim/gemara/tosafot/en/", "/limudim/gemara/tosafot/es/", "/limudim/gemara/tosafot/fr/", "/limudim/gemara/tosafot/", "/limudim/gemara/tosafot/pt/", "/limudim/gemara/tosafot/ru/", "/limudim/gemara/tosafot-mivne/en/", "/limudim/gemara/tosafot-mivne/es/", "/limudim/gemara/tosafot-mivne/fr/", "/limudim/gemara/tosafot-mivne/", "/limudim/gemara/tosafot-mivne/pt/", "/limudim/gemara/tosafot-mivne/ru/", "/limudim/geometria-kitot/", "/limudim/geometria-kitot/ru/", "/limudim/geut-veshefel/", "/limudim/geut-veshefel/ru/", "/limudim/guf-haadam/", "/limudim/guf-haadam/ru/", "/limudim/hafachim/en/", "/limudim/hafachim/es/", "/limudim/hafachim/fr/", "/limudim/hafachim/", "/limudim/hafachim/pt/", "/limudim/hafachim/ru/", "/limudim/haimperia-haromit/", "/limudim/haimperia-haromit/ru/", "/limudim/haklada/en/", "/limudim/haklada/es/", "/limudim/haklada/fr/", "/limudim/haklada/", "/limudim/haklada/pt/", "/limudim/haklada/ru/", "/limudim/hamahapecha-hataasiyatit/", "/limudim/hamahapecha-hataasiyatit/ru/", "/limudim/hamahapecha-hatzarfatit/", "/limudim/hamahapecha-hatzarfatit/ru/", "/limudim/har-gaash/", "/limudim/har-gaash/ru/", "/limudim/hatzharat-balfour/", "/limudim/hatzharat-balfour/ru/", "/limudim/hatzharat-koresh/", "/limudim/hatzharat-koresh/ru/", "/limudim/havanat-hanikra/", "/limudim/havanat-hanikra/ru/", "/limudim/he-hayedia/", "/limudim/heskem-oslo/", "/limudim/heskem-oslo/ru/", "/limudim/ilui/en/", "/limudim/ilui/es/", "/limudim/ilui/fr/", "/limudim/ilui/", "/limudim/ilui/ru/", "/limudim/", "/limudim/kahoot/en/", "/limudim/kahoot/es/", "/limudim/kahoot/fr/", "/limudim/kahoot/", "/limudim/kahoot/ru/", "/limudim/kartisiot/en/", "/limudim/kartisiot/es/", "/limudim/kartisiot/fr/", "/limudim/kartisiot/", "/limudim/kartisiot/ru/", "/limudim/kita/en/", "/limudim/kita/horim/", "/limudim/kita/", "/limudim/kita/makren/", "/limudim/kita/ru/", "/limudim/kita/talmidim/", "/limudim/kochvei-halechet/", "/limudim/kochvei-halechet/ru/", "/limudim/krav/", "/limudim/krav-anglit/en/", "/limudim/krav-anglit/es/", "/limudim/krav-anglit/fr/", "/limudim/krav-anglit/", "/limudim/krav-anglit/ru/", "/limudim/kvutza/en/", "/limudim/kvutza/es/", "/limudim/kvutza/fr/", "/limudim/kvutza/", "/limudim/kvutza/ru/", "/limudim/likuy-chama/", "/limudim/likuy-chama/ru/", "/limudim/luach-hakefel/en/", "/limudim/luach-hakefel/es/", "/limudim/luach-hakefel/fr/", "/limudim/luach-hakefel/hadpasa/en/", "/limudim/luach-hakefel/hadpasa/es/", "/limudim/luach-hakefel/hadpasa/fr/", "/limudim/luach-hakefel/hadpasa/", "/limudim/luach-hakefel/hadpasa/ru/", "/limudim/luach-hakefel/", "/limudim/luach-hakefel/ru/", "/limudim/maagal-hashmali/", "/limudim/maagal-hashmali/ru/", "/limudim/maarach-shiur/en/", "/limudim/maarach-shiur/es/", "/limudim/maarach-shiur/fr/", "/limudim/maarach-shiur/", "/limudim/maarach-shiur/pt/", "/limudim/maarach-shiur/ru/", "/limudim/maarechet-haatzabim/", "/limudim/maarechet-haatzabim/ru/", "/limudim/maarechet-hachisun/", "/limudim/maarechet-hachisun/ru/", "/limudim/maarechet-haikul/", "/limudim/maarechet-haikul/ru/", "/limudim/maarechet-haneshima/", "/limudim/maarechet-haneshima/ru/", "/limudim/machberet/", "/limudim/machberet/kita/en/", "/limudim/machberet/kita/", "/limudim/machberet/kita/ru/", "/limudim/machshevon/en/", "/limudim/machshevon/es/", "/limudim/machshevon/fr/", "/limudim/machshevon/", "/limudim/machshevon/ru/", "/limudim/machshevon-ragil/en/", "/limudim/machshevon-ragil/es/", "/limudim/machshevon-ragil/fr/", "/limudim/machshevon-ragil/", "/limudim/machshevon-ragil/ru/", "/limudim/machzor-hadam/", "/limudim/machzor-hadam/ru/", "/limudim/malchei-israel/", "/limudim/malchei-israel/ru/", "/limudim/mapat-israel/", "/limudim/mapat-israel/ru/", "/limudim/maslul/", "/limudim/matematika/", "/limudim/matzavei-tzvira/", "/limudim/matzavei-tzvira/ru/", "/limudim/megilat-haatzmaut/", "/limudim/megilat-haatzmaut/ru/", "/limudim/megilot-yam-hamelah/", "/limudim/megilot-yam-hamelah/ru/", "/limudim/mehirut-hakol/", "/limudim/mehirut-hakol/ru/", "/limudim/mehirut-haor/", "/limudim/mehirut-haor/ru/", "/limudim/memutza-bagrut/en/", "/limudim/memutza-bagrut/es/", "/limudim/memutza-bagrut/fr/", "/limudim/memutza-bagrut/", "/limudim/memutza-bagrut/ru/", "/limudim/mered-bar-kochva/", "/limudim/mered-bar-kochva/ru/", "/limudim/merubaim/", "/limudim/merubaim/ru/", "/limudim/metafora/", "/limudim/metafora/ru/", "/limudim/milchamot-israel/", "/limudim/milchamot-israel/ru/", "/limudim/milchemet-haatzmaut/", "/limudim/milchemet-haatzmaut/ru/", "/limudim/milchemet-haolam-harishona/", "/limudim/milchemet-haolam-harishona/ru/", "/limudim/milchemet-haolam-hashniya/", "/limudim/milchemet-haolam-hashniya/ru/", "/limudim/milchemet-sheshet-hayamim/", "/limudim/milchemet-sheshet-hayamim/ru/", "/limudim/milchemet-yom-hakipurim/", "/limudim/milchemet-yom-hakipurim/ru/", "/limudim/milot-kishur/", "/limudim/milot-yachas/", "/limudim/mischak-cheshbon/en/", "/limudim/mischak-cheshbon/es/", "/limudim/mischak-cheshbon/fr/", "/limudim/mischak-cheshbon/", "/limudim/mischak-cheshbon/ru/", "/limudim/mitzrayim-haatika/", "/limudim/mitzrayim-haatika/ru/", "/limudim/mivchan/en/", "/limudim/mivchan/es/", "/limudim/mivchan/fr/", "/limudim/mivchan/", "/limudim/mivchan/ru/", "/limudim/mivne-haayin/", "/limudim/mivne-haayin/ru/", "/limudim/mivne-haozen/", "/limudim/mivne-haozen/ru/", "/limudim/mivne-hata/", "/limudim/mivne-hata/ru/", "/limudim/neshima-taait/", "/limudim/neshima-taait/ru/", "/limudim/nesiei-israel/", "/limudim/nesiei-israel/ru/", "/limudim/olami/en/", "/limudim/olami/es/", "/limudim/olami/fr/", "/limudim/olami/", "/limudim/olami/pt/", "/limudim/olami/ru/", "/limudim/piramidat-hamazon/", "/limudim/piramidat-hamazon/ru/", "/limudim/plaei-tevel/", "/limudim/plaei-tevel/ru/", "/limudim/pomodoro/en/", "/limudim/pomodoro/es/", "/limudim/pomodoro/fr/", "/limudim/pomodoro/", "/limudim/pomodoro/ru/", "/limudim/poter/en/", "/limudim/poter/es/", "/limudim/poter/fr/", "/limudim/poter/", "/limudim/poter/ru/", "/limudim/psychometri/en/", "/limudim/psychometri/es/", "/limudim/psychometri/fr/", "/limudim/psychometri/", "/limudim/psychometri/milim/en/", "/limudim/psychometri/milim/", "/limudim/psychometri/milim/ru/", "/limudim/psychometri/milim-beanglit/", "/limudim/psychometri/milim-beanglit/ru/", "/limudim/psychometri/moadim/en/", "/limudim/psychometri/moadim/es/", "/limudim/psychometri/moadim/fr/", "/limudim/psychometri/moadim/", "/limudim/psychometri/moadim/ru/", "/limudim/psychometri/nuschaot/en/", "/limudim/psychometri/nuschaot/es/", "/limudim/psychometri/nuschaot/fr/", "/limudim/psychometri/nuschaot/", "/limudim/psychometri/nuschaot/ru/", "/limudim/psychometri/pt/", "/limudim/psychometri/ru/", "/limudim/rashei-memshala/", "/limudim/rashei-memshala/ru/", "/limudim/reidat-adama/", "/limudim/reidat-adama/ru/", "/limudim/ru/", "/limudim/seder-peulot-heshbon/", "/limudim/seder-peulot-heshbon/ru/", "/limudim/shaon-chol/en/", "/limudim/shaon-chol/es/", "/limudim/shaon-chol/fr/", "/limudim/shaon-chol/", "/limudim/shaon-chol/ru/", "/limudim/shaon-etzer/en/", "/limudim/shaon-etzer/es/", "/limudim/shaon-etzer/fr/", "/limudim/shaon-etzer/", "/limudim/shaon-etzer/ru/", "/limudim/shaon-mechogim/", "/limudim/shaon-mechogim/ru/", "/limudim/shaon-olami/en/", "/limudim/shaon-olami/es/", "/limudim/shaon-olami/fr/", "/limudim/shaon-olami/", "/limudim/shaon-olami/ru/", "/limudim/shem-hapoal/", "/limudim/shem-toar/", "/limudim/shetach-dalton/en/", "/limudim/shetach-dalton/es/", "/limudim/shetach-dalton/fr/", "/limudim/shetach-dalton/", "/limudim/shetach-dalton/pt/", "/limudim/shetach-dalton/ru/", "/limudim/simanei-pisuk/", "/limudim/simlei-hamedina/", "/limudim/simlei-hamedina/ru/", "/limudim/sisma-ktiv/", "/limudim/siyum-masechet/en/", "/limudim/siyum-masechet/es/", "/limudim/siyum-masechet/fr/", "/limudim/siyum-masechet/", "/limudim/siyum-masechet/pt/", "/limudim/siyum-masechet/ru/", "/limudim/smichut/", "/limudim/sugei-ananim/", "/limudim/sugei-ananim/ru/", "/limudim/sugei-meshulashim/", "/limudim/sugei-meshulashim/ru/", "/limudim/sulam-nechashim/en/", "/limudim/sulam-nechashim/es/", "/limudim/sulam-nechashim/fr/", "/limudim/sulam-nechashim/", "/limudim/sulam-nechashim/ru/", "/limudim/teoria/en/", "/limudim/teoria/es/", "/limudim/teoria/fr/", "/limudim/teoria/", "/limudim/teoria/ru/", "/limudim/timer/10-dakot/en/", "/limudim/timer/10-dakot/es/", "/limudim/timer/10-dakot/fr/", "/limudim/timer/10-dakot/", "/limudim/timer/10-dakot/ru/", "/limudim/timer/15-dakot/en/", "/limudim/timer/15-dakot/es/", "/limudim/timer/15-dakot/fr/", "/limudim/timer/15-dakot/", "/limudim/timer/15-dakot/ru/", "/limudim/timer/2-dakot/en/", "/limudim/timer/2-dakot/es/", "/limudim/timer/2-dakot/fr/", "/limudim/timer/2-dakot/", "/limudim/timer/2-dakot/ru/", "/limudim/timer/20-dakot/en/", "/limudim/timer/20-dakot/es/", "/limudim/timer/20-dakot/fr/", "/limudim/timer/20-dakot/", "/limudim/timer/20-dakot/ru/", "/limudim/timer/3-dakot/en/", "/limudim/timer/3-dakot/es/", "/limudim/timer/3-dakot/fr/", "/limudim/timer/3-dakot/", "/limudim/timer/3-dakot/ru/", "/limudim/timer/30-dakot/en/", "/limudim/timer/30-dakot/es/", "/limudim/timer/30-dakot/fr/", "/limudim/timer/30-dakot/", "/limudim/timer/30-dakot/ru/", "/limudim/timer/5-dakot/en/", "/limudim/timer/5-dakot/es/", "/limudim/timer/5-dakot/fr/", "/limudim/timer/5-dakot/", "/limudim/timer/5-dakot/ru/", "/limudim/timer/daka/en/", "/limudim/timer/daka/es/", "/limudim/timer/daka/fr/", "/limudim/timer/daka/", "/limudim/timer/daka/ru/", "/limudim/timer/en/", "/limudim/timer/es/", "/limudim/timer/fr/", "/limudim/timer/", "/limudim/timer/ru/", "/limudim/tsunami/", "/limudim/tsunami/ru/", "/limudim/yabashot/", "/limudim/yabashot/ru/", "/limudim/yavan-haatika/", "/limudim/yavan-haatika/ru/", "/limudim/yemei-habeinayim/", "/limudim/yemei-habeinayim/ru/", "/limudim/yomi/", "/limudim/yomi/ru/", "/limudim/zachar-nekeva/", "/limudim/pt/", "/assets/site.css?v=3fffcc7e", "/assets/kelim.css?v=abe3b8ed", "/assets/theme.css?v=a08027e0", "/assets/fx.js?v=f5befef7", "/assets/kelim.js?v=333cd0cc", "/assets/hk-ux.js?v=0af3f552", "/assets/hakraa-daf.js?v=c26633ac", "/assets/track.js?v=7fdb8bd7", "/assets/discover.js?v=a732945b", "/assets/discover2.js?v=84824583", "/assets/helper.js?v=a0c1cc8d", "/assets/fonts/FrankRuhlLibre-wght.woff", "/assets/fonts/Assistant-wght.woff", "/assets/icon-limudim-192.png", "/assets/limudim.css?v=219d1fe8", "/assets/limudim.js?v=d9435592", "/assets/hk/11b9edc510.js", "/assets/hk/238e583e49.css", "/assets/hk/240cbb01cb.js", "/assets/hk/50825dc033.js", "/assets/hk/562cc7464b.js", "/assets/hk/5d64bc656b.css", "/assets/hk/83c281e14f.js", "/assets/hk/97e22785a5.js", "/assets/hk/ad4676aef4.js", "/assets/hk/f6d4a1c3d6.css", "/assets/hk/fa9ee89b74.css"];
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
