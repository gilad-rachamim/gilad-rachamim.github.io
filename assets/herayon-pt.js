// Calculadora de gravidez (versao em portugues de herayon.js).
// Formulas: ultima regla + 280 + (ciclo - 28); transferencia D5 + 261, D3 + 263 (ACOG 700).
(function () {
  'use strict';
  var KEY = 'hr1', DAY = 864e5;
  function D(y, m, d) { return new Date(y, m, d, 12); }
  function parse(v) { var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return p ? D(+p[1], p[2] - 1, +p[3]) : null; }
  function add(d, n) { return D(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function diff(a, b) { return Math.round((b - a) / DAY); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function g(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
  function today() { var t = new Date(); return D(t.getFullYear(), t.getMonth(), t.getDate()); }
  var WD = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

  // data hebraica (calendario do navegador, nomes dos meses em portugues)
  var fmt; try { fmt = new Intl.DateTimeFormat('pt-BR-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) {}
  function heb(d) { return fmt ? fmt.format(d).replace(/\s*A\.?\s*M\.?$/, '') : ''; }

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // ultima regla efectiva: termino = esa fecha + 280
  function base(st) {
    var d = parse(st.d); if (!d) return null;
    if (st.m === 'edd') return add(d, -280);
    if (st.m === 'ivf') return add(d, (+st.e === 3 ? 263 : 261) - 280);
    var c = +st.c || 28; return add(d, c - 28);
  }
  function tri(w) { return w < 13 ? 'primeiro trimestre' : w < 28 ? 'segundo trimestre' : 'terceiro trimestre'; }
  function wd(w, d) { return w + (d ? '+' + d : ''); }

  var form = document.getElementById('hr-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var mode = 'lmp';
  var LBL = { lmp: 'Primeiro dia da última menstruação', edd: 'Data provável do parto indicada pelo médico', ivf: 'Data da transferência de embriões' };
  function setMode(m) {
    mode = m;
    [].forEach.call($('hr-mode').querySelectorAll('button'), function (b) { b.setAttribute('aria-selected', b.getAttribute('data-m') === m ? 'true' : 'false'); });
    $('hr-date-l').textContent = LBL[m];
    [].forEach.call(form.querySelectorAll('[data-for]'), function (el) { el.hidden = el.getAttribute('data-for') !== m; });
  }
  $('hr-mode').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setMode(b.getAttribute('data-m')); });

  var MILES = [
    ['Translucência nucal e rastreamento do primeiro trimestre', 77, 97],
    ['Fim do primeiro trimestre', 91],
    ['Ultrassom morfológico precoce', 84, 118],
    ['Teste triplo', 112, 139],
    ['Ultrassom morfológico tardio', 140, 174],
    ['Teste de tolerância à glicose', 168, 202],
    ['Início do terceiro trimestre', 196],
    ['Cultura de estreptococo do grupo B (GBS)', 252, 265],
    ['Semana 37: a partir daqui o parto é a termo', 259],
    ['Data provável do parto (semana 40)', 280],
    ['Semana 42: a equipe médica vai explicar como seguir', 294]
  ];
  MILES.sort(function (a, b) { return a[1] - b[1]; });

  // ---- calendario: recordatorio para pedir turno 21 dias antes, luego el periodo; preparativos
  var BOOK = 21;
  var TESTS = [
    ['Translucência nucal e rastreamento do primeiro trimestre', 77, 97],
    ['Ultrassom morfológico precoce', 84, 118],
    ['Teste triplo', 112, 139],
    ['Ultrassom morfológico tardio', 140, 174],
    ['Teste de tolerância à glicose', 168, 202],
    ['Cultura de estreptococo do grupo B (GBS)', 252, 265]
  ];
  var PREP = [
    ['Consultar o médico sobre os suplementos e os seus medicamentos habituais', 42, 'Durante a gravidez, o Ministério da Saúde de Israel recomenda suplementos como ácido fólico, ferro, vitamina D e iodo: o médico decide a dose e o que é melhor para você. Nunca suspenda por conta própria um medicamento habitual.'],
    ['Escolher a maternidade', 182, 'Convém escolher com antecedência: verifique a distância da sua casa e, no próprio hospital, como se inscrever para a visita à sala de partos.'],
    ['Inscrever-se para a visita à sala de partos', 210, 'Algumas maternidades pedem inscrição entre 6 e 8 semanas antes do parto. As visitas costumam ser gratuitas.'],
    ['Comprar uma cadeirinha para o carro e instalá-la', 224, 'Até o primeiro ano, o bebê viaja sozinho numa cadeirinha voltada para trás, e a maternidade não deixa sair sem ela. Instale com antecedência, seguindo as instruções do fabricante.'],
    ['Preparar a mala para a maternidade', 238, 'Os documentos de identidade de ambos os pais, a carteirinha do plano de saúde, a caderneta de acompanhamento da gravidez e a pasta de exames, e roupa para a alta do bebê.']
  ];
  function events(L, t) {
    var out = [];
    function put(title, a, b, d) { if (diff(b || a, t) <= 0) out.push({ t: title, a: diff(a, t) > 0 ? t : a, b: b || a, d: d }); }
    TESTS.forEach(function (x) {
      var a = add(L, x[1]), b = add(L, x[2]);
      put('Pedir o pedido médico e marcar horário: ' + x[0], add(a, -BOOK), null, 'O exame é feito entre o ' + g(a) + ' e o ' + g(b) + '. Peça o pedido médico ao seu médico e marque horário no local e no dia que forem melhores para você.');
      put(x[0] + ': o período indicado', a, b, 'A data exata do exame é marcada com o médico ou a enfermeira.');
    });
    PREP.forEach(function (x) { put(x[0], add(L, x[1]), null, x[2]); });
    put('Data provável do parto: mazal tov!', add(L, 280), null, 'A maioria dos partos acontece entre a semana 37 e a semana 42.');
    out.sort(function (x, y) { return x.a - y.a; });
    return out;
  }
  function ymd(d) { return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()); }
  function gcal(e) {
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.t)
      + '&dates=' + ymd(e.a) + '/' + ymd(add(e.b, 1)) + '&details=' + encodeURIComponent(e.d + '\nCalculadora de gravidez: https://hakelim.com/kelim/herayon/pt/');
  }
  function esc(x) { return String(x).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function ics(ev) {
    var now = new Date(), st = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//herayon//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    ev.forEach(function (e, i) {
      L.push('BEGIN:VEVENT', 'UID:hr-' + ymd(e.a) + '-' + i + '-' + now.getTime() + '@hakelim.com', 'DTSTAMP:' + st,
        'DTSTART;VALUE=DATE:' + ymd(e.a), 'DTEND;VALUE=DATE:' + ymd(add(e.b, 1)),
        'SUMMARY:' + esc(e.t), 'DESCRIPTION:' + esc(e.d + '\nCalculadora de gravidez: https://hakelim.com/kelim/herayon/pt/'), 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(e.t), 'TRIGGER:PT9H', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }

  function render(st) {
    var L = base(st), err = $('hr-err'), res = $('hr-res');
    err.textContent = '';
    if (!L) { err.textContent = 'Escolha uma data.'; res.hidden = true; return; }
    if (st.m === 'lmp' && (+st.c < 21 || +st.c > 40)) { err.textContent = 'A duração do ciclo deve estar entre 21 e 40 dias.'; res.hidden = true; return; }
    var t = today(), ga = diff(L, t), edd = add(L, 280);
    if (st.m !== 'edd' && parse(st.d) > t) { err.textContent = 'A data escolhida ainda não chegou. Verifique.'; res.hidden = true; return; }
    if (ga > 300) { err.textContent = 'Segundo esta data, a gravidez já terminou. Verifique a data.'; res.hidden = true; return; }
    var w = Math.floor(ga / 7), d = ga % 7, h = [];
    h.push('<div class="hr-big"><span class="lbl">Data provável do parto</span><strong>' + g(edd) + '</strong><span class="hd">' + WD[edd.getDay()] + ' · ' + heb(edd) + '</span></div>');
    if (ga >= 0) {
      var pct = Math.min(100, Math.round(ga / 280 * 100)), r = 280 - ga;
      h.push('<p class="hr-now">Você está na semana <b>' + w + '</b>' + (d === 1 ? ' e 1 dia' : d ? ' y <b>' + d + '</b> dias' : '') + ' · ' + tri(w) + '</p>');
      h.push('<div class="hr-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>');
      h.push('<p class="hr-left">' + (r > 0 ? 'Faltam cerca de ' + Math.floor(r / 7) + ' semanas' + (r % 7 === 1 ? ' e 1 dia' : r % 7 ? ' y ' + (r % 7) + ' dias' : '') + ' para a data prevista.' : r === 0 ? 'Hoje é a data prevista. Mazal tov!' : 'Já se passaram ' + (-r) + ' dias desde a data prevista. A equipe médica acompanha de perto.') + '</p>');
    } else {
      h.push('<p class="hr-now">Segundo o cálculo, a gravidez começará em ' + (-ga) + ' dias.</p>');
    }
    var wk = Math.max(4, Math.min(42, w));
    h.push('<a class="hr-week" href="/kelim/herayon/shavua-' + wk + '/"><span class="lbl">Sua semana</span><b>Semana ' + wk + ' de gravidez</b><span>' + (w < 4 ? 'As páginas semanais começam na semana 4: esta é a primeira' : 'O bebê, o que você sente, uma dica, uma palavra gentil e uma ideia da Torá') + ' (em hebraico) →</span></a>');
    h.push('<h3 class="hr-h3">As datas importantes</h3><ul class="hr-miles">');
    MILES.forEach(function (m) {
      var a = add(L, m[1]), b = m[2] ? add(L, m[2]) : null, past = diff(b || a, t) > 0;
      var wlab = 'semana ' + wd(Math.floor(m[1] / 7), m[1] % 7) + (m[2] ? '–' + wd(Math.floor(m[2] / 7), m[2] % 7) : '');
      h.push('<li' + (past ? ' class="past"' : '') + '><b>' + m[0] + '</b><span>' + (b ? g(a) + ' – ' + g(b) : g(a) + ' · ' + heb(a)) + '</span><small>' + wlab + '</small></li>');
    });
    h.push('</ul><p class="note">As datas dos exames são marcadas com o médico ou a enfermeira. Os períodos seguem o Ministério da Saúde de Israel.</p>');
    var ev = events(L, t);
    if (ev.length) {
      h.push('<div class="hr-cal"><h3 class="hr-h3">Tudo no calendário de uma só vez</h3>'
        + '<p>Todos os exames e preparativos entram no seu calendário com um lembrete. Três semanas antes de cada exame, um aviso lembra você de pedir o pedido médico e marcar horário: assim você tem tempo de escolher o local e o horário.</p>'
        + '<button type="button" class="btn btn-gold btn-block" id="hr-ics"><svg class="ic"><use href="#cal"/></svg> Adicionar os lembretes ao calendário (' + ev.length + ')</button>'
        + '<p class="opt">Compatível com iPhone, Samsung, Outlook e Google Agenda no computador. O arquivo é criado no seu celular.</p>'
        + '<details class="hr-gl"><summary>Ou adicioná-los um a um ao Google Agenda</summary><ul>');
      ev.forEach(function (e) {
        h.push('<li><span>' + e.t + '<small>' + g(e.a) + '</small></span><a target="_blank" rel="noopener" href="' + gcal(e) + '">+ agenda</a></li>');
      });
      h.push('</ul></details></div>');
    }
    var txt = (ga >= 0 && w >= 1 ? 'Estamos na semana ' + w + ' de gravidez! ' : '') + 'Data provável do parto: ' + g(edd) + ' (' + heb(edd) + '). Calculadora de gravidez grátis: https://hakelim.com/kelim/herayon/pt/';
    h.push('<div class="share-row"><a class="btn btn-gold btn-sm" id="hr-wa" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(txt) + '"><svg class="ic"><use href="#wa"/></svg> Compartilhar no WhatsApp</a></div>');
    h.push($('hr-mohel-tpl') ? $('hr-mohel-tpl').innerHTML : '');
    h.push('<p class="disclaimer">A data é uma estimativa. A maioria dos partos acontece entre a semana 37 e a semana 42, e é o médico quem determina a data exata, geralmente pelo ultrassom.</p>');
    res.innerHTML = h.join('');
    res.hidden = false;
    var wa = $('hr-wa'); if (wa) wa.addEventListener('click', function () { if (window.toolUsed) window.toolUsed('herayon_es', { how: 'wa' }); });
    var ib = $('hr-ics');
    if (ib) ib.addEventListener('click', function () {
      var url = URL.createObjectURL(new Blob([ics(ev)], { type: 'text/calendar;charset=utf-8' }));
      if (/iP(hone|ad|od)/.test(navigator.userAgent)) { location.href = url; }
      else { var a = document.createElement('a'); a.href = url; a.download = 'herayon-yoman.ics'; document.body.appendChild(a); a.click(); a.remove(); }
      if (window.toolUsed) window.toolUsed('herayon_es', { how: 'ics', n: ev.length });
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var st = { m: mode, d: $('hr-date').value, c: $('hr-cycle').value || 28, e: $('hr-emb').value };
    save(st); render(st);
    $('hr-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (window.toolUsed) window.toolUsed('herayon_es', { how: 'calc', mode: mode });
  });

  var sv0 = load();
  if (sv0 && sv0.d) {
    setMode(sv0.m || 'lmp'); $('hr-date').value = sv0.d; $('hr-cycle').value = sv0.c || 28; $('hr-emb').value = sv0.e || 5;
    render(sv0);
  } else setMode('lmp');
  window.hrCalc = { base: base, add: add, g: g, heb: heb, events: events, ics: ics };
})();
