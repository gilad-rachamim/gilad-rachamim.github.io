// בדיקת מהירות אינטרנט (/kelim/machshev/mehirut-internet/) – הורדה, העלאה, פינג וג'יטר.
// המנוע: @cloudflare/speedtest (קוד פתוח, MIT) מתוך assets/vendor/cf-speedtest, נטען רק בלחיצה.
// המדידה מול שרת המהירות הציבורי של Cloudflare (speed.cloudflare.com); התוצאות לא נשלחות לשום מקום
// (logAimApiUrl: null) ונשמרות רק במכשיר (היסטוריה ב-localStorage). כתובת ה-IP והמדינה – מ-cdn-cgi/trace של אותו שרת.
// מדידה: window.toolUsed – start / finish / share / clear, פעם אחת לכל פעולה בביקור.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('mi-go')) return;
  var KEY = 'kelim-machshev-mehirut';
  var LIB = '/assets/vendor/cf-speedtest/speedtest-1.17.0.mjs';
  var COLO = { TLV: 'Tel Aviv', HFA: 'Haifa', FRA: 'Frankfurt', AMS: 'Amsterdã', LHR: 'Londres', CDG: 'Paris', MRS: 'Marselha', MXP: 'Milão',
    VIE: 'Viena', ATH: 'Atenas', SOF: 'Sófia', OTP: 'Bucareste', IST: 'Istambul', LCA: 'Larnaca', AMM: 'Amã', CAI: 'Cairo', DXB: 'Dubai',
    EWR: 'Nova Jersey', JFK: 'Nova York', IAD: 'Washington', LAX: 'Los Angeles', BUD: 'Budapeste', WAW: 'Varsóvia', PRG: 'Praga', MAD: 'Madri', ZRH: 'Zurique' };
  var busy = false, done = {}, last = null, info = null;
  function used(x) { if (done[x]) return; done[x] = 1; if (window.toolUsed) window.toolUsed(document.body.getAttribute('data-tool') || 'machshev_mehirut', { action: x }); }
  function mbps(bps) { return bps / 1e6; }
  function fmt(v) { return v == null || isNaN(v) ? '–' : v >= 100 ? Math.round(v).toString() : v >= 10 ? v.toFixed(1) : v.toFixed(2); }
  function ms(v) { return v == null || isNaN(v) ? '–' : Math.round(v).toString(); }
  function set(id, v) { $(id).textContent = v; }
  function stage(t) { $('mi-stage').textContent = t; }
  function hist() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function verdict(s) {
    var d = mbps(s.download || 0), u = mbps(s.upload || 0), p = s.latency || 0, out = [];
    function row(okk, t) { out.push((okk ? '✅ ' : '⚠️ ') + t); }
    row(d >= 25, d >= 25 ? 'Streaming em 4K (Netflix, YouTube): sem problema' : 'O streaming em 4K precisa de cerca de 25 megabits; aqui convém escolher HD');
    row(d >= 5, d >= 5 ? 'Vídeo em HD e videochamadas: tudo bem' : 'Velocidade baixa: o vídeo em HD pode travar');
    row(u >= 3, u >= 3 ? 'Zoom e videochamadas: o envio também dá conta de compartilhar a câmera' : 'Envio baixo: no Zoom, a imagem da sua câmera pode congelar');
    row(p > 0 && p < 60, p > 0 && p < 60 ? 'Jogos online: o ping é bom' : 'Ping alto: você notará atraso nos jogos online');
    return out;
  }
  function render(s) {
    set('mi-down', fmt(mbps(s.download))); set('mi-up', fmt(mbps(s.upload)));
    set('mi-ping', ms(s.latency)); set('mi-jit', ms(s.jitter));
    set('mi-mbs', s.download ? 'aprox. ' + fmt(mbps(s.download) / 8) + ' megabytes por segundo' : '');
  }
  function renderHist() {
    var h = hist(), ul = $('mi-hist');
    ul.textContent = '';
    $('mi-hist-box').hidden = !h.length;
    h.slice(0, 8).forEach(function (r) {
      var li = document.createElement('li');
      li.textContent = new Date(r.t).toLocaleString('es-419', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) +
        ' · ⬇️ ' + fmt(r.d) + ' · ⬆️ ' + fmt(r.u) + ' · ping ' + ms(r.p) + (r.n ? ' · ' + r.n : '');
      ul.appendChild(li);
    });
  }
  function trace() {
    return fetch('https://speed.cloudflare.com/cdn-cgi/trace', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) {
      var o = {}; t.split('\n').forEach(function (l) { var i = l.indexOf('='); if (i > 0) o[l.slice(0, i)] = l.slice(i + 1); });
      return o;
    }).catch(function () { return {}; });
  }
  function showInfo(o) {
    if (!o || !o.ip) return;
    info = o;
    var where = COLO[o.colo] || o.colo || '';
    set('mi-ip', o.ip);
    set('mi-srv', where ? 'Servidor de teste: ' + where + (o.loc ? ' · Seu país pela conexão: ' + (o.loc === 'IL' ? 'Israel' : o.loc) : '') : '');
  }
  // watchdog: 30 שניות בלי התקדמות (ספרייה או שרת תקועים/חסומים) = כשל, ולא המתנה בלי סוף
  var wd = 0, run = 0, engine = null;
  function arm() {
    clearTimeout(wd);
    wd = setTimeout(function () {
      try { if (engine) engine.pause(); } catch (e) {}
      finish(null, 0);
    }, 30000);
  }
  function finish(s, bytes) {
    clearTimeout(wd); run++; engine = null;
    busy = false;
    $('mi-go').disabled = false; $('mi-go').textContent = '🔁 Testar de novo';
    $('mi-prog').hidden = true;
    if (!s || !s.download) { stage('O teste falhou. Verifique se você está conectado à internet e tente novamente.'); return; }
    render(s); last = s; used('finish');
    stage('Teste concluído. Dados consumidos pelo teste: aprox.' + Math.max(1, Math.round(bytes / 1e6)) + ' megabytes.');
    var ul = $('mi-verdict'); ul.textContent = '';
    verdict(s).forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    $('mi-box').hidden = false;
    var h = hist();
    h.unshift({ t: Date.now(), d: +mbps(s.download).toFixed(2), u: +mbps(s.upload || 0).toFixed(2), p: Math.round(s.latency || 0), n: ($('mi-name').value || '').slice(0, 30) });
    try { localStorage.setItem(KEY, JSON.stringify(h.slice(0, 20))); } catch (e) {}
    renderHist();
  }
  function start() {
    if (busy) return;
    busy = true; used('start');
    $('mi-go').disabled = true; $('mi-go').textContent = '⏳ Testando...';
    $('mi-box').hidden = true; $('mi-prog').hidden = false; $('mi-prog').removeAttribute('value');
    ['mi-down', 'mi-up', 'mi-ping', 'mi-jit'].forEach(function (id) { set(id, '…'); }); set('mi-mbs', '');
    stage('Conectando ao servidor de teste...');
    var mine = run;
    arm();
    trace().then(showInfo);
    import(LIB).then(function (m) {
      if (mine !== run) return;
      var SpeedTest = m.default;
      var t = new SpeedTest({ autoStart: false, logAimApiUrl: null, logMeasurementApiUrl: null, abortTestDuration: 60000 });
      var phase = { latency: 'Medindo o ping (tempo de resposta)...', download: 'Medindo a velocidade de download...', upload: 'Medindo a velocidade de upload...' };
      engine = t;
      t.onResultsChange = function (ev) {
        if (mine !== run) return;
        arm();
        var r = t.results, s = {};
        try { s.download = r.getDownloadBandwidth(); } catch (e) {}
        try { s.upload = r.getUploadBandwidth(); } catch (e) {}
        try { s.latency = r.getUnloadedLatency(); } catch (e) {}
        try { s.jitter = r.getUnloadedJitter(); } catch (e) {}
        if (s.download) set('mi-down', fmt(mbps(s.download)));
        if (s.upload) set('mi-up', fmt(mbps(s.upload)));
        if (s.latency) set('mi-ping', ms(s.latency));
        if (s.jitter != null && !isNaN(s.jitter)) set('mi-jit', ms(s.jitter));
        if (ev && phase[ev.type]) stage(phase[ev.type]);
      };
      t.onFinish = function (res) {
        if (mine !== run) return;
        var s = res.getSummary(), bytes = 0;
        try {
          res.getDownloadBandwidthPoints().concat(res.getUploadBandwidthPoints()).forEach(function (p) { bytes += p.bytes || 0; });
        } catch (e) {}
        finish(s, bytes);
      };
      t.onError = function (e) { if (window.console) console.warn('speedtest:', e); };
      t.play();
    }).catch(function () { if (mine === run) finish(null, 0); });
  }
  $('mi-go').addEventListener('click', start);
  $('mi-share').addEventListener('click', function () {
    if (!last) return; used('share');
    var t = 'Testei minha conexão com a internet: download ' + fmt(mbps(last.download)) + ' megabits, upload ' + fmt(mbps(last.upload)) + ' megabits, ping ' + ms(last.latency) +
      ' ms. Teste a sua grátis: https://hakelim.com/kelim/machshev/mehirut-internet/pt/';
    if (navigator.share) navigator.share({ text: t }).catch(function () {});
    else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  $('mi-clear').addEventListener('click', function () { used('clear'); try { localStorage.removeItem(KEY); } catch (e) {} renderHist(); });
  renderHist();
})();
