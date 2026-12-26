// מחולל מערך שיעור – /limudim/maarach-shiur/
// 1) שלד מיידי בדפדפן (בלי רשת): חלוקת זמנים, מטרות, שלבים לפי קהל וסוג למידה.
// 2) "למלא תוכן מלא" – השרת limudim-poter (/maarach) כותב תוכן אמיתי.
// 3) דוגמאות מלאות מוכנות (assets/limudim-maarach-ex.json), ?ex=<מפתח> פותח דוגמה.
(function () {
  'use strict';
  var API = 'https://limudim-poter.gilad4049.workers.dev/maarach';
  var $ = function (id) { return document.getElementById(id); };
  var AUD = { adults: 'Взрослые / профессиональная команда', kids: 'Дети начальной школы', teens: 'Подростки / средние и старшие классы', gan: 'Раннее детство / детский сад', students: 'Студенты' };
  var KIND = { know: 'Знания и понимание', skill: 'Практический навык', soft: 'Гибкие навыки', mix: 'Смешанный' };
  var EX = null, cur = null, busy = false;

  function used(how, x) { try { if (window.toolUsed) { var d = { how: how }; for (var k in x || {}) d[k] = x[k]; window.toolUsed('maarach_shiur', d); } } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function input() {
    return {
      topic: $('ms-topic').value.trim(), aud: $('ms-aud').value, audText: $('ms-audtext').value.trim(),
      kind: $('ms-kind').value, minutes: +$('ms-min').value || 45, count: +$('ms-count').value || 1, notes: $('ms-notes').value.trim()
    };
  }
  function setInput(i) {
    $('ms-topic').value = i.topic || ''; $('ms-aud').value = i.aud || 'kids'; $('ms-audtext').value = i.audText || '';
    $('ms-kind').value = i.kind || 'know'; $('ms-min').value = String(i.minutes || 45); $('ms-count').value = String(i.count || 1);
    $('ms-notes').value = i.notes || '';
  }

  // ---------- שלד מקומי ----------
  function split(total, parts) { // parts: [[name, weight], ...] -> דקות שלמות שסכומן total
    var w = parts.reduce(function (a, p) { return a + p[1]; }, 0), out = [], used = 0;
    parts.forEach(function (p, i) { var m = i === parts.length - 1 ? total - used : Math.max(2, Math.round(total * p[1] / w)); used += m; out.push([p[0], m, p[2]]); });
    return out;
  }
  function stepsFor(i, n, last) {
    var t = i.topic || 'тема', adult = i.aud === 'adults' || i.aud === 'students', young = i.aud === 'gan';
    var P = {
      know: [['Начало', 1, adult ? 'Вопрос из опыта участников по теме: ' + t + ': где вы с этим сталкивались? Ответы записывают на доске.' : 'Начало, пробуждающее любопытство: картинка, предмет или неожиданный вопрос по теме: ' + t + '.'],
             ['Объяснение', 2.2, 'Короткое и ясное объяснение темы: ' + t + ', с одним полным примером. После каждой идеи проверяют понимание вопросом.'],
             ['Практика', 2.4, adult ? 'Работа в парах над реальным случаем из практики, затем короткая презентация.' : 'Практика в парах или группах, от простого к сложному. Учитель обходит группы.'],
             ['Обсуждение и осмысление', 1.2, 'Что мы обнаружили? Где ошиблись и почему? Какое правило можно сформулировать?'],
             ['Итоги и проверка понимания', 1, 'Три пункта для итога и один вопрос, на который каждый отвечает сам («выходная карточка»).']],
      skill: [['Начало и безопасность', 1, 'Что будем изучать сегодня и почему это важно на практике. Короткий инструктаж по безопасности по правилам организации.'],
              ['Демо', 1.6, 'Инструктор показывает: ' + t + ' — шаг за шагом, один раз в обычном темпе и один раз медленно с объяснением.'],
              ['Выполнение под контролем', 2.4, 'Каждый участник выполняет с плотным сопровождением. Останавливают и сразу исправляют.'],
              ['Самостоятельное выполнение', 2, 'Отработка самостоятельно или в команде в сценарии, близком к реальности.'],
              ['Разбор', 1.3, 'Что произошло? Почему? Что сработало и что улучшим в следующий раз?'],
              ['Итоги', 0.7, 'Главные моменты и что отрабатывать до следующего занятия.']],
      soft: [['Начало', 1, 'Личный вопрос: расскажите о случае, когда тема «' + t + '» у вас получилась или не получилась.'],
             ['Главная идея', 1.4, 'Короткая и простая модель (3–4 принципа) с примером.'],
             ['Сценарий / ролевая игра', 2.6, 'В тройках: один играет, один реагирует, один наблюдает и даёт обратную связь. Меняются ролями.'],
             ['Осмысление', 1.6, 'Что было трудно? Что сработало? Что вы сделали бы иначе?'],
             ['Итоги и применение', 1, 'Каждый участник записывает одно дело, которое сделает уже на этой неделе.']],
      mix: [['Начало', 1, young ? 'Встреча в кругу: песня, загадочный предмет или картинка по теме: ' + t + '.' : 'Вопрос, пробуждающий любопытство, по теме: ' + t + '.'],
            ['Объяснение и наглядность', 1.6, young ? 'Рассказ или показ на настоящих предметах.' : 'Короткое объяснение с примером и наглядностью.'],
            ['Активность', 2.4, young ? 'Подвижная, творческая активность или игра по станциям.' : 'Активность в группах: короткое практическое задание.'],
            ['Беседа', 1, 'Что мы делали? Что узнали? Что понравилось больше всего?'],
            ['Итоги', 0.8, young ? 'Песня или итоговая фраза, которую все повторяют вместе.' : 'Итог из трёх пунктов и короткая проверка понимания.']]
    };
    var p = (P[i.kind] || P.know).slice();
    if (n > 1 && last) p[p.length - 1] = ['Итоги всей темы', 1.2, 'Повторение всех занятий и короткое задание, проверяющее всю тему.'];
    if (n > 1 && !last && i.kind !== 'skill') p[0] = [p[0][0], p[0][1], (p[0][2] + ' Это занятие' + (n === 1 ? '' : ' (очередное)') + ' — часть курса из нескольких занятий.').replace('  ', ' ')];
    return split(i.minutes, p).map(function (x) { return { name: x[0], minutes: x[1], what: x[2] }; });
  }
  function skeleton(i) {
    var t = i.topic || 'тема', S = [];
    for (var n = 1; n <= i.count; n++) {
      var goals = i.kind === 'skill' ? ['Ученик выполнит: ' + t + ' — в правильном порядке', 'Ученик распознает типичные ошибки и исправит их', 'Ученик объяснит, почему важен каждый шаг']
        : i.kind === 'soft' ? ['Ученик определит, что работает и что нет, по теме: ' + t, 'Ученик отработает навык в сценарии', 'Ученик выберет один шаг для применения']
        : ['Ученик объяснит своими словами тему: ' + t, 'Ученик приведёт свой пример', 'Ученик самостоятельно решит короткую задачу по теме'];
      S.push({ title: i.count > 1 ? 'Занятие ' + n + ' из ' + i.count + ': ' + t : t, goals: goals, check: 'Итоговый вопрос, на который каждый отвечает сам, или короткое задание в конце.', steps: stepsFor(i, i.count, n === i.count) });
    }
    return { title: 'План урока: ' + t, audience: (AUD[i.aud] || '') + (i.audText ? ' – ' + i.audText : ''), notes: ['Это быстрый каркас. Нажмите «✨ Заполнить полным содержанием», чтобы получить настоящие примеры, вопросы и упражнения по теме.'], summary: [], sessions: S, skeleton: true, input: i };
  }

  // ---------- תצוגה ----------
  function render(d) {
    cur = d; var i = d.input || input();
    var h = '<div class="ms-doc" id="ms-doc"><h2 class="ms-title">' + esc(d.title) + '</h2>';
    h += '<p class="ms-meta">Аудитория: ' + esc(d.audience || AUD[i.aud]) + ' · тип: ' + esc(KIND[i.kind] || '') + ' · ' + i.count + ' ' + (i.count > 1 ? 'зан.' : 'занятие') + ' из ' + i.minutes + ' мин</p>';
    d.sessions.forEach(function (s) {
      h += '<section class="ms-ses"><h3>' + esc(s.title) + '</h3>';
      if (s.goals.length) h += '<p class="ms-lbl">Измеримые цели</p><ul>' + s.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
      h += '<table class="ms-tbl"><thead><tr><th scope="col">Время</th><th scope="col">Этап</th><th scope="col">Что делаем</th></tr></thead><tbody>';
      var t = 0;
      s.steps.forEach(function (x) {
        h += '<tr><td class="ms-time">' + t + '–' + (t + x.minutes) + '<br><small>' + x.minutes + ' мин</small></td><td class="ms-step">' + esc(x.name) + '</td><td>' + esc(x.what);
        if (x.questions && x.questions.length) h += '<ul class="ms-q">' + x.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>';
        if (x.materials) h += '<p class="ms-mat">Пособия: ' + esc(x.materials) + '</p>';
        h += '</td></tr>'; t += x.minutes;
      });
      h += '</tbody></table>';
      if (s.check) h += '<p class="ms-check"><b>Проверка понимания:</b> ' + esc(s.check) + '</p>';
      h += '</section>';
    });
    if (d.summary && d.summary.length) h += '<section class="ms-ses ms-sum"><h3>Памятка для учеников</h3><ul>' + d.summary.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
    if (d.notes && d.notes.length) h += '<div class="ms-notes"><b>Заметки для ведущего:</b><ul>' + d.notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<p class="ms-foot">Составлено бесплатно на hakelim.com/limudim/maarach-shiur/ru/</p></div>';
    $('ms-out').innerHTML = h; $('ms-res').hidden = false;
    $('ms-ai').hidden = !d.skeleton;
  }

  function claudePrompt(i) {
    return 'Я ' + (i.aud === 'adults' ? 'инструктор группы: ' : 'учитель группы: ') + (AUD[i.aud] || '') + (i.audText ? ' (' + i.audText + ')' : '') + '.\n' +
      'Составьте для меня план ' + (i.count > 1 ? 'из ' + i.count + ' занятий, каждое по ' : 'урока длительностью ') + i.minutes + ' мин, на тему: ' + (i.topic || '[тема]') + '.\n' +
      'Тип обучения: ' + KIND[i.kind] + '.\n' +
      'Для каждого занятия: 2–4 измеримые цели, таблица времени (начало, объяснение или показ, практика, обсуждение, итоги), что делает ведущий и что делают ученики, вопросы для обсуждения и проверка понимания в конце.\n' +
      'В конце: памятка для учеников из 5 пунктов.' + (i.notes ? '\nЗамечания: ' + i.notes : '') + '\nПишите простым русским языком.';
  }

  function docHtml() {
    var css = 'body{font-family:Arial,sans-serif;direction:ltr}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px;vertical-align:top;text-align:left}h2{color:#1d3557}';
    return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>' + css + '</style></head><body dir="ltr">' + $('ms-doc').innerHTML + '</body></html>';
  }
  function download(name, html) {
    var b = new Blob(['﻿' + html], { type: 'application/msword' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function templateHtml() {
    var rows = ['Начало', 'Объяснение / показ', 'Практика / активность', 'Обсуждение и осмысление', 'Итоги и проверка понимания'].map(function (r) { return '<tr><td style="width:15%">&nbsp;</td><td style="width:20%">' + r + '</td><td>&nbsp;<br>&nbsp;<br>&nbsp;</td><td style="width:18%">&nbsp;</td></tr>'; }).join('');
    return '<html><head><meta charset="utf-8"><style>body{font-family:Arial;direction:ltr}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:8px;text-align:left;vertical-align:top}</style></head><body dir="ltr">' +
      '<h2>Шаблон плана урока</h2><p>Тема: ____________________ &nbsp; Аудитория: ______________ &nbsp; Длительность: ______ мин &nbsp; Дата: ________</p>' +
      '<p><b>Измеримые цели</b> (ученик сможет...):</p><p>1. ________________________________</p><p>2. ________________________________</p><p>3. ________________________________</p>' +
      '<p><b>Пособия и материалы:</b> ________________________________</p>' +
      '<table><tr><th>Время</th><th>Этап</th><th>Что делаем (ведущий и ученики)</th><th>Пособия</th></tr>' + rows + '</table>' +
      '<p><b>Проверка понимания:</b> ________________________________</p><p><b>Рефлексия после урока:</b> что сработало? что улучшить?</p>' +
      '<p style="color:#777;font-size:11px">Шаблон с hakelim.com/limudim/maarach-shiur/ru/ — бесплатно, без регистрации</p></body></html>';
  }

  // ---------- תוכן מלא מהשרת ----------
  function fill() {
    if (busy) return; var i = input();
    if (i.topic.length < 3) { $('ms-st').textContent = 'Сначала введите тему.'; $('ms-topic').focus(); return; }
    busy = true; $('ms-ai-go').disabled = true; $('ms-go').disabled = true;
    var t0 = Date.now(), tick = setInterval(function () { $('ms-st').textContent = '✨ Пишу полный план... ' + Math.round((Date.now() - t0) / 1000) + ' с (обычно до полутора минут)'; }, 1000);
    $('ms-st').textContent = '✨ Пишу полный план...';
    used('ai', { kind: i.kind, aud: i.aud, count: i.count });
    var ctl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { if (ctl) ctl.abort(); }, 200000);
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(i), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); }).then(function (t) {
        var d = JSON.parse(t.trim());
        if (d.error === 'quota') throw new Error('Дневной лимит исчерпан. Каркас остаётся здесь, а завтра можно заполнить снова.');
        if (d.error || !d.sessions || !d.sessions.length) throw new Error('Сервер сейчас перегружен. Попробуйте через минуту или скопируйте запрос в Claude.');
        d.input = i; render(d); $('ms-st').textContent = '✓ Полный план готов. Можно скачать в Word или распечатать.';
        used('ai_ok', { cached: !!d.cached });
      }).catch(function (e) { $('ms-st').textContent = (e && e.name === 'AbortError') ? 'Это заняло слишком много времени. Попробуйте ещё раз.' : (e && e.message && /[а-яё]/i.test(e.message) ? e.message : 'Что-то не сработало. Попробуйте через минуту.'); })
      .then(function () { clearInterval(tick); clearTimeout(to); busy = false; $('ms-ai-go').disabled = false; $('ms-go').disabled = false; });
  }

  function loadEx(k, scroll) {
    var go = function () {
      var d = EX && EX[k]; if (!d) return;
      d = JSON.parse(JSON.stringify(d)); setInput(d.input); render(d);
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-ex') === k ? 'true' : 'false'); });
      $('ms-st').textContent = 'Это полный пример. Измените тему и нажмите «Составить план».';
      if (scroll) $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (EX) go(); else fetch('/assets/limudim-maarach-ex-ru.json?v=1').then(function (r) { return r.json(); }).then(function (j) { EX = j; go(); }).catch(function () {});
  }

  function init() {
    if (!$('ms-form')) return;
    $('ms-form').addEventListener('submit', function (e) {
      e.preventDefault(); var i = input();
      if (i.topic.length < 3) { $('ms-st').textContent = 'Введите тему урока.'; $('ms-topic').focus(); return; }
      render(skeleton(i)); $('ms-st').textContent = 'Каркас готов. Нужно полное содержание? «✨ Заполнить полным содержанием».';
      used('build', { kind: i.kind, aud: i.aud, count: i.count, min: i.minutes });
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', 'false'); });
      $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('ms-ai-go').addEventListener('click', fill);
    $('ms-word').addEventListener('click', function () { download('План урока.doc', docHtml()); used('word'); });
    $('ms-print').addEventListener('click', function () { used('print'); window.print(); });
    $('ms-tpl').addEventListener('click', function () { download('Шаблон плана урока.doc', templateHtml()); used('template'); });
    $('ms-claude').addEventListener('click', function () {
      var t = claudePrompt(input()), b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '✓ Скопировано — вставьте в Claude'; }, function () { window.prompt('Скопируйте:', t); });
      used('claude');
    });
    [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.addEventListener('click', function () { loadEx(c.getAttribute('data-ex'), true); used('example', { ex: c.getAttribute('data-ex') }); }); });
    var q = (location.search.match(/[?&]ex=([a-z]+)/) || [])[1];
    loadEx(q || 'shvarim', !!q);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
