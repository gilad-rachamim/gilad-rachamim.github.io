// ייפוי כוח (/kelim/mismach/yipui-koach/) – תבנית למנוע assets/mismach.js.
// לפי חוק השליחות, תשכ"ה-1965 (ס' 1, 3, 5, 14, 15, 16), נוסח מוויקיטקסט, נבדק 4.12.2026.
// ייפוי כוח מתמשך (חוק הכשרות המשפטית והאפוטרופסות, פרק ד1) – לא מופק כאן: רק טופס רשמי, עורך דין שעבר הכשרה והפקדה אצל האפוטרופוס הכללי.
(function () {
  'use strict';
  function d2(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? +m[3] + '.' + +m[2] + '.' + m[1] : ''; }
  window.MD_TPL = {
    tool: 'mismach_yipui', file: 'procuration',
    build: function (v) {
      var B = [], W = [], kind = v.kind || 'מיוחד', rev = kind === 'ביטול';
      var me = v.or('g_name') + ', ת"ז ' + v.or('g_id') + ', מכתובת ' + v.or('g_addr');
      var him = v.or('a_name') + ', ת"ז ' + v.or('a_id') + (v.a_addr ? ', מכתובת ' + v.a_addr : '');
      if (rev) {
        B.push({ p: 'לכבוד: ' + v.or('a_name') + (v.a_addr ? ', ' + v.a_addr : ''), c: 0 });
        B.push({ p: 'תאריך: ' + (d2(v.sign_date) || '_______') });
        B.push({ n: 'אני, ' + me + ', מודיע/ה בזאת על ביטול ייפוי הכוח שנתתי לך' + (v.old_date ? ' ביום ' + d2(v.old_date) : '') + (v.matter ? ', בעניין: ' + v.matter : '') + '.' });
        B.push({ n: 'הביטול נכנס לתוקף מיום קבלת מכתב זה. מעתה אינך מוסמך/ת לפעול בשמי מכוח ייפוי הכוח, ועליך להחזיר לי את מסמך ייפוי הכוח המקורי וכל מסמך שקיבלת לצורך השליחות.' });
        B.push({ n: 'עותק ממכתב זה יישלח גם לגופים שמולם פעלת בשמי, כדי שידעו על הביטול.' });
        B.push({ p: 'בכבוד רב,' });
        B.push({ sig: [['חתימת נותן ייפוי הכוח', v.g_name]] });
        W.push('Un tiers qui n’était pas au courant de la révocation peut continuer à considérer la procuration comme valable : envoyez donc la lettre de révocation aussi à la banque, à l’administration et à tous ceux qui ont reçu la procuration.');
        W.push('Une procuration irrévocable (donnée pour garantir le droit d’un tiers) et une procuration durable se révoquent autrement : mieux vaut consulter un avocat.');
        return { title: 'הודעה על ביטול ייפוי כוח', blocks: B, warn: W };
      }
      B.push({ p: 'אני הח"מ, ' + me + ' (להלן: "נותן ייפוי הכוח"),' });
      B.push({ p: 'ממנה בזה את ' + him + (v.a_rel ? ' (' + v.a_rel + ')' : '') + ' (להלן: "מיופה הכוח"),' });
      if (kind === 'כללי') {
        B.push({ p: 'להיות בא כוחי ולפעול בשמי ובמקומי בכל עניין ופעולה משפטית שמותר לבצע באמצעות שלוח, ובכלל זה:' });
        B.push({ n: 'לחתום בשמי על כל מסמך, בקשה, טופס, הסכם או אישור, ולהגיש ולקבל מסמכים בשמי.' });
        B.push({ n: 'לפנות בשמי לכל רשות, משרד ממשלתי, רשות מקומית, בנק, חברת ביטוח וגוף ציבורי או פרטי, לקבל מידע ולטפל בכל עניין.' });
        B.push({ n: 'לקבל בשמי דואר, חבילות ומכתבים רשומים, ולתת קבלות ושחרורים.' });
      } else {
        B.push({ p: 'לפעול בשמי ובמקומי בעניין הבא בלבד:' });
        B.push({ n: v.or('matter') + '.' });
        B.push({ n: 'לשם כך מיופה הכוח מוסמך לחתום בשמי על המסמכים הדרושים לעניין זה, להגיש ולקבל מסמכים, ולקבל מידע הנוגע לעניין.' });
      }
      if (v.p_money) B.push({ n: 'לקבל ולשלם כספים בשמי בקשר לעניינים שבייפוי כוח זה, ולתת עליהם קבלות.' });
      if (v.p_court) B.push({ n: 'לייצג אותי ולנקוט בשמי הליכים בפני כל בית משפט, בית דין או בורר בעניינים שבייפוי כוח זה.' });
      if (v.p_settle) B.push({ n: 'להתפשר, לוותר, ולבצע פעולה בלי תמורה בשמי בעניינים שבייפוי כוח זה.' });
      if (v.p_sub) B.push({ n: 'להעביר ייפוי כוח זה, כולו או חלקו, לשלוח משנה.' });
      var until = d2(v.until);
      B.push({ n: 'ייפוי כוח זה בתוקף ' + (until ? 'עד יום ' + until : 'עד שאבטל אותו בהודעה בכתב') + ', והוא מסתיים גם בביטולו בכתב בכל עת.' });
      B.push({ n: 'אני מאשר/ת מראש כל פעולה שיעשה מיופה הכוח כדין בגבולות ייפוי כוח זה.' });
      B.push({ p: 'ולראיה באתי על החתום ב' + v.or('place') + ' ביום ' + (d2(v.sign_date) || '_______') + '.' });
      var sig = [['חתימת נותן ייפוי הכוח', v.g_name]];
      if (v.witness) sig.push(['עד/ה לחתימה (שם ות"ז)', '']);
      sig.push(['אני מקבל/ת את ייפוי הכוח – חתימת מיופה הכוח', v.a_name]);
      B.push({ sig: sig });
      W.push('Le bureau des permis (voiture et contrôle technique), le Bitouah Leoumi, les banques et la poste israélienne exigent souvent leur propre formulaire de procuration : vérifiez sur le site de l’organisme ou à l’agence avant de vous déplacer.');
      if (kind === 'כללי') W.push('La procuration générale donne un pouvoir très large. Si une seule affaire est concernée, préférez une procuration spéciale, avec de préférence une date d’expiration.');
      if (v.p_settle) W.push('Le pouvoir de transiger, de renoncer et d’agir sans contrepartie n’est accordé que s’il est écrit explicitement : ne le donnez qu’à une personne en qui vous avez une confiance totale.');
      if (/דיר|מקרקע|טאבו|נכס|קרקע/.test(v.matter || '')) W.push('Pour les transactions sur un appartement ou un terrain, on exige généralement une procuration notariée ou rédigée par un avocat : adressez-vous à un avocat ou à un notaire.');
      if (!v.g_id || !v.a_id) W.push('Il manque des numéros de téoudat zéhout : vous pouvez les compléter à la main avant de signer.');
      return { title: kind === 'כללי' ? 'ייפוי כוח כללי' : 'ייפוי כוח מיוחד', blocks: B, warn: W };
    }
  };
})();
