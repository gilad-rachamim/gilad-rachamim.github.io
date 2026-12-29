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
  function money(n) { return n ? n.toLocaleString('en-US') + ' ₪' : '_______ ₪'; }
  window.MD_TPL = {
    tool: 'mismach_schirut', file: 'Rental agreement',
    build: function (v) {
      var rent = num(v.rent), months = Math.round(num(v.months)), dep = num(v.dep), B = [], W = [];
      var tn = v.or('tn_name') + ', ID no. ' + v.or('tn_id') + (v.tn2_name ? ' and ' + v.tn2_name + ', ID no. ' + v.or('tn2_id') : '');
      B.push({ p: 'Made and signed in ' + v.or('place') + ' on ' + (d2(v.sign_date) || '_______'), c: 1 });
      B.push({ p: 'Between: ' + v.or('ll_name') + ', ID no. ' + v.or('ll_id') + ', of ' + v.or('ll_addr') + ' (hereinafter: "the Landlord")' });
      B.push({ p: 'And: ' + tn + ', of ' + v.or('tn_addr') + ' (hereinafter: "the Tenant"' + (v.tn2_name ? '; the tenants are jointly and severally liable for all of the Tenant\'s obligations' : '') + ')' });
      B.push({ h: 'The apartment and the lease' });
      B.push({ n: 'The Landlord declares that they are entitled to lease the apartment at ' + v.or('addr') + ', with ' + v.or('rooms', '___') + ' rooms' + (v.floor ? ', on floor ' + v.floor : '') + (v.parking ? ', including ' + v.parking : '') + ' (hereinafter: "the Apartment"), and that nothing in law or agreement prevents leasing it.' });
      B.push({ n: 'The Landlord leases to the Tenant, and the Tenant rents from the Landlord, the Apartment on an unprotected lease. The Tenant declares that they paid no key money and that the provisions of the Tenant Protection Law will not apply to the lease.' });
      B.push({ n: 'The Apartment is leased as a residence for the Tenant' + (v.tn2_name ? ' and co-tenants' : '') + ' and members of their household only, and for no other purpose.' });
      B.push({ h: 'Lease term' });
      var end = endDate(v.start, months);
      B.push({ n: 'The lease term is ' + (months || '___') + ' months, from ' + (d2(v.start) || '_______') + ' until ' + (end || '_______') + ' (hereinafter: "the Lease Term").' });
      if (v.opt) B.push({ n: 'The Tenant has an option to extend the lease for a further period of ' + v.or('opt_months', '___') + ' months, at a rent ' + (num(v.opt_raise) ? 'higher by ' + num(v.opt_raise) + '% ' : 'that is unchanged ') + 'and otherwise on the same terms. The Tenant will give written notice of exercising the option no later than 60 days before the end of the Lease Term.' });
      if (v.early) B.push({ n: 'Either party may end the lease before the end of the term by written notice: the Landlord at least 90 days in advance, and the Tenant at least 60 days in advance.' });
      if (v.alt) B.push({ n: 'The Tenant may end the lease before the end of the term by offering a suitable replacement tenant who will sign a contract on identical terms for the remaining period; the Landlord will not refuse the replacement tenant on unreasonable grounds.' });
      B.push({ h: 'Rent and payments' });
      B.push({ n: 'The rent is ' + money(rent) + ' per month, payable in advance by day ' + v.or('payday', '1') + ' of each month. Payment method: ' + v.or('pay', 'bank transfer') + '.' });
      B.push({ n: 'During the Lease Term the Tenant will pay arnona (municipal tax) and occupier\'s taxes, water, electricity and gas, and building committee or management company fees for routine maintenance, and will transfer the accounts to their name where possible.' });
      B.push({ n: 'The Landlord will pay the Apartment\'s building insurance, payments for buying or upgrading permanent systems in the Apartment and the building, and the fee of any agent acting on the Landlord\'s behalf.' });
      B.push({ h: 'Condition of the Apartment and repairs' });
      B.push({ n: 'The Landlord will hand over the Apartment fit for habitation, vacant of any person and object, together with the following furniture and appliances: ' + v.or('furn', 'no furniture') + '. The Landlord will give the Tenant maintenance and operating instructions for the Apartment\'s systems.' });
      B.push({ n: 'The Landlord will repair any defect in the Apartment that is not the Tenant\'s responsibility within a reasonable time and no later than 30 days from the day a request to repair it was received; an urgent defect that prevents reasonable living in the Apartment will be repaired within no more than three days.' });
      B.push({ n: 'The Tenant will look after the Apartment and use it reasonably, and will repair at their own expense any damage caused by unreasonable use. The Tenant will not alter the structure of the Apartment without the Landlord\'s prior written consent.' });
      B.push({ n: 'The Tenant will allow the Landlord to enter the Apartment by prior arrangement and at reasonable hours, for repairs or to show the Apartment to tenants or buyers.' });
      B.push({ h: 'Use, subletting and pets' });
      B.push({ n: 'The Tenant will not transfer their rights in the Apartment or sublet it without the Landlord\'s prior written consent; the Landlord will not refuse on unreasonable grounds.' });
      B.push({ n: v.pets ? 'A pet may be kept in the Apartment, provided the Tenant repairs at their own expense any damage it causes and it is not a nuisance to the neighbors.' : 'No animals may be kept in the Apartment without the Landlord\'s prior written consent.' });
      B.push({ h: 'Security' });
      B.push({ n: 'To secure their obligations, the Tenant will deliver when signing the contract a ' + v.or('dep_type', "security cheque") + ' in the amount of ' + money(dep) + '.' });
      B.push({ n: 'The Landlord may use the security only to cover unpaid rent, unrepaired defects that are the Tenant\'s responsibility, unpaid running charges or failure to vacate the Apartment at the end of the lease – and only after giving the Tenant written notice reasonably in advance and a chance to put things right.' });
      B.push({ n: 'The Landlord will return the security to the Tenant within 60 days of getting the Apartment back, or of the day the Tenant paid what they owed under the contract – whichever is later.' });
      if (v.guar) B.push({ n: 'The guarantors signing this contract, ' + v.or('guar_names') + ', are jointly and severally guarantors for all of the Tenant\'s obligations under this contract.' });
      B.push({ h: 'End of the lease and miscellaneous' });
      B.push({ n: 'At the end of the lease the Tenant will vacate the Apartment and return it to the Landlord clean and in the condition it was received, except for reasonable wear from normal use.' });
      B.push({ n: 'If the Landlord transfers their rights in the Apartment, they will notify the Tenant in writing with the buyer\'s details, and the lease will continue under this contract.' });
      if (v.extra) B.push({ n: v.extra });
      B.push({ n: 'Any change to this contract will be made in writing and signed by both parties. Notices will be sent to the parties\' addresses in this contract, and to the Tenant also at the Apartment.' });
      B.push({ p: 'In witness whereof the parties have signed:' });
      var sig = [['Landlord', v.ll_name], ['Tenant', v.tn_name]];
      if (v.tn2_name) sig.push(['Second tenant', v.tn2_name]);
      if (v.guar) sig.push(['Guarantors', v.guar_names]);
      B.push({ sig: sig });
      // אזהרות לפי החוק
      var cap = Math.min(rent * 3, months ? rent * months / 3 : rent * 3);
      if (rent && dep > cap) W.push('The security (' + money(dep) + ') is higher than the law allows: up to the lower of 3 months\' rent and the rent for one third of the lease term – here ' + money(Math.floor(cap)) + '.');
      if (months && months <= 3 && !v.opt) W.push('A lease of up to 3 months with no option – the "Fair Rental" provisions of the law do not apply to it.');
      if (months > 120) W.push('A lease of more than 10 years – the "Fair Rental" provisions of the law do not apply to it. A lawyer is advisable.');
      if (rent > 20000) W.push('With a very high rent (the cap in the law is about ₪20,000 and is updated yearly) the "Fair Rental" provisions may not apply.');
      if (!v.ll_id || !v.tn_id) W.push('ID numbers are missing – you can fill them in by hand before signing.');
      if (v.opt && v.early) W.push('Note: there is both an option and early termination – make sure both clauses match what you agreed.');
      return { title: 'Unprotected residential lease agreement', blocks: B, warn: W };
    }
  };
})();
