/* משער הכשרות: ממלא בכלי את מה שכתבו (?q=) */
(function () {
  var q = new URLSearchParams(location.search).get('q'), i = q && document.querySelector('.g49 input[type="search"], .g49 input.g49-in');
  if (!i) return;
  i.value = q.slice(0, 80);
  i.dispatchEvent(new Event('input', { bubbles: true }));
  i.scrollIntoView({ block: 'center' });
})();
