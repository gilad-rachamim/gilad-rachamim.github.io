// הצעת מחיר (/kelim/mismach/hatzaat-mechir/) – תבנית למנוע assets/mismach.js (עם בלוק טבלה {rows}).
// מע"מ 18% (מ-1.1.2025, כל זכות – נבדק 4.12.2026). עוסק פטור – בלי מע"מ. הכול בדפדפן.
(function () {
  'use strict';
  var VAT = 0.18;
  function d2(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? +m[3] + '.' + +m[2] + '.' + m[1] : ''; }
  function num(x) { var n = parseFloat(String(x || '').replace(/[,\s₪]/g, '')); return isFinite(n) ? n : 0; }
  function nis(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₪'; }
  function addDays(s, k) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return ''; var d = new Date(+m[1], +m[2] - 1, +m[3] + k); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  window.MD_TPL = {
    tool: 'mismach_hatzaa', file: 'Price quote',
    build: function (v) {
      var B = [], W = [], rows = [['#', 'Description', 'Quantity', 'Unit price', 'Total']], sum = 0, k = 0;
      for (var i = 1; i <= 8; i++) {
        var d = v['it' + i], q = num(v['q' + i]) || (d ? 1 : 0), p = num(v['p' + i]);
        if (!d && !p) continue;
        k++; var t = q * p; sum += t;
        rows.push([String(k), d || '—', String(q), nis(p), nis(t)]);
      }
      var biz = v.or('biz'), exempt = v.vat === 'exempt', incl = v.vat === 'incl';
      B.push({ p: biz + (v.biz_id ? ' · ' + (exempt ? 'Exempt dealer' : 'Licensed dealer / company no.') + ' ' + v.biz_id : '') + (v.biz_contact ? ' · ' + v.biz_contact : ''), c: 1 });
      B.push({ p: 'Date: ' + (d2(v.date) || '_______') + (v.qnum ? ' · Quote no. ' + v.qnum : '') });
      B.push({ p: 'To: ' + v.or('client') + (v.client_info ? ', ' + v.client_info : '') });
      if (v.subject) B.push({ h: 'Subject: ' + v.subject });
      if (k) B.push({ rows: rows }); else W.push('No lines in the quote yet – add a description and price.');
      var disc = num(v.disc), after = sum * (1 - Math.min(disc, 100) / 100);
      if (disc) B.push({ p: 'Total before discount: ' + nis(sum) + ' · Discount ' + disc + '%: −' + nis(sum - after) });
      if (exempt) B.push({ p: 'Total to pay: ' + nis(after) + ' (exempt dealer – no VAT charged)' });
      else if (incl) B.push({ p: 'Total to pay: ' + nis(after) + ' (includes 18% VAT: ' + nis(after - after / (1 + VAT)) + ')' });
      else { B.push({ p: 'Total before VAT: ' + nis(after) }); B.push({ p: '18% VAT: ' + nis(after * VAT) }); B.push({ p: 'Total to pay: ' + nis(after * (1 + VAT)) }); }
      B.push({ h: 'Terms' });
      var valid = parseInt(v.valid, 10) || 30;
      B.push({ n: 'This quote is valid for ' + valid + ' days' + (d2(v.date) ? ', until ' + addDays(v.date, valid) : '') + '.' });
      B.push({ n: 'Payment terms: ' + v.or('terms', 'Net') + '.' });
      if (v.time) B.push({ n: 'Delivery / completion time: ' + v.time + '.' });
      if (v.notes) B.push({ n: v.notes });
      B.push({ n: 'Work not included in this quote will be priced separately and agreed in advance.' });
      B.push({ p: 'To approve the quote – signature and date:' });
      B.push({ sig: [['For ' + biz, v.biz_person || ''], ['Client – approves the quote', v.client]] });
      if (disc > 50) W.push('A discount over 50% – check it isn\'t a typing mistake.');
      return { title: 'Price quote', blocks: B, warn: W };
    }
  };
})();
