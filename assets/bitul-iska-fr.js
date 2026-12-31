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
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('fr-FR'); }
  var STORE2 = { cloth: 'Vêtements, chaussures ou bijoux (jusqu\'à 3 000 ₪)' };

  function calc(v) {
    var t = v.type || 'ongoing', price = parseFloat(v.price) || 0;
    var deal = pd(v.deal), got = pd(v.got), base = got && deal && got > deal ? got : deal;
    var prot = !!v.prot, defect = !!v.defect, now = new Date(); now.setHours(0, 0, 0, 0);
    var last = null, notes = [], fee = 0, stop = '';
    if (t === 'ongoing') {
      stop = v.how === 'mail' ? '6 jours ouvrables à compter de la date d\'envoi de la lettre recommandée' : '3 jours ouvrables à compter de la date de l\'avis';
      notes.push('Un contrat à exécution continue (abonnement, cours, télécom) peut être résilié à tout moment. Les prélèvements cessent dans un délai de ' + stop + '.');
      notes.push('Le paiement anticipé pour une période non utilisée est remboursé. Des frais de résiliation ne s\'appliquent que si le contrat en prévoit et qu\'ils sont raisonnables ; les contrats de télécom conclus depuis août 2011 n\'en prévoient pas.');
    } else {
      if (t === 'store') {
        if (v.kind === 'cloth' && base) last = add(base, 2);
        else if (base) last = add(base, 14);
        notes.push(v.kind === 'cloth' ? 'En magasin : ' + STORE2.cloth + ' – deux jours.' : 'En magasin : appareils électriques, électronique, meubles, montres et produits sous emballage scellé – 14 jours.');
        notes.push('Pour les achats en magasin, le retour s\'applique aux produits de plus de 50 ₪ qui n\'ont pas été endommagés ou utilisés. Pas de retour pour les denrées alimentaires, compléments, sous-vêtements ni articles sur mesure.');
      } else {
        if (base) last = prot && v.talk ? add(base, 0, 4) : add(base, 14);
        notes.push(prot && v.talk ? 'Senior, personne handicapée ou nouvel immigrant, après un échange avec l\'entreprise : 4 mois pour annuler.' : '14 jours à compter de la réception du produit ou du document d\'information, selon la date la plus tardive. Pour un service – 14 jours à compter de la transaction.');
        if (prot && !v.talk) notes.push('Le délai étendu de 4 mois pour la vente à distance ne s\'applique que s\'il y a eu un échange (par téléphone ou par voie électronique) avec l\'entreprise avant la transaction.');
        if (v.travel) notes.push('Voyages, hôtels, événements et spectacles : vous ne pouvez annuler que s\'il reste au moins 7 jours hors jours de repos avant la date de la prestation.');
      }
      if (!defect && price > 0) fee = Math.min(price * 0.05, 100);
    }
    var left = last ? Math.round((last - now) / 864e5) : null;
    return { t: t, price: price, last: last, left: left, fee: fee, notes: notes, defect: defect, prot: prot };
  }

  function result(r) {
    var box = $('pt-res'); if (!box) return;
    var h = '';
    if (r.t === 'ongoing') h += '<p class="pt-big">Vous pouvez annuler à tout moment</p>';
    else if (r.last) h += '<p class="pt-big ba-date">' + (r.left >= 0 ? 'Avant le ' + fmt(r.last) : 'Le délai est expiré le ' + fmt(r.last)) + '</p><p class="pt-sub">' + (r.left > 1 ? 'Temps restant : ' + r.left + ' jours' : r.left === 1 ? 'Il reste 1 jour' : r.left === 0 ? 'Dernier jour !' : r.defect ? 'Avec un produit défectueux, vous disposez de droits supplémentaires – ne renoncez pas à ces droits' : 'Vérifiez si l\'entreprise applique une politique plus favorable') + '</p>';
    else h += '<p class="pt-sub">Saisissez la date de la transaction pour obtenir votre délai.</p>';
    if (r.t !== 'ongoing' && r.price) h += '<p class="pt-sub">' + (r.defect ? 'Annulation pour défaut ou non-conformité : <b>aucun frais d\'annulation</b>.' : 'Frais d\'annulation maximum : <b>₪' + money(r.fee) + '</b> (5 % ou 100 ₪, le montant le plus bas étant retenu). Remboursement sous 14 jours.') + '</p>';
    h += '<ul>' + r.notes.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    box.innerHTML = h;
  }

  window.MD_TPL = {
    tool: 'mismach_bitul_iska', file: 'Avis d\'annulation de transaction',
    build: function (v) {
      var r = calc(v); result(r);
      var mode = v.mode || 'cancel', biz = v.or('biz'), what = v.or('what'), B = [], W = [];
      B.push({ p: 'Date : ' + fmt(new Date()) });
      B.push({ p: 'À : ' + biz + (v.to ? ', ' + v.to : '') });
      B.push({ p: 'De : ' + v.or('name') + ', n° d\'identité ' + v.or('pid') + (v.phone ? ', téléphone ' + v.phone : '') + (v.addr ? ', ' + v.addr : '') });
      var ref = (v.num ? ', numéro de client/de commande ' + v.num : '') + (v.deal ? ', datée du ' + fmt(pd(v.deal)) : '');
      var title = mode === 'cancel' ? 'Avis d\'annulation de transaction' : mode === 'remind' ? 'Relance et mise en demeure avant action en justice' : 'Demande de remboursement des prélèvements après annulation';
      B.push({ p: 'Objet : ' + title + ' – ' + what + ref });
      if (mode === 'cancel') {
        B.push({ p: (r.t === 'ongoing' ? 'Je vous informe par la présente de mon annulation de la transaction en cours ' : 'Je vous informe par la présente de mon annulation de la transaction d\'achat de ') + what + (r.price ? ' pour ₪' + money(r.price) : '') + ', en vertu de la loi sur la protection du consommateur, 5741-1981' + (r.t === 'ongoing' ? ' (article 13D).' : r.t === 'remote' ? ' (article 14C' + (r.prot && v.talk ? '1' : '') + ').' : ' et du règlement sur la protection du consommateur (annulation de transaction).') });
        if (r.prot && r.t === 'remote' && v.talk) B.push({ p: 'En tant que senior, personne handicapée ou nouvel immigrant, je bénéficie d\'un délai d\'annulation prolongé et présenterai un justificatif sur demande.' });
        if (r.defect) B.push({ p: 'L\'annulation est motivée par un défaut, une non-conformité ou une non-livraison ; aucun frais d\'annulation ne peut donc m\'être facturé.' });
        if (v.reason) B.push({ p: 'Motif (que je choisis de préciser) : ' + v.reason });
        B.push({ p: 'Je vous demande de :' });
        if (r.t === 'ongoing') {
          B.push({ n: 'Cesser tout prélèvement dans un délai de ' + (v.how === 'mail' ? '6 jours ouvrables' : '3 jours ouvrables') + ' à compter de la réception de la présente.' });
          B.push({ n: 'Rembourser toute somme versée d\'avance pour la période postérieure à l\'annulation.' });
        } else {
          B.push({ n: 'Annuler la transaction et rembourser mon paiement sous 14 jours' + (r.defect ? ', sans aucune retenue.' : (r.fee ? ', déduction faite de frais d\'annulation de ₪' + money(r.fee) + ' au maximum.' : '.')) });
          B.push({ n: 'Annuler tout prélèvement futur, y compris les échéances de paiement par carte bancaire.' });
        }
        B.push({ n: 'M\'adresser une confirmation écrite de l\'annulation et de sa date d\'effet.' });
      } else if (mode === 'remind') {
        B.push({ p: 'Le ' + (fmt(pd(v.sent)) || '_______') + ' Je vous ai informé de mon annulation de la transaction, et à ce jour je n\'ai pas reçu ce qui m\'est dû.' });
        B.push({ p: 'Merci de finaliser l\'annulation et le remboursement' + (r.price ? ' pour ₪' + money(r.price - r.fee) : '') + ' sous 14 jours, et de le confirmer par écrit.' });
        B.push({ p: 'Faute de réponse, j\'envisagerai une action en justice, incluant une demande de dommages-intérêts punitifs au titre de l\'article 31A de la loi sur la protection du consommateur.' });
      } else {
        B.push({ p: 'J\'ai annulé la transaction le ' + (fmt(pd(v.sent)) || '_______') + ', et j\'ai pourtant été débité de ₪' + (v.over || '_______') + '.' });
        B.push({ p: 'Merci de rembourser ce montant sous 14 jours, de cesser tout nouveau prélèvement et de le confirmer par écrit.' });
        B.push({ p: 'À défaut de remboursement, je demanderai également à ma banque ou à l\'émetteur de ma carte de contester ce prélèvement, et j\'envisagerai une action en justice.' });
      }
      B.push({ p: 'Cordialement,' }); B.push({ p: v.or('name') });
      if (mode === 'cancel' && r.left !== null && r.left < 0 && r.t !== 'ongoing') W.push('Selon la date saisie, le délai légal d\'annulation est dépassé. Vérifiez si l\'entreprise accorde un délai supplémentaire, ou s\'il y a eu un défaut ou une tromperie.');
      W.push('Conservez la preuve d\'envoi : une capture d\'écran, une confirmation par e-mail ou un accusé de réception de lettre recommandée. Il s\'agit d\'un modèle de lettre, pas d\'un avis juridique.');
      return { title: title, blocks: B, warn: W };
    }
  };

  // מילוי מהיר לשירותים נפוצים
  var QUICK = {
    gym: ['ongoing', 'Abonnement à une salle de sport'], cell: ['ongoing', 'Forfait téléphonique mobile'], net: ['ongoing', 'Internet / service TV'],
    app: ['ongoing', 'Abonnement à une application ou un service numérique'], course: ['ongoing', 'Inscription à un cours ou une formation en cours'], online: ['remote', 'Produit acheté sur un site web'], phone: ['remote', 'Transaction effectuée par téléphone']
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
    var body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//hakelim.com//bitul-iska//HE', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@hakelim.com', 'DTSTAMP:' + day + 'T090000', 'DTSTART;VALUE=DATE:' + day, 'SUMMARY:Annulation de transaction – vérifiez que le remboursement est bien arrivé et qu\'il n\'y a plus de prélèvements', 'DESCRIPTION:https://hakelim.com/kelim/mismach/bitul-iska/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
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
