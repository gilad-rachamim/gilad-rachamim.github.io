// הכנה לראיון עבודה: שאלות נפוצות + התשובות שלי + מה אני רוצה לשאול → דף אחד להדפסה (שלושה סגנונות) או לווטסאפ.
// נשמר בטלפון (localStorage).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('re-form'), card = $('re-card');
  if (!form || !card) return;
  var KEY = 'kelim-avoda-reayon', TOOL = 'avoda_reayon';
  var QS = [
    ['q1', 'Tell me a bit about yourself'],
    ['q2', 'Why do you want to work here in particular?'],
    ['q3', 'What did you do in your last job?'],
    ['q4', 'What are you good at?'],
    ['q5', 'What is harder for you, and how do you deal with it?'],
    ['q6', 'Tell me about a time you solved a problem at work'],
    ['q7', 'How do you get along with others and with a manager?'],
    ['q8', 'Why did you leave your last job?'],
    ['q9', 'When can you start, and during which hours?'],
    ['q10', 'Why should we choose you?']
  ];
  var FIELDS = ['at', 'when', 'where', 'ask', 'bring'].concat(QS.map(function (q) { return q[0]; }));
  var EX = { demo: 1, theme: 'lavan', blank: 0, at: 'Logistics center, warehouse worker position', when: 'Tuesday, 10:00', where: 'Industrial zone, 2nd floor. Ask for Sarit from HR.',
    q1: 'I\'m 27, I live in Ashkelon. I worked three years as a delivery courier and two years in a warehouse. I like organized, physical work.',
    q2: 'I heard from a friend who works here that things are organized and people are treated well. I\'m looking for a stable place for the long term.',
    q3: 'Receiving goods, counting inventory and organizing the warehouse. This past year I also trained new workers.',
    q4: 'Responsibility and punctuality. When I say I\'m coming, I come.',
    q5: 'Sometimes a lot of noise and chaos is hard for me. I work from a list and tidy up my area so it\'s quiet and clear.',
    q6: 'A truck once arrived with the wrong order. I stopped, checked against the invoice, and called the supplier before the goods came in.',
    q7: 'Good. I listen, I ask when something isn\'t clear, and I don\'t take offense at feedback.',
    q8: 'The warehouse moved to another city, and I wanted to work close to home.',
    q9: 'In two weeks. Mornings and afternoons, night shifts less so.',
    q10: 'Because I have experience in exactly this, and I\'m here to work for the long term.',
    ask: 'What does a regular workday look like in this role?\nWho would be my direct manager?\nWhat does training look like at the start?\nWhen can I expect an answer?',
    bring: 'Printed resume, forklift course certificate, recommendation letter' };
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  var st;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null') || copy(EX); } catch (e) { st = copy(EX); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function v(k) { return String(st[k] || '').trim(); }
  function lines(k) { return v(k).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); }
  function used(how) { if (window.toolUsed) window.toolUsed(TOOL, { how: how, theme: st.theme }); }
  $('re-qs').innerHTML = QS.map(function (q) {
    return '<div class="field"><label for="re-' + q[0] + '">' + q[1] + '</label><textarea id="re-' + q[0] + '" name="' + q[0] + '" maxlength="500"></textarea></div>';
  }).join('');
  var text = '';
  function draw() {
    $('re-demo').hidden = !st.demo;
    var th = st.theme || 'lavan';
    card.className = 'av-card t-' + th;
    [].forEach.call($('re-theme').children, function (b) { b.classList.toggle('on', b.getAttribute('data-t') === th); });
    var shown = QS.filter(function (q) { return v(q[0]) || st.blank; });
    var ask = lines('ask');
    var h = '<h3>Interview preparation</h3><p class="s2">' + esc(v('at') || 'Where, and for what position') + '</p>' +
      ((v('when') || v('where')) ? '<p class="ct">' + [v('when'), v('where')].filter(Boolean).map(esc).join(' · ') + '</p>' : '');
    if (shown.length) h += '<h4>What I want to say</h4>' + shown.map(function (q) {
      return '<div class="qa"><b>' + q[1] + '</b><p class="ans' + (v(q[0]) ? '' : ' blank') + '">' + esc(v(q[0])) + '</p></div>';
    }).join('');
    if (ask.length) h += '<h4>What I want to ask</h4><ol>' + ask.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if (v('bring')) h += '<h4>What to bring</h4><p class="nt">' + esc(v('bring')) + '</p>';
    if (!shown.length && !ask.length) h += '<p class="s2">Fill in the form above, and the page is built here.</p>';
    h += '<p class="ft">Breathe, smile, and speak in my own words.</p>';
    card.innerHTML = h;
    text = '*Interview preparation*' + (v('at') ? '\n' + v('at') : '') + (v('when') ? '\n' + v('when') : '') + (v('where') ? '\n' + v('where') : '') +
      QS.filter(function (q) { return v(q[0]); }).map(function (q) { return '\n\n*' + q[1] + '*\n' + v(q[0]); }).join('') +
      (ask.length ? '\n\n*What I want to ask*\n' + ask.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n') : '') +
      (v('bring') ? '\n\n*What to bring*\n' + v('bring') : '');
    $('re-wa').href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
  }
  function fill() { FIELDS.forEach(function (k) { form.querySelector('[name=' + k + ']').value = st[k] || ''; }); $('re-blank').checked = !!st.blank; }
  form.addEventListener('input', function (e) {
    if (e.target.id === 're-blank') { st.blank = e.target.checked ? 1 : 0; save(); draw(); return; }
    FIELDS.forEach(function (k) { st[k] = form.querySelector('[name=' + k + ']').value; });
    st.demo = 0; save(); draw();
  });
  $('re-theme').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    st.theme = b.getAttribute('data-t'); save(); draw();
  });
  function clear() { st = { demo: 0, theme: st.theme, blank: 1 }; save(); fill(); draw(); }
  $('re-clear').addEventListener('click', clear);
  $('re-new').addEventListener('click', function () { if (st.demo || confirm('Clear the whole page?')) clear(); });
  $('re-print').addEventListener('click', function () { used('print'); window.print(); });
  $('re-wa').addEventListener('click', function () { used('wa'); });
  fill(); draw();
})();
