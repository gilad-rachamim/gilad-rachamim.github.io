// מכתב ביטול עסקה (/kelim/mismach/bitul-iska/) – מועד אחרון, דמי ביטול ומכתב, למנוע assets/mismach.js.
// חוק הגנת הצרכן, תשמ"א-1981, ס' 13ד (עסקה מתמשכת), 14ג (מכר מרחוק), 14ג1 (אזרח ותיק, אדם עם מוגבלות, עולה חדש),
// 14ה (דמי ביטול), 31א (פיצוי לדוגמה) ותקנות ביטול עסקה. נבדק 26.12.2026 (נבו, כל זכות). לא ייעוץ משפטי.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var f = $('md-form');
  if (!f) return;
  function pd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmt(d) { return d ? d.getDate() + '.' + (d.getMonth() + 1) + '.' + d.getFullYear() : ''; }
  function add(d, days, months) { var x = new Date(d); if (months) x.setMonth(x.getMonth() + months); x.setDate(x.getDate() + (days || 0)); return x; }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('en-US'); }
  var STORE2 = { cloth: 'Clothing, footwear or jewelry (up to ₪3,000)' };

  function calc(v) {
    var t = v.type || 'ongoing', price = parseFloat(v.price) || 0;
    var deal = pd(v.deal), got = pd(v.got), base = got && deal && got > deal ? got : deal;
    var prot = !!v.prot, defect = !!v.defect, now = new Date(); now.setHours(0, 0, 0, 0);
    var last = null, notes = [], fee = 0, stop = '';
    if (t === 'ongoing') {
      stop = v.how === 'mail' ? '6 business days from the date the registered mail was sent' : '3 business days from the date of the notice';
      notes.push('An ongoing transaction (subscription, class, telecom) can be canceled at any time. Charges stop within ' + stop + '.');
      notes.push('Advance payment for a period you didn\'t use is refunded. An exit fee applies only if the contract sets one and it\'s reasonable, and telecom contracts from August 2011 have no exit fee.');
    } else {
      if (t === 'store') {
        if (v.kind === 'cloth' && base) last = add(base, 2);
        else if (base) last = add(base, 14);
        notes.push(v.kind === 'cloth' ? 'At a store: ' + STORE2.cloth + ' – two days.' : 'At a store: electrical goods, electronics, furniture, watches and products in sealed packaging – 14 days.');
        notes.push('For in-store purchases, returns apply to products over ₪50 that weren\'t damaged or used. No returns on food, supplements, underwear or custom-made items.');
      } else {
        if (base) last = prot && v.talk ? add(base, 0, 4) : add(base, 14);
        notes.push(prot && v.talk ? 'Senior citizen, person with a disability or new immigrant, after a conversation with the business: 4 months to cancel.' : '14 days from receiving the product or the disclosure document, whichever is later. For a service – 14 days from the transaction.');
        if (prot && !v.talk) notes.push('The extended 4-month period for distance sales applies only if there was a conversation (by phone or electronically) with the business before the transaction.');
        if (v.travel) notes.push('Vacations, hotels, events and entertainment: you can cancel only if at least 7 days that aren\'t days of rest remain before the service date.');
      }
      if (!defect && price > 0) fee = Math.min(price * 0.05, 100);
    }
    var left = last ? Math.round((last - now) / 864e5) : null;
    return { t: t, price: price, last: last, left: left, fee: fee, notes: notes, defect: defect, prot: prot };
  }

  function result(r) {
    var box = $('pt-res'); if (!box) return;
    var h = '';
    if (r.t === 'ongoing') h += '<p class="pt-big">You can cancel at any time</p>';
    else if (r.last) h += '<p class="pt-big ba-date">' + (r.left >= 0 ? 'By ' + fmt(r.last) : 'The deadline passed on ' + fmt(r.last)) + '</p><p class="pt-sub">' + (r.left > 1 ? 'Time left: ' + r.left + ' days' : r.left === 1 ? '1 day left' : r.left === 0 ? 'Last day!' : r.defect ? 'With a defective product you have additional rights – don\'t give them up' : 'Check whether the business has a more generous policy') + '</p>';
    else h += '<p class="pt-sub">Enter the transaction date to get your deadline.</p>';
    if (r.t !== 'ongoing' && r.price) h += '<p class="pt-sub">' + (r.defect ? 'Cancellation due to a defect or non-conformity: <b>no cancellation fee</b>.' : 'Maximum cancellation fee: <b>₪' + money(r.fee) + '</b> (5% or ₪100, whichever is lower). Refund within 14 days.') + '</p>';
    h += '<ul>' + r.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_bitul_iska', file: 'Notice of transaction cancellation',
    build: function (v) {
      var r = calc(v); result(r);
      var mode = v.mode || 'cancel', biz = v.or('biz'), what = v.or('what'), B = [], W = [];
      B.push({ p: 'Date: ' + fmt(new Date()) });
      B.push({ p: 'To: ' + biz + (v.to ? ', ' + v.to : '') });
      B.push({ p: 'From: ' + v.or('name') + ', ID no. ' + v.or('pid') + (v.phone ? ', phone ' + v.phone : '') + (v.addr ? ', ' + v.addr : '') });
      var ref = (v.num ? ', customer/order number ' + v.num : '') + (v.deal ? ', dated ' + fmt(pd(v.deal)) : '');
      var title = mode === 'cancel' ? 'Notice of transaction cancellation' : mode === 'remind' ? 'Reminder and demand before legal action' : 'Demand for refund of charges after cancellation';
      B.push({ p: 'Subject: ' + title + ' – ' + what + ref });
      if (mode === 'cancel') {
        B.push({ p: (r.t === 'ongoing' ? 'I hereby give notice that I am canceling the ongoing transaction ' : 'I hereby give notice that I am canceling the transaction for the purchase of ') + what + (r.price ? ' for ₪' + money(r.price) : '') + ', under the Consumer Protection Law, 5741-1981' + (r.t === 'ongoing' ? ' (Section 13D).' : r.t === 'remote' ? ' (Section 14C' + (r.prot && v.talk ? '1' : '') + ').' : ' and the Consumer Protection (Cancellation of Transaction) Regulations.') });
        if (r.prot && r.t === 'remote' && v.talk) B.push({ p: 'I am entitled to an extended cancellation period as a senior citizen, a person with a disability or a new immigrant, and will present a certificate on request.' });
        if (r.defect) B.push({ p: 'The cancellation is due to a defect, non-conformity or non-delivery, so I may not be charged a cancellation fee.' });
        if (v.reason) B.push({ p: 'Reason (which I choose to state): ' + v.reason });
        B.push({ p: 'I request that you:' });
        if (r.t === 'ongoing') {
          B.push({ n: 'Stop all charges within ' + (v.how === 'mail' ? '6 business days' : '3 business days') + ' of receiving this notice.' });
          B.push({ n: 'Refund any amount paid in advance for the period after the cancellation.' });
        } else {
          B.push({ n: 'Cancel the transaction and refund my payment within 14 days' + (r.defect ? ', with no deduction.' : (r.fee ? ', less a cancellation fee of ₪' + money(r.fee) + ' at most.' : '.')) });
          B.push({ n: 'Cancel any future charges, including credit card installments.' });
        }
        B.push({ n: 'Send written confirmation of the cancellation and the date it takes effect.' });
      } else if (mode === 'remind') {
        B.push({ p: 'On ' + (fmt(pd(v.sent)) || '_______') + ' I notified you that I was canceling the transaction, and to date I have not received what I am owed.' });
        B.push({ p: 'Please complete the cancellation and the refund' + (r.price ? ' for ₪' + money(r.price - r.fee) : '') + ' within 14 days, and confirm this in writing.' });
        B.push({ p: 'If I receive no response, I will consider filing a claim, including a request for exemplary damages under Section 31A of the Consumer Protection Law.' });
      } else {
        B.push({ p: 'I canceled the transaction on ' + (fmt(pd(v.sent)) || '_______') + ', and nevertheless I was charged ₪' + (v.over || '_______') + '.' });
        B.push({ p: 'Please refund the amount within 14 days, stop any further charges, and confirm this in writing.' });
        B.push({ p: 'If the charge is not refunded, I will also ask my credit card company or bank to dispute it, and will consider filing a claim.' });
      }
      B.push({ p: 'Sincerely,' }); B.push({ p: v.or('name') });
      if (mode === 'cancel' && r.left !== null && r.left < 0 && r.t !== 'ongoing') W.push('Based on the date you entered, the legal cancellation period has passed. Check whether the business allows more time, or whether there was a defect or deception.');
      W.push('Keep proof of sending: a screenshot, an email confirmation or a registered mail receipt. This is a sample letter, not legal advice.');
      return { title: title, blocks: B, warn: W };
    }
  };

  // מילוי מהיר לשירותים נפוצים
  var QUICK = {
    gym: ['ongoing', 'Gym membership'], cell: ['ongoing', 'Cellular plan'], net: ['ongoing', 'Internet / TV service'],
    app: ['ongoing', 'App or digital service subscription'], course: ['ongoing', 'Ongoing class / course enrollment'], online: ['remote', 'Product I bought on a website'], phone: ['remote', 'Transaction made over the phone']
  };
  [].forEach.call(document.querySelectorAll('[data-quick]'), function (b) {
    b.addEventListener('click', function () {
      var q = QUICK[b.getAttribute('data-quick')];
      [].forEach.call(f.elements.type, function (r) { r.checked = r.value === q[0]; });
      f.elements.what.value = q[1]; toggles(); if (window.mdRender) window.mdRender();
      if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'quick' });
    });
  });
  var ics = $('ba-ics');
  if (ics) ics.addEventListener('click', function () {
    var p = function (n) { return ('0' + n).slice(-2); }, d = add(new Date(), 14);
    var day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//bitul-iska//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:Transaction cancellation – check that the refund arrived and there are no further charges', 'DESCRIPTION:https://hakelim.com/kelim/mismach/bitul-iska/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = 'tizkoret-bitul.ics';
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 3000);
    if (window.toolUsed) window.toolUsed('bitul_iska', { how: 'ics' });
  });
  function toggles() {
    var t = f.elements.type.value, m = f.elements.mode.value;
    [].forEach.call(f.querySelectorAll('[data-k]'), function (el) {
      el.hidden = !el.getAttribute('data-k').split(' ').some(function (k) { return k === t || k === m; });
    });
  }
  f.addEventListener('change', toggles); toggles();
})();
