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
    tool: 'mismach_zichron', file: 'protocole-d-accord',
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
        W.push('Les tribunaux ont jugé (arrêt Rabinai contre Man Shaked) qu’un protocole d’accord signé contenant les éléments essentiels peut engager comme un contrat, même s’il indique qu’un contrat sera signé ensuite.');
        if (t === 'mechira') {
          W.push('Avant de signer un protocole d’accord pour un appartement : consultez un avocat. La loi ne donne pas de droit général de rétractation après la signature.');
          W.push('Acheteurs : vérifiez l’extrait du cadastre (nessah tabou) et faites inscrire une annotation d’avertissement (héarat azhara) juste après l’engagement ; sans elle, un autre acheteur de bonne foi enregistré avant vous peut avoir la priorité.');
          if (price && adv > price * 0.1) W.push('L’acompte dépasse 10 % du prix. Avant de payer une grosse somme : inscription d’avertissement et avocat.');
        }
      } else {
        W.push('Avant de payer : faites contrôler la voiture dans un centre technique et vérifiez qu’il n’y a sur elle ni gage, ni saisie, ni dette.');
        W.push('Un protocole d’accord signé est un accord contraignant. Ne laissez pas de lignes vides : barrez avant de signer ce que vous n’avez pas rempli.');
      }
      if (!v.a_id || !v.b_id) W.push('Il manque des numéros de téoudat zéhout : vous pouvez les compléter à la main avant de signer.');
      return { title: title, blocks: B, warn: W };
    }
  };
})();
