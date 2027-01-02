// זיהוי מספר טלפון (/kelim/machshev/mi-mitkasher/).
// הכול רץ בדפדפן: המספר לא נשלח לשום מקום. רק בלחיצה על כפתור חיפוש הוא נפתח בווטסאפ / טלגרם / גוגל.
// המנוע (MI.check) כתוב כך שאפשר לטעון אותו גם ב-node (module.exports בסוף) – לבוט.
(function (root) {
  'use strict';

  var MOBILE = { '50': 'Pelephone', '51': 'We4G (Xphone)', '52': 'Cellcom', '53': 'Hot Mobile', '54': 'Partner', '55': 'Operadora pequena (Rami Levy, Hot, etc.)', '58': 'Golan Telecom' };
  var PAL = { '56': 'Ooredoo (rede palestina)', '59': 'Jawwal (rede palestina)' };
  var AREA = { '2': 'Jerusalém e arredores', '3': 'Tel Aviv e o Gush Dan', '4': 'Haifa e o Norte', '8': 'O Sul e a Shefela', '9': 'O Sharon' };
  var SHORT = { '100': 'Polícia', '101': 'Magen David Adom (emergências médicas)', '102': 'Bombeiros e resgate', '103': 'Companhia de Eletricidade', '104': 'Comando da Frente Interna', '105': 'Centro de proteção de menores na internet', '106': 'Central de atendimento municipal' };
  var CC = {
    '1': 'Estados Unidos / Canadá', '7': 'Rússia / Cazaquistão', '20': 'Egito', '27': 'África do Sul', '30': 'Grécia', '31': 'Países Baixos', '32': 'Bélgica', '33': 'França', '34': 'Espanha', '36': 'Hungria', '39': 'Itália',
    '40': 'Romênia', '41': 'Suíça', '43': 'Áustria', '44': 'Reino Unido', '45': 'Dinamarca', '46': 'Suécia', '47': 'Noruega', '48': 'Polônia', '49': 'Alemanha',
    '51': 'Peru', '52': 'México', '54': 'Argentina', '55': 'Brasil', '56': 'Chile', '57': 'Colômbia', '58': 'Venezuela', '60': 'Malásia', '61': 'Austrália', '62': 'Indonésia', '63': 'Filipinas', '64': 'Nova Zelândia', '65': 'Singapura', '66': 'Tailândia',
    '81': 'Japão', '82': 'Coreia do Sul', '84': 'Vietnã', '86': 'China', '90': 'Turquia', '91': 'Índia', '92': 'Paquistão', '93': 'Afeganistão', '94': 'Sri Lanka', '95': 'Mianmar', '98': 'Irã',
    '212': 'Marrocos', '213': 'Argélia', '216': 'Tunísia', '218': 'Líbia', '220': 'Gâmbia', '221': 'Senegal', '222': 'Mauritânia', '223': 'Mali', '224': 'Guiné', '225': 'Costa do Marfim', '226': 'Burkina Faso', '227': 'Níger', '228': 'Togo', '229': 'Benin',
    '231': 'Libéria', '232': 'Serra Leoa', '233': 'Gana', '234': 'Nigéria', '235': 'Chade', '237': 'Camarões', '241': 'Gabão', '242': 'Congo', '243': 'República Democrática do Congo', '247': 'Ilha de Ascensão', '249': 'Sudão', '251': 'Etiópia', '252': 'Somália', '254': 'Quênia', '255': 'Tanzânia', '256': 'Uganda', '260': 'Zâmbia', '263': 'Zimbábue', '269': 'Comores',
    '351': 'Portugal', '352': 'Luxemburgo', '353': 'Irlanda', '355': 'Albânia', '356': 'Malta', '357': 'Chipre', '358': 'Finlândia', '359': 'Bulgária', '370': 'Lituânia', '371': 'Letônia', '372': 'Estônia', '373': 'Moldávia', '374': 'Armênia', '375': 'Bielorrússia', '380': 'Ucrânia', '381': 'Sérvia', '385': 'Croácia', '386': 'Eslovênia',
    '420': 'Tchéquia', '421': 'Eslováquia', '852': 'Hong Kong', '855': 'Camboja', '880': 'Bangladesh', '881': 'Telefone satelital', '882': 'Rede internacional especial', '883': 'Rede internacional especial',
    '960': 'Maldivas', '961': 'Líbano', '962': 'Jordânia', '963': 'Síria', '964': 'Iraque', '965': 'Kuwait', '966': 'Arábia Saudita', '967': 'Iêmen', '968': 'Omã', '970': 'Autoridade Palestina', '971': 'Emirados Árabes Unidos', '973': 'Bahrein', '974': 'Catar', '976': 'Mongólia', '977': 'Nepal', '992': 'Tadjiquistão', '993': 'Turcomenistão', '994': 'Azerbaijão', '995': 'Geórgia', '996': 'Quirguistão', '998': 'Uzbequistão'
  };
  // מדינות ורשתות שמוכרות בעוקץ "צלצול אחד" (מחזירים שיחה ומשלמים הרבה)
  var WANGIRI = ['216', '222', '224', '225', '231', '232', '234', '247', '252', '269', '881', '882', '883', '243', '237', '373', '355'];
  // קידומות אזור בצפון אמריקה שנראות כמו ארה"ב אבל הן איים בקריביים (שיחה בתשלום גבוה)
  var CARIB = { '268': 'Antígua', '284': 'Ilhas Virgens Britânicas', '345': 'Ilhas Cayman', '441': 'Bermudas', '473': 'Granada', '649': 'Ilhas Turks e Caicos', '664': 'Montserrat', '758': 'Santa Lúcia', '767': 'Dominica', '784': 'São Vicente', '809': 'República Dominicana', '829': 'República Dominicana', '849': 'República Dominicana', '868': 'Trinidad e Tobago', '869': 'São Cristóvão', '876': 'Jamaica' };

  function fmtIL(d) { // d = מספר מקומי עם 0
    if (/^05\d{8}$/.test(d) || /^07\d{8}$/.test(d)) return d.slice(0, 3) + '-' + d.slice(3);
    if (/^0[2-489]\d{7}$/.test(d)) return d.slice(0, 2) + '-' + d.slice(2);
    if (/^1\d{9}$/.test(d)) return d.slice(0, 1) + '-' + d.slice(1, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7);
    return d;
  }

  // מקבל כל צורה של מספר, מחזיר אובייקט עם סוג, הסבר, רמת אזהרה וקישורי חיפוש
  function check(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    var star = /^\*\s*\d{3,5}$/.test(s.replace(/[\s-]/g, ''));
    var plus = /^\s*(\+|00)/.test(s);
    var digits = s.replace(/\D/g, '');
    if (/^\s*00/.test(s)) digits = digits.slice(2);
    if (!digits) return null;
    var r = { input: s, facts: [], level: 'ok', levelText: 'Nenhum sinal de alerta encontrado', intl: '', local: '', display: '', kind: '', country: 'Israel', israeli: true };
    function warn(t) { warnOn(r, t); }
    function bad(t) { badOn(r, t); }

    if (star) {
      var n = s.replace(/\D/g, '');
      r.kind = 'Número de empresa com asterisco';
      r.display = '*' + n; r.local = '*' + n;
      r.facts.push('Em Israel, os números com asterisco (*) pertencem a empresas e centrais de atendimento. Uma busca no Google mostrará de quem é o número.');
      return finish(r);
    }
    if (!plus && SHORT[digits]) {
      r.kind = SHORT[digits]; r.display = digits; r.local = digits;
      r.facts.push('Número de emergência e serviço oficial.');
      return finish(r);
    }
    // ישראלי בצורה בינלאומית
    if ((plus || digits.length >= 11) && digits.indexOf('972') === 0) { digits = '0' + digits.slice(3).replace(/^0/, ''); plus = false; }
    if (plus) return intl(r, digits);
    if (digits.length >= 8 && digits[0] !== '0' && digits[0] !== '1') digits = '0' + digits; // שכחו את ה-0

    r.local = digits; r.display = fmtIL(digits); r.intl = digits[0] === '0' ? '972' + digits.slice(1) : '';
    var p2 = digits.slice(1, 3);
    if (/^05\d{8}$/.test(digits)) {
      if (PAL[p2]) { r.kind = 'Celular – ' + PAL[p2]; r.facts.push('Rede móvel da Autoridade Palestina.'); }
      else if (MOBILE[p2]) {
        r.kind = 'Celular';
        r.facts.push('Originalmente atribuído por: ' + MOBILE[p2] + '. As pessoas transferem o número de uma operadora para outra, então é possível que hoje esteja com outra.');
        if (p2 === '55') r.facts.push('O prefixo 055 também é usado por operadoras de baixo custo, e parte dos call centers comerciais o escolhe.');
      } else { r.kind = 'Número que começa com 05'; warn('O prefixo 0' + p2 + ' não é reconhecido como um prefixo celular normal. O número pode ser falso.'); }
      r.mobile = true;
    } else if (/^0[2-489]\d{7}$/.test(digits)) {
      r.kind = 'Telefone fixo – ' + AREA[digits[1]];
      r.facts.push('Linha de uma residência ou empresa, região: ' + AREA[digits[1]] + '. Uma ligação de um número fixo desconhecido geralmente vem de uma empresa, uma instituição ou um call center.');
    } else if (/^07[2-9]\d{7}$/.test(digits)) {
      r.kind = 'Número pela internet (prefixo ' + digits.slice(0, 3) + ')';
      r.facts.push('Número que funciona pela internet, sem relação com uma região. É usado por empresas, particulares e também por muitos call centers e spammers.');
      warn('A maioria das ligações de spam e de vendas em Israel vem de números desse tipo. Não é necessariamente spam, mas convém verificar antes de retornar a ligação.');
    } else if (/^1(800|80\d)\d{6}$/.test(digits)) {
      r.kind = 'Número gratuito (1-800)'; r.local = digits; r.display = fmtIL(digits);
      r.facts.push('Número de atendimento de uma empresa. A ligação para este número é gratuita.');
    } else if (/^1700\d{6}$/.test(digits)) {
      r.kind = 'Número de atendimento (1-700)'; r.display = fmtIL(digits);
      r.facts.push('Número de uma empresa ou instituição. A ligação custa como uma ligação normal.');
    } else if (/^1599\d{6}$/.test(digits)) {
      r.kind = 'Número comercial (1-599)'; r.display = fmtIL(digits);
      r.facts.push('Número de uma empresa. A ligação para este número tem custo.');
    } else if (/^19(00|01|19)\d{6}$/.test(digits)) {
      r.kind = 'Número com tarifa especial (' + digits.slice(0, 4) + ')'; r.display = fmtIL(digits);
      bad('Ligar para um número assim custa muito mais que uma ligação normal. Não retorne a ligação para um número desse tipo que você não conhece.');
    } else {
      r.kind = 'Número com formato incomum'; r.display = s;
      warn('Este número tem ' + digits.length + ' dígitos, diferente de um número israelense normal (celular: 10 dígitos, fixo: 9). Talvez falte um dígito, ou o número esteja oculto ou seja falso.');
      r.intl = '';
    }
    return finish(r);
  }

  function warnOn(r, t) { r.facts.push('⚠️ ' + t); if (r.level === 'ok') r.level = 'warn'; }
  function badOn(r, t) { r.facts.push('🚫 ' + t); r.level = 'bad'; }

  function intl(r, d) {
    function warn(t) { warnOn(r, t); }
    function bad(t) { badOn(r, t); }
    var code = '';
    for (var len = 3; len >= 1; len--) { if (CC[d.slice(0, len)]) { code = d.slice(0, len); break; } }
    r.israeli = false; r.intl = d; r.display = '+' + d; r.local = '+' + d;
    if (!code) { r.kind = 'Número do exterior'; r.country = 'Não identificado'; warn('O código do país não é reconhecido. O número pode ser falso.'); return finish(r); }
    r.country = CC[code]; r.cc = code;
    r.display = '+' + code + ' ' + d.slice(code.length);
    r.kind = 'Número do exterior – ' + CC[code];
    if (code === '1' && CARIB[d.slice(1, 4)]) {
      r.country = CARIB[d.slice(1, 4)];
      r.kind = 'Número do exterior – ' + r.country;
      bad('Parece um número americano, mas o código ' + d.slice(1, 4) + ' corresponde a: ' + r.country + '. É um golpe conhecido: a pessoa retorna a ligação e paga muito caro.');
    } else if (WANGIRI.indexOf(code) > -1) {
      bad(CC[code] + ': este país aparece com frequência nos golpes de «chamada perdida» (um único toque): ligam e desligam para que você retorne a ligação em uma tarifa alta. Se você não conhece ninguém lá, não retorne a ligação.');
    } else {
      warn('Ligação do exterior de um número desconhecido: se desligaram após um único toque, não retorne a ligação. Se você conhece alguém nesse país (' + CC[code] + '), provavelmente seja essa pessoa.');
    }
    return finish(r);
  }

  function finish(r) {
    r.levelText = r.level === 'bad' ? 'Forte suspeita de golpe ou spam' : r.level === 'warn' ? 'Tenha cuidado' : 'Nenhum sinal de alerta encontrado';
    r.links = links(r);
    return r;
  }

  function links(r) {
    var L = [], q;
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'wa', t: 'Abrir no WhatsApp', d: 'Você verá a foto e o nome que o titular escolheu e, se for uma empresa, o nome dela. Nenhuma mensagem é enviada.', u: 'https://wa.me/' + r.intl });
      L.push({ id: 'tg', t: 'Abrir no Telegram', d: 'Se o titular permitir que o encontrem pelo número, aparecerão seu nome e sua foto.', u: 'https://t.me/+' + r.intl });
    }
    // לא מצאתם בווטסאפ? אפליקציות זיהוי מתקשר. כל אחד מתחבר עם החשבון שלו ומשתמש בחיפושים החינמיים היומיים שלו.
    if (r.israeli && /^0\d{8,9}$/.test(r.local)) {
      L.push({ id: 'tc', t: 'Buscar no Truecaller', d: 'Mostra o nome com que outras pessoas salvaram o número. É preciso entrar com o Google, e há algumas buscas grátis por dia.', u: 'https://www.truecaller.com/search/il/' + r.local });
    }
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'sm', t: 'Buscar no Sync.ME', d: 'Outra base de nomes e denúncias de spam. Também há um pequeno limite diário.', u: 'https://sync.me/search/?number=' + r.intl });
    }
    if (r.israeli && /^05\d{8}$/.test(r.local)) {
      L.push({ id: 'me', t: 'Verificar no aplicativo Me', d: 'Aplicativo israelense de identificação de chamadas. Instala-se uma vez e depois cola-se o número.', u: 'https://meapp.co.il/' });
    }
    var forms = [];
    if (r.israeli && /^0\d+$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"', '"+' + r.intl + '"'];
    else if (r.israeli && /^1\d{9}$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"'];
    else if (r.local) forms = ['"' + r.local + '"'];
    if (r.intl && !r.israeli) forms.push('"' + r.intl + '"');
    if (forms.length) {
      q = forms.join(' OR ');
      L.push({ id: 'g', t: 'Buscar no Google de quem é o número', d: 'Se for uma empresa, ou se alguém já escreveu sobre este número, ele aparecerá.', u: 'https://www.google.com/search?q=' + encodeURIComponent(q) });
      L.push({ id: 'gs', t: 'Buscar denúncias de spam', d: 'Outras pessoas escreveram que este número incomoda ou tenta aplicar golpes?', u: 'https://www.google.com/search?q=' + encodeURIComponent('(' + q + ') spam OR scam OR golpe OR ספאם OR עוקץ') });
    }
    if (r.israeli && /^0[2-489]\d{7}$|^07\d{8}$|^1\d{9}$/.test(r.local)) {
      L.push({ id: 'b144', t: 'Buscar no guia 144 e nas Páginas Amarelas', d: 'Ali constam os números fixos e comerciais com nome e endereço.', u: 'https://www.google.com/search?q=' + encodeURIComponent('(site:b144.co.il OR site:d.co.il) ("' + r.local + '" OR "' + fmtIL(r.local) + '")') });
    }
    return L;
  }

  var MI = { check: check, fmtIL: fmtIL, T: { MOBILE: MOBILE, PAL: PAL, AREA: AREA, SHORT: SHORT, CC: CC, WANGIRI: WANGIRI, CARIB: CARIB } };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MI; return; }
  root.MI = MI;

  // ---------- הדף ----------
  var $ = function (id) { return document.getElementById(id); };
  var go = $('mi-go');
  if (go) go.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = ($('mi-go-n').value || '').trim();
    if (window.toolUsed) window.toolUsed('mi', { how: 'go' });
    location.href = '/kelim/machshev/mi-mitkasher/pt/' + (v ? '#' + encodeURIComponent(v) : '');
  });
  var inp = $('mi-n');
  if (!inp) return;
  var KEY = 'kelim-machshev-mi';
  var DEMO = '+225 07 00 00 00 00';
  var cur = null, used = 0;
  var store = { marks: {}, last: '' };
  try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.marks) store = j; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function keyOf(r) { return r ? (r.intl || r.local || '') : ''; }
  function track(how) { var now = Date.now(); if (how === 'check' && now - used < 30000) return; if (how === 'check') used = now; if (window.toolUsed) window.toolUsed('mi', { how: how }); }

  function render() {
    var v = inp.value;
    cur = check(v);
    var box = $('mi-res');
    if (!cur) { box.innerHTML = ''; $('mi-lookbox').hidden = true; return; }
    var m = store.marks[keyOf(cur)];
    var demo = v.trim() === DEMO;
    box.innerHTML =
      (demo ? '<p class="note">Este é um exemplo. Cole no lugar o número que ligou para você.</p>' : '') +
      '<div class="mi-num">' + esc(cur.display) + '</div>' +
      '<div class="mi-what">' + esc(cur.kind) + '</div>' +
      '<span class="mi-lvl ' + cur.level + '">' + esc(cur.levelText) + '</span>' +
      '<ul class="mi-facts">' + cur.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<div class="mi-mine">' + (m ? (m.t === 's' ? '🚫 Você marcou este número como spam' : '✓ Você marcou este número como conhecido') + (m.n ? ': ' + esc(m.n) : '') : '') + '</div>';
    $('mi-look').innerHTML = cur.links.map(function (l) {
      return '<a href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer" data-l="' + l.id + '"><b>' + esc(l.t) + ' →</b><span>' + esc(l.d) + '</span></a>';
    }).join('');
    $('mi-lookbox').hidden = !cur.links.length && !keyOf(cur);
    $('mi-note').value = m && m.n ? m.n : '';
    warnLink();
    if (!demo) { store.last = v; save(); track('check'); }
  }

  function warnLink() {
    if (!cur) return;
    var m = store.marks[keyOf(cur)];
    var txt = 'Atenção: recebi uma ligação do número ' + cur.display + (m && m.n ? ' (' + m.n + ')' : '') + (m && m.t === 'k' ? '.' : ' – parece spam. Não atenda nem retorne a ligação.') +
      '\nVerifiquei com a ferramenta «Quem me ligou?», grátis: ' + location.origin + '/kelim/machshev/mi-mitkasher/pt/';
    $('mi-warn').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
  }

  function mark(t) {
    if (!cur || !keyOf(cur)) return;
    store.marks[keyOf(cur)] = { t: t, n: $('mi-note').value.trim().slice(0, 60), d: cur.display, at: Date.now() };
    save(); render(); list(); track(t === 's' ? 'spam' : 'known');
  }

  function list() {
    var ks = Object.keys(store.marks).sort(function (a, b) { return store.marks[b].at - store.marks[a].at; });
    $('mi-mybox').hidden = !ks.length;
    $('mi-list').innerHTML = ks.map(function (k) {
      var m = store.marks[k];
      return '<li><span class="mi-tag ' + m.t + '">' + (m.t === 's' ? 'Spam' : 'Conhecido') + '</span><b>' + esc(m.d) + '</b><span>' + esc(m.n || '') + '</span>' +
        '<button type="button" data-open="' + esc(m.d) + '" aria-label="Verificar de novo">↺</button><button type="button" data-del="' + esc(k) + '" aria-label="Remover a marcação">✕</button></li>';
    }).join('');
  }

  inp.addEventListener('input', render);
  $('mi-paste').addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(function (t) { inp.value = t.trim(); render(); }, function () { inp.focus(); });
    } else inp.focus();
  });
  $('mi-spam').addEventListener('click', function () { mark('s'); });
  $('mi-known').addEventListener('click', function () { mark('k'); });
  $('mi-look').addEventListener('click', function (e) { var a = e.target.closest('a[data-l]'); if (a) track(a.getAttribute('data-l')); });
  $('mi-warn').addEventListener('click', function () { track('wa'); });
  $('mi-list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { delete store.marks[b.getAttribute('data-del')]; save(); list(); render(); }
    else { inp.value = b.getAttribute('data-open'); render(); window.scrollTo({ top: inp.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }
  });

  // מספר בכתובת (#050...) – לקיצור דרך מהבוט או מסימנייה; אחרת המספר האחרון, ואחרת דוגמה
  // the inline head script moves the number out of the address bar first, so analytics never sees it
  var h = (typeof window !== 'undefined' && window.__miNum) || decodeURIComponent((location.hash || '').slice(1));
  inp.value = /^[+\d*][\d\s()+*-]{2,}$/.test(h) ? h : (store.last || DEMO);
  render(); list();
})(typeof window !== 'undefined' ? window : this);
