/* hashpaa.js – כלי חלק ב' בקורס "תקשורת מקרבת": השפעה באהבה.
   כלים לפי data-kli: sheela (מחולל שאלות), lo-rotze (מה עומד מאחורי "לא רוצה"), tikun (תיקון אחרי ריב),
   regesh (תוכנית עצירה לפני שמתפוצצים), guf (שפת גוף וטון), naar (שיחה עם מתבגר), misgur (מסגור מחדש),
   mitlabet (המתלבט – משא ומתן באהבה).
   מיזם הכלים של גילעד רחמים. בלי שרת ובלי AI – תבניות לפי מגדר, והכול נשאר בטלפון (localStorage). */
(function () {
  'use strict';
  var root = document.getElementById('hs-tool');
  if (!root) return;
  var KLI = root.getAttribute('data-kli') || 'sheela';
  var LS = 'hashpaa_v1_' + KLI;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('hashpaa_' + KLI.replace('-', '_'), { how: how }); } catch (e) {} }
  function G(g, m, f) { return g === 'f' ? f : m; }
  function sel(id, lab, opts, val) {
    return '<div class="hr-f"><label for="hs-' + id + '">' + lab + '</label><select id="hs-' + id + '" data-k="' + id + '">' +
      opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
  }
  function field(id, lab, hint, val) {
    return '<div class="hr-f"><label for="hs-' + id + '">' + lab + '</label>' + (hint ? '<small id="hs-' + id + '-h">' + hint + '</small>' : '') +
      '<input id="hs-' + id + '" data-k="' + id + '" type="text" maxlength="90" value="' + esc(val) + '"' + (hint ? ' aria-describedby="hs-' + id + '-h"' : '') + '></div>';
  }
  var GEN = [['m', 'Male'], ['f', 'Female']];

  /* ---------- 1. אומנות השאלה ---------- */
  var WHO_Q = [['kid', 'A child (up to 10)'], ['teen', 'A teenager'], ['student', 'A student'], ['spouse', 'A partner or spouse'], ['worker', 'An employee, colleague or client']];
  var GOAL = [['understand', 'Understand what really happened'], ['solve', 'Help them find their own solution'], ['motivate', 'Help them want it for themselves (the scale question)'], ['reflect', 'Help them reflect on what happened and make it right']];
  function sheela(d) {
    var g = d.g, me = d.me, t = d.topic || 'what happened', you = G(g, 'you', 'you'), kid = d.who === 'kid';
    var L = 'you' + G(g, '', ''), think = G(g, 'think', 'think'), tell = 'Tell' + G(g, '', '');
    var open = { kid: 'Come' + G(g, '', '') + ' sit with me for a moment, just me and ' + G(g, 'you', 'you') + '. ', teen: 'Do ' + L + ' have five minutes? I\'m not here to lecture. ', student: 'I wanted to hear it from you, no grades and no punishment. ', spouse: 'I wanted to hear what you\'re going through. ', worker: 'I\'d love to hear your side. ' }[d.who];
    var Q = {
      understand: [
        [open + tell + ' me about ' + t + '. What happened?', 'An open question that starts with "what" or "how" invites a story. "Why" sounds like blame.'],
        ['And what was the hardest part for ' + L + '?', 'Aim for the heart of the matter, not the details.'],
        ['And how did you feel at that moment?', kid ? 'A young child can\'t always name a feeling. You can offer: "Were you angry? Frustrated?"' : 'A feeling said out loud calms down. A feeling nobody asked about bursts out later.'],
        ['If I understood right, ' + G(g, 'you felt', 'you felt') + ' that… is that right? Is there anything else?', 'Reflect briefly and ask "anything else?". What really matters usually comes out the second time.']
      ],
      solve: [
        [open + 'What do ' + you + ' ' + think + ' could help with ' + t + '?', 'They\'re the expert on their own life. A solution they found is a solution they\'ll keep.'],
        ['What have you tried already? What worked a little?', 'Look for what already works, even just a bit. It builds confidence.'],
        ['If ' + L + ' had a magic wand, what would it look like?', kid ? 'An imagination question opens up young children who can\'t answer "what\'s the solution".' : 'A question that frees them from "there\'s nothing to do" and shows what they really want.'],
        ['What\'s the smallest step you could take as soon as tomorrow?', 'A step small enough to get them moving, and it raises the chance of success.'],
        ['How ' + G(me, 'can', 'can') + ' I help ' + L + ' with this?', 'Ask instead of deciding for them. The help they asked for is help they\'ll accept.']
      ],
      motivate: [
        [open + 'From 1 to 10, how important is it to ' + L + ' ' + t + '?', 'The scale question: don\'t argue with the number, even if it\'s low.'],
        ['And why not lower? Why not a 2?', 'Here\'s the secret: they explain to themselves why it still matters to them. The reasons come from their mouth, not yours.'],
        ['What would move it up by one point?', 'Don\'t ask for a 10. One point is a step they believe in.'],
        ['What ' + G(g, 'will', 'will') + ' you get out of this, ' + G(g, 'you', 'you') + ', not me?', 'This shifts the goal from "for Mom and Dad" to "for me".'],
        ['What would make ' + L + ' want to start?', 'A question that reveals their condition. Sometimes it\'s tiny: a friend, a different time, music in the background.']
      ],
      reflect: [
        [open + 'What actually happened with ' + t + '? ' + tell + ' me your side.', 'First hear their side. Someone who feels heard is willing to think about the other side too.'],
        ['How do you think the other person felt?', 'Don\'t tell them what they did. Ask, and they\'ll discover it on their own.'],
        ['If you were back in that moment, what would you do differently?', 'This question teaches more than any punishment: they\'re building their own next time.'],
        ['What can be done now to make it right?', 'A repair they chose gives back their self-respect. A repair forced on them shames them.']
      ]
    }[d.goal];
    var no = ['Why did you do that?!', 'Don\'t ' + G(g, 'you', 'you') + ' know' + G(g, '', '') + ' that\'s not okay?', 'How many times have I told ' + L + '?', G(g, 'Do you', 'Do you') + ' even understand' + G(g, '', '') + ' what you did?'];
    return { title: 'Your questions about ' + t, steps: Q.map(function (x) { return { q: x[0], w: x[1] }; }), no: no };
  }

  /* ---------- 2. "לא רוצה" זה צורך ---------- */
  var SIT = [['shiurim', 'do homework'], ['miklachat', 'take a shower'], ['lishon', 'go to bed'], ['gan', 'go to preschool or school'], ['lesader', 'tidy your room'], ['lehitlabesh', 'get dressed in the morning'], ['kita', 'work in class (student at school)'], ['seuda', 'come to the family meal'], ['other', 'Something else (write below)']];
  var AGE = [['katan', 'Little one (2–6)'], ['yeled', 'Child (7–11)'], ['naar', 'Teen (12+)']];
  var SITN = {}; SIT.forEach(function (x) { SITN[x[0]] = x[1]; });
  function loRotze(d) {
    var g = d.g, me = d.me, act = d.sit === 'other' ? (d.act || 'do this') : SITN[d.sit].replace(/ \(.*\)$/, '');
    var you = G(g, 'you', 'you'), come = 'Come' + G(g, '', ''), L = 'you' + G(g, '', ''), young = d.age !== 'naar';
    var N = [
      { n: 'The body: tired, hungry or overloaded', sign: 'The "no" comes at the end of the day, with irritability or crying, even over things that usually go smoothly.', ask: you + ' ' + G(g, 'feeling tired', 'feeling tired') + '? ' + G(g, 'Hungry', 'Hungry') + '?', say: 'It looks like your body is worn out. ' + come + ' have a small snack and rest for five minutes, and then ' + act + '.' },
      { n: 'Hard to stop something fun', sign: 'They\'re in the middle of a game, a screen or time with friends, and the answer is "one more minute!".', ask: 'How much time ' + G(g, 'do you need', 'do you need') + ' to finish what ' + G(g, 'you\'re', 'you\'re') + ' in the middle of?', say: 'It\'s hard to stop in the middle, I know' + G(me, '', '') + '. ' + G(g, 'Finish', 'Finish') + ' this part, and then ' + act + '. I\'ll remind ' + L + ' in five more minutes.' },
      { n: 'Wants to decide for themselves', sign: 'The resistance is strong precisely when asked "now", and disappears when it\'s their idea.', ask: 'When ' + G(g, 'do you want to', 'do you want to') + ' ' + act + '?', say: young ? G(g, 'you', 'you') + ' ' + G(g, 'decide', 'decide') + ': ' + act + ' now, or after the story? ' : 'I trust' + G(me, '', '') + ' you to plan this. What time will ' + L + ' ' + act + ' today?' },
      { n: 'Finds it hard or is afraid to fail', sign: 'They say "it\'s boring", "I don\'t know" or "it\'s stupid", and put off the same thing again and again.', ask: 'What\'s the hardest part for ' + L + ' here?', say: 'It looks like this feels hard. ' + come + ' do just the first part together, and then we\'ll see.' },
      { n: 'Needs connection and attention', sign: 'The "no" comes precisely when you\'re busy, on the phone or with a younger sibling.', ask: 'Do you want us to do it together?', say: young ? come + ' do it together. I\'m with you, and on the way ' + G(g, 'tell', 'tell') + ' me about your day.' : 'I\'m here. ' + G(g, 'Want', 'Want') + ' to talk for a bit first?' },
      { n: 'Something unpleasant happened', sign: 'A new resistance that wasn\'t there before, or a fear tied to a place or a person.', ask: 'Did something happen? Does something about this feel bad to ' + L + '?', say: 'I see this hasn\'t been going ' + L + ' well lately. I\'m not angry' + G(me, '', '') + ', I want to understand. What\'s hard for ' + L + '?' }
    ];
    if (!young) N.splice(2, 0, { n: 'Respect and independence', sign: 'They\'re a teenager, and every request sounds like being treated as a little kid, especially in front of others.', ask: 'How ' + G(g, 'would you like', 'would you like') + ' us to talk about this?', say: 'I don\'t want to nag. ' + G(g, 'Tell', 'Tell') + ' me how ' + G(g, 'you', 'you') + ' ' + G(g, 'plan to', 'plan to') + ' ' + act + ', and I trust' + G(me, '', '') + ' you.' });
    if (d.sit === 'kita') N.push({ n: 'What\'s going on in class', sign: 'The student seeks attention, or goes silent exactly when everyone is watching.', ask: 'What would help ' + L + ' work in class?', say: 'I want ' + L + ' to have a good time in class. ' + come + ' think together at recess about what will help ' + L + '. In the meantime, ' + G(g, 'start', 'start') + ' with just the first question.' });
    return { title: 'What\'s behind "I don\'t want to ' + act + '"', needs: N };
  }

  /* ---------- 3. תיקון אחרי ריב ---------- */
  var WHO_T = [['kid', 'My child'], ['teen', 'My teenager'], ['spouse', 'My partner or spouse'], ['student', 'A student'], ['friend', 'A friend or relative'], ['worker', 'An employee or coworker']];
  var WHAT = [['tzaak', 'I yelled'], ['aliv', 'I said something insulting'], ['onesh', 'I punished out of anger'], ['havtacha', 'I didn\'t keep my promise'], ['hikshiv', 'I didn\'t listen and was dismissive'], ['other', 'Something else (write below)']];
  function tikun(d) {
    var g = d.g, me = d.me, you = G(g, 'you', 'you'), L = 'you' + G(g, '', ''), kids = d.who === 'kid' || d.who === 'teen' || d.who === 'student';
    var did = {
      tzaak: ['I yelled at you', 'fear, hurt, or that I don\'t ' + G(me, 'see', 'see') + ' the real you', 'when I ' + G(me, 'feel', 'feel') + ' that I\'m ' + G(me, 'starting', 'starting') + ' to get angry, I\'ll say "I ' + G(me, 'need', 'need') + ' a minute", step out to breathe, and then we\'ll talk'],
      aliv: ['I said something insulting to ' + L + '', 'hurt, and maybe that I really ' + G(me, 'think', 'think') + ' that about you – and I don\'t', 'even when I\'m ' + G(me, 'angry', 'angry') + ', I\'ll talk about what happened and not about you'],
      onesh: ['I punished you out of anger, without hearing you out', 'a sense of injustice, and that there\'s no room for ' + L + ' to explain', 'first I\'ll hear you out, and only after we\'ve calmed down we\'ll decide together what to do'],
      havtacha: ['I made ' + L + ' a promise and didn\'t keep it', 'disappointment, and maybe that you can\'t rely on me', 'I\'ll only promise what I\'m ' + G(me, 'sure', 'sure') + ' I can keep, and if something changes – I\'ll tell ' + L + ' ahead of time'],
      hikshiv: ['I didn\'t listen to ' + L + ' and dismissed what you said', 'that what matters to ' + L + ' doesn\'t matter to me', 'when you come' + G(g, '', '') + ' to talk, I\'ll put the phone down and listen all the way through'],
      other: [d.other || 'I hurt you', 'hurt, and maybe confusion', 'I\'ll pay attention to it, and if it happens again – I\'ll stop and fix it quickly']
    }[d.what];
    var S = [
      { t: 'Choose a calm moment', q: 'Do ' + L + ' have a moment? I want to tell ' + L + ' something important.', w: 'Not in the middle of anger and not in front of others. After everyone has calmed down, even if a day has passed.' },
      { t: 'Say what I did, without "but"', q: 'I want to apologize to you. ' + did[0] + '. It wasn\'t okay, even if I was ' + G(me, 'upset', 'upset') + '.', w: 'One clear sentence about what I did. No "but" and no "you too". "But" erases everything said before it.' },
      { t: 'Acknowledge what they felt', q: 'I ' + G(me, 'imagine', 'imagine') + ' you felt ' + did[1] + '. Is that how it was?', w: 'Ask, don\'t declare. ' + G(g, 'If he corrects you', 'If she corrects you') + ' – listen. That\'s the moment the connection comes back.' },
      { t: 'Say what will be different', q: 'Next time, ' + did[2] + '.', w: 'An apology without change is just words. Promise one small, clear thing that you can really keep.' },
      { t: 'Ask, don\'t demand', q: 'Is there anything that would help ' + L + ' now? And if ' + you + ' aren\'t yet ' + G(g, 'ready', 'ready') + ' to forgive, that\'s okay. I\'ll wait' + (kids ? ', and I love' + G(me, '', '') + ' you no matter what' : '') + '.', w: 'An apology is a gift, not a debt. Whoever demands "come on, forgive me already" brings the pressure back.' }
    ];
    if (d.who === 'student') S[4].q = 'Is there anything that would help ' + L + ' now? ' + G(g, 'You', 'You') + ' ' + G(g, 'matter', 'matter') + ' to me, and I want ' + L + ' to do well in class.';
    if (d.who === 'worker') S[4].q = 'Is there anything that would help now? It\'s important to me that we keep working well together.';
    var no = ['Sorry, but ' + you + ' started' + G(g, '', '') + '.', 'Sorry if you were hurt.', 'Come on, I already apologized, what else ' + G(g, 'do you want', 'do you want') + '?', 'If you hadn\'t… I wouldn\'t have ' + G(me, 'had', 'had') + ' to yell.'];
    return { title: 'Your apology', steps: S, no: no };
  }

  /* ---------- 4. רגע לפני שמתפוצצים (ויסות רגשי של ההורה) ---------- */
  var TRIG = [['balagan', 'Mess, noise and shouting at home'], ['chutzpa', 'Cheekiness or disrespect'], ['achim', 'Fighting between siblings'], ['boker', 'The morning rush'], ['shiurim', 'Homework'], ['lo-shomea', 'Not being listened to for the tenth time'], ['zug', 'An argument with my partner or spouse']];
  var SIGN = [['lev', 'My heart beats fast'], ['kol', 'My voice gets louder'], ['chom', 'Heat in my face and chest'], ['lesat', 'My jaw or hands clench'], ['machshava', 'A thought like "they\'re doing this to me on purpose"']];
  var PAUSE = [['nshima', 'A long breath: 4 seconds in, 6 out'], ['yetzia', 'Step out of the room for a minute'], ['mayim', 'Drink a glass of water slowly'], ['sfira', 'Count slowly to ten'], ['yeshiva', 'Sit down and lower your voice']];
  var TRN = {}; TRIG.forEach(function (x) { TRN[x[0]] = x[1]; });
  function regesh(d) {
    var g = d.g, me = d.me, kid = d.trig !== 'zug', need = G(me, 'need', 'need'), calm = G(me, 'calm', 'calm'), L = 'you';
    var other = kid ? 'the kids' : G(g, 'your partner', 'your partner');
    var sign = { lev: 'my heart starts pounding', kol: 'I ' + G(me, 'hear', 'hear') + ' my voice getting louder', chom: 'I ' + G(me, 'feel', 'feel') + ' heat in my face and chest', lesat: 'my jaw or hands clench', machshava: 'the thought "they\'re doing this to me on purpose" pops into my head' }[d.sign];
    var pause = {
      nshima: G(me, 'take', 'take') + ' three long breaths: four seconds in, six out. The long exhale calms the body.',
      yetzia: G(me, 'step out', 'step out') + ' for a minute to a quiet spot – the kitchen, the balcony, even the bathroom' + (kid ? ', if the kids are safe alone for a minute.' : ', ' + G(me, 'say', 'say') + ' when I\'ll be back.'),
      mayim: 'drink a glass of water slowly. It gives your body something to do and your head a minute to think.',
      sfira: G(me, 'count', 'count') + ' slowly to ten, without saying anything in between.',
      yeshiva: G(me, 'sit down', 'sit down') + ', ' + G(me, 'relax', 'relax') + ' my shoulders and ' + G(me, 'talk', 'talk') + ' at half the volume. It\'s hard to yell sitting down.'
    }[d.pause];
    var back = {
      balagan: 'Right now I\'m ' + calm + '. There\'s a lot of noise here, and I ' + need + ' a bit of quiet. What can each of us do to make it nicer here?',
      chutzpa: 'Right now I\'m ' + calm + '. What you said before hurt me. I want to hear what upset you, but in a way that respects us both.',
      achim: 'Right now I\'m ' + calm + '. I\'m not ' + G(me, 'judging', 'judging') + ' who started it. Each of you will tell me what happened, and we\'ll find a solution together.',
      boker: 'Right now I\'m ' + calm + '. The morning is stressful for all of us. What\'s the next thing to do? ' + G(g, 'Come on, let\'s', 'Come on, let\'s') + ' do it together.',
      shiurim: 'Right now I\'m ' + calm + '. It seems to me the homework feels hard. What\'s the hardest part? Let\'s start with it, together.',
      'lo-shomea': 'Right now I\'m ' + calm + '. I came over to you, because from far away this doesn\'t work. I ' + need + ' you, right now, to ' + G(g, 'do', 'do') + ' it. What would help ' + L + ' get started?',
      zug: 'Right now I\'m ' + calm + '. I care about what ' + G(g, 'you\'re saying', 'you\'re saying') + '. ' + G(g, 'Let\'s', 'Let\'s') + ' try again: what matters most to ' + L + ' about this?'
    }[d.trig];
    var S = [
      { t: 'Spot the signal', q: 'When ' + sign + ' – that\'s my signal to stop.', w: 'Anger starts in the body before it reaches the mouth. Someone who knows their signal stops two seconds before the explosion, not after it.' },
      { t: 'Say it out loud', q: 'I ' + G(me, 'feel', 'feel') + ' that I\'m ' + G(me, 'starting', 'starting') + ' to get angry. I ' + need + ' a minute, then we\'ll talk.', w: 'This sentence stops you, and also shows ' + other + ' exactly what to do with anger – without a single word of lecturing.' },
      { t: 'Do something with your body', q: pause, w: 'The body calms down before the head does. One minute is enough for your next sentence to come from the wise place and not the angry one.' },
      { t: 'Swap the thought', q: kid ? 'My child isn\'t against me. They\'re still learning, and I\'m ' + G(me, 'the adult', 'the adult') + ' here.' : 'We\'re on the same side. We\'re looking for a solution, not a winner.', w: 'What we tell ourselves shapes what we say out loud. A thought of "against me" breeds a shout. A thought of "together" breeds a question.' },
      { t: 'Return to the conversation', q: back, w: 'Come back only when your voice is calm. If it isn\'t yet – take another minute. It\'s okay to wait.' }
    ];
    var no = kid ? ['Why ' + G(g, 'do you always drive', 'do you always drive') + ' me crazy?!', 'One more word and I\'ll…', G(g, 'Look', 'Look') + ' what you did to me!', 'A threat you won\'t carry out, like "You\'re not going to ' + G(g, 'leave', 'leave') + ' the house for a month"'] : [G(g, 'You', 'You') + ' always…', 'There\'s no talking to you.', G(g, 'Forget it, do', 'Forget it, do') + ' whatever you want.', 'Dragging up old fights from a year ago'];
    return { title: 'My stop plan: ' + TRN[d.trig], steps: S, no: no };
  }

  /* ---------- 5. שפת גוף וטון ---------- */
  var SITG = [['mesaper', 'He\'s telling me something important to him'], ['bakasha', 'I want to ask him for something'], ['kaas', 'He\'s angry or arguing with me'], ['boche', 'He\'s crying, hurt or embarrassed'], ['sagur', 'He\'s closed off and not talking'], ['kita', 'A student is disrupting class']];
  var WHO_G = [['katan', 'Young child (2–7)'], ['yeled', 'Child (8–12)'], ['naar', 'Teenager (13+)'], ['zug', 'Partner']];
  var SGN = {}; SITG.forEach(function (x) { SGN[x[0]] = x[1]; });
  function guf(d) {
    var g = d.g, me = d.me, small = d.who === 'katan', teen = d.who === 'naar', zug = d.who === 'zug', L = 'you';
    var lido = G(g, 'next to him', 'next to her'), elav = G(g, 'him', 'her'), shelo = G(g, 'his', 'hers'), he = G(g, 'he', 'she');
    var body = {
      mesaper: (small ? 'Get down so your eyes are level with ' + shelo + ', ' : '') + 'Put your phone face down on the table, turn toward ' + elav + ' with your whole body and nod now and then.',
      bakasha: small ? 'Go over to ' + elav + ', bring your height down to ' + shelo + ' and give a light touch on the shoulder. A request shouted from the kitchen to the living room is just noise.' : 'Go up close and wait until your eyes meet. A request without eye contact is forgotten within a minute.',
      kaas: 'Stand or sit slightly to the side, not head-on, with your hands open and relaxed. No crossed arms, no hands on hips, no pointing finger.',
      boche: 'Sit down ' + lido + ', close but not crowding' + (small ? ', and open your arms. Hug only if ' + he + ' ' + G(g, 'comes closer', 'comes closer') + '.' : ', and let the silence do its work.'),
      sagur: teen || zug ? 'Not face to face. Sit ' + lido + ' in the car, on a walk or at the kitchen table – shoulder to shoulder, while your hands are busy with something.' : 'Sit down ' + lido + ' and do something together – drawing, blocks, folding laundry – without waiting for ' + G(g, 'him to talk', 'her to talk') + '.',
      kita: 'Walk slowly to the desk and stand ' + lido + ', not facing the class. A close, quiet presence stops more than calling a name in front of everyone.'
    }[d.sit];
    var eyes = teen || d.sit === 'sagur' ? 'Brief, soft eye contact, then look away. A long, fixed stare feels ' + (teen ? 'to a teenager' : 'to someone who\'s shut down') + ' like an interrogation.' :
      (d.sit === 'kaas' ? 'A calm gaze, no eye-rolling and no raised eyebrows. Your eyes say "I\'m here", not "I\'m above you".' : 'Keep eye contact to the very end of every sentence of ' + shelo + '. Your eyes prove you\'re really there.');
    var tone = {
      mesaper: 'A curious, warm tone. Ask "And what happened then?" as if it\'s the most interesting story today.',
      bakasha: 'A quiet, clear, short tone. One sentence in a normal voice says "I\'m ' + G(me, 'serious', 'serious') + '" better than shouting.',
      kaas: 'Lower your voice when ' + he + ' ' + G(g, 'raises', 'raises') + ' ' + shelo + '. Slow, low speech calms the other side almost by itself.',
      boche: 'A soft, low voice, lots of quiet and few words. "I\'m here" is worth more than a long explanation.',
      sagur: 'A normal, light tone, no drama. A small side question, and if there\'s no answer – carry on quietly.',
      kita: 'A quiet sentence, just ' + G(g, 'to him', 'to her') + '. What\'s said quietly gets heard, and what\'s said in front of everyone turns into a show.'
    }[d.sit];
    var words = {
      mesaper: G(g, 'Tell', 'Tell') + ' me more. How did that make you feel?',
      bakasha: 'I ' + G(me, 'need', 'need') + ' you, right now, to ' + G(g, 'turn off the screen and come', 'turn off the screen and come') + ' to eat. Thanks.',
      kaas: zug ? 'I ' + G(me, 'hear', 'hear') + ' how much this matters to ' + L + '. ' + G(g, 'Let\'s', 'Let\'s') + ' talk about it calmly.' : 'I can see that ' + G(g, 'you\'re really angry', 'you\'re really angry') + '. I\'m here, and I\'m ' + G(me, 'listening', 'listening') + '.',
      boche: 'I\'m here. We don\'t have to talk right now.',
      sagur: 'Looks like you\'ve had quite a day. If ' + G(g, 'you want', 'you want') + ' to tell me, I\'m here.',
      kita: 'I want ' + L + ' to do well in class. What would help ' + L + ' right now?'
    }[d.sit];
    var S = [
      { t: 'Body', q: body, w: 'Much of what the other person understands comes from your body and voice, not your words. Open body language says "it\'s safe to talk to me".' },
      { t: 'Eyes', q: eyes, w: 'Eye contact is a window: too little – they feel you\'re not listening; too much – they feel threatened.' },
      { t: 'Tone', q: tone, w: '"The words of the wise are heard in quiet" (Ecclesiastes 9:17). Your tone decides whether the words get in or bounce back at you.' },
      { t: 'Words', q: words, w: 'One short sentence, with the right body language and tone, does more than ten sentences spoken in anger.' }
    ];
    var no = ['Looking at your phone while ' + he + ' ' + G(g, 'is talking', 'is talking'), 'Crossed arms, hands on hips or a pointing finger', 'A sigh, an eye-roll or a dismissive smirk', 'Talking down from above while you\'re standing and ' + he + ' ' + G(g, 'is sitting', 'is sitting')];
    return { title: 'Body language and tone: ' + (g === 'f' ? SGN[d.sit].replace(/^הוא /, 'She\'s ').replace('He\'s telling me something important to him', 'She\'s telling me something important to her').replace('him', 'her').replace('He\'s angry or arguing', 'She\'s angry or arguing').replace('He\'s crying, hurt or embarrassed', 'She\'s crying, hurt or embarrassed').replace('He\'s closed off and not talking', 'She\'s closed off and not talking').replace('A student is disrupting', 'A student is disrupting') : SGN[d.sit]), steps: S, no: no };
  }

  /* ---------- 6. שיחה עם מתבגר ---------- */
  var TOPN = [['masach', 'Phone and screens'], ['chaverim', 'Friends and going out'], ['limudim', 'School and grades'], ['shaa', 'Curfew'], ['cheder', 'Tidying the bedroom and the house'], ['sagur', 'He\'s closed off and pulling away']];
  var TPN = {}; TOPN.forEach(function (x) { TPN[x[0]] = x[1]; });
  function naar(d) {
    var g = d.g, me = d.me, you = G(g, 'you', 'you'), L = 'you';
    var T = {
      masach: { q: 'How ' + G(g, 'do you feel', 'do you feel') + ' about how much time you spend on your phone? What ' + G(g, 'would you change', 'would you change') + ', if anything?', need: 'It\'s important to me that ' + L + ' have time for sleep, real-life friends and school. I\'m not against the phone.', deal: 'A time when the phone stays out of the bedroom at night' },
      chaverim: { q: 'What do ' + G(g, 'you love', 'you love') + ' most about your group of friends? Who\'s the best to be around for ' + L + '?', need: 'It\'s important to me to know where ' + you + ' are and who you\'re with – not to control you, but so I can help if something happens.', deal: 'How ' + G(g, 'will you keep me posted', 'will you keep me posted') + ' when plans change?' },
      limudim: { q: 'What\'s hardest for ' + L + ' at school right now? And what\'s actually going well?', need: 'It\'s important to me that ' + G(g, 'you succeed', 'you succeed') + ' – not for the grade, but for your confidence in yourself.', deal: 'When and how ' + G(g, 'will you study', 'will you study') + ' this week, and what would help ' + L },
      shaa: { q: 'What do you think is a reasonable time to get home on a regular evening? And on weekends?', need: 'It\'s important to me to sleep peacefully and know that ' + G(g, 'you\'re safe', 'you\'re safe') + '. I ' + G(me, 'trust', 'trust') + ' you, and the worry is mine.', deal: 'A time to be home, and what happens when you\'re late' },
      cheder: { q: 'Your room is your space. What matters to ' + L + ' about it? And what ' + G(g, 'bothers you', 'bothers you') + ' at home?', need: 'Your room – I\'m not getting involved' + G(me, '', '') + '. What we all share, like the kitchen and living room, needs to stay pleasant for everyone.', deal: 'What ' + G(g, 'will you take on', 'will you take on') + ' yourself at home, and when' },
      sagur: { q: 'It seems like something\'s going on with you. We don\'t have to talk now – I just wanted you to know' + G(g, '', '') + ' that I\'m here.', need: 'It\'s important to me that ' + L + ' have someone to talk to. It doesn\'t have to be me – another adult you trust works too.', deal: 'A small way to stay connected: a walk, a drive, something we love doing together' }
    }[d.topic];
    var S = [
      { t: 'Open without a lecture', q: 'Do ' + L + ' have a few minutes? I\'m not ' + G(me, 'here', 'here') + ' to lecture. I want to hear what ' + G(g, 'you think', 'you think') + ' about ' + TPN[d.topic] + '.', w: 'A teenager spots a lecture within two words and shuts down. When you say up front that you\'re there to listen, the door stays open.' },
      { t: 'Ask and listen all the way through', q: T.q, w: 'No interrupting, no correcting and no "yes, but". Even a short answer or "I don\'t know" is a start. Stay quiet for a moment – usually another sentence will come.' },
      { t: 'Acknowledge their independence', q: G(g, 'You\'re old', 'You\'re old') + ' enough to decide many things on your own, and I ' + G(me, 'trust', 'trust') + ' you.', w: 'The strongest need in adolescence is independence and respect. Someone who gets them resists far less.' },
      { t: 'Say what matters to you – briefly', q: T.need, w: 'One or two sentences, in the first person, with the real reason. No speech, no "when I was your age".' },
      { t: 'Build an agreement together', q: 'What\'s your suggestion? Let\'s' + G(g, '', '') + ' agree together on ' + T.deal + ', and check in a week how it\'s going.', w: 'An agreement the teen proposed is one they\'ll keep. Set a date to review it – it takes the pressure off both sides.' }
    ];
    var no = ['When I was your age…', 'As long as ' + G(g, 'you live', 'you live') + ' under my roof…', 'It\'s because of those friends of yours.', G(g, 'You', 'You') + ' totally don\'t ' + G(g, 'understand', 'understand') + ' how important this is.'];
    return { title: 'A conversation with ' + G(g, 'your teenage son', 'your teenage daughter') + ' about ' + TPN[d.topic], steps: S, no: no };
  }

  /* ---------- 7. מסגור מחדש ---------- */
  var LBL = [['akshan', 'Stubborn'], ['atzlan', 'Lazy'], ['chutzpan', 'Cheeky'], ['ragish', 'Too sensitive'], ['mafria', 'Can\'t sit still / disruptive'], ['shtaltan', 'Bossy'], ['iti', 'Slow and dreamy'], ['mefuzar', 'Scattered and forgetful'], ['dabran', 'talking nonstop'], ['bayshan', 'shy and fearful']];
  var LBN = {}; LBL.forEach(function (x) { LBN[x[0]] = x[1]; });
  function misgur(d) {
    var g = d.g, me = d.me, he = G(g, 'he\'s', 'she\'s'), you = G(g, 'you', 'you'), kid = d.who !== 'zug';
    var label = d.lbl === 'other' ? (d.own || 'difficult') : G(g, LBN[d.lbl], { akshan: 'stubborn', atzlan: 'lazy', chutzpan: 'cheeky', ragish: 'too sensitive', mafria: 'not sitting still / disruptive', shtaltan: 'bossy', iti: 'slow and dreamy', mefuzar: 'scattered and forgetful', dabran: 'talking nonstop', bayshan: 'shy and fearful' }[d.lbl]);
    var R = {
      akshan: ['standing' + G(g, '', '') + ' by ' + G(g, 'his view', 'her view'), 'determination and holding up under pressure', 'I see that when ' + you + ' ' + G(g, 'believe', 'believe') + ' in something, ' + you + ' don\'t ' + G(g, 'give up', 'give up') + '. That\'s real strength.', 'Let ' + G(g, 'him', 'her') + ' make the decisions in one area – and save the arguments for what really matters.'],
      atzlan: [G(g, 'saving', 'saving') + ' energy, and maybe not ' + G(g, 'seeing', 'seeing') + ' the point', 'the ability to rest and not get stressed, and sometimes – a lack of meaning or a hidden difficulty', 'It seems to me it\'s hard for ' + G(g, 'you', 'you') + ' to get started. What would make ' + G(g, 'you', 'you') + ' want to?', 'Look for what sparks ' + G(g, 'him', 'her') + ', and break tasks into very small steps.'],
      chutzpan: ['saying' + G(g, '', '') + ' what ' + G(g, 'he thinks', 'she thinks') + ' without being afraid', 'courage and honesty', 'It\'s important to me to hear what ' + G(g, 'you think', 'you think') + ', even when it\'s criticism. Let\'s' + G(g, '', '') + ' find a way to say it respectfully.', 'Teach ' + G(g, 'him', 'her') + ' how to say "I disagree" respectfully – a tool for life.'],
      ragish: ['feeling' + G(g, '', '') + ' everything intensely', 'sensitivity to others, empathy and depth', 'I can see that ' + G(g, 'you', 'you') + ' really care. That heart is a gift, and we\'ll learn together what to do when it hurts.', 'Name the feelings, and look for a role where sensitivity is an advantage: helping a friend, caring for a pet, writing.'],
      mafria: ['full' + G(g, '', '') + ' of energy and movement', 'vitality, curiosity and initiative', '' + G(g, 'You', 'You') + ' have tons of energy. Let\'s' + G(g, '', '') + ' find a good place for it.', 'Give a job that requires moving (handing out papers, fetching something), and short movement breaks. If it affects daily functioning – get professional advice.'],
      shtaltan: ['keen' + G(g, '', '') + ' to lead', 'leadership and organizing ability', '' + G(g, 'You', 'You') + ' have a talent for leading. A good leader also asks what others want.', 'Give real responsibility – organizing a game or a meal – and teach how to listen to the group.'],
      iti: ['doing things at ' + G(g, 'his own pace', 'her own pace') + ', with lots of imagination', 'thoroughness, creativity and a rich inner world', 'I love' + G(me, '', '') + ' your imagination. Let\'s' + G(g, '', '') + ' find a way to get there on time too.', 'Start earlier, use a timer or a song, and allow creative time with no pressure.'],
      mefuzar: ['thinking' + G(g, '', '') + ' about many things at once', 'a head full of ideas', 'Your head is full of ideas, and that\'s wonderful. Let\'s' + G(g, '', '') + ' build you a few little memory helpers.', 'A list on the door, a fixed place for everything, and one reminder at a time. Don\'t insult over forgetting.'],
      dabran: ['keen' + G(g, '', '') + ' to share and tell stories', 'a way with words, friendliness and connection', 'I love' + G(me, '', '') + ' hearing from you. I\'m in the middle of something right now – ' + G(g, 'tell', 'tell') + ' me in ten minutes, and then I\'m all yours.', 'Set a regular time for stories (on the way to kindergarten, before bed), and practice "taking turns" in conversation.'],
      bayshan: ['careful' + G(g, '', '') + ' and watching' + G(g, '', '') + ' before joining in' + G(g, '', ''), 'caution, listening and good judgment', 'I see that ' + you + ' ' + G(g, 'like', 'like') + ' to watch first and only then join in. That\'s smart.', 'Don\'t push, and don\'t say "' + G(g, 'he\'s', 'she\'s') + ' shy" in front of others. Prepare ahead, and allow joining in at ' + G(g, 'his own pace', 'her own pace') + '.']
    };
    var r = d.lbl === 'other' ? ['doing something I find hard to deal with', 'a strength we haven\'t found a place for yet', 'I want to understand you better. What\'s behind this?', 'Ask "In what situation is this actually an advantage?" and look for that kind of place.'] : R[d.lbl];
    if (!kid) r[3] = 'Look together for where this trait helps your home and your relationship, and say it out loud.';
    var S = [
      { t: 'Take off the label', q: 'Instead of "' + he + ' ' + label + '" – "' + he + ' ' + r[0] + '".', w: 'A label is a verdict. A description of what is happening is a starting point. Children tend to become what is said about them.' },
      { t: 'Find the strength behind it', q: 'The strength hiding here: ' + r[1] + '.', w: 'Almost every "difficult" trait is a strength that hasn\'t found its place yet. The same trait that wears you out today will serve ' + G(g, 'him', 'her') + ' well tomorrow.' },
      { t: 'Tell ' + G(g, 'him', 'her') + ' this', q: r[2], w: 'Hearing their strength put into words, a person starts to believe in it. That builds confidence, not shame.' },
      { t: 'Give the strength a place', q: r[3], w: 'Reframing isn\'t just words. Look for a situation where this trait is exactly what\'s needed.' }
    ];
    var no = [G(g, 'You\'re', 'You\'re') + ' always ' + label + '!', 'Why ' + G(g, 'aren\'t you', 'aren\'t you') + ' like ' + (kid ? 'your brother' : 'everyone else') + '?', 'Well, ' + he + ' like that, there\'s nothing to be done.', 'Saying the label in front of ' + (kid ? 'grandma, the teacher or friends' : 'others')];
    return { title: 'Reframing: instead of "' + label + '"', steps: S, no: no };
  }

  /* ---------- 8. המתלבט – משא ומתן באהבה ---------- */
  var WHO_M = [['yeled', 'The child'], ['naar', 'The teenager'], ['zug', 'My spouse or partner'], ['boss', 'My boss'], ['oved', 'My employee'], ['more', 'My child\'s teacher']];
  var GVUL = [['no', 'Open – there\'s room to be flexible'], ['part', 'The core is fixed, the details are open'], ['yes', 'A boundary – no giving in (safety, values)']];
  var INT = [['shlita', 'To choose and decide independently'], ['zman', 'Time, rest and comfort'], ['kavod', 'Respect and recognition'], ['shayachut', 'To belong, not to be "different"'], ['hatzlacha', 'To succeed and not fail'], ['tmura', 'A fair return (pay, reward)']];
  var INN = {}; INT.forEach(function (x) { INN[x[0]] = x[1]; });
  function mitlabet(d) {
    var g = d.g, me = d.me, L = 'you', you = G(g, 'you', 'you'), w = d.want || 'that we agree on this';
    var formal = d.who === 'boss' || d.who === 'oved' || d.who === 'more';
    var open = { yeled: G(g, 'Come', 'Come') + ', let\'s sit for a moment. I\'d like us to decide something together.', naar: 'Do ' + L + ' have ten minutes? There\'s something I\'d like us to settle together, in a way that works for both of us.', zug: 'I\'d like us to talk about something, and find a solution we both feel good about.', boss: 'I\'d appreciate a few minutes of your time. There\'s something important to me, and I think' + G(me, '', '') + ' we can find a good solution for you too.', oved: 'I\'d like to talk with you about something. It\'s important to me to hear your side before we decide.', more: 'Thank you for making the time. I\'d like us to work together, because it matters to both of us that things go well for my child.' }[d.who];
    var guess = { shlita: 'it matters to ' + L + ' to decide for yourself and not have others decide for you', zman: 'it matters to ' + L + ' to have your own time and rest', kavod: 'it matters to ' + L + ' that people notice what ' + G(g, 'you do', 'you do'), shayachut: 'it matters to ' + L + ' not to be different from everyone else', hatzlacha: 'it matters to ' + L + ' to succeed, and that it\'s hard for ' + L + ' when it doesn\'t work out', tmura: 'it matters to ' + L + ' that it be fair to you too' }[d.int];
    var step4 = {
      no: { t: 'Look for a solution together', q: 'What\'s your suggestion? I\'m ' + G(me, 'open', 'open') + ' to ideas. Let\'s' + G(g, '', '') + ' write down three options and pick one we can both live with.', w: 'When the matter really is open, don\'t arrive with a ready-made solution. Someone who took part in choosing will keep the agreement.' },
      part: { t: 'Fix the core, open up the details', q: 'The core doesn\'t change: ' + w + '. But how and when – that\'s open. What works best for ' + L + '?', w: 'Separate the "what" (fixed) from the "how" (open). Most arguments are really about the "how".' },
      yes: { t: 'A clear boundary, with love', q: 'On this I ' + G(me, 'can\'t', 'can\'t') + ' give in, because it\'s too important: ' + w + '. I ' + G(me, 'understand', 'understand') + ' that this isn\'t pleasant for ' + L + '. What would help ' + L + ' live with it?', w: 'Not everything is a negotiation. State a real boundary once, calmly and without apologizing – and still listen to the difficulty.' }
    }[d.gvul];
    var S = [
      { t: 'Start on common ground', q: open, w: 'Negotiation starts when it\'s "us" facing the problem, not "me" facing you.' },
      { t: 'Say what I want and why', q: 'What matters to me is ' + w + ', because ' + (d.why || 'it really matters to me') + '.', w: 'In the first person, one sentence, with the real reason. A real reason persuades better than authority.' },
      { t: 'Ask what matters to the other side', q: 'And what matters to ' + L + ' about this? My guess is that ' + guess + ' – is that right?', w: 'Guess out loud and check. Once you understand what the other side really needs, solutions you hadn\'t thought of appear.' },
      step4,
      { t: 'Close a clear agreement', q: 'So we\'ve agreed: … ' + (d.gvul === 'yes' ? 'And if it gets hard, we\'ll look together for what can help – but this boundary stays.' : formal ? 'I\'ll send a short written summary, and in two weeks we\'ll check together how it\'s working.' : 'In a week we\'ll check together whether it\'s working, and if not – we\'ll change it.'), w: 'An agreement without a review date gets forgotten. A review date turns it into a shared experiment, not someone\'s victory.' }
    ];
    var no = formal ? ['If you don\'t… then I\'ll…', 'Everyone knows that…', 'That\'s not fair! (without saying what would be fair)', 'Bringing up every complaint from the past year at once'] : ['Because I said so!', 'Fine, ' + G(g, 'do', 'do') + ' whatever ' + G(g, 'you want', 'you want') + '. (angry giving in)', 'If you don\'t… then you won\'t get' + G(g, '', '') + '…', 'Going on arguing after you\'ve already agreed'];
    return { title: 'The Dilemma: how to talk about "' + w + '"', steps: S, no: no };
  }

  /* ---------- ממשק ---------- */
  var DEF = {
    sheela: { who: 'kid', g: 'm', me: 'm', goal: 'motivate', topic: 'homework' },
    'lo-rotze': { sit: 'shiurim', age: 'yeled', g: 'm', me: 'f', act: '' },
    tikun: { who: 'kid', g: 'f', me: 'm', what: 'tzaak', other: '' },
    regesh: { trig: 'boker', sign: 'kol', pause: 'nshima', g: 'm', me: 'f' },
    guf: { sit: 'kaas', who: 'yeled', g: 'm', me: 'm' },
    naar: { topic: 'masach', g: 'm', me: 'f' },
    misgur: { lbl: 'akshan', who: 'yeled', g: 'm', me: 'm', own: '' },
    mitlabet: { who: 'naar', gvul: 'part', int: 'shlita', g: 'f', me: 'm', want: 'that the phone leaves the bedroom at night', why: 'your sleep matters to me' }
  }[KLI];
  if (!DEF) return;
  var st = load(), cur = {};
  Object.keys(DEF).forEach(function (k) { cur[k] = st[k] != null ? st[k] : DEF[k]; });

  function form() {
    if (KLI === 'sheela') return '<div class="hr-grid two">' + sel('who', 'Who is the conversation with?', WHO_Q, cur.who) + sel('goal', 'What\'s the goal of the questions?', GOAL, cur.goal) +
      sel('g', 'The other person', GEN, cur.g) + sel('me', 'Me', GEN, cur.me) + '</div>' + field('topic', 'What are we talking about?', 'A word or two: "homework", "the fight with your brother", "the project"', cur.topic);
    if (KLI === 'lo-rotze') return '<div class="hr-grid two">' + sel('sit', 'What is the "I don\'t want to" about?', SIT, cur.sit) + sel('age', 'Age', AGE, cur.age) +
      sel('g', 'The child', [['m', 'Son'], ['f', 'Daughter']], cur.g) + sel('me', 'Me', [['m', 'Dad / teacher'], ['f', 'Mom / teacher']], cur.me) + '</div>' +
      '<div id="hs-actw"' + (cur.sit === 'other' ? '' : ' hidden') + '>' + field('act', 'What doesn\'t your child want to do?', 'Complete "to…": "eat vegetables", "visit grandma"', cur.act) + '</div>';
    if (KLI === 'regesh') return '<div class="hr-grid two">' + sel('trig', 'What sets me off the most?', TRIG, cur.trig) + sel('sign', 'How does my body signal that it\'s starting?', SIGN, cur.sign) +
      sel('pause', 'What do I do during the one-minute pause?', PAUSE, cur.pause) + sel('me', 'Me', GEN, cur.me) + sel('g', 'My child or partner', GEN, cur.g) + '</div>';
    if (KLI === 'guf') return '<div class="hr-grid two">' + sel('sit', 'What\'s happening now?', SITG, cur.sit) + sel('who', 'With whom?', WHO_G, cur.who) +
      sel('g', 'The other person', GEN, cur.g) + sel('me', 'Me', GEN, cur.me) + '</div>';
    if (KLI === 'naar') return '<div class="hr-grid two">' + sel('topic', 'What do you want to talk about?', TOPN, cur.topic) + sel('g', 'The teenager', [['m', 'Son'], ['f', 'Daughter']], cur.g) + sel('me', 'Me', [['m', 'Dad'], ['f', 'Mom']], cur.me) + '</div>';
    if (KLI === 'misgur') return '<div class="hr-grid two">' + sel('lbl', 'Which label comes to my mind?', LBL.concat([['other', 'Something else (write below)']]), cur.lbl) + sel('who', 'About whom?', [['yeled', 'A child or student'], ['zug', 'A spouse or partner']], cur.who) +
      sel('g', 'The other person', GEN, cur.g) + sel('me', 'Me', GEN, cur.me) + '</div>' + '<div id="hs-ownw"' + (cur.lbl === 'other' ? '' : ' hidden') + '>' + field('own', 'What\'s the label?', 'One or two words: "jealous", "complainer"', cur.own) + '</div>';
    if (KLI === 'mitlabet') return '<div class="hr-grid two">' + sel('who', 'Who is the negotiation with?', WHO_M, cur.who) + sel('gvul', 'How open is it?', GVUL, cur.gvul) +
      sel('int', 'What do I think matters most to the other side?', INT, cur.int) + sel('g', 'The other person', GEN, cur.g) + sel('me', 'Me', GEN, cur.me) + '</div>' +
      field('want', 'What do I want?', 'Start with "that…": "that the phone leaves the bedroom at night", "that I work from home one day"', cur.want) + field('why', 'Why does it matter to me?', 'The real reason, in one sentence', cur.why);
    return '<div class="hr-grid two">' + sel('who', 'Who is the apology for?', WHO_T, cur.who) + sel('what', 'What happened?', WHAT, cur.what) +
      sel('g', 'The other person', GEN, cur.g) + sel('me', 'Me', GEN, cur.me) + '</div>' +
      '<div id="hs-otherw"' + (cur.what === 'other' ? '' : ' hidden') + '>' + field('other', 'What did I do? (in the first person)', 'For example: "I forgot your performance", "I made fun of you in front of your friends"', cur.other) + '</div>';
  }
  root.innerHTML = '<div class="hs-yesod"><span lang="he" dir="rtl">"כשם שמצוה על אדם לומר דבר הנשמע, כך מצוה על אדם שלא לומר דבר שאינו נשמע"</span> <cite>Yevamot 65b</cite></div>' +
    form() + '<div class="hr-out" id="hs-out" aria-live="polite"></div>' +
    '<div class="hr-btns no-print"><button type="button" class="btn" data-act="copy">Copy</button><a class="btn btn-line" id="hs-wa" href="#" target="_blank" rel="noopener">Send to myself on WhatsApp</a><button type="button" class="btn btn-line" data-act="print">Print</button><button type="button" class="btn btn-line" data-act="reset">Start over</button></div><p class="hr-msg" id="hs-msg" role="status"></p>';
  var out = document.getElementById('hs-out'), msg = document.getElementById('hs-msg'), text = '';

  function render() {
    var h = '', t = '';
    if (KLI === 'lo-rotze') {
      var r = loRotze(cur);
      h = '<h3>' + esc(r.title) + '</h3><p class="hs-lead">Check one need at a time. The short question helps you find which one is true right now.</p>' + r.needs.map(function (x, i) {
        return '<details class="hs-need"' + (i === 0 ? ' open' : '') + '><summary>' + esc(x.n) + '</summary><p class="sg"><b>How to spot it:</b> ' + esc(x.sign) + '</p><p><b>Ask:</b></p><q>' + esc(x.ask) + '</q><p><b>Say:</b></p><q>' + esc(x.say) + '</q></details>';
      }).join('');
      t = r.title + '\n\n' + r.needs.map(function (x) { return '• ' + x.n + '\nAsk: "' + x.ask + '"\nSay: "' + x.say + '"'; }).join('\n\n');
    } else {
      var b = ({ sheela: sheela, tikun: tikun, regesh: regesh, guf: guf, naar: naar, misgur: misgur, mitlabet: mitlabet })[KLI](cur);
      h = '<h3>' + esc(b.title) + '</h3>' + b.steps.map(function (x, i) {
        return '<div class="hr-step"><span class="n">' + (i + 1) + '</span>' + (x.t ? '<b>' + esc(x.t) + '</b>' : '') + '<q>' + esc(x.q) + '</q><span class="why">' + esc(x.w) + '</span></div>';
      }).join('') + '<div class="hs-no"><b>What not to say:</b><ul>' + b.no.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
      t = b.title + '\n\n' + b.steps.map(function (x, i) { return (i + 1) + '. ' + (x.t ? x.t + '\n' : '') + '"' + x.q + '"'; }).join('\n\n') + '\n\nWhat not to say: ' + b.no.join(' / ');
    }
    text = t + '\n\nBuilt for free at hakelim.com/kelim/horut/';
    out.innerHTML = h;
    document.getElementById('hs-wa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
  }
  function persist() { save(cur); }
  function flash(t) { msg.textContent = t; setTimeout(function () { msg.textContent = ''; }, 2500); }
  var touched = false;
  function onEdit(e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-k'); if (!k) return;
    cur[k] = e.target.value; persist();
    var aw = document.getElementById('hs-actw'); if (aw) aw.hidden = cur.sit !== 'other';
    var ow = document.getElementById('hs-otherw'); if (ow) ow.hidden = cur.what !== 'other';
    var nw = document.getElementById('hs-ownw'); if (nw) nw.hidden = cur.lbl !== 'other';
    render(); if (!touched) { touched = true; used('edit'); }
  }
  root.addEventListener('input', onEdit);
  root.addEventListener('change', onEdit);
  root.addEventListener('click', function (e) {
    var a = e.target.closest('[data-act]'); if (!a) { if (e.target.id === 'hs-wa') used('wa'); return; }
    var act = a.getAttribute('data-act');
    if (act === 'copy') {
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { flash('Copied ✓'); }, function () { flash('Couldn\'t copy'); });
      else flash('You can select the text and copy it');
      used('copy');
    } else if (act === 'print') { used('print'); window.print(); }
    else if (act === 'reset') {
      cur = JSON.parse(JSON.stringify(DEF)); persist();
      Object.keys(cur).forEach(function (k) { var el = document.getElementById('hs-' + k); if (el) el.value = cur[k]; });
      var aw = document.getElementById('hs-actw'); if (aw) aw.hidden = true;
      var ow = document.getElementById('hs-otherw'); if (ow) ow.hidden = true;
      var nw = document.getElementById('hs-ownw'); if (nw) nw.hidden = true;
      render(); flash('Back to the example');
    }
  });
  render();
})();
