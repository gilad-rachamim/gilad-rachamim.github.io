// כפתור "תמלל" – חלק הדף (MAIN world). רץ בתוך הדף של ווטסאפ: מוצא את ההודעה לפי המזהה שלה ומוריד את ההקלטה בלי להשמיע אותה.
(function () {
  if (window.__watPage) return;
  window.__watPage = true;
  const byShort = new Map();
  let built = 0;

  function collection() { return window.require('WAWebCollections').Msg; }

  function find(id) {
    const Msg = collection();
    let m = null;
    try { m = Msg.get(id); } catch (e) {}
    if (m) return m;
    if (byShort.has(id)) return byShort.get(id); if (Date.now() - built < 2000) return null; built = Date.now();
    const all = Msg.getModelsArray ? Msg.getModelsArray() : Msg.models;
    for (const x of all) if (x.id && x.id.id) byShort.set(x.id.id, x);
    return byShort.get(id) || null;
  }

  const isAudio = m => !!m && (m.type === 'ptt' || m.type === 'audio');

  function b64(buf) {
    const b = new Uint8Array(buf);
    let s = '';
    for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
    return btoa(s);
  }

  async function download(id) {
    const m = find(id);
    if (!isAudio(m)) throw new Error('notfound');
    if (m.mediaData && m.mediaData.mediaStage !== 'RESOLVED') {
      await m.downloadMedia({ downloadEvenIfExpensive: true, rmrReason: 1 });
    }
    const stage = String((m.mediaData && m.mediaData.mediaStage) || '');
    if (stage.includes('ERROR') || stage === 'FETCHING') throw new Error('expired');
    const qpl = { addAnnotations() { return this; }, addPoint() { return this; } };
    const data = await window.require('WAWebDownloadManager').downloadManager.downloadAndMaybeDecrypt({
      directPath: m.directPath, encFilehash: m.encFilehash, filehash: m.filehash,
      mediaKey: m.mediaKey, mediaKeyTimestamp: m.mediaKeyTimestamp, type: m.type, mimetype: m.mimetype,
      signal: new AbortController().signal, downloadQpl: qpl
    });
    return { b64: b64(data), sec: Number(m.duration) || 0 };
  }

  window.addEventListener('message', async e => {
    const d = e.data;
    if (e.source !== window || !d || d.from !== 'wat-content') return;
    const reply = o => window.postMessage(Object.assign({ from: 'wat-page', req: d.req }, o), location.origin);
    try {
      if (d.cmd === 'which') reply({ ids: d.ids.filter(id => isAudio(find(id))) });
      else if (d.cmd === 'get') reply(await download(d.id));
    } catch (err) {
      reply({ error: String((err && err.message) || err).slice(0, 200) });
    }
  });
})();
