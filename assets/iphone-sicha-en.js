/* Call recording page: method picker + on-device summary and calendar reminders from a transcript.
   The transcript itself comes from the shared tamlul engine (/assets/tamlul.js). Summary and dates
   are computed here, in the browser; nothing from this file is sent to any server. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var IOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var done = {};
  function used(a) { if (done[a]) return; done[a] = 1; try { if (window.toolUsed) window.toolUsed('iphone_hakltat_sichot', { how: a }); } catch (e) {} }
  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 1. method picker ---------- */
  var M = {
    ios18: '<h3>📱 iPhone with iOS 18.1 or later: recording is built in</h3><ol class="ip-steps">' +
      '<li>During the call, tap <b>More</b>, then <b>Call Recording</b>.</li>' +
      '<li>Both sides hear a spoken notice that the call is being recorded. That is how Apple built it, and the notice cannot be turned off.</li>' +
      '<li>To stop: tap <b>Stop</b>, or just end the call. The recording is saved in <b>Notes</b>, in the <b>Call Recordings</b> folder.</li>' +
      '<li>For a Hebrew transcript: open the note, tap the recording, and from its menu save the audio to <b>Files</b>. Then <b>choose the file</b> below on this page.</li></ol>' +
      '<p class="ip-why">Apple\'s transcription and summaries work only in certain languages, and Hebrew is not on the list. That is why you upload it here. Menu names may differ slightly between versions.</p>',
    iosold: '<h3>📱 iPhone with iOS older than 18.1: there is no record button</h3><ol class="ip-steps">' +
      '<li>If you can, update: <b>Settings</b> → <b>General</b> → <b>Software Update</b>. Built-in recording starts with iOS 18.1.</li>' +
      '<li>Cannot update? Record on a second device, using the "I have no call recorder" method (the button above).</li>' +
      '<li>"Call recorder" apps in the App Store usually work through a conference call with their own server, and most are paid. This page is free.</li></ol>',
    samsung: '<h3>🤖 Samsung Galaxy: the Phone app can record</h3><ol class="ip-steps">' +
      '<li>During the call, tap <b>⋮</b> (three dots) and choose <b>Record call</b>.</li>' +
      '<li>To record every call automatically: <b>Phone</b> app → <b>⋮</b> → <b>Settings</b> → <b>Call recording</b>.</li>' +
      '<li>The recordings are in the <b>My Files</b> app, in the recordings folder. Choose the file below.</li></ol>' +
      '<p class="ip-why">Names may differ slightly by model and version.</p>',
    android: '<h3>🤖 Other Android (Xiaomi, Pixel, Huawei and more)</h3><ol class="ip-steps">' +
      '<li>During a call, look for a <b>Record</b> button, or check the Phone app settings for <b>Call recording</b>.</li>' +
      '<li>In Google\'s Phone app, recording exists only in some countries, and the other side hears a notice.</li>' +
      '<li>No button? Record on a second device, using the "I have no call recorder" method.</li></ol>',
    none: '<h3>🎙 I have no call recorder: record here, on a second device</h3><ol class="ip-steps">' +
      '<li>Open this page on <b>another</b> device: a computer, a tablet or a family member\'s phone.</li>' +
      '<li>On the phone you are talking on, turn on the <b>speaker</b> and put it next to the second device.</li>' +
      '<li>On the second device, tap <b>Record now</b> below. Stop when the call ends, and the transcription starts by itself.</li></ol>' +
      '<p class="ip-why">Why a second device? During a phone call, neither iPhone nor Android lets a website or another app use the microphone. The phone\'s system blocks it to protect you. And of course: tell the other side you are recording.</p>'
  };
  var pick = $('ip-pick'), out = $('ip-how');
  if (pick && out) {
    pick.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      pick.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      out.innerHTML = M[b.getAttribute('data-k')]; out.hidden = false; used('pick_' + b.getAttribute('data-k'));
    });
    var guess = IOS ? (/OS (1[89]|[2-9]\d)_/.test(navigator.userAgent) ? 'ios18' : 'iosold') : /SM-|Samsung/i.test(navigator.userAgent) ? 'samsung' : /android/i.test(navigator.userAgent) ? 'android' : '';
    if (guess) { var g = pick.querySelector('[data-k="' + guess + '"]'); if (g) { g.setAttribute('aria-pressed', 'true'); out.innerHTML = M[guess]; out.hidden = false; } }
  }

  /* ---------- 2–4. summary, dates, calendar: shared in /assets/sicha-core.js ---------- */
  var C = window.SichaCore;
  if (!C) return;
  var summarize = C.summarize, findDates = C.findDates, gcal = C.gcal;
  var CAL = { prodid: 'iphone-sicha', desc: 'From a recorded call. hakelim.com/kelim/iphone/hakltat-sichot/en/' };
  function ics(items) { return C.ics(items, CAL); }
  function download(items) { C.download(items, CAL); }
  var ymd = C.ymd;

  /* ---------- 5. wiring ---------- */
  var box = $('ip-sum'), src = $('ip-paste'), reminders = [];
  if (!box) return;
  function rowHtml(it, i) {
    return '<li data-i="' + i + '"><div style="flex:1"><div class="ip-field"><label for="ipr-t' + i + '">What to remember</label><input id="ipr-t' + i + '" data-f="title" value="' + esc(it.title) + '"></div>' +
      '<div style="display:flex;gap:.5rem;flex-wrap:wrap"><div class="ip-field"><label for="ipr-d' + i + '">Date</label><input type="date" id="ipr-d' + i + '" data-f="date" value="' + it.date + '"></div>' +
      '<div class="ip-field"><label for="ipr-h' + i + '">Time</label><input type="time" id="ipr-h' + i + '" data-f="time" value="' + it.time + '"></div></div>' +
      '<div class="actions" style="margin-top:.3rem"><button class="btn btn-line btn-sm" type="button" data-one>📅 Add to phone calendar</button><a class="btn btn-line btn-sm" data-g href="#" target="_blank" rel="noopener">Google Calendar</a><button class="btn btn-line btn-sm" type="button" data-del aria-label="Delete reminder">🗑</button></div></div></li>';
  }
  function drawRem() {
    var ul = $('ip-rem'); ul.innerHTML = reminders.map(rowHtml).join('');
    $('ip-rem-none').hidden = reminders.length > 0; $('ip-rem-all').hidden = reminders.length < 2;
  }
  function analyze(t) {
    t = (t || '').trim(); if (t.length < 40) return;
    var sum = summarize(t);
    $('ip-sum-list').innerHTML = sum.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') || '<li>The recording is too short to summarize.</li>';
    reminders = findDates(t); drawRem(); box.hidden = false; used('summary');
  }
  var tx = $('tl-text');
  if (tx && window.MutationObserver) {
    var tm; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(function () { analyze(tx.innerText); }, 400); }).observe(tx, { childList: true, subtree: true, characterData: true });
  }
  $('ip-paste-go').addEventListener('click', function () { analyze(src.value); if (!box.hidden) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); used('paste'); });
  $('ip-rem').addEventListener('input', function (e) {
    var li = e.target.closest('li[data-i]'), f = e.target.getAttribute('data-f'); if (li && f) reminders[+li.getAttribute('data-i')][f] = e.target.value;
  });
  $('ip-rem').addEventListener('click', function (e) {
    var li = e.target.closest('li[data-i]'); if (!li) return; var i = +li.getAttribute('data-i');
    if (e.target.closest('[data-one]')) { download([reminders[i]]); used('ics'); }
    else if (e.target.closest('[data-g]')) { e.target.closest('[data-g]').href = gcal(reminders[i]); used('gcal'); }
    else if (e.target.closest('[data-del]')) { reminders.splice(i, 1); drawRem(); }
  });
  $('ip-rem-add').addEventListener('click', function () {
    var d = new Date(); d.setDate(d.getDate() + 1); reminders.push({ title: '', date: ymd(d), time: '09:00' }); drawRem();
    var last = $('ipr-t' + (reminders.length - 1)); if (last) last.focus();
  });
  $('ip-rem-all').addEventListener('click', function () { download(reminders); used('ics_all'); });
  function sumText() { return 'Call summary:\n' + Array.prototype.map.call($('ip-sum-list').querySelectorAll('li'), function (li) { return '• ' + li.textContent; }).join('\n'); }
  $('ip-sum-copy').addEventListener('click', function () {
    var b = this; (navigator.clipboard ? navigator.clipboard.writeText(sumText()) : Promise.reject()).then(function () { b.textContent = '✓ Copied'; setTimeout(function () { b.textContent = 'Copy the summary'; }, 1800); }).catch(function () {});
    used('copy');
  });
  $('ip-sum-wa').addEventListener('click', function () { this.href = 'https://wa.me/?text=' + encodeURIComponent(sumText()); used('wa'); });
  window.__ipSicha = { summarize: summarize, findDates: findDates, ics: ics };
})();
