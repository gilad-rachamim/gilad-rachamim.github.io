// מאמן שש-בש: מעיר רק כשגם מבט על המהלך עצמו וגם מבט על התשובה של היריב מסכימים, ויש עובדה ברורה להסביר. בספק – שותק.
(function (root) {
  'use strict';
  root.SHC = function (E) {
    var ROLLS = [];
    for (var a = 1; a <= 6; a++) for (var b = a; b <= 6; b++) ROLLS.push({ ds: a === b ? [a, a, a, a] : [a, b], w: a === b ? 1 : 2 });

    // כל העמדות שאפשר להגיע אליהן בתור (מקסימום קוביות מנוצלות), בלי כפילויות
    function leaves(s, ds) {
      var seen = {}, got = {}, out = [], best = 0;
      (function go(st, rest, path) {
        var k = st.p.join(',') + '|' + st.bar.w + st.bar.b + '|' + st.off.w + '|' + st.off.b + '|' + rest.join('');
        if (seen[k]) return; seen[k] = 1;
        var L = rest.length ? E.singles(st, rest) : [];
        if (!L.length) {
          if (path.length < best) return;
          if (path.length > best) { best = path.length; out = []; got = {}; }
          if (!got[k.slice(0, k.lastIndexOf('|'))]) { got[k.slice(0, k.lastIndexOf('|'))] = 1; out.push({ s: st, path: path }); }
          return;
        }
        for (var i = 0; i < L.length; i++) { var m = L[i]; go(E.apply(st, { f: m.f, to: m.to, d: m.d }), E.without(rest, m.d), path.concat([m])); }
      })(s, ds, []);
      return out;
    }
    function theirTurn(s) { var t = E.clone(s); t.t = s.t === 'w' ? 'b' : 'w'; return t; }
    // ציון אחרי התשובה הטובה ביותר של היריב, בממוצע על כל ההטלות
    function deep(s, me) {
      var o = theirTurn(s), sum = 0;
      ROLLS.forEach(function (r) {
        var worst = Infinity;
        leaves(o, r.ds).forEach(function (x) { var v = E.evalFor(x.s, me); if (v < worst) worst = v; });
        sum += (worst === Infinity ? E.evalFor(o, me) : worst) * r.w;
      });
      return sum / 36;
    }
    // בכמה מ-36 ההטלות היריב יכול להכות אבן שלי
    function risk(s, me) {
      var o = theirTurn(s), n = 0;
      ROLLS.forEach(function (r) { if (leaves(o, r.ds).some(function (x) { return x.s.bar[me] > s.bar[me]; })) n += r.w; });
      return n;
    }
    function points(s, me) { var sg = me === 'w' ? 1 : -1, a = []; for (var i = 0; i < 24; i++) if (s.p[i] * sg >= 2) a.push(i); return a; }
    function num(me, i) { return me === 'w' ? i + 1 : 24 - i; }
    function moveText(me, path) {
      return path.map(function (m) { return (m.f === -1 ? 'de la barre' : 'de la case ' + num(me, m.f)) + (m.to === 'off' ? ' vers la sortie' : ' vers la case ' + num(me, m.to)); }).join(', ');
    }
    function key(s) { return s.p.join(',') + '|' + s.bar.w + s.bar.b + s.off.w + ',' + s.off.b; }

    // start = המצב בתחילת התור, ds = הקוביות, after = המצב שהשחקן בחר
    function review(start, ds, after) {
      var me = start.t, op = me === 'w' ? 'b' : 'w', all = leaves(start, ds);
      if (all.length < 2) return null;
      all.forEach(function (x) { x.v = E.evalFor(x.s, me); });
      all.sort(function (x, y) { return y.v - x.v; });
      var k = key(after), mine = E.evalFor(after, me);
      if (key(all[0].s) === k || all[0].v - mine < E.TH1) return null;
      var myDeep = deep(after, me), best = null, bd = -Infinity;
      all.slice(0, 3).forEach(function (x) { if (key(x.s) === k) return; var v = deep(x.s, me); if (v > bd) { bd = v; best = x; } });
      if (!best || bd - myDeep < E.TH2) return null;
      var out = { gap: bd - myDeep, move: moveText(me, best.path) }, rm = risk(after, me), rb = risk(best.s, me);
      if (rm - rb >= 7) {
        out.why = 'Vous avez laissé un pion exposé : l’adversaire peut le frapper avec ' + rm + ' lancers sur 36. Avec l’autre coup, seulement avec ' + rb + '.';
      } else if (best.s.bar[op] > after.bar[op] && rb <= rm + 4) {
        out.why = 'Vous pouviez frapper un pion de l’adversaire et l’envoyer sur la barre.';
      } else {
        var mp = points(after, me), extra = points(best.s, me).filter(function (i) { return mp.indexOf(i) < 0 && points(start, me).indexOf(i) < 0; });
        if (!extra.length || points(best.s, me).length <= mp.length || rb > rm + 4) return null;
        out.why = 'Vous pouviez former une case de deux pions sur la case ' + num(me, extra[0]) + ', où l’adversaire ne peut pas frapper.';
      }
      return out;
    }
    return { review: review, leaves: leaves, risk: risk, deep: deep };
  };
  if (typeof module !== 'undefined') module.exports = root.SHC;
})(typeof window !== 'undefined' ? window : globalThis);
