/* horut.js – מחולל שיחה ב-5 שלבים + מאגר משפטים "במקום / אומרים"
   מיזם הכלים של גילעד רחמים. הכול נשאר בטלפון (localStorage), בלי שרת. */
(function () {
  'use strict';
  var root = document.getElementById('hr-tool');
  if (!root) return;
  var PRESET = root.getAttribute('data-preset') || 'home';
  var LS = 'horut_v1';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(LS, JSON.stringify(o)); } catch (e) {} }
  function used(how) { try { if (window.toolUsed) window.toolUsed('horut_' + PRESET, { how: how }); } catch (e) {} }

  /* ---------- דוגמאות מוכנות לכל דף ---------- */
  var EX = {
    home:   { me: 'm', rel: 'kid', g: 'm', topic: 'screen time in the evenings', their: 'to finish the game with friends', worry: 'that you go to bed late and wake up tired', want: 'the screen goes off at nine', a: 'screen until nine, then a story together', b: 'screen until nine fifteen, but only on weekends' },
    hadracha: { me: 'f', rel: 'small', g: 'm', topic: 'homework', their: 'to play a little after a long day at school', worry: 'that homework gets pushed to the night and then everyone is irritable', want: 'we finish the homework before dinner', a: 'half an hour of play, then homework', b: 'homework right away, then unlimited play until dinner' },
    chanoch: { me: 'm', rel: 'teen', g: 'm', topic: 'choosing the school or program for next year', their: 'to be with your good friends', worry: 'that you will end up somewhere that does not suit you and be disappointed', want: 'we choose together a place that truly suits you', a: 'visiting both places together before deciding', b: 'signing up for both places and deciding after the introduction day' },
    sinun:  { me: 'm', rel: 'kid', g: 'm', topic: 'the new phone', their: 'to be like your friends and not feel small', worry: 'that you will run into disturbing content or strangers online', want: 'there is a filter on the phone', a: 'a filter we choose together, with a list of apps that you suggest', b: 'a filter now, and a joint check again in six months' },
    chug:   { me: 'f', rel: 'kid', g: 'f', topic: 'the after-school class for next year', their: 'to go to the dance class with your friends', worry: 'that you will give up the music you were so good at', want: 'music stays part of your week', a: 'dance and music once a week each', b: 'dance now, and a one-month trial of music again after Chanukah' },
    zugiut: { me: 'm', rel: 'spouse', g: 'f', topic: 'our evenings at home', their: 'to rest quietly after a long day', worry: 'that we hardly ever really talk', want: 'we have one evening a week just for the two of us', a: 'Tuesday evening at home, no phones', b: 'a walk together after Shabbat ends' },
    haalaa: { me: 'f', rel: 'boss', g: 'm', topic: 'my salary', their: 'to protect the budget and the team', worry: 'that my role grew over the past year and my salary stayed the same', want: 'my salary matches my role', a: 'a salary update starting next month', b: 'an update in three months, with clear goals that we set now' }
  };

  var REL = [
    ['small', 'A young child (3–8)'], ['kid', 'A child (9–12)'], ['teen', 'A teen'],
    ['spouse', 'A spouse or partner'], ['boss', 'A manager at work'], ['friend', 'A friend or family member']
  ];

  /* ---------- בניית השיחה ---------- */
  function G(g, m, f) { return g === 'f' ? f : m; }
  function build(d) {
    var g = d.g, me = d.me, r = d.rel;
    var you = G(g, 'you', 'you'), yourK = G(g, 'you', 'you');
    var kids = (r === 'small' || r === 'kid' || r === 'teen');
    var s = [];
    // 1. חיבור
    var open;
    if (r === 'small') open = G(g, 'Come', 'Come') + ' sit down together for a moment, just ' + G(g, 'you and me', 'you and me') + '. I want to talk with you about ' + d.topic + ', and I really want to hear what ' + you + ' ' + G(g, 'think', 'think') + '.';
    else if (kids) open = 'Do you have a few minutes? I wanted to talk with you about ' + d.topic + '. Not to argue and not to decide for you, but because it matters to me to hear you.';
    else if (r === 'spouse') open = 'Do you have a moment for me? I wanted to talk with you about ' + d.topic + '. This matters to me, and I want us to find something good for both of us.';
    else if (r === 'boss') open = 'Do you have fifteen minutes this week? I wanted to talk with you about ' + d.topic + '. I enjoy' + G(me, '', '') + ' working here, so it matters to me to talk about this openly.';
    else open = 'Do you have a moment? I wanted to talk with you about ' + d.topic + ', because our relationship matters to me.';
    s.push({ t: 'Connect before you ask', q: open, w: 'Start at a calm time, not in the middle of an argument and not at the door. ' + (kids ? 'Sit at eye level.' : 'Ask whether now is a good time.'), no: kids ? 'We need to talk. Listen carefully to what I am saying.' : 'We need to talk. There is a problem.' });
    // 2. הקשבה
    var listen = 'Before I say' + G(me, '', '') + ' anything, I want to understand you. What matters most to ' + yourK + ' about this? … If I understood correctly, it matters to ' + yourK + ' ' + d.their + '. That makes complete sense. Is there anything else?';
    s.push({ t: 'Listen all the way through', q: listen, w: 'Repeat back in your own words what you heard, without "but" and without correcting. Someone who feels understood is ready to listen in return.', no: 'Yes, yes, I get it. But…' });
    // 3. לשתף מה מדאיג
    var care = r === 'boss' ? 'because I want to keep giving my best here over the long term' : (r === 'spouse' ? 'because I love' + G(me, '', '') + ' you and miss' + G(me, '', '') + ' us' : (r === 'friend' ? 'because I care about you' : 'because I love' + G(me, '', '') + ' you, and not because I do not trust' + G(me, '', '') + ' you'));
    s.push({ t: 'Share what worries you', q: 'And what worries me is ' + d.worry + '. I am saying' + G(me, '', '') + ' this ' + care + '. I would like to make sure that ' + d.want + '.', w: 'Talk about yourselves ("I am worried…", "It matters to me…"), not about what the other person is doing wrong. Worry gets heard; blame sets off defensiveness.', no: kids ? G(g, 'you', 'you') + ' always… ' + G(g, 'you', 'you') + ' never…' : 'you' + (g === 'f' ? '' : 'Th') + ' never think' + G(g, '', '') + ' of me.' });
    // 4. שאלה פתוחה
    s.push({ t: 'Let ' + G(g, 'them', 'them') + ' suggest an idea', q: 'Do ' + yourK + ' have an idea for how ' + d.their + ', and also make sure that ' + (d.want.charAt(0) === 'Sa' ? d.want : 'Sa' + d.want) + '? I am truly ' + G(me, 'open', 'open') + ' to hearing it.', w: 'Wait quietly, even if it takes time. An idea ' + G(g, 'that they', 'that they') + ' ' + G(g, 'suggest', 'suggest') + ' ' + G(g, 'themselves', 'themselves') + ' ' + G(g, 'is one they', 'is one they') + ' ' + G(g, 'keep', 'keep') + ' far more readily than an order.', no: 'I made it simple for you: from now on, it is like this.' });
    // 5. בחירה בתוך גבולות
    s.push({ t: 'A choice between two good ways', q: 'I thought of two ways: ' + d.a + ', or ' + d.b + '. Which suits ' + yourK + ' better? And if ' + yourK + ' have a third way that works for both needs, I would love to hear it.', w: 'Both options are fine with you, so any choice is a success. ' + G(g, 'is one they', 'is one they') + ' ' + G(g, 'choose', 'choose') + ' for real, and that is what makes ' + G(g, 'them', 'them') + ' want to follow through.', no: 'Either this one, or nothing at all.' });
    var close = kids ? 'Thank you for talking with me like this. I am really ' + G(me, 'proud', 'proud') + ' of you. Let' + G(g, '', '') + '’s try it for two weeks and check together how it goes.' : 'Thank you for listening. Let' + G(g, '', '') + '’s try it this way and talk again in two weeks.';
    return { steps: s, close: close };
  }

  function scriptText(d, b) {
    var out = 'My conversation about ' + d.topic + ' (conversation builder, 5 steps)\n\n';
    b.steps.forEach(function (x, i) { out += (i + 1) + '. ' + x.t + '\n"' + x.q.replace(/ … /g, ' ... ') + '"\n\n'; });
    out += 'To close: "' + b.close + '"\n\n';
    return out;
  }

  /* ---------- מאגר המשפטים ---------- */
  var GR = [['kids', 'Kids'], ['teen', 'Teens'], ['zug', 'Couples'], ['work', 'Work'], ['friends', 'Friends and family']];
  var SIT = [['', 'All situations'], ['masach', 'Screens and phones'], ['sinun', 'Phone filtering'], ['chug', 'Activities and choices'], ['school', 'School and homework'], ['sheina', 'Sleep and mornings'], ['seder', 'Tidying and helping at home'], ['riv', 'Fights and anger'], ['torah', 'Prayer, learning and tradition'], ['ochel', 'Food'], ['bakasha', 'Asking without criticizing'], ['lo', 'Saying no'], ['kesef', 'Money and pay']];
  var SITN = {}; SIT.forEach(function (x) { SITN[x[0]] = x[1]; });
  var SYN = { masach: 'screen tablet games computer', sinun: 'internet filter', chug: 'choice', school: 'homework teacher grades school studies', sheina: 'sleep bed night morning wake up', seder: 'tidy room help chores', riv: 'fight fighting angry yelling', torah: 'prayer synagogue Shabbat', ochel: 'eat meal', bakasha: 'ask', lo: 'refusal', kesef: 'salary raise' };
  var B = [
    { g: 'kids', s: 'masach', no: 'Turn that off right now!', yes: 'In five more minutes screen time is over. Would you like to finish the level, or save and keep going tomorrow?', w: 'A heads-up and a small choice take the power struggle down. They turn it off on their own.' },
    { g: 'kids', s: 'masach', no: 'You are addicted to that phone.', yes: 'I noticed it is hard to stop when you are playing. It happens to me too. Let’s think together about what would help you stop on time.', w: 'They are not "addicted"; they are a kid in front of a screen that was built to hold on to them. When you are on their side, they cooperate.' },
    { g: 'teen', s: 'masach', no: 'From now on, no phone in the room at night, period.', yes: 'It matters to me that you sleep well, and I also find it hard to put my phone aside. How about all of us, me included, charge our phones in the living room from eleven?', w: 'A rule that applies to the parent too sounds fair. A teenager fights rules that feel like control, not shared rules.' },
    { g: 'kids', s: 'sinun', no: 'You get a phone only with a filter, and there is nothing to discuss.', yes: 'I am happy to give you a phone. There are things online that harm children and adults too, and it is my job to look out for you. Let’s choose together a filter that will not get in the way of what you need.', w: 'Start from joy and trust, and present the filter as shared protection, not as punishment. A shared choice = cooperation.' },
    { g: 'teen', s: 'sinun', no: 'I do not trust you online.', yes: 'I trust you. I trust the websites and apps less, since they do everything to pull us in. What kind of filter would feel fair to you?', w: 'Separate the teen from the danger. They are not the suspect, they are the partner.' },
    { g: 'teen', s: 'sinun', no: 'Your friends are not a good example.', yes: 'I understand it is hard to be the only one with a filter. What bothers you most about it? Maybe we can find a solution for exactly that.', w: 'Acknowledge the social difficulty instead of brushing it off. Usually there are one or two apps that can be unlocked, and the argument is over.' },
    { g: 'kids', s: 'chug', no: 'You are going to music class, it is good for you.', yes: 'I have a small dream that you will play, and I also want to hear your dream. What would you like to do in the afternoon?', w: 'Say openly what you prefer, and still let them voice theirs. Being open is not coercion.' },
    { g: 'kids', s: 'chug', no: 'We paid for the whole year, so you are not quitting.', yes: 'I see that class is hard for you. Let’s figure out exactly what is hard, and try one more month with a small change. If it is still bad, we will think together about what is next.', w: 'Do not give up quickly, and do not force it forever. A trial month with a review date gives them confidence that they are being heard.' },
    { g: 'teen', s: 'chug', no: 'I know what is good for you better than you do.', yes: 'I have experience, and you have your own feeling. We both need to be in this conversation. Let’s write down together what matters to each of us.', w: 'Both sides write down what matters to them, and then look for the place where the lists meet.' },
    { g: 'kids', s: 'school', no: 'You did not do homework again? You are lazy.', yes: 'It looks like homework is heavy for you today. What is the hardest part? Let’s do the first one together, and you try the rest on your own.', w: 'Swap a label ("lazy") for a description ("heavy for you"). A label sticks; a description can change.' },
    { g: 'kids', s: 'school', no: 'Why did you get a grade like that?!', yes: 'I see you are disappointed. How do you feel about this test? What would help you next time?', w: 'Feelings first, then learning. A child who is afraid of your reaction stops telling you things.' },
    { g: 'teen', s: 'school', no: 'If you do not study, you will not get anywhere.', yes: 'What do you want to have in a few years? Let’s see together how school now brings you closer to that.', w: 'A goal of their own motivates more than your fear. Connect the task to their dream.' },
    { g: 'kids', s: 'school', no: 'There is no such thing as "I do not want to go to school."', yes: 'Something at school is weighing on you. Tell me, I am here. Afterward we will think together how to make the morning easier.', w: 'Behind "I do not want to" there is usually a reason: a friend, a teacher, a fear. Whoever listens finds it.' },
    { g: 'kids', s: 'seder', no: '(To a two-year-old) How many times have I told you not to touch the switch? Don’t you understand it is harmful?', yes: 'Let’s turn on the little lamp together. You press, and I count: one, two, three!', w: 'At age two, an explanation does not sink in, and a second later they are back at it. Redirect and offer an alternative. From about age four you can already explain in one sentence, and they understand. "According to his way" also means according to what they can understand today.', src: 'Proverbs 22:6; Mishnah Avot 5:21' },
    { g: 'kids', s: 'torah', no: 'If you do not say the blessing, no dessert!', yes: 'Let’s say the blessing together, and you say the last word out loud.', w: 'A mitzvah tied to punishment is remembered as a fight. A mitzvah tied to joy and connection is kept out of love. The depth is taught when they are old enough to understand it.', src: 'Sukkah 42a; Mishnah Avot 5:21' },
    { g: 'kids', s: 'sheina', no: 'To bed! Right now!', yes: 'Ten more minutes and then good night. What would you like first: pajamas or brushing?', w: 'A choice between two things that have to happen anyway gives a little control and prevents an argument.' },
    { g: 'kids', s: 'sheina', no: 'Every morning it is the same story with you!', yes: 'Mornings are hard for all of us. Let’s get the clothes and bag ready together in the evening, and in the morning you will have one more quiet minute.', w: 'Solve the problem ahead of time together, instead of being angry about it every morning.' },
    { g: 'kids', s: 'seder', no: 'Your room is a pigsty.', yes: 'I need help in the room. Which would you rather tidy: the books or the clothes? I will take the other.', w: 'Shared work with a choice. Insulting words do not tidy a room, they only push you apart.' },
    { g: 'kids', s: 'seder', no: 'How many times do I have to tell you?!', yes: 'Shoes by the door, please.', w: 'One word or two, no speech. A short sentence is heard; a lecture gets tuned out.' },
    { g: 'teen', s: 'seder', no: 'You do not help at home at all.', yes: 'I really need your help this week. Which task suits you best?', w: 'A request about the future instead of blame about the past. A teenager wants to feel important, not guilty.' },
    { g: 'kids', s: 'riv', no: 'Stop fighting! Who started it?', yes: 'I see two angry kids and one toy. What solution could work for both of you?', w: 'Describe without judging and hand the solution back to them. That is how they learn to solve things on their own.' },
    { g: 'kids', s: 'riv', no: 'You have no reason to cry.', yes: 'You are really angry. It is okay to be angry. No hitting. Let’s find a way to say it in words.', w: 'The feeling is allowed; the action has limits. A child who feels understood calms down faster.' },
    { g: 'teen', s: 'riv', no: 'Don’t talk to me like that!', yes: 'I want to hear you, and it is hard for me to hear when there is yelling. Let’s take ten minutes and try again.', w: 'Stop without winning and without being dragged in. "The words of the wise, spoken gently, are heard."', src: 'Ecclesiastes 9:17' },
    { g: 'kids', s: 'torah', no: 'You have to pray, that is how it is in our family.', yes: 'I like praying with you. What would make prayer more pleasant for you?', w: 'Connect tradition to relationship and a good experience, not to a threat. "A person learns only from the place his heart desires."', src: 'Avodah Zarah 19a' },
    { g: 'teen', s: 'torah', no: 'If you do not go to the class, don’t come complaining to me.', yes: 'It matters to me that you feel close to tradition, and I know everyone finds it in their own way. Which class or rabbi speaks to you?', w: 'Respect their path. "Educate a child according to his way."', src: 'Proverbs 22:6' },
    { g: 'teen', s: 'torah', no: 'What will they say about us in the neighborhood?', yes: 'What matters to me is you, not what they say. Tell me what you feel about these things.', w: 'When a child feels they matter more than appearances, they talk honestly.' },
    { g: 'kids', s: 'ochel', no: 'Nobody leaves the table until you finish.', yes: 'Taste two bites, and if you do not like it, that is enough. What would you like to choose for tomorrow’s meal?', w: 'A small, clear boundary and a real choice for tomorrow. Food is not a battlefield.' },
    { g: 'zug', s: 'bakasha', no: 'You never help me.', yes: 'I am feeling overwhelmed tonight. Could you take the dishes, and I will put the kids to bed?', w: 'Make a specific request for right now instead of a general criticism. "Never" shuts the conversation down.' },
    { g: 'zug', s: 'bakasha', no: 'You are on your phone again in the middle of our conversation.', yes: 'It matters to me that you are with me right now. Could you put the phone aside for ten minutes?', w: 'Say what matters to you and what you would like, not what the other person is doing wrong.' },
    { g: 'zug', s: 'bakasha', no: 'You always exaggerate.', yes: 'I see this really bothers you. Tell me more, I want to understand.', w: 'First understand, then be understood. An argument over "who is right" does not bring you closer.' },
    { g: 'zug', s: 'riv', no: 'Oh great, here you go again.', yes: 'I want us to talk about this, and I am not in a good state right now. Can we talk in an hour, when the kids are asleep?', w: 'Postpone respectfully and with a set time. This is not running away; it is a promise to come back.' },
    { g: 'zug', s: 'kesef', no: 'You are wasting all our money.', yes: 'I am stressed about the account this month. Shall we sit down on Sunday to go over it together and decide what matters to both of us?', w: 'Talk about the worry, not the blame, and invite a joint plan.' },
    { g: 'zug', s: 'lo', no: 'I do not feel like going to your parents.', yes: 'I want to come, and it is also hard for me to spend a whole Shabbat there. How about a Friday dinner only?', w: 'Respect the other person’s wish and offer a partial "yes" instead of a flat "no."' },
    { g: 'work', s: 'kesef', no: 'I deserve a raise, everyone gets more than I do.', yes: 'Over the past year my role has grown: I took responsibility for the orders and saved us time. I would like to talk about a salary update that fits that.', w: 'Talk about your contribution, not comparisons. A manager pays for value, not for claims.' },
    { g: 'work', s: 'kesef', no: 'If you do not give me a raise, I am leaving.', yes: 'I am happy here and I want to keep growing here. What needs to happen for us to reach a salary update, and when can we check on that?', w: 'A threat closes doors. A question about the path opens them and leaves a goal and a date.' },
    { g: 'work', s: 'lo', no: 'I do not have time for that.', yes: 'I want to do this well. Right now I am on Thursday’s report. Which of the two matters more to you?', w: 'Do not refuse; ask the manager to prioritize. They understand the situation, and you stay reliable.' },
    { g: 'work', s: 'bakasha', no: 'You never update me.', yes: 'It would really help me to get a short update when the plan changes. Can we agree that you will send me a message?', w: 'A practical request for the future instead of a complaint about the past.' },
    { g: 'work', s: 'riv', no: 'It is not my fault, it is the other team.', yes: 'There was a miss here, and I want us to understand how it happened so it does not happen again. Here is what I can improve on my side.', w: 'Take part of the responsibility and look ahead. Someone who is not looking for someone to blame sounds like a leader.' },
    { g: 'friends', s: 'lo', no: 'Sorry, I really cannot, I am so busy, maybe…', yes: 'Thank you for thinking of me. I will not be able to this time. Looking forward to next time!', w: 'A short, warm "no" beats long excuses. Someone who over-apologizes invites more pressure.' },
    { g: 'friends', s: 'bakasha', no: 'You are always late.', yes: 'When I wait a long time I start to worry. Could you send a message when you are running late?', w: 'Say what you are going through and ask for one small thing.' },
    { g: 'friends', s: 'riv', no: 'I did not expect that from you.', yes: 'I was hurt by what happened, and it matters to me that we talk about it, because you matter to me.', w: 'Say the hurt without blaming, and remind them why the relationship matters.' },
    { g: 'friends', s: 'bakasha', no: 'Dad, you do not understand anything about kids these days.', yes: 'Dad, I know you care about your grandchildren. It would help me if you trusted me with this decision, and I would be glad to hear you out.', w: 'Respect your parents’ concern and ask for trust. "Respect" and "independence" can sit together.' },
    { g: 'teen', s: 'bakasha', no: 'Where are you going? Who with? When will you be back?', yes: 'Have fun! Just send me who you are with and roughly when you will be back, so I can relax.', w: 'Wish them well first and ask briefly. The interrogation sounds like suspicion, and the request sounds like care.' },
    { g: 'teen', s: 'lo', no: 'No, and do not ask again.', yes: 'I cannot agree to that, because I am not comfortable with the safety. What can we do instead so you can have the fun you wanted?', w: 'A "no" with a reason and an alternative respects them. A "no" with nothing else is just a power struggle.' },
    { g: 'kids', s: 'lo', no: 'Because I said so!', yes: 'Not now, because we are about to eat. After the meal, yes.', w: 'A short explanation and when it will be a yes. A child who knows when waits more quietly.' },
    { g: 'kids', s: 'bakasha', no: 'Stop interrupting me!', yes: 'I want to hear you. Put a hand on my shoulder, and I will finish my sentence and turn to you.', w: 'Give them a way to ask for attention without interrupting. They learn that they have a place.' }
  ];

  /* ---------- ממשק ---------- */
  var st = load();
  var ex = EX[PRESET] || EX.home;
  var cur = st.form && st.form._p === PRESET ? st.form : JSON.parse(JSON.stringify(ex));
  var fav = st.fav || [];
  var defGroup = { home: 'kids', hadracha: 'kids', chanoch: 'teen', sinun: 'kids', chug: 'kids', zugiut: 'zug', haalaa: 'work' }[PRESET] || 'kids';
  var defSit = { sinun: 'sinun', chug: 'chug', hadracha: 'school', haalaa: 'kesef', zugiut: 'bakasha' }[PRESET] || '';
  var flt = { g: defGroup, s: defSit, q: '' };

  function field(id, lab, hint, val) {
    return '<div class="hr-f"><label for="hr-' + id + '">' + lab + '</label>' + (hint ? '<small id="hr-' + id + '-h">' + hint + '</small>' : '') + '<input id="hr-' + id + '" data-k="' + id + '" value="' + esc(val) + '"' + (hint ? ' aria-describedby="hr-' + id + '-h"' : '') + ' autocomplete="off"></div>';
  }
  function sel(id, lab, opts, val) {
    return '<div class="hr-f"><label for="hr-' + id + '">' + lab + '</label><select id="hr-' + id + '" data-k="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>';
  }

  root.innerHTML =
    '<div class="hr-tabs" role="tablist">' +
    '<button type="button" role="tab" id="hr-t1" aria-controls="hr-p1" aria-selected="true">🗣️ 5-step conversation builder</button>' +
    '<button type="button" role="tab" id="hr-t2" aria-controls="hr-p2" aria-selected="false">📒 Sentence library</button></div>' +
    '<div class="hr-pane" id="hr-p1" role="tabpanel" aria-labelledby="hr-t1">' +
    '<div class="hr-grid two">' +
    sel('rel', 'Who am I talking to?', REL, cur.rel) +
    sel('g', 'Is the other person a he or a she?', [['m', 'is one they'], ['f', 'is one they']], cur.g) +
    sel('me', 'And I am…', [['m', 'speaking as a man'], ['f', 'speaking as a woman']], cur.me) +
    field('topic', 'What do you want to talk about?', 'For example: the new phone, the class, the salary', cur.topic) +
    '</div><div class="hr-grid">' +
    field('their', 'What probably matters to them?', 'Start with "to…": what they want, what they fear, what they feel', cur.their) +
    field('worry', 'What really worries me?', 'Start with "that…": the worry behind the request', cur.worry) +
    field('want', 'What would I like to happen?', '', cur.want) +
    '</div><div class="hr-grid two">' +
    field('a', 'Good way A', 'Two ways I would truly be willing to accept', cur.a) +
    field('b', 'Good way B', '', cur.b) +
    '</div>' +
    '<div class="hr-out" id="hr-out" aria-live="polite"></div>' +
    '<div class="hr-btns no-print">' +
    '<button type="button" class="btn btn-gold" data-a="copy">📋 Copy the conversation</button>' +
    '<button type="button" class="btn btn-line" data-a="wa">Send to myself on WhatsApp</button>' +
    '<button type="button" class="btn btn-line" data-a="print">🖨️ Print</button>' +
    '<button type="button" class="btn btn-line" data-a="reset">New example</button></div>' +
    '<p class="hr-msg" id="hr-msg" role="status"></p></div>' +
    '<div class="hr-pane" id="hr-p2" role="tabpanel" aria-labelledby="hr-t2" hidden>' +
    '<div class="hr-chips" id="hr-gr" role="group" aria-label="For whom">' + GR.map(function (x) { return '<button type="button" data-g="' + x[0] + '" aria-pressed="' + (x[0] === flt.g) + '">' + x[1] + '</button>'; }).join('') + '<button type="button" data-g="fav" aria-pressed="false">⭐ My saved</button></div>' +
    '<div class="hr-grid two">' + sel('sit', 'Situation', SIT, flt.s) +
    '<div class="hr-f"><label for="hr-q">Search</label><input id="hr-q" type="search" placeholder="For example: phone, homework, no" autocomplete="off"></div></div>' +
    '<p class="hr-count" id="hr-count" aria-live="polite"></p><div class="hr-cards" id="hr-cards"></div></div>';

  var out = document.getElementById('hr-out'), msg = document.getElementById('hr-msg');
  function render() {
    var b = build(cur);
    out.innerHTML = '<h3>Your conversation about ' + esc(cur.topic) + '</h3>' + b.steps.map(function (x, i) {
      return '<div class="hr-step"><span class="n" aria-hidden="true">' + (i + 1) + '</span><b>Step ' + (i + 1) + ': ' + esc(x.t) + '</b><q>' + esc(x.q) + '</q><span class="why">' + esc(x.w) + ' <i>Do not say:</i> "' + esc(x.no) + '"</span></div>';
    }).join('') + '<div class="hr-step"><b>To close</b><q>' + esc(b.close) + '</q><span class="why">If there is resistance, do not argue. Go back to step 2 and listen a bit longer.</span></div>';
  }
  function persist() { cur._p = PRESET; st.form = cur; save(st); }
  root.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-k'); if (!k) return;
    cur[k] = e.target.value; render(); persist();
  });
  root.addEventListener('change', function (e) {
    var k = e.target.getAttribute('data-k'); if (k) { cur[k] = e.target.value; render(); persist(); used('add'); }
    if (e.target.id === 'hr-sit') { flt.s = e.target.value; cards(); }
  });
  function flash(t) { msg.textContent = t; setTimeout(function () { msg.textContent = ''; }, 2500); }
  function copy(t) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { flash('Copied ✓'); }, function () { flash('Could not copy'); });
  }
  var PAGE = location.origin.indexOf('hakelim') > -1 || location.origin.indexOf('github') > -1 ? location.href.split('#')[0].split('?')[0] : 'https://hakelim.com/kelim/horut/';
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var a = t.getAttribute('data-a');
    if (t.getAttribute('role') === 'tab') {
      var one = t.id === 'hr-t1';
      document.getElementById('hr-t1').setAttribute('aria-selected', one); document.getElementById('hr-t2').setAttribute('aria-selected', !one);
      document.getElementById('hr-p1').hidden = !one; document.getElementById('hr-p2').hidden = one;
      if (!one) cards(); return;
    }
    if (a === 'copy') { copy(scriptText(cur, build(cur)) + PAGE); used('copy'); }
    else if (a === 'wa') { used('wa'); window.open('https://wa.me/?text=' + encodeURIComponent(scriptText(cur, build(cur)) + 'Conversation builder, free: ' + PAGE), '_blank', 'noopener'); }
    else if (a === 'print') { used('print'); window.print(); }
    else if (a === 'reset') {
      var keys = Object.keys(EX), i = (keys.indexOf(cur._ex || PRESET) + 1) % keys.length;
      cur = JSON.parse(JSON.stringify(EX[keys[i]])); cur._ex = keys[i];
      ['rel', 'g', 'me', 'topic', 'their', 'worry', 'want', 'a', 'b'].forEach(function (k) { var el = document.getElementById('hr-' + k); if (el) el.value = cur[k]; });
      render(); persist();
    }
    var g = t.getAttribute('data-g');
    if (g) { flt.g = g; [].forEach.call(document.querySelectorAll('#hr-gr button'), function (b) { b.setAttribute('aria-pressed', b === t); }); cards(); }
    var f = t.getAttribute('data-fav');
    if (f != null) { var n = +f, i2 = fav.indexOf(n); if (i2 > -1) fav.splice(i2, 1); else { fav.push(n); used('add'); } st.fav = fav; save(st); t.setAttribute('aria-pressed', fav.indexOf(n) > -1); }
    var c = t.getAttribute('data-copy-i');
    if (c != null) { copy(B[+c].yes); used('copy'); }
  });
  var qEl = document.getElementById('hr-q');
  qEl.addEventListener('input', function () { flt.q = qEl.value.trim(); cards(); });
  function cards() {
    var list = B.map(function (x, i) { x.i = i; return x; }).filter(function (x) {
      if (flt.g === 'fav') { if (fav.indexOf(x.i) < 0) return false; } else if (!flt.q && x.g !== flt.g) return false;
      if (flt.s && !flt.q && x.s !== flt.s) return false;
      if (flt.q && (x.no + x.yes + x.w + ' ' + (SITN[x.s] || '') + ' ' + (SYN[x.s] || '')).indexOf(flt.q) < 0) return false;
      return true;
    });
    document.getElementById('hr-count').textContent = list.length ? (list.length === 1 ? 'One sentence' : list.length + ' sentences') : (flt.g === 'fav' ? 'You have not saved any sentences yet. Tap the ⭐ next to a sentence.' : 'No sentences for this situation. Try "All situations" or another group.');
    document.getElementById('hr-cards').innerHTML = list.map(function (x) {
      return '<div class="hr-card"><p class="no">' + esc(x.no) + '</p><p class="yes">' + esc(x.yes) + '</p><p class="w">' + esc(x.w) + (x.src ? '<span class="src">Source: ' + esc(x.src) + '</span>' : '') + '</p><div class="act"><button type="button" data-copy-i="' + x.i + '">📋 Copy</button><button type="button" data-fav="' + x.i + '" aria-pressed="' + (fav.indexOf(x.i) > -1) + '">⭐ Save</button></div></div>';
    }).join('');
  }
  render(); cards();
})();
