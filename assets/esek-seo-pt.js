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
    'is-crawlable': [1, 'A página está bloqueada pelo Google (noindex)', 'Uma página marcada como noindex, ou bloqueada no robots.txt, não aparece no Google. Às vezes isso fica por engano de quando o site estava sendo construído.', 'Remova a tag noindex (e também o X-Robots-Tag no servidor) de cada página que deve aparecer no Google.', 'Nas configurações de SEO da página: ative "Permitir que mecanismos de busca exibam esta página".', 'Em Configurações > Leitura: verifique se "Desencorajar mecanismos de busca de indexar este site" não está marcado, e na caixa da página no Yoast / Rank Math: "Permitir aparição nos resultados de pesquisa".'],
    'http-status-code': [1, 'A página retorna um erro', 'Uma página que retorna erro (4xx ou 5xx) sai do índice do Google, e quem chega nela vai embora.', 'Restaure a página, ou envie um redirecionamento permanente (301) para a página mais parecida em conteúdo.', 'Configurações do site > SEO > Redirecionamentos 301.', 'O plugin Redirection ou os redirecionamentos do Rank Math.'],
    'document-title': [1, 'A página não tem título', 'O título é o sinal mais forte para o Google sobre o que é a página, e é a linha azul nos resultados de pesquisa.', 'Escreva um título único de 30 a 60 caracteres que comece com a expressão que as pessoas pesquisam, seguida do nome do negócio.', 'No menu Páginas > Configurações da página > Básico de SEO > "Tag de título".', 'Na caixa do Yoast / Rank Math abaixo do editor da página > "Título SEO".'],
    'viewport': [1, 'A página não é compatível com celulares', 'O Google classifica os sites pela versão para celular. Uma página que não é compatível com celulares é muito prejudicada.', 'Adicione <meta name="viewport" content="width=device-width, initial-scale=1"> e certifique-se de que o design se adapta à tela.', 'O Wix tem isso integrado. Verifique a visualização para celular no editor.', 'Escolha um modelo responsivo (quase todos os modelos mais novos são).'],
    'meta-description': [2, 'A página não tem descrição (meta description)', 'A descrição é o texto abaixo do título no Google, e é o que faz as pessoas clicarem no seu resultado.', 'Escreva uma descrição de 120 a 155 caracteres: a expressão que as pessoas pesquisam, o que elas recebem e uma chamada para ação.', 'Configurações da página > Básico de SEO > "Meta description".', 'Na caixa do Yoast / Rank Math > "Meta description".'],
    'canonical': [2, 'Configuração de canonical incorreta', 'O canonical diz ao Google qual endereço é o "original". Uma configuração errada manda o Google mostrar outra página no lugar desta.', 'Certifique-se de que o canonical de cada página aponte para o endereço completo e limpo dessa mesma página, usando https.', 'Configurações da página > SEO > Avançado > "URL canônica".', 'Na caixa do Yoast / Rank Math > Avançado > "URL canônica".'],
    'robots-txt': [2, 'Arquivo robots.txt inválido', 'O Google lê este arquivo antes de cada rastreamento. Uma linha errada nele pode bloquear partes do site.', 'Abra /robots.txt e corrija as linhas que a verificação indicar. Certifique-se de que não há "Disallow: /" para o site inteiro.', 'Configurações do site > SEO > editor de robots.txt.', 'Yoast > Ferramentas > Editor de arquivos, ou Rank Math > Configurações gerais > robots.txt.'],
    'crawlable-anchors': [2, 'Links que o Google não consegue seguir', 'O Google descobre páginas por links comuns (<a href>). Botões que funcionam só com JavaScript não lhe dão caminho.', 'Transforme cada link em uma tag <a> com um href real para o endereço da página.', 'Para botões: use "Vincular à página" em vez de uma ação.', 'Verifique botões de plugins e menus feitos com JavaScript.'],
    'hreflang': [3, 'Configuração de idioma incorreta (hreflang)', 'Em um site multilíngue, o hreflang diz ao Google qual versão mostrar para qual público. Um erro faz aparecer o idioma errado.', 'Corrija os códigos de idioma (he, en) e certifique-se de que cada versão aponte para todas as outras.', 'O Wix Multilíngue configura isso automaticamente.', 'O plugin WPML / Polylang configura isso automaticamente.'],
    'link-text': [3, 'Links com texto pouco claro ("clique aqui")', 'O texto do link diz ao Google e aos usuários para onde o link leva. "Clique aqui" não diz nada.', 'Escreva no link o que há na página de destino: "Nossa lista de preços", "Como chegar".', '', ''],
    'image-alt': [3, 'Imagens sem texto alternativo (alt)', 'O Google não enxerga imagens. O texto alt as descreve, traz visitas pela pesquisa de imagens e é necessário para acessibilidade.', 'Escreva um texto alt curto para cada imagem que a descreva (sem encher de palavras-chave).', 'Clique na imagem > Configurações > "O que há na imagem?".', 'Biblioteca de mídia > a imagem > "Texto alternativo".'],
    'font-size': [3, 'Texto pequeno demais para ler no celular', 'Texto menor que 12 pixels é difícil de ler no celular, e as pessoas saem.', 'Tamanho de fonte de pelo menos 16 pixels para o texto normal.', '', ''],
    'tap-targets': [3, 'Botões apertados demais nos celulares', 'Botões pequenos colocados próximos uns dos outros causam toques errados.', 'Botões de pelo menos 48 pixels, com espaço entre eles.', '', ''],
    'structured-data': [3, 'Dados estruturados (Schema)', 'O Schema ajuda o Google a entender um negócio, produto ou artigo.', 'Adicione JSON-LD adequado e teste no Teste de Resultados Enriquecidos.', '', '']
  };
  /* ביצועים: מפתח בלי הסיומת -insight (Lighthouse 13 החליף חלק מהבדיקות ב"תובנות") */
  var P = {
    'render-blocking': ['Arquivos que impedem a página de ser exibida', 'O navegador espera os arquivos CSS e JavaScript antes de mostrar qualquer coisa.', 'Carregue os scripts com defer e mantenha só o CSS essencial no cabeçalho da página.'],
    'render-blocking-resources': ['Arquivos que impedem a página de ser exibida', 'O navegador espera os arquivos CSS e JavaScript antes de mostrar qualquer coisa.', 'Carregue os scripts com defer e mantenha só o CSS essencial no cabeçalho da página.'],
    'image-delivery': ['Imagens pesadas demais', 'As imagens costumam representar a maior parte do peso de uma página, e no celular isso é muito perceptível.', 'Redimensione as imagens para o tamanho em que são exibidas, salve em WebP ou AVIF e comprima.'],
    'uses-optimized-images': ['Imagens não comprimidas', 'As imagens costumam representar a maior parte do peso de uma página.', 'Comprima as imagens (por exemplo, com o Squoosh) antes de enviar.'],
    'modern-image-formats': ['Imagens em formato antigo', 'WebP e AVIF pesam bem menos que JPG e PNG na mesma qualidade.', 'Salve as imagens em WebP.'],
    'uses-responsive-images': ['Imagens maiores que o espaço que ocupam', 'O celular baixa uma imagem enorme e a exibe pequena.', 'Envie as imagens no tamanho em que são exibidas, ou use srcset.'],
    'offscreen-images': ['Imagens que carregam antes de serem necessárias', 'Imagens no fim da página carregam logo e atrasam o que você vê no topo.', 'Adicione loading="lazy" às imagens que não estão na parte de cima.'],
    'document-latency': ['O servidor responde devagar', 'Tudo o mais espera pela primeira resposta do servidor.', 'Cache, uma CDN e uma hospedagem melhor. No WordPress: um plugin de cache.'],
    'server-response-time': ['O servidor responde devagar', 'Tudo o mais espera pela primeira resposta do servidor.', 'Cache, uma CDN e uma hospedagem melhor. No WordPress: um plugin de cache.'],
    'unused-javascript': ['JavaScript não utilizado', 'O celular baixa e processa um código que não faz nada nesta página.', 'Remova plugins e scripts desnecessários e carregue o código somente nas páginas que precisam dele.'],
    'unused-css-rules': ['Código CSS não utilizado', 'Arquivos de estilo grandes atrasam a exibição da página.', 'Remova o CSS desnecessário do tema e dos plugins.'],
    'cache': ['Arquivos sem tempo de cache', 'Um visitante que volta baixa todos os arquivos novamente.', 'Defina um Cache-Control longo para imagens, CSS e JavaScript.'],
    'uses-long-cache-ttl': ['Arquivos sem tempo de cache', 'Um visitante que volta baixa todos os arquivos novamente.', 'Defina um Cache-Control longo para imagens, CSS e JavaScript.'],
    'lcp-discovery': ['A imagem principal é descoberta tarde', 'O maior elemento da primeira tela (LCP) deve carregar primeiro.', 'Não coloque loading="lazy" na imagem principal e adicione fetchpriority="high" a ela.'],
    'lcp-lazy-loaded': ['A imagem principal está com carregamento lento', 'A imagem mais importante da primeira tela está esperando.', 'Remova loading="lazy" da imagem principal.'],
    'cls-culprits': ['Elementos que se movem durante o carregamento', 'Quando o conteúdo se move durante o carregamento, as pessoas tocam no lugar errado.', 'Defina largura e altura fixas para imagens e anúncios com antecedência.'],
    'unsized-images': ['Imagens sem largura e altura', 'Sem dimensões definidas antecipadamente, o conteúdo se desloca quando a imagem carrega.', 'Adicione largura e altura a cada imagem.'],
    'third-parties': ['Scripts de terceiros', 'Chats, pixels e widgets deixam a página mais lenta.', 'Mantenha só o que você realmente precisa e carregue depois da página.'],
    'third-party-summary': ['Scripts de terceiros', 'Chats, pixels e widgets deixam a página mais lenta.', 'Mantenha só o que você realmente precisa e carregue depois da página.'],
    'font-display': ['Fontes que escondem o texto', 'O texto não aparece até que a fonte seja carregada.', 'Adicione font-display: swap às fontes.'],
    'dom-size': ['Página com elementos demais', 'Uma página enorme (de construtores de páginas, por exemplo) é pesada para o celular.', 'Simplifique a estrutura da página e remova os elementos ocultos.'],
    'uses-text-compression': ['Arquivos sem compactação', 'Arquivos de texto são enviados sem gzip ou brotli.', 'Ative a compactação no servidor ou na CDN.'],
    'redirects': ['Redirecionamentos desnecessários', 'Cada redirecionamento adiciona tempo de espera antes que a página comece.', 'Aponte o link direto para o endereço final.'],
    'legacy-javascript': ['Código JavaScript antigo', 'Código escrito para navegadores antigos é mais pesado.', 'Atualize os plugins ou gere o código para navegadores modernos.'],
    'total-byte-weight': ['A página é muito pesada', 'Um download grande deixa tudo mais lento e consome os dados móveis dos visitantes.', 'Comprima as imagens e remova os arquivos desnecessários.'],
    'mainthread-work-breakdown': ['O celular trabalha muito para exibir a página', 'Muito trabalho de JavaScript atrasa os toques.', 'Menos scripts e plugins.'],
    'bootup-time': ['Tempo de execução de JavaScript longo', 'Código pesado atrasa a resposta aos toques.', 'Menos scripts, e carregue-os com defer.']
  };
  var SEVN = { 1: 'Crítico', 2: 'Importa', 3: 'Para melhorar' };
  var CATS = [['seo', 'SEO', 'Quão bem a página está construída para o Google'], ['performance', 'Velocidade', 'Quão rápido a página carrega em um celular'], ['accessibility', 'Acessibilidade', 'Quão fácil a página é de usar para todos'], ['best-practices', 'Confiabilidade e segurança', 'Melhores práticas']];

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
          else add('best-practices', a, a.id === 'is-on-https' ? 1 : 3, a.id === 'is-on-https' ? ['O site não é seguro (HTTPS)', 'O navegador mostra "Não seguro", e o Google prefere sites seguros.', 'Ative um certificado SSL e redirecione todo o http para https com um redirecionamento 301.', 'No Wix isso já fica ativado automaticamente.', 'Pela sua empresa de hospedagem: SSL grátis (Let\'s Encrypt).'] : null);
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
  var FCAT = { FAST: ['Bom', 'ok'], AVERAGE: ['Precisa melhorar', 'mid'], SLOW: ['Lento', 'bad'] };
  function fieldRow(name, val, c, what) {
    var x = FCAT[c] || ['', 'na'];
    return '<li class="sx-' + x[1] + '"><b>' + esc(name) + '</b><span class="sx-v">' + esc(val) + '</span><span class="sx-c">' + esc(x[0]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function labRow(name, o, what) {
    if (!o) return '';
    var b = o.sc == null ? 'na' : o.sc >= 0.9 ? 'ok' : o.sc >= 0.5 ? 'mid' : 'bad';
    return '<li class="sx-' + b + '"><b>' + esc(name) + '</b><span class="sx-v" dir="auto">' + esc(o.v) + '</span><span class="sx-c">' + ({ ok: 'Bom', mid: 'Precisa melhorar', bad: 'Lento', na: '' }[b]) + '</span><small>' + esc(what) + '</small></li>';
  }
  function issueHtml(x, i) {
    var tip = '';
    if (x.wix) tip += '<p class="sx-tip"><b>No Wix:</b> ' + esc(x.wix) + '</p>';
    if (x.wp) tip += '<p class="sx-tip"><b>No WordPress:</b> ' + esc(x.wp) + '</p>';
    var its = x.it.length ? '<details class="sx-its"><summary>Onde na página</summary><ul>' + x.it.map(function (s) { return '<li dir="ltr">' + esc(s) + '</li>'; }).join('') + '</ul></details>' : '';
    var cat = { seo: 'SEO', performance: 'Velocidade', accessibility: 'Acessibilidade', 'best-practices': 'Confiabilidade' }[x.cat];
    return '<li class="sx-is sx-s' + x.sev + '"><div class="sx-ih"><span class="sx-sev">' + SEVN[x.sev] + '</span><span class="sx-cat">' + cat + '</span>' + (x.dv ? '<span class="sx-dv" dir="auto">' + esc(x.dv) + '</span>' : '') + '</div>' +
      '<h4>' + (i + 1) + '. ' + esc(x.ti) + '</h4>' + (x.why ? '<p><b>Por que importa:</b> ' + esc(x.why) + '</p>' : '') + '<p><b>Como corrigir:</b> ' + esc(x.fix) + '</p>' + tip + its + '</li>';
  }
  function render(m, demo) {
    var hist = load(), prev = null;
    hist.forEach(function (h) { if (!prev && h.url === m.url && h.strategy === m.strategy && h.t < m.t - 1000) prev = h; });
    var n1 = 0, n2 = 0, n3 = 0;
    m.issues.forEach(function (x) { if (x.sev === 1) n1++; else if (x.sev === 2) n2++; else n3++; });
    var h = '';
    if (demo) h += '<p class="sx-demo">👀 Este é um exemplo: a verificação de hakelim.com de ' + d2(m.t) + '. Digite seu endereço acima e clique em "Verificar".</p>';
    h += '<div class="sx-head"><div><h2 id="sx-rep-h">Relatório de ' + esc(host(m.final)) + '</h2><p class="sx-meta"><span dir="ltr">' + esc(pretty(m.final)) + '</span><br>' + (m.strategy === 'mobile' ? 'no seu celular' : 'No computador') + ' · ' + d2(m.t) + (m.stack.length ? ' · feito com ' + esc(m.stack.join(', ')) : '') + '</p></div>' +
      (m.shot ? '<img class="sx-shot" src="' + m.shot + '" alt="Captura de tela da página ' + esc(host(m.final)) + ' como o Google a viu">' : '') + '</div>';
    h += '<div class="sx-rings">' + CATS.map(function (c) { return ring(m.s[c[0]], c[1], c[2]); }).join('') + '</div>';
    if (prev && prev.s) {
      var dd = CATS.map(function (c) { var a = m.s[c[0]], b = prev.s[c[0]]; if (a == null || b == null || a === b) return ''; return '<span class="' + (a > b ? 'up' : 'dn') + '">' + c[1] + ' ' + (a > b ? '▲' : '▼') + Math.abs(a - b) + '</span>'; }).join('');
      if (dd) h += '<p class="sx-delta">Em comparação com a verificação anterior (' + d2(prev.t) + '): ' + dd + '</p>';
    }
    h += '<p class="sx-sum">' + (m.issues.length ? 'Encontradas <b>' + m.issues.length + '</b> coisas para corrigir: ' + [n1 ? n1 + ' críticas' : '', n2 ? n2 + ' importantes' : '', n3 ? n3 + ' para melhorar' : ''].filter(Boolean).join(', ') + '. A ordem abaixo é a ordem para trabalhar: de cima para baixo.' : 'As verificações do Google não encontraram problemas nesta página. Parabéns!') + '</p>';
    // מהירות לפי גוגל
    h += '<h3>Velocidade: o que o Google mede (Core Web Vitals)</h3>';
    if (m.field && (m.field.lcp || m.field.inp)) {
      h += '<p class="sx-note">Dados de usuários reais do Chrome, últimos 28 dias' + (m.field.origin ? ' (para o site inteiro; não há dados suficientes para esta página sozinha)' : '') + '. O Google usa isso como parte da experiência da página.</p><ul class="sx-cwv">' +
        (m.field.lcp ? fieldRow('LCP – carregamento do conteúdo principal', (m.field.lcp.p / 1000).toFixed(1) + ' s', m.field.lcp.c, 'Bom: até 2,5 segundos') : '') +
        (m.field.inp ? fieldRow('INP – resposta a um toque', m.field.inp.p + ' ms', m.field.inp.c, 'Bom: até 200 milissegundos') : '') +
        (m.field.cls ? fieldRow('CLS – saltos da página', (m.field.cls.p / 100).toFixed(2), m.field.cls.c, 'Bom: até 0,1') : '') + '</ul>';
    } else {
      h += '<p class="sx-note">Ainda não há usuários suficientes do Chrome para o Google publicar dados reais deste site (isso é normal em um site pequeno). Estas são as medições de laboratório do Google, ' + (m.strategy === 'mobile' ? 'em um celular comum em rede móvel' : 'No computador') + ':</p>';
    }
    if (m.field && (m.field.lcp || m.field.inp)) h += '<p class="sx-note"><b>E no laboratório do Google</b> (um celular comum em uma rede móvel lenta, por isso os números aqui costumam ser maiores):</p>';
    h += '<ul class="sx-cwv sx-lab">' + labRow('LCP – carregamento do conteúdo principal', m.lab['largest-contentful-paint'], 'Bom: até 2,5 segundos') + labRow('CLS – saltos da página', m.lab['cumulative-layout-shift'], 'Bom: até 0,1') + labRow('TBT – tempo em que a página fica "travada"', m.lab['total-blocking-time'], 'Relacionado à resposta aos toques. Bom: até 200 ms') + labRow('FCP – primeiro conteúdo na tela', m.lab['first-contentful-paint'], 'Bom: até 1,8 segundo') + '</ul>';
    // רשימת התיקונים
    if (m.issues.length) h += '<h3>O que corrigir, por ordem de importância</h3><ol class="sx-list">' + m.issues.map(issueHtml).join('') + '</ol>';
    if (m.pass.length) h += '<details class="sx-pass"><summary>✓ O que já passa no SEO (' + m.pass.length + ')</summary><ul>' + m.pass.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></details>';
    h += '<div class="sx-limits"><h3>O que esta verificação não testa</h3><p>Ela testa uma página, do ponto de vista técnico, usando as ferramentas do Google. Não verifica o que as pessoas pesquisam na sua área, quem aparece acima de você no Google e por quê, se o site tem conteúdo suficiente, nem quem linka para você. É aí que está a maior parte da diferença entre o décimo lugar e o primeiro. <a class="gold" href="#sx-partner-h">Aqui é onde Gilad Rachamim pode ajudar</a>.</p></div>';
    h += '<div class="sx-acts no-print"><a class="btn btn-gold" id="sx-share" href="#" target="_blank" rel="noopener"><svg class="ic"><use href="#wa"/></svg> Enviar o resultado</a><button class="btn btn-line" type="button" id="sx-print">Imprimir / salvar PDF</button><button class="btn btn-line" type="button" id="sx-again">Verificar outra página</button></div>';
    out.innerHTML = h; out.hidden = false;
    var link = location.origin + '/esek/seo/?url=' + encodeURIComponent(m.url) + (m.strategy === 'desktop' ? '&d=1' : '');
    var txt = 'Verifiquei ' + host(m.final) + ' com uma verificação gratuita de SEO (em hebraico): SEO ' + (m.s.seo != null ? m.s.seo : '–') + ', velocidade ' + (m.s.performance != null ? m.s.performance : '–') + ', acessibilidade ' + (m.s.accessibility != null ? m.s.accessibility : '–') + '. Verifique o seu site também:\n' + link;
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
      return '<li><button type="button" data-i="' + i + '"><b dir="ltr">' + esc(host(h.url)) + '</b><span>' + (h.strategy === 'mobile' ? 'Telefone' : 'Computador') + ' · ' + d2(h.t) + ' · SEO ' + (h.s.seo != null ? h.s.seo : '–') + ' · Velocidade ' + (h.s.performance != null ? h.s.performance : '–') + '</span></button></li>';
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
      var t = 'Oi Gilad Rachamim, ' + a.getAttribute('data-sx-tier') + (u ? '\nMeu site: ' + u : '');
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
  var STEPS = ['Enviando o endereço ao Google…', 'O Google está abrindo a página em um celular virtual…', 'Medindo a rapidez com que a página carrega…', 'Verificando título, descrição e links…', 'Verificando acessibilidade e segurança…', 'Montando o relatório (em hebraico)…', 'Um momento. Sites pesados levam até um minuto…'];
  function setStrat(s) {
    strategy = s === 'desktop' ? 'desktop' : 'mobile';
    document.querySelectorAll('#sx-strat button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-s') === strategy)); });
  }
  document.querySelectorAll('#sx-strat button').forEach(function (b) { b.addEventListener('click', function () { setStrat(b.getAttribute('data-s')); }); });

  function fail(code, text, url) {
    var m = 'A verificação não teve êxito.';
    if (code === 429) m = 'Muitas verificações no momento (um limite do Google). Tente de novo em um minuto.';
    else if (/FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS|NO_FCP|unreachable/i.test(text)) m = 'O Google não conseguiu abrir a página. Confira se o endereço está correto e se o site carrega em um navegador.';
    else if (/NOT_HTML/i.test(text)) m = 'O endereço não leva a uma página web (pode ser um arquivo ou uma imagem).';
    else if (/timeout|abort/i.test(text)) m = 'A página demorou demais para carregar para o Google.';
    msg.innerHTML = esc(m) + ' <a class="gold" href="https://pagespeed.web.dev/analysis?url=' + encodeURIComponent(url) + '&form_factor=' + strategy + '" target="_blank" rel="noopener">Verifique diretamente no Google PageSpeed</a>, ou <a class="gold" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('Oi Gilad Rachamim, a verificação do site de ferramentas não conseguiu analisar o meu site e eu ficaria feliz em receber ajuda: ' + url) + '" target="_blank" rel="noopener">envie para Gilad Rachamim</a>.';
  }
  function run() {
    if (busy) return;
    var url = norm(inp.value);
    if (!url) { msg.textContent = 'É preciso informar o endereço de um site, por exemplo: example.co.il'; inp.focus(); return; }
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
