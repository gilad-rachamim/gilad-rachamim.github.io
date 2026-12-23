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
    paid: function (v) { return ['At the time of the ticket, the parking was paid for: ' + v.or('detail') + '.', 'Therefore no offense was committed, and I ask that the ticket be cancelled. Proof of payment is attached.']; },
    sign: function (v) { return ['There was no clear sign or marking at the location prohibiting parking: ' + v.or('detail') + '.', 'A reasonable driver could not have known that parking was prohibited, so I ask that the ticket be cancelled. Photos of the location are attached.']; },
    notme: function (v) { return ['At the time of the ticket, I was not the one who parked the car. The car was being used by: ' + v.or('drv_name') + ', ID number ' + v.or('drv_id') + ', of ' + v.or('drv_addr') + '.', 'I ask that the ticket be transferred to their name and cancelled with respect to me.' + (v.detail ? ' ' + v.detail : '')]; },
    disabled: function (v) { return ['A valid disabled parking permit was displayed in the car, number ' + v.or('detail', '_______') + ', and the parking was for the needs of the disabled person.', 'Therefore I ask that the ticket be cancelled. A photo of the permit is attached.']; },
    emergency: function (v) { return ['I parked there because of an emergency: ' + v.or('detail') + '.', 'In these circumstances I ask that the ticket be cancelled, or at least converted to a warning. The documents are attached.']; },
    error: function (v) { return ['The ticket contains a material error: ' + v.or('detail') + '.', 'Because of this error I ask that the ticket be cancelled.']; }
  };
  window.MD_TPL = {
    tool: 'mismach_chanaya', file: 'Parking ticket cancellation request',
    build: function (v) {
      var g = v.ground || 'paid', city = v.city === 'Other' ? v.or('city_other') : v.or('city'), B = [], W = [];
      B.push({ p: 'Date: ' + (d2(v.sign_date) || '_______') });
      B.push({ p: 'To: The Municipal Prosecutor / Parking Tickets Department, Municipality of ' + city });
      B.push({ p: 'From: ' + v.or('name') + ', ID number ' + v.or('id') + ', ' + v.or('addr') + (v.phone ? ', phone ' + v.phone : '') + (v.email ? ', ' + v.email : '') });
      B.push({ h: 'Re: Request to cancel parking ticket number ' + v.or('num') + ', car number ' + v.or('plate') + ', dated ' + (d2(v.rdate) || '_______') });
      B.push({ n: 'I received the above ticket on ' + (d2(v.got) || '_______') + '. Under section 229 of the Criminal Procedure Law, I ask that it be cancelled for the following reasons.' });
      WHY[g](v).forEach(function (x) { B.push({ n: x }); });
      if (v.att) B.push({ n: 'Attached: ' + v.att + '.' });
      B.push({ n: 'If the request is not accepted, I ask to receive a reasoned decision in writing, and I reserve my right to request a trial.' });
      B.push({ p: 'Sincerely,' });
      B.push({ sig: [['Signature', v.name]] });
      var got = pd(v.got);
      if (got) {
        var cancel = add(got, g === 'notme' ? 90 : 30), trial = add(got, 90), today = new Date(); today.setHours(0, 0, 0, 0);
        W.push('📅 Deadline for filing the cancellation request: ' + fmt(cancel) + (g === 'notme' ? ' (90 days – when you claim someone else parked)' : ' (30 days from receiving the ticket)') + (cancel < today ? ' – the deadline has passed! You can ask for a late request to be considered only if the delay was beyond your control, and attach an explanation.' : '.'));
        W.push('📅 Request for trial (instead of paying): by ' + fmt(trial) + ', or within 30 days of receiving the prosecutor\'s reply if the request was rejected.');
      } else W.push('📅 Enter the date you received the ticket to see the deadlines: cancellation request – 30 days, request for trial – 90 days.');
      W.push('Paying the ticket counts as an admission. If you are appealing, do not pay before you get an answer. If the request is rejected, late fees apply as if it had never been filed.');
      if (g === 'notme') W.push('If you claim someone else parked, you need their full details – name, ID number and address.');
      return { title: 'Parking ticket cancellation request', blocks: B, warn: W };
    }
  };
})();
