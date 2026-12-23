/* גל 47, קבוצה c: ניחום אבלים, ברכה להולדת בן, ברכה לאירוסין. */
(function (root) {
  'use strict';

  /* {זכר|נקבה|רבים} נבחר לפי מי שכותבים לו */
  var NICHUM = [
    { id: 'short', t: 'Short messages', list: [
      'I was so saddened to hear. My heart is with you.',
      'I have no big words, only a heart full of sympathy for you.',
      'I am so sorry for your loss. You are in my thoughts.',
      'We share your sorrow with all our hearts.',
      'The news hurt to hear. Sending a hug from afar.',
      'May you know no more sorrow. We are here for anything.',
      'I received the news with pain. Sending you strength and love.',
      'In days like these, know that you are not alone.' ] },
    { id: 'friend', t: 'For friends and relatives', list: [
      '{My dear|My dear|My dear ones}, my heart is with you. No need to answer, just know that I am here.',
      'I don’t have the right words for a moment like this, so just this: I care and I am by your side.',
      'When you have the strength to talk, I would love to hear stories. And when you don’t, I will gladly sit quietly.',
      'I would love to bring a meal this week. Just tell me what time suits you.',
      'If children need picking up, or something needs buying or arranging, leave it to me. No need to feel shy.',
      'I remember how lovingly you spoke about the one who has gone. That love is not going anywhere.',
      'After the shiva too, my phone is open for you. There is no rush at all.',
      'A big hug. It is fine to cry, fine to be silent, and also fine to smile at a good memory.' ] },
    { id: 'work', t: 'From work and the team', list: [
      'On behalf of the whole team, we share your sorrow and send our heartfelt condolences.',
      'We were saddened by the news. Don’t worry about work, we will share it among us.',
      'The management and staff share your mourning and wish you and your family strength and comfort.',
      'We are here when you come back, at whatever pace suits you.',
      'We are very sorry. If there is an urgent task on your mind, pass it to me and I will handle it.',
      'Please accept our sincere condolences, and may you find comfort with your family.' ] },
    { id: 'neighbor', t: 'For neighbors, community and acquaintances', list: [
      'As neighbors, our door is open to any guest who needs a place to sit.',
      'We have chairs, a table and room in the fridge. Just say the word.',
      'The whole community feels the loss. We will try to come to the prayers at your home.',
      'We did not know each other closely, but we were always greeted warmly. Our hearts are with you.',
      'We will remember the smile and the kind word. May the memory of the departed be a blessing.',
      'We pray that you find strength within your family in the days ahead.' ] },
    { id: 'hard', t: 'Sudden loss and especially hard times', list: [
      'There is no explanation and there are no words. Just know that we are crying with you.',
      'It happened too fast. We will not try to explain, only to be by your side.',
      'After a long period of illness and devotion, please know how much giving we saw.',
      'Even a long, full life leaves a great space behind. We share your pain.',
      'If reading messages is hard, feel free to ignore this. It will wait patiently.',
      'You are in our prayers, day after day.' ] },
    { id: 'source', t: 'With a verse of comfort', list: [
      '“כאיש אשר אמו תנחמנו כן אנכי אנחמכם”. May you feel that comfort close to you.',
      '“ומחה אדני יי דמעה מעל כל פנים”. Praying for days of light.',
      '“כי נחם יי עמו ועניו ירחם”. May you be comforted together with all of Israel.',
      '“לתת להם פאר תחת אפר”. May a day come when the memory also brings light.' ] }
  ];

  var BEN = [
    { id: 'parents', t: 'For the parents', list: [
      'Mazal tov on the birth of your son! May you raise him with joy, good health and contentment.',
      'What happy news. May the little one bring light, laughter and many hours of sleep to your home.',
      'Welcome to the new little prince. May you see only good from him, today and every year.',
      'Your home is growing, and our hearts are growing with it. A big mazal tov!',
      'May you raise him with patience, love and on a straight path.',
      'There is no joy like tiny hands holding your finger. Enjoy every moment.',
      'Wishing you calm nights, sweet mornings and a child who grows up to make you proud.',
      'A heartfelt mazal tov. May he be a son of peace and blessing.' ] },
    { id: 'mom', t: 'For the mom', list: [
      'Mazal tov, new mom! Rest first, and we will call later.',
      'You did something great. Wishing you an easy recovery and happy days with your son.',
      'How blessed you are. May you have strength, good help around you and one small smile that makes you forget everything.',
      'May you watch him grow, learn and greet everyone with a kind face.',
      'Don’t hesitate to ask. We bring food, fold laundry and hold babies.',
      'What a sweet mom this child got. Mazal tov from the heart.' ] },
    { id: 'dad', t: 'For the dad', list: [
      'Mazal tov, Dad! From now on the diapers are yours too.',
      'May you raise a son who loves Torah, loves people and loves his dad.',
      'You are blessed. May you be a good example to him, and may he bring you joy.',
      'Blessings to the proud father. May you have strength in your arms and patience in your heart.',
      'You have joined the club of the happily exhausted. Welcome and mazal tov!' ] },
    { id: 'saba', t: 'For the grandparents', list: [
      'Mazal tov on the birth of your grandson! May you enjoy great joy from him for many years.',
      '“וראה בנים לבניך, שלום על ישראל”. What a privilege to see another generation.',
      'Now you have an official reason to spoil someone. Mazal tov!',
      'May your grandson carry on all that is good in the home you built.',
      'Blessings to Grandpa and Grandma. May your home fill with little voices every Shabbat.' ] },
    { id: 'brit', t: 'For the brit milah', list: [
      'As he has entered the covenant, so may he enter into Torah, the chuppah and good deeds.',
      'Mazal tov on the brit! May his name be a good name, and may he be loved by all.',
      'On the day he enters the covenant of Avraham Avinu, we rejoice together with you.',
      'May the brit take place at a good hour, may the baby feel well, and may the parents have great joy.',
      'Thank you for inviting us to celebrate. Mazal tov, and may we meet at happy occasions.' ] },
    { id: 'psukim', t: 'Blessings with verses', list: [
      '“הנה נחלת יי בנים, שכר פרי הבטן”. Mazal tov on this great gift.',
      '“אל הנער הזה התפללתי ויתן יי לי את שאלתי”. Sharing the joy of a prayer answered.',
      '“וכל בניך למודי יי ורב שלום בניך”. May it be so for you.',
      '“ישמח אביך ואמך ותגל יולדתך”. May you have this joy all your days.',
      '“המלאך הגואל אותי מכל רע יברך את הנערים”. Protection and blessing for the little one.',
      '“בניך כשתילי זיתים סביב לשולחנך”. May your table be full and happy.' ] },
    { id: 'rhyme', t: 'In rhyme', list: [
      'A son has been born, so little and sweet, may he bring you much joy and laughter complete.',
      'Tiny small hands and eyes full of light, mazal tov from us all, may his future be bright.',
      'He may cry in the night and smile in the day, may you raise him with blessing that fills all the way.',
      'A brand new crib, a blanket, a toy, may your home keep on growing with plenty of joy.' ] },
    { id: 'office', t: 'From work', list: [
      'The whole team says mazal tov on the birth of your son! Enjoy your leave, we are managing.',
      'Warm wishes from your workplace. May the little one grow up healthy and happy.',
      'We heard the news and the whole office smiled. Mazal tov to the family.',
      'Wishing you a calm and pleasant start with the baby. We are waiting for photos, whenever you like.' ] }
  ];

  var ERUSIN = [
    { id: 'zug', t: 'For the couple', list: [
      'Mazal tov on your engagement! May you build a home of joy, peace and mutual respect.',
      'What a couple. May you keep listening to each other even after the bouquet dries.',
      'You found each other, and now we are all waiting for the chuppah. B’sha’ah tovah!',
      'May you reach the wedding calm, smiling and still talking about something other than halls.',
      'May the road that starts today be long, healthy and full of kindness.',
      'We rejoice in your joy. May you build a faithful home in Israel.',
      'When you are happy together, everyone around you is happy. Mazal tov!',
      'May you have small arguments, big compromises and endless love.',
      'Your news made our day. Wishing you a sweet beginning.' ] },
    { id: 'chatan', t: 'For the groom', list: [
      'Mazal tov, chatan! You are blessed. Take good care of what you received.',
      'We saw you searching, and now we see you smiling. B’sha’ah tovah.',
      'May you be an attentive husband, happy with your lot and generous with praise.',
      'Dear brother, may you build a home that is good to come back to. Mazal tov!',
      'A good friend is becoming a chatan. We are practicing our dance moves.',
      'May you see the good in her every single day anew.' ] },
    { id: 'kala', t: 'For the bride', list: [
      'Mazal tov, kallah! Beware of too much advice and enjoy every moment.',
      'What a glow on your face. May it stay there for many years.',
      'May your wedding be just as you dreamed, and your home even better than the dream.',
      'My dear sister, you found a good man. My heart is bursting with joy.',
      'May you stay yourself and grow together with him.',
      'I am free for every fitting, list and dilemma. Mazal tov!' ] },
    { id: 'parents', t: 'For the couple’s parents', list: [
      'Mazal tov on your daughter’s engagement! May you see a new and strong home built.',
      'Blessings on the engagement. May the bond between the families be warm and respectful.',
      'You have gained another son or daughter. May the young couple bring you only joy.',
      'What joy for the parents. Wishing you easy preparations and ample livelihood.',
      'May you lead them to the chuppah with joy and later rejoice in grandchildren.',
      'It is a great privilege to walk a child to a home of their own. Mazal tov from the heart.' ] },
    { id: 'psukim', t: 'Blessings with verses', list: [
      '“וארשתיך לי לעולם, וארשתיך לי בצדק ובמשפט ובחסד וברחמים”. May these be the pillars of your home.',
      '“קול ששון וקול שמחה, קול חתן וקול כלה”. May these sounds go with you.',
      '“ומשוש חתן על כלה ישיש עליך אלהיך”. Complete joy to you both.',
      '“מיי יצא הדבר”. May you always know that your bond is blessed.',
      '“יתן יי את האשה הבאה אל ביתך כרחל וכלאה”. May you build a home in Israel.' ] },
    { id: 'rhyme', t: 'In rhyme', list: [
      'A glittering ring and a smile shining bright, mazal tov to you both, may your joy never end.',
      'Two hearts have now met on a very good way, may your home be of kindness and love every day.',
      'Today you got engaged, the chuppah is near, may your joy be complete and lovely all year.',
      'Together you will walk, through rain and through sun, may each day be better than the previous one.' ] },
    { id: 'office', t: 'From work', list: [
      'The whole team was happy to hear: mazal tov on your engagement! May the road to the chuppah be pleasant.',
      'Blessings from all of us. We promise not to ask every day whether there is a date.',
      'Mazal tov! May the success we know at work follow you home too.',
      'What wonderful news to start the morning with. Good luck and much love.' ] }
  ];

  var END_ASH = 'HaMakom yenachem etchem betoch she’ar aveilei Tziyon viYrushalayim';
  var END_SFA = 'Min hashamayim tenuchamu';
  var LOSS = { '': '', av: 'your father’s passing', em: 'your mother’s passing', ach: 'your brother’s passing', achot: 'your sister’s passing', saba: 'your grandfather’s passing', savta: 'your grandmother’s passing', zug: 'the passing of your husband or wife', karov: 'the passing of someone close to you' };

  function fill(t, g) {
    return t.replace(/\{([^|{}]*)\|([^|{}]*)\|([^|{}]*)\}/g, function (m, a, b, c) { return [a, b, c][g]; });
  }

  function find(data, id) {
    for (var i = 0; i < data.length; i++) if (data[i].id === id) return data[i];
    return data[0];
  }

  /* o: {group, i, name, gender 0/1/2, loss, end 'ash'|'ashx'|'sfa'|'none', sign, baby} */
  function compose(kind, o) {
    var data = kind === 'nichum' ? NICHUM : kind === 'ben' ? BEN : ERUSIN;
    var list = find(data, o.group).list;
    var body = fill(list[((o.i || 0) % list.length + list.length) % list.length], o.gender === undefined ? 2 : o.gender);
    var name = (o.name || '').trim(), sign = (o.sign || '').trim(), baby = (o.baby || '').trim();
    var out = [];
    if (name) out.push(name + ',');
    if (kind === 'nichum' && LOSS[o.loss]) out.push('I was very sorry to hear of ' + LOSS[o.loss] + '.');
    out.push(body);
    if (kind === 'ben' && baby) out.push('And may ' + baby + ' grow up to be the pride of the family.');
    if (kind === 'nichum') {
      if (o.end === 'sfa') out.push(END_SFA + '.');
      else if (o.end === 'ashx') out.push(END_ASH + ' Velo tosifu le-da’avah od.');
      else if (o.end !== 'none') out.push(END_ASH + '.');
    }
    if (sign) out.push((kind === 'nichum' ? 'With sympathy, ' : 'With love, ') + sign);
    return out.join('\n');
  }

  var api = { NICHUM: NICHUM, BEN: BEN, ERUSIN: ERUSIN, END_ASH: END_ASH, END_SFA: END_SFA, fill: fill, compose: compose };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.gal47c = api;

  var doc = root.document;

  function copy(text, btn) {
    var old = btn.textContent;
    function done(ok) {
      btn.textContent = ok ? 'Copied ✓' : 'Select and copy manually';
      root.setTimeout(function () { btn.textContent = old; }, 1800);
    }
    function legacy() {
      var ta = doc.createElement('textarea'), ok = false;
      ta.value = text;
      doc.body.appendChild(ta);
      ta.select();
      try { ok = doc.execCommand('copy'); } catch (e) { ok = false; }
      doc.body.removeChild(ta);
      done(ok);
    }
    if (root.navigator.clipboard && root.navigator.clipboard.writeText) {
      root.navigator.clipboard.writeText(text).then(function () { done(true); }, legacy);
    } else legacy();
  }

  function init(box) {
    var kind = box.getAttribute('data-g47');
    var out = box.querySelector('[data-g47-out]');
    if (!out) return;
    var wa = box.querySelector('[data-g47-wa]');
    var i = 0;
    function val(n, d) {
      var el = box.querySelector('[data-g47-' + n + ']');
      return el ? el.value : d;
    }
    function render() {
      var text = compose(kind, {
        group: val('group'), i: i, name: val('name', ''), gender: Number(val('gender', 2)), loss: val('loss', ''),
        end: val('end'), sign: val('sign', ''), baby: val('baby', '')
      });
      out.textContent = text;
      wa.href = 'https://wa.me/?text=' + encodeURIComponent(text);
    }
    box.addEventListener('input', function () { render(); });
    box.addEventListener('change', function (e) {
      if (e.target.hasAttribute('data-g47-group')) i = 0;
      render();
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-g47-next')) { i++; render(); }
      if (b.hasAttribute('data-g47-copy')) copy(out.textContent, b);
    });
    render();
  }

  Array.prototype.forEach.call(doc.querySelectorAll('[data-g47="nichum"],[data-g47="ben"],[data-g47="erusin"]'), init);
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-g47-item]');
    if (b) copy(b.parentNode.querySelector('[data-g47-text]').textContent, b);
  });
})(typeof window !== 'undefined' ? window : this);
