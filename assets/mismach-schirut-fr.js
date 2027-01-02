// חוזה שכירות בלתי מוגנת (/kelim/mismach/schirut/) – תבנית למנוע assets/mismach.js.
// הסעיפים לפי חוק השכירות והשאילה, תשל"א-1971, פרק "שכירות דירה למגורים" (ס' 25א–25טו, תיקון תשע"ז – "שכירות הוגנת"),
// נוסח מוויקיטקסט, נבדק 4.12.2026. לא ייעוץ משפטי.
(function () {
  'use strict';
  function d2(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? +m[3] + '.' + +m[2] + '.' + m[1] : ''; }
  function endDate(s, months) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m || !months) return '';
    var d = new Date(+m[1], +m[2] - 1 + months, +m[3]); d.setDate(d.getDate() - 1);
    return d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear();
  }
  function num(x) { var n = parseFloat(String(x || '').replace(/[,\s₪]/g, '')); return isFinite(n) ? n : 0; }
  function money(n) { return n ? n.toLocaleString('he-IL') + ' ₪' : '_______ ₪'; }
  window.MD_TPL = {
    tool: 'mismach_schirut', file: 'contrat-de-location',
    build: function (v) {
      var rent = num(v.rent), months = Math.round(num(v.months)), dep = num(v.dep), B = [], W = [];
      var tn = v.or('tn_name') + ', ת"ז ' + v.or('tn_id') + (v.tn2_name ? ' ו' + v.tn2_name + ', ת"ז ' + v.or('tn2_id') : '');
      B.push({ p: 'שנערך ונחתם ב' + v.or('place') + ' ביום ' + (d2(v.sign_date) || '_______'), c: 1 });
      B.push({ p: 'בין: ' + v.or('ll_name') + ', ת"ז ' + v.or('ll_id') + ', מכתובת ' + v.or('ll_addr') + ' (להלן: "המשכיר")' });
      B.push({ p: 'לבין: ' + tn + ', מכתובת ' + v.or('tn_addr') + ' (להלן: "השוכר"' + (v.tn2_name ? '; השוכרים אחראים יחד ולחוד לכל התחייבויות השוכר' : '') + ')' });
      B.push({ h: 'הדירה והשכירות' });
      B.push({ n: 'המשכיר מצהיר כי הוא בעל הזכות להשכיר את הדירה ברחוב ' + v.or('addr') + ', בת ' + v.or('rooms', '___') + ' חדרים' + (v.floor ? ', בקומה ' + v.floor : '') + (v.parking ? ', כולל ' + v.parking : '') + ' (להלן: "הדירה"), וכי אין מניעה על פי דין או הסכם להשכירה.' });
      B.push({ n: 'המשכיר משכיר לשוכר והשוכר שוכר את הדירה בשכירות בלתי מוגנת. השוכר מצהיר כי לא שילם דמי מפתח וכי הוראות חוק הגנת הדייר לא יחולו על השכירות.' });
      B.push({ n: 'הדירה מושכרת למגורי השוכר' + (v.tn2_name ? ' והשוכרים' : '') + ' ובני ביתו בלבד, ולא לכל מטרה אחרת.' });
      B.push({ h: 'תקופת השכירות' });
      var end = endDate(v.start, months);
      B.push({ n: 'תקופת השכירות היא ' + (months || '___') + ' חודשים, מיום ' + (d2(v.start) || '_______') + ' ועד יום ' + (end || '_______') + ' (להלן: "תקופת השכירות").' });
      if (v.opt) B.push({ n: 'לשוכר אופציה להאריך את השכירות לתקופה נוספת של ' + v.or('opt_months', '___') + ' חודשים, בדמי שכירות ' + (num(v.opt_raise) ? 'גבוהים ב-' + num(v.opt_raise) + '% ' : 'זהים ') + 'ובתנאים זהים. השוכר יודיע בכתב על מימוש האופציה לא יאוחר מ-60 ימים לפני תום תקופת השכירות.' });
      if (v.early) B.push({ n: 'כל צד רשאי לסיים את השכירות לפני תום התקופה בהודעה בכתב: המשכיר – 90 ימים מראש לפחות, והשוכר – 60 ימים מראש לפחות.' });
      if (v.alt) B.push({ n: 'השוכר רשאי לסיים את השכירות לפני תום התקופה אם יציע שוכר חלופי מתאים, שיחתום על חוזה בתנאים זהים לתקופה שנותרה; המשכיר לא יסרב לשוכר החלופי מטעמים בלתי סבירים.' });
      B.push({ h: 'דמי השכירות והתשלומים' });
      B.push({ n: 'דמי השכירות הם ' + money(rent) + ' לחודש, וישולמו מראש עד ה-' + v.or('payday', '1') + ' בכל חודש, ב' + v.or('pay', 'העברה בנקאית') + '.' });
      B.push({ n: 'בתקופת השכירות ישלם השוכר את הארנונה ומסי המחזיק, מים, חשמל וגז, ודמי ועד בית או חברת ניהול לאחזקה שוטפת, ויעביר את החשבונות על שמו ככל שאפשר.' });
      B.push({ n: 'המשכיר ישלם את ביטוח המבנה של הדירה, את התשלומים לרכישה או לשיפור של מערכות קבועות בדירה ובבניין, ודמי תיווך למתווך שפעל מטעמו.' });
      B.push({ h: 'מצב הדירה ותיקונים' });
      B.push({ n: 'המשכיר ימסור את הדירה כשהיא ראויה למגורים, פנויה מכל אדם וחפץ, ויחד עם הריהוט והמכשירים הבאים: ' + v.or('furn', 'ללא ריהוט') + '. המשכיר ימסור לשוכר הוראות תחזוקה ושימוש למערכות הדירה.' });
      B.push({ n: 'המשכיר יתקן ליקוי בדירה שאינו באחריות השוכר בתוך זמן סביר ולא יאוחר מ-30 ימים מיום שקיבל דרישה לתקנו; פגם שתיקונו דחוף, שאינו מאפשר מגורים סבירים בדירה, יתוקן לא יאוחר משלושה ימים.' });
      B.push({ n: 'השוכר ישמור על הדירה וישתמש בה באופן סביר, ויתקן על חשבונו ליקוי שנגרם עקב שימוש בלתי סביר. השוכר לא יבצע שינויים במבנה הדירה בלי הסכמת המשכיר מראש ובכתב.' });
      B.push({ n: 'השוכר יאפשר למשכיר להיכנס לדירה בתיאום מראש ובשעות סבירות, לצורך תיקונים או הצגת הדירה לשוכרים או לקונים.' });
      B.push({ h: 'שימוש, השכרת משנה וחיות' });
      B.push({ n: 'השוכר לא יעביר את זכויותיו בדירה ולא ישכיר אותה בשכירות משנה אלא בהסכמת המשכיר מראש ובכתב; המשכיר לא יסרב מטעמים בלתי סבירים.' });
      B.push({ n: v.pets ? 'מותר להחזיק בדירה חיית מחמד, ובלבד שהשוכר יתקן על חשבונו כל נזק שתגרום ולא תהיה מטרד לשכנים.' : 'אין להחזיק בדירה בעלי חיים בלי הסכמת המשכיר מראש ובכתב.' });
      B.push({ h: 'ערובה' });
      B.push({ n: 'להבטחת התחייבויותיו ימסור השוכר במועד חתימת החוזה ' + v.or('dep_type', "צ'ק ביטחון") + ' בסך ' + money(dep) + '.' });
      B.push({ n: 'המשכיר רשאי לממש את הערובה רק לכיסוי דמי שכירות שלא שולמו, ליקויים שבאחריות השוכר ולא תוקנו, תשלומים שוטפים שלא שולמו או אי-פינוי הדירה בתום השכירות – ורק לאחר הודעה בכתב לשוכר זמן סביר מראש ומתן אפשרות לתקן.' });
      B.push({ n: 'המשכיר יחזיר את הערובה לשוכר בתוך 60 ימים מהשבת הדירה לרשותו, או מיום שהשוכר פרע את חובותיו לפי החוזה – לפי המאוחר.' });
      if (v.guar) B.push({ n: 'הערבים החתומים על חוזה זה, ' + v.or('guar_names') + ', ערבים ביחד ולחוד לכל התחייבויות השוכר לפי חוזה זה.' });
      B.push({ h: 'סיום השכירות ושונות' });
      B.push({ n: 'בתום השכירות יפנה השוכר את הדירה ויחזיר אותה למשכיר נקייה ובמצב שבו קיבל אותה, למעט בלאי סביר מהשימוש הרגיל.' });
      B.push({ n: 'אם המשכיר יעביר את זכויותיו בדירה, יודיע על כך לשוכר בכתב עם פרטי הרוכש, והשכירות תימשך לפי חוזה זה.' });
      if (v.extra) B.push({ n: v.extra });
      B.push({ n: 'כל שינוי בחוזה זה ייעשה בכתב ובחתימת שני הצדדים. הודעות יישלחו לכתובות הצדדים שבחוזה, ולשוכר – גם לדירה.' });
      B.push({ p: 'ולראיה באו הצדדים על החתום:' });
      var sig = [['המשכיר', v.ll_name], ['השוכר', v.tn_name]];
      if (v.tn2_name) sig.push(['השוכר השני', v.tn2_name]);
      if (v.guar) sig.push(['הערבים', v.guar_names]);
      B.push({ sig: sig });
      // אזהרות לפי החוק
      var cap = Math.min(rent * 3, months ? rent * months / 3 : rent * 3);
      if (rent && dep > cap) W.push('La garantie (' + money(dep) + ') dépasse le maximum légal : le plus faible entre 3 mois de loyer et le loyer d’un tiers de la durée de la location, soit ici ' + money(Math.floor(cap)) + '.');
      if (months && months <= 3 && !v.opt) W.push('Location de 3 mois au plus sans option : les règles de « location équitable » de la loi ne s’y appliquent pas.');
      if (months > 120) W.push('Location de plus de 10 ans : les règles de « location équitable » de la loi ne s’y appliquent pas. Mieux vaut consulter un avocat.');
      if (rent > 20000) W.push('Pour un loyer très élevé (le plafond légal est d’environ 20 000 ₪ et il est actualisé chaque année), il se peut que les règles de « location équitable » ne s’appliquent pas.');
      if (!v.ll_id || !v.tn_id) W.push('Il manque des numéros de téoudat zéhout : vous pouvez les compléter à la main avant de signer.');
      if (v.opt && v.early) W.push('Attention : il y a à la fois une option et un départ anticipé. Vérifiez que les deux clauses correspondent à ce que vous avez convenu.');
      return { title: 'חוזה שכירות בלתי מוגנת', blocks: B, warn: W };
    }
  };
})();
