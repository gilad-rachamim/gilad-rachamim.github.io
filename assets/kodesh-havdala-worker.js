// SPDX-License-Identifier: GPL-3.0-or-later
/* צאת השבת לפי עיר: רץ ב-Worker כדי שספריית hebcal לא תחסום את הדף. אותו חישוב כמו בדף כניסת השבת. */
importScripts("/assets/vendor/hebcal-bundle/hebcal-core-6.14.7.min.js");
function up(d) { return new Date(Math.ceil(d.getTime() / 60000) * 60000); }
onmessage = function (e) {
  var d = e.data, H = hebcal, now = new Date(d.now);
  var gl = new H.GeoLocation("", d.lat, d.lon, 0, "Asia/Jerusalem");
  var sat = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  sat.setDate(sat.getDate() + ((6 - sat.getDay() + 7) % 7));
  var tz = up(new H.Zmanim(gl, sat, false).tzeit(8.5));
  if (sat.getDay() === 6 && now > tz) {
    sat.setDate(sat.getDate() + 7);
    tz = up(new H.Zmanim(gl, sat, false).tzeit(8.5));
  }
  postMessage({ id: d.id, tz: isNaN(tz) ? 0 : tz.getTime(), sat: sat.getTime() });
};
