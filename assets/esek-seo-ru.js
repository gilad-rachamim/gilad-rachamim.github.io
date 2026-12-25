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
    'is-crawlable': [1, 'Страница закрыта от Google (noindex)', 'Страница с пометкой noindex или заблокированная в robots.txt вообще не появится в Google. Иногда это по ошибке остаётся со времён разработки.', 'Уберите тег noindex (и X-Robots-Tag на сервере) со всех страниц, которые должны быть в Google.', 'В SEO-настройках страницы: включите «Разрешить поисковым системам показывать эту страницу».', 'Настройки > Чтение: убедитесь, что не отмечено «Попросить поисковые системы не индексировать сайт», а в блоке Yoast / Rank Math на странице: «разрешить показ в результатах».'],
    'http-status-code': [1, 'Страница возвращает ошибку', 'Страница с ошибкой (4xx или 5xx) выпадает из индекса Google, а все, кто на неё попадают, уходят.', 'Восстановите страницу или сделайте постоянное перенаправление (301) на самую близкую по содержанию.', 'Настройки сайта > SEO > Перенаправления 301.', 'Плагин Redirection или перенаправления Rank Math.'],
    'document-title': [1, 'У страницы нет заголовка (title)', 'Заголовок – самый сильный сигнал для Google, о чём страница, и это синяя строка в результатах поиска.', 'Напишите уникальный заголовок из 30–60 знаков, который начинается с фразы, которую ищут люди, а затем название бизнеса.', 'В меню страниц > Настройки страницы > Основы SEO > «Заголовок страницы».', 'В блоке Yoast / Rank Math под редактором страницы > «SEO-заголовок».'],
    'viewport': [1, 'Страница не адаптирована под телефон', 'Google оценивает сайт по мобильной версии. Страница, не адаптированная под телефон, сильно проигрывает.', 'Добавьте <meta name="viewport" content="width=device-width, initial-scale=1"> и убедитесь, что дизайн подстраивается под экран.', 'В Wix это есть по умолчанию. Проверьте мобильный вид в редакторе.', 'Выберите адаптивный шаблон (почти все новые шаблоны такие).'],
    'meta-description': [2, 'У страницы нет описания (meta description)', 'Описание – это текст под заголовком в Google, и именно он заставляет людей нажать на вас.', 'Напишите описание из 120–155 знаков: искомая фраза, что получит человек и призыв к действию.', 'Настройки страницы > Основы SEO > «Мета-описание».', 'В блоке Yoast / Rank Math > «Мета-описание».'],
    'canonical': [2, 'Неверно настроен canonical', 'Canonical сообщает Google, какой адрес «основной». Неверная настройка велит Google показывать вместо этой страницы другую.', 'Убедитесь, что canonical каждой страницы указывает на полный и чистый адрес этой же страницы с https.', 'Настройки страницы > SEO > Дополнительно > «Канонический адрес».', 'В блоке Yoast / Rank Math > Дополнительно > «Канонический адрес».'],
    'robots-txt': [2, 'Файл robots.txt неисправен', 'Google читает этот файл перед каждым сканированием. Ошибочная строка в нём может заблокировать части сайта.', 'Откройте /robots.txt и исправьте строки, отмеченные проверкой. Убедитесь, что нет «Disallow: /» для всего сайта.', 'Настройки сайта > SEO > Редактор robots.txt.', 'Yoast > Инструменты > Редактор файлов или Rank Math > Общие настройки > robots.txt.'],
    'crawlable-anchors': [2, 'Ссылки, по которым Google не может перейти', 'Google находит страницы по обычным ссылкам (<a href>). Кнопки, работающие только через JavaScript, для него не являются переходом.', 'Сделайте каждую ссылку тегом <a> с настоящим href на адрес страницы.', 'В кнопках: «ссылка на страницу» вместо действия.', 'Проверьте кнопки плагинов и меню, построенные на JavaScript.'],
    'hreflang': [3, 'Неверная настройка языков (hreflang)', 'На сайте на нескольких языках hreflang сообщает Google, какую версию показывать какой аудитории. Ошибка приводит к показу не того языка.', 'Исправьте коды языков (he, en) и убедитесь, что каждая версия ссылается на все остальные.', 'Wix Multilingual настраивает это сам.', 'Плагин WPML / Polylang настраивает это сам.'],
    'link-text': [3, 'Ссылки с непонятным текстом («нажмите здесь»)', 'Текст ссылки говорит Google и посетителям, куда она ведёт. «Нажмите здесь» не говорит ничего.', 'Пишите в ссылке то, что есть на целевой странице: «Наш прайс-лист», «Как добраться».', '', ''],
    'image-alt': [3, 'Картинки без альтернативного текста (alt)', 'Google не видит картинки. Alt объясняет их, приносит переходы из поиска по картинкам и нужен для доступности.', 'Напишите каждой картинке короткий alt, который её описывает (без набивки ключевыми словами).', 'Нажмите на картинку > Настройки > «Что изображено на картинке?».', 'Медиатека > картинка > «Альтернативный текст».'],
    'font-size': [3, 'Текст слишком мелкий для чтения с телефона', 'Текст меньше 12 пикселей трудно читать с телефона, и люди уходят.', 'Размер шрифта обычного текста – не меньше 16 пикселей.', '', ''],
    'tap-targets': [3, 'Кнопки на телефоне расположены слишком тесно', 'Маленькие кнопки вплотную друг к другу приводят к ошибочным нажатиям.', 'Кнопки размером не меньше 48 пикселей, с промежутком между ними.', '', ''],
    'structured-data': [3, 'Структурированные данные (Schema)', 'Schema помогает Google понять бизнес, товар или статью.', 'Добавьте подходящий JSON-LD и проверьте его в Rich Results Test.', '', '']
  };
  /* ביצועים: מפתח בלי הסיומת -insight (Lighthouse 13 החליף חלק מהבדיקות ב"תובנות") */
  var P = {
    'render-blocking': ['Файлы, блокирующие отображение страницы', 'Браузер ждёт файлы CSS и JavaScript, прежде чем что-то показать.', 'Загружайте скрипты с defer, а в начале страницы оставьте только необходимый CSS.'],
    'render-blocking-resources': ['Файлы, блокирующие отображение страницы', 'Браузер ждёт файлы CSS и JavaScript, прежде чем что-то показать.', 'Загружайте скрипты с defer, а в начале страницы оставьте только необходимый CSS.'],
    'image-delivery': ['Слишком тяжёлые картинки', 'Картинки обычно составляют большую часть веса страницы, и на телефоне это очень заметно.', 'Уменьшите картинки до размера, в котором они показываются, сохраняйте в WebP или AVIF и сжимайте.'],
    'uses-optimized-images': ['Несжатые картинки', 'Картинки обычно составляют большую часть веса страницы.', 'Сжимайте картинки (например, в Squoosh) перед загрузкой.'],
    'modern-image-formats': ['Картинки в старом формате', 'WebP и AVIF весят гораздо меньше, чем JPG и PNG, при том же качестве.', 'Сохраняйте картинки в WebP.'],
    'uses-responsive-images': ['Картинки больше отведённого им места', 'Телефон скачивает огромную картинку и показывает её маленькой.', 'Загружайте картинки в том размере, в котором они показываются, или используйте srcset.'],
    'offscreen-images': ['Картинки загружаются раньше, чем нужно', 'Картинки внизу страницы загружаются сразу и замедляют то, что видно вверху.', 'Добавьте loading="lazy" картинкам вне верхней части страницы.'],
    'document-latency': ['Сервер отвечает медленно', 'Всё остальное ждёт первого ответа сервера.', 'Кеш (cache), CDN и более хороший хостинг. В WordPress: плагин кеширования.'],
    'server-response-time': ['Сервер отвечает медленно', 'Всё остальное ждёт первого ответа сервера.', 'Кеш (cache), CDN и более хороший хостинг. В WordPress: плагин кеширования.'],
    'unused-javascript': ['Неиспользуемый код JavaScript', 'Телефон скачивает и разбирает код, который ничего не делает на этой странице.', 'Удалите лишние плагины и скрипты и загружайте код только на тех страницах, где он нужен.'],
    'unused-css-rules': ['Неиспользуемый код CSS', 'Большие файлы стилей задерживают отображение страницы.', 'Уберите лишний CSS из шаблона и плагинов.'],
    'cache': ['Файлы без срока кеширования', 'Вернувшийся посетитель снова скачивает все файлы.', 'Задайте длинный Cache-Control для картинок, CSS и JavaScript.'],
    'uses-long-cache-ttl': ['Файлы без срока кеширования', 'Вернувшийся посетитель снова скачивает все файлы.', 'Задайте длинный Cache-Control для картинок, CSS и JavaScript.'],
    'lcp-discovery': ['Главная картинка обнаруживается поздно', 'Самый большой элемент на первом экране (LCP) должен загружаться первым.', 'Не ставьте loading="lazy" на главную картинку и добавьте ей fetchpriority="high".'],
    'lcp-lazy-loaded': ['Главная картинка загружается с задержкой', 'Самая важная картинка на первом экране ждёт.', 'Уберите loading="lazy" с главной картинки.'],
    'cls-culprits': ['Элементы, прыгающие при загрузке', 'Когда содержимое сдвигается во время загрузки, люди нажимают не туда.', 'Задайте картинкам и рекламе фиксированные ширину и высоту заранее.'],
    'unsized-images': ['Картинки без ширины и высоты', 'Без заданных заранее размеров содержимое прыгает, когда картинка загружается.', 'Добавьте width и height каждой картинке.'],
    'third-parties': ['Сторонние скрипты', 'Чаты, пиксели и виджеты замедляют страницу.', 'Оставьте только действительно нужное и загружайте это после страницы.'],
    'third-party-summary': ['Сторонние скрипты', 'Чаты, пиксели и виджеты замедляют страницу.', 'Оставьте только действительно нужное и загружайте это после страницы.'],
    'font-display': ['Шрифты, скрывающие текст', 'Текст не виден, пока не загрузится шрифт.', 'Добавьте шрифтам font-display: swap.'],
    'dom-size': ['Слишком много элементов на странице', 'Огромная страница (например, из конструктора страниц) тяжела для телефона.', 'Упростите структуру страницы и уберите скрытые элементы.'],
    'uses-text-compression': ['Файлы без сжатия', 'Текстовые файлы отправляются без gzip или brotli.', 'Включите сжатие на сервере или в CDN.'],
    'redirects': ['Лишние перенаправления', 'Каждое перенаправление добавляет ожидание до начала загрузки страницы.', 'Ссылайтесь сразу на конечный адрес.'],
    'legacy-javascript': ['Устаревший JavaScript', 'Код, написанный под старые браузеры, тяжелее.', 'Обновите плагины или соберите код для современных браузеров.'],
    'total-byte-weight': ['Страница очень тяжёлая', 'Большая загрузка тормозит и расходует мобильный трафик посетителей.', 'Сожмите картинки и удалите лишние файлы.'],
    'mainthread-work-breakdown': ['Телефону тяжело отобразить страницу', 'Много работы JavaScript задерживает реакцию на нажатия.', 'Меньше скриптов и плагинов.'],
    'bootup-time': ['Долгое выполнение JavaScript', 'Тяжёлый код задерживает реакцию на нажатия.', 'Меньше скриптов, и загружайте их с defer.']
  };
  var SEVN = { 1: 'Критично', 2: 'Важно', 3: 'Улучшить' };
  var CATS = [['seo', 'SEO', 'Насколько правильно страница построена для Google'], ['performance', 'Скорость', 'Как быстро страница загружается на телефоне'], ['accessibility', 'Доступность', 'Насколько страница удобна для каждого'], ['best-practices', 'Надёжность и безопасность', 'Рекомендуемые практики']];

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
          else add('best-practices', a, a.id === 'is-on-https' ? 1 : 3, a.id === 'is-on-https' ? ['Сайт не защищён (HTTPS)', 'Браузер показывает «Не защищено», а Google предпочитает защищённые сайты.', 'Подключите SSL-сертификат и перенаправьте все http на https через 301.', 'В Wix это включено по умолчанию.', 'У хостинг-компании: бесплатный SSL (Let\'s Encrypt).'] : null);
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
  var FCAT = { FAST: ['Хорошо', 'ok'], AVERAGE: ['Нужно улучшить', 'mid'], SLOW: ['Медленно', 'bad'] };
  function fieldRow(name, val, c, what) {
    var x = FCAT[c] || ['', 'na'];
    return '<li class="sx-' + x[1] + '"><b>' + esc(name) + '</b><span class="sx-v">' + esc(val) + '</span><span class="sx-c">' + esc(x[0]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function labRow(name, o, what) {
    if (!o) return '';
    var b = o.sc == null ? 'na' : o.sc >= 0.9 ? 'ok' : o.sc >= 0.5 ? 'mid' : 'bad';
    return '<li class="sx-' + b + '"><b>' + esc(name) + '</b><span class="sx-v" dir="auto">' + esc(o.v) + '</span><span class="sx-c">' + ({ ok: 'Хорошо', mid: 'Нужно улучшить', bad: 'Медленно', na: '' }[b]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function issueHtml(x, i) {
    var tip = '';
    if (x.wix) tip += '<p class="sx-tip"><b>В Wix:</b> ' + esc(x.wix) + '</p>';
    if (x.wp) tip += '<p class="sx-tip"><b>В WordPress:</b> ' + esc(x.wp) + '</p>';
    var its = x.it.length ? '<details class="sx-its"><summary>Где на странице</summary><ul>' + x.it.map(function (s) { return '<li dir="ltr">' + esc(s) + '</li>'; }).join('') + '</ul></details>' : '';
    var cat = { seo: 'SEO', performance: 'Скорость', accessibility: 'Доступность', 'best-practices': 'Надёжность' }[x.cat];
    return '<li class="sx-is sx-s' + x.sev + '"><div class="sx-ih"><span class="sx-sev">' + SEVN[x.sev] + '</span><span class="sx-cat">' + cat + '</span>' + (x.dv ? '<span class="sx-dv" dir="auto">' + esc(x.dv) + '</span>' : '') + '</div>' +
      '<h4>' + (i + 1) + '. ' + esc(x.ti) + '</h4>' + (x.why ? '<p><b>Почему это важно:</b> ' + esc(x.why) + '</p>' : '') + '<p><b>Как исправить:</b> ' + esc(x.fix) + '</p>' + tip + its + '</li>';
  }
  function render(m, demo) {
    var hist = load(), prev = null;
    hist.forEach(function (h) { if (!prev && h.url === m.url && h.strategy === m.strategy && h.t < m.t - 1000) prev = h; });
    var n1 = 0, n2 = 0, n3 = 0;
    m.issues.forEach(function (x) { if (x.sev === 1) n1++; else if (x.sev === 2) n2++; else n3++; });
    var h = '';
    if (demo) h += '<p class="sx-demo">👀 Это пример: проверка hakelim.com от ' + d2(m.t) + '. Введите свой адрес выше и нажмите «Проверить».</p>';
    h += '<div class="sx-head"><div><h2 id="sx-rep-h">Отчёт по сайту ' + esc(host(m.final)) + '</h2><p class="sx-meta"><span dir="ltr">' + esc(pretty(m.final)) + '</span><br>' + (m.strategy === 'mobile' ? 'на телефоне' : 'на компьютере') + ' · ' + d2(m.t) + (m.stack.length ? ' · Сделано на ' + esc(m.stack.join(', ')) : '') + '</p></div>' +
      (m.shot ? '<img class="sx-shot" src="' + m.shot + '" alt="Снимок страницы ' + esc(host(m.final)) + ' глазами Google">' : '') + '</div>';
    h += '<div class="sx-rings">' + CATS.map(function (c) { return ring(m.s[c[0]], c[1], c[2]); }).join('') + '</div>';
    if (prev && prev.s) {
      var dd = CATS.map(function (c) { var a = m.s[c[0]], b = prev.s[c[0]]; if (a == null || b == null || a === b) return ''; return '<span class="' + (a > b ? 'up' : 'dn') + '">' + c[1] + ' ' + (a > b ? '▲' : '▼') + Math.abs(a - b) + '</span>'; }).join('');
      if (dd) h += '<p class="sx-delta">По сравнению с прошлой проверкой (' + d2(prev.t) + '): ' + dd + '</p>';
    }
    h += '<p class="sx-sum">' + (m.issues.length ? 'Пунктов для исправления: <b>' + m.issues.length + '</b>, из них: ' + [n1 ? n1 + ' критичных' : '', n2 ? n2 + ' важных' : '', n3 ? n3 + ' для улучшения' : ''].filter(Boolean).join(', ') + '. Порядок ниже – это порядок работы: сверху вниз.' : 'Проверки Google не нашли проблем на этой странице. Отличная работа!') + '</p>';
    // מהירות לפי גוגל
    h += '<h3>Скорость: что измеряет Google (Core Web Vitals)</h3>';
    if (m.field && (m.field.lcp || m.field.inp)) {
      h += '<p class="sx-note">Данные реальных пользователей Chrome за последние 28 дней' + (m.field.origin ? ' (по всему сайту, для одной этой страницы данных недостаточно)' : '') + '. Google учитывает их как часть удобства страницы.</p><ul class="sx-cwv">' +
        (m.field.lcp ? fieldRow('LCP – загрузка основного содержимого', (m.field.lcp.p / 1000).toFixed(1) + ' с', m.field.lcp.c, 'Хорошо: до 2.5 секунд') : '') +
        (m.field.inp ? fieldRow('INP – реакция на нажатие', m.field.inp.p + ' мс', m.field.inp.c, 'Хорошо: до 200 миллисекунд') : '') +
        (m.field.cls ? fieldRow('CLS – скачки на странице', (m.field.cls.p / 100).toFixed(2), m.field.cls.c, 'Хорошо: до 0.1') : '') + '</ul>';
    } else {
      h += '<p class="sx-note">Пока в Chrome недостаточно посетителей, чтобы Google опубликовал реальные данные по этому сайту (для небольшого сайта это нормально). Это лабораторные замеры Google, ' + (m.strategy === 'mobile' ? 'на среднем телефоне в мобильной сети' : 'на компьютере') + ':</p>';
    }
    if (m.field && (m.field.lcp || m.field.inp)) h += '<p class="sx-note"><b>А в лаборатории Google</b> (средний телефон в медленной мобильной сети, поэтому цифры здесь обычно выше):</p>';
    h += '<ul class="sx-cwv sx-lab">' + labRow('LCP – загрузка основного содержимого', m.lab['largest-contentful-paint'], 'Хорошо: до 2.5 секунд') + labRow('CLS – скачки на странице', m.lab['cumulative-layout-shift'], 'Хорошо: до 0.1') + labRow('TBT – время, когда страница «зависает»', m.lab['total-blocking-time'], 'Связано с реакцией на нажатия. Хорошо: до 200 мс') + labRow('FCP – первое, что появляется на экране', m.lab['first-contentful-paint'], 'Хорошо: до 1.8 секунд') + '</ul>';
    // רשימת התיקונים
    if (m.issues.length) h += '<h3>Что исправить, по порядку важности</h3><ol class="sx-list">' + m.issues.map(issueHtml).join('') + '</ol>';
    if (m.pass.length) h += '<details class="sx-pass"><summary>✓ Что в SEO уже в порядке (' + m.pass.length + ')</summary><ul>' + m.pass.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></details>';
    h += '<div class="sx-limits"><h3>Что эта проверка не проверяет</h3><p>Она технически проверяет одну страницу с помощью инструментов Google. Она не проверяет, что люди ищут в вашей сфере, кто стоит выше вас в Google и почему, достаточно ли на сайте контента и кто на вас ссылается. Именно там большая часть разницы между десятым местом и первым. <a class="gold" href="#sx-partner-h">Здесь может помочь Гилад Рахамим</a>.</p></div>';
    h += '<div class="sx-acts no-print"><a class="btn btn-gold" id="sx-share" href="#" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Отправить результат</a><button class="btn btn-line" type="button" id="sx-print">Распечатать / сохранить PDF</button><button class="btn btn-line" type="button" id="sx-again">Проверить другую страницу</button></div>';
    out.innerHTML = h; out.hidden = false;
    var link = location.origin + '/esek/seo/?url=' + encodeURIComponent(m.url) + (m.strategy === 'desktop' ? '&d=1' : '');
    var txt = 'Проверка сайта ' + host(m.final) + ' в бесплатной SEO-проверке на русском: SEO ' + (m.s.seo != null ? m.s.seo : '–') + ', скорость ' + (m.s.performance != null ? m.s.performance : '–') + ', доступность ' + (m.s.accessibility != null ? m.s.accessibility : '–') + '. Проверьте и свой сайт:\n' + link;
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
      return '<li><button type="button" data-i="' + i + '"><b dir="ltr">' + esc(host(h.url)) + '</b><span>' + (h.strategy === 'mobile' ? 'телефон' : 'компьютер') + ' · ' + d2(h.t) + ' · SEO ' + (h.s.seo != null ? h.s.seo : '–') + ' · скорость ' + (h.s.performance != null ? h.s.performance : '–') + '</span></button></li>';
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
      var t = 'Здравствуйте, Гилад Рахамим! ' + a.getAttribute('data-sx-tier') + (u ? '\nМой сайт: ' + u : '');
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
  var STEPS = ['Отправляем адрес в Google…', 'Google открывает страницу на виртуальном телефоне…', 'Измеряем, как быстро загружается страница…', 'Проверяем заголовок, описание и ссылки…', 'Проверяем доступность и безопасность…', 'Составляем отчёт на русском…', 'Ещё чуть-чуть. Тяжёлым сайтам нужно до минуты…'];
  function setStrat(s) {
    strategy = s === 'desktop' ? 'desktop' : 'mobile';
    document.querySelectorAll('#sx-strat button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-s') === strategy)); });
  }
  document.querySelectorAll('#sx-strat button').forEach(function (b) { b.addEventListener('click', function () { setStrat(b.getAttribute('data-s')); }); });

  function fail(code, text, url) {
    var m = 'Проверка не удалась.';
    if (code === 429) m = 'Сейчас слишком много проверок (ограничение Google). Попробуйте снова через минуту.';
    else if (/FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS|NO_FCP|unreachable/i.test(text)) m = 'Google не смог открыть страницу. Убедитесь, что адрес правильный и сайт открывается в браузере.';
    else if (/NOT_HTML/i.test(text)) m = 'Адрес ведёт не на веб-страницу (возможно, это файл или картинка).';
    else if (/timeout|abort/i.test(text)) m = 'Страница слишком долго загружалась у Google.';
    msg.innerHTML = esc(m) + ' <a class="gold" href="https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(url) + '&form_factor=' + strategy + '" target="_blank" rel="noopener">проверить напрямую в PageSpeed от Google</a> или <a class="gold" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Здравствуйте, Гилад Рахамим! Проверка в проекте инструментов не смогла просканировать мой сайт, буду благодарен за помощь: ' + url) + '" target="_blank" rel="noopener">написать Гиладу Рахамиму</a>.';
  }
  function run() {
    if (busy) return;
    var url = norm(inp.value);
    if (!url) { msg.textContent = 'Нужен адрес сайта, например: example.co.il'; inp.focus(); return; }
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
