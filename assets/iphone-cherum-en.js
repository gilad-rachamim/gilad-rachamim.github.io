/* Emergency-alerts checker: 4 questions, answers stay on the device, output = which settings to check.
   Menu names for iPhone come from support.apple.com/he-il (guide iph7c3d96bab). No promises: always follow the Home Front Command. */
(function () {
  var form = document.getElementById('ch-form'); if (!form) return;
  var out = document.getElementById('ch-out'), list = document.getElementById('ch-list'), head = document.getElementById('ch-head');
  var ans = {};
  [].forEach.call(form.querySelectorAll('.ip-chips'), function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'); if (!b) return;
      [].forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      ans[g.getAttribute('data-q')] = b.getAttribute('data-v');
    });
  });
  function li(t, why) { return '<li><b>' + t + '</b>' + (why ? '<br><span class="ip-why">' + why + '</span>' : '') + '</li>'; }
  document.getElementById('ch-go').addEventListener('click', function () {
    var msg = document.getElementById('ch-msg');
    if (!ans.dev || !ans.app || !ans.quiet || !ans.what) { msg.textContent = 'A question is still unanswered. Answer all four questions and tap again.'; return; }
    msg.textContent = '';
    var h = [], ip = ans.dev === 'ip';
    if (ip) {
      h.push(li('Open: Settings → Notifications, and scroll to the very bottom to "Government Alerts"', 'Make sure the alerts there are on. On iPhone they are on by default, but it is worth checking.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Go into "Emergency Alerts" and turn on "Always Play Sound"', 'This way an emergency alert makes a sound even when the iPhone is in silent mode.'));
      h.push(li('On the same screen: also turn on "Local Awareness" if you see it', 'According to Apple, in some areas this improves the accuracy of some alerts.'));
      if (ans.quiet !== 'no')
        h.push(li('Check your Focus mode (Do Not Disturb, Sleep)', 'In Settings → Focus, choose the mode that runs at night and check which apps may notify you during it. Add the Home Front Command app.'));
    } else {
      h.push(li('Open Settings and type "emergency alerts" in the search bar', 'The name and location differ between Samsung, Xiaomi, Pixel and others, so searching is the safe way. Make sure the alerts are on.'));
      if (ans.quiet !== 'no' || ans.what === 'silent')
        h.push(li('Check Do Not Disturb and sleep mode', 'Make sure the Home Front Command app is allowed to notify you in this mode too, and that the notification volume is not zero.'));
      h.push(li('Check that battery saving does not close the app', 'In the app battery settings, choose not to restrict it in the background.'));
    }
    if (ans.app === 'no')
      h.push(li('Install the official Home Front Command app', 'From the official site oref.org.il, which links to the correct store. Do not install apps with a similar name from another source without checking who is behind them.'));
    else
      h.push(li('Open the Home Front Command app and check the alert areas', 'Make sure your area is set, that app notifications are allowed in the phone settings, and that the app is up to date.'));
    if (ans.what === 'none' || ans.what === 'late')
      h.push(li('Check reception and internet where you sleep', 'An app alert needs a connection. Where reception is weak, it helps to have Wi-Fi too, plus another channel: radio, television or the outdoor siren.'));
    h.push(li('Do not rely on one channel', 'The phone is one more channel, not a replacement for the siren. Always follow Home Front Command instructions.'));
    head.textContent = ip ? 'What to check now on iPhone, in order' : 'What to check now on Android, in order';
    list.innerHTML = h.join('');
    out.hidden = false;
    try { out.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
    if (window.toolUsed) window.toolUsed('iphone_hatraot_cherum', { dev: ans.dev, what: ans.what });
  });
})();
