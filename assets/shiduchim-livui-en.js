// מלווה הקשר (/kelim/shiduchim/livui/): סולם שלבים, יומן פגישות, נוסחים מוכנים ודיווח אנונימי.
// כל היומן נשמר רק בטלפון: 'sh-livui' = { stage, log:[{d,h,n}] }. לשרת נשלח רק סוג אירוע (meet_first / meet_continue / engaged).
(function () {
  'use strict';
  var KEY = 'sh-livui', GAP_DAYS = 5;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_livui', { how: how }); }

  var STAGES = [
    { k: 'hatzaa', n: 'Suggestion', do: 'Before saying yes: check with two or three people who really know the person, and ask about character, not only facts.',
      qs: ['What shared foundation is important to me for us to have?', 'What do I already know, and what am I still missing before I agree to meet?', 'Who is the person I can ask for an honest opinion?'],
      bad: 'Deciding by a photo and resume alone, or by how many lines were written about the person.', cheer: 'I\'m here along the way. Good research now saves a lot of heartache later.' },
    { k: 'sicha', n: 'First contact', do: 'A short phone call or messages: introduce yourself, set a date, and don\'t try to decide anything.',
      qs: ['How do I want to come across: warm, direct and relaxed?', 'What two easy questions will I ask?', 'When and where is it convenient for both of us to meet?'],
      bad: 'Very long conversations before meeting, which build expectations and fantasy instead of getting to know each other.', cheer: 'A short, warm call is all you need. The date is the real place.' },
    { k: 'pgisha1', n: 'Date 1', do: 'A pleasant, quiet place, one to two hours, light conversation with open questions. Listen more than you talk.',
      qs: ['Was it pleasant to sit with him or her?', 'Did I feel I could be myself?', 'Do I want to get to know them more?'],
      bad: 'Interrogating, or deciding in the first five minutes. Sometimes nerves blur the impression.', cheer: 'A first date is only a beginning. It\'s enough that it was pleasant.' },
    { k: 'pgisha23', n: 'Dates 2–3', do: 'Move on to deeper questions: what a good home looks like, what matters in daily life, how to cope with difficulty.',
      qs: ['What does a good Shabbat look like in our home?', 'What won\'t I give up, and where am I flexible?', 'How does he or she behave when something goes wrong?'],
      bad: 'Hiding an important topic for fear it will rule you out. Better to check gently and early.', cheer: 'Gentle honesty now builds trust for years.' },
    { k: 'ramaim', n: 'Getting serious', do: 'Say out loud what you feel. Consult someone close, and make sure you\'re truly heading the same way.',
      qs: ['Do I feel calm at their side?', 'Is there one big topic we haven\'t talked about yet?', 'What does my close advisor see from the outside?'],
      bad: 'Carrying on out of habit or fear of hurting, without asking yourself whether this is really it.', cheer: 'Getting this far isn\'t something to take for granted. Keep going at your own pace.' },
    { k: 'mishpachot', n: 'Meeting the families', do: 'Arrange a relaxed introduction, agree who will tell what, and make sure the two of you are still talking to each other too.',
      qs: ['What is important to me that my family understands about him or her?', 'How will we look after our relationship along the way?', 'Who in the family can help us stay calm?'],
      bad: 'Turning the meeting into a test for the families instead of a celebration of the couple.', cheer: 'This is an exciting stage. Take a deep breath, and smile.' },
    { k: 'erusin', n: 'Engagement', do: 'Start planning the event, share out the tasks, and protect quality time away from the planning.',
      qs: ['What matters to both of us about the event?', 'How do we split the costs and tasks?', 'How will we stay calm when the pressure rises?'],
      bad: 'Letting the planning swallow the relationship itself.', cheer: 'Mazal tov! We\'re happy to have been a small part of the way.' },
    { k: 'chatuna', n: 'Wedding', do: 'Finish the preparations, send invitations and collect RSVPs, and remember to enjoy the day.',
      qs: ['What is the one thing we most want to happen on this day?', 'Who will help us on the day itself?', 'How will we make ourselves a quiet moment?'],
      bad: 'Getting so caught up in small details that you miss the joy.', cheer: 'Up to the chuppah, and after it. I\'m here along the way.' }
  ];

  var TPL = [
    { t: 'Continue – after a good date', x: 'Hi [name], thank you for the date, I had a really nice time. I\'d be happy to continue and get to know you more. When is it convenient for you to meet again?' },
    { t: 'End respectfully', x: 'Hi [name], thank you so much for your time and for the pleasant date. After thinking about it, I don\'t feel we\'re a match, and I wanted to tell you honestly. I wish you great success and hope you find the right person for you.' },
    { t: 'Ask a friend or employer for a reference', x: 'Hi [name], I\'m currently meeting [nickname] through a shidduch, and you know them. I\'d be grateful if you could tell me honestly about their character, how they treat people, and your impression. Everything will stay between us, and thank you in advance.' },
    { t: 'Ask the shadchan for information', x: 'Hello [shadchan\'s name], thank you for the suggestion. Before I decide, I\'d like to hear a bit more: about their way of life, their character and what they\'re looking for. Can we talk at a time that suits you?' },
    { t: 'Thank the shadchan or friend who suggested the match', x: 'Hi [name], I wanted to thank you from the bottom of my heart for the suggestion and the thought. It made a big difference to us. Thank you for thinking of us, and may you celebrate many joys of your own.' }
  ];

  function load() { try { var j = JSON.parse(get(KEY) || 'null'); if (j && j.log) return j; } catch (e) {} return { stage: 'hatzaa', log: [] }; }
  var st = load();
  function save() { set(KEY, JSON.stringify(st)); }
  function copy(text, btn) {
    var old = btn.textContent;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () {
      btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = old; }, 2500);
    }).catch(function () { window.prompt('To copy:', text); });
  }

  // ---------- סולם שלבים ----------
  function stageBtns() {
    var box = $('lv-stages'); box.textContent = '';
    STAGES.forEach(function (s) {
      var b = el('button', '', s.n); b.type = 'button'; b.setAttribute('aria-pressed', s.k === st.stage ? 'true' : 'false');
      b.onclick = function () { st.stage = s.k; save(); stageBtns(); card(); used('stage'); };
      box.appendChild(b);
    });
  }
  function card() {
    var s = STAGES.filter(function (x) { return x.k === st.stage; })[0], c = $('lv-card'); c.textContent = '';
    c.appendChild(el('h3', '', s.n));
    c.appendChild(el('p', '', 'What to do now: ' + s.do));
    c.appendChild(el('p', '', '3 questions to think about:'));
    var ul = el('ul', 'sh-q'); s.qs.forEach(function (q) { ul.appendChild(el('li', '', q)); }); c.appendChild(ul);
    c.appendChild(el('p', '', 'Common mistake: ' + s.bad));
    c.appendChild(el('p', '', s.cheer));
  }

  // ---------- יומן ----------
  function dayDiff(iso) { var a = new Date(iso + 'T00:00:00'), b = new Date(); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); }
  function nudge() {
    var n = $('lv-nudge'); n.textContent = ''; n.hidden = true;
    if (!st.log.length) return;
    var last = st.log[0];
    if (last.h === 'Not a match' || !last.d) return;
    var gap = dayDiff(last.d);
    if (gap >= GAP_DAYS) {
      n.hidden = false;
      n.appendChild(el('b', '', 'It\'s been ' + gap + ' days since your last date. Continue, or close it respectfully?'));
      var row = el('div', 'sh-row'); row.style.marginTop = '.6rem';
      [[0, 'Copy a message to continue'], [1, 'Copy a message to end respectfully']].forEach(function (p) {
        var b = el('button', 'btn btn-line btn-sm', p[1]); b.type = 'button'; b.onclick = function () { copy(TPL[p[0]].x, b); used('nudge_copy'); }; row.appendChild(b);
      });
      n.appendChild(row);
    }
  }
  function list() {
    var ol = $('lv-list'); ol.textContent = '';
    st.log.forEach(function (e, i) {
      var li = el('li'); li.appendChild(el('b', '', (e.d || '') + (e.h ? ' · ' + e.h : '')));
      li.appendChild(document.createTextNode(e.n || ''));
      var del = el('button', 'sh-link', 'Delete'); del.type = 'button'; del.onclick = function () { st.log.splice(i, 1); save(); list(); nudge(); };
      li.appendChild(del); ol.appendChild(li);
    });
  }
  var form = $('lv-form');
  form.elements.date.value = new Date().toISOString().slice(0, 10);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = form.elements.date.value, h = form.elements.how.value, n = form.elements.note.value.trim();
    if (!d || (!h && !n)) { $('lv-msg').textContent = 'Choose a date, and at least how it went or a few words.'; $('lv-msg').className = 'sh-msg err'; return; }
    st.log.unshift({ d: d, h: h, n: n }); st.log.sort(function (a, b) { return a.d < b.d ? 1 : -1; }); save(); list(); nudge();
    form.elements.note.value = ''; form.elements.how.value = '';
    $('lv-msg').textContent = 'Saved on your phone.'; $('lv-msg').className = 'sh-msg'; used('log');
  });

  // ---------- נוסחים ----------
  var tpl = $('lv-tpl');
  TPL.forEach(function (t) {
    var c = el('div', 'sh-msgcard'); c.style.marginBottom = '.7rem';
    c.appendChild(el('h3', '', t.t)); c.appendChild(el('p', '', t.x));
    var b = el('button', 'btn btn-line btn-sm', 'Copy'); b.type = 'button'; b.onclick = function () { copy(t.x, b); used('tpl'); };
    c.appendChild(b); tpl.appendChild(c);
  });

  // ---------- דיווח אנונימי ----------
  var reps = document.querySelectorAll('[data-rep]');
  Array.prototype.forEach.call(reps, function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-rep');
      if (window.shEv) window.shEv(t, true);
      $('lv-rep-msg').textContent = 'Thank you! Counted without your name or any details.';
      if (t === 'engaged') { $('lv-mazal').hidden = false; set('sh-engaged', '1'); $('lv-mazal').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      used('report_' + t);
    });
  });
  if (get('sh-engaged')) $('lv-mazal').hidden = false;

  // ---------- פנייה במייל: משתמשים בקישור המייל שכבר קיים בתחתית האתר ----------
  var m = document.querySelector('footer a[href^="mailto:"]') || document.querySelector('a[href^="mailto:"]');
  if (m) $('lv-mail').href = m.getAttribute('href').split('?')[0] + '?subject=' + encodeURIComponent('Relationship companion – Kesher LaChaim');

  stageBtns(); card(); list(); nudge();
})();
