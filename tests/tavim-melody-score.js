'use strict';
// מבחן ב' (מנגינות ידועות): node tests/tavim-melody-score.js <yonatan|twinkle|simcha> <קובץ wav 16k מונו 16bit>
// כללים ב-tests/tavim-gilad-protocol.md. לא לשנות אחרי שהתקבלו הקלטות.
var fs = require('fs'), E = require('../assets/tavim-engine.js');
var TUNES = {
  yonatan: [67, 64, 64, 65, 62, 62, 60, 62, 64, 65, 67, 67, 67],
  twinkle: [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60],
  simcha: [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62]
};
var ref = TUNES[process.argv[2]], b = fs.readFileSync(process.argv[3]), o = 12, data;
while (o + 8 <= b.length) { var n = b.readUInt32LE(o + 4); if (b.toString('ascii', o, o + 4) === 'data') data = b.subarray(o + 8, o + 8 + n); o += 8 + n + (n & 1); }
var x = new Float32Array(data.length >> 1);
for (var i = 0; i < x.length; i++) x[i] = data.readInt16LE(i * 2) / 32768;
var est = E.transcribe(x, 16000).map(function (n) { return n.midi; });
// יישור רצפים (מרחק עריכה) תחת טרנספוזיציה אחת לכל ההקלטה
var best = null;
for (var t = -36; t <= 36; t++) {
  var D = [], r, c;
  for (r = 0; r <= ref.length; r++) { D.push([]); for (c = 0; c <= est.length; c++) D[r].push(!r ? c : !c ? r : Math.min(D[r - 1][c - 1] + (ref[r - 1] + t === est[c - 1] ? 0 : 1), D[r - 1][c] + 1, D[r][c - 1] + 1)); }
  var ok = 0, m = 0, miss = 0, extra = 0;
  for (r = ref.length, c = est.length; r || c;) {
    if (r && c && D[r][c] === D[r - 1][c - 1] + (ref[r - 1] + t === est[c - 1] ? 0 : 1)) { m++; if (ref[r - 1] + t === est[c - 1]) ok++; r--; c--; }
    else if (r && D[r][c] === D[r - 1][c] + 1) { miss++; r--; }
    else { extra++; c--; }
  }
  var d = D[ref.length][est.length];
  if (!best || d < best.d || (d === best.d && ok > best.ok)) best = { d: d, t: t, ok: ok, m: m, miss: miss, extra: extra };
}
console.log(JSON.stringify({ ref: ref.length, got: est.length, ok: best.ok, matched: best.m, missing: best.miss, extra: best.extra, transpose: best.t, est: est }));
