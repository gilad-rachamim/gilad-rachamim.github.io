// דף הגימטריה באנגלית (/kodesh/gimatria/en/): מקלדת עברית על המסך, לחיצה על מילה בטבלאות, וערך אותיות אנגליות (A=1 … Z=26).
// רץ לפני assets/kodesh-gimatria.js (המנוע המשותף); מדבר איתו רק דרך שדה gm-t ואירוע input.
(function () {
  'use strict';
  var L = window.GM_L || (window.GM_L = {});
  // הדף בצרפתית (/kodesh/gimatria/fr/): הטקסטים של המנוע המשותף.   = רווח קשיח לפני סימני פיסוק.
  var FR = L.lang === 'fr';
  if (FR) L.tx = {
    head: function (cnt, n, k) {
      return cnt ? cnt + (cnt === '1' ? ' mot ou suite de mots' : ' mots et suites de mots') + ' de valeur ' + n + (k ? ' ; ' + k + ' affichés, des plus courts aux plus longs :' : ' :')
        : 'Aucun mot ni suite de mots trouvé avec la valeur ' + n + '.';
    },
    loading: 'Chargement d’autres mots et expressions de tout le Tanakh…',
    fail: 'Le texte du Tanakh n’a pas pu être chargé (pas de connexion ?) : seule la courte liste de mots est affichée.',
    small: function (n) { return 'Une petite valeur comme ' + n + ' a peu de correspondances dans le Tanakh, la liste est donc courte.'; },
    more: function (k) { return 'Afficher ' + k + ' de plus'; },
    skipped: function (c, f) {
      return (c === 1 ? f + ' caractère ignoré, qui n’est pas une lettre hébraïque' : f + ' caractères ignorés, qui ne sont pas des lettres hébraïques') +
        ' (lettres latines ou chiffres). La gematria hébraïque compte seulement les lettres hébraïques : utilisez le clavier hébreu sous la case.';
    },
    noHe: 'Pas encore de lettres hébraïques',
    empty: 'Tapez un mot, un prénom ou un verset en hébreu',
    label: function (name) { return 'Gematria (' + name.toLowerCase() + ')'; },
    count: function (w, fw, fl) { return fw + (w === 1 ? ' mot' : ' mots') + ' · ' + fl + (fl === '1' ? ' lettre' : ' lettres'); },
    andMore: function (n) { return 'Et ' + n + ' autre(s) mot(s). Le total ci-dessus les compte tous.'; },
    copyHead: '\nGematria (',
    colon: ') : ',
    copyStd: '\nValeur standard : ',
    whole: 'Tapez un nombre entier, par exemple 26.',
    inHeb: ' en lettres hébraïques : ',
    copied: 'Copié ✓',
    wipe: 'Supprimer ce que cet outil a enregistré sur votre appareil ? Cette action est définitive.'
  };
  function box() { return document.getElementById('gm-t'); }
  function push(t) {
    var ta = box(); if (!ta) return;
    ta.value = t; ta.dispatchEvent(new Event('input', { bubbles: true }));
  }
  // ערך באותיות אנגליות – שורה נפרדת, רק כשהוקלדו אותיות לטיניות
  L.onText = function (t) {
    var el = document.getElementById('gx-enl'); if (!el) return;
    var s = 0, n = 0, m = (FR ? String(t || '').normalize('NFD') : String(t || '')).toUpperCase().match(/[A-Z]/g) || [];
    m.forEach(function (c) { s += c.charCodeAt(0) - 64; n++; });
    if (!n) { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false;
    el.textContent = FR ? 'Lettres latines (A = 1 … Z = 26) : ' + s + '. La gematria est un système hébraïque : pour la valeur traditionnelle, écrivez le mot en hébreu avec le clavier ci-dessus.' : 'English letters (A = 1 … Z = 26): ' + s + '. Gematria is a Hebrew system – for the traditional value, write the word in Hebrew with the keyboard above.';
  };
  document.addEventListener('click', function (e) {
    var k = e.target.closest('#gx-kb button[data-k]');
    if (k) {
      var ta = box(); if (!ta) return;
      var c = k.getAttribute('data-k'), v = ta.value;
      var a = typeof ta.selectionStart === 'number' && document.activeElement === ta ? ta.selectionStart : v.length;
      var b = typeof ta.selectionEnd === 'number' && document.activeElement === ta ? ta.selectionEnd : v.length;
      if (c === 'bk') { if (a === b && a > 0) a--; ta.value = v.slice(0, a) + v.slice(b); }
      else { ta.value = v.slice(0, a) + c + v.slice(b); a += c.length; }
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    var w = e.target.closest('.gx-try[data-w]');
    if (w) {
      push(w.getAttribute('data-w'));
      var ta2 = box(); if (ta2) ta2.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
})();
