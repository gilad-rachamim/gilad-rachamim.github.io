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
    rakevet: [3, 'Поезд вышел из города A в город B со скоростью 80 км/ч. Через час из города A в город B по тому же маршруту вышел второй поезд со скоростью 100 км/ч.\nа. Через сколько часов после выхода второй поезд догонит первый?\nб. На каком расстоянии от города A это произойдёт?\nв. Расстояние между городами A и B равно 600 км. Какой поезд прибудет в город B первым и на сколько раньше другого?'],
    ahuzim: [3, 'Цена товара выросла на 20%, а затем снизилась на 20%. После изменений цена равна 480 шекелей.\nа. Какой была первоначальная цена товара?\nб. На сколько процентов изменилась цена в итоге и в какую сторону?\nв. Сумму положили на накопительный счёт под 3% годовых со сложными процентами. Через сколько полных лет сумма впервые вырастет не менее чем в 1,5 раза?'],
    mashik: [4, 'Дана функция f(x) = x^3 - 3x^2 + 4.\nа. Найдите точки экстремума функции, определите их вид, а также промежутки возрастания и убывания.\nб. Найдите точку перегиба функции.\nв. Найдите уравнение касательной к графику функции в точке перегиба.\nг. Вычислите площадь, ограниченную графиком функции и осью x.'],
    shetach: [5, 'Даны функции f(x) = e^x и g(x) = e^(-x).\nа. Найдите точку пересечения графиков.\nб. Вычислите площадь, ограниченную двумя графиками и прямой x = 1.'],
    sidra: [4, 'В арифметической прогрессии первый член равен 5, а разность равна 3.\nа. Найдите 20-й член прогрессии.\nб. Найдите сумму первых 20 членов.\nв. Сколько членов нужно сложить с начала прогрессии, чтобы сумма равнялась 440?'],
    hastabrut: [3, 'В урне 5 красных и 3 синих шара. Вынимают два шара один за другим без возвращения.\nа. Какова вероятность, что оба шара красные?\nб. Какова вероятность, что шары разных цветов?\nв. Известно, что второй шар синий. Какова вероятность, что первый шар красный?'],
    trigo: [4, 'В треугольнике ABC дано: AB = 8 см, AC = 5 см, угол BAC равен 60°.\nа. Вычислите длину стороны BC.\nб. Вычислите площадь треугольника.\nв. Вычислите величину угла ABC.'],
    avoda: [3, 'Двое рабочих вместе выполняют работу за 6 часов. Первый рабочий один выполняет её на 5 часов быстрее, чем второй один.\nа. Сколько часов нужно каждому рабочему, чтобы выполнить работу в одиночку?\nб. Первый рабочий работал один 3 часа, а затем к нему присоединился второй. Сколько времени они работали вместе до окончания?']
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
    img.onerror = function () { showErr('Не удалось открыть изображение. Попробуйте другое фото или введите задачу.'); };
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
    rec = new SR(); rec.lang = 'ru-RU'; rec.interimResults = false; rec.continuous = true;
    var ta = $('pt-q');
    rec.onresult = function (e) {
      for (var k = e.resultIndex; k < e.results.length; k++) if (e.results[k].isFinal) {
        var t = e.results[k][0].transcript.trim();
        ta.value = (ta.value ? ta.value.replace(/\s+$/, '') + ' ' : '') + t;
      }
    };
    rec.onend = function () { listening = false; mic.setAttribute('aria-pressed', 'false'); mic.textContent = '🎤 Сказать голосом'; micNote.hidden = true; };
    rec.onerror = function (e) { if (e.error === 'not-allowed') { micNote.hidden = false; micNote.textContent = 'Нужно разрешить доступ к микрофону в браузере.'; } };
    try { rec.start(); } catch (_) { return; }
    listening = true; mic.setAttribute('aria-pressed', 'true'); mic.textContent = '⏹ Закончить запись';
    micNote.hidden = false; micNote.textContent = 'Слушаю… Произнесите задачу медленно, вместе с пунктами. Например: «дана функция эф от икс равна икс в квадрате минус четыре».';
    used('voice');
  });

  // ---------- שליחה ----------
  var timers = [];
  function stage(n) {
    var lis = document.querySelectorAll('#pt-stages li');
    for (var k = 0; k < lis.length; k++) { var s = +lis[k].getAttribute('data-s'); lis[k].className = s < n ? 'done' : s === n ? 'now' : ''; }
    $('pt-stage').textContent = ['Читает задачу…', 'Решает пункт за пунктом…', 'Подставляет и проверяет на калькуляторе…', 'Второй проверяющий решает заново и сравнивает…', 'Исправляет и проверяет снова…'][n] || '';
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
    if (!text && !image) { showErr('Введите задачу, сфотографируйте её или продиктуйте.'); $('pt-q').focus(); return; }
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
          if (x.s === 429 || j.error === 'quota') return showErr('Вы дошли до 12 задач на сегодня. Завтра можно продолжить. Так сервис остаётся бесплатным для всех.' + (document.documentElement.classList.contains('in-app') ? '' : ' Партнёры проекта: без ограничений, с кодом партнёра выше.'));
          if (x.s !== 200 || j.error) return showErr(j.busy ? 'Решатель сейчас загружен или бесплатный лимит на сегодня исчерпан. Попробуйте через несколько минут, а если повторится — завтра утром.' : 'Что-то пошло не так. Попробуйте через минуту.');
          render(j);
        })
        .catch(function () { if (n < 3) return retry(n); busy(false); showErr('Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.'); });
    }
    function retry(n) { $('pt-stage').textContent = 'Связь на мгновение прервалась — продолжаю ждать решение…'; setTimeout(function () { attempt(n + 1); }, 4000); }
    attempt(0);
  });

  function demo(scroll) {
    showErr(''); used('demo');
    fetch('/assets/limudim-poter-demo-ru.json').then(function (r) { return r.json(); }).then(function (j) { render(j, true, scroll); }).catch(function () { showErr('Пример не загрузился.'); });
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
    if (v.ok) return '<div class="pt-badge ok"><b>✓ Проверено</b><span>Второй проверяющий получил те же ответы' + (v.passed ? ', и ' + v.passed + ' провер. на калькуляторе сошлись' : '') + '.</span></div>';
    var why = [];
    if (v.disagree) why.push('Второй проверяющий не согласился в ' + (v.disagree === 1 ? 'одном пункте' : v.disagree + ' пунктах'));
    if (v.failed) why.push((v.failed === 1 ? 'одна проверка' : v.failed + ' провер.') + ' на калькуляторе: не сошлось');
    return '<div class="pt-badge warn"><b>⚠️ Стоит проверить с учителем</b><span>' + esc(why.join(', ') || 'Не удалось проверить все пункты') + '. Рядом с пунктом отмечено, что именно.</span></div>';
  }

  function render(d, demo, scroll) {
    var out = $('pt-out'); out.innerHTML = '';
    if (!d || d.readable === false) {
      showErr('Не удалось прочитать задачу. ' + (d && d.question_text ? d.question_text : 'Сфотографируйте снова при хорошем свете или введите её.'));
      return;
    }
    var vparts = {}, checks = d.checks || [];
    ((d.verdict && d.verdict.parts) || []).forEach(function (p) { vparts[p.label] = p; });
    var sheet = document.createElement('article'); sheet.className = 'cx-sheet pt-sheet';
    var h = (demo ? '<p class="pt-demo-tag">Пример — 35482, лето 2024, задача 5</p>' : '') + verdictHtml(d.verdict);
    if (d.topic) h += '<p class="pt-topic">' + esc(d.topic) + '</p>';
    h += '<details class="pt-qtext"' + (image ? '' : '') + '><summary>Задача, как её понял решатель</summary><p>' + esc(d.question_text).replace(/\n/g, '<br>') + '</p></details>';
    if ((d.given || []).length) h += '<h3>Дано</h3><ul class="pt-given">' + d.given.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
    sheet.innerHTML = h;

    (d.parts || []).forEach(function (p) {
      var sec = document.createElement('section'); sec.className = 'pt-part';
      var vp = vparts[p.label];
      var mark = vp ? (vp.agree === false ? '<span class="pt-mk warn" title="Второй проверяющий не согласился">⚠️</span>' : (vp.checks_bad ? '<span class="pt-mk warn">⚠️</span>' : '<span class="pt-mk ok" title="Проверено">✓</span>')) : '';
      sec.innerHTML = '<h3>Пункт ' + esc(p.label) + ' ' + mark + '</h3>' + (p.ask ? '<p class="pt-ask">' + esc(p.ask) + '</p>' : '');
      var ol = document.createElement('ol'); ol.className = 'cx-steps';
      (p.steps || []).forEach(function (s) {
        var li = document.createElement('li');
        li.appendChild(document.createTextNode(s.say || ''));
        if (s.math) { var m = document.createElement('div'); m.className = 'pt-math'; m.setAttribute('dir', 'ltr'); tex(m, s.math); li.appendChild(m); }
        ol.appendChild(li);
      });
      sec.appendChild(ol);
      var ans = document.createElement('div'); ans.className = 'cx-ans pt-ans';
      ans.innerHTML = '<span>Ответ:</span> <b dir="auto"></b>'; ans.querySelector('b').textContent = p.answer || '';
      sec.appendChild(ans);
      if (vp && vp.agree === false) {
        var w = document.createElement('p'); w.className = 'pt-dis';
        w.textContent = 'Второй проверяющий получил: ' + (vp.other || '—') + (vp.why ? '. ' + vp.why : '');
        sec.appendChild(w);
      }
      var mine = checks.filter(function (c) { return String(c.part) === String(p.label); });
      if (mine.length) {
        var ul = document.createElement('ul'); ul.className = 'pt-checks';
        mine.forEach(function (c) {
          var li = document.createElement('li');
          li.className = c.pass === true ? 'ok' : c.pass === false ? 'bad' : 'skip';
          li.textContent = (c.pass === true ? '✓ ' : c.pass === false ? '✗ ' : '– ') + (c.what || 'Проверка на калькуляторе') + (c.pass === false ? ' (не сошлось)' : c.skip ? ' (не проверено)' : '');
          ul.appendChild(li);
        });
        var cap = document.createElement('p'); cap.className = 'pt-chcap'; cap.textContent = 'Проверки на калькуляторе:';
        sec.appendChild(cap); sec.appendChild(ul);
      }
      sheet.appendChild(sec);
    });
    if (d.tip) { var tp = document.createElement('p'); tp.className = 'note pt-tip'; tp.textContent = '💡 ' + d.tip; sheet.appendChild(tp); }
    out.appendChild(sheet);

    var act = document.createElement('div'); act.className = 'btns pt-act';
    act.innerHTML = '<button type="button" class="btn" id="pt-again">Новая задача</button><button type="button" class="btn" id="pt-print">Распечатать</button>';
    out.appendChild(act);
    $('pt-again').addEventListener('click', function () { $('pt-q').value = ''; $('pt-imgx').click(); out.innerHTML = ''; $('pt-q').focus(); window.scrollTo({ top: $('pt-in').offsetTop - 20, behavior: 'smooth' }); });
    $('pt-print').addEventListener('click', function () { used('print'); window.print(); });
    if (!demo) {
      var sp = document.createElement('div'); sp.className = 'mx-support no-print';
      sp.innerHTML = '<p>💛 Решатель бесплатный, на него ушло много часов работы. Если он вам помогает, поддержите проект, даже небольшой суммой.</p><a class="btn btn-line btn-sm" href="/kelim/#litmoch" data-support="1">Поддержать проект</a>';
      sp.querySelector('a').addEventListener('click', function () { used('support_click'); });
      out.appendChild(sp);
    }
    if (d.cached) { var cf = document.createElement('p'); cf.className = 'note'; cf.textContent = '⚡ Эту задачу уже кто-то задавал, поэтому проверенное решение пришло сразу (и не засчитано в ваш лимит).'; out.appendChild(cf); }
    if (typeof d.left === 'number') { var lf = document.createElement('p'); lf.className = 'note'; lf.textContent = 'У вас сегодня осталось ' + d.left + ' вопр.'; out.appendChild(lf); }
    if (scroll !== false) sheet.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
