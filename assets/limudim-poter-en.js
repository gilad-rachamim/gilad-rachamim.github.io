/* הפותר – שאלות בגרות במתמטיקה עם דרך מלאה ובדיקה (/limudim/poter/)
   השרת: Cloudflare Worker limudim-poter (tools/poter-worker). כאן רק קלט, המתנה ותצוגה. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('pt-app')) return;

  var API = 'https://limudim-poter.gilad4049.workers.dev';
  try { // בדיקה מקומית: ?api=http://127.0.0.1:8899
    var qa = new URLSearchParams(location.search).get('api');
    if (qa && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(qa)) API = qa;
  } catch (_) {}

  var usedOnce = {};
  function used(action) { if (usedOnce[action]) return; usedOnce[action] = 1; if (window.toolUsed) window.toolUsed('poter', { action: action }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- רמה ----------
  var level = +(store('pt-lv') || 5);
  var lvBtns = document.querySelectorAll('#pt-app .cx-lv button');
  function setLv(n) {
    level = n; store('pt-lv', String(n));
    for (var i = 0; i < lvBtns.length; i++) { var on = +lvBtns[i].getAttribute('data-lv') === n; lvBtns[i].classList.toggle('on', on); lvBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false'); }
  }
  for (var i = 0; i < lvBtns.length; i++) lvBtns[i].addEventListener('click', function () { setLv(+this.getAttribute('data-lv')); });
  setLv(level);

  // ---------- דוגמאות לפי נושא (רק ממלאות את התיבה; שלוש הראשונות כבר נפתרו ונבדקו – מגיעות מהזיכרון מיד) ----------
  var EX = {
    rakevet: [3, 'A train left city A for city B at 80 km/h. An hour later a second train left city A for city B, on the same route, at 100 km/h.\na. How many hours after the second train leaves will it catch up with the first?\nb. How far from city A will this happen?\nc. The distance between city A and city B is 600 km. Which train will reach city B first, and how long before the other one?'],
    ahuzim: [3, 'The price of a product rose by 20% and then fell by 20%. After the changes the price is 480 shekels.\na. What was the original price of the product?\nb. By what percentage did the price change overall, and in which direction?\nc. A sum of money was deposited in a savings plan at 3% compound interest per year. After how many whole years will the sum first be at least 1.5 times as large?'],
    mashik: [4, 'Given the function f(x) = x^3 - 3x^2 + 4.\na. Find the extreme points of the function and determine their type, and the intervals where it increases and decreases.\nb. Find the inflection point of the function.\nc. Find the equation of the tangent to the graph at the inflection point.\nd. Calculate the area bounded by the graph of the function and the x-axis.'],
    shetach: [5, 'Given the functions f(x) = e^x and g(x) = e^(-x).\na. Find the intersection point of the two graphs.\nb. Calculate the area bounded by the two graphs and the line x = 1.'],
    sidra: [4, 'In an arithmetic sequence the first term is 5 and the common difference is 3.\na. Find the 20th term of the sequence.\nb. Find the sum of the first 20 terms.\nc. How many terms from the start of the sequence must be added for the sum to be 440?'],
    hastabrut: [3, 'An urn holds 5 red balls and 3 blue balls. Two balls are drawn one after the other, without replacement.\na. What is the probability that both balls are red?\nb. What is the probability that the balls are different colors?\nc. Given that the second ball is blue, what is the probability that the first ball is red?'],
    trigo: [4, 'In triangle ABC: AB = 8 cm, AC = 5 cm, and angle BAC equals 60°.\na. Calculate the length of side BC.\nb. Calculate the area of the triangle.\nc. Calculate the size of angle ABC.'],
    avoda: [3, 'Two workers together finish a job in 6 hours. The first worker alone finishes the job in 5 hours less than the second worker alone.\na. How many hours does each worker need to finish the job alone?\nb. The first worker worked alone for 3 hours, and then the second joined. How long did they work together until they finished?']
  };
  var exBtns = document.querySelectorAll('#pt-app .pt-topics button');
  for (var e = 0; e < exBtns.length; e++) exBtns[e].addEventListener('click', function () {
    var x = EX[this.getAttribute('data-ex')]; if (!x) return;
    setLv(x[0]); $('pt-q').value = x[1]; $('pt-q').focus(); used('example');
  });

  // ---------- צילום ----------
  var image = null; // {mime, data}
  function loadImage(file) {
    if (!file || !/^image\//.test(file.type)) return;
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var max = 1800, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
      var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      var d = c.toDataURL('image/jpeg', 0.88);
      image = { mime: 'image/jpeg', data: d.split(',')[1] };
      $('pt-imgp').src = d; $('pt-img').hidden = false;
      URL.revokeObjectURL(url); used('photo');
    };
    img.onerror = function () { showErr('I could not open the image. Try another photo, or type the question.'); };
    img.src = url;
  }
  $('pt-file').addEventListener('change', function () { loadImage(this.files && this.files[0]); this.value = ''; });
  $('pt-imgx').addEventListener('click', function () { image = null; $('pt-img').hidden = true; $('pt-imgp').removeAttribute('src'); });
  $('pt-q').addEventListener('paste', function (e) {
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var j = 0; j < items.length; j++) if (items[j].kind === 'file' && /^image\//.test(items[j].type)) { e.preventDefault(); loadImage(items[j].getAsFile()); return; }
  });

  // ---------- קול ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, listening = false;
  var mic = $('pt-mic'), micNote = $('pt-mic-note');
  if (!SR) { mic.hidden = true; }
  mic.addEventListener('click', function () {
    if (listening) { rec && rec.stop(); return; }
    rec = new SR(); rec.lang = 'en-US'; rec.interimResults = false; rec.continuous = true;
    var ta = $('pt-q');
    rec.onresult = function (e) {
      for (var k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) {
        var t = e.results[k][0].transcript.trim();
        ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '') + t;
      }
    };
    rec.onend = function () { listening = false; mic.setAttribute('aria-pressed', 'false'); mic.textContent = '🎤 Say it aloud'; micNote.hidden = true; };
    rec.onerror = function (e) { if (e.error === 'not-allowed') { micNote.hidden = false; micNote.textContent = 'Please allow microphone access in your browser.'; } };
    try { rec.start(); } catch (_) { return; }
    listening = true; mic.setAttribute('aria-pressed', 'true'); mic.textContent = '⏹ Stop recording';
    micNote.hidden = false; micNote.textContent = 'Listening… say the question slowly, including its parts. For example: "Given the function f of x equals x squared minus four".';
    used('voice');
  });

  // ---------- שליחה ----------
  var timers = [];
  function stage(n) {
    var lis = document.querySelectorAll('#pt-stages li');
    for (var k = 0; k < lis.length; k++) { var s = +lis[k].getAttribute('data-s'); lis[k].className = s < n ? 'done' : s === n ? 'now' : ''; }
    $('pt-stage').textContent = ['Reading the question…', 'Solving part by part…', 'Substituting and checking with the calculator…', 'A second checker is solving again and comparing…', 'Fixing and checking again…'][n] || '';
  }
  function busy(on) {
    $('pt-wait').hidden = !on; $('pt-go').disabled = on;
    timers.forEach(clearTimeout); timers = [];
    if (on) {
      stage(0);
      [[5000, 1], [60000, 2], [70000, 3], [170000, 4]].forEach(function (t) { timers.push(setTimeout(function () { stage(t[1]); }, t[0])); });
    }
  }
  function showErr(msg) { var e = $('pt-err'); e.hidden = !msg; e.textContent = msg || ''; }

  $('pt-go').addEventListener('click', function () {
    var text = $('pt-q').value.trim();
    showErr('');
    if (!text && !image) { showErr('Please type a question, photograph it or say it aloud.'); $('pt-q').focus(); return; }
    if (listening && rec) rec.stop();
    busy(true); $('pt-out').innerHTML = '';
    used('solve');
    var payload = JSON.stringify({ text: text, image: image, level: level });
    // השרת שולח רווחים בזמן העבודה ("סימן חיים") ואת התשובה בסוף. אם החיבור נקטע – מנסים שוב:
    // השרת ממשיך לפתור גם בלי הדפדפן, והניסיון הבא מקבל את הפתרון מהזיכרון.
    function attempt(n) {
      fetch(API + '/solve', { method: 'POST', headers: (function (h) { try { var c = localStorage.getItem('kelim-partner'); if (c) h['x-kelim-partner'] = c; } catch (e) {} return h; })({ 'content-type': 'application/json' }), body: payload })
        .then(function (r) { return r.text().then(function (t) { var j = {}; try { j = JSON.parse(t.trim() || '{}'); } catch (_) {} return { s: r.status, j: j }; }); })
        .then(function (x) {
          var j = x.j || {};
          if (x.s === 200 && !j.error && !j.parts && j.readable !== false && n < 3) return retry(n); // תשובה ריקה = נקטע באמצע
          busy(false);
          if (x.s === 429 || j.error === 'quota') return showErr('You have reached today’s 12 questions. You can continue tomorrow. This keeps the service free for everyone.' + (document.documentElement.classList.contains('in-app') ? '' : ' Project partners: unlimited, with the partner code above.'));
          if (x.s !== 200 || j.error) return showErr(j.busy ? 'The solver is busy right now, or today’s free quota has run out. Try again in a few minutes, and if it happens again, tomorrow morning.' : 'Something went wrong. Please try again in a moment.');
          render(j);
        })
        .catch(function () { if (n < 3) return retry(n); busy(false); showErr('No connection to the server. Check your internet and try again.'); });
    }
    function retry(n) { $('pt-stage').textContent = 'The connection dropped for a moment – still waiting for the solution…'; setTimeout(function () { attempt(n + 1); }, 4000); }
    attempt(0);
  });

  function demo(scroll) {
    showErr(''); used('demo');
    fetch('/assets/limudim-poter-demo-en.json').then(function (r) { return r.json(); }).then(function (j) { render(j, true, scroll); }).catch(function () { showErr('The example did not load.'); });
  }
  $('pt-demo').addEventListener('click', function () { demo(true); });
  if (/[?&]demo=1/.test(location.search)) demo(false); // קישור ישיר לדוגמה

  // ---------- תצוגה ----------
  function tex(el, s) {
    if (window.katex) { try { window.katex.render(String(s), el, { throwOnError: false, displayMode: false, output: 'html' }); return; } catch (_) {} }
    el.textContent = s;
  }
  function verdictHtml(v) {
    if (!v) return '';
    if (v.ok) return '<div class="pt-badge ok"><b>✓ Checked</b><span>A second checker reached the same answers' + (v.passed ? ', and ' + v.passed + ' calculator checks came out correct' : '') + '.</span></div>';
    var why = [];
    if (v.disagree) why.push('The second checker disagreed on ' + (v.disagree === 1 ? 'one part' : v.disagree + ' parts'));
    if (v.failed) why.push((v.failed === 1 ? 'one check' : v.failed + ' checks') + ' in the calculator did not pass');
    return '<div class="pt-badge warn"><b>⚠️ Worth checking with your teacher</b><span>' + esc(why.join(', ') || 'We could not check all the parts') + '. The exact issue is marked next to each part.</span></div>';
  }

  function render(d, demo, scroll) {
    var out = $('pt-out'); out.innerHTML = '';
    if (!d || d.readable === false) {
      showErr('I could not read the question. ' + (d && d.question_text ? d.question_text : 'Take the photo again in better light, or type the question.'));
      return;
    }
    var vparts = {}, checks = d.checks || [];
    ((d.verdict && d.verdict.parts) || []).forEach(function (p) { vparts[p.label] = p; });
    var sheet = document.createElement('article'); sheet.className = 'cx-sheet pt-sheet';
    var h = (demo ? '<p class="pt-demo-tag">Example – 35482 summer 2024, question 5</p>' : '') + verdictHtml(d.verdict);
    if (d.topic) h += '<p class="pt-topic">' + esc(d.topic) + '</p>';
    h += '<details class="pt-qtext"' + (image ? '' : '') + '><summary>The question as the solver understood it</summary><p>' + esc(d.question_text).replace(/\n/g, '<br>') + '</p></details>';
    if ((d.given || []).length) h += '<h3>Given</h3><ul class="pt-given">' + d.given.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
    sheet.innerHTML = h;

    (d.parts || []).forEach(function (p) {
      var sec = document.createElement('section'); sec.className = 'pt-part';
      var vp = vparts[p.label];
      var mark = vp ? (vp.agree === false ? '<span class="pt-mk warn" title="The second checker disagreed">⚠️</span>' : (vp.checks_bad ? '<span class="pt-mk warn">⚠️</span>' : '<span class="pt-mk ok" title="Checked">✓</span>')) : '';
      sec.innerHTML = '<h3>Part ' + esc(p.label) + ' ' + mark + '</h3>' + (p.ask ? '<p class="pt-ask">' + esc(p.ask) + '</p>' : '');
      var ol = document.createElement('ol'); ol.className = 'cx-steps';
      (p.steps || []).forEach(function (s) {
        var li = document.createElement('li');
        li.appendChild(document.createTextNode(s.say || ''));
        if (s.math) { var m = document.createElement('div'); m.className = 'pt-math'; m.setAttribute('dir', 'ltr'); tex(m, s.math); li.appendChild(m); }
        ol.appendChild(li);
      });
      sec.appendChild(ol);
      var ans = document.createElement('div'); ans.className = 'cx-ans pt-ans';
      ans.innerHTML = '<span>Answer:</span> <b dir="auto"></b>'; ans.querySelector('b').textContent = p.answer || '';
      sec.appendChild(ans);
      if (vp && vp.agree === false) {
        var w = document.createElement('p'); w.className = 'pt-dis';
        w.textContent = 'The second checker got: ' + (vp.other || '—') + (vp.why ? '. ' + vp.why : '');
        sec.appendChild(w);
      }
      var mine = checks.filter(function (c) { return String(c.part) === String(p.label); });
      if (mine.length) {
        var ul = document.createElement('ul'); ul.className = 'pt-checks';
        mine.forEach(function (c) {
          var li = document.createElement('li');
          li.className = c.pass === true ? 'ok' : c.pass === false ? 'bad' : 'skip';
          li.textContent = (c.pass === true ? '✓ ' : c.pass === false ? '✗ ' : '– ') + (c.what || 'Calculator check') + (c.pass === false ? ' (did not pass)' : c.skip ? ' (not checked)' : '');
          ul.appendChild(li);
        });
        var cap = document.createElement('p'); cap.className = 'pt-chcap'; cap.textContent = 'Calculator checks:';
        sec.appendChild(cap); sec.appendChild(ul);
      }
      sheet.appendChild(sec);
    });
    if (d.tip) { var tp = document.createElement('p'); tp.className = 'note pt-tip'; tp.textContent = '💡 ' + d.tip; sheet.appendChild(tp); }
    out.appendChild(sheet);

    var act = document.createElement('div'); act.className = 'btns pt-act';
    act.innerHTML = '<button type="button" class="btn" id="pt-again">New question</button><button type="button" class="btn" id="pt-print">Print</button>';
    out.appendChild(act);
    $('pt-again').addEventListener('click', function () { $('pt-q').value = ''; $('pt-imgx').click(); out.innerHTML = ''; $('pt-q').focus(); window.scrollTo({ top: $('pt-in').offsetTop - 20, behavior: 'smooth' }); });
    $('pt-print').addEventListener('click', function () { used('print'); window.print(); });
    if (!demo) {
      var sp = document.createElement('div'); sp.className = 'mx-support no-print';
      sp.innerHTML = '<p>💛 The solver is free, and took many hours of work to build. If it helps you, you can help keep the project going, even with a small amount.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Support the project</a>';
      sp.querySelector('a').addEventListener('click', function () { used('support_click'); });
      out.appendChild(sp);
    }
    if (d.cached) { var cf = document.createElement('p'); cf.className = 'note'; cf.textContent = '⚡ Someone already asked this question, so the checked solution arrived right away (and did not count toward your quota).'; out.appendChild(cf); }
    if (typeof d.left === 'number') { var lf = document.createElement('p'); lf.className = 'note'; lf.textContent = 'Left for you today: ' + d.left + ' questions.'; out.appendChild(lf); }
    if (scroll !== false) sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
