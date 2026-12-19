// זיהוי מספר טלפון (/kelim/machshev/mi-mitkasher/).
// הכול רץ בדפדפן: המספר לא נשלח לשום מקום. רק בלחיצה על כפתור חיפוש הוא נפתח בווטסאפ / טלגרם / גוגל.
// המנוע (MI.check) כתוב כך שאפשר לטעון אותו גם ב-node (module.exports בסוף) – לבוט.
(function (root) {
  'use strict';

  var MOBILE = { '50': 'Pelephone', '51': 'We4G (Xfone)', '52': 'Cellcom', '53': 'HOT Mobile', '54': 'Partner', '55': 'Small operator (Rami Levy, HOT and others)', '58': 'Golan Telecom' };
  var PAL = { '56': 'Ooredoo (Palestinian network)', '59': 'Jawwal (Palestinian network)' };
  var AREA = { '2': 'Jerusalem area', '3': 'Tel Aviv and Gush Dan', '4': 'Haifa and the north', '8': 'South and Shfela (lowlands)', '9': 'Sharon' };
  var SHORT = { '100': 'Police', '101': 'Magen David Adom (ambulance)', '102': 'Fire and Rescue', '103': 'Electric Company', '104': 'Home Front Command', '105': 'Child Online Protection Center', '106': 'Municipal hotline' };
  var CC = {
    '1': 'USA / Canada', '7': 'Russia / Kazakhstan', '20': 'Egypt', '27': 'South Africa', '30': 'Greece', '31': 'Netherlands', '32': 'Belgium', '33': 'France', '34': 'Spain', '36': 'Hungary', '39': 'Italy',
    '40': 'Romania', '41': 'Switzerland', '43': 'Austria', '44': 'United Kingdom', '45': 'Denmark', '46': 'Sweden', '47': 'Norway', '48': 'Poland', '49': 'Germany',
    '51': 'Peru', '52': 'Mexico', '54': 'Argentina', '55': 'Brazil', '56': 'Chile', '57': 'Colombia', '58': 'Venezuela', '60': 'Malaysia', '61': 'Australia', '62': 'Indonesia', '63': 'Philippines', '64': 'New Zealand', '65': 'Singapore', '66': 'Thailand',
    '81': 'Japan', '82': 'South Korea', '84': 'Vietnam', '86': 'China', '90': 'Turkey', '91': 'India', '92': 'Pakistan', '93': 'Afghanistan', '94': 'Sri Lanka', '95': 'Myanmar', '98': 'Iran',
    '212': 'Morocco', '213': 'Algeria', '216': 'Tunisia', '218': 'Libya', '220': 'Gambia', '221': 'Senegal', '222': 'Mauritania', '223': 'Mali', '224': 'Guinea', '225': 'Ivory Coast', '226': 'Burkina Faso', '227': 'Niger', '228': 'Togo', '229': 'Benin',
    '231': 'Liberia', '232': 'Sierra Leone', '233': 'Ghana', '234': 'Nigeria', '235': 'Chad', '237': 'Cameroon', '241': 'Gabon', '242': 'Congo', '243': 'Democratic Republic of the Congo', '247': 'Ascension Island', '249': 'Sudan', '251': 'Ethiopia', '252': 'Somalia', '254': 'Kenya', '255': 'Tanzania', '256': 'Uganda', '260': 'Zambia', '263': 'Zimbabwe', '269': 'Comoros',
    '351': 'Portugal', '352': 'Luxembourg', '353': 'Ireland', '355': 'Albania', '356': 'Malta', '357': 'Cyprus', '358': 'Finland', '359': 'Bulgaria', '370': 'Lithuania', '371': 'Latvia', '372': 'Estonia', '373': 'Moldova', '374': 'Armenia', '375': 'Belarus', '380': 'Ukraine', '381': 'Serbia', '385': 'Croatia', '386': 'Slovenia',
    '420': 'Czech Republic', '421': 'Slovakia', '852': 'Hong Kong', '855': 'Cambodia', '880': 'Bangladesh', '881': 'Satellite phone', '882': 'Special international network', '883': 'Special international network',
    '960': 'Maldives', '961': 'Lebanon', '962': 'Jordan', '963': 'Syria', '964': 'Iraq', '965': 'Kuwait', '966': 'Saudi Arabia', '967': 'Yemen', '968': 'Oman', '970': 'Palestinian Authority', '971': 'United Arab Emirates', '973': 'Bahrain', '974': 'Qatar', '976': 'Mongolia', '977': 'Nepal', '992': 'Tajikistan', '993': 'Turkmenistan', '994': 'Azerbaijan', '995': 'Georgia', '996': 'Kyrgyzstan', '998': 'Uzbekistan'
  };
  // מדינות ורשתות שמוכרות בעוקץ "צלצול אחד" (מחזירים שיחה ומשלמים הרבה)
  var WANGIRI = ['216', '222', '224', '225', '231', '232', '234', '247', '252', '269', '881', '882', '883', '243', '237', '373', '355'];
  // קידומות אזור בצפון אמריקה שנראות כמו ארה"ב אבל הן איים בקריביים (שיחה בתשלום גבוה)
  var CARIB = { '268': 'Antigua', '284': 'British Virgin Islands', '345': 'Cayman Islands', '441': 'Bermuda', '473': 'Grenada', '649': 'Turks and Caicos Islands', '664': 'Montserrat', '758': 'Saint Lucia', '767': 'Dominica', '784': 'Saint Vincent', '809': 'Dominican Republic', '829': 'Dominican Republic', '849': 'Dominican Republic', '868': 'Trinidad and Tobago', '869': 'Saint Kitts', '876': 'Jamaica' };

  function fmtIL(d) { // d = מספר מקומי עם 0
    if (/^05\d{8}$/.test(d) || /^07\d{8}$/.test(d)) return d.slice(0, 3) + '-' + d.slice(3);
    if (/^0[2-489]\d{7}$/.test(d)) return d.slice(0, 2) + '-' + d.slice(2);
    if (/^1\d{9}$/.test(d)) return d.slice(0, 1) + '-' + d.slice(1, 4) + '-' + d.slice(4, 7) + '-' + d.slice(7);
    return d;
  }

  // מקבל כל צורה של מספר, מחזיר אובייקט עם סוג, הסבר, רמת אזהרה וקישורי חיפוש
  function check(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    var star = /^\*\s*\d{3,5}$/.test(s.replace(/[\s-]/g, ''));
    var plus = /^\s*(\+|00)/.test(s);
    var digits = s.replace(/\D/g, '');
    if (/^\s*00/.test(s)) digits = digits.slice(2);
    if (!digits) return null;
    var r = { input: s, facts: [], level: 'ok', levelText: 'No warning signs found', intl: '', local: '', display: '', kind: '', country: 'Israel', israeli: true };
    function warn(t) { warnOn(r, t); }
    function bad(t) { badOn(r, t); }

    if (star) {
      var n = s.replace(/\D/g, '');
      r.kind = 'Business star number';
      r.display = '*' + n; r.local = '*' + n;
      r.facts.push('Star numbers belong to businesses and service centers in Israel. A Google search will show whose it is.');
      return finish(r);
    }
    if (!plus && SHORT[digits]) {
      r.kind = SHORT[digits]; r.display = digits; r.local = digits;
      r.facts.push('Emergency and official service number.');
      return finish(r);
    }
    // ישראלי בצורה בינלאומית
    if ((plus || digits.length >= 11) && digits.indexOf('972') === 0) { digits = '0' + digits.slice(3).replace(/^0/, ''); plus = false; }
    if (plus) return intl(r, digits);
    if (digits.length >= 8 && digits[0] !== '0' && digits[0] !== '1') digits = '0' + digits; // שכחו את ה-0

    r.local = digits; r.display = fmtIL(digits); r.intl = digits[0] === '0' ? '972' + digits.slice(1) : '';
    var p2 = digits.slice(1, 3);
    if (/^05\d{8}$/.test(digits)) {
      if (PAL[p2]) { r.kind = 'Mobile phone – ' + PAL[p2]; r.facts.push('A mobile network of the Palestinian Authority.'); }
      else if (MOBILE[p2]) {
        r.kind = 'Mobile phone';
        r.facts.push('Originally opened with ' + MOBILE[p2] + '. People move numbers between carriers, so it may be with a different one today.');
        if (p2 === '55') r.facts.push('The 055 prefix is also used by low-cost operators, and some sales call centers choose it.');
      } else { r.kind = 'Number starting with 05'; warn('The prefix 0' + p2 + ' is not a recognized regular mobile prefix. The number may be fake.'); }
      r.mobile = true;
    } else if (/^0[2-489]\d{7}$/.test(digits)) {
      r.kind = 'Landline – ' + AREA[digits[1]];
      r.facts.push('A home or business line, area: ' + AREA[digits[1]] + '. A call from an unknown landline is usually a business, an institution or a call center.');
    } else if (/^07[2-9]\d{7}$/.test(digits)) {
      r.kind = 'Internet (VoIP) number (prefix ' + digits.slice(0, 3) + ')';
      r.facts.push('A number that works over the internet and is not tied to an area. Businesses and homes use it, and so do many sales and spam call centers.');
      warn('Most spam and sales calls in Israel come from numbers like this. It is not necessarily spam, but check before calling back.');
    } else if (/^1(800|80\d)\d{6}$/.test(digits)) {
      r.kind = 'Toll-free number (1-800)'; r.local = digits; r.display = fmtIL(digits);
      r.facts.push('A business service number. Calling it is free.');
    } else if (/^1700\d{6}$/.test(digits)) {
      r.kind = 'Service number (1-700)'; r.display = fmtIL(digits);
      r.facts.push('A number of a business or institution. Calling it costs the same as a regular call.');
    } else if (/^1599\d{6}$/.test(digits)) {
      r.kind = 'Business number (1-599)'; r.display = fmtIL(digits);
      r.facts.push('A business number. Calling it costs money.');
    } else if (/^19(00|01|19)\d{6}$/.test(digits)) {
      r.kind = 'Premium-rate number (' + digits.slice(0, 4) + ')'; r.display = fmtIL(digits);
      bad('Calling a number like this costs much more than a regular call. Do not call back a number like this if you do not know it.');
    } else {
      r.kind = 'Number with an unusual structure'; r.display = s;
      warn('This number has ' + digits.length + ' digits, unlike a normal Israeli number (mobile: 10 digits, landline: 9). A digit may be missing, or the number is hidden or fake.');
      r.intl = '';
    }
    return finish(r);
  }

  function warnOn(r, t) { r.facts.push('⚠️ ' + t); if (r.level === 'ok') r.level = 'warn'; }
  function badOn(r, t) { r.facts.push('🚫 ' + t); r.level = 'bad'; }

  function intl(r, d) {
    function warn(t) { warnOn(r, t); }
    function bad(t) { badOn(r, t); }
    var code = '';
    for (var len = 3; len >= 1; len--) { if (CC[d.slice(0, len)]) { code = d.slice(0, len); break; } }
    r.israeli = false; r.intl = d; r.display = '+' + d; r.local = '+' + d;
    if (!code) { r.kind = 'Foreign number'; r.country = 'Not identified'; warn('The country code is not recognized. The number may be fake.'); return finish(r); }
    r.country = CC[code]; r.cc = code;
    r.display = '+' + code + ' ' + d.slice(code.length);
    r.kind = 'Foreign number – ' + CC[code];
    if (code === '1' && CARIB[d.slice(1, 4)]) {
      r.country = CARIB[d.slice(1, 4)];
      r.kind = 'Foreign number – ' + r.country;
      bad('This looks like a US number, but the area code ' + d.slice(1, 4) + ' belongs to: ' + r.country + '. This is a known scam method: you call back and pay a lot.');
    } else if (WANGIRI.indexOf(code) > -1) {
      bad(CC[code] + ' shows up often in "one ring" scam calls: they call and hang up so that you make an expensive call back. If you do not know anyone there, do not call back.');
    } else {
      warn('An unknown number calling from abroad: if they hung up after one ring, do not call back. If you know someone there (' + CC[code] + '), it is probably them.');
    }
    return finish(r);
  }

  function finish(r) {
    r.levelText = r.level === 'bad' ? 'Strong suspicion of a scam or spam' : r.level === 'warn' ? 'Be careful' : 'No warning signs found';
    r.links = links(r);
    return r;
  }

  function links(r) {
    var L = [], q;
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'wa', t: 'Open in WhatsApp', d: 'You see the photo and name the owner chose, and for a business, the business name. No message is sent.', u: 'https://wa.me/' + r.intl });
      L.push({ id: 'tg', t: 'Open in Telegram', d: 'If the owner allows being found by phone number, their name and photo will appear.', u: 'https://t.me/+' + r.intl });
    }
    // לא מצאתם בווטסאפ? אפליקציות זיהוי מתקשר. כל אחד מתחבר עם החשבון שלו ומשתמש בחיפושים החינמיים היומיים שלו.
    if (r.israeli && /^0\d{8,9}$/.test(r.local)) {
      L.push({ id: 'tc', t: 'Search Truecaller', d: 'Shows the name other people saved for this number. You need to sign in with Google, and there are a few free searches a day.', u: 'https://www.truecaller.com/search/il/' + r.local });
    }
    if (r.intl && r.intl.length >= 9) {
      L.push({ id: 'sm', t: 'Search Sync.ME', d: 'Another database of names and spam flags. It also has a small daily limit.', u: 'https://sync.me/search/?number=' + r.intl });
    }
    if (r.israeli && /^05\d{8}$/.test(r.local)) {
      L.push({ id: 'me', t: 'Check in the Me app', d: 'An Israeli caller ID app. Install it once and paste the number into it.', u: 'https://meapp.co.il/' });
    }
    var forms = [];
    if (r.israeli && /^0\d+$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"', '"+' + r.intl + '"'];
    else if (r.israeli && /^1\d{9}$/.test(r.local)) forms = ['"' + r.local + '"', '"' + fmtIL(r.local) + '"'];
    else if (r.local) forms = ['"' + r.local + '"'];
    if (r.intl && !r.israeli) forms.push('"' + r.intl + '"');
    if (forms.length) {
      q = forms.join(' OR ');
      L.push({ id: 'g', t: 'Search Google for whose number it is', d: 'If it is a business, or someone already wrote about the number, it will show up.', u: 'https://www.google.com/search?q=' + encodeURIComponent(q) });
      L.push({ id: 'gs', t: 'Search for spam reports', d: 'Have other people written that this number is bothering them or trying to scam them?', u: 'https://www.google.com/search?q=' + encodeURIComponent('(' + q + ') ספאם OR הטרדה OR עוקץ OR spam OR scam') });
    }
    if (r.israeli && /^0[2-489]\d{7}$|^07\d{8}$|^1\d{9}$/.test(r.local)) {
      L.push({ id: 'b144', t: 'Search the 144 directory and Dapei Zahav', d: 'Landline and business numbers are listed there with a name and address.', u: 'https://www.google.com/search?q=' + encodeURIComponent('(site:b144.co.il OR site:d.co.il) ("' + r.local + '" OR "' + fmtIL(r.local) + '")') });
    }
    return L;
  }

  var MI = { check: check, fmtIL: fmtIL, T: { MOBILE: MOBILE, PAL: PAL, AREA: AREA, SHORT: SHORT, CC: CC, WANGIRI: WANGIRI, CARIB: CARIB } };
  if (typeof module !== 'undefined' && module.exports) { module.exports = MI; return; }
  root.MI = MI;

  // ---------- הדף ----------
  var $ = function (id) { return document.getElementById(id); };
  var go = $('mi-go');
  if (go) go.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = ($('mi-go-n').value || '').trim();
    if (window.toolUsed) window.toolUsed('mi', { how: 'go' });
    location.href = '/kelim/machshev/mi-mitkasher/' + (v ? '#' + encodeURIComponent(v) : '');
  });
  var inp = $('mi-n');
  if (!inp) return;
  var KEY = 'kelim-machshev-mi';
  var DEMO = '+225 07 00 00 00 00';
  var cur = null, used = 0;
  var store = { marks: {}, last: '' };
  try { var j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.marks) store = j; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function keyOf(r) { return r ? (r.intl || r.local || '') : ''; }
  function track(how) { var now = Date.now(); if (how === 'check' && now - used < 30000) return; if (how === 'check') used = now; if (window.toolUsed) window.toolUsed('mi', { how: how }); }

  function render() {
    var v = inp.value;
    cur = check(v);
    var box = $('mi-res');
    if (!cur) { box.innerHTML = ''; $('mi-lookbox').hidden = true; return; }
    var m = store.marks[keyOf(cur)];
    var demo = v.trim() === DEMO;
    box.innerHTML =
      (demo ? '<p class="note">This is an example. Replace it with the number that called you.</p>' : '') +
      '<div class="mi-num">' + esc(cur.display) + '</div>' +
      '<div class="mi-what">' + esc(cur.kind) + '</div>' +
      '<span class="mi-lvl ' + cur.level + '">' + esc(cur.levelText) + '</span>' +
      '<ul class="mi-facts">' + cur.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<div class="mi-mine">' + (m ? (m.t === 's' ? '🚫 You marked this number as spam' : '✓ You marked this number as known') + (m.n ? ': ' + esc(m.n) : '') : '') + '</div>';
    $('mi-look').innerHTML = cur.links.map(function (l) {
      return '<a href="' + esc(l.u) + '" target="_blank" rel="noopener noreferrer" data-l="' + l.id + '"><b>' + esc(l.t) + ' ←</b><span>' + esc(l.d) + '</span></a>';
    }).join('');
    $('mi-lookbox').hidden = !cur.links.length && !keyOf(cur);
    $('mi-note').value = m && m.n ? m.n : '';
    warnLink();
    if (!demo) { store.last = v; save(); track('check'); }
  }

  function warnLink() {
    if (!cur) return;
    var m = store.marks[keyOf(cur)];
    var txt = 'Heads up: I got a call from ' + cur.display + (m && m.n ? ' (' + m.n + ')' : '') + (m && m.t === 'k' ? '.' : ' – it looks like spam. Do not answer and do not call back.') +
      '\nI checked with the free "Who called me" tool: ' + location.origin + '/kelim/machshev/mi-mitkasher/';
    $('mi-warn').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
  }

  function mark(t) {
    if (!cur || !keyOf(cur)) return;
    store.marks[keyOf(cur)] = { t: t, n: $('mi-note').value.trim().slice(0, 60), d: cur.display, at: Date.now() };
    save(); render(); list(); track(t === 's' ? 'spam' : 'known');
  }

  function list() {
    var ks = Object.keys(store.marks).sort(function (a, b) { return store.marks[b].at - store.marks[a].at; });
    $('mi-mybox').hidden = !ks.length;
    $('mi-list').innerHTML = ks.map(function (k) {
      var m = store.marks[k];
      return '<li><span class="mi-tag ' + m.t + '">' + (m.t === 's' ? 'Spam' : 'Known') + '</span><b>' + esc(m.d) + '</b><span>' + esc(m.n || '') + '</span>' +
        '<button type="button" data-open="' + esc(m.d) + '" aria-label="Check again">↺</button><button type="button" data-del="' + esc(k) + '" aria-label="Delete this mark">✕</button></li>';
    }).join('');
  }

  inp.addEventListener('input', render);
  $('mi-paste').addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(function (t) { inp.value = t.trim(); render(); }, function () { inp.focus(); });
    } else inp.focus();
  });
  $('mi-spam').addEventListener('click', function () { mark('s'); });
  $('mi-known').addEventListener('click', function () { mark('k'); });
  $('mi-look').addEventListener('click', function (e) { var a = e.target.closest('a[data-l]'); if (a) track(a.getAttribute('data-l')); });
  $('mi-warn').addEventListener('click', function () { track('wa'); });
  $('mi-list').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-del')) { delete store.marks[b.getAttribute('data-del')]; save(); list(); render(); }
    else { inp.value = b.getAttribute('data-open'); render(); window.scrollTo({ top: inp.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }); }
  });

  // מספר בכתובת (#050...) – לקיצור דרך מהבוט או מסימנייה; אחרת המספר האחרון, ואחרת דוגמה
  // the inline head script moves the number out of the address bar first, so analytics never sees it
  var h = (typeof window !== 'undefined' && window.__miNum) || decodeURIComponent((location.hash || '').slice(1));
  inp.value = /^[+\d*][\d\s()+*-]{2,}$/.test(h) ? h : (store.last || DEMO);
  render(); list();
})(typeof window !== 'undefined' ? window : this);
