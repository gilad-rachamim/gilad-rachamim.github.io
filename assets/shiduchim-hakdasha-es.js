// טופס בקשת ההקדשה (/kelim/shiduchim/hakdasha/). נשמר בשרת shiduchim; האישור והתשלום ידניים.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hakdasha', { how: how }); }
  var form = $('hk-form'), st = { kind: 'zivug', span: 'day' };
  function text() {
    var name = form.elements.name.value.trim() || 'Israel ben Sará', when = st.span === 'week' ? 'Esta semana' : 'Hoy';
    var female = /(^|\s)בת(\s|$)/.test(name);
    var what = { zivug: (female ? 'al zivug de ' : 'al zivug de ') + name, refua: (female ? 'a la salud de ' : 'a la salud de ') + name, ilui: 'a la elevación del alma de ' + name, hodaya: 'en gratitud por una boda: ' + name }[st.kind];
    return when + ' el sitio está dedicado ' + what;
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
  var ERR = { name: 'Escriba un nombre para la dedicación.', date: 'Elija una fecha.', contact: 'Escriba un correo o un teléfono para que podamos confirmarle.', limit: 'Hoy llegaron demasiadas solicitudes. Escriba a Gilad Rachamim por WhatsApp.' };
  function say(t, bad) { var m = $('hk-msg'); m.textContent = t; m.className = 'sh-msg' + (bad ? ' err' : ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = { kind: st.kind, span: st.span, name: form.elements.name.value.trim(), date: form.elements.date.value, contact: form.elements.contact.value.trim(), note: form.elements.note.value.trim() };
    var bad = data.name.length < 2 ? 'name' : !data.date ? 'date' : data.contact.length < 5 ? 'contact' : '';
    if (bad) { say(ERR[bad], true); return; }
    // הקישור לווטסאפ מוכן תמיד, גם אם השרת לא זמין
    $('hk-wa').href = 'https://wa.me/972584049049?text=' + encodeURIComponent('Solicitud de dedicación en «Kesher LeJaim»: ' + text() + ', a partir del ' + data.date.split('-').reverse().join('.') + '.');
    var btn = form.querySelector('[type="submit"]'); btn.disabled = true; say('Enviando…');
    window.shApi('/hakdasha', data).then(function (j) {
      btn.disabled = false;
      if (j.error) { say(ERR[j.error] || 'No se pudo guardar por ahora. Puede enviar la solicitud por WhatsApp.', true); $('hk-after').hidden = false; return; }
      say('Solicitud recibida. Falta pagar más abajo, y también puede avisarme por WhatsApp para una confirmación rápida.'); $('hk-after').hidden = false; used('request');
      $('tashlum').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function () { btn.disabled = false; say('No hay conexión con el servidor por ahora. Puede enviar la solicitud por WhatsApp.', true); $('hk-after').hidden = false; });
  });
})();
