// הודעות מוכנות: מצבים × נוסחים, עם מילוי שם ({n}). שליחה בווטסאפ או העתקה. הבחירה האחרונה נשמרת בטלפון.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var box = $('hd-msgs');
  if (!box) return;
  var KEY = 'kelim-hodaot';
  var M = [
    ['late', 'Running late', [
      'Hi{,n}, I\'m running a bit late, I\'ll be there in about 15 minutes. Sorry for the wait 🙏',
      '{n}, just letting you know I\'m a few minutes late. Already on my way!',
      'Hello{ ,n}, I got stuck and I\'ll be about half an hour late. If that doesn\'t work for you, let\'s set another time. Sorry about this.']],
    ['cancel', 'Cancel or reschedule', [
      'Hi{,n}, I\'m really sorry, but I can\'t make it today. Could we meet another day this week?',
      '{n}, I had to cancel our plans, and I feel bad about it. When is a good time for you to reschedule?',
      'Hello{ ,n}, something came up that can\'t wait. Sorry for the late notice. I\'d love to reschedule whenever suits you.']],
    ['yes', 'Confirm attendance', [
      'Hi{,n}, we\'d love to come! Thank you for the invitation 😊',
      '{n}, we\'re confirming we\'ll be there, God willing. Looking forward!',
      'Thank you so much for the invitation{,n}. Unfortunately we can\'t make it, but we\'re with you in your joy and send our warmest wishes.']],
    ['thanks', 'Thank you', [
      'Hi{,n}, I wanted to say thank you from the bottom of my heart. It really helped me ❤',
      '{n}, thank you so much! I don\'t take it for granted at all. If you ever need anything, I\'m here.',
      'Thanks{ ,n} for a lovely evening. We had a great time, see you at happy occasions 🙂']],
    ['shalom', 'How are you?', [
      'Hi{,n}, it\'s been a long time! I was thinking of you today and wanted to ask how you are 🙂',
      '{n}, how are things? I miss you. Fancy a chat this week or meeting for coffee?',
      'Hello{ ,n}, just wanted to say I\'m thinking of you. I hope all is well.']],
    ['refua', 'Get well', [
      'Hi{,n}, I heard you\'re not feeling well. Wishing you a full and speedy recovery 🙏 Do you need anything?',
      '{n}, we\'re thinking of you and praying for your recovery. If we can help with anything – shopping, rides, the kids – just say.',
      'Get well soon{ ,n}! May you be back to full strength very soon. I\'m here for anything.']],
    ['nichum', 'Condolences', [
      '{n}, I share your sorrow with all my heart. May the Omnipresent comfort you among the other mourners of Zion and Jerusalem.',
      'Hi{,n}, I heard, and I\'m so sorry. I\'m here if you need anything, at any hour.',
      '{n}, there are no words. I\'m thinking of you and your family. May the Omnipresent comfort you, and may you know no further sorrow.']],
    ['mazal', 'Short mazal tov', [
      'Mazal tov{ ,n}! What great joy, may you have much nachat (pride and joy) 🎉',
      '{n}, heartfelt mazal tov! We share in your happiness ❤',
      'Mazal tov{ ,n}! Congratulations and every success, may we hear only good news.']],
    ['sorry', 'Sorry', [
      'Hi{,n}, I feel I hurt you, and it really wasn\'t intentional. I\'m sorry. It matters to me that we\'re okay.',
      '{n}, I was wrong, and I\'m asking your forgiveness. I\'d be glad to talk whenever suits you.']],
    ['ezra', 'Ask for help', [
      'Hi{,n}, I have a small favor to ask, and if it doesn\'t work that\'s completely fine: could you help me with something this week?',
      '{n}, I don\'t like to ask, but I need a bit of help. Do you have a few minutes to talk?']]
  ];
  var st = { k: 'late', n: '' };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) Object.keys(sv).forEach(function (k) { st[k] = sv[k]; }); } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // {n} = השם; {,n} = ", השם"; { ,n} = " השם". בלי שם: כולם נעלמים, ו-{n} בתחילת משפט הופך ל"היי".
  function fill(t, n) {
    n = (n || '').trim();
    if (!n) return t.replace(/^\{n\}, /, 'Hi, ').replace(/\{n\}, /g, '').replace(/\{,n\}|\{ ,n\}|\{n\}/g, '');
    return t.replace(/\{,n\}/g, ', ' + n).replace(/\{ ,n\}/g, ' ' + n).replace(/\{n\}/g, n);
  }
  $('hd-name').value = st.n || '';
  function draw() {
    $('hd-tabs').innerHTML = M.map(function (m) { return '<button type="button" role="tab" data-k="' + m[0] + '" aria-selected="' + (m[0] === st.k) + '">' + m[1] + '</button>'; }).join('');
    var m = M.filter(function (x) { return x[0] === st.k; })[0] || M[0];
    box.innerHTML = m[2].map(function (t, i) {
      var txt = fill(t, st.n);
      return '<div class="hd-msg"><p>' + esc(txt) + '</p><div class="share-row"><a class="btn btn-gold btn-sm" target="_blank" rel="noopener" data-i="' + i + '" href="https://api.whatsapp.com/send?text=' + encodeURIComponent(txt) + '"><svg class="ic"><use href="#wa"/></svg> Send</a><button class="btn btn-line btn-sm" type="button" data-copy="' + i + '">Copy</button></div></div>';
    }).join('');
  }
  $('hd-tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; st.k = b.getAttribute('data-k'); save(); draw(); });
  $('hd-name').addEventListener('input', function () { st.n = this.value; save(); draw(); });
  box.addEventListener('click', function (e) {
    var c = e.target.closest('[data-copy]');
    if (c) {
      var p = c.closest('.hd-msg').querySelector('p').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(p) : Promise.reject()).then(function () { c.textContent = 'Copied ✓'; setTimeout(function () { c.textContent = 'Copy'; }, 1800); }).catch(function () {});
    }
    var a = e.target.closest('[data-i]');
    if ((a || c) && window.toolUsed) window.toolUsed('kesharim_hodaot', { how: a ? 'wa' : 'copy', kind: st.k });
  });
  draw();
})();
