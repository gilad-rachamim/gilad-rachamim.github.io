/* אימות זהות לעיוורים באפליקציות: אשף בחירה ומכתב. הכול בדפדפן, שום דבר לא נשלח ולא נשמר. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var out = $('ni-out');
  if (!out) return;

  /* כל פריט כאן נבדק מול דף רשמי של השירות ב-23.11.2026. מה שלא נמצא במקור לא נכתב. */
  var DATA = {
    bank: {
      title: 'Banks: Hapoalim and Leumi',
      items: [
        '<b>Bank Hapoalim.</b> According to its accessibility statement, the website and app meet Israeli Standard 5568 at level AA, and the bank recommends using the latest version of NVDA. Three app actions are currently exempt from accessibility: opening an account, depositing a check and scanning the ID card in bit. The bank’s alternatives: opening an account through a visit by a banker who comes to you (arranged through the accessibility coordinator’s mailbox), depositing a check at self-service machines in a branch or with a banker, and for the ID card in bit: call *6428 and arrange a banker’s visit.',
        '<b>Accessibility coordinator at Hapoalim.</b> mailbox.negishut@poalim.co.il (according to the bank, replies within 2 business days), phone *2407 or 03-6532407. The accessible format is provided to people with disabilities free of charge.',
        '<b>Bank Leumi.</b> According to the accessibility statement (updated 30.03.2025), the website is adapted for screen readers and was tested with NVDA and JAWS. Check deposit in the app and graphical signature are exempt from accessibility. For a signature: call *5522 or 03-9545522 and a banker helps.',
        '<b>Accessibility coordinator at Leumi.</b> Negishut.Leumi@BankLeumi.co.il, for reports and requests for information in an accessible format.',
        '<b>What we did not find.</b> Neither bank lists in its accessibility statement a non-visual alternative for a one-time code or for verification inside the app. If you are stuck there, send the accessibility coordinator the ready letter below and ask for an alternative.'
      ],
      src: [
        ['Bank Hapoalim accessibility statement (in Hebrew)', 'https://www.bankhapoalim.co.il/he/accessibility'],
        ['Bank Leumi accessibility statement (in Hebrew)', 'https://www.leumi.co.il/he/Articles/10221']
      ]
    },
    hmo: {
      title: 'Health funds: Leumit and Maccabi',
      items: [
        '<b>Leumit.</b> The one-time login code is sent by SMS to the mobile number registered with Leumit. Enter your ID number and mobile number, then the code. According to Leumit, the code is valid for a limited time (the duration is not stated). If no mobile number is registered: call *507 or go to a branch. Anyone without a registered mobile can currently log in with a password. Support: 1-700-550-800 (Sunday to Thursday 7:00–19:30, Friday and holiday eves 7:00–12:30). If the code didn’t arrive, Leumit says to check mobile reception and your network connection.',
        '<b>Maccabi.</b> Since 10.02.2025 no personal password is needed. Log in with your ID number, choose “Login with a one-time code” and then SMS or voice message. The code is valid for 5 minutes. You can choose another phone number on file at Maccabi. The app also offers quick login with fingerprint or face recognition. The “Maccabi nonstop” service line is *3555 (the page does not say it handles the one-time code).',
        '<b>Accessibility coordinator at Maccabi.</b> negishut@mac.org.il. Maccabi says it replies within 14 days, and your message should include your full name and ID number. According to Maccabi, the voice-guided “Maccabi Li” kiosks have a headphone jack for blind users, the phone line has a voice menu, and the app meets AA but not all screens and files are accessible yet. The statement was updated on 13.02.2023.',
        '<b>Accessibility coordinator at Leumit.</b> According to the accessibility statement, contact them through the website form or the *507 center. No direct coordinator details appear there.',
        '<b>Clalit.</b> We found no suitable official page, so we wrote nothing about it here.'
      ],
      src: [
        ['Leumit: login with a one-time code (in Hebrew)', 'https://www.leumit.co.il/en/leumit-for-you/otp'],
        ['Leumit: accessibility statement (in Hebrew)', 'https://www.leumit.co.il/en/accessability/regarding-accessability/'],
        ['Maccabi: login with a one-time code (in Hebrew)', 'https://www.maccabi4u.co.il/31276/digital-services/join_service/'],
        ['Maccabi: accessibility statement (in Hebrew)', 'https://www.maccabi4u.co.il/31276/23554/accessibility/access_services/']
      ]
    },
    gov: {
      title: 'gov.il and National ID login',
      items: [
        'According to a guide published on gov.il (the login guide for the sports driving license service, not the general help page), National ID login has two ways: ID number and a short SMS code, or ID number and the permanent password you chose at registration. So if you remember your password you can log in without waiting for a message.',
        'If the SMS code doesn’t arrive, the login page has a “Support” button. It opens a contact form: name, phone, email address and a short description of the problem, and a support representative gets back to you.',
        '<b>What we could not verify.</b> gov.il’s accessibility statement blocked our automated reading, and the support phone numbers were not verified from an official page, so they don’t appear here. If you need a number, look for it on the login page itself.'
      ],
      src: [
        ['Login guide on gov.il (PDF, in Hebrew)', 'https://www.gov.il/BlobFolder/service/sport_driving_license_renewal_application/he/identification_system_guide.pdf']
      ]
    },
    sms: {
      title: 'SMS verification code that doesn’t arrive or is hard to type',
      items: [
        '<b>On iPhone.</b> According to Apple, when a code arrives in a message, it appears above the keyboard, and you tap it to use the code. This works only on “certain websites and apps”, and Apple does not list which. This way you can avoid typing the code out loud.',
        '<b>At Leumit.</b> If the code didn’t arrive, check mobile reception and your network connection, and if no number is registered, call *507.',
        '<b>At Maccabi.</b> You can choose a voice message instead of SMS, and the code is valid for 5 minutes. You can also choose another number on file with them.',
        '<b>In National ID login.</b> If the code doesn’t arrive, the “Support” button on the login page opens a contact form.',
        '<b>On Android.</b> We found no up-to-date official document on autofilling SMS codes, so we wrote nothing about it.',
        'Never give the code to anyone who calls and asks for it, even if they sound like a representative of the bank or health fund. The code is meant only for you.'
      ],
      src: [
        ['Apple: autofill a code from a message', 'https://support.apple.com/guide/iphone/iphc89a3a3af/ios'],
        ['Leumit: one-time code (in Hebrew)', 'https://www.leumit.co.il/en/leumit-for-you/otp'],
        ['Maccabi: login with a one-time code (in Hebrew)', 'https://www.maccabi4u.co.il/31276/digital-services/join_service/']
      ]
    },
    twostep: {
      title: 'Two-step verification (Google account)',
      items: [
        'According to Google, the second step can be one of these: a Google prompt on your device, a passkey or security key, an authenticator app such as Google Authenticator, a code by SMS or voice call, a QR code, and backup codes. So you can choose whatever is comfortable with your screen reader.',
        '<b>Backup codes.</b> You can create a new set of 10 codes of 8 digits at any time. Each code stops working after one use, and 2-Step Verification must be on. Create them in Google Account, Security, 2-Step Verification, Backup codes. Keep them somewhere safe.',
        '<b>Security key.</b> According to Google, a FIDO1 or FIDO2 key works as the second step. If you can’t use a key, you can create a code at g.co/sc from a device already signed in to the account.',
        'The page does not decide which method is “most accessible”, because Google does not say. It is recommended to try the options with your screen reader while you are signed in and not in a hurry.'
      ],
      src: [
        ['Google: 2-Step Verification', 'https://support.google.com/accounts/answer/185839'],
        ['Google: backup codes', 'https://support.google.com/accounts/answer/1187538'],
        ['Google: security key', 'https://support.google.com/accounts/answer/6103523']
      ]
    },
    face: {
      title: 'Face recognition on iPhone (Face ID)',
      items: [
        'According to Apple, iPhone has a setting that turns off the requirement to look at the device with your eyes open: Settings, Accessibility, Face ID & Attention, and turn off “Require Attention for Face ID”. Apple says these settings are off by default if you enabled VoiceOver during the iPhone’s first setup.',
        'Important: this is a different setting from “Attention Aware Features”, found under Settings, Face ID & Passcode.',
        '<b>At Maccabi.</b> Logging in to the app with face recognition or fingerprint is a convenient option, not a requirement. You can use a one-time code instead.',
        '<b>What we did not find.</b> We did not find on Apple’s pages that the device passcode replaces Face ID for that feature, so we did not write that. For bank apps, we found no official explanation of an alternative to face recognition or photographing an ID. If an app requires an ID scan or face photo and you can’t do it, contact the accessibility coordinator and ask to do it by phone or in a visit.'
      ],
      src: [
        ['Apple: Face ID and accessibility on iPhone', 'https://support.apple.com/guide/iphone/iph646624222/ios'],
        ['Apple: Attention Aware Features', 'https://support.apple.com/en-us/102216']
      ]
    }
  };

  function show(key, move) {
    var d = DATA[key];
    if (!d) return;
    var h = '<h3>' + d.title + '</h3><ul>';
    for (var i = 0; i < d.items.length; i++) h += '<li>' + d.items[i] + '</li>';
    h += '</ul><p class="nr-hint">Official sources (checked 23.11.2026): ';
    for (var j = 0; j < d.src.length; j++) {
      h += (j ? ', ' : '') + '<a href="' + d.src[j][1] + '" rel="noopener">' + d.src[j][0] + '</a>';
    }
    h += '.</p>';
    out.innerHTML = h;
    if (move) out.focus();
  }
  var radios = document.querySelectorAll('input[name=ni-svc]');
  for (var r = 0; r < radios.length; r++) {
    radios[r].addEventListener('change', function () { show(this.value, false); });
  }

  /* ---------- מכתב ---------- */
  var TO = {
    poalim: { n: 'Bank Hapoalim', m: 'mailbox.negishut@poalim.co.il' },
    leumi: { n: 'Bank Leumi', m: 'Negishut.Leumi@BankLeumi.co.il' },
    maccabi: { n: 'Maccabi Healthcare Services', m: 'negishut@mac.org.il' },
    leumit: { n: 'Leumit Health Services', m: '' },
    other: { n: '', m: '' }
  };
  var WHAT = {
    otp: 'I get stuck on one-time code verification and there is no alternative that works with a screen reader',
    face: 'The app requires face recognition or a photo, and I can’t do that without sight',
    id: 'The app requires scanning or photographing an ID card or check, and I can’t do that without sight',
    screen: 'Some app screens are not read correctly by the screen reader, and I can’t complete the verification'
  };
  function letter() {
    var who = $('ni-who').value;
    var site = $('ni-site').value.trim() || TO[who].n || '[Name of service]';
    var name = $('ni-name').value.trim();
    var t = 'Hello,\n\n' +
      'I am a blind person who uses a screen reader. I tried to use the digital service of “' + site + '” and ran into a problem: ' + WHAT[$('ni-what').value] + '.\n\n' +
      'As a result I cannot complete the action on my own.\n\n' +
      'I am requesting:\n' +
      '1. An accessible alternative for verification, one that can be done with a screen reader.\n' +
      '2. Until there is an alternative, a human way to complete the action, for example by phone or in a visit.\n' +
      '3. An acknowledgment and notice of the date of the fix.\n\n' +
      'I am not asking to bypass the verification, but to carry it out in an accessible way. A service that serves the public is required to be accessible under Israeli Standard 5568, and that is why I am writing to you.\n\n' +
      'Thank you in advance for handling this,\n' + (name || '[Name]');
    $('ni-letter').value = t;
    links(t);
    var hint = $('ni-to');
    if (TO[who].m) {
      hint.textContent = 'Coordinator’s address, according to the service’s accessibility statement: ' + TO[who].m + '. ' + (who === 'maccabi' ? 'Maccabi asks you to include your full name and ID number. Add them yourself before sending; we do not save them.' : '');
    } else if (who === 'leumit') {
      hint.textContent = 'Leumit: contact them through the form in the website’s accessibility statement or the *507 center. No direct coordinator details appear there.';
    } else {
      hint.textContent = 'You can usually find the coordinator’s details in the service’s accessibility statement.';
    }
  }
  function links(t) {
    var enc = encodeURIComponent(t), who = $('ni-who').value;
    $('ni-mail').href = 'mailto:' + (TO[who].m || '') + '?subject=' + encodeURIComponent('Request for an accessible alternative to verification') + '&body=' + enc;
    $('ni-wa').href = 'https://wa.me/?text=' + enc;
  }
  var fields = ['ni-who', 'ni-site', 'ni-what', 'ni-name'];
  for (var f = 0; f < fields.length; f++) {
    $(fields[f]).addEventListener('input', letter);
    $(fields[f]).addEventListener('change', letter);
  }
  $('ni-letter').addEventListener('input', function () { links(this.value); });
  $('ni-copy').addEventListener('click', function () {
    var m = $('ni-lt-msg'), ta = $('ni-letter');
    function ok() { m.className = 'nr-msg ok'; m.textContent = 'The letter was copied.'; }
    function bad() { ta.focus(); ta.select(); m.className = 'nr-msg bad'; m.textContent = 'Automatic copying didn’t work. The text is selected; press Ctrl+C.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(ta.value).then(ok, bad);
    } else { bad(); }
  });
  letter();
})();
