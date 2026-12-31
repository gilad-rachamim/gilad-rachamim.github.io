/* "התוצאה שלי" – שכבה משותפת לכלים: שמירה בטלפון והמשך, שיתוף, הדפסה. he / en / es / fr / ru לפי <html lang>.
   פועלת רק בכלי שקורא לה (אין שמירה אוטומטית של שדות). הכול בדפדפן, שום דבר לא נשלח לשרת.
   HKResult.bar(el, {id, tool, title, text: fn->string, sheet: fn->Node|html, save: fn->נתון, sensitive})
   HKResult.save(id, נתון) / load(id) -> {d, at} | null / remove(id)
   HKResult.log(id, נתון) / list(id) -> [{d, at}]      (עד 20 רשומות, החדשה ראשונה)
   HKResult.print(Node|html) / share(טקסט, כותרת) / date(at) */
(function () {
  'use strict';
  if (window.HKResult) return;
  var lang = (document.documentElement.lang || 'he').slice(0, 2);
  var T = {
    he: { save: '💾 Enregistrer sur le téléphone', saved: 'Enregistré ✓', share: '📤 Partager', print: '🖨️ Imprimer', copied: 'Copié ✓', note: 'Enregistré uniquement sur votre téléphone.', loc: 'fr-FR' },
    en: { save: '💾 Save on this phone', saved: 'Saved ✓', share: '📤 Share', print: '🖨️ Print', copied: 'Copied ✓', note: 'Saved only on your phone.', loc: 'en-GB' },
    fr: { save: '💾 Garder sur ce téléphone', saved: 'Enregistré ✓', share: '📤 Partager', print: '🖨️ Imprimer', copied: 'Copié ✓', note: 'Enregistré uniquement sur votre téléphone.', loc: 'fr-FR' },
    es: { save: '💾 Guardar en este celular', saved: 'Guardado ✓', share: '📤 Compartir', print: '🖨️ Imprimir', copied: 'Copiado ✓', note: 'Se guarda solo en su celular.', loc: 'es-419' },
    ru: { save: '💾 Сохранить в телефоне', saved: 'Сохранено ✓', share: '📤 Поделиться', print: '🖨️ Печать', copied: 'Скопировано ✓', note: 'Хранится только в вашем телефоне.', loc: 'ru-RU' }
  };
  var t = T[lang] || T.he, PRE = 'hkr1:';

  var css = document.createElement('style');
  css.textContent = '.hkr-bar{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin:.8rem 0}.hkr-bar .btn{min-height:44px}.hkr-note{flex-basis:100%;margin:0;font-size:.88rem;color:var(--muted)}' +
    '#hkr-sheet{display:none}@media print{body.hkr-printing>*{display:none!important}body.hkr-printing{background:#fff!important;padding:0!important}body.hkr-printing>#hkr-sheet{display:block!important;color:#111;background:#fff;padding:0;font:13pt/1.55 system-ui,Arial,sans-serif}' +
    '#hkr-sheet *{color:#111!important;background:transparent!important;box-shadow:none!important}#hkr-sheet table{width:100%;border-collapse:collapse}#hkr-sheet th,#hkr-sheet td{border:1px solid #999;padding:5px 8px;text-align:start;vertical-align:top}#hkr-sheet h1{font-size:22pt;margin:0 0 8pt}}';
  document.head.appendChild(css);

  function get(k) { try { return JSON.parse(localStorage.getItem(PRE + k)); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(PRE + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function save(id, d) { return put(id, { d: d, at: Date.now() }); }
  function load(id) { var v = get(id); return v && v.at ? v : null; }
  function remove(id) { try { localStorage.removeItem(PRE + id); } catch (e) {} }
  function list(id) { var v = get(id + ':log'); return Array.isArray(v) ? v : []; }
  function log(id, d) { var l = list(id); l.unshift({ d: d, at: Date.now() }); return put(id + ':log', l.slice(0, 20)); }
  function date(at) { try { return new Date(at).toLocaleString(t.loc, { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }

  function print(content) {
    var old = document.getElementById('hkr-sheet'); if (old) old.remove();
    var s = document.createElement('div'); s.id = 'hkr-sheet'; s.dir = document.documentElement.dir || 'rtl';
    if (typeof content === 'string') s.innerHTML = content; else s.appendChild(content);
    document.body.appendChild(s); document.body.classList.add('hkr-printing');
    var done = function () { document.body.classList.remove('hkr-printing'); s.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print();
  }

  function share(text, title, btn) {
    function ok() { if (!btn) return; var o = btn.textContent; btn.textContent = t.copied; setTimeout(function () { btn.textContent = o; }, 2000); }
    function copy() { (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(ok, function () { window.prompt('', text); }); }
    if (navigator.share) navigator.share({ title: title || document.title, text: text }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
    else copy();
  }

  function bar(host, o) {
    if (!host) return null;
    host.textContent = '';
    var box = document.createElement('div'); box.className = 'hkr-bar no-print';
    function used(how) { if (o.tool && window.toolUsed) window.toolUsed(o.tool, { how: 'result_' + how }); }
    function btn(label, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line btn-sm'; b.textContent = label; b.addEventListener('click', function () { fn(b); }); box.appendChild(b); }
    if (o.save && !o.sensitive) btn(t.save, function (b) { if (save(o.id, o.save())) { b.textContent = t.saved; setTimeout(function () { b.textContent = t.save; }, 2000); used('save'); } });
    if (o.text) btn(t.share, function (b) { share(o.text(), o.title, b); used('share'); });
    if (o.sheet) btn(t.print, function () { print(o.sheet()); used('print'); });
    if (o.save && !o.sensitive) { var n = document.createElement('p'); n.className = 'hkr-note'; n.textContent = t.note; box.appendChild(n); }
    host.appendChild(box);
    return box;
  }

  window.HKResult = { bar: bar, save: save, load: load, remove: remove, log: log, list: list, print: print, share: share, date: date };
})();
