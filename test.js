// Serverni soxta Telegram bilan sinaydi: npm test
const { spawn } = require('child_process'), http = require('http'), crypto = require('crypto'), assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const TOKEN = '123:sinov', PORT = 8799, TG = 8798, A = `http://127.0.0.1:${PORT}`;
const ch = [];
const h = (k, m) => crypto.createHmac('sha256', k).update(m);
const initData = (id, o = {}) => {
  const p = { auth_date: String(o.vaqt ?? Math.floor(Date.now() / 1000)), query_id: 'x', user: JSON.stringify({ id, first_name: 'Sinov' + id }) };
  const m = Object.keys(p).sort().map(k => `${k}=${p[k]}`).join('\n');
  p.hash = h(h('WebAppData', o.token ?? TOKEN).digest(), m).digest('hex');
  return new URLSearchParams(p).toString();
};
const sor = async (yol, id, d, o) => { const r = await fetch(A + '/api/' + yol, { method: d ? 'POST' : 'GET', headers: { Authorization: 'tma ' + initData(id, o) }, body: d && JSON.stringify(d) }); return [r.status, await r.json()]; };
const hook = async (up, s = h(TOKEN, 'webhook').digest('hex')) => (await fetch(A + '/webhook', { method: 'POST', headers: { 'X-Telegram-Bot-Api-Secret-Token': s }, body: JSON.stringify(up) })).status;
const msg = (id, n, text) => ({ message: { message_id: n, date: Math.floor(Date.now() / 1000), text, chat: { id, type: 'private' }, from: { id, first_name: 'S' } } });
const ovoz = (id, n, file_id, duration = 3) => { const m = msg(id, n); m.message.voice = { file_id, duration, mime_type: 'audio/ogg' }; return m; };
const bos = (id, data) => ({ callback_query: { id: 'c', data, from: { id }, message: { message_id: 1, chat: { id } } } });

