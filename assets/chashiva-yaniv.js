// יניב – /kelim/chashiva/yaniv/
// לכל אחד 5 קלפים. בכל תור זורקים קלף, זוג/שלישייה/רביעייה של אותו מספר, או רצף של 3+ באותה צורה,
// ואז לוקחים קלף מהקופה או מהקלפים שזרק השחקן הקודם. מי שיש לו 7 או פחות יכול להכריז "יניב!".
// אם למישהו אחר יש סכום שווה או נמוך יותר – "אסף!" והמכריז מקבל 30 נקודות עונש. עד 100: הכי מעט נקודות מנצח.
(function () {
  'use strict';
  var CH = window.CH;
  if (!document.getElementById('tb') || !CH.table) return;
  var C = CH.cards, LIMIT = 100, YANIV = 7;
  function val(c) { if (c >= 52) return 0; var r = c % 13; return r >= 10 ? 10 : r + 1; }
  function sum(h) { return h.reduce(function (a, c) { return a + val(c); }, 0); }
  function clone(s) { return JSON.parse(JSON.stringify(s)); }
  function sortH(h) { h.sort(function (a, b) { return (a >= 52 ? 99 : a % 13) - (b >= 52 ? 99 : b % 13) || a - b; }); }
  // סוג הזריקה: 'one' / 'same' / 'run' / null
  function kind(cs) {
    if (!cs.length) return null;
    if (cs.length === 1) return 'one';
    var nj = cs.filter(function (c) { return c < 52; });
    if (nj.length && nj.every(function (c) { return c % 13 === nj[0] % 13; }) && cs.length <= 4 + 2) return 'same';
    if (cs.length >= 3 && nj.length && nj.every(function (c) { return Math.floor(c / 13) === Math.floor(nj[0] / 13); })) {
      var r = nj.map(function (c) { return c % 13; }).sort(function (a, b) { return a - b; });
      for (var i = 1; i < r.length; i++) if (r[i] === r[i - 1]) return null;
      var gaps = r[r.length - 1] - r[0] + 1 - r.length;
      if (gaps <= cs.length - nj.length) return 'run';
    }
    return null;
  }
  // מאיזה קלפים בערימה מותר לקחת: מרצף – רק הקצוות
  function takeable(top, tk) {
    if (tk !== 'run') return top.slice();
    var nj = top.filter(function (c) { return c < 52; }).sort(function (a, b) { return a % 13 - b % 13; });
    var ends = [nj[0], nj[nj.length - 1]];
    return top.filter(function (c) { return ends.indexOf(c) >= 0; });
  }
  function deal(s) {
    var deck = CH.shuffle(C.deck(2), CH.rng(s.seed + ':' + s.round));
    s.h = []; for (var k = 0; k < s.n; k++) { s.h.push(deck.splice(0, 5)); sortH(s.h[k]); }
    s.top = [deck.shift()]; s.tk = 'one'; s.deck = deck; s.used = []; s.phase = 'play'; s.reveal = null;
  }
  function refill(s) { if (!s.deck.length) { s.deck = CH.shuffle(s.used || [], CH.rng(s.seed + ':r' + s.round + ':' + s.moves)); s.used = []; s.log.push(CH.t({he: '🔄 הקופה נגמרה ועורבבה מחדש', en: '🔄 The deck ran out and was reshuffled', fr: '🔄 La pioche est vide, elle a été remélangée', ru: '🔄 Колода закончилась и перемешана заново'})); } }

  var game = {
    g: 'yaniv', tool: 'chashiva_yaniv' + (CH.L === 'he' ? '' : '_' + CH.L), name: CH.t({he: 'יניב', en: 'Yaniv', fr: 'Yaniv', ru: 'Янив'}), minP: 2, maxP: 5, defP: 3, botDelay: 1000,
    botNames: CH.t({he: ['רוני', 'נועה', 'איתי', 'מאיה'], en: ['Roni', 'Noa', 'Itai', 'Maya'], fr: ['Roni', 'Noa', 'Itaï', 'Maya'], ru: ['Рони', 'Ноа', 'Итай', 'Майя']}),
    botDelayFor: function (s) { return s.phase === 'round' ? 4500 : 0; },
    init: function (seed, n, names) {
      var s = { seed: seed, n: n, nm: names, sc: new Array(n).fill(0), round: 1, t: 0, log: [], moves: 0, used: [] };
      deal(s); s.log.push(CH.t({he: '🃏 סיבוב 1. מתחיל: ' + names[0], en: '🃏 Round 1. Starting: ' + names[0], fr: '🃏 Manche 1. Premier à jouer\u202f: ' + names[0], ru: '🃏 Раунд 1. Начинает: ' + names[0]}));
      return s;
    },
    turn: function (s) { return s.t; },
    over: function (s) {
      if (s.phase !== 'end') return null;
      var lo = Math.min.apply(null, s.sc), w = [];
      s.sc.forEach(function (x, k) { if (x === lo) w.push(k); });
      return { w: w, text: CH.t({he: lo + ' נקודות בסוף', en: lo + (lo === 1 ? ' point' : ' points') + ' at the end', fr: lo + (lo === 1 ? ' point' : ' points') + ' à la fin', ru: 'Итоговый счёт: ' + lo}) };
    },
    view: function (s, seat) {
      return { seat: seat, hand: seat >= 0 ? s.h[seat].slice() : [], counts: s.h.map(function (h) { return h.length; }), top: s.top, take: takeable(s.top, s.tk), deck: s.deck.length,
        sc: s.sc, phase: s.phase, reveal: s.reveal, round: s.round, log: s.log.slice(-6), t: s.t,
        score: s.sc.map(function (x, k) { return s.nm[k] + ' ' + x; }).join(' · ') };
    },
    act: function (s0, seat, a) {
      var s = clone(s0), h = s.h[seat];
      if (s.phase === 'round') { if (!a.next) return CH.t({he: 'מתחילים סיבוב חדש', en: 'A new round is starting', fr: 'Une nouvelle manche commence', ru: 'Начинается новый раунд'}); s.round++; deal(s); s.log.push(CH.t({he: '🃏 סיבוב ' + s.round + '. מתחיל: ' + s.nm[s.t], en: '🃏 Round ' + s.round + '. Starting: ' + s.nm[s.t], fr: '🃏 Manche ' + s.round + '. Premier à jouer\u202f: ' + s.nm[s.t], ru: '🃏 Раунд ' + s.round + '. Начинает: ' + s.nm[s.t]})); return s; }
      if (s.phase !== 'play') return CH.t({he: 'המשחק נגמר', en: 'The game is over', fr: 'La partie est terminée', ru: 'Игра окончена'});
      if (a.y) {
        var me = sum(h); if (me > YANIV) return CH.t({he: 'יניב אפשר רק עם ' + YANIV + ' או פחות', en: 'You can call Yaniv only with ' + YANIV + ' or less', fr: 'On ne peut annoncer Yaniv qu’avec ' + YANIV + ' ou moins', ru: '«Янив» можно объявить только при сумме ' + YANIV + ' или меньше'});
        var sums = s.h.map(sum), asaf = -1;
        sums.forEach(function (x, k) { if (k !== seat && x <= me && (asaf < 0 || x < sums[asaf])) asaf = k; });
        var line = CH.t({he: '📣 ' + s.nm[seat] + ': יניב! (' + me + ')', en: '📣 ' + s.nm[seat] + ': Yaniv! (' + me + ')', fr: '📣 ' + s.nm[seat] + '\u202f: Yaniv\u202f! (' + me + ')', ru: '📣 ' + s.nm[seat] + ': Янив! (' + me + ')'});
        sums.forEach(function (x, k) {
          var add = k === seat ? (asaf >= 0 ? 30 + x : 0) : (k === asaf ? 0 : x);
          s.sc[k] += add;
          if (add && s.sc[k] % 50 === 0 && s.sc[k] <= LIMIT) { s.sc[k] -= 50; s.log.push(CH.t({he: '✨ ' + s.nm[k] + ': בדיוק ' + (s.sc[k] + 50) + ' – יורד 50', en: '✨ ' + s.nm[k] + ': exactly ' + (s.sc[k] + 50) + ' – minus 50', fr: '✨ ' + s.nm[k] + '\u202f: exactement ' + (s.sc[k] + 50) + ' – moins 50', ru: '✨ ' + s.nm[k] + ': ровно ' + (s.sc[k] + 50) + ' – минус 50'})); }
        });
        s.log.push(line + (CH.t({he: asaf >= 0 ? ' – 💥 אסף! ל' + s.nm[asaf] + ' יש ' + sums[asaf] + '. עונש של 30' : ' – ✓ בלי אסף', en: asaf >= 0 ? ' – 💥 Assaf! ' + s.nm[asaf] + ': ' + sums[asaf] + '. 30-point penalty' : ' – ✓ no Assaf', fr: asaf >= 0 ? ' – 💥 Assaf\u202f! ' + s.nm[asaf] + '\u202f: ' + sums[asaf] + '. Pénalité de 30' : ' – ✓ pas d’Assaf', ru: asaf >= 0 ? ' – 💥 Асаф! ' + s.nm[asaf] + ': ' + sums[asaf] + '. Штраф 30 очков' : ' – ✓ без асафа'})));
        s.reveal = s.h.map(function (x) { return x.slice(); });
        s.t = asaf >= 0 ? asaf : seat;
        s.phase = s.sc.some(function (x) { return x > LIMIT; }) ? 'end' : 'round';
        if (s.phase === 'end') s.log.push(CH.t({he: '🏁 עברו את ' + LIMIT + '. המשחק נגמר.', en: '🏁 Someone passed ' + LIMIT + '. Game over.', fr: '🏁 Les ' + LIMIT + ' points sont dépassés. Partie terminée.', ru: '🏁 Перевалили за ' + LIMIT + '. Игра окончена.'}));
        return s;
      }
      var d = Array.isArray(a.d) ? a.d.filter(function (c, i, arr) { return h.indexOf(c) >= 0 && arr.indexOf(c) === i; }) : [];
      if (!d.length || d.length !== (a.d || []).length) return CH.t({he: 'בוחרים קלפים מהיד כדי לזרוק', en: 'Choose cards from your hand to discard', fr: 'Choisissez dans votre main les cartes à défausser', ru: 'Выберите карты из руки для сброса'});
      var k2 = kind(d); if (!k2) return CH.t({he: 'אפשר לזרוק: קלף אחד, כמה מאותו מספר, או רצף של 3+ באותה צורה', en: 'You can discard: one card, several of the same rank, or a run of 3+ in one suit', fr: 'Vous pouvez défausser\u202f: une carte, plusieurs de même valeur, ou une suite de 3+ de même couleur', ru: 'Можно сбросить: одну карту, несколько одного достоинства или последовательность от 3 карт одной масти'});
      var tk = takeable(s.top, s.tk);
      if (a.take !== 'deck' && tk.indexOf(a.take) < 0) return CH.t({he: 'מהערימה אפשר לקחת רק את הקלפים המסומנים', en: 'From the pile you can take only the highlighted cards', fr: 'Dans la défausse, on ne peut prendre que les cartes mises en évidence', ru: 'Из сброса можно взять только выделенные карты'});
      s.h[seat] = h.filter(function (c) { return d.indexOf(c) < 0; });
      var got;
      if (a.take === 'deck') { refill(s); got = s.deck.shift(); } else { got = a.take; s.top.splice(s.top.indexOf(got), 1); }
      s.used = (s.used || []).concat(s.top);
      s.h[seat].push(got); sortH(s.h[seat]);
      s.top = d.slice(); s.tk = k2; s.moves++;
      s.log.push('🂠 ' + s.nm[seat] + ': ' + d.map(C.name).join(' ') + (CH.t({he: a.take === 'deck' ? ' · לקיחה מהקופה' : ' · לקיחה מהערימה: ' + C.name(got), en: a.take === 'deck' ? ' · drew from the deck' : ' · took from the pile: ' + C.name(got), fr: a.take === 'deck' ? ' · a pioché' : ' · a pris dans la défausse\u202f: ' + C.name(got), ru: a.take === 'deck' ? ' · взята из колоды' : ' · взята из сброса: ' + C.name(got)})));
      s.t = (seat + 1) % s.n;
      return s;
    },
    bot: function (s, seat) {
      if (s.phase === 'round') return { next: 1 };
      var h = s.h[seat], me = sum(h), minCards = Math.min.apply(null, s.h.map(function (x, k) { return k === seat ? 9 : x.length; }));
      if (me <= YANIV && (me <= 3 || (me <= 5 && minCards >= 2) || minCards >= 4)) return { y: 1 };
      // כל הזריקות האפשריות
      var opts = [];
      h.forEach(function (c) { opts.push([c]); });
      var byR = {}; h.forEach(function (c) { if (c < 52) (byR[c % 13] = byR[c % 13] || []).push(c); });
      Object.keys(byR).forEach(function (r) { if (byR[r].length > 1) opts.push(byR[r]); });
      for (var su = 0; su < 4; su++) {
        var cs = h.filter(function (c) { return c < 52 && Math.floor(c / 13) === su; }).sort(function (a, b) { return a - b; });
        for (var i = 0; i < cs.length; i++) for (var j = i + 2; j < cs.length; j++) { var run = cs.slice(i, j + 1); if (kind(run) === 'run') opts.push(run); }
      }
      var tk = takeable(s.top, s.tk), best = null, bv = -1;
      opts.forEach(function (o) {
        var rest = h.filter(function (c) { return o.indexOf(c) < 0; }), v = sum(o) - sum(rest) * 0.05 + o.length * 0.3;
        if (v > bv) { bv = v; best = o; }
      });
      var rest2 = h.filter(function (c) { return best.indexOf(c) < 0; }), take = 'deck', tv = 3.5;
      tk.forEach(function (c) { var v = val(c) - (rest2.some(function (x) { return x < 52 && c < 52 && x % 13 === c % 13; }) ? 6 : 0); if (v < tv) { tv = v; take = c; } });
      return { d: best, take: take };
    },
    render: function (v, el, ctx) {
      el._sel = (el._sel || []).filter(function (c) { return v.hand.indexOf(c) >= 0; });
      if (!ctx.mine) el._sel = [];
      var sel = el._sel, me = sum(v.hand);
      var h = '<div class="rv-others">' + v.counts.map(function (n, k) {
        if (k === v.seat) return '';
        var rv = v.reveal ? v.reveal[k] : null;
        return '<div class="rv-p' + (v.t === k ? ' turn' : '') + '"><b>' + CH.esc(ctx.names[k]) + '</b><span>' + (rv ? rv.map(function (c) { return C.html(c, { cls: 'sm' }); }).join('') + ' = ' + sum(rv) : CH.t({he: '🂠 ' + n + ' קלפים', en: '🂠 ' + n + (n === 1 ? ' card' : ' cards'), fr: '🂠 ' + n + (n === 1 ? ' carte' : ' cartes'), ru: '🂠 ' + n + ' ' + CH.plural(n, 'карта', 'карты', 'карт')})) + '</span><span>' + v.sc[k] + CH.t({he: ' נק׳</span></div>', en: ' pts</span></div>', fr: ' pts</span></div>', ru: ' очк.</span></div>'});
      }).join('') + '</div>';
      h += '<div class="yn-mid"><button type="button" class="yn-deck" data-take="deck"' + (ctx.mine && sel.length && v.phase === 'play' ? '' : ' disabled') + '>' + C.html(0, { hidden: true }) + CH.t({he: '<small>קופה (', en: '<small>Deck (', fr: '<small>Pioche (', ru: '<small>Колода ('}) + v.deck + ')</small></button>' +
        CH.t({he: '<div class="yn-top"><small>הערימה</small><div>', en: '<div class="yn-top"><small>Pile</small><div>', fr: '<div class="yn-top"><small>Défausse</small><div>', ru: '<div class="yn-top"><small>Сброс</small><div>'}) + v.top.map(function (c) { var ok = v.take.indexOf(c) >= 0 && ctx.mine && sel.length && v.phase === 'play'; return ok ? '<button type="button" class="yn-tk" data-take="' + c + '">' + C.html(c) + '</button>' : C.html(c, { cls: v.take.indexOf(c) < 0 ? 'dim' : '' }); }).join('') + '</div></div></div>';
      if (v.phase === 'round' || v.phase === 'end') {
        h += '<p class="rv-help">' + (CH.t({he: v.phase === 'end' ? '🏁 המשחק נגמר' : ctx.mine ? '' : 'עוד רגע מתחיל סיבוב חדש…', en: v.phase === 'end' ? '🏁 Game over' : ctx.mine ? '' : 'A new round starts in a moment…', fr: v.phase === 'end' ? '🏁 Partie terminée' : ctx.mine ? '' : 'Une nouvelle manche commence dans un instant…', ru: v.phase === 'end' ? '🏁 Игра окончена' : ctx.mine ? '' : 'Сейчас начнётся новый раунд…'})) + '</p>';
        if (v.phase === 'round' && ctx.mine) h += CH.t({he: '<div class="ch-tools"><button type="button" class="on" data-next>▶️ לסיבוב הבא</button></div>', en: '<div class="ch-tools"><button type="button" class="on" data-next>▶️ Next round</button></div>', fr: '<div class="ch-tools"><button type="button" class="on" data-next>▶️ Manche suivante</button></div>', ru: '<div class="ch-tools"><button type="button" class="on" data-next>▶️ Следующий раунд</button></div>'});
      } else h += '<p class="rv-help">' + (CH.t({he: !ctx.mine ? 'מחכים לתור שלכם…' : !sel.length ? '👇 בוחרים קלפים לזרוק' : kind(sel) ? '👆 עכשיו לוקחים: מהקופה או קלף מסומן מהערימה' : '⚠️ השילוב הזה לא חוקי', en: !ctx.mine ? 'Waiting for your turn…' : !sel.length ? '👇 Pick the cards to discard' : kind(sel) ? '👆 Now draw: from the deck or a highlighted card from the pile' : '⚠️ That combination isn’t allowed', fr: !ctx.mine ? 'En attente de votre tour…' : !sel.length ? '👇 Choisissez les cartes à défausser' : kind(sel) ? '👆 Piochez maintenant\u202f: dans la pioche ou une carte mise en évidence de la défausse' : '⚠️ Cette combinaison n’est pas autorisée', ru: !ctx.mine ? 'Ждём вашего хода…' : !sel.length ? '👇 Выберите карты для сброса' : kind(sel) ? '👆 Теперь возьмите карту: из колоды или выделенную из сброса' : '⚠️ Такая комбинация не разрешена'})) + '</p>';
      if (v.seat >= 0) {
        h += '<div class="yn-hand">' + v.hand.map(function (c) { return '<button type="button" data-c="' + c + '" class="yn-c"' + (ctx.mine && v.phase === 'play' ? '' : ' disabled') + '>' + C.html(c, { cls: sel.indexOf(c) >= 0 ? 'sel' : '' }) + '</button>'; }).join('') + '</div>';
        h += CH.t({he: '<p class="yn-sum">ביד: <b>', en: '<p class="yn-sum">In hand: <b>', fr: '<p class="yn-sum">En main\u202f: <b>', ru: '<p class="yn-sum">На руках: <b>'}) + me + '</b>' + (me <= YANIV ? CH.t({he: ' · אפשר להכריז יניב!', en: ' · you can call Yaniv!', fr: ' · vous pouvez annoncer Yaniv\u202f!', ru: ' · можно объявить «Янив»!'}) : '') + '</p>';
        if (ctx.mine && v.phase === 'play' && me <= YANIV) h += CH.t({he: '<div class="ch-tools"><button type="button" class="on" data-yaniv>📣 יניב!</button></div>', en: '<div class="ch-tools"><button type="button" class="on" data-yaniv>📣 Yaniv!</button></div>', fr: '<div class="ch-tools"><button type="button" class="on" data-yaniv>📣 Yaniv\u202f!</button></div>', ru: '<div class="ch-tools"><button type="button" class="on" data-yaniv>📣 Янив!</button></div>'});
      }
      el.innerHTML = h;
      el.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { var c = +b.getAttribute('data-c'), i = sel.indexOf(c); if (i >= 0) sel.splice(i, 1); else sel.push(c); game.render(v, el, ctx); }; });
      el.querySelectorAll('[data-take]').forEach(function (b) { b.onclick = function () { if (!kind(sel)) { ctx.say(CH.t({he: 'השילוב הזה לא חוקי', en: 'That combination isn’t allowed', fr: 'Cette combinaison n’est pas autorisée', ru: 'Такая комбинация не разрешена'})); return; } var t = b.getAttribute('data-take'), d = sel.slice(); el._sel = []; ctx.act({ d: d, take: t === 'deck' ? 'deck' : +t }); }; });
      var y = el.querySelector('[data-yaniv]'); if (y) y.onclick = function () { el._sel = []; ctx.act({ y: 1 }); };
      var nx = el.querySelector('[data-next]'); if (nx) nx.onclick = function () { ctx.act({ next: 1 }); };
    },
    share: function (s, ov) { return CH.t({he: '🃏 ניצחתי ביניב עם ' + ov.text + '!\nבחינם ובלי פרסומות, מול המחשב או עם חברים. בואו לשחק:', en: '🃏 I won at Yaniv: ' + ov.text + '!\nFree and without ads, against the computer or with friends. Come play:', fr: '🃏 J’ai gagné au Yaniv\u202f: ' + ov.text + '\u202f!\nGratuit et sans publicité, contre l’ordinateur ou entre amis. Venez jouer\u202f:', ru: '🃏 Моя победа в «Янив»! ' + ov.text + '.\nБесплатно и без рекламы, против компьютера или с друзьями. Заходите играть:'}); }
  };
  CH.table(game);
})();
