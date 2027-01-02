// טופס בקשת ההקדשה (/kelim/shiduchim/hakdasha/). נשמר בשרת shiduchim; האישור והתשלום ידניים.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hakdasha', { how: how }); }
  var form = $('hk-form'), st = { kind: 'zivug', span: 'day' };
  function text() {
    var name = form.elements.name.value.trim() || 'ישראל בן שרה', when = st.span === 'week' ? 'השבוע' : 'היום';
    var female = /(^|\s)בת(\s|$)/.test(name);
    var what = { zivug: (female ? 'לזיווגה של ' : 'לזיווגו של ') + name, refua: (female ? 'לרפואתה של ' : 'לרפואתו של ') + name, ilui: 'לעילוי נשמת ' + name, hodaya: 'להודיה על חתונה: ' + name }[st.kind];
    return when + ' האתר מוקדש ' + what;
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
  var ERR = { name: 'כתבו שם להקדשה.', date: 'בחרו תאריך.', contact: 'כתבו מייל או טלפון, כדי שנוכל לאשר.', limit: 'נשלחו הרבה בקשות היום. כתבו לגילעד רחמים בווטסאפ.' };
  function say(t, bad) { var m = $('hk-msg'); m.textContent = t; m.className = 'sh-msg' + (bad ? ' err' : ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = { kind: st.kind, span: st.span, name: form.elements.name.value.trim(), date: form.elements.date.value, contact: form.elements.contact.value.trim(), note: form.elements.note.value.trim() };
    var bad = data.name.length < 2 ? 'name' : !data.date ? 'date' : data.contact.length < 5 ? 'contact' : '';
    if (bad) { say(ERR[bad], true); return; }
    // הקישור לווטסאפ מוכן תמיד, גם אם השרת לא זמין
    $('hk-wa').href = 'https://wa.me/972584049049?text=' + encodeURIComponent('בקשת הקדשה ב"קשר לחיים": ' + text() + ', מתאריך ' + data.date.split('-').reverse().join('.') + '.');
    var btn = form.querySelector('[type="submit"]'); btn.disabled = true; say('שולח…');
    window.shApi('/hakdasha', data).then(function (j) {
      btn.disabled = false;
      if (j.error) { say(ERR[j.error] || 'לא הצלחנו לשמור כרגע. אפשר לשלוח את הבקשה בווטסאפ.', true); $('hk-after').hidden = false; return; }
      say('הבקשה התקבלה. נשאר לשלם למטה, ואפשר גם לעדכן אותי בווטסאפ כדי שאאשר מהר.'); $('hk-after').hidden = false; used('request');
      $('tashlum').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function () { btn.disabled = false; say('אין חיבור לשרת כרגע. אפשר לשלוח את הבקשה בווטסאפ.', true); $('hk-after').hidden = false; });
  });
})();
