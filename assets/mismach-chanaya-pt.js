// ערעור על דוח חניה (/kelim/mismach/irur-chanaya/) – בקשה לביטול דוח חניה לפי עילה, למנוע assets/mismach.js.
// מועדים לפי חוק סדר הדין הפלילי, ס' 229: בקשה לביטול – 30 יום מיום ההמצאה (90 יום כשטוענים שאחר החנה);
// בקשה להישפט – 90 יום, או 30 יום מקבלת החלטת התובע. נבדק 4.12.2026 (ויקיטקסט + עיריית תל אביב). לא ייעוץ משפטי.
(function () {
  'use strict';
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  function d2(s) { var d = pd(s); return d ? fmt(d) : ''; }
  function add(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  var WHY = {
    paid: function (v) { return ['No momento da multa, o estacionamento já havia sido pago: ' + v.or('detail') + '.', 'Portanto, não houve infração, e solicito o cancelamento da multa. A confirmação do pagamento está anexada.']; },
    sign: function (v) { return ['Não havia placa ou sinalização clara no local proibindo o estacionamento: ' + v.or('detail') + '.', 'Um motorista razoável não poderia saber que o estacionamento era proibido, por isso solicito o cancelamento da multa. Fotos do local estão anexadas.']; },
    notme: function (v) { return ['No momento da multa, não fui eu quem estacionou o carro. O carro estava sendo usado por: ' + v.or('drv_name') + ', documento de identidade nº ' + v.or('drv_id') + ', residente em ' + v.or('drv_addr') + '.', 'Solicito que a multa seja transferida para o nome dessa pessoa e cancelada em relação a mim.' + (v.detail ? ' ' + v.detail : '')]; },
    disabled: function (v) { return ['Havia no carro uma credencial válida de estacionamento para deficiente, número ' + v.or('detail', '_______') + ', e o estacionamento era para atender às necessidades da pessoa com deficiência.', 'Portanto, solicito o cancelamento da multa. Uma cópia da credencial está anexada.']; },
    emergency: function (v) { return ['Estacionei por causa de uma emergência: ' + v.or('detail') + '.', 'Nessas circunstâncias, solicito o cancelamento da multa ou, pelo menos, sua conversão em advertência. Os documentos estão anexados.']; },
    error: function (v) { return ['A multa contém um erro material: ' + v.or('detail') + '.', 'Por causa desse erro, solicito o cancelamento da multa.']; }
  };
  window.MD_TPL = {
    tool: 'mismach_chanaya', file: 'Solicitação de cancelamento de multa de estacionamento',
    build: function (v) {
      var g = v.ground || 'paid', city = v.city === 'Outra' ? v.or('city_other') : v.or('city'), B = [], W = [];
      B.push({ p: 'Data: ' + (d2(v.sign_date) || '_______') });
      B.push({ p: 'Para: Promotor Municipal / Departamento de Multas de Estacionamento, Município de ' + city });
      B.push({ p: 'De: ' + v.or('name') + ', documento de identidade nº ' + v.or('id') + ', ' + v.or('addr') + (v.phone ? ', telefone ' + v.phone : '') + (v.email ? ', ' + v.email : '') });
      B.push({ h: 'Assunto: Solicitação de cancelamento da multa de estacionamento número ' + v.or('num') + ', veículo número ' + v.or('plate') + ', datado de ' + (d2(v.rdate) || '_______') });
      B.push({ n: 'Recebi a multa acima em ' + (d2(v.got) || '_______') + '. Com base na Seção 229 da Lei de Processo Penal, solicito seu cancelamento pelos seguintes motivos.' });
      WHY[g](v).forEach(function (x) { B.push({ n: x }); });
      if (v.att) B.push({ n: 'Anexos: ' + v.att + '.' });
      B.push({ n: 'Caso a solicitação não seja aceita, envie-me uma decisão fundamentada por escrito, e reservo o direito de solicitar uma audiência judicial.' });
      B.push({ p: 'Atenciosamente,' });
      B.push({ sig: [['Assinatura', v.name]] });
      var got = pd(v.got);
      if (got) {
        var cancel = add(got, g === 'notme' ? 90 : 30), trial = add(got, 90), today = new Date(); today.setHours(0, 0, 0, 0);
        W.push('📅 Prazo para envio da solicitação de cancelamento: ' + fmt(cancel) + (g === 'notme' ? ' (90 dias – quando se alega que outra pessoa estacionou)' : ' (30 dias a partir do recebimento da multa)') + (cancel < today ? ' – o prazo já passou! Você só pode pedir que um pedido fora do prazo seja considerado se o atraso estiver fora do seu controle, e anexar uma explicação.' : '.'));
        W.push('📅 Pedido de audiência judicial (em vez de pagar): até ' + fmt(trial) + ', ou em até 30 dias após o recebimento da resposta do promotor, caso o pedido tenha sido negado.');
      } else W.push('📅 Informe a data em que você recebeu a multa para ver os prazos: solicitação de cancelamento – 30 dias, pedido de audiência judicial – 90 dias.');
      W.push('Pagar a multa é considerado um reconhecimento. Se você estiver recorrendo, não pague antes de receber uma resposta. Se o pedido for negado, aplicam-se multas por atraso como se nunca tivesse sido enviado.');
      if (g === 'notme') W.push('Se você alegar que outra pessoa estacionou, precisará dos dados completos dela – nome, número de documento e endereço.');
      return { title: 'Solicitação de cancelamento de multa de estacionamento', blocks: B, warn: W };
    }
  };
})();
