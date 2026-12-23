// ייפוי כוח (/kelim/mismach/yipui-koach/) – תבנית למנוע assets/mismach.js.
// לפי חוק השליחות, תשכ"ה-1965 (ס' 1, 3, 5, 14, 15, 16), נוסח מוויקיטקסט, נבדק 4.12.2026.
// ייפוי כוח מתמשך (חוק הכשרות המשפטית והאפוטרופסות, פרק ד1) – לא מופק כאן: רק טופס רשמי, עורך דין שעבר הכשרה והפקדה אצל האפוטרופוס הכללי.
(function () {
  'use strict';
  function d2(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? +m[3] + '.' + +m[2] + '.' + m[1] : ''; }
  window.MD_TPL = {
    tool: 'mismach_yipui', file: 'Power of Attorney',
    build: function (v) {
      var B = [], W = [], kind = v.kind || 'מיוחד', rev = kind === 'ביטול';
      var me = v.or('g_name') + ', ID ' + v.or('g_id') + ', of ' + v.or('g_addr');
      var him = v.or('a_name') + ', ID ' + v.or('a_id') + (v.a_addr ? ', of ' + v.a_addr : '');
      if (rev) {
        B.push({ p: 'To: ' + v.or('a_name') + (v.a_addr ? ', ' + v.a_addr : ''), c: 0 });
        B.push({ p: 'Date: ' + (d2(v.sign_date) || '_______') });
        B.push({ n: 'I, ' + me + ', hereby give notice that I cancel the power of attorney I gave you' + (v.old_date ? ' on ' + d2(v.old_date) : '') + (v.matter ? ', concerning: ' + v.matter : '') + '.' });
        B.push({ n: 'The cancellation takes effect on the day you receive this letter. From now on you are not authorized to act in my name under the power of attorney, and you must return to me the original power of attorney and every document you received for the purpose of the agency.' });
        B.push({ n: 'A copy of this letter will also be sent to the bodies you dealt with in my name, so that they know of the cancellation.' });
        B.push({ p: 'Sincerely,' });
        B.push({ sig: [['Signature of the person granting the power of attorney', v.g_name]] });
        W.push('A third party who did not know of the cancellation may still treat the power of attorney as valid – so send the cancellation letter to the bank, the authority or anyone else who received the power of attorney too.');
        W.push('An irrevocable power of attorney (given to secure another person\'s right) and an enduring power of attorney are cancelled in other ways – see a lawyer.');
        return { title: 'Notice of Cancellation of Power of Attorney', blocks: B, warn: W };
      }
      B.push({ p: 'I, the undersigned, ' + me + ' (hereinafter: "the Grantor"),' });
      B.push({ p: 'hereby appoint ' + him + (v.a_rel ? ' (' + v.a_rel + ')' : '') + ' (hereinafter: "the Attorney"),' });
      if (kind === 'כללי') {
        B.push({ p: 'to be my attorney and to act in my name and place in any matter and legal act that may be done through an agent, including:' });
        B.push({ n: 'To sign in my name any document, application, form, agreement or approval, and to submit and receive documents in my name.' });
        B.push({ n: 'To approach in my name any authority, government office, local authority, bank, insurance company and public or private body, to receive information and handle any matter.' });
        B.push({ n: 'To receive mail, parcels and registered letters in my name, and to give receipts and releases.' });
      } else {
        B.push({ p: 'to act in my name and place in the following matter only:' });
        B.push({ n: v.or('matter') + '.' });
        B.push({ n: 'For this purpose the Attorney is authorized to sign in my name the documents required for this matter, to submit and receive documents, and to receive information relating to the matter.' });
      }
      if (v.p_money) B.push({ n: 'To receive and pay money in my name in connection with the matters in this power of attorney, and to give receipts for it.' });
      if (v.p_court) B.push({ n: 'To represent me and take proceedings in my name before any court, tribunal or arbitrator in the matters in this power of attorney.' });
      if (v.p_settle) B.push({ n: 'To settle, waive, and act without consideration in my name in the matters in this power of attorney.' });
      if (v.p_sub) B.push({ n: 'To transfer this power of attorney, in whole or in part, to a sub-agent.' });
      var until = d2(v.until);
      B.push({ n: 'This power of attorney is valid ' + (until ? 'until ' + until : 'until I cancel it by written notice') + ', and it also ends if cancelled in writing at any time.' });
      B.push({ n: 'I approve in advance any act lawfully done by the Attorney within the limits of this power of attorney.' });
      B.push({ p: 'In witness whereof I have signed at ' + v.or('place') + ' on ' + (d2(v.sign_date) || '_______') + '.' });
      var sig = [['Signature of the person granting the power of attorney', v.g_name]];
      if (v.witness) sig.push(['Witness to the signature (name and ID)', '']);
      sig.push(['I accept the power of attorney – signature of the Attorney', v.a_name]);
      B.push({ sig: sig });
      W.push('The Licensing Office (vehicles and roadworthiness test), Bituach Leumi (National Insurance), banks and Israel Post usually require their own power of attorney form – check the body\'s website or a branch before you go.');
      if (kind === 'כללי') W.push('A general power of attorney gives very broad authority. If you need only one matter – a special power of attorney is better, preferably with an expiry date.');
      if (v.p_settle) W.push('Authority to settle, waive and act without consideration is granted only when written explicitly – give it only to someone you trust completely.');
      if (/דיר|מקרקע|טאבו|נכס|קרקע|apartment|flat|land|property|real estate|tabu/i.test(v.matter || '')) W.push('Transactions in an apartment or land usually require a notarized power of attorney or one worded by a lawyer – see a lawyer or a notary.');
      if (!v.g_id || !v.a_id) W.push('ID numbers are missing – you can add them by hand before signing.');
      return { title: kind === 'כללי' ? 'General Power of Attorney' : 'Special Power of Attorney', blocks: B, warn: W };
    }
  };
})();
