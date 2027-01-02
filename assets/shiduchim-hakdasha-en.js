// טופס בקשת ההקדשה (/kelim/shiduchim/hakdasha/). נשמר בשרת shiduchim; האישור והתשלום ידניים.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hakdasha', { how: how }); }
  var form = $('hk-form'), st = { kind: 'zivug', span: 'day' };
  function text() {
    var name = form.elements.name.value.trim() || 'Yisrael ben Sarah', when = st.span === 'week' ? 'This week' : 'Today';
    var female = /(^|\s)בת(\s|$)/.test(name);
    var what = { zivug: (female ? 'For finding a match for ' : 'For finding a match for ') + name, refua: (female ? 'For the recovery of ' : 'For the recovery of ') + name, ilui: 'In memory of ' + name, hodaya: 'In thanks for a wedding: ' + name }[st.kind];
    return when + ' The site is dedicated ' + what;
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
  var ERR = { name: 'Enter a name for the dedication.', date: 'Choose a date.', contact: 'Enter an email or phone number so we can confirm.', limit: 'Many requests were sent today. Message Gilad Rachamim on WhatsApp.' };
  function say(t, bad) { var m = $('hk-msg'); m.textContent = t; m.className = 'sh-msg' + (bad ? ' err' : ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = { kind: st.kind, span: st.span, name: form.elements.name.value.trim(), date: form.elements.date.value, contact: form.elements.contact.value.trim(), note: form.elements.note.value.trim() };
    var bad = data.name.length < 2 ? 'name' : !data.date ? 'date' : data.contact.length < 5 ? 'contact' : '';
    if (bad) { say(ERR[bad], true); return; }
    // הקישור לווטסאפ מוכן תמיד, גם אם השרת לא זמין
    $('hk-wa').href = 'https://wa.me/972584049049?text=' + encodeURIComponent('Dedication request on "Kesher LaChaim": ' + text() + ', from date ' + data.date.split('-').reverse().join('.') + '.');
    var btn = form.querySelector('[type="submit"]'); btn.disabled = true; say('Sending…');
    window.shApi('/hakdasha', data).then(function (j) {
      btn.disabled = false;
      if (j.error) { say(ERR[j.error] || 'We couldn\'t save it just now. You can send the request on WhatsApp.', true); $('hk-after').hidden = false; return; }
      say('Your request was received. All that\'s left is to pay below, and you can also let me know on WhatsApp so I can confirm quickly.'); $('hk-after').hidden = false; used('request');
      $('tashlum').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function () { btn.disabled = false; say('Can\'t connect to the server right now. You can send the request on WhatsApp.', true); $('hk-after').hidden = false; });
  });
})();
