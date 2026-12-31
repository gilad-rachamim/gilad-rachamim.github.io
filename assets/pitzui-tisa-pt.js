// מחשבון פיצוי על טיסה (/kelim/mismach/pitzui-tisa/) – זכאות, סכום ומכתב דרישה, למנוע assets/mismach.js.
// חוק שירותי תעופה (פיצוי וסיוע בשל ביטול טיסה או שינוי בתנאיה), תשע"ב-2012; תקנה אירופית 261/2004.
// נבדק 26.12.2026 (נבו, ספר החוקים, EUR-Lex). הסכומים מתעדכנים – לעדכן כאן בלבד. לא ייעוץ משפטי.
(function () {
  'use strict';
  var AMOUNT = { 1: 1530, 2: 2450, 3: 3670 };   // ₪ לנוסע, 2026
  var EUR = { 1: 250, 2: 400, 3: 600 };
  // [שם, קוד, רוחב, אורך, באיחוד האירופי (כולל איסלנד, נורווגיה, שווייץ)]
  var AP = [
    ['Tel Aviv', 'TLV', 32.01, 34.87, 0], ['Eilat (Ramon)', 'ETM', 29.73, 35.01, 0],
    ['Atenas', 'ATH', 37.94, 23.94, 1], ['Amsterdã', 'AMS', 52.31, 4.76, 1], ['Istambul', 'IST', 41.26, 28.74, 0],
    ['Budapeste', 'BUD', 47.44, 19.26, 1], ['Bucareste', 'OTP', 44.57, 26.09, 1], ['Berlim', 'BER', 52.37, 13.50, 1],
    ['Barcelona', 'BCN', 41.30, 2.08, 1], ['Batumi', 'BUS', 41.61, 41.60, 0], ['Bangkok', 'BKK', 13.69, 100.75, 0],
    ['Bruxelas', 'BRU', 50.90, 4.48, 1], ['Dubai', 'DXB', 25.25, 55.36, 0], ['Viena', 'VIE', 48.11, 16.57, 1],
    ['Varna', 'VAR', 43.23, 27.83, 1], ['Varsóvia', 'WAW', 52.17, 20.97, 1], ['Veneza', 'VCE', 45.51, 12.35, 1],
    ['Zanzibar', 'ZNZ', -6.22, 39.22, 0], ['Genebra', 'GVA', 46.24, 6.11, 1], ['Tóquio', 'NRT', 35.77, 140.39, 0],
    ['Tbilisi', 'TBS', 41.67, 44.95, 0], ['Lisboa', 'LIS', 38.77, -9.13, 1], ['Londres', 'LHR', 51.47, -0.45, 0],
    ['Larnaca', 'LCA', 34.88, 33.62, 1], ['Madri', 'MAD', 40.47, -3.56, 1], ['Milão', 'MXP', 45.63, 8.72, 1],
    ['Munique', 'MUC', 48.35, 11.79, 1], ['Moscou', 'SVO', 55.97, 37.41, 0], ['Nova York', 'JFK', 40.64, -73.78, 0],
    ['Newark', 'EWR', 40.69, -74.17, 0], ['Miami', 'MIA', 25.79, -80.29, 0], ['Los Angeles', 'LAX', 33.94, -118.41, 0],
    ['Toronto', 'YYZ', 43.68, -79.63, 0], ['Sófia', 'SOF', 42.70, 23.41, 1], ['Pafos', 'PFO', 34.72, 32.49, 1],
    ['Praga', 'PRG', 50.10, 14.26, 1], ['Paris', 'CDG', 49.01, 2.55, 1], ['Frankfurt', 'FRA', 50.03, 8.57, 1],
    ['Podgorica', 'TGD', 42.36, 19.25, 0], ['Cracóvia', 'KRK', 50.08, 19.79, 1], ['Rodes', 'RHO', 36.41, 28.09, 1],
    ['Roma', 'FCO', 41.80, 12.25, 1], ['Creta (Heraklion)', 'HER', 35.34, 25.18, 1], ['Salônica', 'SKG', 40.52, 22.97, 1],
    ['Zurique', 'ZRH', 47.46, 8.55, 1], ['Chisinau', 'RMO', 46.93, 28.93, 0], ['Koh Samui', 'USM', 9.55, 100.06, 0],
    ['Hong Kong', 'HKG', 22.31, 113.91, 0], ['Délhi', 'DEL', 28.56, 77.10, 0], ['Adis Abeba', 'ADD', 8.98, 38.80, 0],
    ['Nápoles', 'NAP', 40.88, 14.29, 1], ['Marselha', 'MRS', 43.44, 5.22, 1], ['Copenhague', 'CPH', 55.62, 12.66, 1]
  ];
  var WAR = [['2023-10-07', '2023-11-30'], ['2024-04-12', '2024-04-18'], ['2024-08-03', '2024-08-08'], ['2024-10-01', '2024-10-05']];
  var WAR3 = ['2023-12-01', '2024-02-29'];   // אין פיצוי אם ההודעה ניתנה 3 ימים מראש או יותר
  var $ = function (id) { return document.getElementById(id); };
  var f = $('md-form');
  if (!f) return;
  var from = f.elements.from, to = f.elements.to;
  AP.forEach(function (a, i) {
    from.add(new Option(a[0] + ' (' + a[1] + ')', i)); to.add(new Option(a[0] + ' (' + a[1] + ')', i));
  });
  from.value = '0'; to.value = '23';

  function km(a, b) {
    var r = Math.PI / 180, x = Math.sin((b[2] - a[2]) * r / 2), y = Math.sin((b[3] - a[3]) * r / 2);
    var h = x * x + Math.cos(a[2] * r) * Math.cos(b[2] * r) * y * y;
    return Math.round(12742 * Math.asin(Math.sqrt(h)));
  }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function money(n) { return Math.round(n).toLocaleString('pt-BR'); }
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }

  // מחזיר את כל מה שנגזר מהשאלון
  function calc(v) {
    var A = AP[+v.from] || AP[0], B = AP[+v.to] || AP[23];
    var d = km(A, B), band = d <= 2000 ? 1 : d <= 4500 ? 2 : 3;
    var kind = v.kind || 'delay', h = num(v.hours), notice = num(v.notice), alt = v.alt === 'yes';
    var arr = num(v.arr), early = num(v.early);
    var pax = Math.max(1, Math.min(20, Math.round(num(v.pax) || 1)));
    var comp = false, half = false, rights = [], why = [], warn = [];
    var assist = 'Serviços de assistência: alimentação e bebidas, duas ligações telefônicas e um e-mail ou fax, e hotel com transporte quando for necessário pernoitar';
    if (kind === 'delay') {
      if (h >= 2) rights.push(assist);
      if (h >= 5) rights.push('Escolha entre reembolso total e um bilhete de voo alternativo');
      if (h >= 8) { comp = true; why.push('Um atraso de 8 horas ou mais é considerado juridicamente um cancelamento de voo'); }
      else if (h >= 2) why.push('Com até 8 horas de atraso não há compensação monetária fixa, mas você tem outros direitos');
      else why.push('Um atraso de menos de duas horas não gera direitos pela lei');
    } else if (kind === 'cancel') {
      rights.push(assist, 'Escolha entre reembolso total e um bilhete de voo alternativo');
      comp = true;
      if (notice >= 14) { comp = false; why.push('Você foi avisado com 14 dias ou mais de antecedência – sem compensação monetária'); }
      else if (alt && notice >= 7 && early <= 2 && arr <= 4) { comp = false; why.push('Aviso de 7 a 14 dias, com voo alternativo que parte até duas horas antes e chega até 4 horas depois – sem compensação'); }
      else if (alt && notice < 7 && early <= 1 && arr <= 2) { comp = false; why.push('Aviso de menos de 7 dias, com voo alternativo que parte até uma hora antes e chega até duas horas depois – sem compensação'); }
      else why.push('Cancelamento com menos de 14 dias de antecedência');
      if (comp && alt && arr <= [0, 2, 3, 4][band]) { half = true; why.push('O voo alternativo chegou com no máximo ' + [0, 2, 3, 4][band] + ' horas de atraso – a compensação pode ser reduzida em 50%'); }
    } else if (kind === 'advance') {
      if (early >= 5) rights.push('Escolha entre reembolso total e um bilhete de voo alternativo');
      if (early > 8) { comp = true; why.push('Antecipar um voo em mais de 8 horas também dá direito a compensação'); }
      else why.push(early >= 5 ? 'Antecipar um voo em 5 a 8 horas dá direito a reembolso ou voo alternativo, sem compensação' : 'Antecipar um voo em menos de 5 horas não gera direitos pela lei');
    } else {
      rights.push(assist, 'Escolha entre reembolso total e um bilhete de voo alternativo');
      comp = true; why.push('Recusa de embarque (por exemplo, por overbooking) dá direito a compensação');
    }
    var date = v.date || '', cancelLike = kind === 'cancel' || kind === 'advance';
    if (comp && cancelLike && date) {
      var hit = WAR.some(function (r) { return date >= r[0] && date <= r[1]; });
      if (hit) { comp = false; why.push('Nesta data a lei cancelou a compensação monetária por causa da guerra (o reembolso ou voo alternativo ainda se aplica)'); }
      else if (date >= WAR3[0] && date <= WAR3[1] && notice >= 3) { comp = false; why.push('Entre 1º de dezembro de 2023 e 29 de fevereiro de 2024 não há compensação se o aviso foi dado com 3 dias ou mais de antecedência'); }
    }
    var kelavi = date >= '2025-06-13' && date <= '2025-06-24';
    if (kelavi) warn.push('Nas datas da Operação Am Kelavi (Leão Nascente) pode não haver compensação monetária: as companhias aéreas pediram isenção retroativa, e o tema chegou à Suprema Corte de Justiça. Verifique a situação atual antes de pedir compensação.');
    if (v.security) warn.push('Cancelamento por combates ou fechamento do espaço aéreo (por exemplo, Operação Am Kelavi (Leão Nascente) em junho de 2025 ou Operação Leão Rugidor em 2026): a companhia provavelmente alegará circunstâncias excepcionais, e os tribunais decidem caso a caso. Você tem direito a reembolso ou voo alternativo em qualquer caso.');
    if (v.special) warn.push('A companhia alega circunstâncias excepcionais: ela precisa provar que estavam fora do seu controle e que não poderia ter evitado o cancelamento. Uma falha técnica comum geralmente não basta – peça os detalhes por escrito.');
    if (v.free) { comp = false; rights = []; why = ['Bilhete gratuito ou tarifa não oferecida ao público – a lei não se aplica (bilhetes de programa de milhagem estão incluídos)']; }
    var each = comp ? AMOUNT[band] * (half ? 0.5 : 1) : 0;
    // אירופה: יציאה מנמל באיחוד, או נחיתה באיחוד בחברה אירופית
    var euOn = !v.free && (A[4] === 1 || (B[4] === 1 && !!v.eucarrier));
    var eb = d <= 1500 ? 1 : (d <= 3500 || (A[4] && B[4])) ? 2 : 3, euEach = 0;
    if (euOn && !v.special && !v.security) {
      if (kind === 'denied') euEach = EUR[eb];
      else if (kind === 'cancel' && notice < 14 && !(alt && notice >= 7 && early <= 2 && arr < 4) && !(alt && notice < 7 && early <= 1 && arr < 2)) euEach = EUR[eb] * (alt && arr <= [0, 2, 3, 4][eb] ? 0.5 : 1);
      else if (kind === 'delay') { var lh = num(v.arrdelay) || h; if (lh >= 3) euEach = EUR[eb] * (eb === 3 && lh < 4 ? 0.5 : 1); }
    }
    var dd = pd(date), limit = dd ? new Date(dd.getFullYear() + 4, dd.getMonth(), dd.getDate()) : null;
    return { A: A, B: B, km: d, band: band, comp: comp, half: half, each: each, total: each * pax, pax: pax, rights: rights, why: why, warn: warn, euOn: euOn, euEach: euEach, limit: limit, kind: kind };
  }

  var WHAT = { delay: 'Atraso de voo', cancel: 'Cancelamento de voo', advance: 'Voo antecipado', denied: 'Recusa de embarque' };
  var WHAT_EN = { delay: 'delay', cancel: 'cancellation', advance: 'early rescheduling', denied: 'denied boarding' };

  function result(r) {
    var box = $('pt-res');
    if (!box) return;
    var h = '<p class="pt-big">' + (r.total ? '₪' + money(r.total) : r.rights.length ? 'Sem compensação monetária, mas você tem direitos' : 'Aparentemente não elegível') + '</p>';
    if (r.total) h += '<p class="pt-sub">Aparentemente, com base no que você informou: ₪' + money(r.each) + ' por passageiro × ' + r.pax + (r.half ? ' (após redução de 50%)' : '') + '</p>';
    h += '<p class="pt-sub">Distância: ' + money(r.km) + ' km em linha reta (' + r.A[0] + ' ← ' + r.B[0] + ')</p><ul>';
    r.why.concat(r.rights.map(function (x) { return '✔ ' + x; })).forEach(function (x) { h += '<li>' + x + '</li>'; });
    h += '</ul>';
    if (r.total) h += '<p class="pt-keep">Envie você mesmo: você fica com tudo, ₪' + money(r.total) + '. Por meio de uma empresa de reclamações com taxa de 25% + IVA: cerca de ₪' + money(r.total * (1 - 0.25 * 1.18)) + '. Com 35%: cerca de ₪' + money(r.total * 0.65) + '.</p>';
    if (r.euOn) h += '<p class="pt-eu">🇪🇺 <b>A legislação europeia (EU261) também pode se aplicar.</b> ' + (r.euEach ? 'Por ela, aparentemente: ' + money(r.euEach) + ' euros por passageiro, ' + money(r.euEach * r.pax) + ' euros no total. ' : 'Com base nos detalhes, não há compensação monetária por ela. ') + 'Não é possível receber duas vezes pelo mesmo voo: escolha o caminho mais vantajoso.</p>';
    if (r.limit) h += '<p class="pt-sub">Último prazo para entrar com ação pela lei israelense (4 anos): ' + fmt(r.limit) + (r.limit < new Date() ? ' – já passou' : '') + '</p>';
    r.warn.forEach(function (x) { h += '<p class="pt-warn">⚠️ ' + x + '</p>'; });
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_pitzui_tisa', file: 'Pedido de compensação por voo',
    build: function (v) {
      var r = calc(v); result(r);
      var B = [], W = [];
      var names = v.or('name'), air = v.or('airline'), flight = v.or('flight'), date = fmt(pd(v.date)) || '_______';
      if (v.en) {
        var eur = r.euEach ? 'EUR ' + r.euEach + ' per passenger under Regulation (EC) 261/2004' : 'ILS ' + money(r.each) + ' per passenger under the Israeli Aviation Services Law, 2012';
        B.push({ p: 'To: ' + air + ', Customer Relations' });
        B.push({ p: 'From: ' + names });
        B.push({ p: 'Re: Flight ' + flight + ', ' + date + ', ' + r.A[1] + ' to ' + r.B[1] + ' – ' + WHAT_EN[r.kind] + (v.ref ? ', booking ' + v.ref : '') });
        B.push({ p: 'I held a confirmed reservation on the flight above, which was affected by ' + WHAT_EN[r.kind] + '.' });
        if (r.each || r.euEach) B.push({ p: 'I request compensation of ' + eur + ', for ' + r.pax + ' passenger(s).' });
        B.push({ p: 'I also request reimbursement of any reasonable expenses caused by the disruption (receipts available), and a written explanation of the cause.' });
        B.push({ p: 'Please reply and pay within ' + (r.euEach ? '30' : '45') + ' days. If I receive no satisfactory answer I will consider further action before the competent authority or court.' });
        B.push({ p: 'Sincerely,' }); B.push({ p: names });
      } else {
        B.push({ p: 'Data: ' + fmt(new Date()) });
        B.push({ p: 'Para: ' + air + ', Atendimento ao Cliente' });
        B.push({ p: 'De: ' + names + (v.pid ? ', documento de identidade nº ' + v.pid : '') });
        B.push({ p: 'Assunto: ' + (v.second ? 'Lembrete antes de entrar com a reclamação – ' : 'Pedido de compensação e direitos do passageiro – ') + WHAT[r.kind] + ', voo ' + flight + ' em ' + date + (v.ref ? ', reserva ' + v.ref : ''), c: false });
        B.push({ p: 'Eu tinha uma reserva confirmada no voo ' + flight + ' de ' + r.A[0] + ' para ' + r.B[0] + ' em ' + date + '. ' + { delay: 'O voo decolou com atraso de cerca de ' + num(v.hours) + ' horas.', cancel: 'O voo foi cancelado' + (num(v.notice) ? ', e fui avisado ' + num(v.notice) + ' dias antes da data prevista.' : ', sem aviso prévio.'), advance: 'O voo foi antecipado em cerca de ' + num(v.early) + ' horas.', denied: 'Não me permitiram embarcar no voo.' }[r.kind] });
        var log = readLog();
        if (v.withlog && log.length) { B.push({ h: 'O que aconteceu, em ordem' }); log.forEach(function (x) { B.push({ sub: x.t + ' – ' + x.n }); }); }
        B.push({ p: 'Com base na Lei israelense de Serviços de Aviação (Compensação e Assistência por Cancelamento de Voo ou Alteração de Condições), 5772-2012, solicito:' });
        if (r.total) B.push({ n: 'Compensação monetária de ₪' + money(r.each) + ' por passageiro, ₪' + money(r.total) + ' para ' + r.pax + ' passageiros.' });
        r.rights.forEach(function (x) { B.push({ n: x + ' (ou reembolso das despesas que paguei no lugar deles, conforme recibos).' }); });
        B.push({ n: 'Uma explicação por escrito do motivo da alteração do voo.' });
        if (v.second) B.push({ p: 'Já entrei em contato com vocês e não recebi uma resposta completa. Se não receber o pagamento em 14 dias, considerarei entrar com ação, incluindo um pedido de danos exemplares conforme a seção 11 da lei.' });
        else B.push({ p: 'Pela lei, a compensação deve ser paga em até 45 dias a partir do pedido por escrito. Por favor, confirme o recebimento desta carta.' });
        B.push({ p: 'Atenciosamente,' }); B.push({ p: names + (v.phone ? ', ' + v.phone : '') });
      }
      if (!r.total && !r.euEach) W.push('Com base no que você informou, aparentemente não há compensação monetária. A carta ainda solicita seus outros direitos – verifique se ela lhe serve.');
      W.push('Esta carta é um rascunho seu e não é aconselhamento jurídico. Guarde seus cartões de embarque, mensagens e recibos.');
      return { title: v.en ? 'Flight compensation claim' : (v.second ? 'Lembrete antes de uma ação' : 'Pedido de compensação por voo'), blocks: B, warn: W };
    }
  };

  // ---------- מצב שדה תעופה: שעון איחור ויומן ראיות (נשמר במכשיר בלבד) ----------
  var KEY = 'hk-pitzui-tisa';
  function store() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function readLog() { return store().log || []; }
  function paintLog() {
    var ul = $('pt-log'); if (!ul) return;
    ul.textContent = '';
    readLog().forEach(function (x, i) {
      var li = document.createElement('li'), s = document.createElement('span'), b = document.createElement('button');
      s.textContent = x.t + ' – ' + x.n; b.type = 'button'; b.textContent = 'Excluir'; b.className = 'pt-del';
      b.setAttribute('aria-label', 'Excluir linha ' + x.t);
      b.onclick = function () { var o = store(); o.log.splice(i, 1); save(o); paintLog(); if (window.mdRender) window.mdRender(); };
      li.appendChild(s); li.appendChild(b); ul.appendChild(li);
    });
  }
  function tick() {
    var el = $('pt-clock'), start = $('pt-sched'); if (!el || !start) return;
    var t = start.value ? new Date(start.value) : null;
    if (!t || isNaN(t)) { el.textContent = 'Informe quando o voo deveria ter decolado, e o relógio começará a contar.'; return; }
    var ms = Date.now() - t.getTime();
    if (ms < 0) { el.textContent = 'O voo ainda não deveria ter decolado.'; return; }
    var h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60;
    el.textContent = 'Atraso: ' + h + ' horas e ' + m + ' minutos. ' + (h >= 8 ? 'Já se passaram 8 horas: isso conta como cancelamento, e a compensação aparentemente também é devida.' : h >= 5 ? 'Já se passaram 5 horas: você pode pedir reembolso ou voo alternativo.' : h >= 2 ? 'Já se passaram 2 horas: peça no balcão alimentação, bebidas e serviços de comunicação.' : 'Outra ' + (120 - Math.floor(ms / 6e4)) + ' minutos até que seus direitos comecem.');
  }
  var sc = $('pt-sched');
  if (sc) { sc.value = store().sched || ''; sc.addEventListener('input', function () { var o = store(); o.sched = sc.value; save(o); tick(); }); }
  var add = $('pt-add');
  if (add) add.addEventListener('click', function () {
    var i = $('pt-note'), n = i.value.trim(); if (!n) { i.focus(); return; }
    var o = store(), d = new Date();
    o.log = (o.log || []).concat({ t: fmt(d) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2), n: n });
    save(o); i.value = ''; paintLog(); if (window.mdRender) window.mdRender();
    if (window.toolUsed) window.toolUsed('pitzui_tisa', { how: 'add' });
  });
  var ics = $('pt-ics');
  if (ics) ics.addEventListener('click', function () {
    var d = new Date(Date.now() + 45 * 864e5), p = function (n) { return ('0' + n).slice(-2); };
    var day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//pitzui-tisa//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'RESUMO:Indenização por voo – 45 dias se passaram, verifique o pagamento e envie um lembrete', 'DESCRIPTION:https://hakelim.com/kelim/mismach/pitzui-tisa/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret-tisa.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    if (window.toolUsed) window.toolUsed('pitzui_tisa', { how: 'ics' });
  });
  function toggles() {
    var k = f.elements.kind.value;
    [].forEach.call(f.querySelectorAll('[data-k]'), function (el) { el.hidden = el.getAttribute('data-k').split(' ').indexOf(k) < 0; });
  }
  f.addEventListener('change', toggles); toggles(); paintLog(); tick(); setInterval(tick, 30000);
})();
