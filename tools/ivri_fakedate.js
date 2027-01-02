// טעינה מוקדמת (node -r): "היום" של המחוללים = IVRI_TODAY. משמש את tools/ivri_refresh.py.
const R = Date, T = R.parse(process.env.IVRI_TODAY + 'T12:00:00');
global.Date = class extends R {
  constructor(...a) { if (a.length) super(...a); else super(T); }
  static now() { return T; }
};
