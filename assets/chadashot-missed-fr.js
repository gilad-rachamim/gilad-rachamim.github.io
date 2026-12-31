/* החדשות ב-3 דקות – "מה פספסתי מאז הביקור האחרון". נקרא מ-renderOld שב-machshev-chadashot.js.
   נשמר בטלפון בלבד (HKResult): זמן הסיכום האחרון שנראה. */
(function () {
  'use strict';
  var ID = 'chadashot-missed';

  // list – תשובת /history (החדש ראשון); seen – ה-at האחרון שנראה; shownAt – ה-at של הסיכום שמוצג בדף
  function pick(list, seen, shownAt) {
    var since = Date.parse(seen);
    var all = (list || []).filter(function (e) { return e && Date.parse(e.at); });
    var newest = all.length ? all[0].at : '';
    if (Date.parse(shownAt) > (Date.parse(newest) || 0)) newest = shownAt;
    // ביקור ראשון, או שהשמור לא תקין
    if (!since) return { first: true, newest: newest, missed: [], fresh: 0, cut: false };
    var fresh = all.filter(function (e) { return Date.parse(e.at) > since; });
    // בלי הסיכום שכבר מוצג למטה, ובלי הסיכום השבועי שחוזר על ידיעות קודמות
    var missed = fresh.filter(function (e) {
      return e.at !== shownAt && e.kind !== 'weekly' && ((e.sections && e.sections.main) || []).length;
    });
    // newest לא חוזר אחורה (ההיסטוריה נשמרת במטמון כמה דקות)
    if (since > (Date.parse(newest) || 0)) newest = seen;
    return { first: false, newest: newest, missed: missed, fresh: fresh.length, cut: all.length > 0 && fresh.length === all.length };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { pick: pick };
  if (typeof window === 'undefined') return;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // רענון באותה לשונית לא מוחק את הרשימה: נקודת ההשוואה נשמרת לאורך הביקור
  function baseline() {
    try { var s = JSON.parse(sessionStorage.getItem(ID)); if (s && s.seen) return s; } catch (e) {}
    var v = window.HKResult.load(ID);
    var b = v && v.d && v.d.seen ? { seen: v.d.seen, at: v.at } : null;
    if (b) { try { sessionStorage.setItem(ID, JSON.stringify(b)); } catch (e) {} }
    return b;
  }

  window.chadashotMissed = function (list, shownAt) {
    var box = document.getElementById('nw-missed');
    if (!box || !window.HKResult || !Array.isArray(list) || !list.length) return;
    var base = baseline(), r = pick(list, base && base.seen, shownAt), html;
    var title = '<b>Qu\'ai-je manqué ?</b> ';
    if (r.first) {
      html = title + 'Lors de votre prochaine visite, les points essentiels des résumés publiés depuis cette visite apparaîtront ici. L\'heure n\'est enregistrée que sur votre téléphone.';
    } else if (!r.missed.length) {
      html = title + (r.fresh ? 'Il n\'y a aucun résumé à rattraper depuis votre dernière visite. Le plus récent est affiché ci-dessous.' : 'Vous n\'avez rien manqué : aucun nouveau résumé n\'a été publié depuis votre dernière visite.');
    } else {
      var when = window.HKResult.date(base.at);
      html = '<details class="nw-old"><summary>' + title +
        (r.missed.length === 1 ? 'Un résumé' : r.missed.length + ' résumés') +
        ' depuis votre dernière visite' + (when ? ' (' + esc(when) + ')' : '') + ' – touchez pour lire</summary>';
      r.missed.forEach(function (e) {
        var d = e.date || {};
        html += '<h3>' + esc(e.name) + ' – ' + esc(d.day) + ', ' + esc(d.he) + ' (' + esc(e.time) + ')</h3>';
        e.sections.main.forEach(function (p, i) { html += '<p>' + (i + 1) + '. ' + esc(p.text) + '</p>'; });
      });
      if (r.cut) html += '<p>Seuls les derniers résumés sont affichés. Pour les jours précédents : <a class="gold" href="/kelim/machshev/chadashot/archion/">Archives des résumés</a>.</p>';
      html += '</details>';
    }
    box.innerHTML = html;
    box.hidden = false;
    if (r.newest) window.HKResult.save(ID, { seen: r.newest });
  };
})();
