// זכרון דברים (/kelim/mismach/zichron/) – תבנית למנוע assets/mismach.js. שלושה סוגים: מכירת רכב, מכירת דירה, השכרת דירה.
// אזהרות המקרקעין לפי חוק המקרקעין (ס' 8 חובת כתב, ס' 9 עסקאות נוגדות, ס' 126 הערת אזהרה) ופסק דין רבינאי נ' מן שקד (ע"א 158/77) – נבדק 4.12.2026.
// לא ייעוץ משפטי.
(function () {
  'use strict';
  function d2(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? +m[3] + '.' + +m[2] + '.' + m[1] : ''; }
  function num(x) { var n = parseFloat(String(x || '').replace(/[,\s₪]/g, '')); return isFinite(n) ? n : 0; }
  function money(n) { return n ? n.toLocaleString('he-IL') + ' ₪' : '_______ ₪'; }
  var ROLE = { rechev: ['המוכר', 'הקונה'], mechira: ['המוכר', 'הקונה'], haskara: ['המשכיר', 'השוכר'] };
  window.MD_TPL = {
    tool: 'mismach_zichron', file: 'acta-de-acuerdo',
    build: function (v) {
      var t = v.type || 'rechev', r = ROLE[t], B = [], W = [], price = num(v.price), adv = num(v.adv);
      B.push({ p: 'שנערך ונחתם ב' + v.or('place') + ' ביום ' + (d2(v.sign_date) || '_______'), c: 1 });
      B.push({ p: 'בין: ' + v.or('a_name') + ', ת"ז ' + v.or('a_id') + (v.a_phone ? ', טלפון ' + v.a_phone : '') + ' (להלן: "' + r[0] + '")' });
      B.push({ p: 'לבין: ' + v.or('b_name') + ', ת"ז ' + v.or('b_id') + (v.b_phone ? ', טלפון ' + v.b_phone : '') + ' (להלן: "' + r[1] + '")' });
      if (t === 'rechev') {
        B.push({ h: 'הרכב' });
        B.push({ n: 'המוכר מוכר לקונה את הרכב: ' + v.or('car') + ', מספר רישוי ' + v.or('plate') + ', שנת ייצור ' + v.or('year', '____') + (v.km ? ', מד אוץ ' + v.km + ' ק"מ' : '') + ' (להלן: "הרכב").' });
        B.push({ n: 'המוכר מצהיר כי הרכב בבעלותו, וכי למיטב ידיעתו אין עליו שעבוד, עיקול או חוב' + (v.known ? ', ומסר לקונה את הידוע לו על מצב הרכב: ' + v.known : '') + '.' });
        B.push({ n: v.checked ? 'הקונה בדק את הרכב (כולל בדיקה במכון או אצל מוסך לבחירתו) ומצא אותו מתאים, ורוכש אותו במצבו כפי שהוא (AS IS), בכפוף להצהרות המוכר בזכרון דברים זה.' : 'הקונה רשאי לבדוק את הרכב במכון בדיקה או במוסך לבחירתו עד ' + (d2(v.check_by) || 'מועד ההעברה') + '. אם יתגלה ליקוי מהותי שלא נמסר לו, רשאי הקונה לבטל, והמקדמה תוחזר לו במלואה.' });
      } else {
        B.push({ h: 'הנכס' });
        B.push({ n: 'הנכס: דירה ברחוב ' + v.or('addr') + (v.gush ? ', הידועה כגוש ' + v.gush : '') + ', בת ' + v.or('rooms', '___') + ' חדרים' + (v.extras ? ', כולל ' + v.extras : '') + ' (להלן: "הדירה").' });
        if (t === 'mechira') B.push({ n: 'המוכר מצהיר כי הוא בעל הזכויות בדירה, וכי הזכויות יירשמו על שם הקונה כשהן נקיות מכל חוב, שעבוד, עיקול וזכות של צד שלישי, למעט משכנתא שהמוכר יסלק מכספי התמורה.' });
        else B.push({ n: 'המשכיר מצהיר כי הוא בעל הזכות להשכיר את הדירה, וכי הדירה תימסר כשהיא ראויה למגורים.' });
      }
      B.push({ h: t === 'haskara' ? 'דמי השכירות והתקופה' : 'המחיר והתשלום' });
      if (t === 'haskara') {
        B.push({ n: 'השכירות לתקופה של ' + v.or('months', '___') + ' חודשים החל מיום ' + (d2(v.date) || '_______') + ', בדמי שכירות של ' + money(price) + ' לחודש.' });
        if (adv) B.push({ n: 'במעמד החתימה משלם השוכר ' + money(adv) + ' על חשבון דמי השכירות הראשונים.' });
        B.push({ n: 'הצדדים יחתמו על חוזה שכירות מלא לא יאוחר מיום ' + (d2(v.contract_by) || '_______') + ', שיכלול את התנאים בזכרון דברים זה ואת התנאים המקובלים, כולל ערובה בסכום שלא יעלה על המותר בחוק.' });
      } else {
        B.push({ n: 'המחיר המוסכם: ' + money(price) + (t === 'rechev' ? '' : ', וכולל את כל מה שמחובר לדירה חיבור של קבע') + '.' });
        if (adv) B.push({ n: 'במעמד החתימה משלם הקונה מקדמה של ' + money(adv) + ', על חשבון המחיר.' });
        B.push({ n: 'יתרת המחיר, ' + money(price - adv > 0 ? price - adv : 0) + ', תשולם ' + (t === 'rechev' ? 'במעמד העברת הבעלות, ביום ' + (d2(v.date) || '_______') + ', ב' + v.or('pay', 'העברה בנקאית') + '.' : 'לפי לוח תשלומים שייקבע בחוזה המכר המלא.') });
        if (t === 'rechev') B.push({ n: 'הבעלות והחזקה ברכב יעברו לקונה עם קבלת מלוא המחיר. עד העברת הבעלות הרכב באחריות המוכר, ומאז – באחריות הקונה, כולל דוחות, אגרות וביטוח.' });
        else B.push({ n: 'הצדדים יחתמו על חוזה מכר מלא, שינוסח בידי עורכי דין, לא יאוחר מיום ' + (d2(v.contract_by) || '_______') + '. מסירת החזקה בדירה ביום ' + (d2(v.date) || '_______') + '.' });
      }
      B.push({ h: 'כללי' });
      B.push({ n: v.binding ? 'הצדדים מסכימים כי זכרון דברים זה מחייב אותם כהסכם לכל דבר, גם לפני חתימת חוזה מלא.' : 'זכרון דברים זה הוא סיכום ביניים. אם לא ייחתם חוזה מלא עד המועד שנקבע, מכל סיבה שאינה הפרה של צד אחד, תוחזר המקדמה במלואה וזכרון הדברים יתבטל.' });
      if (v.extra) B.push({ n: v.extra });
      B.push({ n: 'כל שינוי ייעשה בכתב ובחתימת שני הצדדים.' });
      B.push({ p: 'ולראיה באו הצדדים על החתום:' });
      B.push({ sig: [[r[0], v.a_name], [r[1], v.b_name]] });
      var title = t === 'rechev' ? 'זכרון דברים למכירת רכב' : t === 'mechira' ? 'זכרון דברים למכירת דירה' : 'זכרון דברים להשכרת דירה';
      if (t !== 'rechev') {
        W.push('Los tribunales han resuelto (caso Rabinai contra Man Shaked) que un acta de acuerdo firmada que contenga los elementos esenciales puede obligar como un contrato, aunque indique que más adelante se firmará un contrato.');
        if (t === 'mechira') {
          W.push('Antes de firmar un acta de acuerdo por un apartamento: consulte a un abogado. La ley no otorga un derecho general de retractación después de la firma.');
          W.push('Compradores: revisen el extracto del registro de la propiedad (nesaj tabú) e inscriban una anotación preventiva (hearat azhará) justo después de comprometerse; sin ella, otro comprador de buena fe inscrito antes que ustedes puede tener prioridad.');
          if (price && adv > price * 0.1) W.push('El anticipo supera el 10 % del precio. Antes de pagar una suma grande: anotación preventiva y abogado.');
        }
      } else {
        W.push('Antes de pagar: haga revisar el vehículo en un centro de inspección y verifique que no tenga prenda, embargo ni deuda.');
        W.push('Un acta de acuerdo firmada es un acuerdo vinculante. No deje líneas en blanco: antes de firmar, tache lo que no haya completado.');
      }
      if (!v.a_id || !v.b_id) W.push('Faltan números de teudat zehut (cédula de identidad israelí): puede completarlos a mano antes de firmar.');
      return { title: title, blocks: B, warn: W };
    }
  };
})();
