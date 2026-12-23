// מחולל מערך שיעור – /limudim/maarach-shiur/
// 1) שלד מיידי בדפדפן (בלי רשת): חלוקת זמנים, מטרות, שלבים לפי קהל וסוג למידה.
// 2) "למלא תוכן מלא" – השרת limudim-poter (/maarach) כותב תוכן אמיתי.
// 3) דוגמאות מלאות מוכנות (assets/limudim-maarach-ex.json), ?ex=<מפתח> פותח דוגמה.
(function () {
  'use strict';
  var API = 'https://limudim-poter.gilad4049.workers.dev/maarach';
  var $ = function (id) { return document.getElementById(id); };
  var AUD = { adults: 'adults / professional staff', kids: 'elementary school children', teens: 'teens / middle and high school', gan: 'early childhood / preschool', students: 'college students' };
  var KIND = { know: 'Knowledge and understanding', skill: 'Practical skill', soft: 'Soft skills', mix: 'Mixed' };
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
    var t = i.topic || 'the topic', adult = i.aud === 'adults' || i.aud === 'students', young = i.aud === 'gan';
    var P = {
      know: [['Opening', 1, adult ? 'A question from the learners’ own experience about ' + t + ': where have you come across it? Write the answers on the board.' : 'A curiosity-sparking opening: a picture, an object or a surprising question about ' + t + '.'],
             ['Instruction', 2.2, 'A short, clear explanation of ' + t + ', with one full example. Check understanding with a question after each idea.'],
             ['Practice', 2.4, adult ? 'Work in pairs on a real case from the job, followed by a short presentation.' : 'Practice in pairs or groups, from easy to hard. The teacher moves between the groups.'],
             ['Discussion and reflection', 1.2, 'What did we discover? Where did we go wrong, and why? What rule can we put into words?'],
             ['Summary and check for understanding', 1, 'Three takeaway points, and one question each learner answers alone (exit ticket).']],
      skill: [['Opening and safety', 1, 'What we will learn today and why it matters in the field. A short safety briefing according to the organization’s procedures.'],
              ['Demonstration', 1.6, 'The instructor demonstrates ' + t + ' step by step, once at normal speed and once slowly with explanation.'],
              ['Guided practice', 2.4, 'Each learner performs with close support. Stop and correct right away.'],
              ['Independent practice', 2, 'Practice alone or as a team, in a scenario close to real life.'],
              ['Debrief', 1.3, 'What happened? Why? What worked and what will we improve next time?'],
              ['Summary', 0.7, 'The key points, and what to practice before the next session.']],
      soft: [['Opening', 1, 'Personal question: share a time when ' + t + ' went well for you, or did not.'],
             ['Core idea', 1.4, 'A short, simple model (3–4 principles) with an example.'],
             ['Scenario / role play', 2.6, 'In threes: one plays, one responds, one observes and gives feedback. Switch roles.'],
             ['Reflection', 1.6, 'What was hard? What worked? What would you do differently?'],
             ['Summary and application', 1, 'Each participant writes down one thing they will do this week.']],
      mix: [['Opening', 1, young ? 'Circle time: a song, a mystery object or a picture about ' + t + '.' : 'A curiosity-sparking question about ' + t + '.'],
            ['Explanation and illustration', 1.6, young ? 'A story, or a demonstration with real objects.' : 'A short explanation with an example and illustration.'],
            ['Activity', 2.4, young ? 'Movement, craft or play activity at stations.' : 'Group activity: a short practical task.'],
            ['Talk', 1, 'What did we do? What did we learn? What did we like best?'],
            ['Summary', 0.8, young ? 'A song or closing sentence that everyone repeats together.' : 'A three-point summary and a short check for understanding.']]
    };
    var p = (P[i.kind] || P.know).slice();
    if (n > 1 && last) p[p.length - 1] = ['Summary of the whole topic', 1.2, 'Review of all the sessions, and a short task that checks the whole topic.'];
    if (n > 1 && !last && i.kind !== 'skill') p[0] = [p[0][0], p[0][1], (p[0][2] + ' This ' + (n === 1 ? '' : 'session') + ' is part of a multi-session course.').replace('  ', ' ')];
    return split(i.minutes, p).map(function (x) { return { name: x[0], minutes: x[1], what: x[2] }; });
  }
  function skeleton(i) {
    var t = i.topic || 'the topic', S = [];
    for (var n = 1; n <= i.count; n++) {
      var goals = i.kind === 'skill' ? ['The learner will perform ' + t + ' in the correct order', 'The learner will identify common mistakes and correct them', 'The learner will explain why each step matters']
        : i.kind === 'soft' ? ['The learner will identify what works and what does not in ' + t, 'The learner will practice the skill in a scenario', 'The learner will choose one step to put into practice']
        : ['The learner will explain, in their own words, ' + t, 'The learner will give an example of their own', 'The learner will solve a short task on the topic independently'];
      S.push({ title: i.count > 1 ? 'Session ' + n + ' of ' + i.count + ': ' + t : t, goals: goals, check: 'A closing question each learner answers alone, or a short task at the end.', steps: stepsFor(i, i.count, n === i.count) });
    }
    return { title: 'Lesson plan: ' + t, audience: (AUD[i.aud] || '') + (i.audText ? ' – ' + i.audText : ''), notes: ['This is a quick outline. Click “✨ Fill in the full content” to get real examples, questions and exercises on your topic.'], summary: [], sessions: S, skeleton: true, input: i };
  }

  // ---------- תצוגה ----------
  function render(d) {
    cur = d; var i = d.input || input();
    var h = '<div class="ms-doc" id="ms-doc"><h2 class="ms-title">' + esc(d.title) + '</h2>';
    h += '<p class="ms-meta">Audience: ' + esc(d.audience || AUD[i.aud]) + ' · Type: ' + esc(KIND[i.kind] || '') + ' · ' + i.count + ' ' + (i.count > 1 ? 'sessions' : 'session') + ' of ' + i.minutes + ' minutes</p>';
    d.sessions.forEach(function (s) {
      h += '<section class="ms-ses"><h3>' + esc(s.title) + '</h3>';
      if (s.goals.length) h += '<p class="ms-lbl">Learning objectives</p><ul>' + s.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>';
      h += '<table class="ms-tbl"><thead><tr><th scope="col">Time</th><th scope="col">Stage</th><th scope="col">What happens</th></tr></thead><tbody>';
      var t = 0;
      s.steps.forEach(function (x) {
        h += '<tr><td class="ms-time">' + t + '–' + (t + x.minutes) + '<br><small>' + x.minutes + ' min</small></td><td class="ms-step">' + esc(x.name) + '</td><td>' + esc(x.what);
        if (x.questions && x.questions.length) h += '<ul class="ms-q">' + x.questions.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>';
        if (x.materials) h += '<p class="ms-mat">Materials: ' + esc(x.materials) + '</p>';
        h += '</td></tr>'; t += x.minutes;
      });
      h += '</tbody></table>';
      if (s.check) h += '<p class="ms-check"><b>Check for understanding:</b> ' + esc(s.check) + '</p>';
      h += '</section>';
    });
    if (d.summary && d.summary.length) h += '<section class="ms-ses ms-sum"><h3>Summary sheet for learners</h3><ul>' + d.summary.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
    if (d.notes && d.notes.length) h += '<div class="ms-notes"><b>Notes for the leader:</b><ul>' + d.notes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<p class="ms-foot">Built free at hakelim.com/limudim/maarach-shiur</p></div>';
    $('ms-out').innerHTML = h; $('ms-res').hidden = false;
    $('ms-ai').hidden = !d.skeleton;
  }

  function claudePrompt(i) {
    return 'I am ' + (i.aud === 'adults' ? 'an instructor of ' : 'a teacher of ') + (AUD[i.aud] || '') + (i.audText ? ' (' + i.audText + ')' : '') + '.\n' +
      'Build me a ' + (i.count > 1 ? 'course of ' + i.count + ' sessions, each lasting ' : 'lesson plan of ') + i.minutes + ' minutes, on: ' + (i.topic || '[topic]') + '.\n' +
      'Type of learning: ' + KIND[i.kind] + '.\n' +
      'For each session: 2–4 measurable learning objectives, a timing table (opening, instruction or demonstration, practice, discussion, summary), what the leader does and what the learners do, discussion questions, and a check for understanding at the end.\n' +
      'At the end: a 5-point summary sheet for learners.' + (i.notes ? '\nNotes: ' + i.notes : '') + '\nWrite in plain English.';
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
    var rows = ['Opening', 'Instruction / demonstration', 'Practice / activity', 'Discussion and reflection', 'Summary and check for understanding'].map(function (r) { return '<tr><td style="width:15%">&nbsp;</td><td style="width:20%">' + r + '</td><td>&nbsp;<br>&nbsp;<br>&nbsp;</td><td style="width:18%">&nbsp;</td></tr>'; }).join('');
    return '<html><head><meta charset="utf-8"><style>body{font-family:Arial;direction:ltr}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:8px;text-align:left;vertical-align:top}</style></head><body dir="ltr">' +
      '<h2>Lesson plan template</h2><p>Topic: ____________________ &nbsp; Audience: ______________ &nbsp; Length: ______ minutes &nbsp; Date: ________</p>' +
      '<p><b>Learning objectives</b> (the learner will be able to...):</p><p>1. ________________________________</p><p>2. ________________________________</p><p>3. ________________________________</p>' +
      '<p><b>Materials and resources:</b> ________________________________</p>' +
      '<table><tr><th>Time</th><th>Stage</th><th>What happens (leader and learners)</th><th>Materials</th></tr>' + rows + '</table>' +
      '<p><b>Check for understanding:</b> ________________________________</p><p><b>Reflection after the lesson:</b> What worked? What to improve?</p>' +
      '<p style="color:#777;font-size:11px">Template from hakelim.com/limudim/maarach-shiur – free, no sign-up</p></body></html>';
  }

  // ---------- תוכן מלא מהשרת ----------
  function fill() {
    if (busy) return; var i = input();
    if (i.topic.length < 3) { $('ms-st').textContent = 'Type a topic first.'; $('ms-topic').focus(); return; }
    busy = true; $('ms-ai-go').disabled = true; $('ms-go').disabled = true;
    var t0 = Date.now(), tick = setInterval(function () { $('ms-st').textContent = '✨ Writing the full plan... ' + Math.round((Date.now() - t0) / 1000) + ' seconds (usually up to a minute and a half)'; }, 1000);
    $('ms-st').textContent = '✨ Writing the full plan...';
    used('ai', { kind: i.kind, aud: i.aud, count: i.count });
    var ctl = window.AbortController ? new AbortController() : null; var to = setTimeout(function () { if (ctl) ctl.abort(); }, 200000);
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(i), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.text(); }).then(function (t) {
        var d = JSON.parse(t.trim());
        if (d.error === 'quota') throw new Error('Today’s quota has been used up. The outline stays here, and you can fill it in tomorrow.');
        if (d.error || !d.sessions || !d.sessions.length) throw new Error('The server is busy right now. Try again in a minute, or copy the prompt to Claude.');
        d.input = i; render(d); $('ms-st').textContent = '✓ The full plan is ready. You can download it to Word or print it.';
        used('ai_ok', { cached: !!d.cached });
      }).catch(function (e) { $('ms-st').textContent = (e && e.name === 'AbortError') ? 'It took too long. Please try again.' : (e && e.message && /quota|server is busy/.test(e.message) ? e.message : 'Something went wrong. Try again in a minute.'); })
      .then(function () { clearInterval(tick); clearTimeout(to); busy = false; $('ms-ai-go').disabled = false; $('ms-go').disabled = false; });
  }

  function loadEx(k, scroll) {
    var go = function () {
      var d = EX && EX[k]; if (!d) return;
      d = JSON.parse(JSON.stringify(d)); setInput(d.input); render(d);
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-ex') === k ? 'true' : 'false'); });
      $('ms-st').textContent = 'This is a full example. Change the topic and click “Build the plan”.';
      if (scroll) $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (EX) go(); else fetch('/assets/limudim-maarach-ex-en.json?v=1').then(function (r) { return r.json(); }).then(function (j) { EX = j; go(); }).catch(function () {});
  }

  function init() {
    if (!$('ms-form')) return;
    $('ms-form').addEventListener('submit', function (e) {
      e.preventDefault(); var i = input();
      if (i.topic.length < 3) { $('ms-st').textContent = 'Type a topic for the lesson.'; $('ms-topic').focus(); return; }
      render(skeleton(i)); $('ms-st').textContent = 'The outline is ready. Want full content? “✨ Fill in the full content”.';
      used('build', { kind: i.kind, aud: i.aud, count: i.count, min: i.minutes });
      [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.setAttribute('aria-pressed', 'false'); });
      $('ms-res').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('ms-ai-go').addEventListener('click', fill);
    $('ms-word').addEventListener('click', function () { download('Lesson plan.doc', docHtml()); used('word'); });
    $('ms-print').addEventListener('click', function () { used('print'); window.print(); });
    $('ms-tpl').addEventListener('click', function () { download('Lesson plan template.doc', templateHtml()); used('template'); });
    $('ms-claude').addEventListener('click', function () {
      var t = claudePrompt(input()), b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '✓ Copied – paste into Claude'; }, function () { window.prompt('Copy this:', t); });
      used('claude');
    });
    [].forEach.call(document.querySelectorAll('.ms-chip'), function (c) { c.addEventListener('click', function () { loadEx(c.getAttribute('data-ex'), true); used('example', { ex: c.getAttribute('data-ex') }); }); });
    var q = (location.search.match(/[?&]ex=([a-z]+)/) || [])[1];
    loadEx(q || 'shvarim', !!q);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
