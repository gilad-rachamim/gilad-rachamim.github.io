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
  var COLO = { TLV: 'Тель-Авив', HFA: 'Хайфа', FRA: 'Франкфурт', AMS: 'Амстердам', LHR: 'Лондон', CDG: 'Париж', MRS: 'Марсель', MXP: 'Милан',
    VIE: 'Вена', ATH: 'Афины', SOF: 'София', OTP: 'Бухарест', IST: 'Стамбул', LCA: 'Ларнака', AMM: 'Амман', CAI: 'Каир', DXB: 'Дубай',
    EWR: 'Нью-Джерси', JFK: 'Нью-Йорк', IAD: 'Вашингтон', LAX: 'Лос-Анджелес', BUD: 'Будапешт', WAW: 'Варшава', PRG: 'Прага', MAD: 'Мадрид', ZRH: 'Цюрих' };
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
    row(d >= 25, d >= 25 ? 'Стриминг в 4K (Netflix, YouTube): без проблем' : 'Для стриминга в 4K нужно около 25 мегабит; здесь лучше HD');
    row(d >= 5, d >= 5 ? 'Видео в HD и видеозвонки: всё в порядке' : 'Низкая скорость: видео в HD может зависать');
    row(u >= 3, u >= 3 ? 'Zoom и видеозвонки: отдачи хватает и для включённой камеры' : 'Низкая отдача: с камерой в Zoom ваше изображение может зависать');
    row(p > 0 && p < 60, p > 0 && p < 60 ? 'Сетевые игры: пинг хороший' : 'Высокий пинг: в сетевых играх будет заметна задержка');
    return out;
  }
  function render(s) {
    set('mi-down', fmt(mbps(s.download))); set('mi-up', fmt(mbps(s.upload)));
    set('mi-ping', ms(s.latency)); set('mi-jit', ms(s.jitter));
    set('mi-mbs', s.download ? 'примерно ' + fmt(mbps(s.download) / 8) + ' мегабайт в секунду' : '');
  }
  function renderHist() {
    var h = hist(), ul = $('mi-hist');
    ul.textContent = '';
    $('mi-hist-box').hidden = !h.length;
    h.slice(0, 8).forEach(function (r) {
      var li = document.createElement('li');
      li.textContent = new Date(r.t).toLocaleString('ru-RU', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) +
        ' · ⬇️ ' + fmt(r.d) + ' · ⬆️ ' + fmt(r.u) + ' · пинг ' + ms(r.p) + (r.n ? ' · ' + r.n : '');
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
    set('mi-srv', where ? 'Тестовый сервер: ' + where + (o.loc ? ' · Ваша страна по подключению: ' + (o.loc === 'IL' ? 'Израиль' : o.loc) : '') : '');
  }
  function finish(s, bytes) {
    busy = false;
    $('mi-go').disabled = false; $('mi-go').textContent = '🔁 Проверить снова';
    $('mi-prog').hidden = true;
    if (!s || !s.download) { stage('Проверка не удалась: убедитесь, что интернет подключён, и попробуйте ещё раз.'); return; }
    render(s); last = s; used('finish');
    stage('Проверка завершена. Расход трафика на проверку: около ' + Math.max(1, Math.round(bytes / 1e6)) + ' МБ.');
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
    $('mi-go').disabled = true; $('mi-go').textContent = '⏳ Проверяем...';
    $('mi-box').hidden = true; $('mi-prog').hidden = false; $('mi-prog').removeAttribute('value');
    ['mi-down', 'mi-up', 'mi-ping', 'mi-jit'].forEach(function (id) { set(id, '…'); }); set('mi-mbs', '');
    stage('Подключаемся к тестовому серверу...');
    trace().then(showInfo);
    import(LIB).then(function (m) {
      var SpeedTest = m.default;
      var t = new SpeedTest({ autoStart: false, logAimApiUrl: null, logMeasurementApiUrl: null, abortTestDuration: 60000 });
      var phase = { latency: 'Измеряем пинг (время отклика)...', download: 'Измеряем скорость загрузки...', upload: 'Измеряем скорость отдачи...' };
      t.onResultsChange = function (ev) {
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
        var s = res.getSummary(), bytes = 0;
        try {
          res.getDownloadBandwidthPoints().concat(res.getUploadBandwidthPoints()).forEach(function (p) { bytes += p.bytes || 0; });
        } catch (e) {}
        finish(s, bytes);
      };
      t.onError = function (e) { if (window.console) console.warn('speedtest:', e); };
      t.play();
    }).catch(function () { finish(null, 0); });
  }
  $('mi-go').addEventListener('click', start);
  $('mi-share').addEventListener('click', function () {
    if (!last) return; used('share');
    var t = 'Результат проверки интернета: загрузка ' + fmt(mbps(last.download)) + ' Мбит/с, отдача ' + fmt(mbps(last.upload)) + ' Мбит/с, пинг ' + ms(last.latency) +
      ' мс. Проверьте и у себя, бесплатно: https://hakelim.com/kelim/machshev/mehirut-internet/ru/';
    if (navigator.share) navigator.share({ text: t }).catch(function () {});
    else window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  $('mi-clear').addEventListener('click', function () { used('clear'); try { localStorage.removeItem(KEY); } catch (e) {} renderHist(); });
  renderHist();
})();
