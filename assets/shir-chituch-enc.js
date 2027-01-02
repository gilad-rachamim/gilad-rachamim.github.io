/* חיתוך שיר – קידוד הקטע ל-MP3 ברקע (Web Worker), כדי שהדף לא ייתקע.
   מקבל: {l: Float32Array buffer, r: Float32Array buffer או null, sr, kbps}. שולח: {p: 0..1} בזמן הקידוד, ובסוף {blob} או {error}. */
importScripts('/assets/vendor/lamejs/lame.min.js');
self.onmessage = function (e) {
  var d = e.data;
  try {
    var L = new Float32Array(d.l), R = d.r ? new Float32Array(d.r) : null, ch = R ? 2 : 1;
    var enc = new self.lamejs.Mp3Encoder(ch, d.sr, d.kbps || 192), out = [], B = 1152, n = L.length;
    var li = new Int16Array(B), ri = new Int16Array(B), last = 0;
    function to16(src, dst, off, len) {
      for (var k = 0; k < len; k++) { var v = src[off + k]; v = v < -1 ? -1 : v > 1 ? 1 : v; dst[k] = v < 0 ? v * 0x8000 : v * 0x7FFF; }
    }
    for (var i = 0; i < n; i += B) {
      var len = Math.min(B, n - i), lb = len === B ? li : new Int16Array(len), rb = len === B ? ri : new Int16Array(len);
      to16(L, lb, i, len);
      if (R) to16(R, rb, i, len);
      var b = R ? enc.encodeBuffer(lb, rb) : enc.encodeBuffer(lb);
      if (b.length) out.push(new Uint8Array(b));
      if (i - last > d.sr * 2) { last = i; self.postMessage({ p: i / n }); }
    }
    var f = enc.flush();
    if (f.length) out.push(new Uint8Array(f));
    self.postMessage({ p: 1, blob: new Blob(out, { type: 'audio/mpeg' }) });
  } catch (err) {
    self.postMessage({ error: String(err && err.message || err) });
  }
};
