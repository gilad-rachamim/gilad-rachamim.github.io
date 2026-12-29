// הודעה ראשונה (/kelim/shiduchim/hodaa-rishona/): 3 נוסחים לפי 3 דברים מהכרטיס ו-2 על עצמי, ו"איך אומרים לא בכבוד".
// תבניות בלבד, בדפדפן. שום טקסט לא נשלח לשרת.
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function used(how) { if (window.toolUsed) window.toolUsed('shiduchim_hodaa', { how: how }); }
  var st = { to: 'f', me: 'm', variant: 0, no: 'f' };
  function v(id) { return $(id).value.trim().replace(/[.!?,]+$/, ''); }
  function g(who, m, f) { return who === 'f' ? f : m; }
  function list(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + '' + a[a.length - 1]; }

  function build() {
    var name = v('sm-name'), things = [v('sm-a'), v('sm-b'), v('sm-c')].filter(Boolean), mine = [v('sm-d'), v('sm-e')].filter(Boolean), myName = v('sm-my');
    if (!things.length) return null;
    var T = st.to, M = st.me, first = things[0], all = list(things), me = list(mine), n = st.variant % 3;
    var hi = name ? 'Hi ' + name : 'Hi', sign = myName ? '\n' + myName : '';
    var q = g(T, ['What do you like most about it?', 'How did it start for you?', 'Do you have a good story from there?'], ['What do you like most about it?', 'How did it start for you?', 'Do you have a good story from there?'])[n];
    var warm = [
      hi + ', nice to meet you.\nI read your profile, and what you wrote about ' + first + ' really spoke to me.' + (me ? '\nA bit about me: ' + me + '.' : '') + '\nI\'d love to get to know you if it feels right for you too. ' + q + sign,
      hi + ' :)\nSomething in your profile made me smile, especially ' + first + '.' + (me ? '\nAnd from my side: ' + me + '.' : '') + '\nWould you like to get acquainted? ' + q + sign,
      hi + ', have a good week.\nWhat I read about you really resonated, especially ' + '"' + first + '".' + (me ? '\nAbout me in short: ' + me + '.' : '') + '\nIf it feels right to you too, ' + g(T, 'I\'d love to hear from you', 'I\'d love to hear from you') + '. ' + q + sign
    ][n];
    var light = [
      hi + '! I saw ' + first + ', and knew I just had' + g(M, '', '') + ' to ask: ' + q + (me ? '\n(In return I\'ll tell you about ' + me + ')' : '') + sign,
      hi + ', an important opening question: ' + first + ' – an old love or a new discovery?' + (me ? '\nFor me it\'s ' + me + '.' : '') + sign,
      hi + '! We have things to talk about: ' + all + '.' + (me ? '\nAnd I\'ll ' + g(M, 'add', 'add') + ' to the list: ' + me + '.' : '') + '\nWhere do we start?' + sign
    ][n];
    var direct = [
      hi + ', ' + (myName ? 'my name is ' + myName + '. ' : '') + 'I read your profile and I\'m ' + g(M, 'interested', 'interested') + ' in getting to know you with a serious relationship in mind.\nWhat drew me: ' + all + '.' + (me ? '\nAbout me: ' + me + '.' : '') + '\nWould you like to talk?',
      hi + '. I\'m writing because I saw a shared direction: ' + all + '.' + (me ? '\nBriefly about me: ' + me + '.' : '') + '\nIf it suits you, we could start with a short call this week.' + sign,
      hi + ', I\'d love to get to know you. What stood out to me: ' + all + '.' + (me ? '\nAs for me: ' + me + '.' : '') + '\n' + g(T, 'Let me know', 'Let me know') + ' if this suits you, and if not, that\'s completely fine and good luck.' + sign
    ][n];
    return [['Warm', warm], ['Light', light], ['Straightforward', direct]];
  }

  function card(title, text, how) {
    var d = document.createElement('div'); d.className = 'sh-msgcard';
    var h = document.createElement('h3'); h.textContent = title; var p = document.createElement('p'); p.textContent = text;
    var row = document.createElement('div'); row.className = 'sh-row';
    var c = document.createElement('button'); c.type = 'button'; c.className = 'btn btn-line btn-sm'; c.textContent = 'Copy';
    c.onclick = function () {
      (navigator.clipboard ? navigator.clipboard.writeText(p.textContent) : Promise.reject()).then(function () { c.textContent = 'Copied ✓'; setTimeout(function () { c.textContent = 'Copy'; }, 2000); }).catch(function () { window.prompt('Copy this:', p.textContent); });
      used(how);
    };
    row.appendChild(c); d.appendChild(h); d.appendChild(p); d.appendChild(row); return d;
  }
  function show() {
    var box = $('sm-out'), r = build(); box.textContent = '';
    if (!r) { var p = document.createElement('p'); p.className = 'sh-msg'; p.textContent = 'Write at least one thing that appears in the profile.'; box.appendChild(p); return; }
    r.forEach(function (x) { box.appendChild(card('Version: ' + x[0], x[1], 'copy')); });
  }

  var NOS = [
    ['After a call or messages', function (t, m) { return 'Hi, thank you for ' + 'the conversation and for your honesty. I\'ve thought about it, and I feel' + g(m, '', '') + ' this isn\'t the right direction for me. ' + g(t, 'You\'re a good person', 'You\'re a good person') + ', and I hope' + g(m, '', '') + ' you find your soulmate soon.'; }],
    ['After a date', function (t, m) { return 'Hi, thank you for meeting and for your time. It was nice to get to know you, but I didn\'t feel the connection I\'m looking' + g(m, '', '') + ' for, so I won\'t be continuing. Lots of luck and good news.'; }],
    ['Not interested from the start', function (t, m) { return 'Hi, thank you for reaching out, I don\'t take that for granted. I don\'t feel' + g(m, '', '') + ' this is a match, and ' + g(m, 'I\'d rather', 'I\'d rather') + ' be honest than leave you ' + g(t, 'waiting', 'waiting') + '. Good luck!'; }],
    ['Ending a longer relationship', function (t, m) { return 'Hi, it\'s important to me to be ' + g(m, 'honest', 'honest') + ' with you. Despite the good things we had, I\'ve decided to end it. This isn\'t easy for me to write. Thank you for everything you gave, and ' + g(t, 'you deserve', 'you deserve') + ' a complete relationship. If you\'d like' + g(t, '', '') + ' to talk one time, ' + 'I\'m here to talk.'; }]
  ];
  function showNo() {
    var box = $('sm-no-out'); box.textContent = '';
    NOS.forEach(function (x) {
      var text = x[1](st.no, st.no === 'f' ? 'm' : 'f');
      if (st.no === 'f') text = text.replace('If you\'d like to talk', 'If you\'d like to talk');
      box.appendChild(card(x[0], text, 'copy_no'));
    });
  }

  function chips(id, key, then) {
    $(id).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      Array.prototype.forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      st[key] = b.value;
      if (key === 'to') st.me = b.value === 'f' ? 'm' : 'f';
      then();
    });
  }
  chips('sm-to', 'to', show); chips('sm-no', 'no', showNo);
  $('sm-form').addEventListener('submit', function (e) { e.preventDefault(); show(); used('build'); $('sm-out').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $('sm-more').addEventListener('click', function () { st.variant++; show(); used('variant'); });
  // הדוגמה מוחלפת בלחיצה הראשונה על שדה
  var cleared = false;
  $('sm-form').addEventListener('focusin', function (e) {
    if (cleared || e.target.tagName !== 'INPUT') return; cleared = true;
    Array.prototype.forEach.call(this.querySelectorAll('input'), function (i) { i.placeholder = i.value; i.value = ''; });
  });
  show(); showNo();
})();