(async () => {
  const stt = [];
  const s = http.createServer((q, r) => { let b = ''; q.on('data', x => b += x).on('end', () => {
    if (q.url.startsWith('/file/')) return r.end('AUDIO:' + q.url.split('/').pop());
    if (q.url === '/v1/speech-to-text') {
      stt.push([q.headers['xi-api-key'], b]);
      if (b.includes('AUDIO:buzuq')) { r.statusCode = 401; return r.end(JSON.stringify({ detail: { status: b.match(/AUDIO:buzuq-(\w+)/)?.[1], message: 'x' } })); }
      return r.end(JSON.stringify({ text: b.includes('AUDIO:jim') ? '' : b.includes('AUDIO:summasiz') ? 'Salom.' : "Obedga 35-ming so'm, taksiga 20 000 so'm berdim." }));
    }
    const d = JSON.parse(b || '{}'), usul = q.url.split('/').pop();
    ch.push([usul, d]); r.end(JSON.stringify({ ok: true, result: usul === 'getFile' ? { file_path: 'voice/' + d.file_id } : { username: 'sinov_bot' } }));
  }); }).listen(TG);
  const papka = fs.mkdtempSync(path.join(os.tmpdir(), 'chontak-'));
  const w = spawn('npx', ['wrangler', 'dev', '--port', PORT, '--persist-to', papka, '--var', 'BOT_TOKEN:' + TOKEN, '--var', `TELEGRAM_API:http://127.0.0.1:${TG}`, '--var', `OVOZ_API:http://127.0.0.1:${TG}`, '--var', 'ELEVENLABS_API_KEY:kalit'],
    { detached: true, env: { ...process.env, HTTPS_PROXY: '', HTTP_PROXY: '', https_proxy: '', http_proxy: '', WRANGLER_SEND_METRICS: 'false' } });
  let log = ''; w.stdout.on('data', x => log += x); w.stderr.on('data', x => log += x);
  let kod = 0;
  try {
    for (let i = 0; ; i++) { try { await fetch(A + '/tahlil.js'); break; } catch { if (i > 80) throw Error('server ochilmadi'); await new Promise(r => setTimeout(r, 250)); } }
    // ulash
    assert.deepEqual(await (await fetch(A + '/sozla')).json(), { bot: 'sinov_bot' });
    const soni = ch.length; await fetch(A + '/sozla'); assert.equal(ch.length, soni);
    assert.ok(ch.find(x => x[0] === 'setWebhook')[1].url.endsWith('/webhook'));
    // imzo
    assert.equal((await sor('men', 1, null, { token: 'boshqa' }))[0], 401);
    assert.equal((await sor('men', 1, null, { vaqt: 1000 }))[0], 401);
    assert.equal((await fetch(A + '/api/men')).status, 401);
    assert.equal(await hook(msg(1, 1, 'obed 35 ming'), 'xato'), 403);
    // bot
    assert.equal(await hook(msg(1, 1, '/start')), 200);
    await hook(msg(1, 2, 'obed 35 ming, taksi 20 ming')); await hook(msg(1, 2, 'obed 35 ming, taksi 20 ming'));
    let [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 2);
    assert.match(ch.at(-1)[1].text, /20 000 so'm/);
    // ikki odam bir-birini ko'rmaydi va o'zgartira olmaydi
    [, d] = await sor('men', 2); assert.equal(d.yozuvlar.length, 0);
    await hook(bos(2, 'o:tg2-0')); await sor('yozuv', 2, { 'tg2-0': { o: true } });
    [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 2);
    await hook(bos(1, 'o:tg2-0')); [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 1);
    await hook(bos(1, 'q:tg2-0')); [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 2);
    // ilova
    const y = { t: 'chiqim', s: 5000, k: 'bozor', i: 'Nok', d: '2026-12-30', v: 1, o: false };
    assert.equal((await sor('yozuv', 2, { a1: y }))[0], 200);
    for (const x of [{ ...y, s: -5 }, { ...y, s: 1.5 }, { ...y, k: 'toString' }, { ...y, d: 'x' }, { ...y, i: 'a'.repeat(99) }]) assert.equal((await sor('yozuv', 2, { a2: x }))[0], 400);
    assert.equal((await sor('sozlama', 2, { ism: 'Aziza', rasm: 'javascript:1', fon: 'oq' }))[0], 400);
    assert.equal((await sor('sozlama', 2, { ism: 'Aziza', rasm: '', fon: 'oq' }))[0], 200);
    await sor('lugat', 2, { zzfoo: 'sovga' }); await hook(msg(2, 5, 'zzfoo 9 ming'));
    [, d] = await sor('men', 2); assert.equal(d.sozlama.ism, 'Aziza'); assert.equal(d.yozuvlar.find(x => x.id === 'tg5-0').k, 'sovga');
    await hook(msg(2, 6, '/oy')); assert.match(ch.at(-1)[1].text, /Chiqim: /);
    // hammasini o'chirish faqat o'ziniki
    await hook(bos(2, 'hammasi')); [, d] = await sor('men', 2); assert.deepEqual(d, { sozlama: {}, lugat: {}, yozuvlar: [] });
    [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 2);
    // ovozli xabar
    await hook(ovoz(3, 20, 'yaxshi')); [, d] = await sor('men', 3);
    assert.deepEqual(d.yozuvlar.map(x => [x.s, x.k]).sort(), [[20000, 'transport'], [35000, 'ovqat']]);
    assert.equal(stt[0][0], 'kalit'); for (const x of ['scribe_v3', 'uzb', 'AUDIO:yaxshi']) assert.ok(stt[0][1].includes(x), x);
    const oxirgi = () => ch.at(-1)[1].text;
    await hook(ovoz(3, 21, 'jim')); assert.match(oxirgi(), /eshitilmadi/);
    await hook(ovoz(3, 22, 'summasiz')); assert.match(oxirgi(), /Summani topa olmadim/);
    for (const [q, m] of [['missing_permissions', /ruxsati yo'q/], ['invalid_api_key', /noto'g'ri/], ['detected_unusual_activity', /bepul hisobni/], ['quota_exceeded', /limit tugagan/], ['', /noma'lum \[401\]/]]) {
      await hook(ovoz(3, 23, 'buzuq-' + q)); assert.match(oxirgi(), m);
    }
    const k = stt.length; await hook(ovoz(3, 24, 'yaxshi', 61)); assert.match(oxirgi(), /60 soniyadan/); assert.equal(stt.length, k);
    for (let i = 0; i < 33; i++) await hook(ovoz(3, 30 + i, 'jim'));
    assert.match(oxirgi(), /40 tagacha/); assert.equal(stt.length, 40);
    [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 2);
    if (process.env.EKRAN) await require(process.env.EKRAN)({ A, initData, sor });
    console.log('Hamma sinovdan o\'tdi');
  } catch (e) { kod = 1; console.error(e, '\n', log.slice(-1500)); }
  process.kill(-w.pid); s.close(); s.closeAllConnections(); process.exit(kod);
})();
