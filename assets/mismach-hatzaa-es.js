// הצעת מחיר (/kelim/mismach/hatzaat-mechir/) – תבנית למנוע assets/mismach.js (עם בלוק טבלה {rows}).
// מע"מ 18% (מ-1.1.2025, כל זכות – נבדק 4.12.2026). עוסק פטור – בלי מע"מ. הכול בדפדפן.
(function () {
  'use strict';
  var VAT = 0.18;
  function d2(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? +m[3] + '.' + +m[2] + '.' + m[1] : ''; }
  function num(x) { var n = parseFloat(String(x || '').replace(/[,\s₪]/g, '')); return isFinite(n) ? n : 0; }
  function nis(n) { return n.toLocaleString('he-IL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₪'; }
  function addDays(s, k) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return ''; var d = new Date(+m[1], +m[2] - 1, +m[3] + k); return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear(); }
  window.MD_TPL = {
    tool: 'mismach_hatzaa', file: 'presupuesto',
    build: function (v) {
      var B = [], W = [], rows = [['#', 'תיאור', 'כמות', 'מחיר ליחידה', 'סה"כ']], sum = 0, k = 0;
      for (var i = 1; i <= 8; i++) {
        var d = v['it' + i], q = num(v['q' + i]) || (d ? 1 : 0), p = num(v['p' + i]);
        if (!d && !p) continue;
        k++; var t = q * p; sum += t;
        rows.push([String(k), d || '—', String(q), nis(p), nis(t)]);
      }
      var biz = v.or('biz'), exempt = v.vat === 'exempt', incl = v.vat === 'incl';
      B.push({ p: biz + (v.biz_id ? ' · ' + (exempt ? 'עוסק פטור' : 'עוסק מורשה / ח.פ.') + ' ' + v.biz_id : '') + (v.biz_contact ? ' · ' + v.biz_contact : ''), c: 1 });
      B.push({ p: 'תאריך: ' + (d2(v.date) || '_______') + (v.qnum ? ' · הצעה מספר ' + v.qnum : '') });
      B.push({ p: 'לכבוד: ' + v.or('client') + (v.client_info ? ', ' + v.client_info : '') });
      if (v.subject) B.push({ h: 'הנדון: ' + v.subject });
      if (k) B.push({ rows: rows }); else W.push('El presupuesto todavía no tiene ninguna línea: agregue una descripción y un precio.');
      var disc = num(v.disc), after = sum * (1 - Math.min(disc, 100) / 100);
      if (disc) B.push({ p: 'סכום לפני הנחה: ' + nis(sum) + ' · הנחה ' + disc + '%: −' + nis(sum - after) });
      if (exempt) B.push({ p: 'סה"כ לתשלום: ' + nis(after) + ' (עוסק פטור – לא נגבה מע"מ)' });
      else if (incl) B.push({ p: 'סה"כ לתשלום: ' + nis(after) + ' (כולל מע"מ 18%: ' + nis(after - after / (1 + VAT)) + ')' });
      else { B.push({ p: 'סה"כ לפני מע"מ: ' + nis(after) }); B.push({ p: 'מע"מ 18%: ' + nis(after * VAT) }); B.push({ p: 'סה"כ לתשלום: ' + nis(after * (1 + VAT)) }); }
      B.push({ h: 'תנאים' });
      var valid = parseInt(v.valid, 10) || 30;
      B.push({ n: 'ההצעה בתוקף ' + valid + ' ימים' + (d2(v.date) ? ', עד ' + addDays(v.date, valid) : '') + '.' });
      B.push({ n: 'תנאי תשלום: ' + v.or('terms', 'שוטף') + '.' });
      if (v.time) B.push({ n: 'זמן ביצוע / אספקה: ' + v.time + '.' });
      if (v.notes) B.push({ n: v.notes });
      B.push({ n: 'עבודה שאינה כלולה בהצעה זו תתומחר בנפרד ובהסכמה מראש.' });
      B.push({ p: 'לאישור ההצעה – חתימה ותאריך:' });
      B.push({ sig: [['בשם ' + biz, v.biz_person || ''], ['הלקוח – מאשר את ההצעה', v.client]] });
      if (disc > 50) W.push('Descuento de más del 50 %: verifique que no sea un error de escritura.');
      return { title: 'הצעת מחיר', blocks: B, warn: W };
    }
  };
})();
