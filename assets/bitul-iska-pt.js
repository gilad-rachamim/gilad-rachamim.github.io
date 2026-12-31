// מכתב ביטול עסקה (/kelim/mismach/bitul-iska/) – מועד אחרון, דמי ביטול ומכתב, למנוע assets/mismach.js.
// חוק הגנת הצרכן, תשמ"א-1981, ס' 13ד (עסקה מתמשכת), 14ג (מכר מרחוק), 14ג1 (אזרח ותיק, אדם עם מוגבלות, עולה חדש),
// 14ה (דמי ביטול), 31א (פיצוי לדוגמה) ותקנות ביטול עסקה. נבדק 26.12.2026 (נבו, כל זכות). לא ייעוץ משפטי.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var f = $('md-form');
  if (!f) return;
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }
  function add(d, days, months) { var x = new Date(d); if (months) x.setMonth(x.getMonth() + months); x.setDate(x.getDate() + (days || 0)); return x; }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('pt-BR'); }
  var STORE2 = { cloth: 'Roupas, calçados ou joias (até ₪3.000)' };

  function calc(v) {
    var t = v.type || 'ongoing', price = parseFloat(v.price) || 0;
    var deal = pd(v.deal), got = pd(v.got), base = got && deal && got > deal ? got : deal;
    var prot = !!v.prot, defect = !!v.defect, now = new Date(); now.setHours(0, 0, 0, 0);
    var last = null, notes = [], fee = 0, stop = '';
    if (t === 'ongoing') {
      stop = v.how === 'mail' ? '6 dias úteis a partir da data de envio da carta registrada' : '3 dias úteis a partir da data do aviso';
      notes.push('Uma transação em andamento (assinatura, curso, telefonia) pode ser cancelada a qualquer momento. As cobranças param em até ' + stop + '.');
      notes.push('O pagamento antecipado de um período não utilizado é devolvido. Taxa de saída só se aplica se o contrato previr e ela for razoável, e contratos de telecomunicações a partir de agosto de 2011 não têm taxa de saída.');
    } else {
      if (t === 'store') {
        if (v.kind === 'cloth' && base) last = add(base, 2);
        else if (base) last = add(base, 14);
        notes.push(v.kind === 'cloth' ? 'Em loja: ' + STORE2.cloth + ' – dois dias.' : 'Em loja: eletrodomésticos, eletrônicos, móveis, relógios e produtos em embalagem lacrada – 14 dias.');
        notes.push('Para compras em loja, a devolução vale para produtos acima de ₪50 que não tenham sido danificados ou usados. Não há devolução de alimentos, suplementos, roupas íntimas ou itens sob encomenda.');
      } else {
        if (base) last = prot && v.talk ? add(base, 0, 4) : add(base, 14);
        notes.push(prot && v.talk ? 'Idoso, pessoa com deficiência ou novo imigrante, após uma conversa com a empresa: 4 meses para cancelar.' : '14 dias a partir do recebimento do produto ou do documento de informações, o que for mais tarde. Para serviço – 14 dias a partir da transação.');
        if (prot && !v.talk) notes.push('O prazo estendido de 4 meses para vendas à distância só se aplica se houve uma conversa (por telefone ou eletronicamente) com a empresa antes da transação.');
        if (v.travel) notes.push('Viagens, hotéis, eventos e entretenimento: você só pode cancelar se restarem pelo menos 7 dias que não sejam dias de descanso antes da data do serviço.');
      }
      if (!defect && price > 0) fee = Math.min(price * 0.05, 100);
    }
    var left = last ? Math.round((last - now) / 864e5) : null;
    return { t: t, price: price, last: last, left: left, fee: fee, notes: notes, defect: defect, prot: prot };
  }

  function result(r) {
    var box = $('pt-res'); if (!box) return;
    var h = '';
    if (r.t === 'ongoing') h += '<p class="pt-big">Você pode cancelar a qualquer momento</p>';
    else if (r.last) h += '<p class="pt-big ba-date">' + (r.left >= 0 ? 'Até ' + fmt(r.last) : 'O prazo terminou em ' + fmt(r.last)) + '</p><p class="pt-sub">' + (r.left > 1 ? 'Tempo restante: ' + r.left + ' dias' : r.left === 1 ? 'Falta 1 dia' : r.left === 0 ? 'Último dia!' : r.defect ? 'Com produto com defeito você tem direitos adicionais – não abra mão deles' : 'Verifique se a empresa tem uma política mais generosa') + '</p>';
    else h += '<p class="pt-sub">Digite a data da transação para saber seu prazo.</p>';
    if (r.t !== 'ongoing' && r.price) h += '<p class="pt-sub">' + (r.defect ? 'Cancelamento por defeito ou não conformidade: <b>sem taxa de cancelamento</b>.' : 'Taxa máxima de cancelamento: <b>₪' + money(r.fee) + '</b> (5% ou ₪100, o que for menor). Reembolso em até 14 dias.') + '</p>';
    h += '<ul>' + r.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_bitul_iska', file: 'Aviso de cancelamento de transação',
    build: function (v) {
      var r = calc(v); result(r);
      var mode = v.mode || 'cancel', biz = v.or('biz'), what = v.or('what'), B = [], W = [];
      B.push({ p: 'Data: ' + fmt(new Date()) });
      B.push({ p: 'Para: ' + biz + (v.to ? ', ' + v.to : '') });
      B.push({ p: 'De: ' + v.or('name') + ', documento de identidade nº ' + v.or('pid') + (v.phone ? ', telefone ' + v.phone : '') + (v.addr ? ', ' + v.addr : '') });
      var ref = (v.num ? ', número do cliente/pedido ' + v.num : '') + (v.deal ? ', datado de ' + fmt(pd(v.deal)) : '');
      var title = mode === 'cancel' ? 'Aviso de cancelamento de transação' : mode === 'remind' ? 'Lembrete e notificação antes de ação judicial' : 'Pedido de devolução de cobranças após o cancelamento';
      B.push({ p: 'Assunto: ' + title + ' – ' + what + ref });
      if (mode === 'cancel') {
        B.push({ p: (r.t === 'ongoing' ? 'Notifico que estou cancelando a transação em andamento ' : 'Notifico que estou cancelando a transação de compra de ') + what + (r.price ? ' por ₪' + money(r.price) : '') + ', nos termos da Lei de Proteção ao Consumidor, 5741-1981' + (r.t === 'ongoing' ? ' (Seção 13D).' : r.t === 'remote' ? ' (Seção 14C' + (r.prot && v.talk ? '1' : '') + ').' : ' e do Regulamento de Proteção ao Consumidor (Cancelamento de Transação).') });
        if (r.prot && r.t === 'remote' && v.talk) B.push({ p: 'Tenho direito a um prazo de cancelamento estendido como idoso, pessoa com deficiência ou novo imigrante, e apresentarei um certificado se for solicitado.' });
        if (r.defect) B.push({ p: 'O cancelamento se deve a defeito, não conformidade ou não entrega, por isso não devo pagar taxa de cancelamento.' });
        if (v.reason) B.push({ p: 'Motivo (que escolho informar): ' + v.reason });
        B.push({ p: 'Solicito que vocês:' });
        if (r.t === 'ongoing') {
          B.push({ n: 'Interrompam todas as cobranças em até ' + (v.how === 'mail' ? '6 dias úteis' : '3 dias úteis') + ' do recebimento deste aviso.' });
          B.push({ n: 'Devolvam qualquer valor pago antecipadamente referente ao período após o cancelamento.' });
        } else {
          B.push({ n: 'Cancelem a transação e devolvam meu pagamento em até 14 dias' + (r.defect ? ', sem qualquer desconto.' : (r.fee ? ', descontada uma taxa de cancelamento de ₪' + money(r.fee) + ' no máximo.' : '.')) });
          B.push({ n: 'Cancelem quaisquer cobranças futuras, inclusive parcelas no cartão de crédito.' });
        }
        B.push({ n: 'Enviem confirmação por escrito do cancelamento e da data em que ele passa a valer.' });
      } else if (mode === 'remind') {
        B.push({ p: 'Em ' + (fmt(pd(v.sent)) || '_______') + ' comuniquei que estava cancelando a transação, e até hoje não recebi o que me é devido.' });
        B.push({ p: 'Por favor, concluam o cancelamento e a devolução' + (r.price ? ' por ₪' + money(r.price - r.fee) : '') + ' em até 14 dias, e confirmem isso por escrito.' });
        B.push({ p: 'Se não receber resposta, considerarei entrar com uma ação, inclusive com pedido de indenização punitiva nos termos da Seção 31A da Lei de Proteção ao Consumidor.' });
      } else {
        B.push({ p: 'Cancelei a transação em ' + (fmt(pd(v.sent)) || '_______') + ', e mesmo assim fui cobrado em ₪' + (v.over || '_______') + '.' });
        B.push({ p: 'Por favor, devolvam o valor em até 14 dias, interrompam novas cobranças e confirmem isso por escrito.' });
        B.push({ p: 'Se a cobrança não for estornada, também pedirei à minha operadora de cartão de crédito ou ao banco que conteste a cobrança, e considerarei entrar com uma ação.' });
      }
      B.push({ p: 'Atenciosamente,' }); B.push({ p: v.or('name') });
      if (mode === 'cancel' && r.left !== null && r.left < 0 && r.t !== 'ongoing') W.push('Academia / plano de academia');
      W.push('Guarde a prova de envio: uma captura de tela, a confirmação por e-mail ou o comprovante de carta registrada. Esta é uma carta de modelo, não é aconselhamento jurídico.');
      return { title: title, blocks: B, warn: W };
    }
  };

  // מילוי מהיר לשירותים נפוצים
  var QUICK = {
    gym: ['ongoing', 'Matrícula em academia'], cell: ['ongoing', 'Plano de celular'], net: ['ongoing', 'Serviço de internet / TV'],
    app: ['ongoing', 'Assinatura de aplicativo ou serviço digital'], course: ['ongoing', 'Matrícula em aula / curso contínuo'], online: ['remote', 'Produto que comprei em um site'], phone: ['remote', 'Transação feita por telefone']
  };
  [].forEach.call(document.querySelectorAll('[data-quick]'), function (b) {
    b.addEventListener('click', function () {
      var q = QUICK[b.getAttribute('data-quick')];
      [].forEach.call(f.elements.type, function (r) { r.checked = r.value === q[0]; });
      f.elements.what.value = q[1]; toggles(); if (window.mdRender) window.mdRender();
      if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'quick' });
    });
  });
  var ics = $('ba-ics');
  if (ics) ics.addEventListener('click', function () {
    var p = function (n) { return ('0' + n).slice(-2); }, d = add(new Date(), 14);
    var day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//bitul-iska//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'RESUMO:Cancelamento de transação – verifique se o reembolso chegou e se não há mais cobranças', 'DESCRIPTION:https://hakelim.com/kelim/mismach/bitul-iska/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret-bitul.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'ics' });
  });
  function toggles() {
    var t = f.elements.type.value, m = f.elements.mode.value;
    [].forEach.call(f.querySelectorAll('[data-k]'), function (el) {
      el.hidden = !el.getAttribute('data-k').split(' ').some(function (k) { return k === t || k === m; });
    });
  }
  f.addEventListener('change', toggles); toggles();
})();
