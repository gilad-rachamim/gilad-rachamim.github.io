// טופס בקשת ההקדשה (/kelim/shiduchim/hakdasha/). נשמר בשרת shiduchim; האישור והתשלום ידניים.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hakdasha', { how: how }); }
  var form = $('hk-form'), st = { kind: 'zivug', span: 'day' };
  function text() {
    var name = form.elements.name.value.trim() || 'Israël ben Sarah', when = st.span === 'week' ? 'Cette semaine' : 'Aujourd’hui';
    var female = /(^|\s)בת(\s|$)/.test(name);
    var what = { zivug: (female ? 'au zivoug de' : 'au zivoug de') + name, refua: (female ? 'à la guérison de' : 'à la guérison de') + name, ilui: 'à l’élévation de l’âme de' + name, hodaya: 'en remerciement d’un mariage :' + name }[st.kind];
    return when + ', le site est dédié' + what;
  }
  function preview() { $('hk-preview').textContent = text(); }
  ['kind', 'span'].forEach(function (k) {
    $('hk-' + k).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[k] = b.value; preview();
    });
  });
  form.elements.name.addEventListener('input', preview);
  var d = new Date(); form.elements.date.min = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  var ERR = { name: 'Écrivez un nom pour la dédicace.', date: 'Choisissez une date.', contact: 'Indiquez un e-mail ou un téléphone pour que nous puissions confirmer.', limit: 'Trop de demandes aujourd’hui. Écrivez à Gilad Rachamim sur WhatsApp.' };
  function say(t, bad) { var m = $('hk-msg'); m.textContent = t; m.className = 'sh-msg' + (bad ? ' err' : ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = { kind: st.kind, span: st.span, name: form.elements.name.value.trim(), date: form.elements.date.value, contact: form.elements.contact.value.trim(), note: form.elements.note.value.trim() };
    var bad = data.name.length < 2 ? 'name' : !data.date ? 'date' : data.contact.length < 5 ? 'contact' : '';
    if (bad) { say(ERR[bad], true); return; }
    // הקישור לווטסאפ מוכן תמיד, גם אם השרת לא זמין
    $('hk-wa').href = 'https://wa.me/972584049049?text=' + encodeURIComponent('Demande de dédicace sur « Kesher LaHaïm » :' + text() + ', à partir du' + data.date.split('-').reverse().join('.') + '.');
    var btn = form.querySelector('[type="submit"]'); btn.disabled = true; say('Envoi…');
    window.shApi('/hakdasha', data).then(function (j) {
      btn.disabled = false;
      if (j.error) { say(ERR[j.error] || 'Impossible d’enregistrer pour l’instant. Vous pouvez envoyer la demande sur WhatsApp.', true); $('hk-after').hidden = false; return; }
      say('Demande reçue. Il reste à payer ci-dessous, et vous pouvez aussi me prévenir sur WhatsApp pour une confirmation rapide.'); $('hk-after').hidden = false; used('request');
      $('tashlum').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function () { btn.disabled = false; say('Pas de connexion au serveur pour le moment. Vous pouvez envoyer la demande sur WhatsApp.', true); $('hk-after').hidden = false; });
  });
})();
