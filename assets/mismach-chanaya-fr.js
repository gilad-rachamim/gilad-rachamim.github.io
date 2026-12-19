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
    paid: function (v) { return ['במועד הדוח החניה הייתה בתשלום: ' + v.or('detail') + '.', 'לפיכך לא נעברה עבירה, ואבקש לבטל את הדוח. אישור התשלום מצורף.']; },
    sign: function (v) { return ['במקום לא היה שילוט או סימון ברור שאוסר את החניה: ' + v.or('detail') + '.', 'נהג סביר לא יכול היה לדעת שהחניה אסורה, ולכן אבקש לבטל את הדוח. תמונות של המקום מצורפות.']; },
    notme: function (v) { return ['במועד הדוח לא אני החניתי את הרכב. הרכב היה בשימושו של/ה: ' + v.or('drv_name') + ', ת"ז ' + v.or('drv_id') + ', מכתובת ' + v.or('drv_addr') + '.', 'אבקש להסב את הדוח על שמו/ה ולבטלו ביחס אליי.' + (v.detail ? ' ' + v.detail : '')]; },
    disabled: function (v) { return ['ברכב היה מוצג תו נכה בתוקף, מספר ' + v.or('detail', '_______') + ', והחניה הייתה לצורך הנכה.', 'לפיכך אבקש לבטל את הדוח. צילום התו מצורף.']; },
    emergency: function (v) { return ['החניה נעשתה בשל מקרה חירום: ' + v.or('detail') + '.', 'בנסיבות אלה אבקש לבטל את הדוח, או לכל הפחות להמירו באזהרה. המסמכים מצורפים.']; },
    error: function (v) { return ['בדוח נפלה טעות מהותית: ' + v.or('detail') + '.', 'בשל הטעות אבקש לבטל את הדוח.']; }
  };
  window.MD_TPL = {
    tool: 'mismach_chanaya', file: 'demande-annulation-amende',
    build: function (v) {
      var g = v.ground || 'paid', city = v.city === 'אחרת' ? v.or('city_other') : v.or('city'), B = [], W = [];
      B.push({ p: 'תאריך: ' + (d2(v.sign_date) || '_______') });
      B.push({ p: 'לכבוד: התובע העירוני / מחלקת דוחות חניה, עיריית ' + city });
      B.push({ p: 'מאת: ' + v.or('name') + ', ת"ז ' + v.or('id') + ', ' + v.or('addr') + (v.phone ? ', טלפון ' + v.phone : '') + (v.email ? ', ' + v.email : '') });
      B.push({ h: 'הנדון: בקשה לביטול דוח חניה מספר ' + v.or('num') + ', רכב מספר ' + v.or('plate') + ', מיום ' + (d2(v.rdate) || '_______') });
      B.push({ n: 'קיבלתי את הדוח שבנדון ביום ' + (d2(v.got) || '_______') + '. לפי סעיף 229 לחוק סדר הדין הפלילי, אני מבקש/ת לבטלו מהנימוקים הבאים.' });
      WHY[g](v).forEach(function (x) { B.push({ n: x }); });
      if (v.att) B.push({ n: 'מצורפים: ' + v.att + '.' });
      B.push({ n: 'אם הבקשה לא תתקבל, אבקש לקבל החלטה מנומקת בכתב, ושמורה לי הזכות להגיש בקשה להישפט.' });
      B.push({ p: 'בכבוד רב,' });
      B.push({ sig: [['חתימה', v.name]] });
      var got = pd(v.got);
      if (got) {
        var cancel = add(got, g === 'notme' ? 90 : 30), trial = add(got, 90), today = new Date(); today.setHours(0, 0, 0, 0);
        W.push('📅 Date limite pour déposer la demande d’annulation : ' + fmt(cancel) + (g === 'notme' ? ' (90 jours quand vous soutenez que quelqu’un d’autre a stationné)' : ' (30 jours à compter de la réception de l’amende)') + (cancel < today ? ' : le délai est dépassé ! Vous pouvez demander l’examen d’une demande tardive uniquement si le retard ne dépendait pas de vous, en joignant une explication.' : '.'));
        W.push('📅 Demande à être jugé (au lieu de payer) : jusqu’au ' + fmt(trial) + ', ou dans les 30 jours à compter de la réponse du procureur si la demande a été rejetée.');
      } else W.push('📅 Saisissez la date de réception de l’amende pour voir les dates limites : demande d’annulation 30 jours, demande à être jugé 90 jours.');
      W.push('Payer l’amende vaut aveu. Si vous contestez, ne payez pas avant d’avoir reçu la réponse. Si la demande est rejetée, les majorations de retard s’appliquent comme si elle n’avait pas été déposée.');
      if (g === 'notme') W.push('Si vous soutenez que quelqu’un d’autre a stationné, il faut ses coordonnées complètes : nom, téoudat zéhout et adresse.');
      return { title: 'בקשה לביטול דוח חניה', blocks: B, warn: W };
    }
  };
})();
