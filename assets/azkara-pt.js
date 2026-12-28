// מודעת אזכרה ושלושים (כלי קודש): שלושים, אזכרה שנתית, הקמת מצבה, ימי השבעה → תמונה שקטה וטקסט לווטסאפ.
(function () {
  'use strict';
  var KINDS = {
    shloshim: { head: 'Azcará', line: 'Shloshim (30 dias) do falecimento de' },
    shana: { head: 'Azcará', line: 'Um ano do falecimento de' },
    yahrzeit: { head: 'Azcará', line: 'Aniversário do falecimento de' },
    matzeva: { head: 'Colocação da matzevá', line: 'Junto ao túmulo de' },
    shiva: { head: 'Dias de shivá', line: 'A família está de shivá pelo falecimento de' }
  };
  var $ = function (id) { return document.getElementById(id); };
  function K(api) { return KINDS[api.val('k')] || KINDS.shloshim; }
  function invite(api) { return api.val('k') === 'shiva' ? '' : 'Vamos nos reunir'; }
  window.KCard.init({
    form: 'az-form', canvas: 'az-canvas', key: 'kodesh-azkara-pt', tool: 'azkara', theme: 'stone', printSize: 'a5',
    keep: ['theme', 'size'],
    ids: { share: 'az-share', dl: 'az-dl', text: 'az-text', wa: 'az-wa', tip: 'az-tip', print: 'az-print' },
    onChange: function (api) {
      var sh = api.val('k') === 'shiva';
      $('az-date-l').textContent = sh ? 'Até quando' : 'Quando';
      $('az-date').placeholder = sh ? 'Até terça-feira de manhã, 15 de Kislev' : 'Terça-feira, 15 de Kislev';
      $('az-place-l').textContent = sh ? 'Endereço da casa de luto' : 'Onde';
      $('az-place').placeholder = sh ? 'Rua Herzl 10, Jerusalém' : 'Cemitério Har HaMenuchot, Jerusalém';
    },
    fname: function (api) { return K(api).head + (api.val('name') ? '-' + api.val('name') : ''); },
    draw: function (api, th, W, H, M) {
      var s = H > W * 1.3 ? 1.2 : 1, sh = api.val('k') === 'shiva';
      var when = [api.val('date'), api.val('time') ? (sh ? 'Horário de visitas: ' : 'às ') + api.val('time') : ''].filter(Boolean).join(' · ');
      api.stack([
        [K(api).head, '700', 70 * s, 'serif', th.title, 26 * s],
        [K(api).line, '400', 38 * s, 'sans', th.text, 14 * s],
        [api.val('name') || 'Nome do falecido ou da falecida z"l', '700', 66 * s, 'serif', th.title, 10 * s],
        api.val('rel') ? [api.val('rel'), '400', 34 * s, 'sans', th.sub, 10 * s] : null,
        ['—', '400', 30, 'sans', th.frame, 24 * s],
        invite(api) && (when || api.val('place')) ? [invite(api), '400', 34 * s, 'sans', th.sub, 8 * s] : null,
        when ? [when, '700', 40 * s, 'sans', th.text, 10 * s] : null,
        api.val('place') ? [api.val('place'), '400', 38 * s, 'sans', th.text, 14 * s] : null,
        api.val('note') ? [api.val('note'), 'italic 400', 32 * s, 'sans', th.sub, 14 * s] : null,
        api.val('family') ? ['', '400', 10, 'sans', th.text, 20 * s] : null,
        api.val('family') ? [api.val('family'), '700', 44 * s, 'serif', th.title, 26 * s] : null,
        ['תנצב"ה', '600', 34 * s, 'serif', th.sub, 0]
      ], W, M + 70, H - M - 70, W - 2 * M - 110);
    },
    text: function (api) {
      var sh = api.val('k') === 'shiva';
      var t = '*' + K(api).head + '*\n\n' + K(api).line + '\n*' + (api.val('name') || '') + '*' + (api.val('rel') ? '\n' + api.val('rel') : '') + '\n';
      if (api.val('date') || api.val('time')) t += '\n🕯️ ' + [api.val('date'), api.val('time') ? (sh ? 'Horário de visitas: ' : 'às ') + api.val('time') : ''].filter(Boolean).join(' · ');
      if (api.val('place')) t += '\n📍 ' + api.val('place') + '\nComo chegar: https://waze.com/ul?q=' + encodeURIComponent(api.val('place'));
      if (api.val('note')) t += '\n\n' + api.val('note');
      if (api.val('family')) t += '\n\n' + api.val('family');
      return t + '\n\nתנצב"ה';
    }
  });
})();
