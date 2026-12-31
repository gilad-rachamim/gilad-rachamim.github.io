// הודעה לדיירים / ועד בית: טופס → דף מעוצב להדפסה, מסך ללובי, תמונה וטקסט לווטסאפ. הכול בדפדפן; נשמר במכשיר (localStorage, מפתחות vaad-).
(function (root) {
  'use strict';
  // ---------- לוגיקה טהורה (נבדקת ב-node) ----------
  var MONTHS_HE = null;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function parseISO(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function tomorrow(now) { var d = new Date((now || new Date()).getTime()); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + 1); return iso(d); }
  function gem(n) {
    var ones = ['', 'U', 'No ', 'C', 'D', 'Um ', 'e', 'Z', 'C', 'Tet'], tens = ['', 'Y', 'Kaf', 'L', 'M', 'N', 'Samekh', 'A', 'Pe', 'N'], hund = ['', 'K', 'Resh', 'S', 'T'];
    var s = '';
    while (n >= 400) { s += 'T'; n -= 400; }
    if (n >= 100) { s += hund[Math.floor(n / 100)]; n %= 100; }
    if (n === 15) s += '15'; else if (n === 16) s += '16'; else { s += tens[Math.floor(n / 10)] + ones[n % 10]; }
    if (s.length > 1) s = s.slice(0, -1) + '״' + s.slice(-1); else if (s.length === 1) s += '׳';
    return s;
  }
  function hebDate(d) {
    try {
      var parts = new Intl.DateTimeFormat('he-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(d), o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var day = /^\d+$/.test(o.day) ? gem(+o.day) : o.day;
      var yr = o.year; if (/^\d+$/.test(yr)) yr = gem(+yr % 1000);
      return day + ' de ' + String(o.month).replace(/^ב/, '') + ' ' + yr;
    } catch (e) { return ''; }
  }
  function weekday(d) { try { return new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(d); } catch (e) { return ''; } }
  function dm(d) { return d.getDate() + '.' + (d.getMonth() + 1); }
  function fmtDate(s, heb) {
    var d = parseISO(s); if (!d) return '';
    var out = weekday(d) + ', ' + dm(d) + '.' + d.getFullYear();
    return out;
  }
  function fmtHeb(s) { var d = parseISO(s); return d ? hebDate(d) : ''; }
  function fmtRange(a, b) {
    var d1 = parseISO(a), d2 = parseISO(b);
    if (!d1) return '';
    if (!d2 || d2 <= d1) return fmtDate(a);
    return weekday(d1) + ' ' + dm(d1) + ' a ' + fmtDate(b);
  }
  function fmtTime(m) {
    if (m.allDay) return 'Dia inteiro';
    if (m.from && m.to) return 'Entre ' + m.from + '–' + m.to;
    if (m.from) return 'Às ' + m.from;
    return '';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // *מילים* = אדום ומודגש
  function markup(s) { return esc(s).replace(/\*([^*\n]+)\*/g, '<b class="rd">$1</b>'); }
  function lines(t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function paras(t) { return lines(t).map(function (x) { return '<p>' + markup(x) + '</p>'; }).join(''); }
  function parseFixed(t) {
    return lines(t).map(function (x) { var i = x.indexOf(':'); return i > 0 ? { l: x.slice(0, i).trim(), v: x.slice(i + 1).trim() } : { l: '', v: x }; });
  }
  function b64e(s) { return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; return decodeURIComponent(escape(atob(t))); }
  function waText(m, p) {
    p = p || {};
    var o = [];
    if (p.name) o.push('🏢 ' + p.name + (p.address ? ', ' + p.address : ''));
    o.push('*' + (m.title || 'Aviso para moradores') + '*');
    var when = [fmtRange(m.date, m.dateEnd), fmtTime(m)].filter(Boolean).join(', ');
    if (when) o.push('📅 ' + when);
    if (m.heb !== false && m.date) { var h = fmtHeb(m.date); if (h) o.push('(' + h + ')'); }
    if (m.place) o.push('📍 ' + m.place);
    var body = lines(m.body); if (body.length) { o.push(''); o.push(body.join('\n')); }
    var imp = lines(m.important); if (imp.length) { o.push(''); o.push('⚠️ *Importante:*'); imp.forEach(function (x) { o.push('• *' + x.replace(/\*/g, '') + '*'); }); }
    var req = lines(m.requests); if (req.length) { o.push(''); o.push('*Pedidos:*'); req.forEach(function (x) { o.push('• ' + x); }); }
    var ex = (parseFixed(p.fixedText)).concat(m.extras || []).filter(function (x) { return x && (x.l || x.v); });
    if (ex.length) { o.push(''); ex.forEach(function (x) { o.push((x.l ? x.l + ': ' : '') + x.v); }); }
    var sg = [p.sign || 'A Comissão do Prédio', m.phone || p.phone].filter(Boolean).join(' · ');
    o.push(''); o.push('— ' + sg);
    return o.join('\n');
  }
  // ---------- תבניות ----------
  var LK = {
    moda: { href: '/kelim/tochen/moda/', t: 'Planejando uma festa no prédio? Crie um convite de evento' },
    toranut: { href: '/bait/toranut/', t: 'Precisa de uma escala de limpeza? Um quadro de tarefas que se reveza sozinho' },
    yipui: { href: '/kelim/mismach/yipui-koach/', t: 'Convocou uma reunião? Um formulário de procuração para moradores que não podem comparecer' },
    taktziv: { href: '/kesef/taktziv/', t: 'Administrando o fundo do condomínio? Uma tabela de receitas e despesas' },
    tizkoret: { href: '/kelim/machshev/tizkoret/', t: 'Não esqueça: um lembrete no celular antes da data' },
    hagrala: { href: '/kelim/chashiva/hagrala/', t: 'Distribuindo vagas de estacionamento ou tarefas? Um sorteio aleatório justo' },
    raash: { href: '/kelim/machshev/mad-raash/', t: 'Medindo barulho? Um medidor de decibéis no seu celular' },
    hazmana: { href: '/kelim/eruim/hazmana/', t: 'Celebrando juntos? Um convite digital personalizado' },
    wa: { href: '/kelim/tochen/wa/', t: 'Enviando para o grupo do prédio? Formatação de texto para WhatsApp' }
  };
  var TEMPLATES = {
    maim: { n: 'Corte de água', title: 'Corte de água no prédio', body: 'Devido a obras de manutenção no sistema de água, o fornecimento de água do prédio será interrompido.\nRecomendamos armazenar água para beber e lavar com antecedência.', important: ['Não haverá água corrente durante o corte', 'Não deixe torneiras abertas: quando a água voltar, ela pode começar a correr', 'Desligue o aquecedor elétrico de água antes do corte'], requests: ['Encha garrafas de água com antecedência', 'Informe qualquer vazamento à administração do prédio depois que a água voltar'], place: 'Prédio inteiro', from: '08:00', to: '14:00', link: 'tizkoret' },
    chashmal: { n: 'Queda de energia', title: 'Queda de energia no prédio', body: 'Devido a obras no quadro elétrico principal, a energia do prédio será cortada.\nO elevador não funcionará durante a interrupção.', important: ['O elevador ficará fora de serviço durante toda a interrupção', 'Desligue da tomada os aparelhos sensíveis (computadores, geladeiras mais antigas)'], requests: ['Se alguém em casa é paciente ou está doente: avise a administração do prédio com antecedência', 'Tenha uma lanterna à mão'], place: 'Prédio inteiro', from: '09:00', to: '13:00', link: 'tizkoret' },
    maalit: { n: 'Elevador em manutenção', title: 'O elevador está em manutenção', body: 'O elevador está fora de serviço para reparo e vistoria.\nPedimos desculpas pelo transtorno e agradecemos a compreensão.', important: ['O elevador não funcionará', 'Moradores com dificuldade para subir escadas: entrem em contato com a administração do prédio para combinar ajuda'], requests: ['Não deixe objetos pesados no hall de entrada', 'Planeje mudanças e grandes entregas de compras com antecedência'], place: 'Prédio inteiro', from: '', to: '', allDay: true, link: 'wa' },
    asifa: { n: 'Reunião de moradores', title: 'Convite para reunião de condôminos', body: 'A comissão do prédio convida todos os moradores para uma reunião.\nPauta:\n1. Aprovação do orçamento anual\n2. Reparos nas canalizações da escada\n3. Outros assuntos', important: ['É importante que todos os moradores compareçam ou passem sua procuração para um vizinho'], requests: ['Para incluir um tema na pauta: avise a comissão do prédio com antecedência'], place: 'Hall do prédio', from: '20:30', to: '', link: 'yipui' },
    tashlum: { n: 'Taxa da comissão do prédio', title: 'Lembrete: taxa da comissão do prédio', body: 'Obrigado a todos que já pagaram. Se você ainda não pagou a taxa deste mês, por favor, faça o pagamento.\nO dinheiro é usado para limpeza, iluminação, reparos e elevador.', important: ['Por favor, pague até a data indicada'], requests: ['Você pode pagar por transferência bancária, pelo Bit ou em dinheiro com o tesoureiro'], extras: [{ l: 'Valor mensal', v: '120 ₪' }, { l: 'Pagar com Bit', v: '050-0000000' }], place: '', from: '', to: '', allDay: true, link: 'taktziv' },
    nikayon: { n: 'Limpeza e jardinagem', title: 'Limpeza da escada', body: 'A escada e o hall são limpos duas vezes por semana.\nNos dias de limpeza, por favor, não deixe objetos nas escadas.', important: ['As escadas ficam molhadas no dia da limpeza: ande com cuidado'], requests: ['Não deixe sapatos, carrinhos de bebê ou bicicletas na escada', 'Informe qualquer sujeira fora do normal à comissão do prédio'], extras: [{ l: 'Dias de limpeza', v: 'Segunda e quinta-feira' }], place: 'Escada', from: '', to: '', allDay: true, link: 'toranut' },
    shaket: { n: 'Mantendo o barulho baixo', title: 'Mantendo o prédio silencioso', body: 'Neste prédio moram famílias com crianças pequenas, moradores idosos e pessoas que acordam cedo para trabalhar.\nObrigado pela sua colaboração.', important: ['Horário de silêncio: 14:00–16:00 e 23:00–06:00'], requests: ['Não bata portas nem toque música alta', 'Obras barulhentas somente durante o dia', 'Vai dar uma festa? Avise os vizinhos com antecedência'], place: '', from: '', to: '', allDay: true, link: 'raash' },
    chnaya: { n: 'Estacionamento', title: 'Regras de estacionamento no prédio', body: 'Para que seja cômodo para todos, por favor, siga as regras de estacionamento.', important: ['Não bloqueie a saída nem a entrada do estacionamento', 'Estacionamento de visitantes somente nas vagas marcadas'], requests: ['Não estacione na vaga de um vizinho', 'Deixe um número de telefone no para-brisa, caso seja preciso mover o carro'], place: 'Estacionamento do prédio', from: '', to: '', allDay: true, link: 'hagrala' },
    ashpa: { n: 'Lixo e reciclagem', title: 'Lixo e reciclagem', body: 'Para manter o prédio limpo e agradável:', important: ['Não deixe sacolas ao lado das lixeiras: coloque-as dentro'], requests: ['Achate as caixas de papelão antes de colocá-las na lixeira de reciclagem', 'Garrafas e latas vão na lixeira laranja', 'Lixo volumoso (armários, colchões): agende a coleta com a prefeitura'], place: 'Sala de lixo', from: '', to: '', allDay: true, link: 'toranut' },
    shiputz: { n: 'Reforma do apartamento', title: 'Obra em um apartamento', body: 'Prezados vizinhos, haverá obras de reforma no nosso apartamento.\nPedimos desculpas antecipadamente pelo barulho e pela poeira, e estamos fazendo tudo o que podemos para minimizá-los.', important: ['Obras barulhentas somente entre 08:00 e 17:00'], requests: ['Se o barulho estiver incomodando: fale conosco e encontraremos uma solução', 'O empreiteiro usará o elevador pela manhã'], extras: [{ l: 'dirah', v: '12, 3º andar' }, { l: 'Duração das obras', v: 'Cerca de três semanas' }], place: 'Apartamento 12', from: '08:00', to: '17:00', link: 'raash' },
    hadbara: { n: 'Dedetização', title: 'Dedetização no prédio', body: 'Na data indicada, será feita a dedetização na escada, na sala de lixo e no estacionamento.', important: ['Não deixe alimentos ou louças descobertos nas áreas comuns', 'Animais de estimação e crianças pequenas: mantenha-os longe da área durante a aplicação'], requests: ['Se você também quiser dedetização dentro do seu apartamento: entre em contato com a comissão do prédio com antecedência'], place: 'Áreas comuns', from: '10:00', to: '12:00', link: 'tizkoret' },
    bracha: { n: 'Mensagem de saudação aos moradores', title: 'Feliz feriado a todos os moradores do prédio!', body: 'A comissão do prédio deseja a todos os moradores um feliz feriado, boa saúde e um ano de muita boa vizinhança.', important: [], requests: [], place: '', from: '', to: '', allDay: true, style: 'chag', link: 'hazmana' },
    chofshi: { n: 'Aviso personalizado', title: 'Aviso para moradores', body: 'Escreva seu aviso aqui.\nVocê pode destacar palavras em vermelho usando asteriscos: *assim*.', important: [], requests: [], place: '', from: '', to: '', allDay: false, link: 'wa' }
  };
  var API = { fmtDate: fmtDate, fmtRange: fmtRange, fmtHeb: fmtHeb, fmtTime: fmtTime, hebDate: hebDate, gem: gem, markup: markup, lines: lines, parseFixed: parseFixed, waText: waText, b64e: b64e, b64d: b64d, tomorrow: tomorrow, TEMPLATES: TEMPLATES, LINKS: LK, esc: esc, iso: iso };
  if (typeof module !== 'undefined' && module.exports) { module.exports = API; }
  root.VaadLogic = API;
  if (typeof document === 'undefined' || !document.getElementById('vb-form')) return;

  // ---------- ממשק ----------
  var $ = function (id) { return document.getElementById(id); };
  var K = { profiles: 'vaad-profiles', active: 'vaad-active', draft: 'vaad-draft', msgs: 'vaad-msgs', lobby: 'vaad-lobby' };
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function uid() { return 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
  var FORMATS = {
    a4p: { r: 210 / 297, w: 210, page: 'A4 portrait', copies: 1 },
    a4l: { r: 297 / 210, w: 297, page: 'A4 landscape', copies: 1 },
    a5x2: { r: 210 / 148.5, w: 210, page: 'A4 portrait', copies: 2 },
    a3p: { r: 210 / 297, w: 297, page: 'A3 portrait', copies: 1 }
  };
  var STYLES = ['formal', 'warm', 'urgent', 'chag', 'bw'];

  var profiles = load(K.profiles, null);
  if (!profiles || !profiles.length) profiles = [{ id: uid(), name: 'Rua Harimon, 12', address: 'Beit Shemesh', entrance: '', committee: '', phone: '050-0000000', sign: 'A Comissão do Prédio', style: 'formal', fixedText: '', logo: '' }];
  var activeId = load(K.active, profiles[0].id);
  function prof() { return profiles.filter(function (p) { return p.id === activeId; })[0] || profiles[0]; }
  function defaultMsg() {
    var t = TEMPLATES.maim;
    return { id: '', tpl: 'maim', style: 'formal', fmt: 'a4p', size: 0, heb: true, credit: true, title: t.title, body: t.body, date: tomorrow(), dateEnd: '', allDay: false, from: t.from, to: t.to, place: t.place, important: t.important.join('\n'), requests: t.requests.join('\n'), extras: [], phone: '', qr: '', qrLabel: '' };
  }
  var m = load(K.draft, null) || defaultMsg();
  var d0 = defaultMsg(); Object.keys(d0).forEach(function (k) { if (m[k] === undefined) m[k] = d0[k]; });
  if (parseISO(m.date) && parseISO(m.date) < new Date(new Date().setHours(0, 0, 0, 0))) m.date = tomorrow();

  // קישור שיתוף: #s=...
  try {
    var hm = /[#&]s=([\w-]+)/.exec(location.hash);
    if (hm) {
      var sh = JSON.parse(b64d(hm[1]));
      if (sh.m) m = Object.assign(defaultMsg(), sh.m, { id: '' });
      if (sh.p) { var np = Object.assign({ logo: '' }, sh.p, { id: uid() }); profiles.push(np); activeId = np.id; }
      save(K.profiles, profiles); save(K.active, activeId);
      history.replaceState(null, '', location.pathname);
    }
  } catch (e) {}

  var form = $('vb-form'), view = $('vb-view'), sheet = $('vb-sheet'), pgStyle = $('vb-pg');
  document.body.appendChild(sheet);
  function persist() { save(K.draft, m); save(K.profiles, profiles); save(K.active, activeId); }
  function toolUsed(how) { if (window.toolUsed) window.toolUsed('vaad_bait', { how: how, tpl: m.tpl, style: m.style }); }

  // ---------- QR ----------
  var qrCache = {};
  function qrData(text) {
    if (!text || !window.QRCode) return '';
    if (qrCache[text]) return qrCache[text];
    try {
      var tmp = document.createElement('div');
      new window.QRCode(tmp, { text: text, width: 160, height: 160, correctLevel: window.QRCode.CorrectLevel.M });
      var c = tmp.querySelector('canvas'); if (c) { qrCache[text] = c.toDataURL('image/png'); return qrCache[text]; }
    } catch (e) {}
    return '';
  }

  // ---------- הדף המעוצב ----------
  function posterHTML(msg, p, now) {
    p = p || {};
    var date = fmtRange(msg.date, msg.dateEnd), heb = msg.heb !== false && msg.date ? fmtHeb(msg.date) : '', time = fmtTime(msg), imp = lines(msg.important), req = lines(msg.requests);
    var ex = parseFixed(p.fixedText).concat(msg.extras || []).filter(function (x) { return x && (x.l || x.v); });
    var bn = [p.name, p.address].filter(Boolean).join(' · '), bn2 = [p.entrance ? 'Entrada ' + p.entrance : '', p.committee ? 'Comissão: ' + p.committee : ''].filter(Boolean).join(' · ');
    var qr = msg.qr ? qrData(msg.qr) : '';
    var sign = [p.sign || 'A Comissão do Prédio', msg.phone || p.phone].filter(Boolean).map(esc).join(' · ');
    var pub = 'Publicado em ' + dm(now) + '.' + now.getFullYear();
    var h = '<div class="vp-band">Aviso urgente</div>';
    if (bn || p.logo) h += '<div class="vp-hd">' + (p.logo ? '<img class="vp-logo" alt="" src="' + esc(p.logo) + '">' : '') + '<div class="vp-bn"><b>' + esc(bn) + '</b>' + (bn2 ? '<span>' + esc(bn2) + '</span>' : '') + '</div></div>';
    h += '<h1 class="vp-t">' + markup(msg.title || 'Aviso para moradores') + '</h1>';
    if (date || time || msg.place) h += '<div class="vp-when">' + (date ? '<div class="vp-d">' + esc(date) + '</div>' : '') + (heb ? '<div class="vp-h">' + esc(heb) + '</div>' : '') + (time ? '<div class="vp-tm">' + esc(time) + '</div>' : '') + (msg.place ? '<div class="vp-pl">Local: ' + esc(msg.place) + '</div>' : '') + '</div>';
    h += '<div class="vp-cols' + (imp.length ? '' : ' one') + '"><div class="vp-c1">' + paras(msg.body);
    if (req.length) h += '<div class="vp-req"><h2>Pedidos</h2><ul>' + req.map(function (x) { return '<li>' + markup(x) + '</li>'; }).join('') + '</ul></div>';
    if (ex.length) h += '<dl class="vp-ex">' + ex.map(function (x) { return (x.l ? '<dt>' + esc(x.l) + '</dt>' : '') + '<dd>' + esc(x.v) + '</dd>'; }).join('') + '</dl>';
    h += '</div>';
    if (imp.length) h += '<div class="vp-c2"><div class="vp-imp"><div class="vp-ih"><span aria-hidden="true">⚠</span> Importante!</div><ul>' + imp.map(function (x) { return '<li>' + markup(x) + '</li>'; }).join('') + '</ul></div></div>';
    h += '</div><div class="vp-sign"><div class="vp-sg"><b>' + sign + '</b>' + (msg.qrLabel ? '<span>' + esc(msg.qrLabel) + '</span>' : '') + '</div>' + (qr ? '<img class="vp-qr" alt="QR code" src="' + qr + '">' : '') + '</div>';
    h += '<div class="vp-ft">' + esc(pub) + (msg.credit !== false ? ' · Feito de graça em hakelim.com' : '') + '</div>';
    return h;
  }
  function paras(t) { return lines(t).map(function (x) { return '<p>' + markup(x) + '</p>'; }).join(''); }
  function mount(el, msg, p, u, o) {
    o = o || {};
    var base = o.screen ? 9 / 16 : (o.r && o.r >= 1 ? 1 / o.r : 1);
    el.className = 'vp s-' + (STYLES.indexOf(msg.style) >= 0 ? msg.style : 'formal') + (base < 1 ? ' o-s' : '');
    el.style.setProperty('--u', u);
    el.innerHTML = posterHTML(msg, p, o.now || new Date());
    fit(el, base, msg.size || 0);
  }
  function fit(el, base, sz) {
    var hi = (base || 1) * 1.45 * Math.pow(1.12, sz || 0), lo = 0.2, k = hi;
    function over(x) { el.style.setProperty('--k', x); return el.scrollHeight > el.clientHeight + 1; }
    if (over(hi)) { for (var i = 0; i < 6; i++) { k = Math.sqrt(lo * hi); if (over(k)) hi = k; else lo = k; } k = lo; }
    k *= 0.97; el.style.setProperty('--k', k);
    return k;
  }
  var poster = document.createElement('div'); view.appendChild(poster);
  var scale = {};
  var draw = function () {
    var f = FORMATS[m.fmt] || FORMATS.a4p, w = view.clientWidth || 360, p = prof();
    var maxW = f.r >= 1 ? 760 : 520; w = Math.min(w, maxW);
    poster.style.width = w + 'px'; poster.style.height = Math.round(w / f.r) + 'px';
    mount(poster, m, p, (w / 100) + 'px', { r: f.r });
    // גיליון להדפסה (מוסתר על המסך)
    var u = (f.w / 100) + 'mm', html = '', i;
    for (i = 0; i < f.copies; i++) html += '<div class="vp-sh' + (f.copies > 1 && i === 0 ? ' cut' : '') + '" style="width:' + f.w + 'mm;height:' + Math.round(f.w / f.r * 100) / 100 + 'mm"><div class="vp s-' + m.style + (f.r >= 1 ? ' o-s' : '') + '" style="--u:' + u + ';--k:' + poster.style.getPropertyValue('--k') + '">' + poster.innerHTML + '</div></div>';
    sheet.innerHTML = html;
    pgStyle.textContent = '@page{size:' + f.page + ';margin:0}';
    renderCtx();
  }
  function renderCtx() {
    var t = TEMPLATES[m.tpl], l = t && LK[t.link];
    $('vb-ctx').innerHTML = l ? '<a class="vb-ctx-a" data-vb-rel="' + t.link + '" data-vb-from="context" href="' + l.href + '">💡 ' + esc(l.t) + ' ←</a>' : '';
  }

  // ---------- שדות ----------
  var FIELDS = ['title', 'body', 'date', 'dateEnd', 'from', 'to', 'place', 'important', 'requests', 'phone', 'qr', 'qrLabel'];
  var PF = ['name', 'address', 'entrance', 'committee', 'phone', 'sign', 'fixedText'];
  function fillForm() {
    FIELDS.forEach(function (k) { var e = form.elements['m-' + k]; if (e) e.value = m[k] || ''; });
    ['allDay', 'heb', 'credit'].forEach(function (k) { form.elements['m-' + k].checked = !!m[k]; });
    form.elements['m-style'].value = m.style; form.elements['m-fmt'].value = m.fmt; form.elements['m-size'].value = m.size || 0;
    var p = prof(); PF.forEach(function (k) { var e = form.elements['p-' + k]; if (e) e.value = p[k] || ''; });
    form.elements['p-style'].value = p.style || 'formal';
    $('vb-logo-st').textContent = p.logo ? 'Logo salva ✓' : 'Sem logo';
    var sel = form.elements['p-pick']; sel.innerHTML = profiles.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === activeId ? ' selected' : '') + '>' + esc(x.name || 'Prédio sem nome') + '</option>'; }).join('');
    $('vb-tpls').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-t') === m.tpl ? 'true' : 'false'); });
    drawExtras(); drawSaved(); updateTime();
  }
  function updateTime() { form.elements['m-from'].disabled = form.elements['m-to'].disabled = !!m.allDay; }
  function drawExtras() {
    $('vb-extras').innerHTML = (m.extras || []).map(function (x, i) { return '<div class="vb-ex-row"><input aria-label="Rótulo da linha ' + (i + 1) + '" data-ex="l" data-i="' + i + '" value="' + esc(x.l) + '" maxlength="30" placeholder="Rótulo (ex.: Andar)"><input aria-label="Valor da linha ' + (i + 1) + '" data-ex="v" data-i="' + i + '" value="' + esc(x.v) + '" maxlength="80" placeholder="Valor"><button type="button" class="btn btn-line btn-sm" data-ex-del="' + i + '" aria-label="Excluir linha ' + (i + 1) + '">✕</button></div>'; }).join('');
  }
  form.addEventListener('input', function (e) {
    var n = e.target.name || '';
    if (n.indexOf('m-') === 0) {
      var k = n.slice(2);
      if (e.target.type === 'checkbox') m[k] = e.target.checked; else if (k === 'size') m[k] = +e.target.value; else m[k] = e.target.value;
      if (k === 'allDay') updateTime();
    } else if (n.indexOf('p-') === 0 && n !== 'p-pick') {
      prof()[n.slice(2)] = e.target.value;
      if (n === 'p-name') form.elements['p-pick'].options[form.elements['p-pick'].selectedIndex].textContent = e.target.value || 'Prédio sem nome';
    } else if (e.target.hasAttribute('data-ex')) {
      m.extras[+e.target.getAttribute('data-i')][e.target.getAttribute('data-ex')] = e.target.value;
    }
    persist(); draw();
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'p-pick') { activeId = e.target.value; var p = prof(); if (p.style) m.style = p.style; persist(); fillForm(); draw(); }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  $('vb-extra-add').addEventListener('click', function () { m.extras = m.extras || []; m.extras.push({ l: '', v: '' }); drawExtras(); persist(); draw(); var r = $('vb-extras').querySelectorAll('.vb-ex-row'); if (r.length) r[r.length - 1].querySelector('input').focus(); });
  $('vb-extras').addEventListener('click', function (e) { var b = e.target.closest('[data-ex-del]'); if (!b) return; m.extras.splice(+b.getAttribute('data-ex-del'), 1); drawExtras(); persist(); draw(); });
  $('vb-tpls').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-t]'); if (!b) return;
    var t = TEMPLATES[b.getAttribute('data-t')]; if (!t) return;
    m.tpl = b.getAttribute('data-t'); m.title = t.title; m.body = t.body; m.important = t.important.join('\n'); m.requests = t.requests.join('\n'); m.place = t.place || '';
    m.allDay = !!t.allDay; m.from = t.from || ''; m.to = t.to || ''; m.extras = (t.extras || []).map(function (x) { return { l: x.l, v: x.v }; });
    if (t.style) m.style = t.style; else if (m.style === 'chag') m.style = prof().style || 'formal';
    m.id = ''; persist(); fillForm(); draw(); toolUsed('template');
  });
  $('vb-red').addEventListener('click', function () {
    var ta = form.elements['m-body'], a = ta.selectionStart, b = ta.selectionEnd;
    if (a === b) { ta.focus(); return; }
    var v = ta.value, sel = v.slice(a, b);
    ta.value = v.slice(0, a) + '*' + sel.replace(/\*/g, '') + '*' + v.slice(b); m.body = ta.value; persist(); draw(); ta.focus();
  });

  // ---------- פרופילי בניין ----------
  $('vb-p-new').addEventListener('click', function () { var p = { id: uid(), name: 'Novo prédio', address: '', entrance: '', committee: '', phone: '', sign: 'A Comissão do Prédio', style: 'formal', fixedText: '', logo: '' }; profiles.push(p); activeId = p.id; persist(); fillForm(); draw(); form.elements['p-name'].focus(); form.elements['p-name'].select(); });
  $('vb-p-del').addEventListener('click', function () { if (profiles.length < 2) { $('vb-p-msg').textContent = 'Deve permanecer pelo menos um prédio.'; return; } if (!confirm('Excluir o prédio "' + (prof().name || '') + '"?')) return; profiles = profiles.filter(function (x) { return x.id !== activeId; }); activeId = profiles[0].id; persist(); fillForm(); draw(); });
  $('vb-logo').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () {
      var im = new Image(); im.onload = function () {
        var s = Math.min(1, 240 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); prof().logo = c.toDataURL('image/png'); persist(); fillForm(); draw();
      }; im.src = r.result;
    }; r.readAsDataURL(f);
  });
  $('vb-logo-rm').addEventListener('click', function () { prof().logo = ''; persist(); fillForm(); draw(); });

  // ---------- הודעות שמורות ----------
  function msgs() { return load(K.msgs, []); }
  function drawSaved() {
    var l = msgs(), el = $('vb-saved');
    if (!l.length) { el.innerHTML = '<p class="vb-hint">Você ainda não salvou nenhum aviso. "Salvar aviso" mantém o aviso neste dispositivo para que você possa reabri-lo ou mostrar vários avisos na tela do hall.</p>'; return; }
    el.innerHTML = '<ul class="vb-sv">' + l.map(function (x) { return '<li><label class="vb-chk"><input type="checkbox" data-lb="' + esc(x.id) + '"' + (x.lobby ? ' checked' : '') + '> <span>' + esc(x.m.title || 'Sem título') + '</span></label><span class="vb-sv-b"><button type="button" class="btn btn-line btn-sm" data-sv="open" data-id="' + esc(x.id) + '">Abrir</button><button type="button" class="btn btn-line btn-sm" data-sv="dup" data-id="' + esc(x.id) + '">Duplicar</button><button type="button" class="btn btn-line btn-sm" data-sv="del" data-id="' + esc(x.id) + '">Excluir</button></span></li>'; }).join('') + '</ul><p class="vb-hint">Marque os avisos que devem aparecer na tela do hall (eles alternam automaticamente).</p>';
  }
  $('vb-save').addEventListener('click', function () {
    var l = msgs(), cur = JSON.parse(JSON.stringify(m)), ex = l.filter(function (x) { return x.id === m.id; })[0];
    if (ex) { ex.m = cur; ex.p = prof().id; } else { m.id = uid(); cur.id = m.id; l.unshift({ id: m.id, m: cur, p: prof().id, lobby: true }); }
    l = l.slice(0, 40);
    var ok = save(K.msgs, l); persist(); drawSaved(); $('vb-save-msg').textContent = ok ? 'Salvo ✓' : 'Não foi possível salvar (não há mais espaço no navegador)'; setTimeout(function () { $('vb-save-msg').textContent = ''; }, 2500); toolUsed('save');
  });
  $('vb-saved').addEventListener('click', function (e) {
    var b = e.target.closest('[data-sv]'); if (!b) return; var id = b.getAttribute('data-id'), l = msgs(), x = l.filter(function (y) { return y.id === id; })[0]; if (!x) return;
    if (b.getAttribute('data-sv') === 'open') { m = Object.assign(defaultMsg(), JSON.parse(JSON.stringify(x.m)), { id: x.id }); if (profiles.some(function (p) { return p.id === x.p; })) activeId = x.p; persist(); fillForm(); draw(); window.scrollTo({ top: form.offsetTop, behavior: 'smooth' }); }
    else if (b.getAttribute('data-sv') === 'dup') { var c = JSON.parse(JSON.stringify(x)); c.id = uid(); c.m.id = c.id; c.m.title = (c.m.title || '') + ' (cópia)'; l.unshift(c); save(K.msgs, l); drawSaved(); }
    else { save(K.msgs, l.filter(function (y) { return y.id !== id; })); if (m.id === id) m.id = ''; drawSaved(); }
  });
  $('vb-saved').addEventListener('change', function (e) { var id = e.target.getAttribute('data-lb'); if (!id) return; var l = msgs(); l.forEach(function (y) { if (y.id === id) y.lobby = e.target.checked; }); save(K.msgs, l); });

  // ---------- גיבוי ושיתוף ----------
  function download(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  $('vb-export').addEventListener('click', function () { download(new Blob([JSON.stringify({ v: 1, profiles: profiles, msgs: msgs() })], { type: 'application/json' }), 'vaad-bait-gibui.json'); toolUsed('export'); });
  $('vb-import').addEventListener('change', function () {
    var f = this.files && this.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function () { try { var d = JSON.parse(r.result); if (d.profiles && d.profiles.length) { d.profiles.forEach(function (p) { if (!profiles.some(function (q) { return q.id === p.id; })) profiles.push(p); }); } if (d.msgs) { var l = msgs(); d.msgs.forEach(function (x) { if (!l.some(function (y) { return y.id === x.id; })) l.push(x); }); save(K.msgs, l); } persist(); fillForm(); draw(); $('vb-p-msg').textContent = 'Backup carregado ✓'; } catch (e) { $('vb-p-msg').textContent = 'O arquivo não parece ser um backup desta ferramenta.'; } };
    r.readAsText(f);
  });
  $('vb-link').addEventListener('click', function () {
    var p = JSON.parse(JSON.stringify(prof())); delete p.logo; delete p.id;
    var url = location.origin + location.pathname + '#s=' + b64e(JSON.stringify({ p: p, m: Object.assign({}, m, { id: '' }) }));
    var done = function () { $('vb-link-msg').textContent = 'Link copiado ✓ (tudo fica guardado dentro do link, sem servidor)'; setTimeout(function () { $('vb-link-msg').textContent = ''; }, 4000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { prompt('Para copiar:', url); }); else prompt('Para copiar:', url);
    toolUsed('link'); after();
  });

  // ---------- פלטים ----------
  function after() { $('vb-after').hidden = false; }
  $('vb-print').addEventListener('click', function () { toolUsed('print'); after(); window.print(); });
  function blobOf(msg, p, w, screen) {
    return new Promise(function (res, rej) {
      if (!window.htmlToImage) { rej(new Error('lib')); return; }
      var f = FORMATS[msg.fmt] || FORMATS.a4p, h = screen ? Math.round(w * 9 / 16) : Math.round(w / f.r);
      var el = document.createElement('div'); el.style.cssText = 'position:relative;width:' + w + 'px;height:' + h + 'px';
      // html-to-image מעתיק את סגנון הצומת עצמו: ההזזה מחוץ למסך חייבת להיות על העוטף, אחרת התמונה יוצאת שקופה (שחורה בווטסאפ)
      var hold = document.createElement('div'); hold.style.cssText = 'position:fixed;left:-99999px;top:0'; hold.appendChild(el);
      document.body.appendChild(hold); mount(el, msg, p, (w / 100) + 'px', { screen: screen, r: f.r });
      var go = function () { window.htmlToImage.toBlob(el, { pixelRatio: 1, width: w, height: h }).then(function (b) { hold.remove(); res(b); }, function (e) { hold.remove(); rej(e); }); };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
    });
  }
  function btnBusy(b, t) { var o = b.innerHTML; b.textContent = t; b.disabled = true; return function (msg) { b.disabled = false; b.innerHTML = o; if (msg) { var s = $('vb-out-msg'); s.textContent = msg; setTimeout(function () { s.textContent = ''; }, 5000); } }; }
  $('vb-png').addEventListener('click', function () {
    var done = btnBusy(this, 'Preparando imagem…');
    blobOf(m, prof(), 1080, false).then(function (b) {
      var name = (m.title || 'Aviso para moradores') + '.png', f = new File([b], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {}); else download(b, name);
      toolUsed('image'); after(); done();
    }).catch(function () { done('Não consegui criar a imagem. Você pode imprimir e salvar como PDF.'); });
  });
  $('vb-png-hd').addEventListener('click', function () {
    var done = btnBusy(this, 'Preparando imagem…');
    blobOf(m, prof(), 1920, true).then(function (b) { download(b, (m.title || 'Aviso para moradores') + ' - tela 1920x1080.png'); toolUsed('image_hd'); after(); done('A imagem foi baixada. Você pode levá-la para a tela em um pen drive.'); }).catch(function () { done('Não consegui criar a imagem.'); });
  });
  $('vb-wa-text').addEventListener('click', function () {
    var t = waText(m, prof());
    var a = document.createElement('a'); a.href = 'https://wa.me/?text=' + encodeURIComponent(t); a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    toolUsed('wa_text'); after();
  });
  $('vb-copy').addEventListener('click', function () {
    var t = waText(m, prof()), b = this, o = b.textContent;
    var ok = function () { b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = o; }, 2000); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { prompt('Para copiar:', t); }); else prompt('Para copiar:', t);
    toolUsed('copy'); after();
  });
  $('vb-wa-img').addEventListener('click', function () { $('vb-png').click(); });

  // ---------- מסך לובי ----------
  var lobby = null;
  function lobbyList() {
    var l = msgs().filter(function (x) { return x.lobby; }).map(function (x) { return { m: Object.assign(defaultMsg(), x.m), p: profiles.filter(function (p) { return p.id === x.p; })[0] || prof() }; });
    if (!l.length) l = [{ m: m, p: prof() }];
    return l;
  }
  function openLobby() {
    var list = lobbyList(), idx = 0, secs = Math.max(5, Math.min(120, +form.elements['vb-secs'].value || 12));
    var ov = document.createElement('div'); ov.className = 'vb-lobby'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Visualização da tela do hall');
    ov.innerHTML = '<div class="vb-lb-stage"><div class="vp-box"></div></div><div class="vb-lb-clock" aria-hidden="true"></div><button type="button" class="vb-lb-x" aria-label="Sair da tela do hall">✕ Sair (Esc)</button>';
    document.body.appendChild(ov);
    var stage = ov.querySelector('.vb-lb-stage'), box = ov.querySelector('.vp-box'), clock = ov.querySelector('.vb-lb-clock'), timer, ct;
    function size() { var w = Math.min(window.innerWidth, window.innerHeight * 16 / 9); stage.style.width = w + 'px'; stage.style.height = Math.round(w * 9 / 16) + 'px'; return w; }
    function show() { var w = size(); box.style.width = w + 'px'; box.style.height = Math.round(w * 9 / 16) + 'px'; var it = list[idx % list.length]; mount(box, it.m, it.p, (w / 100) + 'px', { screen: true }); }
    function tick() { var n = new Date(); clock.innerHTML = '<b>' + pad(n.getHours()) + ':' + pad(n.getMinutes()) + '</b><span>' + esc(fmtDate(iso(n))) + '</span>'; }
    function close() { clearInterval(timer); clearInterval(ct); document.removeEventListener('keydown', key); window.removeEventListener('resize', show); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); ov.remove(); lobby = null; }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key); window.addEventListener('resize', show);
    ov.querySelector('.vb-lb-x').addEventListener('click', close);
    if (ov.requestFullscreen) ov.requestFullscreen().catch(function () {});
    show(); tick(); ct = setInterval(tick, 15000);
    if (list.length > 1) timer = setInterval(function () { idx++; show(); }, secs * 1000);
    lobby = { close: close, show: show }; ov.querySelector('.vb-lb-x').focus();
    toolUsed('lobby'); after();
  }
  $('vb-lobby').addEventListener('click', openLobby);
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && lobby) lobby.close(); });

  // ---------- מדידת קישורים לכלים נוספים ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-vb-rel]'); if (!a) return;
    if (window.kelimEv) window.kelimEv('vaad_rel_click', { tool: a.getAttribute('data-vb-rel'), from: a.getAttribute('data-vb-from') || 'block' });
  });

  // ---------- פתיחה ----------
  $('vb-tpls').innerHTML = Object.keys(TEMPLATES).map(function (k) { return '<button type="button" class="vb-chip" data-t="' + k + '" aria-pressed="false">' + esc(TEMPLATES[k].n) + '</button>'; }).join('');
  var raf = 0, drawn = false, drawNow = function () { drawn = true; draw0(); };
  var draw0 = draw;
  draw = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; drawNow(); }); };
  fillForm(); renderCtx();
  // התצוגה נמצאת מתחת לטופס: מציירים אותה רק כשמתקרבים אליה (חוסך עבודה בטעינה, במיוחד בטלפון)
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); if (!drawn) draw(); } }, { rootMargin: '700px 0px' });
    io.observe(view);
  } else drawNow();
  // גיבוי להדפסה בלי לגלול (Ctrl+P): מציירים גם אחרי כמה שניות של שקט
  setTimeout(function () { if (!drawn) draw(); }, 6000);
  window.addEventListener('resize', function () { if (drawn) draw(); });
  window.addEventListener('beforeprint', function () { if (!drawn) drawNow(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (drawn) draw(); });
  window.__vaad = { get m() { return m; }, get profiles() { return profiles; }, draw: draw, mount: mount, fit: fit };
})(typeof window !== 'undefined' ? window : globalThis);
