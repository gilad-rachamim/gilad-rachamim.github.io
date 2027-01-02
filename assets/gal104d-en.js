/* גל 104ד: וירוס בטלפון, מענק חימום, ביוגרפיה, ברכה לחברה מהעבודה, פרידה. הכול בדפדפן. */
(function () {
  var box = document.querySelector('[data-g104]');
  if (!box) return;
  var kind = box.getAttribute('data-g104');
  function $(s) { return box.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function val(k) { var e = $('[data-f="' + k + '"]'); return e ? e.value.trim() : ''; }
  function status(t) { var s = $('[data-status]'); if (s) s.textContent = t; }
  function out(t) { var d = $('[data-doc]'); if (d) d.textContent = t; }
  function on(sel, fn) { all(sel).forEach(function (b) { b.addEventListener('click', fn); }); }
  function copy(t) {
    if (!t) { status('Create a text first.'); return; }
    navigator.clipboard.writeText(t).then(function () { status('Copied.'); }, function () { status('Copying was blocked. Select the text and copy it manually.'); });
  }
  on('[data-copy]', function () { var d = $('[data-doc]'); copy(d ? d.textContent : ''); });
  on('[data-print]', function () { window.print(); });
  on('[data-wa]', function () {
    var t = $('[data-doc]').textContent;
    if (!t) { status('Create a text first.'); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  if (kind === 'virus') {
    var boxes = all('input[type=checkbox]');
    var upd = function () {
      var n = boxes.filter(function (c) { return c.checked; }).length;
      status(n === boxes.length ? 'You\'ve gone through all the steps. If the signs continue, contact the manufacturer or the 119 hotline.' : 'Completed: ' + n + ' of ' + boxes.length + ' steps.');
    };
    boxes.forEach(function (c) { c.addEventListener('change', upd); });
    upd();
  }

  if (kind === 'chimum') {
    on('[data-check]', function () {
      var age = val('age'), benefit = val('benefit'), supp = val('supp');
      if (!age || !benefit || !supp) { out(''); status('Answer all three questions.'); return; }
      var r;
      if (age === 'no') r = 'Based on your answers: probably not. The grant is for people who have reached retirement age.';
      else if (benefit === 'none') r = 'Based on your answers: not certain. There are other eligible groups (such as people receiving income support from retirement age). Check by phone at *9696 or *6050.';
      else if (benefit === 'disab' || supp === 'yes') r = 'Based on your answers: you appear to be in the eligible group. The grant is paid automatically with the October pension. If it didn\'t arrive, contact *6050.';
      else if (supp === 'unsure') r = 'Check your pay slip or personal account to see whether you received an income supplement in October, November or December.';
      else r = 'Based on your answers: without an income supplement or a disability supplement, you\'re probably not eligible. If your income is low, check whether you qualify for an income supplement.';
      out(r + '\n\nThis is only a general check. The decision rests with the National Insurance Institute (Bituach Leumi).');
      status('');
    });
  }

  if (kind === 'bio') {
    on('[data-make]', function () {
      var name = val('name');
      if (!name) { status('Enter a name.'); return; }
      var st = val('style'), first = st === 'personal' || st === 'school';
      var born = val('born'), place = val('place'), family = val('family'), study = val('study'), work = val('work'), hobby = val('hobby'), dream = val('dream');
      var p = [];
      var intro = first ? 'My name is ' + name + '.' : name + '.';
      if (born || place) intro += ' ' + (first ? 'I was born' : 'Year and place of birth:') + (born ? ' in ' + born : '') + (place ? ' in ' + place : '') + '.';
      p.push(intro);
      if (family && st !== 'work') p.push((first ? 'My family: ' : 'Family: ') + family + '.');
      if (study) p.push((first ? 'I studied ' : 'Education: ') + study + '.');
      if (work) p.push((first ? (st === 'school' ? 'In my free time and studies, I\'m involved in ' : 'Today I\'m involved in ') : 'Field of work: ') + work + '.');
      if (hobby && st !== 'work') p.push((first ? 'I love ' : 'Hobbies: ') + hobby + '.');
      if (dream) p.push((first ? 'My dream: ' : 'Goals for the future: ') + dream + '.');
      out(p.join(st === 'work' ? ' ' : '\n\n'));
      status('Read it, fix it and add one short story.');
    });
  }

  if (kind === 'bday') {
    var W = {
      warm: ['Happy birthday, {n}! Between the meetings and the emails, you\'re the one who makes the day nicer. Wishing you a good, healthy and calm year.',
        '{n}, happy birthday! It\'s great working next to you. May you find lots of reasons to smile this year, outside the office too.',
        'Dear {n}, happy birthday. Thank you for the help, the patience and the heart. May everything you give come back to you.'],
      short: ['Happy birthday, {n}! Here\'s to a year of health, joy and success.', 'Happy birthday, {n}! It\'s great having you on the team.', '{n}, may you live to 120, and may your coffee always be hot.'],
      funny: ['Happy birthday, {n}! We\'ve decided you\'re excused from answering emails today. The decision wasn\'t approved, but we\'ll try.',
        '{n}, happy birthday! We wish you a year in which every meeting ends early.',
        'Happy birthday, {n}! May the printer always work, may your parking spot wait for you, and may the cake in the kitchen never run out before you get there.'],
      formal: ['Dear {n}, warm wishes on your birthday. We wish you a year of health, fulfillment and success in all you do.',
        'To {n}, happy birthday. We greatly appreciate your contribution and hope to continue working together.',
        '{n}, best wishes on your birthday. May it be a year of rewarding work and quality time with family.'],
      team: ['{n}, from the whole team: happy birthday! You\'re an important part of us, and we\'re glad you\'re here. Have an excellent year!',
        'All of us together: happy birthday, {n}! May your year be full of successes, and may we keep celebrating them together.',
        'Happy birthday to {n} from all your friends at work. Thank you for always being ready to help. To 120!']
    };
    var i = 0;
    var make = function () {
      var list = W[val('tone') || 'warm'];
      var t = list[i % list.length].split('{n}').join(val('name') || 'Dear friend');
      if (val('extra')) t += '\n' + val('extra');
      if (val('from')) t += '\n\nBest wishes, ' + val('from');
      out(t); status('');
    };
    on('[data-make]', function () { i = 0; make(); });
    on('[data-next]', function () { i++; make(); });
  }

  if (kind === 'preda') {
    on('[data-check]', function () {
      var n = all('input[data-s]:checked').length, urgent = all('input[data-u]:checked').length;
      var r;
      if (urgent) r = 'You checked something that can\'t wait. Chest pain, shortness of breath or fainting: call Magen David Adom (MDA) at 101 now. Thoughts of hurting yourself: call ERAN at 1201 or 101, or go to an emergency room, and don\'t stay alone.';
      else if (n >= 5) r = 'You checked ' + n + ' symptoms. That\'s a lot to carry alone. It\'s a good idea to see your family doctor or a therapist, especially if this continues or affects your daily functioning.';
      else if (n) r = 'You checked ' + n + ' symptoms. Reactions like these are common after a breakup. If they don\'t ease over time or they disrupt daily life, see a professional.';
      else r = 'You didn\'t check any symptoms. It\'s still okay to be sad.';
      out(r + '\n\nThis is not a diagnosis.');
      status('');
    });
  }
})();
