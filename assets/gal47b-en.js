/* גל 47, קבוצה b: ברכה לשנה טובה, החלמה מהירה, ברכה למורה. כל הנוסחים מקוריים.
   [זכר|נקבה|רבים] ו-~x מתחלפים לפי הפנייה שנבחרה. */
(function () {
  'use strict';

  var MACRO = {
    l: '[you|you|you]', o: '[you|you|you]', sh: '[your|your|your]', el: '[to you|to you|to you]',
    im: '[with you|with you|with you]', al: '[about you|about you|about you]', a: '[you|you|you]', z: '[may you merit|may you merit|may you merit]',
    h: '[be|be|be]', r: '[see|see|see]', y: '[dear one|dear one|dear ones]'
  };
  var ORDER = ['sh', 'el', 'im', 'al', 'l', 'o', 'a', 'z', 'h', 'r', 'y'];
  var IDX = { m: 0, f: 1, p: 2 };

  function fill(text, g) {
    ORDER.forEach(function (k) { text = text.split('~' + k).join(MACRO[k]); });
    return text.replace(/\[([^\]|]*)\|([^\]|]*)\|([^\]|]*)\]/g, function (all, m, f, p) {
      return [m, f, p][IDX[g]];
    });
  }

  /* כל קטגוריה: [מפתח, שם, פנייה ברשימה, נוסחים] */
  var DATA = {
    shana: [
      ['ktzara', 'Short', 'm', [
        'A good and sweet year! May it be good for you at home, in your heart and on your way.',
        'May you be inscribed and sealed for a good year, with health and joy every day.',
        'May yours be a year of light, contentment and good news.',
        'Shanah tovah! Fewer worries, more smiles and lots of help from Heaven.',
        'Ketivah vachatimah tovah (may you be inscribed and sealed for good). May every good wish of yours be granted.',
        'Honey on the apple, joy on your face and a sweet year to you.',
        'A new year, a clean page. May it fill up only with good news for you.',
        'Happy Rosh Hashanah! May we hear only good things from one another.'
      ]],
      ['mishpacha', 'To family', 'p', [
        'Shanah tovah! May your home be full of the sound of laughter, the smell of challah and peace between everyone.',
        'As the year begins I wish you a full table, happy guests and children who grow up calmly.',
        'May God watch over everyone in your home, on the way out and on the way back.',
        'May you be inscribed for a good year. May you have strength to raise a family, patience to listen and time to sit together.',
        'May you have a year in which every holiday is a family one and every Shabbat is true rest.',
        'We wish you with all our hearts ample livelihood, strong health and happy occasions soon.',
        'May this year bring you many reasons to raise a glass and say thank you.'
      ]],
      ['horim', 'To parents', 'p', [
        'Dear Mom and Dad, shanah tovah. Everything we learned about giving we learned from you, and may you be blessed for it.',
        'May you have a year of rest after all your hard work, and of joy from all the children and grandchildren.',
        'A good and sweet year to our parents: health, long life and pleasant days.',
        'Thank you for the year that has passed. We pray that the coming year will be easier and even happier.',
        'May the home we grew up in stay a warm place we all want to come back to.',
        'May you see blessing in everything you do, and lack nothing.',
        'Grandpa and Grandma, a year as sweet as the candies you always keep for us.'
      ]],
      ['chaverim', 'To friends', 'm', [
        'A good friend is a gift. Shanah tovah, and may we keep talking even when there is no time.',
        'May this year open doors for you that you did not know existed. Shanah tovah!',
        'We wish you with all our hearts time for yourself, and not only for everyone else.',
        'A year of success in studies, at work and in everything you plan to try.',
        'May you have calm mornings, good neighbours and short traffic jams. Shanah tovah!',
        'Thank you for being someone we can count on. May the year be as good to you as you are to others.',
        'Shanah tovah! May we celebrate at least one great happy occasion together.'
      ]],
      ['avoda', 'For work and clients', 'p', [
        'To the whole team, shanah tovah. May we keep working with respect, patience and joy.',
        'Thank you for a year of working together. May yours be a year of growth and good livelihood.',
        'To our valued clients: a good and blessed year, and thank you for your trust.',
        'May the year bring new opportunities, wise decisions and peace of mind.',
        'A new year greeting to colleagues: fewer meetings, more successes.',
        'May it be a year of blessing for business and home, with a good balance between them.',
        'Ketivah vachatimah tovah to you and your household from all of us.'
      ]],
      ['tefila', 'Prayer style', 'm', [
        'May the year and its curses end, and the year and its blessings begin. May you be inscribed for a good year.',
        'May it be God’s will that a good and sweet year be renewed for you, from its start to its end.',
        '<span lang="he" dir="rtl">"עטרת שנת טובתך"</span> (Psalms 65). May your year be crowned with all good.',
        '<span lang="he" dir="rtl">"יברכך יי וישמרך"</span> (Numbers 6). Blessing and protection to you and your home all year.',
        'May it be God’s will that a gate of light, of blessing and of livelihood be opened for you.',
        'May your prayer be accepted, and your name be written in the Book of good life and peace.',
        'May we all merit a year of redemption, of peace in the land and of protection for our soldiers.'
      ]]
    ],
    hachlama: [
      ['ktzara', 'Short', 'm', [
        'Get well soon! We can’t wait to see you back on your feet.',
        'A complete and speedy recovery. Stay strong.',
        'Sending you a hug and strength. May it pass quickly.',
        'May you get out of bed refreshed and know no more pain.',
        'We are praying for your recovery and waiting for good news.',
        'Take your time and rest. Everything can wait.',
        'Just good health! If you need anything, my phone is on.',
        'A little better every day. Refuah shlemah!'
      ]],
      ['chaver', 'To a friend', 'm', [
        'I heard you are not feeling well, and it was on my mind in the middle of the day. Refuah shlemah.',
        'The breaks are too quiet without you. Come back soon.',
        'No need to reply. Just know we are thinking of you and wishing you an easy recovery.',
        'When you feel ready, we will come with cake and all the news you missed.',
        'I wish you quiet nights, good doctors and patience for the road.',
        'Rest without feeling guilty. The world will manage a few days without you.',
        'Real friends bring soup. Mine is on its way, along with wishes for a speedy recovery.'
      ]],
      ['horim', 'To Dad, Mom and grandparents', 'f', [
        'Mom, you were always the first to take care of everyone. Now it is our turn. Refuah shlemah.',
        'Dear Dad, please listen to the doctors this time. We need you healthy.',
        'Beloved Grandma, the grandchildren are asking when you will be back to tell stories. May it be soon.',
        'May your body rest, the pain pass and the smile return to your face.',
        'The whole family is praying. Let us take care of the house, and you just get stronger.',
        'May you get up healthy and enjoy seeing all of us thrive for many more years.',
        'We love you very much. A complete recovery from Heaven.'
      ]],
      ['yeled', 'To children', 'm', [
        '[Little hero|Little hero|Little heroes], we heard you were very brave at the doctor’s. Well done!',
        'Your class is waiting for you. Come back soon to play in the yard.',
        'A sticker, a story and a love note: everything you need to get better.',
        'May the fever go down, your appetite return and the games begin again.',
        'You are allowed to ask for another cup of tea and another chapter. Refuah shlemah, sweetheart.',
        'We sent you a thousand hugs. When you are better, count whether they all arrived.',
        'A few days in pyjamas, and then back to the bikes. Get well soon!'
      ]],
      ['nituach', 'After surgery or an injury', 'm', [
        'Thank God that is behind you. Now comes recovery, and may it be smooth and pleasant.',
        'May the stitches heal, the pain fade and every test bring good news.',
        'A small step today, another tomorrow. No need to hurry, just keep moving forward.',
        'May physiotherapy be less hard than people say, and may you be happy with the result.',
        'After this stretch you have earned real rest. A full recovery.',
        'May you have a devoted medical team, loving company and lots of patience.',
        'May you walk, work and laugh again as before, and even better.'
      ]],
      ['avoda', 'To a colleague', 'm', [
        'The whole team wishes you a speedy recovery. We have your tasks, no worries.',
        'Health comes first. The email can wait.',
        'We miss your good morning by the coffee machine. Refuah shlemah.',
        'From all of us: rest well, and come back only when you really feel ready.',
        'We have shared out the work. All you need to do is get better.',
        'Warm wishes for an easy recovery, from the whole department.',
        'We hope to hear soon that all is well. The door is open and your chair is waiting.'
      ]],
      ['tefila', 'Prayer and verses', 'm', [
        '<span lang="he" dir="rtl">המקום ירחם עליך בתוך חולי ישראל</span>, and may He send you a complete recovery.',
        '"רפאני יי וארפא, הושיעני ואושעה" (Jeremiah 17). Amen.',
        '"יי יסעדנו על ערש דוי" (Psalms 41). May He support you at every hour.',
        '"כי אעלה ארכה לך וממכותיך ארפאך נאם יי" (Jeremiah 30).',
        '"וקוי יי יחליפו כח" (Isaiah 40). May your strength be renewed.',
        '"יי ישמרך מכל רע, ישמר את נפשך" (Psalms 121).',
        '"כי אני יי רפאך" (Exodus 15). Healing of the soul and healing of the body.'
      ]]
    ],
    mora: [
      ['sof', 'End of the school year', 'f', [
        'All year you opened the door to the children and then your heart. Thank you, and have a lovely vacation.',
        'The year is ending, but what you taught stays. Thank you for every lesson.',
        'We watched a girl who arrived hesitant leave confident in herself. That is largely thanks to you.',
        'You have earned a long, quiet vacation with no notebooks to mark.',
        'Thank you for your patience on hard mornings and your smile on good days.',
        'May the summer fill you with strength, so that another class will get to meet you.',
        'At the end of the year we simply wanted to say: we saw, we noticed and we are grateful.'
      ]],
      ['ktzara', 'Short', 'f', [
        'Thank you for a year of an open heart.',
        'A good teacher is remembered for life. Thank you!',
        'You taught us to ask, not only to answer.',
        'Thank you for believing even when it was hard.',
        'For every kind word said at the right time: thank you.',
        'May you have joy from all your students for many years.',
        'Thanks to you, learning was a pleasure.'
      ]],
      ['horim', 'From the parents', 'f', [
        'As parents it is hard for us to know what happens in class. We saw our daughter’s face at the end of the day very clearly. Thank you.',
        'We entrusted you with what is most precious to us, and you looked after it with love.',
        'Thank you for that conversation, which changed the way we look at our child.',
        'You educate and not only teach, and we appreciate the difference.',
        'For your availability, honesty and tact: thank you from the bottom of our hearts.',
        'May you see blessing in your work and joy in your home.',
        'Our child came home curious. There is no greater gift.'
      ]],
      ['talmid', 'From a student', 'f', [
        'Teacher, thank you for explaining again, even the third time.',
        'Sometimes I did not listen. You still did not give up. Thank you.',
        'Your lessons are the ones I told them about at home.',
        'Thank you for letting me make mistakes without being embarrassed.',
        'When I grow up I will remember who taught me to believe in myself.',
        'Sorry for the noise, and thank you for everything else.',
        'You are a teacher who listens, and that helped me more than anything.'
      ]],
      ['gan', 'To a kindergarten teacher and aide', 'f', [
        'Thank you for tied laces, wiped noses and songs still heard at home.',
        'We arrived in tears at the gate, and now it is hard to say goodbye. You must have done something wonderful.',
        'To a devoted kindergarten teacher: warm hands, a calm voice and eyes that see everything.',
        'Every drawing that came home with us told of a safe and happy place.',
        'Thank you and the aides for a long day that always passes pleasantly.',
        'In your kindergarten they learned to share, wait their turn and forgive. These are foundations for life.',
        'May you go on raising generations of happy children, in good health and strength.'
      ]],
      ['prati', 'To a rabbi, melamed or private tutor', 'm', [
        'Thank you for unhurried study, one topic after another, without cutting short or sparing explanations.',
        '"והמשכלים יזהרו כזהר הרקיע" (Daniel 12). Happy is your portion, dear one.',
        'One lesson a week, and an influence on every day of the week. Thank you.',
        'Thanks to your patience, material that seemed obscure became clear.',
        '"תן לחכם ויחכם עוד" (Proverbs 9). May you keep adding and inspiring.',
        'Thank you for fitting the lesson to the pace of the student and not the other way round.',
        'May you merit to raise many students in good health and joy.'
      ]],
      ['preda', 'Farewell and a new year', 'f', [
        'A new class is waiting for you, and they do not yet know how lucky they are.',
        'We part, but we do not forget. May what comes next be successful and joyful.',
        'For the start of the year: may you have an attentive class, supportive parents and a calm year.',
        'You are leaving the school, and your mark stays in its corridors.',
        'For the new school year: strength, creativity and many moments of joy.',
        'May your new path bring you success, as we had during our time with you.',
        '"פיה פתחה בחכמה" (Proverbs 31). Thank you for the wisdom and the teaching of kindness.'
      ]]
    ]
  };

  var DEF = {
    shana: { style: 'mishpacha', g: 'p', name: 'The Cohen family', from: 'The Levi family' },
    hachlama: { style: 'chaver', g: 'm', name: 'David', from: '' },
    mora: { style: 'sof', g: 'f', name: 'Michal', from: 'Noa’s parents' }
  };

  function cat(kind, key) { return DATA[kind].filter(function (c) { return c[0] === key; })[0]; }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  function opening(kind, name, g) {
    name = clean(name);
    if (!name) return '';
    if (kind === 'mora') return fill('[Dear teacher|Dear teacher|Dear teachers] ' + name + ',', g);
    return 'Dear ' + name + ',';
  }

  function compose(kind, o) {
    var list = cat(kind, o.style)[3];
    var i = ((o.i || 0) % list.length + list.length) % list.length;
    var out = [];
    var head = opening(kind, o.name, o.g);
    if (head) out.push(head);
    out.push(fill(list[i], o.g));
    if (clean(o.from)) out.push((kind === 'mora' ? 'With appreciation, ' : 'With love, ') + clean(o.from));
    return out.join('\n');
  }

  function names(text) {
    return String(text || '').split(/[\n,]+/).map(clean).filter(Boolean).slice(0, 40);
  }

  /* רשימת שמות: ברכה אחרת לכל אחד */
  function many(o, text) {
    return names(text).map(function (n, i) {
      var fam = /^(משפחת|אבא ואמא|סבא וסבתא)/.test(n);
      return compose('shana', { style: 'ktzara', g: fam ? 'p' : o.g, name: n, from: o.from, i: i });
    });
  }

  function prayer(name, mother, female) {
    name = clean(name); mother = clean(mother);
    if (!name) return '';
    var who = name + (mother ? (female ? ' bat ' : ' ben ') + mother : '');
    return 'Please pray for ' + who + ', for a complete recovery among all the sick of Israel.';
  }

  function classCard(o) {
    var kids = names(o.kids);
    var out = compose('mora', { style: o.style, g: o.g, name: o.name, i: o.i });
    var sign = 'With love, ' + (clean(o.klass) ? 'Class ' + clean(o.klass) : 'the whole class');
    return out + '\n' + sign + (kids.length ? ':\n' + kids.join(', ') : '');
  }

  var api = { DATA: DATA, DEF: DEF, fill: fill, compose: compose, many: many, prayer: prayer, classCard: classCard, names: names };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }

  function wa(t) { return 'https://wa.me/?text=' + encodeURIComponent(t); }
  function copy(t, btn) { if (window.kelimCopy) window.kelimCopy(t, btn, 'Copied ✓'); else navigator.clipboard.writeText(t); }

  Array.prototype.forEach.call(document.querySelectorAll('[data-g47="shana"],[data-g47="hachlama"],[data-g47="mora"]'), function (root) {
    var kind = root.getAttribute('data-g47');
    var q = function (s) { return root.querySelector('[data-g47-' + s + ']'); };
    var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll('[data-g47-' + s + ']')); };
    var d = DEF[kind];
    var st = { style: d.style, g: d.g, i: 0 };

    function opts() { return { style: st.style, g: st.g, i: st.i, name: q('name').value, from: q('from').value }; }
    function press(attr, val) {
      all(attr).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-g47-' + attr) === val ? 'true' : 'false'); });
    }
    function out(el, text) {
      var box = q(el);
      box.textContent = text;
      var send = q(el + '-wa');
      if (send) send.href = wa(text);
    }
    function render() { press('style', st.style); press('g', st.g); out('out', compose(kind, opts())); extra(); }

    function extra() {
      if (kind === 'hachlama') {
        out('pray', prayer(q('sick').value, q('mother').value, q('female').checked) || 'Type the name of the person who is ill');
      } else if (kind === 'mora') {
        var o = opts(); o.kids = q('kids').value; o.klass = q('klass').value;
        out('class', classCard(o));
      }
    }

    function list() {
      var box = q('list');
      box.textContent = '';
      var items = many(opts(), q('names').value);
      if (!items.length) { box.textContent = 'Type at least one name.'; return; }
      items.forEach(function (t) {
        var div = document.createElement('div');
        div.setAttribute('data-g47-item', '');
        div.style.cssText = 'border:1px solid #7f96c9;border-radius:12px;padding:8px 10px;margin:8px 0';
        var para = document.createElement('p');
        para.style.cssText = 'margin:0;white-space:pre-line';
        para.setAttribute('data-g47-text', '');
        para.textContent = t;
        var bar = document.createElement('div');
        bar.className = 'g47-btns';
        bar.innerHTML = '<button type="button" class="g47-b" data-g47-copy>Copy</button><a class="g47-b" target="_blank" rel="noopener">WhatsApp</a>';
        bar.lastChild.href = wa(t);
        div.appendChild(para); div.appendChild(bar); box.appendChild(div);
      });
    }

    root.addEventListener('input', function () { extra(); out('out', compose(kind, opts())); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g47-style')) {
        st.style = b.getAttribute('data-g47-style'); st.i = 0; if (!st.picked) st.g = cat(kind, st.style)[2]; render();
      } else if (b.hasAttribute('data-g47-g')) { st.g = b.getAttribute('data-g47-g'); st.picked = true; render(); }
      else if (b.hasAttribute('data-g47-next')) { st.i++; render(); }
      else if (b.hasAttribute('data-g47-make')) { list(); }
      else if (b.hasAttribute('data-g47-copy')) {
        var from = b.getAttribute('data-g47-copy');
        var item = b.closest('[data-g47-item]');
        copy(from ? q(from).textContent : item.querySelector('[data-g47-text]').textContent, b);
      }
    });

    /* כפתורים ברשימות שמתחת לכלי */
    Array.prototype.forEach.call(document.querySelectorAll('[data-g47-ready]'), function (item) {
      item.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        if (b.hasAttribute('data-g47-copy')) { copy(item.querySelector('[data-g47-text]').textContent, b); return; }
        var p = item.getAttribute('data-g47-ready').split(':');
        st.style = p[0]; st.i = +p[1]; if (!st.picked) st.g = cat(kind, p[0])[2]; render();
        root.scrollIntoView({ behavior: 'smooth' });
      });
    });
    render();
  });
})();
