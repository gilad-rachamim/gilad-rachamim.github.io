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
    'is-crawlable': [1, 'La página está bloqueada para Google (noindex)', 'Una página marcada con noindex, o bloqueada por robots.txt, no aparecerá en Google. A veces es un resto olvidado de la etapa de construcción.', 'Quite la etiqueta noindex (y también X-Robots-Tag en el servidor) de cada página que deba aparecer en Google.', 'En la configuración SEO de la página: active «Permitir que los motores de búsqueda muestren la página».', 'Ajustes > Lectura: verifique que «Disuadir a los motores de búsqueda de indexar este sitio» no esté marcado, y en el bloque Yoast / Rank Math de la página: «Permitir mostrar en los resultados».'],
    'http-status-code': [1, 'La página devuelve un error', 'Una página que devuelve un error (4xx o 5xx) sale del índice de Google, y quienes llegan a ella se van.', 'Restaure la página o rediríjala de forma permanente (301) a la página de contenido más parecido.', 'Configuración del sitio > SEO > Redirecciones 301.', 'El plugin Redirection o las redirecciones de Rank Math.'],
    'document-title': [1, 'La página no tiene título (title)', 'El título es la señal más fuerte para que Google entienda el tema de la página, y es la línea azul en los resultados de búsqueda.', 'Escriba un título único de 30 a 60 caracteres que empiece con la frase que la gente busca, seguida del nombre del negocio.', 'Menú Páginas > Configuración de la página > SEO básico > «Título de la página».', 'En el bloque Yoast / Rank Math debajo del editor de la página > «Título SEO».'],
    'viewport': [1, 'La página no está adaptada al teléfono', 'Google clasifica los sitios según su versión móvil. Una página no adaptada al teléfono sale muy perjudicada.', 'Agregue <meta name="viewport" content="width=device-width, initial-scale=1"> y verifique que el diseño se ajuste a la pantalla.', 'En Wix es automático. Revise la vista móvil en el editor.', 'Elija un tema responsive (casi todos los temas recientes lo son).'],
    'meta-description': [2, 'La página no tiene descripción (meta description)', 'La descripción es el texto que aparece bajo el título en Google, y es lo que anima a hacer clic en usted y no en otro.', 'Escriba una descripción de 120 a 155 caracteres: la frase buscada, lo que se obtiene y una invitación a actuar.', 'Configuración de la página > SEO básico > «Meta descripción».', 'En el bloque Yoast / Rank Math > «Meta descripción».'],
    'canonical': [2, 'Etiqueta canonical incorrecta', 'La etiqueta canonical le dice a Google qué dirección es la «original». Una configuración errónea le pide mostrar otra página en lugar de esta.', 'Verifique que la etiqueta canonical de cada página apunte a la dirección completa y limpia de esa misma página, con https.', 'Configuración de la página > SEO > Avanzado > «URL canónica».', 'En el bloque Yoast / Rank Math > Avanzado > «URL canónica».'],
    'robots-txt': [2, 'Archivo robots.txt no válido', 'Google lee este archivo antes de cada rastreo. Una línea errónea puede bloquear partes del sitio.', 'Abra /robots.txt y corrija las líneas señaladas por el análisis. Verifique que no haya un "Disallow: /" para todo el sitio.', 'Configuración del sitio > SEO > editor de robots.txt.', 'Yoast > Herramientas > Editor de archivos, o Rank Math > Ajustes generales > robots.txt.'],
    'crawlable-anchors': [2, 'Enlaces que Google no puede seguir', 'Google descubre las páginas por los enlaces comunes (<a href>). Los botones que solo funcionan con JavaScript no le abren ningún camino.', 'Convierta cada enlace en una etiqueta <a> con un href real hacia la dirección de la página.', 'En los botones: elija «Enlace a una página» en lugar de una acción.', 'Revise los botones de los plugins y los menús construidos con JavaScript.'],
    'hreflang': [3, 'Declaración de idiomas (hreflang) incorrecta', 'En un sitio con varios idiomas, hreflang le indica a Google qué versión mostrar a cada público. Un error hace que aparezca el idioma equivocado.', 'Corrija los códigos de idioma (he, en) y verifique que cada versión enlace a todas las demás.', 'Wix Multilingual lo configura automáticamente.', 'El plugin WPML / Polylang lo configura automáticamente.'],
    'link-text': [3, 'Enlaces con texto poco claro («haga clic aquí»)', 'El texto de un enlace le indica a Google y a los visitantes adónde lleva. «Haga clic aquí» no dice nada.', 'Escriba en el enlace lo que contiene la página de destino: «Nuestros precios», «Cómo llegar».', '', ''],
    'image-alt': [3, 'Imágenes sin texto alternativo (alt)', 'Google no ve las imágenes. El texto alt las describe, atrae visitas desde la búsqueda de imágenes y es necesario para la accesibilidad.', 'Ponga a cada imagen un texto alt corto que la describa (sin llenarlo de palabras clave).', 'Haga clic en la imagen > Configuración > «¿Qué hay en la imagen?».', 'Biblioteca de medios > la imagen > «Texto alternativo».'],
    'font-size': [3, 'Texto demasiado pequeño para leer en el teléfono', 'Un texto de menos de 12 píxeles cuesta leerlo en el teléfono, y la gente se va.', 'Un tamaño de letra de al menos 16 píxeles para el texto corriente.', '', ''],
    'tap-targets': [3, 'Botones demasiado juntos en el teléfono', 'Los botones pequeños y pegados provocan toques por error.', 'Botones de al menos 48 píxeles, con espacio entre ellos.', '', ''],
    'structured-data': [3, 'Datos estructurados (Schema)', 'Schema ayuda a Google a entender un negocio, un producto o un artículo.', 'Agregue un JSON-LD adecuado y pruébelo con la prueba de resultados enriquecidos.', '', '']
  };
  /* ביצועים: מפתח בלי הסיומת -insight (Lighthouse 13 החליף חלק מהבדיקות ב"תובנות") */
  var P = {
    'render-blocking': ['Archivos que bloquean la visualización de la página', 'El navegador espera los archivos CSS y JavaScript antes de mostrar algo.', 'Cargue los scripts con defer y deje en el encabezado solo el CSS indispensable.'],
    'render-blocking-resources': ['Archivos que bloquean la visualización de la página', 'El navegador espera los archivos CSS y JavaScript antes de mostrar algo.', 'Cargue los scripts con defer y deje en el encabezado solo el CSS indispensable.'],
    'image-delivery': ['Imágenes demasiado pesadas', 'Las imágenes suelen ser la mayor parte del peso de la página, y se nota mucho en el teléfono.', 'Reduzca las imágenes al tamaño en que se muestran, guárdelas en WebP o AVIF y comprímalas.'],
    'uses-optimized-images': ['Imágenes sin comprimir', 'Las imágenes suelen ser la mayor parte del peso de la página.', 'Comprima las imágenes (por ejemplo, con Squoosh) antes de subirlas.'],
    'modern-image-formats': ['Imágenes en un formato antiguo', 'WebP y AVIF pesan mucho menos que JPG y PNG con la misma calidad.', 'Guarde las imágenes en WebP.'],
    'uses-responsive-images': ['Imágenes más grandes que su espacio', 'El teléfono descarga una imagen enorme para mostrarla pequeña.', 'Suba imágenes al tamaño en que se muestran o use srcset.'],
    'offscreen-images': ['Imágenes cargadas antes de necesitarse', 'Las imágenes del final de la página se cargan de inmediato y frenan lo que se ve arriba.', 'Agregue loading="lazy" a las imágenes que no estén en la parte superior.'],
    'document-latency': ['El servidor responde lentamente', 'Todo lo demás espera la primera respuesta del servidor.', 'Caché, CDN y un mejor alojamiento. En WordPress: un plugin de caché.'],
    'server-response-time': ['El servidor responde lentamente', 'Todo lo demás espera la primera respuesta del servidor.', 'Caché, CDN y un mejor alojamiento. En WordPress: un plugin de caché.'],
    'unused-javascript': ['Código JavaScript sin usar', 'El teléfono descarga y analiza código que no sirve en esta página.', 'Quite los plugins y scripts sobrantes y cargue el código solo en las páginas que lo necesitan.'],
    'unused-css-rules': ['Código CSS sin usar', 'Los archivos de estilo grandes retrasan la visualización de la página.', 'Quite el CSS sobrante del tema y de los plugins.'],
    'cache': ['Archivos sin tiempo de caché', 'Un visitante que vuelve descarga otra vez todos los archivos.', 'Defina un Cache-Control largo para las imágenes, el CSS y el JavaScript.'],
    'uses-long-cache-ttl': ['Archivos sin tiempo de caché', 'Un visitante que vuelve descarga otra vez todos los archivos.', 'Defina un Cache-Control largo para las imágenes, el CSS y el JavaScript.'],
    'lcp-discovery': ['La imagen principal se descubre demasiado tarde', 'El elemento más grande de la primera pantalla (LCP) debe cargarse primero.', 'No ponga loading="lazy" en la imagen principal y agréguele fetchpriority="high".'],
    'lcp-lazy-loaded': ['La imagen principal se carga en diferido', 'La imagen más importante de la primera pantalla tiene que esperar.', 'Quite loading="lazy" de la imagen principal.'],
    'cls-culprits': ['Elementos que saltan durante la carga', 'Cuando el contenido se mueve mientras carga, la gente hace clic en el lugar equivocado.', 'Defina de antemano el ancho y el alto de las imágenes y los anuncios.'],
    'unsized-images': ['Imágenes sin ancho ni alto', 'Sin medidas definidas de antemano, el contenido salta cuando carga la imagen.', 'Agregue width y height a cada imagen.'],
    'third-parties': ['Scripts de terceros', 'Los chats, píxeles y widgets hacen lenta la página.', 'Conserve solo lo realmente necesario y cárguelo después de la página.'],
    'third-party-summary': ['Scripts de terceros', 'Los chats, píxeles y widgets hacen lenta la página.', 'Conserve solo lo realmente necesario y cárguelo después de la página.'],
    'font-display': ['Fuentes que ocultan el texto', 'El texto no aparece mientras la fuente no se haya cargado.', 'Agregue font-display: swap a las fuentes.'],
    'dom-size': ['Página con demasiados elementos', 'Una página enorme (por ejemplo, creada con un constructor de páginas) es pesada para un teléfono.', 'Simplifique la estructura de la página y quite los elementos ocultos.'],
    'uses-text-compression': ['Archivos sin comprimir', 'Los archivos de texto se envían sin gzip ni brotli.', 'Active la compresión en el servidor o el CDN.'],
    'redirects': ['Redirecciones innecesarias', 'Cada redirección agrega una espera antes de que la página empiece a cargar.', 'Enlace directamente a la dirección final.'],
    'legacy-javascript': ['Código JavaScript antiguo', 'El código escrito para navegadores antiguos pesa más.', 'Actualice los plugins o compile el código para navegadores modernos.'],
    'total-byte-weight': ['La página es muy pesada', 'Una descarga grande es lenta y les cuesta datos móviles a los visitantes.', 'Comprima las imágenes y quite los archivos sobrantes.'],
    'mainthread-work-breakdown': ['Al teléfono le cuesta mostrar la página', 'Mucho procesamiento de JavaScript retrasa la respuesta a los toques.', 'Menos scripts y plugins.'],
    'bootup-time': ['Ejecución de JavaScript demasiado larga', 'Un código pesado retrasa la respuesta a los toques.', 'Menos scripts, y cárguelos con defer.']
  };
  var SEVN = { 1: 'Crítico', 2: 'Importante', 3: 'Por mejorar' };
  var CATS = [['seo', 'SEO', 'Si la página está bien hecha para Google'], ['performance', 'Velocidad', 'Qué tan rápido carga en el teléfono'], ['accessibility', 'Accesibilidad', 'Si la página es fácil de usar para todos'], ['best-practices', 'Confiabilidad y seguridad', 'Buenas prácticas']];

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
          else add('best-practices', a, a.id === 'is-on-https' ? 1 : 3, a.id === 'is-on-https' ? ['El sitio no es seguro (HTTPS)', 'El navegador muestra «No seguro», y Google prefiere los sitios seguros.', 'Active un certificado SSL y redirija todo el http a https con una redirección 301.', 'En Wix está activo automáticamente.', 'Con su proveedor de alojamiento: un certificado SSL gratuito (Let’s Encrypt).'] : null);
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
  var FCAT = { FAST: ['Bueno', 'ok'], AVERAGE: ['Por mejorar', 'mid'], SLOW: ['Lento', 'bad'] };
  function fieldRow(name, val, c, what) {
    var x = FCAT[c] || ['', 'na'];
    return '<li class="sx-' + x[1] + '"><b>' + esc(name) + '</b><span class="sx-v">' + esc(val) + '</span><span class="sx-c">' + esc(x[0]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function labRow(name, o, what) {
    if (!o) return '';
    var b = o.sc == null ? 'na' : o.sc >= 0.9 ? 'ok' : o.sc >= 0.5 ? 'mid' : 'bad';
    return '<li class="sx-' + b + '"><b>' + esc(name) + '</b><span class="sx-v" dir="auto">' + esc(o.v) + '</span><span class="sx-c">' + ({ ok: 'Bueno', mid: 'Por mejorar', bad: 'Lento', na: '' }[b]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function issueHtml(x, i) {
    var tip = '';
    if (x.wix) tip += '<p class="sx-tip"><b>En Wix:</b> ' + esc(x.wix) + '</p>';
    if (x.wp) tip += '<p class="sx-tip"><b>En WordPress:</b> ' + esc(x.wp) + '</p>';
    var its = x.it.length ? '<details class="sx-its"><summary>Dónde en la página</summary><ul>' + x.it.map(function (s) { return '<li dir="ltr">' + esc(s) + '</li>'; }).join('') + '</ul></details>' : '';
    var cat = { seo: 'SEO', performance: 'Velocidad', accessibility: 'Accesibilidad', 'best-practices': 'Confiabilidad' }[x.cat];
    return '<li class="sx-is sx-s' + x.sev + '"><div class="sx-ih"><span class="sx-sev">' + SEVN[x.sev] + '</span><span class="sx-cat">' + cat + '</span>' + (x.dv ? '<span class="sx-dv" dir="auto">' + esc(x.dv) + '</span>' : '') + '</div>' +
      '<h4>' + (i + 1) + '. ' + esc(x.ti) + '</h4>' + (x.why ? '<p><b>Por qué es importante:</b> ' + esc(x.why) + '</p>' : '') + '<p><b>Cómo corregirlo:</b> ' + esc(x.fix) + '</p>' + tip + its + '</li>';
  }
  function render(m, demo) {
    var hist = load(), prev = null;
    hist.forEach(function (h) { if (!prev && h.url === m.url && h.strategy === m.strategy && h.t < m.t - 1000) prev = h; });
    var n1 = 0, n2 = 0, n3 = 0;
    m.issues.forEach(function (x) { if (x.sev === 1) n1++; else if (x.sev === 2) n2++; else n3++; });
    var h = '';
    if (demo) h += '<p class="sx-demo">👀 Este es un ejemplo: el análisis de hakelim.com del ' + d2(m.t) + '. Escriba su dirección arriba y haga clic en «Analizar».</p>';
    h += '<div class="sx-head"><div><h2 id="sx-rep-h">Informe de ' + esc(host(m.final)) + '</h2><p class="sx-meta"><span dir="ltr">' + esc(pretty(m.final)) + '</span><br>' + (m.strategy === 'mobile' ? 'En el teléfono' : 'En la computadora') + ' · ' + d2(m.t) + (m.stack.length ? ' · hecho con ' + esc(m.stack.join(', ')) : '') + '</p></div>' +
      (m.shot ? '<img class="sx-shot" src="' + m.shot + '" alt="Captura de la página ' + esc(host(m.final)) + ' tal como la vio Google">' : '') + '</div>';
    h += '<div class="sx-rings">' + CATS.map(function (c) { return ring(m.s[c[0]], c[1], c[2]); }).join('') + '</div>';
    if (prev && prev.s) {
      var dd = CATS.map(function (c) { var a = m.s[c[0]], b = prev.s[c[0]]; if (a == null || b == null || a === b) return ''; return '<span class="' + (a > b ? 'up' : 'dn') + '">' + c[1] + ' ' + (a > b ? '▲' : '▼') + Math.abs(a - b) + '</span>'; }).join('');
      if (dd) h += '<p class="sx-delta">En comparación con el análisis anterior (' + d2(prev.t) + '): ' + dd + '</p>';
    }
    h += '<p class="sx-sum">' + (m.issues.length ? 'Encontramos <b>' + m.issues.length + '</b> puntos por corregir: ' + [n1 ? n1 + ' críticos' : '', n2 ? n2 + ' importantes' : '', n3 ? n3 + ' por mejorar' : ''].filter(Boolean).join(', ') + '. El orden de abajo es el orden de trabajo: de arriba hacia abajo.' : 'Las pruebas de Google no encontraron ningún problema en esta página. ¡Excelente!') + '</p>';
    // מהירות לפי גוגל
    h += '<h3>Velocidad: lo que mide Google (Core Web Vitals)</h3>';
    if (m.field && (m.field.lcp || m.field.inp)) {
      h += '<p class="sx-note">Datos de visitantes reales en Chrome, últimos 28 días' + (m.field.origin ? ' (de todo el sitio; no hay datos suficientes solo de esta página)' : '') + '. Google los toma en cuenta en la experiencia de la página.</p><ul class="sx-cwv">' +
        (m.field.lcp ? fieldRow('LCP – carga del contenido principal', (m.field.lcp.p / 1000).toFixed(1) + ' s', m.field.lcp.c, 'Bueno: hasta 2.5 segundos') : '') +
        (m.field.inp ? fieldRow('INP – respuesta al clic', m.field.inp.p + ' ms', m.field.inp.c, 'Bueno: hasta 200 milisegundos') : '') +
        (m.field.cls ? fieldRow('CLS – saltos en el diseño', (m.field.cls.p / 100).toFixed(2), m.field.cls.c, 'Bueno: hasta 0.1') : '') + '</ul>';
    } else {
      h += '<p class="sx-note">Todavía no hay suficientes visitantes en Chrome para que Google publique datos reales de este sitio (es normal en un sitio pequeño). Estas son las mediciones de laboratorio de Google, ' + (m.strategy === 'mobile' ? 'en un teléfono de gama media con red móvil' : 'en una computadora') + ':</p>';
    }
    if (m.field && (m.field.lcp || m.field.inp)) h += '<p class="sx-note"><b>Y en el laboratorio de Google</b> (teléfono de gama media con una red móvil lenta, por lo que aquí las cifras suelen ser más altas):</p>';
    h += '<ul class="sx-cwv sx-lab">' + labRow('LCP – carga del contenido principal', m.lab['largest-contentful-paint'], 'Bueno: hasta 2.5 segundos') + labRow('CLS – saltos en el diseño', m.lab['cumulative-layout-shift'], 'Bueno: hasta 0.1') + labRow('TBT – tiempo durante el cual la página está «bloqueada»', m.lab['total-blocking-time'], 'Relacionado con la respuesta a los clics. Bueno: hasta 200 ms') + labRow('FCP – primer elemento que aparece en la pantalla', m.lab['first-contentful-paint'], 'Bueno: hasta 1.8 segundos') + '</ul>';
    // רשימת התיקונים
    if (m.issues.length) h += '<h3>Qué corregir, en orden de importancia</h3><ol class="sx-list">' + m.issues.map(issueHtml).join('') + '</ol>';
    if (m.pass.length) h += '<details class="sx-pass"><summary>✓ Lo que ya está bien en SEO (' + m.pass.length + ')</summary><ul>' + m.pass.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></details>';
    h += '<div class="sx-limits"><h3>Lo que este análisis no revisa</h3><p>Examina una sola página, en lo técnico, con las herramientas de Google. No revisa qué busca la gente en su rubro, quién aparece antes que usted en Google y por qué, si el sitio tiene suficiente contenido ni quién enlaza hacia usted. Ahí se juega la mayor parte de la diferencia entre el décimo y el primer lugar. <a class="gold" href="#sx-partner-h">En eso puede ayudarle Gilad Rachamim</a>.</p></div>';
    h += '<div class="sx-acts no-print"><a class="btn btn-gold" id="sx-share" href="#" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Enviar el resultado</a><button class="btn btn-line" type="button" id="sx-print">Imprimir / guardar en PDF</button><button class="btn btn-line" type="button" id="sx-again">Analizar otra página</button></div>';
    out.innerHTML = h; out.hidden = false;
    var link = location.origin + '/esek/seo/es/?url=' + encodeURIComponent(m.url) + (m.strategy === 'desktop' ? '&d=1' : '');
    var txt = 'Analicé ' + host(m.final) + ' con una auditoría SEO gratuita en español: SEO ' + (m.s.seo != null ? m.s.seo : '–') + ', velocidad ' + (m.s.performance != null ? m.s.performance : '–') + ', accesibilidad ' + (m.s.accessibility != null ? m.s.accessibility : '–') + '. Analice también su sitio:\n' + link;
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
      return '<li><button type="button" data-i="' + i + '"><b dir="ltr">' + esc(host(h.url)) + '</b><span>' + (h.strategy === 'mobile' ? 'Teléfono' : 'Computadora') + ' · ' + d2(h.t) + ' · SEO ' + (h.s.seo != null ? h.s.seo : '–') + ' · velocidad ' + (h.s.performance != null ? h.s.performance : '–') + '</span></button></li>';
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
      var t = 'Hola, Gilad Rachamim, ' + a.getAttribute('data-sx-tier') + (u ? '\nMi sitio: ' + u : '');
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
  var STEPS = ['Enviando la dirección a Google…', 'Google abre la página en un teléfono virtual…', 'Midiendo la velocidad de carga…', 'Revisando el título, la descripción y los enlaces…', 'Revisando la accesibilidad y la seguridad…', 'Preparando el informe en español…', 'Un momento más. Los sitios pesados pueden tardar hasta un minuto…'];
  function setStrat(s) {
    strategy = s === 'desktop' ? 'desktop' : 'mobile';
    document.querySelectorAll('#sx-strat button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-s') === strategy)); });
  }
  document.querySelectorAll('#sx-strat button').forEach(function (b) { b.addEventListener('click', function () { setStrat(b.getAttribute('data-s')); }); });

  function fail(code, text, url) {
    var m = 'El análisis falló.';
    if (code === 429) m = 'Hay demasiados análisis en este momento (límite fijado por Google). Intente de nuevo en un minuto.';
    else if (/FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS|NO_FCP|unreachable/i.test(text)) m = 'Google no pudo abrir la página. Verifique que la dirección sea correcta y que el sitio se vea en el navegador.';
    else if (/NOT_HTML/i.test(text)) m = 'La dirección no lleva a una página web (quizá sea un archivo o una imagen).';
    else if (/timeout|abort/i.test(text)) m = 'La página tardó demasiado en cargar en Google.';
    msg.innerHTML = esc(m) + ' <a class="gold" href="https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(url) + '&form_factor=' + strategy + '" target="_blank" rel="noopener">Revisar directamente en PageSpeed de Google</a>, o <a class="gold" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Hola, Gilad Rachamim, el análisis del sitio de herramientas no pudo examinar mi sitio y me gustaría recibir ayuda: ' + url) + '" target="_blank" rel="noopener">Escribir a Gilad Rachamim</a>.';
  }
  function run() {
    if (busy) return;
    var url = norm(inp.value);
    if (!url) { msg.textContent = 'Se necesita la dirección de un sitio, por ejemplo: example.co.il'; inp.focus(); return; }
    inp.value = url; busy = true; go.disabled = true; msg.textContent = '';
    var prog = $('sx-prog'), i = 0;
    prog.hidden = false; $('sx-step').textContent = STEPS[0];
    var tick = setInterval(function () { i = Math.min(i + 1, STEPS.length - 1); $('sx-step').textContent = STEPS[i]; }, 6000);
    var q = API + '?url=' + encodeURIComponent(url) + '&strategy=' + strategy + '&locale=es-419&category=SEO&category=PERFORMANCE&category=ACCESSIBILITY&category=BEST_PRACTICES' + (KEY ? '&key=' + KEY : '');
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
