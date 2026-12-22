/* בדיקת SEO לאתר (/esek/seo/) – PageSpeed Insights v5 מהדפדפן, דוח בעברית. קידומת sx-
   אין שרת שלנו: הכתובת נשלחת רק ל-Google PageSpeed Insights, וההיסטוריה נשמרת רק בדפדפן. */
(function () {
  'use strict';
  // מפתח דפדפן ציבורי, מוגבל ל-PageSpeed Insights ולכתובות hakelim.com / gilad-rachamim.github.io (לא סוד).
  var KEY = 'AIzaSyBrvmyCbWH8lnLFuRH37HLTiqVLqC8kdH8';
  var API = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
  var LS = 'esek-seo-v1';
  var WA = '972584049049';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('sx-form'), inp = $('sx-url'), out = $('sx-out'), msg = $('sx-msg'), go = $('sx-go');
  if (!form) return;
  var strategy = 'mobile', busy = false, last = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS) || '[]') || []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(LS, JSON.stringify(a.slice(0, 8))); } catch (e) {} }
  function used(how) { try { window.toolUsed && window.toolUsed('seo', { how: how }); } catch (e) {} }
  function d2(t) { var d = new Date(t); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function pretty(u) { try { return decodeURI(u); } catch (e) { return u; } }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } }

  /* ---------- טקסטים בעברית לכל בדיקה ----------
     sev: 1 קריטי, 2 חשוב, 3 לשיפור. why = למה זה חשוב, fix = איך מתקנים, wix / wp = איפה זה בוויקס ובוורדפרס */
  var T = {
    'is-crawlable': [1, 'Page is blocked from Google (noindex)', 'A page marked noindex, or blocked in robots.txt, will not appear on Google at all. Sometimes this is left over by mistake from the build stage.', 'Remove the noindex tag (and the X-Robots-Tag on the server) from every page that should appear on Google.', 'In the SEO settings of the page: turn on "Let search engines show this page".', 'In Settings > Reading: make sure "Discourage search engines from indexing this site" is not checked, and in the Yoast / Rank Math box of the page: "Allow in search results".'],
    'http-status-code': [1, 'Page returns an error', 'A page that returns an error (4xx or 5xx) drops out of the Google index, and everyone who arrives leaves.', 'Bring the page back, or redirect it with a permanent redirect (301) to the closest page in content.', 'Site settings > SEO > 301 redirects.', 'The Redirection plugin or the redirects in Rank Math.'],
    'document-title': [1, 'Page has no title', 'The title is the strongest signal to Google about what the page is, and it is the blue line in search results.', 'Write a unique title of 30–60 characters that starts with the phrase people search for, followed by the business name.', 'Pages menu > page settings > SEO basics > "Page title".', 'In the Yoast / Rank Math box under the page editor > "SEO title".'],
    'viewport': [1, 'Page is not mobile-friendly', 'Google ranks by the phone version of the site. A page that is not mobile-friendly is hurt badly.', 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> and make sure the layout adapts to the screen.', 'In Wix this exists automatically. Check the mobile view in the editor.', 'Choose a responsive theme (almost all new themes).'],
    'meta-description': [2, 'Page has no meta description', 'The description is the text under the title on Google, and it is what makes people click on you rather than someone else.', 'Write a description of 120–155 characters: the phrase people search for, what they get, and a call to action.', 'Page settings > SEO basics > "Meta description".', 'In the Yoast / Rank Math box > "Meta description".'],
    'canonical': [2, 'Wrong canonical setting', 'The canonical tells Google which address is the "original". A wrong setting tells Google to show a different page in place of this one.', 'Make sure the canonical of each page points to the full, clean address of that same page, over https.', 'Page settings > SEO > Advanced > "Canonical URL".', 'In the Yoast / Rank Math box > Advanced > "Canonical URL".'],
    'robots-txt': [2, 'Invalid robots.txt file', 'Google reads this file before every crawl. A wrong line in it can block parts of the site.', 'Open /robots.txt and fix the lines the check marks. Make sure there is no "Disallow: /" for the whole site.', 'Site settings > SEO > robots.txt editor.', 'Yoast > Tools > File editor, or Rank Math > General Settings > robots.txt.'],
    'crawlable-anchors': [2, 'Links Google cannot follow', 'Google discovers pages through regular links (<a href>). Buttons that work only in JavaScript code lead nowhere.', 'Turn every link into an <a> tag with a real href to the page address.', 'In buttons: "Link to a page" instead of an action.', 'Check buttons from plugins and menus built in JavaScript.'],
    'hreflang': [3, 'Wrong language setup (hreflang)', 'On a multilingual site, hreflang tells Google which version to show to which audience. A mistake makes the wrong language appear.', 'Fix the language codes (he, en) and make sure every version points to all the others.', 'Wix Multilingual sets this up by itself.', 'The WPML / Polylang plugin sets this up by itself.'],
    'link-text': [3, 'Links with unclear text ("click here")', 'The link text tells Google and users where the link leads. "Click here" says nothing.', 'Write in the link what is on the destination page: "Our price list", "How to get here".', '', ''],
    'image-alt': [3, 'Images without alt text', 'Google cannot see images. The alt text explains them, brings visits from image search, and is required for accessibility.', 'Write each image a short alt that describes it (without stuffing in search words).', 'Click the image > Settings > "What is in the image?".', 'Media library > the image > "Alternative text".'],
    'font-size': [3, 'Text too small to read on a phone', 'Text smaller than 12 pixels is hard to read on a phone, and people leave.', 'Font size of at least 16 pixels for regular text.', '', ''],
    'tap-targets': [3, 'Buttons too close together on a phone', 'Small, tight buttons cause wrong taps.', 'Buttons at least 48 pixels, with space between them.', '', ''],
    'structured-data': [3, 'Structured data (Schema)', 'Schema helps Google understand a business, a product or an article.', 'Add suitable JSON-LD and test it in the Rich Results Test.', '', '']
  };
  /* ביצועים: מפתח בלי הסיומת -insight (Lighthouse 13 החליף חלק מהבדיקות ב"תובנות") */
  var P = {
    'render-blocking': ['Files that block the page from showing', 'The browser waits for CSS and JavaScript files before it shows anything.', 'Load scripts with defer, and keep only the CSS you must in the head of the page.'],
    'render-blocking-resources': ['Files that block the page from showing', 'The browser waits for CSS and JavaScript files before it shows anything.', 'Load scripts with defer, and keep only the CSS you must in the head of the page.'],
    'image-delivery': ['Images too heavy', 'Images are usually most of the page weight, and on a phone you really feel it.', 'Shrink images to the size they are shown at, save as WebP or AVIF, and compress.'],
    'uses-optimized-images': ['Uncompressed images', 'Images are usually most of the page weight.', 'Compress the images (for example in Squoosh) before uploading.'],
    'modern-image-formats': ['Images in an old format', 'WebP and AVIF are much smaller than JPG and PNG at the same quality.', 'Save images as WebP.'],
    'uses-responsive-images': ['Images bigger than their space', 'The phone downloads a huge image and shows it small.', 'Upload images at the size they are shown, or use srcset.'],
    'offscreen-images': ['Images loaded before they are needed', 'Images at the bottom of the page load right away and slow down what you see at the top.', 'Add loading="lazy" to images that are not at the top.'],
    'document-latency': ['Server responds slowly', 'Everything else waits for the first response from the server.', 'Caching, a CDN, and better hosting. In WordPress: a caching plugin.'],
    'server-response-time': ['Server responds slowly', 'Everything else waits for the first response from the server.', 'Caching, a CDN, and better hosting. In WordPress: a caching plugin.'],
    'unused-javascript': ['JavaScript code that is not used', 'The phone downloads and parses code that does nothing on this page.', 'Remove unneeded plugins and scripts, and load code only on the pages that need it.'],
    'unused-css-rules': ['CSS code that is not used', 'Large style files delay showing the page.', 'Remove unneeded CSS from the theme and plugins.'],
    'cache': ['Files without cache time', 'A returning visitor downloads all the files again.', 'Set a long Cache-Control for images, CSS and JavaScript.'],
    'uses-long-cache-ttl': ['Files without cache time', 'A returning visitor downloads all the files again.', 'Set a long Cache-Control for images, CSS and JavaScript.'],
    'lcp-discovery': ['Main image is discovered late', 'The biggest thing on the first screen (LCP) should load first.', 'Do not put loading="lazy" on the main image, and add fetchpriority="high" to it.'],
    'lcp-lazy-loaded': ['Main image is lazy-loaded', 'The most important image on the first screen has to wait.', 'Remove loading="lazy" from the main image.'],
    'cls-culprits': ['Things that jump while loading', 'When content moves while loading, people tap the wrong thing.', 'Give images and ads a fixed width and height in advance.'],
    'unsized-images': ['Images without width and height', 'Without dimensions in advance, the content jumps when the image loads.', 'Add width and height to every image.'],
    'third-parties': ['Third-party scripts', 'Chats, pixels and widgets slow the page down.', 'Keep only what you really need, and load them after the page.'],
    'third-party-summary': ['Third-party scripts', 'Chats, pixels and widgets slow the page down.', 'Keep only what you really need, and load them after the page.'],
    'font-display': ['Fonts that hide the text', 'The text does not appear until the font loads.', 'Add font-display: swap to your fonts.'],
    'dom-size': ['Page with too many elements', 'A huge page (for example from page builders) is heavy for a phone.', 'Simplify the page structure and remove hidden elements.'],
    'uses-text-compression': ['Files without compression', 'Text files are sent without gzip or brotli.', 'Turn on compression on the server or the CDN.'],
    'redirects': ['Unnecessary redirects', 'Every redirect adds waiting time before the page starts.', 'Link straight to the final address.'],
    'legacy-javascript': ['Old JavaScript code', 'Code written for old browsers is heavier.', 'Update the plugins, or build the code for modern browsers.'],
    'total-byte-weight': ['Page is very heavy', 'A big download slows things down and costs visitors who are on a data plan.', 'Compress images and remove unneeded files.'],
    'mainthread-work-breakdown': ['The phone works hard to show the page', 'A lot of JavaScript work delays taps.', 'Fewer scripts and plugins.'],
    'bootup-time': ['Long JavaScript run time', 'Heavy code delays the response to taps.', 'Fewer scripts, and load them with defer.']
  };
  var SEVN = { 1: 'Critical', 2: 'Important', 3: 'To improve' };
  var CATS = [['seo', 'SEO', 'How well the page is built for Google'], ['performance', 'Speed', 'How fast the page loads on a phone'], ['accessibility', 'Accessibility', 'How easy the page is for everyone to use'], ['best-practices', 'Reliability and security', 'Recommended practices']];

  function plain(md) { return String(md || '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/`/g, ''); }

  /* ---------- מתשובת PageSpeed למודל קטן ---------- */
  function model(j, url, strat) {
    var lr = j.lighthouseResult || {}, A = lr.audits || {}, C = lr.categories || {};
    var m = { url: url, final: lr.finalDisplayedUrl || lr.finalUrl || url, strategy: strat, t: Date.now(), lh: lr.lighthouseVersion || '', s: {}, issues: [], pass: [], field: null, lab: {}, shot: '', stack: [] };
    CATS.forEach(function (c) { var x = C[c[0]]; if (x && x.score != null) m.s[c[0]] = Math.round(x.score * 100); });
    ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'first-contentful-paint', 'speed-index'].forEach(function (k) {
      if (A[k]) m.lab[k] = { v: A[k].displayValue || '', sc: A[k].score };
    });
    var le = j.loadingExperience;
    if (le && le.metrics && (le.metrics.LARGEST_CONTENTFUL_PAINT_MS || le.metrics.INTERACTION_TO_NEXT_PAINT)) {
      var f = { origin: !!le.origin_fallback, all: le.overall_category || '' };
      [['lcp', 'LARGEST_CONTENTFUL_PAINT_MS'], ['inp', 'INTERACTION_TO_NEXT_PAINT'], ['cls', 'CUMULATIVE_LAYOUT_SHIFT_SCORE']].forEach(function (p) {
        var x = le.metrics[p[1]]; if (x) f[p[0]] = { p: x.percentile, c: x.category };
      });
      m.field = f;
    }
    try { m.shot = (A['final-screenshot'].details.data) || ''; } catch (e) {}
    (lr.stackPacks || []).forEach(function (s) { if (s && s.title) m.stack.push(s.title); });
    function items(a) {
      var d = a.details || {}, list = [];
      try {   // לפעמים items הוא אובייקט, או רשימה של טבלאות (type: list) – לא לתת לזה להפיל את הדוח
        var arr = Array.isArray(d.items) ? d.items : [];
        if (d.type === 'list') arr = arr.reduce(function (o, x) { return o.concat(x && Array.isArray(x.items) ? x.items : []); }, []);
        arr.slice(0, 4).forEach(function (it) {
          if (!it || typeof it !== 'object') return;
          var s = (it.node && (it.node.snippet || it.node.nodeLabel)) || it.url || (it.source && it.source.url) || it.label || '';
          if (typeof s === 'object') s = s.url || s.value || '';
          if (s) list.push(String(s).slice(0, 160));
        });
      } catch (e) {}
      return list;
    }
    var seen = {};
    function add(cat, a, sev, txt) {
      var key = cat + ':' + (txt ? txt[0] : a.id); if (seen[key]) return; seen[key] = 1;   // ישן + "תובנה" חדשה עם אותו נושא = פריט אחד
      m.issues.push({ id: a.id, cat: cat, sev: sev, ti: txt ? txt[0] : plain(a.title), why: txt ? txt[1] : '', fix: txt ? txt[2] : plain(a.description).split('. ')[0] + '.', wix: txt && txt[3] || '', wp: txt && txt[4] || '', dv: a.displayValue || '', it: items(a), lt: a.title });
    }
    function bad(a) { return a && a.score !== null && a.score < 0.9 && ['manual', 'notApplicable', 'informative', 'error'].indexOf(a.scoreDisplayMode) < 0; }
    ['seo', 'performance', 'accessibility', 'best-practices'].forEach(function (cat) {
      var c = C[cat]; if (!c) return;
      (c.auditRefs || []).forEach(function (r) { try { one(cat, r); } catch (e) {} });   // בדיקה אחת חריגה לא מפילה את הדוח
    });
    function one(cat, r) {
        var a = A[r.id]; if (!a) return;
        if (cat === 'performance') {
          if (r.group === 'metrics' || r.group === 'hidden' || r.weight > 0) return;   // מדדים מוצגים למעלה, לא כבעיות
          var sv = a.metricSavings, k0 = a.id.replace(/-insight$/, '');
          if (sv && Object.keys(sv).every(function (z) { return !sv[z]; }) && !(a.details && a.details.overallSavingsBytes > 0)) return;   // חיסכון אפסי
          if (!P[k0] && !P[a.id] && !(sv && Object.keys(sv).some(function (z) { return sv[z] > 0; }))) return;
        }
        if (bad(a)) {
          if (cat === 'seo') { var t = T[a.id]; add('seo', a, t ? t[0] : 2, t ? t.slice(1) : null); }
          else if (cat === 'performance') {
            var k = a.id.replace(/-insight$/, ''), p = P[k] || P[a.id];
            add('performance', a, (m.s.performance != null && m.s.performance < 50 && a.score < 0.5) ? 2 : 3, p ? [p[0], p[1], p[2]] : null);
          }
          else if (cat === 'accessibility') { if (a.id === 'image-alt' && T['image-alt']) add('accessibility', a, 3, T['image-alt'].slice(1)); else add('accessibility', a, 3, null); }
          else add('best-practices', a, a.id === 'is-on-https' ? 1 : 3, a.id === 'is-on-https' ? ['Site is not secure (HTTPS)', 'The browser shows "Not secure", and Google prefers secure sites.', 'Turn on an SSL certificate and redirect every http to https with a 301 redirect.', 'In Wix this is on automatically.', 'At your hosting company: free SSL (Let\'s Encrypt).'] : null);
        } else if (cat === 'seo' && a.score === 1 && a.scoreDisplayMode !== 'manual') {
          m.pass.push(plain(a.title));   // ב-locale=he הכותרת של בדיקה שעברה היא הניסוח החיובי
        }
    }
    m.issues.sort(function (x, y) { var o = { seo: 0, performance: 1, accessibility: 2, 'best-practices': 3 }; return x.sev - y.sev || o[x.cat] - o[y.cat]; });
    var cnt = {};
    m.issues = m.issues.filter(function (x) { cnt[x.cat] = (cnt[x.cat] || 0) + 1; return x.cat === 'seo' || cnt[x.cat] <= 6; });   // לא להציף: עד 6 לכל תחום מלבד SEO
    return m;
  }

  /* ---------- תצוגה ---------- */
  function band(v) { return v == null ? 'na' : v >= 90 ? 'ok' : v >= 50 ? 'mid' : 'bad'; }
  function ring(v, name, sub) {
    var r = 34, c = 2 * Math.PI * r, off = c * (1 - (v || 0) / 100);
    return '<div class="sx-ring sx-' + band(v) + '"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="' + r + '" class="sx-rbg"/><circle cx="40" cy="40" r="' + r + '" class="sx-rfg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + (v == null ? '–' : v) + '</b><span>' + esc(name) + '</span><small>' + esc(sub) + '</small></div>';
  }
  var FCAT = { FAST: ['Good', 'ok'], AVERAGE: ['Needs improvement', 'mid'], SLOW: ['Slow', 'bad'] };
  function fieldRow(name, val, c, what) {
    var x = FCAT[c] || ['', 'na'];
    return '<li class="sx-' + x[1] + '"><b>' + esc(name) + '</b><span class="sx-v">' + esc(val) + '</span><span class="sx-c">' + esc(x[0]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function labRow(name, o, what) {
    if (!o) return '';
    var b = o.sc == null ? 'na' : o.sc >= 0.9 ? 'ok' : o.sc >= 0.5 ? 'mid' : 'bad';
    return '<li class="sx-' + b + '"><b>' + esc(name) + '</b><span class="sx-v" dir="auto">' + esc(o.v) + '</span><span class="sx-c">' + ({ ok: 'Good', mid: 'Needs improvement', bad: 'Slow', na: '' }[b]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function issueHtml(x, i) {
    var tip = '';
    if (x.wix) tip += '<p class="sx-tip"><b>In Wix:</b> ' + esc(x.wix) + '</p>';
    if (x.wp) tip += '<p class="sx-tip"><b>In WordPress:</b> ' + esc(x.wp) + '</p>';
    var its = x.it.length ? '<details class="sx-its"><summary>Where on the page</summary><ul>' + x.it.map(function (s) { return '<li dir="ltr">' + esc(s) + '</li>'; }).join('') + '</ul></details>' : '';
    var cat = { seo: 'SEO', performance: 'Speed', accessibility: 'Accessibility', 'best-practices': 'Reliability' }[x.cat];
    return '<li class="sx-is sx-s' + x.sev + '"><div class="sx-ih"><span class="sx-sev">' + SEVN[x.sev] + '</span><span class="sx-cat">' + cat + '</span>' + (x.dv ? '<span class="sx-dv" dir="auto">' + esc(x.dv) + '</span>' : '') + '</div>' +
      '<h4>' + (i + 1) + '. ' + esc(x.ti) + '</h4>' + (x.why ? '<p><b>Why it matters:</b> ' + esc(x.why) + '</p>' : '') + '<p><b>How to fix it:</b> ' + esc(x.fix) + '</p>' + tip + its + '</li>';
  }
  function render(m, demo) {
    var hist = load(), prev = null;
    hist.forEach(function (h) { if (!prev && h.url === m.url && h.strategy === m.strategy && h.t < m.t - 1000) prev = h; });
    var n1 = 0, n2 = 0, n3 = 0;
    m.issues.forEach(function (x) { if (x.sev === 1) n1++; else if (x.sev === 2) n2++; else n3++; });
    var h = '';
    if (demo) h += '<p class="sx-demo">👀 This is a sample: the check of hakelim.com from ' + d2(m.t) + '. Enter your own address above and click "Check the site".</p>';
    h += '<div class="sx-head"><div><h2 id="sx-rep-h">Report for ' + esc(host(m.final)) + '</h2><p class="sx-meta"><span dir="ltr">' + esc(pretty(m.final)) + '</span><br>' + (m.strategy === 'mobile' ? 'Phone' : 'Desktop') + ' · ' + d2(m.t) + (m.stack.length ? ' · built with ' + esc(m.stack.join(', ')) : '') + '</p></div>' +
      (m.shot ? '<img class="sx-shot" src="' + m.shot + '" alt="Screenshot of the page ' + esc(host(m.final)) + ' as Google saw it">' : '') + '</div>';
    h += '<div class="sx-rings">' + CATS.map(function (c) { return ring(m.s[c[0]], c[1], c[2]); }).join('') + '</div>';
    if (prev && prev.s) {
      var dd = CATS.map(function (c) { var a = m.s[c[0]], b = prev.s[c[0]]; if (a == null || b == null || a === b) return ''; return '<span class="' + (a > b ? 'up' : 'dn') + '">' + c[1] + ' ' + (a > b ? '▲' : '▼') + Math.abs(a - b) + '</span>'; }).join('');
      if (dd) h += '<p class="sx-delta">Compared with the previous check (' + d2(prev.t) + '): ' + dd + '</p>';
    }
    h += '<p class="sx-sum">' + (m.issues.length ? 'Issues to fix: <b>' + m.issues.length + '</b> — ' + [n1 ? n1 + ' critical' : '', n2 ? n2 + ' important' : '', n3 ? n3 + ' to improve' : ''].filter(Boolean).join(', ') + '. Work through them in the order below, top to bottom.' : 'Google found no problems on this page. Well done!') + '</p>';
    // מהירות לפי גוגל
    h += '<h3>Speed: what Google measures (Core Web Vitals)</h3>';
    if (m.field && (m.field.lcp || m.field.inp)) {
      h += '<p class="sx-note">Data from real Chrome visitors, last 28 days' + (m.field.origin ? ' (for the whole site; there is not enough data for this page alone)' : '') + '. Google uses it as part of page experience.</p><ul class="sx-cwv">' +
        (m.field.lcp ? fieldRow('LCP – main content load', (m.field.lcp.p / 1000).toFixed(1) + ' s', m.field.lcp.c, 'Good: up to 2.5 seconds') : '') +
        (m.field.inp ? fieldRow('INP – response to a tap', m.field.inp.p + ' ms', m.field.inp.c, 'Good: up to 200 milliseconds') : '') +
        (m.field.cls ? fieldRow('CLS – page jumps', (m.field.cls.p / 100).toFixed(2), m.field.cls.c, 'Good: up to 0.1') : '') + '</ul>';
    } else {
      h += '<p class="sx-note">There are not yet enough Chrome visitors for Google to publish real-world data for this site (normal for a small site). These are lab measurements from Google, ' + (m.strategy === 'mobile' ? 'on an average phone on a mobile network' : 'on a desktop computer') + ':</p>';
    }
    if (m.field && (m.field.lcp || m.field.inp)) h += '<p class="sx-note"><b>And in the Google lab</b> (an average phone on a slow mobile network, so these numbers are usually higher):</p>';
    h += '<ul class="sx-cwv sx-lab">' + labRow('LCP – main content load', m.lab['largest-contentful-paint'], 'Good: up to 2.5 seconds') + labRow('CLS – page jumps', m.lab['cumulative-layout-shift'], 'Good: up to 0.1') + labRow('TBT – time the page is "stuck"', m.lab['total-blocking-time'], 'Related to response to taps. Good: up to 200 ms') + labRow('FCP – first thing on screen', m.lab['first-contentful-paint'], 'Good: up to 1.8 seconds') + '</ul>';
    // רשימת התיקונים
    if (m.issues.length) h += '<h3>What to fix, in order of importance</h3><ol class="sx-list">' + m.issues.map(issueHtml).join('') + '</ol>';
    if (m.pass.length) h += '<details class="sx-pass"><summary>✓ Already fine in SEO (' + m.pass.length + ')</summary><ul>' + m.pass.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></details>';
    h += '<div class="sx-limits"><h3>What this check does not cover</h3><p>It checks one page, technically, through the Google tools. It does not check what people search for in your field, who appears ahead of you on Google and why, whether the site has enough content, or who links to you. That is where most of the gap between tenth place and first place lies. <a class="gold" href="#sx-partner-h">This is where Gilad Rachamim can help</a>.</p></div>';
    h += '<div class="sx-acts no-print"><a class="btn btn-gold" id="sx-share" href="#" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Send the result</a><button class="btn btn-line" type="button" id="sx-print">Print / save as PDF</button><button class="btn btn-line" type="button" id="sx-again">Check another page</button></div>';
    out.innerHTML = h; out.hidden = false;
    var link = location.origin + '/esek/seo/?url=' + encodeURIComponent(m.url) + (m.strategy === 'desktop' ? '&d=1' : '');
    var txt = 'I checked ' + host(m.final) + ' with a free SEO checker: SEO ' + (m.s.seo != null ? m.s.seo : '–') + ', speed ' + (m.s.performance != null ? m.s.performance : '–') + ', accessibility ' + (m.s.accessibility != null ? m.s.accessibility : '–') + '. Check your own site too:\n' + link;
    $('sx-share').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    $('sx-share').onclick = function () { used('wa'); };
    $('sx-print').onclick = function () { used('print'); window.print(); };
    $('sx-again').onclick = function () { inp.value = ''; inp.focus(); window.scrollTo({ top: form.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); };
    partnerLinks(demo ? '' : m.final);
  }

  function hist() {
    var a = load(), box = $('sx-hist');
    if (!box) return;
    if (!a.length) { box.hidden = true; return; }
    box.hidden = false;
    $('sx-hlist').innerHTML = a.map(function (h, i) {
      return '<li><button type="button" data-i="' + i + '"><b dir="ltr">' + esc(host(h.url)) + '</b><span>' + (h.strategy === 'mobile' ? 'Phone' : 'Desktop') + ' · ' + d2(h.t) + ' · SEO ' + (h.s.seo != null ? h.s.seo : '–') + ' · speed ' + (h.s.performance != null ? h.s.performance : '–') + '</span></button></li>';
    }).join('');
  }
  $('sx-hlist') && $('sx-hlist').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return;
    var h = load()[+b.getAttribute('data-i')]; if (!h) return;
    inp.value = h.url; setStrat(h.strategy); run();
  });
  $('sx-hclear') && $('sx-hclear').addEventListener('click', function () { save([]); try { localStorage.removeItem(LS); } catch (e) {} hist(); });

  function partnerLinks(u) {
    document.querySelectorAll('[data-sx-tier]').forEach(function (a) {
      var t = 'Hi Gilad Rachamim, ' + a.getAttribute('data-sx-tier') + (u ? '\nMy site: ' + u : '');
      a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
    });
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-sx-tier]'); if (a) used('partner'); });

  /* ---------- בדיקה ---------- */
  function norm(v) {
    v = String(v || '').trim().replace(/^[\s"'<]+|[\s"'>]+$/g, '');
    if (!v) return '';
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v.replace(/^\/+/, '');
    try {
      var u = new URL(v);
      if (!/\./.test(u.hostname) || /^(localhost|127\.|10\.|192\.168\.)/.test(u.hostname)) return '';
      return u.href;
    } catch (e) { return ''; }
  }
  var STEPS = ['Sending the address to Google…', 'Google is opening the page on a virtual phone…', 'Measuring how fast the page loads…', 'Checking title, description and links…', 'Checking accessibility and security…', 'Putting the report together…', 'One more moment. Heavy sites take up to a minute…'];
  function setStrat(s) {
    strategy = s === 'desktop' ? 'desktop' : 'mobile';
    document.querySelectorAll('#sx-strat button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-s') === strategy)); });
  }
  document.querySelectorAll('#sx-strat button').forEach(function (b) { b.addEventListener('click', function () { setStrat(b.getAttribute('data-s')); }); });

  function fail(code, text, url) {
    var m = 'The check did not succeed.';
    if (code === 429) m = 'Too many checks right now (a Google limit). Try again in a minute.';
    else if (/FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS|NO_FCP|unreachable/i.test(text)) m = 'Google could not open the page. Check that the address is correct and that the site opens in your browser.';
    else if (/NOT_HTML/i.test(text)) m = 'The address does not lead to a web page (maybe a file or an image).';
    else if (/timeout|abort/i.test(text)) m = 'The page took too long to load for Google.';
    msg.innerHTML = esc(m) + ' <a class="gold" href="https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(url) + '&form_factor=' + strategy + '" target="_blank" rel="noopener">check it directly in Google PageSpeed</a>, or <a class="gold" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Hi Gilad Rachamim, the check on the tools site could not scan my site and I would appreciate help: ' + url) + '" target="_blank" rel="noopener">send it to Gilad Rachamim</a>.';
  }
  function run() {
    if (busy) return;
    var url = norm(inp.value);
    if (!url) { msg.textContent = 'Enter a website address, for example: example.co.il'; inp.focus(); return; }
    inp.value = url; busy = true; go.disabled = true; msg.textContent = '';
    var prog = $('sx-prog'), i = 0;
    prog.hidden = false; $('sx-step').textContent = STEPS[0];
    var tick = setInterval(function () { i = Math.min(i + 1, STEPS.length - 1); $('sx-step').textContent = STEPS[i]; }, 6000);
    var q = API + '?url=' + encodeURIComponent(url) + '&strategy=' + strategy + '&locale=he&category=SEO&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES' + (KEY ? '&key=' + KEY : '');
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { ctl && ctl.abort(); }, 120000);
    used('check');
    fetch(q, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      return r.json().then(function (j) { return { st: r.status, j: j }; });
    }).then(function (x) {
      if (x.st !== 200 || !x.j.lighthouseResult) { fail(x.st, (x.j.error && x.j.error.message) || '', url); return; }
      var m = model(x.j, url, strategy), a = load();
      a.unshift({ url: m.url, strategy: m.strategy, t: m.t, s: m.s, n: m.issues.length });
      render(m, false);
      save(a); hist(); last = m;
      try { history.replaceState(null, '', location.pathname + '?url=' + encodeURIComponent(url) + (strategy === 'desktop' ? '&d=1' : '')); } catch (e) {}
      var t = $('sx-rep-h'); if (t) { t.setAttribute('tabindex', '-1'); window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' }); t.focus({ preventScroll: true }); }
    }).catch(function (e) { fail(0, String(e && (e.name + e.message)), url); })
      .then(function () { clearInterval(tick); clearTimeout(to); prog.hidden = true; busy = false; go.disabled = false; });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); run(); });

  /* ---------- כניסה לדף ---------- */
  hist(); partnerLinks('');
  var qs = new URLSearchParams(location.search), qu = qs.get('url');
  if (qs.get('d') === '1') setStrat('desktop');
  if (qu) { inp.value = qu; run(); }
  else {
    var dm = $('sx-demo-data');
    if (dm) { try { render(JSON.parse(dm.textContent), true); } catch (e) {} }
  }
  window.__sxModel = model; window.__sxRender = render; // לבדיקות
})();
