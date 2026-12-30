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
  const w = spawn('npx', ['wrangler', 'dev', '--test-scheduled', '--port', PORT, '--persist-to', papka, '--var', 'BOT_TOKEN:' + TOKEN, '--var', `TELEGRAM_API:http://127.0.0.1:${TG}`, '--var', `OVOZ_API:http://127.0.0.1:${TG}`, '--var', 'ELEVENLABS_API_KEY:kalit'],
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
    await hook(bos(2, 'hammasi')); [, d] = await sor('men', 2); assert.deepEqual(d, { sozlama: {}, lugat: {}, yozuvlar: [], qarzlar: [], til: 'uz' });
    [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 2);
    // ovozli xabar
    await hook(ovoz(3, 20, 'yaxshi')); [, d] = await sor('men', 3);
    assert.deepEqual(d.yozuvlar.map(x => [x.s, x.k]).sort(), [[20000, 'transport'], [35000, 'ovqat']]);
    assert.equal(stt[0][0], 'kalit'); for (const x of ['scribe_v3', 'uzb', 'AUDIO:yaxshi']) assert.ok(stt[0][1].includes(x), x);
    const oxirgiXabar = () => ch.filter(x => x[0] === 'sendMessage').at(-1)[1].text;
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
    // qarzlar
    const Q = async (id = 5) => (await sor('men', id))[1], tugmalar = () => JSON.stringify(ch.filter(x => x[0] === 'sendMessage').at(-1)[1].reply_markup), kunQ = n => new Date(Date.now() + 5 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
    const balans = m => m.yozuvlar.reduce((a, y) => a + (y.t === 'kirim' ? y.s : -y.s), 0);
    await hook(msg(5, 100, 'Olimga 500 ming qarz berdim, ertagacha')); await hook(msg(5, 100, 'Olimga 500 ming qarz berdim, ertagacha'));
    d = await Q(); assert.equal(d.qarzlar.length, 1); assert.equal(d.qarzlar[0].m, kunQ(1)); assert.equal(balans(d), -500000);
    assert.match(oxirgi(), /Sizga qarz: Olim\n500 000 so'm\nMuddat: .*ertaga/);
    await hook(msg(5, 101, 'Olim 200 ming qaytardi')); await hook(msg(5, 101, 'Olim 200 ming qaytardi'));
    d = await Q(); assert.equal(d.qarzlar[0].r, 300000); assert.equal(balans(d), -300000); assert.match(oxirgi(), /Qoldi: 300 000/);
    await hook(bos(5, 'o:tg101-0-0')); assert.equal((await Q()).qarzlar[0].r, 500000);
    await hook(bos(5, 'q:tg101-0-0')); assert.equal((await Q()).qarzlar[0].r, 300000);
    await hook(msg(5, 102, 'Olim 900 ming qarzini qaytardi')); assert.match(oxirgi(), /qoldig'i 300 000/); assert.equal((await Q()).qarzlar[0].r, 300000);
    await hook(msg(5, 103, 'Vali 10 ming qarzini qaytardi')); assert.match(oxirgi(), /topilmadi/);
    await hook(msg(5, 104, 'obed 35 ming, Anvardan 1 mln qarz oldim')); await hook(msg(5, 105, 'Hasan menga 70 ming qarzdor'));
    d = await Q(); assert.equal(d.qarzlar.length, 3); assert.equal(balans(d), 665000);
    await hook(msg(5, 106, '/qarz')); assert.match(oxirgi(), /Sizga qaytarishadi: 370 000 so'm[\s\S]*Siz qaytarasiz: 1 000 000/); assert.ok(tugmalar().includes('qk:tg100-0'));
    await hook(msg(5, 107, 'qarzlarim')); assert.match(oxirgi(), /🤝 Qarzlar/);
    await hook(bos(5, 'qk:tg100-0')); assert.match(oxirgiXabar(), /Qoldi: 300 000 so'm \(jami 500 000/);
    // begona odam tegolmaydi
    for (const a of ['qy', 'qo', 'qm']) await hook(bos(6, a + ':tg100-0')); await hook(bos(6, 'qd:tg100-0:7')); await sor('qarz', 6, { amal: 'yop', id: 'tg100-0' }); await sor('qarz', 6, { amal: 'ochir', id: 'tg100-0' });
    d = await Q(); assert.equal(d.qarzlar.find(q => q.ism === 'Olim').r, 300000); assert.equal(d.qarzlar[0].m, kunQ(1)); assert.equal((await Q(6)).qarzlar.length, 0);
    // eslatma: faqat bir marta
    await hook(bos(5, 'qd:tg104-1:1'));
    const esl = async () => { const n = ch.length, j = await fetch(A + '/__scheduled?cron=*+*+*+*+*'); assert.equal(j.status, 200); await new Promise(r => setTimeout(r, 300)); return ch.slice(n).filter(x => /^🔔/.test(x[1].text)); };
    let e = await esl(); assert.equal(e.length, 1); assert.equal(e[0][1].chat_id, 5); assert.match(e[0][1].text, /Ertaga: Olim sizga 300 000[\s\S]*Ertaga: siz 1 000 000 so'm qaytarasiz \(Anvar\)/); assert.equal((await esl()).length, 0);
    // yopish ikki marta bosilsa ham bitta to'lov
    await Promise.all([hook(bos(5, 'qy:tg100-0')), hook(bos(5, 'qy:tg100-0'))]); d = await Q(); assert.equal(d.qarzlar.length, 2); assert.equal(balans(d), 965000);
    await hook(bos(5, 'o:y1-tg100-0')); assert.equal((await Q()).qarzlar.length, 3); await hook(bos(5, 'qy:tg100-0')); assert.equal((await Q()).qarzlar.length, 2);
    await hook(bos(5, 'qo:tg104-1')); d = await Q(); assert.equal(d.qarzlar.length, 1); assert.equal(balans(d), -35000);
    await hook(bos(5, 'qq:tg104-1')); d = await Q(); assert.equal(d.qarzlar.length, 2); assert.equal(balans(d), 965000);
    // ilovadan
    [, d] = await sor('qarz', 5, { id: 'abc', matn: 'Soli mendan 40 ming qarz oldi' }); assert.match(d.javob[0], /Soli/);
    [, d] = await sor('qarz', 5, { id: 'abd', matn: 'nok 15 ming' }); assert.equal(d.javob, null);
    assert.equal((await sor('qarz', 5, { id: 'a:b', matn: 'x' }))[0], 400);
    await hook(bos(5, 'hammasi')); assert.equal((await Q()).qarzlar.length, 0);
    // rus tili
    await hook(msg(7, 200, '/start')); assert.match(oxirgiXabar(), /Tilni tanlang[\s\S]*Выберите язык/);
    await hook(bos(7, 'tl:ru')); assert.match(oxirgiXabar(), /Здравствуйте/); assert.equal((await Q(7)).til, 'ru');
    await hook(msg(7, 201, 'обед 35 тысяч')); assert.equal(oxirgiXabar(), '🔴 Расход: −35 000 сум\nЕда\nОбед'); assert.ok(tugmalar().includes('Удалить'));
    await hook(msg(7, 202, 'дал Олиму в долг 500 тысяч до завтра')); assert.match(oxirgiXabar(), /Вам должны: Олим\n500 000 сум\nСрок: .*завтра/);
    await hook(msg(7, 203, 'Олим вернул 200 тысяч')); assert.match(oxirgiXabar(), /Вам вернули \(Олим\): 200 000 сум\nОсталось: 300 000 сум/);
    await hook(msg(7, 204, '/qarz')); assert.match(oxirgiXabar(), /Вам вернут: 300 000 сум/); await hook(msg(7, 205, '/oy')); assert.match(oxirgiXabar(), /Этот месяц[\s\S]*Еда: 35 000 сум/);
    await hook(msg(7, 206, 'обед 35')); assert.match(oxirgiXabar(), /35 сум или 35 тысяч/); await hook(msg(7, 207, 'obed 10 ming')); assert.match(oxirgiXabar(), /10 000 сум\nЕда\nObed/);
    e = await esl(); assert.equal(e.length, 1); assert.match(e[0][1].text, /Завтра: вам вернут 300 000 сум \(Олим\)/);
    const st = stt.length; await hook(ovoz(7, 208, 'jim')); assert.match(oxirgiXabar(), /Не расслышал/); assert.ok(stt[st][1].includes('rus'));
    await hook(ovoz(7, 209, 'buzuq-invalid_api_key')); assert.match(oxirgiXabar(), /неверный ключ/);
    assert.equal((await sor('til', 7, { til: 'xx' }))[0], 400); await sor('til', 7, { til: 'uz' }); await hook(msg(7, 210, 'taksi 5 ming')); assert.match(oxirgiXabar(), /Chiqim/); await sor('til', 7, { til: 'ru' });
    assert.ok(ch.some(x => x[0] === 'setMyDescription' && x[1].language_code === 'ru'));
    // hech bir ruscha javobda o'zbekcha matn qolmagan
    for (const [, x] of ch.filter(x => x[1].chat_id === 7 && /[а-я]/i.test(x[1].text || ''))) assert.doesNotMatch(x.text, /so'm|qarz(?!\b)|Muddat|Balans|yozing/);
    if (process.env.EKRAN) await require(process.env.EKRAN)({ A, initData, sor });
    console.log('Hamma sinovdan o\'tdi');
  } catch (e) { kod = 1; console.error(e, '\n', log.slice(-1500)); }
  process.kill(-w.pid); s.close(); s.closeAllConnections(); process.exit(kod);
})();
