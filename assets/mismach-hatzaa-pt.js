// הצעת מחיר (/kelim/mismach/hatzaat-mechir/) – תבנית למנוע assets/mismach.js (עם בלוק טבלה {rows}).
// מע"מ 18% (מ-1.1.2025, כל זכות – נבדק 4.12.2026). עוסק פטור – בלי מע"מ. הכול בדפדפן.
(function () {
  'use strict';
  var VAT = 0.18;
  function d2(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? +m[3] + '.' + +m[2] + '.' + m[1] : ''; }
  function num(x) { var n = parseFloat(String(x || '').replace(/[,\s₪]/g, '')); return isFinite(n) ? n : 0; }
  function nis(n) { return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₪'; }
  function addDays(s, k) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return ''; var d = new Date(+m[1], +m[2] - 1, +m[3] + k); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  window.MD_TPL = {
    tool: 'mismach_hatzaa', file: 'Orçamento',
    build: function (v) {
      var B = [], W = [], rows = [['#', 'Descrição', 'Quantidade', 'Preço unitário', 'Total']], sum = 0, k = 0;
      for (var i = 1; i <= 8; i++) {
        var d = v['it' + i], q = num(v['q' + i]) || (d ? 1 : 0), p = num(v['p' + i]);
        if (!d && !p) continue;
        k++; var t = q * p; sum += t;
        rows.push([String(k), d || '—', String(q), nis(p), nis(t)]);
      }
      var biz = v.or('biz'), exempt = v.vat === 'exempt', incl = v.vat === 'incl';
      B.push({ p: biz + (v.biz_id ? ' · ' + (exempt ? 'Osek patur' : 'Osek murshe (contribuinte do IVA) / nº da empresa') + ' ' + v.biz_id : '') + (v.biz_contact ? ' · ' + v.biz_contact : ''), c: 1 });
      B.push({ p: 'Data: ' + (d2(v.date) || '_______') + (v.qnum ? ' · Número do orçamento ' + v.qnum : '') });
      B.push({ p: 'Para: ' + v.or('client') + (v.client_info ? ', ' + v.client_info : '') });
      if (v.subject) B.push({ h: 'Assunto: ' + v.subject });
      if (k) B.push({ rows: rows }); else W.push('Ainda não há itens no orçamento – adicione uma descrição e um preço.');
      var disc = num(v.disc), after = sum * (1 - Math.min(disc, 100) / 100);
      if (disc) B.push({ p: 'Valor antes do desconto: ' + nis(sum) + ' · Desconto ' + disc + '%: −' + nis(sum - after) });
      if (exempt) B.push({ p: 'Total a pagar: ' + nis(after) + ' (contribuinte isento – sem IVA cobrado)' });
      else if (incl) B.push({ p: 'Total a pagar: ' + nis(after) + ' (incluindo IVA de 18%: ' + nis(after - after / (1 + VAT)) + ')' });
      else { B.push({ p: 'Total antes do IVA: ' + nis(after) }); B.push({ p: 'IVA de 18%: ' + nis(after * VAT) }); B.push({ p: 'Total a pagar: ' + nis(after * (1 + VAT)) }); }
      B.push({ h: 'Condições' });
      var valid = parseInt(v.valid, 10) || 30;
      B.push({ n: 'Este orçamento é válido ' + valid + ' dias' + (d2(v.date) ? ', até ' + addDays(v.date, valid) : '') + '.' });
      B.push({ n: 'Condições de pagamento: ' + v.or('terms', 'Fim do mês') + '.' });
      if (v.time) B.push({ n: 'Prazo de conclusão / entrega: ' + v.time + '.' });
      if (v.notes) B.push({ n: v.notes });
      B.push({ n: 'Trabalhos não incluídos neste orçamento serão cobrados à parte e combinados com antecedência.' });
      B.push({ p: 'Para aprovar o orçamento – assinatura e data:' });
      B.push({ sig: [['Em nome de ' + biz, v.biz_person || ''], ['O cliente – aprova o orçamento', v.client]] });
      if (disc > 50) W.push('Desconto superior a 50% – confirme que não é um erro de digitação.');
      return { title: 'Orçamento', blocks: B, warn: W };
    }
  };
})();
