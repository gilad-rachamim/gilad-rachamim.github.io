// טופס בקשת ההקדשה (/kelim/shiduchim/hakdasha/). נשמר בשרת shiduchim; האישור והתשלום ידניים.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hakdasha', { how: how }); }
  var form = $('hk-form'), st = { kind: 'zivug', span: 'day' };
  function text() {
    var name = form.elements.name.value.trim() || 'Israel ben Sará', when = st.span === 'week' ? 'Esta semana' : 'Hoje';
    var female = /(^|\s)בת(\s|$)/.test(name);
    var what = { zivug: (female ? 'ao zivug de ' : 'ao zivug de ') + name, refua: (female ? 'pela saúde de ' : 'pela saúde de ') + name, ilui: 'pela elevação da alma de ' + name, hodaya: 'em gratidão por um casamento: ' + name }[st.kind];
    return when + ' o site é dedicado ' + what;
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
  var ERR = { name: 'Digite um nome para a dedicatória.', date: 'Escolha uma data.', contact: 'Digite um e-mail ou um telefone para que possamos confirmar com você.', limit: 'Hoje chegaram solicitações demais. Escreva para Gilad Rachamim pelo WhatsApp.' };
  function say(t, bad) { var m = $('hk-msg'); m.textContent = t; m.className = 'sh-msg' + (bad ? ' err' : ''); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = { kind: st.kind, span: st.span, name: form.elements.name.value.trim(), date: form.elements.date.value, contact: form.elements.contact.value.trim(), note: form.elements.note.value.trim() };
    var bad = data.name.length < 2 ? 'name' : !data.date ? 'date' : data.contact.length < 5 ? 'contact' : '';
    if (bad) { say(ERR[bad], true); return; }
    // הקישור לווטסאפ מוכן תמיד, גם אם השרת לא זמין
    $('hk-wa').href = 'https://wa.me/972584049049?text=' + encodeURIComponent('Solicitação de dedicatória no «Kesher LeJaim»: ' + text() + ', a partir de ' + data.date.split('-').reverse().join('.') + '.');
    var btn = form.querySelector('[type="submit"]'); btn.disabled = true; say('Enviando…');
    window.shApi('/hakdasha', data).then(function (j) {
      btn.disabled = false;
      if (j.error) { say(ERR[j.error] || 'Não foi possível salvar agora. Você pode enviar a solicitação pelo WhatsApp.', true); $('hk-after').hidden = false; return; }
      say('Solicitação recebida. Falta o pagamento abaixo, e você também pode me avisar pelo WhatsApp para uma confirmação rápida.'); $('hk-after').hidden = false; used('request');
      $('tashlum').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }).catch(function () { btn.disabled = false; say('No momento não há conexão com o servidor. Você pode enviar a solicitação pelo WhatsApp.', true); $('hk-after').hidden = false; });
  });
})();
