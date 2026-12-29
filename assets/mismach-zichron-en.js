// זכרון דברים (/kelim/mismach/zichron/) – תבנית למנוע assets/mismach.js. שלושה סוגים: מכירת רכב, מכירת דירה, השכרת דירה.
// אזהרות המקרקעין לפי חוק המקרקעין (ס' 8 חובת כתב, ס' 9 עסקאות נוגדות, ס' 126 הערת אזהרה) ופסק דין רבינאי נ' מן שקד (ע"א 158/77) – נבדק 4.12.2026.
// לא ייעוץ משפטי.
(function () {
  'use strict';
  function d2(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? +m[3] + '.' + +m[2] + '.' + m[1] : ''; }
  function num(x) { var n = parseFloat(String(x || '').replace(/[,\s₪]/g, '')); return isFinite(n) ? n : 0; }
  function money(n) { return n ? n.toLocaleString('en-US') + ' ₪' : '_______ ₪'; }
  var ROLE = { rechev: ['the Seller', 'the Buyer'], mechira: ['the Seller', 'the Buyer'], haskara: ['the Landlord', 'the Tenant'] };
  window.MD_TPL = {
    tool: 'mismach_zichron', file: 'Memorandum of Agreement',
    build: function (v) {
      var t = v.type || 'rechev', r = ROLE[t], B = [], W = [], price = num(v.price), adv = num(v.adv);
      B.push({ p: 'Made and signed in ' + v.or('place') + ' on ' + (d2(v.sign_date) || '_______'), c: 1 });
      B.push({ p: 'Between: ' + v.or('a_name') + ', ID ' + v.or('a_id') + (v.a_phone ? ', phone ' + v.a_phone : '') + ' (hereinafter: "' + r[0] + '")' });
      B.push({ p: 'And: ' + v.or('b_name') + ', ID ' + v.or('b_id') + (v.b_phone ? ', phone ' + v.b_phone : '') + ' (hereinafter: "' + r[1] + '")' });
      if (t === 'rechev') {
        B.push({ h: 'The car' });
        B.push({ n: 'The Seller sells to the Buyer the car: ' + v.or('car') + ', license plate ' + v.or('plate') + ', year of manufacture ' + v.or('year', '____') + (v.km ? ', odometer ' + v.km + ' km' : '') + ' (hereinafter: "the Car").' });
        B.push({ n: 'The Seller declares that the Car is owned by them and that, to the best of their knowledge, there is no lien, seizure or debt on it' + (v.known ? ', and has told the Buyer what they know about the condition of the car: ' + v.known : '') + '.' });
        B.push({ n: v.checked ? 'The Buyer has inspected the Car (including at an inspection center or a garage of their choice), found it suitable, and buys it in its current condition (AS IS), subject to the Seller\'s declarations in this memorandum.' : 'The Buyer may have the Car checked at an inspection center or garage of their choice until ' + (d2(v.check_by) || 'the transfer date') + '. If a material defect that was not disclosed turns up, the Buyer may cancel, and the down payment will be returned in full.' });
      } else {
        B.push({ h: 'The property' });
        B.push({ n: 'The property: an apartment on ' + v.or('addr') + (v.gush ? ', known as block ' + v.gush : '') + ', with ' + v.or('rooms', '___') + ' rooms' + (v.extras ? ', including ' + v.extras : '') + ' (hereinafter: "the Apartment").' });
        if (t === 'mechira') B.push({ n: 'The Seller declares that they hold the rights in the Apartment, and that the rights will be registered in the Buyer\'s name free of any debt, lien, seizure or third-party right, except a mortgage that the Seller will pay off from the sale price.' });
        else B.push({ n: 'The Landlord declares that they are entitled to let the Apartment, and that it will be handed over fit for living in.' });
      }
      B.push({ h: t === 'haskara' ? 'Rent and term' : 'Price and payment' });
      if (t === 'haskara') {
        B.push({ n: 'The rental is for a term of ' + v.or('months', '___') + ' months starting on ' + (d2(v.date) || '_______') + ', at a rent of ' + money(price) + ' per month.' });
        if (adv) B.push({ n: 'Upon signing, the Tenant pays ' + money(adv) + ' towards the first rent payments.' });
        B.push({ n: 'The parties will sign a full lease no later than ' + (d2(v.contract_by) || '_______') + ', which will include the terms of this memorandum and the customary terms, including a guarantee no higher than the law allows.' });
      } else {
        B.push({ n: 'The agreed price: ' + money(price) + (t === 'rechev' ? '' : ', including everything permanently attached to the apartment') + '.' });
        if (adv) B.push({ n: 'Upon signing, the Buyer pays a down payment of ' + money(adv) + ', on account of the price.' });
        B.push({ n: 'The balance of the price, ' + money(price - adv > 0 ? price - adv : 0) + ', will be paid ' + (t === 'rechev' ? 'at the ownership transfer, on ' + (d2(v.date) || '_______') + ', by ' + v.or('pay', 'bank transfer') + '.' : 'according to a payment schedule to be set in the full sale contract.') });
        if (t === 'rechev') B.push({ n: 'Ownership and possession of the Car pass to the Buyer upon receipt of the full price. Until ownership is transferred the Car is the Seller\'s responsibility, and from then on the Buyer\'s, including fines, fees and insurance.' });
        else B.push({ n: 'The parties will sign a full sale contract, drafted by lawyers, no later than ' + (d2(v.contract_by) || '_______') + '. Possession of the Apartment will be handed over on ' + (d2(v.date) || '_______') + '.' });
      }
      B.push({ h: 'General' });
      B.push({ n: v.binding ? 'The parties agree that this memorandum binds them as an agreement for all purposes, even before a full contract is signed.' : 'This memorandum is an interim summary. If no full contract is signed by the set date, for any reason other than a breach by one side, the down payment will be returned in full and this memorandum will be void.' });
      if (v.extra) B.push({ n: v.extra });
      B.push({ n: 'Any change must be made in writing and signed by both parties.' });
      B.push({ p: 'In witness whereof the parties have signed:' });
      B.push({ sig: [[r[0], v.a_name], [r[1], v.b_name]] });
      var title = t === 'rechev' ? 'Car Sale Memorandum of Agreement' : t === 'mechira' ? 'Apartment Sale Memorandum of Agreement' : 'Apartment Rental Memorandum of Agreement';
      if (t !== 'rechev') {
        W.push('Courts have held (Rabinai v. Man Shaked) that a signed memorandum containing the main terms can bind like a contract – even if it says a contract will be signed later.');
        if (t === 'mechira') {
          W.push('Before signing a memorandum for an apartment – see a lawyer. The law gives no general right to change your mind after signing.');
          W.push('Buyers: check the land registry extract, and register a cautionary note right after committing – without it, a later buyer who registers first in good faith may get priority.');
          if (price && adv > price * 0.1) W.push('The down payment is above 10% of the price. Before paying a large sum – a cautionary note and a lawyer.');
        }
      } else {
        W.push('Before paying: have the car checked at an inspection center, and make sure there is no lien, seizure or debt on it.');
        W.push('A signed memorandum of agreement is a binding agreement. Don\'t leave blank lines – draw a line through anything you did not fill in before signing.');
      }
      if (!v.a_id || !v.b_id) W.push('ID numbers are missing – you can add them by hand before signing.');
      return { title: title, blocks: B, warn: W };
    }
  };
})();
