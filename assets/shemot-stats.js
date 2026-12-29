// מונה חי של "שמות לתפילה": כמה שמות רשומים בכל המיזם וכמה פרקי תהילים נקראו
(function () {
  'use strict';
  var boxes = document.querySelectorAll('[data-shemot-stats]');
  if (!boxes.length || !window.fetch) return;
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:8788' : 'https://kodesh-tehillim.gilad4049.workers.dev';
  fetch(API + '/stats').then(function (r) { return r.json(); }).then(function (d) {
    var parts = [];
    if (d.names) parts.push(d.names === 1 ? 'שם אחד רשום לתפילה' : d.names + ' שמות רשומים לתפילה');
    if (d.read) parts.push(d.read === 1 ? 'פרק תהילים אחד נקרא' : d.read + ' פרקי תהילים נקראו');
    if (d.books) parts.push(d.books === 1 ? 'ספר אחד הושלם' : d.books + ' ספרים הושלמו');
    if (!parts.length) return;
    boxes.forEach(function (b) { b.textContent = parts.join(' · '); b.hidden = false; });
  }).catch(function () {});
})();
