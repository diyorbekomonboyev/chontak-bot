// Serverni soxta Telegram bilan sinaydi: npm test
const { spawn } = require('child_process'), http = require('http'), crypto = require('crypto'), assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const TOKEN = '123:sinov', PORT = 8799, TG = 8798, A = `http://127.0.0.1:${PORT}`;
const ch = [], tan = [];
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
const bos = (id, data) => ({ callback_query: { id: 'c', data, from: { id, first_name: 'S' }, message: { message_id: 1, chat: { id } } } });

(async () => {
  const stt = [], kursHolat = [false, false]; let kursSoni = 0, kAdmin = false;
  const s = http.createServer((q, r) => { let b = ''; q.on('data', x => b += x).on('end', () => {
    if (q.url.startsWith('/file/')) return r.end('AUDIO:' + q.url.split('/').pop());
    if (q.url === '/v1/speech-to-text') {
      stt.push([q.headers['xi-api-key'], b]);
      if (b.includes('AUDIO:buzuq')) { r.statusCode = 401; return r.end(JSON.stringify({ detail: { status: b.match(/AUDIO:buzuq-(\w+)/)?.[1], message: 'x' } })); }
      return r.end(JSON.stringify({ text: b.includes('AUDIO:jim') ? '' : b.includes('AUDIO:summasiz') ? 'Salom.' : "Obedga 35-ming so'm, taksiga 20 000 so'm berdim." }));
    }
    if (q.url.endsWith('/sendPhoto') && /multipart/.test(q.headers['content-type'])) { ch.push(['rasm', { text: '', b, chat_id: +b.match(/name="chat_id"\r\n\r\n(\d+)/)[1] }]); return r.end('{"ok":true}'); }
    if (q.url.endsWith('/sendDocument')) { ch.push(['sendDocument', { text: '', b }]); return r.end('{"ok":true}'); }
    if (/^\/kurs\/EUR\//.test(q.url) && !globalThis.evroBir) { globalThis.evroBir = 1; r.statusCode = 503; return r.end(); }
    if (/^\/kurs\/(EUR|RUB)\//.test(q.url)) return r.end(JSON.stringify([/EUR/.test(q.url) ? { Ccy: 'EUR', Nominal: '1', Rate: '14450.60', Diff: '-20.4', Date: '01.01.2027' } : { Ccy: 'RUB', Nominal: '1', Rate: '156.48', Diff: '0.35', Date: '01.01.2027' }]));
    if (q.url.startsWith('/kurs')) { kursSoni++; if (kursHolat[q.url === '/kurs/USD/' ? 0 : 1]) { r.statusCode = 503; return r.end('x'); } return r.end(q.url === '/kurs/USD/' ? '[{"Ccy":"USD","Nominal":"1","Rate":"12303.85","Diff":"2.19","Date":"31.12.2026"}]' : '{"date":"2026-12-31","usd":{"uzs":12218.46}}'); }
    const d = JSON.parse(b || '{}'), usul = q.url.split('/').pop();
    (/^(🎉 Yangi odam:|📄 (Shartlar yangilandi|Условия обновились))/.test(d.text) ? tan : ch).push([usul, d]); r.end(JSON.stringify({ ok: true, result: usul === 'getChat' ? (d.chat_id === '@sinov_kanal' ? { id: -100, type: 'channel', username: 'sinov_kanal' } : { id: 5, type: 'private' }) : usul === 'getChatMember' ? { status: d.user_id === 20 || kAdmin && d.user_id === 123 ? 'administrator' : 'left', can_post_messages: true } : usul === 'copyMessage' || usul === 'sendRichMessage' ? { message_id: 7 } : usul === 'getFile' ? { file_path: 'voice/' + d.file_id } : { username: 'sinov_bot' } }));
  }); }).listen(TG);
  const papka = fs.mkdtempSync(path.join(os.tmpdir(), 'chontak-'));
  const w = spawn('npx', ['wrangler', 'dev', '--test-scheduled', '--port', PORT, '--persist-to', papka, '--var', 'BOT_TOKEN:' + TOKEN, '--var', `TELEGRAM_API:http://127.0.0.1:${TG}`, '--var', `OVOZ_API:http://127.0.0.1:${TG}`, '--var', 'ELEVENLABS_API_KEY:kalit', '--var', 'ADMIN_ID:20', '--var', `KURS_API:http://127.0.0.1:${TG}/kurs/USD/`, '--var', `KURS_API2:http://127.0.0.1:${TG}/kurs2`],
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
    assert.ok(ch.some(x => /20 000 so'm/.test(x[1].text))); assert.equal(ch.filter(x => /Hozir qancha pulingiz/.test(x[1].text)).length, 1);
    // ikki odam bir-birini ko'rmaydi va o'zgartira olmaydi
    [, d] = await sor('men', 2); assert.equal(d.yozuvlar.length, 0);
    await hook(bos(2, 'o:tg2-0')); await sor('yozuv', 2, { 'tg2m1-0': { o: true } });
    [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 2);
    await hook(bos(1, 'o:tg2-0')); [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 1);
    await hook(bos(1, 'q:tg2-0')); [, d] = await sor('men', 1); assert.equal(d.yozuvlar.length, 2);
    // ilova
    const y = { t: 'chiqim', s: 5000, k: 'bozor', i: 'Nok', d: '2026-12-30', v: 1, o: false };
    assert.equal((await sor('yozuv', 2, { a1: y }))[0], 200);
    for (const x of [{ ...y, s: -5 }, { ...y, s: 1.5 }, { ...y, k: 'toString' }, { ...y, d: 'x' }, { ...y, i: 'a'.repeat(99) }]) assert.equal((await sor('yozuv', 2, { a2: x }))[0], 400);
    assert.equal((await sor('sozlama', 2, { ism: 'Aziza', rasm: 'javascript:1', fon: 'oq' }))[0], 400);
    assert.equal((await sor('sozlama', 2, { ism: 'Aziza', rasm: '', fon: 'oq' }))[0], 200); assert.equal((await sor('sozlama', 2, { ism: 'Aziza', rasm: '', fon: 'oq', rang: 'qizil' }))[0], 400); assert.equal((await sor('sozlama', 2, { ism: 'Aziza', rasm: '', fon: 'oq', rang: 'atlas' }))[0], 200); assert.equal((await sor('men', 2))[1].sozlama.rang, 'atlas');
    await sor('lugat', 2, { zzfoo: 'sovga' }); await hook(msg(2, 5, 'zzfoo 9 ming'));
    [, d] = await sor('men', 2); assert.equal(d.sozlama.ism, 'Aziza'); assert.equal(d.yozuvlar.find(x => x.id === 'tg5m2-0').k, 'sovga');
    await hook(msg(2, 6, '/oy')); assert.match(ch.at(-1)[1].text, /Chiqim: /);
    // hammasini o'chirish faqat o'ziniki
    await hook(bos(2, 'hammasi')); [, d] = await sor('men', 2); delete d.kurs; assert.deepEqual(d, { sozlama: {}, lugat: {}, yozuvlar: [], qarzlar: [], til: 'uz', boshlangich: 0, boshlangichU: 0, kunlik: 0, ketma: { n: 0, b: false }, maqsadlar: [], oila: {}, bot: 'sinov_bot' });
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
    await hook(msg(5, 106, '/qarz')); assert.match(oxirgi(), /Sizga qaytarishadi: 370 000 so'm[\s\S]*Siz qaytarasiz: 1 000 000/); assert.ok(tugmalar().includes('qk:tg100m5-0'));
    await hook(msg(5, 107, 'qarzlarim')); assert.match(oxirgi(), /🤝 Qarzlar/);
    await hook(bos(5, 'qk:tg100-0')); assert.match(oxirgiXabar(), /Qoldi: 300 000 so'm \(jami 500 000/);
    // begona odam tegolmaydi
    for (const a of ['qy', 'qo', 'qm']) await hook(bos(6, a + ':tg100-0')); await hook(bos(6, 'qd:tg100-0:7')); await sor('qarz', 6, { amal: 'yop', id: 'tg100m5-0' }); await sor('qarz', 6, { amal: 'ochir', id: 'tg100m5-0' });
    d = await Q(); assert.equal(d.qarzlar.find(q => q.ism === 'Olim').r, 300000); assert.equal(d.qarzlar[0].m, kunQ(1)); assert.equal((await Q(6)).qarzlar.length, 0);
    // eslatma: faqat bir marta
    await hook(bos(5, 'qd:tg104-1:1'));
    const esl = async () => { const n = ch.length, j = await fetch(A + '/__scheduled?cron=*/10+4-5+*+*+*'); assert.equal(j.status, 200); await new Promise(r => setTimeout(r, 300)); return ch.slice(n).filter(x => /^🔔/.test(x[1].text)); };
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
    assert.match(oxirgiXabar(), /Сколько у вас сейчас денег/); await hook(bos(7, 'bs')); assert.match(oxirgiXabar(), /Всё готово/);
    await hook(msg(7, 201, 'обед 35 тысяч')); const kr = ch.filter(x => x[0] === 'sendMessage').at(-2)[1]; assert.equal(kr.text, '🔴 Расход: −35 000 сум\nЕда\nОбед'); assert.ok(JSON.stringify(kr.reply_markup).includes('Удалить')); assert.match(oxirgiXabar(), /Можно и голосом/);
    await hook(msg(7, 202, 'дал Олиму в долг 500 тысяч до завтра')); assert.match(oxirgiXabar(), /Вам должны: Олим\n500 000 сум\nСрок: .*завтра/);
    await hook(msg(7, 203, 'Олим вернул 200 тысяч')); assert.match(oxirgiXabar(), /Вам вернули \(Олим\): 200 000 сум\nОсталось: 300 000 сум/);
    await hook(msg(7, 204, '/qarz')); assert.match(oxirgiXabar(), /Вам вернут: 300 000 сум/); await hook(msg(7, 205, '/oy')); assert.match(oxirgiXabar(), /Этот месяц[\s\S]*Еда: 35 000 сум/);
    await hook(msg(7, 206, 'обед 35')); assert.match(oxirgiXabar(), /35 сум или 35 тысяч/); await hook(msg(7, 207, 'obed 10 ming')); assert.match(ch.at(-2)[1].text, /10 000 сум\nЕда\nObed/); assert.match(oxirgiXabar(), /💡[^]*лимит на день/);
    e = await esl(); assert.equal(e.length, 1); assert.match(e[0][1].text, /Завтра: вам вернут 300 000 сум \(Олим\)/);
    const st = stt.length; await hook(ovoz(7, 208, 'jim')); assert.match(oxirgiXabar(), /Не расслышал/); assert.ok(stt[st][1].includes('rus'));
    await hook(ovoz(7, 209, 'buzuq-invalid_api_key')); assert.match(oxirgiXabar(), /неверный ключ/);
    assert.equal((await sor('til', 7, { til: 'xx' }))[0], 400); await sor('til', 7, { til: 'uz' }); await hook(msg(7, 210, 'taksi 5 ming')); assert.ok(ch.slice(-3).some(x => /Chiqim: −5 000/.test(x[1].text))); await sor('til', 7, { til: 'ru' });
    assert.ok(ch.some(x => x[0] === 'setMyDescription' && x[1].language_code === 'ru'));
    // balans
    const xb = () => ch.filter(x => x[0] === 'sendMessage').at(-1)[1], tm = () => JSON.stringify(ch.filter(x => /^(send|edit)Message/.test(x[0]) && x[1].reply_markup).at(-1)[1].reply_markup), B = async id => { const d = await Q(id); return d.boshlangich + balans(d); };
    await hook(msg(8, 300, '/start')); await hook(bos(8, 'tl:uz')); assert.match(xb().text, /Men Cho'ntakman[\s\S]*Hozir qancha pulingiz bor/); assert.ok(xb().text.length < 250);
    await hook(msg(8, 301, '500')); assert.match(xb().text, /500 mingmi/);
    await hook(msg(8, 302, 'naqd 500 ming, kartada 2 mln')); await hook(msg(8, 302, 'naqd 500 ming, kartada 2 mln'));
    assert.match(xb().text, /Balans: 2 500 000 so'm[\s\S]*To'g'rimi/); assert.ok(tm().includes('"bt"') && tm().includes('"bk"')); d = await Q(8); assert.equal(d.yozuvlar.length, 0); assert.equal(await B(8), 2500000);
    await hook(bos(8, 'bk')); assert.ok(tm().includes('"bb"')); await hook(bos(8, 'bb')); await hook(bos(8, 'bt')); assert.match(xb().text, /Hammasi tayyor[\s\S]*obed 35 ming/); assert.equal(await B(8), 2500000);
    await hook(msg(8, 303, 'obed 35 ming')); assert.equal(await B(8), 2465000); assert.match(xb().text, /Ovozda aytsangiz/);
    await hook(msg(8, 304, '50 ming')); assert.equal(await B(8), 2415000);                       // savol yo'q: oddiy chiqim
    await hook(msg(8, 305, '/balans')); assert.match(xb().text, /Balans: 2 415 000/); await hook(bos(8, 'bk')); await hook(msg(8, 306, 'taksi 15 ming')); assert.equal(await B(8), 2400000);
    await hook(msg(8, 307, '10 ming')); assert.equal(await B(8), 2390000);                       // boshqa gap yozilgach savol bekor
    await hook(msg(8, 308, 'balans 1 mln')); assert.equal(await B(8), 1000000); await hook(msg(8, 309, '/oy')); assert.match(xb().text, /Balans: 1 000 000/);
    await hook(msg(8, 310, '/balans 3 mln')); assert.equal(await B(8), 3000000);
    await hook(bos(8, 'tl:uz')); assert.match(xb().text, /yozaveraman/);                         // til almashsa balans qayta so'ralmaydi
    [, d] = await sor('qarz', 8, { id: 'bb', matn: 'balans 4 mln' }); assert.match(d.javob[0], /Balans: 4 000 000/); assert.equal(await B(8), 4000000);
    // kategoriya tugmalari
    await hook(msg(8, 311, 'zzbar 9 ming')); assert.ok(tm().includes('k:tg311m8-0:ovqat')); const kt = async id => (await Q(8)).yozuvlar.find(y => y.id === id).k;
    await hook(bos(6, 'k:tg311-0:uy')); assert.equal(await kt('tg311m8-0'), 'boshqa'); await hook(bos(8, 'k:tg311-0:oylik')); await hook(bos(8, 'k:tg311-0:toString')); assert.equal(await kt('tg311m8-0'), 'boshqa');
    await hook(bos(8, 'k:tg311-0:sovga')); assert.equal(await kt('tg311m8-0'), 'sovga'); assert.match(ch.at(-1)[1].text, /Eslab qoldim: "Zzbar"/); assert.ok(!tm().includes('k:tg311m8-0:ovqat'));
    await hook(msg(8, 312, 'zzbar 7 ming')); assert.equal(await kt('tg312m8-0'), 'sovga'); assert.ok(tm().includes('km:tg312m8-0'));
    await hook(bos(8, 'km:tg312-0')); assert.ok(tm().includes('kb:tg312m8-0')); await hook(bos(8, 'kb:tg312-0')); assert.ok(tm().includes('o:tg312m8-0'));
    for (const [, x] of ch) for (const t of (x.reply_markup?.inline_keyboard || []).flat()) assert.ok(!t.callback_data || Buffer.byteLength(t.callback_data) <= 64);
    // kechki eslatma: 9 bugun yozmagan, 7 va 8 yozgan, 10 o'chirib qo'ygan
    const kech = async () => { const n = ch.length; await fetch(A + '/__scheduled?cron=*/10+15+*+*+*'); await new Promise(r => setTimeout(r, 400)); return ch.slice(n).filter(x => /^🌙|^👋 Boshlash|^👋 Начать/.test(x[1].text)).map(x => x[1].chat_id); };
    await hook(msg(9, 400, '/oy')); await hook(msg(10, 401, '/eslatma')); assert.match(xb().text, /yoqilgan/); await hook(bos(10, 'es:0'));
    // 11 - uzoqdan beri jim, 12 - uch kun oldin yozgan
    const eski = n => Date.now() - n * 864e5, sql = [11, 12].map(i => `INSERT INTO odam(id, qoshildi) VALUES(${i}, '2026-01-01'); INSERT INTO yozuv VALUES(${i}, 'a', 'chiqim', 5, 'uy', '', '2026-01-01', ${eski(i === 11 ? 9 : 3)}, 0, '', 0);`).join(' ');
    await new Promise((ok, x) => require('child_process').execFile('npx', ['wrangler', 'd1', 'execute', 'chontak', '--local', '--persist-to', papka, '--command', sql], { env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } }, (e, o, q) => e ? x(Error(o + q)) : ok()));
    let kk = await kech(); assert.ok(kk.includes(12)); assert.ok(!kk.includes(11)); assert.ok(kk.includes(9)); for (const i of [8, 7, 10]) assert.ok(!kk.includes(i), 'kechki ' + i); assert.equal(new Set(kk).size, kk.length); assert.deepEqual(await kech(), []);
    await hook(bos(10, 'es:1')); assert.deepEqual(await kech(), [10]);
    await hook(bos(8, 'hammasi')); assert.equal((await Q(8)).boshlangich, 0);
    // limit
    const oxir = n => ch.filter(x => /^(send|edit)Message/.test(x[0])).slice(-n).map(x => x[1].text).join('\n#\n'), cron = async (c, vaqt) => { const n = ch.length; await fetch(A + (vaqt ? '/cdn-cgi/handler/scheduled?cron=' : '/__scheduled?cron=') + c.replaceAll(' ', '+') + (vaqt ? '&time=' + vaqt : '')); await new Promise(r => setTimeout(r, 400)); return ch.slice(n).filter(x => x[0] === 'sendMessage').map(x => x[1]); };
    await hook(msg(13, 500, 'balans 9 mln')); await hook(msg(13, 501, 'obed 100 ming')); await hook(msg(13, 502, '/limit')); assert.match(xb().text, /Hali limit yo'q/); assert.ok(tm().includes('"lk"'));
    await hook(msg(13, 503, 'ovqatga limit 1 mln')); assert.match(xb().text, /Ovqat: 100 000 so'm \/ 1 000 000 so'm[\s\S]*900 000 so'm qoldi/);
    await hook(msg(13, 504, 'obed 650 ming')); assert.doesNotMatch(oxir(3), /⚠️/); await hook(msg(13, 505, 'obed 60 ming')); assert.match(xb().text, /⚠️ Ovqat: oylik limitning 81 foizi/);
    await hook(msg(13, 506, 'obed 10 ming')); assert.doesNotMatch(xb().text, /⚠️/); await sor('yozuv', 13, { q1: { ...y, s: 300000, k: 'ovqat', d: kunQ(0) } }); assert.match(xb().text, /🔴 Ovqat: oylik limitdan oshdi[\s\S]*120 000 so'm oshib ketdi/);
    await hook(msg(13, 507, 'obed 1 ming')); assert.doesNotMatch(xb().text, /oshdi/);
    await hook(bos(13, 'lk')); await hook(bos(13, 'ls:jami')); assert.ok(tm().includes('ls:jami:50')); await hook(bos(13, 'ls:jami:50')); assert.match(oxir(1), /Hamma chiqim: 1 121 000 so'm \/ 5 000 000/);
    await hook(msg(13, 508, 'Olimga 4 mln 500 ming qarz berdim')); assert.doesNotMatch(xb().text, /limit/);     // qarz limitga kirmaydi
    await hook(bos(13, 'ls:oylik:5')); await hook(bos(13, 'ls:jami:7')); await hook(bos(14, 'lo:ovqat')); await hook(msg(13, 509, 'limitlar')); assert.match(xb().text, /Hamma chiqim[\s\S]*Ovqat/); assert.doesNotMatch(xb().text, /Oylik va/);
    await hook(msg(13, 510, "ovqat limitini o'chir")); assert.match(xb().text, /o'chirildi: Ovqat/);
    [, d] = await sor('qarz', 13, { id: 'lm', matn: 'taksiga limit 300 ming' }); assert.match(d.javob[0], /^🎯/);
    // har oygi to'lov
    await hook(msg(13, 520, 'har oy 5-sanada ijara 2 mln')); await hook(msg(13, 520, 'har oy 5-sanada ijara 2 mln')); assert.match(xb().text, /Eslab qoldim: Ijara: −2 000 000 so'm\nHar oy 5-kuni\. Birinchi marta 05\./);
    await hook(msg(13, 521, '/takror')); assert.equal(xb().text.match(/Ijara/g).length, 1); assert.equal((await cron('5-55/10 4-5 * * *')).length, 0);
    const d1 = q => new Promise((ok, x) => require('child_process').execFile('npx', ['wrangler', 'd1', 'execute', 'chontak', '--local', '--persist-to', papka, '--command', q], { env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } }, (e, o, q) => e ? x(Error(o + q)) : ok()));
    const oyb = kunQ(0).slice(0, 7), otganD = kunQ(-7), oldD = kunQ(-14);
    await d1(`UPDATE takror SET n='${kunQ(0)}', oy='${oyb}' WHERE odam=13; INSERT INTO yozuv VALUES(15,'a','chiqim',850000,'ovqat','','${otganD}',5,0,'',0),(15,'b','chiqim',730000,'uy','','${oldD}',5,0,'',0),(15,'c','kirim',10,'savdo','','${otganD}',5,0,'',0); INSERT INTO odam(id,qoshildi) VALUES(15,'2026-01-01')`);
    e = await cron('5-55/10 4-5 * * *'); assert.equal(e.length, 1); assert.equal(e[0].text, "🔁 Bugun to'lov kuni: Ijara, 2 000 000 so'm. To'ladingizmi?"); assert.equal((await cron('5-55/10 4-5 * * *')).length, 0);
    const N = async () => (await Q(13)).yozuvlar.filter(y => y.i === 'Ijara').length;
    await hook(bos(13, `te:tg520:${oyb}`)); assert.match(oxir(1), /ertaga yana so'rayman/); assert.equal(await N(), 0); await d1(`UPDATE takror SET n='${kunQ(0)}' WHERE odam=13`);
    assert.equal((await cron('5-55/10 4-5 * * *')).length, 1); await hook(bos(14, `th:tg520:${oyb}`)); assert.equal(await N(), 0);
    await hook(bos(13, `th:tg520:${oyb}`)); await hook(bos(13, `th:tg520:${oyb}`)); assert.equal(await N(), 1); assert.match(oxir(3), /Chiqim: −2 000 000 so'm\nUy va kommunal\nIjara/);
    await hook(bos(13, 'to:tg520')); await hook(msg(13, 522, '/takror')); assert.match(xb().text, /Hali har oygi/);
    // haftalik
    const DUSH = Date.UTC(2026, 11, 28, 6, 10), SOAT7 = DUSH + 36e5;
    e = (await cron('*/10 6-7 * * *', DUSH)).filter(x => x.chat_id === 15); assert.equal(e.length, 1); assert.match(e[0].text, /O'tgan hafta[\s\S]*Chiqim: 850 000 so'm\nundan oldingi haftadan 120 000 so'm ko'p[\s\S]*Eng ko'pi:\n• Ovqat/); assert.equal((await cron('*/10 6-7 * * *', DUSH)).length, 0);
    await hook(bos(15, 'hx:0')); assert.match(xb().text, /o'chirildi/); await hook(msg(13, 530, '/hafta')); assert.match(xb().text, /Shu hafta/);
    // excel
    await hook(msg(13, 531, '/excel')); assert.equal(ch.at(-1)[0], 'sendDocument'); assert.match(ch.at(-1)[1].b, /filename="chontak-[\d-]+\.xlsx"[\s\S]*PK[\s\S]*Ijara[\s\S]*Olim/); await hook(msg(16, 532, '/excel')); assert.match(xb().text, /Hali yozuv yo'q/);
    // ruscha
    for (const [i, [t, q]] of [['лимит на еду 1 млн', /Лимит установлен/], ['каждый месяц 5 числа аренда 2 млн', /Запомнил: Аренда/], ['/takror', /Ежемесячные/], ['/limit', /Лимиты/], ['/hafta', /Эта неделя/]].entries()) { await hook(msg(7, 540 + i, t)); assert.match(xb().text, q); }
    for (const [, x] of ch) for (const t of (x.reply_markup?.inline_keyboard || []).flat()) assert.ok(!t.callback_data || Buffer.byteLength(t.callback_data) <= 64);
    await hook(bos(13, 'hammasi')); await hook(msg(13, 550, '/limit')); assert.match(xb().text, /Hali limit yo'q/);
    // hech bir ruscha javobda o'zbekcha matn qolmagan
    for (const [, x] of ch.filter(x => x[1].chat_id === 7 && /[а-я]/i.test(x[1].text || ''))) assert.doesNotMatch(x.text, /so'm|qarz(?!\b)|Muddat|Balans|yozing/);
    // do'st taklifi
    await hook(msg(21, 600, '/dost')); const rk = () => ch.filter(x => x[0] === 'sendPhoto').at(-1)[1], hv = rk().caption.match(/t\.me\/sinov_bot\?start=(d[0-9a-f]{12})/)[1]; await hook(msg(21, 601, '/dost')); assert.ok(rk().caption.includes(hv)); assert.ok(rk().reply_markup.inline_keyboard[0][0].url.endsWith(hv)); assert.ok(rk().caption.length < 1024); assert.ok(decodeURIComponent(tm()).includes(hv) && decodeURIComponent(tm()).includes('🎙'));
    for (const t of ['uz', 'ru']) assert.equal((await fetch(`${A}/reklama-${t}.jpg`)).headers.get('content-type'), 'image/jpeg'); assert.ok(tm().includes('t.me/share/url')); assert.ok(!hv.includes('21') || hv.length === 13);
    const uch = n => ch.filter(x => x[1].chat_id === n && /yangi do'st/.test(x[1].text)).map(x => x[1].text);
    await hook(msg(22, 602, '/start ' + hv)); await hook(msg(22, 602, '/start ' + hv)); await hook(msg(21, 603, '/start ' + hv)); await hook(msg(13, 604, '/start ' + hv)); await hook(msg(23, 605, '/start d000000000000')); await hook(msg(24, 606, '/start ' + hv));
    assert.equal(uch(21).length, 2); assert.match(uch(21)[1], /Jami: 2/); await hook(msg(21, 607, '/dost')); assert.match(xb().text, /orqali kelganlar: 2/);
    await hook(bos(24, 'hammasi')); await hook(msg(21, 608, '/dost')); assert.match(xb().text, /orqali kelganlar: 1/);
    // shartlar
    await hook(msg(22, 610, '/shartlar')); assert.ok(tm().includes('/shartlar?til=uz')); const sh = await (await fetch(A + '/shartlar')).text(); assert.match(sh, /Foydalanish shartlari/); assert.match(sh, /Условия использования/); await hook(bos(22, 'tl:uz')); assert.match(xb().text, /\/shartlar/); await hook(bos(22, 'bs'));
    // savol: odam -> egasi -> odam
    const jv = (id, n, text, asl) => { const u = msg(id, n, text); u.message.reply_to_message = { message_id: 1, text: asl, from: { id: 1, is_bot: true } }; return u; }, songi = id => ch.filter(x => x[0] === 'sendMessage' && x[1].chat_id === id).at(-1)[1];
    await hook(msg(22, 620, '/aloqa')); assert.ok(songi(22).reply_markup.force_reply); await hook(jv(22, 621, 'pulim 50 ming yechildi', songi(22).text));
    assert.equal((await Q(22)).yozuvlar.length, 0); assert.match(songi(20).text, /^✉️ Savol #22\npulim 50 ming/); assert.match(songi(22).text, /yuborildi/);
    const sv = songi(20).text; await hook(jv(20, 622, 'Tekshirdim, 50 ming qaytdi', sv)); assert.match(songi(22).text, /Bot egasidan javob:\n\nTekshirdim/); assert.match(songi(20).text, /Javobingiz yuborildi/);
    const bn = ch.filter(x => x[1].chat_id === 21).length; await hook(jv(22, 623, 'soxta', '✉️ Savol #21\nx')); assert.equal(ch.filter(x => x[1].chat_id === 21).length, bn);   // egasi bo'lmagan odam boshqaga yoza olmaydi
    for (let i = 0; i < 4; i++) await hook(msg(22, 630 + i, '/aloqa salom')); assert.match(songi(22).text, /5 tagacha/); await hook(jv(22, 640, 'taksi 5 ming', 'boshqa xabar')); assert.equal((await Q(22)).yozuvlar.length, 1);
    // statistika faqat egasiga; ADMIN_ID yo'q bo'lsa faqat so'raganning o'z raqami
    const eg = await import('./src/egasi.js'); assert.match(await eg.statistika({}, 77), /ADMIN_ID[\s\S]*\n77$/); assert.equal(await eg.statistika({ ADMIN_ID: 'x' }, 77).then(t => /Jami/.test(t)), false); assert.equal(await eg.aloqa({ aloqa: { yoq: 'yoq' } }, {}, null, 77, {}, 'salom', true), 'yoq');
    await hook(msg(22, 650, '/statistika')); assert.doesNotMatch(songi(22).text, /Jami odam|Telegram raqamingiz/); await hook(msg(20, 651, '/statistika')); assert.match(songi(20).text, /Jami odam: \d+[\s\S]*Qaytganlar: bir haftadan oldin kelgan \d+ odamdan \d+[\s\S]*taklifi bilan kelgan: 1 \(1 kishi/);
    await hook(msg(7, 660, '/dost')); assert.match(songi(7).text, /Пришло по вашей ссылке: 0/); assert.match(rk().caption, /зарплата/); assert.ok(rk().photo.endsWith('-ru.jpg')); await hook(msg(7, 661, '/aloqa')); await hook(msg(7, 662, '/shartlar')); assert.ok(tm().includes('til=ru')); await hook(bos(21, 'hammasi'));
    // kurs: bir marta olinadi, Markaziy bank ishlamasa zaxira, ikkalasi ishlamasa oxirgisi
    await hook(msg(32, 800, '/kurs')); assert.match(xb().text, /1 dollar = 12 304 so'm \(▲ 2\.19\)\nMarkaziy bank kursi, 31\.12\.2026/); const ks0 = kursSoni; await hook(msg(32, 801, "100 dollar necha so'm")); assert.match(xb().text, /\$100 ≈ 1 230 385 so'm/); await hook(msg(32, 802, "1 mln so'm necha dollar")); assert.match(xb().text, /≈ \$81\.28/); assert.equal(kursSoni, ks0); assert.equal((await Q(32)).yozuvlar.length, 0); assert.equal((await Q(32)).kurs.k, 12303.85);
    const kEski = soat => d1(`UPDATE tizim SET qiymat=json_set(qiymat, '$.v', ${Date.now() - soat * 36e5}) WHERE kalit='kurs'`);
    await kEski(4); kursHolat[0] = true; await hook(msg(32, 803, 'dollar kursi')); assert.match(xb().text, /12 218 so'm\nXalqaro bozor/);
    await kEski(4); kursHolat[1] = true; await hook(msg(32, 804, 'kurs')); assert.match(xb().text, /12 218/); const ks1 = kursSoni; await hook(msg(32, 805, 'kurs')); assert.equal(kursSoni, ks1);
    await kEski(200); await hook(msg(32, 806, 'kurs')); assert.match(xb().text, /ololmadim/); kursHolat[0] = kursHolat[1] = false;
    await d1(`UPDATE tizim SET qiymat='{"k":12303.85,"f":2.19,"d":"2026-12-31","mb":1,"v":${Date.now()}}' WHERE kalit='kurs'`);
    for (let i = 0; i < 2; i++) await hook(bos(32, 'vk:tg807:s0-10000-1230385')); assert.deepEqual((await Q(32)).yozuvlar.map(y => y.s).sort(), [10000, 1230385]); await hook(bos(32, 'vk:tg808:x0-1-1')); await hook(bos(32, 'vk:tg808:s0-0-5')); assert.equal((await Q(32)).yozuvlar.length, 2); await hook(msg(7, 809, 'курс доллара')); assert.match(xb().text, /Курс Центрального банка/);
    // dollar: so'mdan alohida hisob
    const BU = async id => { const d = await Q(id), j = p => d.yozuvlar.filter(y => y.p === p).reduce((a, y) => a + (y.t === 'kirim' ? y.s : -y.s), 0); return [d.boshlangich + j(''), d.boshlangichU + j('usd')]; };
    await hook(msg(30, 700, '/start')); await hook(bos(30, 'tl:uz')); await hook(msg(30, 701, '2 mln, 300 dollar')); assert.match(xb().text, /Balans: 2 000 000 so'm va \$300/); assert.deepEqual(await BU(30), [2000000, 30000]);
    await hook(msg(30, 702, 'telefon 100 dollar')); assert.ok(ch.slice(-4).some(x => /Chiqim: −\$100\nAloqa/.test(x[1].text))); await hook(msg(30, 703, 'obed 35 ming, netflix $9.99')); assert.deepEqual(await BU(30), [1965000, 19001]);
    await hook(msg(30, 704, '/balans')); assert.match(xb().text, /1 965 000 so'm va \$190\.01\n≈ Hammasi so'mda: 4 302 855 so'm\n\(1 dollar = 12 304/); await hook(msg(30, 705, 'balans 500 dollar')); assert.deepEqual(await BU(30), [1965000, 50000]); await hook(msg(30, 706, 'balans 3 mln')); assert.deepEqual(await BU(30), [3000000, 50000]);
    // ayirboshlash: ikkala hisob birga o'zgaradi, takror xabar va ikki marta bosish xavfsiz
    for (let i = 0; i < 2; i++) await hook(msg(30, 710, "100 dollar sotdim 1 260 000 so'mga")); assert.match(xb().text, /💱 \$100 sotildi\n−\$100, \+1 260 000 so'm\nKurs: 12 600/); assert.deepEqual(await BU(30), [4260000, 40000]);
    await hook(bos(31, 'vo:tg710')); assert.deepEqual(await BU(30), [4260000, 40000]); await hook(bos(30, 'vo:tg710')); await hook(bos(30, 'vo:tg710')); assert.deepEqual(await BU(30), [3000000, 50000]); await hook(bos(30, 'vq:tg710')); assert.deepEqual(await BU(30), [4260000, 40000]);
    await hook(msg(30, 711, '100 dollar sotdim')); assert.match(xb().text, /Necha so'mga[\s\S]*1 230 385 so'm deb yozaymi/); assert.ok(tm().includes('vk:tg711m30:s0-10000-1230385')); await hook(msg(30, 712, '100 dollar sotdim 5 mln')); assert.match(xb().text, /Kurs g'alati/); assert.deepEqual(await BU(30), [4260000, 40000]);
    // qarz
    await hook(msg(30, 720, 'Olimga 200 dollar qarz berdim, ertagacha')); assert.match(xb().text, /Sizga qarz: Olim\n\$200\nMuddat/); assert.deepEqual(await BU(30), [4260000, 20000]);
    await hook(msg(30, 721, 'Olim 50 ming qaytardi')); assert.match(xb().text, /qarz dollarda: \$200/); await hook(msg(30, 722, 'Olim 50 dollar qaytardi')); assert.match(xb().text, /\$50\nQoldi: \$150/);
    await hook(msg(30, 723, 'Olimga 300 ming qarz berdim')); await hook(msg(30, 724, '/qarz')); assert.match(xb().text, /Sizga qaytarishadi: 300 000 so'm va \$150/); e = (await esl()).filter(x => x[1].chat_id === 30); assert.match(e[0][1].text, /Olim sizga \$150 qaytaradi/);
    await hook(msg(30, 725, 'Olim qarzini qaytardi')); assert.equal((await Q(30)).qarzlar.length, 0); assert.deepEqual(await BU(30), [4260000, 40000]);
    // hisobot, limit, har oygi to'lov, excel
    await hook(msg(30, 730, '/oy')); assert.match(xb().text, /Chiqim: [\d ]+ so'm va \$[\d.]+\n👛 Balans: 4 260 000 so'm va \$400[\s\S]*Aloqa va internet: \$109\.99/); await hook(msg(30, 731, '/hafta')); assert.match(xb().text, /so'm va \$/);
    await hook(msg(30, 732, 'oylik limit 5 mln')); assert.match(xb().text, /Hamma chiqim: 35 000 so'm/); await hook(msg(30, 733, 'ovqatga limit 100 dollar')); assert.match(xb().text, /faqat so'mda/);
    await hook(msg(30, 734, 'har oy 5-sanada ijara 300 dollar')); assert.match(xb().text, /Ijara: −\$300/); await d1(`UPDATE takror SET n='${kunQ(0)}', oy='${oyb}' WHERE odam=30`); e = await cron('5-55/10 4-5 * * *'); assert.match(e[0].text, /Ijara, \$300/); await hook(bos(30, `th:tg734:${oyb}`)); assert.deepEqual(await BU(30), [4260000, 10000]);
    await hook(msg(30, 735, '/excel')); assert.match(ch.at(-1)[1].b, /Chiqim, \$[\s\S]*s="4"><v>9\.99</);
    // ilova: valyuta keyin o'zgarmaydi (eski ochiq sahifa p yubormasa ham)
    let ty = (await Q(30)).yozuvlar.find(y => y.id === 'tg702m30-0'); assert.equal(ty.p, 'usd'); { const { id, p, ...q } = ty; await sor('yozuv', 30, { [id]: { ...q, s: 9000, o: false } }); } ty = (await Q(30)).yozuvlar.find(y => y.id === 'tg702m30-0'); assert.deepEqual([ty.p, ty.s], ['usd', 9000]);
    assert.equal((await sor('yozuv', 30, { a9: { ...y, p: 'eur' } }))[0], 400); [, d] = await sor('qarz', 30, { id: 'ay', matn: '50 dollar sotdim 12600 dan' }); assert.match(d.javob[0], /^💱[\s\S]*\+630 000/); [, d] = await sor('qarz', 30, { id: 'az', matn: '100 dollarga telefon sotdim' }); assert.equal(d.javob, null);
    await hook(msg(7, 740, 'телефон 100 долларов')); assert.match(oxir(3), /Расход: −\$100/); await hook(msg(7, 741, 'продал 100 долларов за 1 260 000')); assert.match(xb().text, /Продано \$100/); await hook(msg(7, 742, 'обед 10 евро')); assert.match(xb().text, /сумы и доллары/);
    // maqsad: balansga tegmaydi, takror xabar ikki marta qo'shmaydi
    const G = async id => (await Q(id)).maqsadlar;
    await hook(msg(40, 900, 'balans 3 mln')); await hook(msg(40, 901, "telefon uchun 5 mln yig'moqchiman")); assert.match(xb().text, /🎯 Telefon: 0 so'm \/ 5 000 000 so'm[\s\S]*Qachongacha/); assert.equal((await G(40)).length, 1);
    await hook(bos(40, 'gm:tg901m40:6')); assert.match(oxir(1), /oyiga 834 000 so'm/);
    for (let i = 0; i < 2; i++) await hook(msg(40, 902, "telefonga 200 ming qo'ydim")); assert.equal((await G(40))[0].y, 200000); assert.deepEqual(await BU(40), [3000000, 0]); assert.equal((await Q(40)).yozuvlar.length, 0);
    await hook(msg(40, 903, '/balans')); assert.match(xb().text, /3 000 000 so'm[\s\S]*🎯 Shundan yig'ilgani: 200 000/);
    await hook(bos(40, 'gu:tg902m40')); assert.equal((await G(40))[0].y, 0); await hook(bos(41, 'gq:tg901m40:50000')); assert.equal((await G(40))[0].y, 0);   // begona qo'sha olmaydi
    await hook(bos(40, 'gq:tg901m40')); assert.ok(tm().includes('gq:tg901m40:200000')); await hook({ callback_query: { ...bos(40, 'gq:tg901m40:200000').callback_query, id: 'c1' } }); await hook({ callback_query: { ...bos(40, 'gq:tg901m40:-500000').callback_query, id: 'c2' } }); assert.equal((await G(40))[0].y, 0);
    [, d] = await sor('maqsad', 40, { id: 'tg901m40', s: 5000000, yid: 'z1' }); assert.match(d.javob[0], /Tabriklayman/); assert.equal((await sor('maqsad', 41, { id: 'tg901m40', s: 5, yid: 'z2' }))[0], 404); assert.equal((await sor('maqsad', 40, { id: 'tg901m40', s: 1.5, yid: 'z2' }))[0], 400);
    await hook(msg(40, 904, '/maqsad')); assert.match(xb().text, /yig'ib bo'ldingiz/); await hook(bos(40, 'go:tg901m40')); assert.equal((await G(40)).length, 0); await hook(bos(40, 'gr:tg901m40')); assert.equal((await G(40)).length, 1);
    await hook(msg(40, 905, "mashinaga 1000 dollar yig'moqchiman")); await hook(msg(40, 906, "mashinaga 50 ming qo'ydim")); assert.match(xb().text, /dollarda/); await hook(msg(40, 907, "telefonga 35 ming")); assert.equal((await Q(40)).yozuvlar.length, 1);
    [, d] = await sor('qarz', 40, { id: 'mq', matn: "mashinaga 50 dollar qo'ydim" }); assert.match(d.javob[0], /\$50/);
    // kurs xabari: bir marta, faqat Markaziy bank kursi bo'yicha
    const kq = k => d1(`UPDATE tizim SET qiymat='{"k":${k},"f":2,"d":"2026-12-31","mb":1,"v":${Date.now()}}' WHERE kalit='kurs'`); await kq(12300);
    await hook(msg(40, 910, "dollar 12 500 bo'lsa ayt")); assert.match(xb().text, /12 500 so'm ga chiqsa/); await hook(msg(40, 911, 'kurs 12 mingga tushsa ayt')); await hook(msg(40, 912, 'dollar 12 100 dan oshsa ayt')); assert.match(xb().text, /hozirning o'zida/);
    /* oy boshida 🏁 oy yakuni ham keladi */ assert.deepEqual((await cron('*/10 6-7 * * *', SOAT7)).filter(x => !/^🏁/.test(x.text)), []); await kq(12510); e = (await cron('*/10 6-7 * * *', SOAT7)).filter(x => /^🔔/.test(x.text)); assert.equal(e.length, 1); assert.equal(e[0].chat_id, 40); assert.match(e[0].text, /12 500 so'm ga chiqdi/); assert.deepEqual((await cron('*/10 6-7 * * *', SOAT7)).filter(x => /^🔔/.test(x.text)), []);
    await hook(msg(40, 913, '/kurs')); assert.ok(tm().includes('ko:12000')); await hook(bos(40, 'ko:12000')); await hook(bos(40, 'kx')); assert.ok(/ks:12\d50|ks:12\d00/.test(tm())); await hook(bos(40, 'ks:13000')); assert.match(oxir(1), /Kelishdik/); assert.equal((await Q(40)).yozuvlar.length, 1);
    await hook(msg(7, 914, 'скажи когда доллар будет 13 000')); assert.match(xb().text, /Договорились/); await kq(12303.85);
    // oy yakuni va rasmi
    await hook(msg(40, 920, '/yakun')); assert.match(xb().text, /yakuni[\s\S]*Chiqim: 35 000/); assert.ok(tm().includes('?yakun='));
    const jpg = Buffer.concat([Buffer.from([255, 216, 255, 224]), Buffer.alloc(500)]), rs = (b, id = 40) => fetch(A + '/api/rasm', { method: 'POST', headers: { Authorization: 'tma ' + initData(id) }, body: b }).then(r => r.status);
    assert.equal(await rs(jpg), 200); assert.equal(ch.at(-1)[0], 'rasm'); assert.equal(ch.at(-1)[1].chat_id, 40); assert.match(ch.at(-1)[1].b, /start=d[0-9a-f]{12}/); assert.equal(await rs(Buffer.from('<svg>')), 400); assert.equal(await rs(Buffer.concat([jpg, Buffer.alloc(1e6)])), 400);
    // oilaviy hisob
    await hook(msg(50, 1000, '/start')); await hook(msg(50, 1001, 'balans 1 mln')); await hook(msg(50, 1002, 'obed 35 ming')); await hook(msg(51, 1003, '/start')); await hook(msg(51, 1004, 'balans 700 ming')); await hook(msg(51, 1005, 'taksi 10 ming'));
    const havola = async (id, n) => { await hook(msg(id, n, '/oila')); assert.ok(tm().includes('"oc"')); await hook(bos(id, 'oc')); return xb().text.match(/start=(f[0-9a-f]{32})/)[1]; };
    const h0 = await havola(50, 1006), h1 = await havola(50, 1007); await hook(msg(51, 1008, '/start ' + h0)); assert.match(xb().text, /eskirgan/); await hook(msg(50, 1009, '/start ' + h1)); assert.match(xb().text, /sizning havolangiz/);
    await hook(msg(51, 1010, '/start ' + h1)); assert.match(xb().text, /sizni umumiy hisobga chaqirdi/); assert.equal((await Q(51)).yozuvlar[0].i, 'Taksi');   // rozilik bermaguncha hech narsa o'zgarmaydi
    await hook(bos(52, 'oj:' + 'a'.repeat(32))); await hook(bos(51, 'oj:' + h1.slice(1))); assert.ok(songi(50).text.includes("qo'shildi")); await hook(bos(52, 'oj:' + h1.slice(1))); assert.match(oxir(1), /eskirgan/); assert.equal((await Q(52)).yozuvlar.length, 0);
    assert.deepEqual(await BU(51), [1000000 - 0, 0].map((x, i) => i ? 0 : 965000)); await hook(msg(51, 1002, 'taksi 20 ming')); assert.deepEqual(await BU(50), [945000, 0]);   // xabar raqami bir xil, yozuv aralashmaydi
    d = await Q(50); assert.equal(d.yozuvlar.find(y => y.s === 20000).a, 51); assert.equal(d.oila[0], ''); assert.ok(d.oila[51]); await hook(msg(50, 1011, '/oila')); assert.match(xb().text, /Umumiy balans: 945 000 so'm\n\n👤 Siz\nshu oy sarfladi: 35 000 so'm\n\n👤 S\nshu oy sarfladi: 20 000 so'm[\s\S]*• S: Taksi, 20 000 so'm/); await hook(msg(51, 1012, '/oila')); assert.ok(!tm().includes('"oc"')); await hook(bos(51, 'oc')); assert.match(xb().text, /faqat hisob egasi/); await hook(bos(51, 'or:50:1')); assert.equal((await Q(50)).yozuvlar.length, 2);
    await hook(msg(51, 1013, "ovqatga limit 100 ming")); let n0 = ch.length; await hook(msg(50, 1014, 'obed 60 ming')); assert.deepEqual(ch.slice(n0).filter(x => /⚠️/.test(x[1].text)).map(x => x[1].chat_id).sort(), [50, 51]);
    await hook(msg(51, 1015, "sayohat uchun 3 mln yig'moqchiman")); assert.equal((await G(50))[0].nom, 'Sayohat'); await hook(msg(50, 1016, 'Olimga 50 ming qarz berdim, ertagacha')); e = await esl(); assert.deepEqual(e.map(x => x[1].chat_id).filter(x => x === 50 || x === 51).sort(), [50, 51]);
    await hook(msg(50, 1017, 'har oy 5-sanada internet 100 ming')); await d1(`UPDATE takror SET n='${kunQ(0)}', oy='${oyb}' WHERE odam=50`); e = await cron('5-55/10 4-5 * * *'); assert.deepEqual(e.map(x => x.chat_id).sort(), [50, 51]);
    await hook(bos(51, `th:tg1017m50:${oyb}`)); await hook(bos(50, `ty:tg1017m50:${oyb}`)); assert.equal((await Q(50)).yozuvlar.filter(y => y.i === 'Internet').length, 1);
    await hook(msg(51, 1018, '/excel')); assert.match(ch.at(-1)[1].b, /name="chat_id"\r\n\r\n51/); await sor('lugat', 51, { zzoila: 'uy' }); assert.equal((await Q(50)).lugat.zzoila, undefined);
    await d1(`INSERT INTO yozuv VALUES(50,'oy1','chiqim',77000,'uy','','${new Date(Date.UTC(+oyb.slice(0, 4), +oyb.slice(5) - 2, 15)).toISOString().slice(0, 10)}',5,0,'',0)`);
    await hook(msg(51, 1019, '/ochirish')); await hook(bos(51, 'hs')); assert.ok(ch.some(x => /hisob egasida qoladi/.test(x[1].text))); await hook(bos(51, 'tz')); assert.ok(ch.some(x => /Hisobingiz umumiy, unda/.test(x[1].text))); await hook(bos(51, 'tt')); assert.ok((await Q(50)).yozuvlar.length > 0); await hook(bos(51, 'ox')); await hook(bos(51, 'ox:51:1')); assert.match(songi(50).text, /endi umumiy hisobda emas/); assert.deepEqual(await BU(51), [690000, 0]); assert.equal((await Q(51)).yozuvlar.length, 1); assert.deepEqual((await Q(50)).oila, {});
    const h2 = await havola(50, 1020); await hook(bos(51, 'oj:' + h2.slice(1))); await hook(bos(50, 'or:51')); assert.match(oxir(1), /chiqaramizmi/); await hook(bos(50, 'or:51:1')); assert.match(songi(51).text, /emassiz/); assert.equal((await Q(51)).yozuvlar.length, 1);
    const h3 = await havola(50, 1021); await hook(bos(51, 'oj:' + h3.slice(1))); await hook(bos(51, 'hammasi')); assert.equal((await Q(51)).yozuvlar.length, 0); assert.ok((await Q(50)).yozuvlar.length > 3);
    const h4 = await havola(50, 1022); await hook(bos(53, 'oj:' + h4.slice(1))); await hook(bos(50, 'hammasi')); assert.match(songi(53).text, /egasi ma'lumotini o'chirdi/); assert.equal((await Q(53)).yozuvlar.length, 0); await hook(msg(53, 1023, 'obed 5 ming')); assert.equal((await Q(50)).yozuvlar.length, 0);
    await hook(msg(7, 1024, '/oila')); assert.match(xb().text, /Семейный счёт/); await hook(msg(7, 1025, 'хочу накопить 5 млн на телефон')); assert.match(xb().text, /Цель поставлена/); await hook(msg(7, 1026, '/yakun')); assert.match(xb().text, /Итоги/);
    for (const [, x] of ch) for (const t of (x.reply_markup?.inline_keyboard || []).flat()) assert.ok(!t.callback_data || Buffer.byteLength(t.callback_data) <= 64, t.callback_data);
    // balansni birlashtirish: 2 mln + 5 mln = 7 mln; har kimning ulushi, chiqqanda pul ko'paymaydi ham, kamaymaydi ham
    const nomli = (id, first_name, u) => { (u.message || u.callback_query).from.first_name = first_name; return u; }, D = u => hook(nomli(70, 'Diyor', u)), I = u => hook(nomli(71, 'Islom', u));
    await D(msg(70, 1100, 'balans 2 mln')); await I(msg(71, 1101, 'balans 5 mln, 100 dollar')); const b1 = await havola(70, 1102);
    await I(msg(71, 1103, '/start ' + b1)); assert.match(xb().text, /Sizning balansingiz: 5 000 000 so'm va \$100/); assert.ok(tm().includes(`oj:${b1.slice(1)}:1`));
    for (let i = 0; i < 2; i++) await I(bos(71, `oj:${b1.slice(1)}:1`)); assert.deepEqual(await BU(70), [7000000, 10000]); assert.match(songi(70).text, /Islom o'z balansini ham qo'shdi: 5 000 000 so'm va \$100\. Umumiy balans: 7 000 000/);
    await D(msg(70, 1104, '500 mingga atir oldim')); await I(msg(71, 1105, '400 mingga soat oldim')); await D(msg(70, 1106, '/oila'));
    assert.match(xb().text, /Umumiy balans: 6 100 000 so'm va \$100\n\n👤 Siz: 1 500 000 so'm qoldi\nshu oy sarfladi: 500 000 so'm\n\n👤 Islom: 4 600 000 so'm va \$100 qoldi\nshu oy sarfladi: 400 000 so'm\n\n🛍 Oxirgi xarajatlar:/); assert.match(xb().text, /• Islom: Soat oldim, 400 000 so'm/); assert.match(xb().text, /• Siz: Atir oldim, 500 000/);
    await I(msg(71, 1107, 'balans 6 mln')); await D(msg(70, 1108, '/oila')); assert.match(xb().text, /Siz: 1 500 000 so'm qoldi[\s\S]*Islom: 4 500 000/); await D(msg(70, 1109, 'balans 7 mln')); await D(msg(70, 1110, '/oila')); assert.match(xb().text, /Siz: 2 500 000 so'm qoldi[\s\S]*Islom: 4 500 000/);
    await I(bos(71, 'op:1')); assert.deepEqual(await BU(70), [7000000, 10000]);
    await Promise.all([I(bos(71, 'ox:71:1')), I(bos(71, 'ox:71:1'))]); assert.deepEqual(await BU(70), [2500000, 0]); assert.deepEqual(await BU(71), [4500000, 10000]);
    // qayta, avval pulsiz qo'shiladi, keyin birlashtiradi: eski yozuvlari ulushiga ikki marta kirmaydi
    const b2 = await havola(70, 1111); await I(bos(71, 'oj:' + b2.slice(1))); assert.deepEqual(await BU(70), [2500000, 0]); await I(msg(71, 1112, 'taksi 100 ming')); await I(msg(71, 1113, '/oila')); assert.ok(tm().includes('"op"')); await I(bos(71, 'op')); assert.match(oxir(1), /4 500 000 so'm va \$100 umumiy balansga/); await I(bos(71, 'op:1'));
    assert.deepEqual(await BU(70), [6900000, 10000]); await D(msg(70, 1114, '/oila')); assert.match(xb().text, /Islom: 4 400 000 so'm va \$100 qoldi/); await D(bos(70, 'or:71:1')); assert.deepEqual([await BU(70), await BU(71)], [[2500000, 0], [4400000, 10000]]); assert.match(songi(71).text, /Ulushingiz o'zingizga qaytdi: 4 400 000/);
    const b3 = await havola(70, 1115); await I(bos(71, `oj:${b3.slice(1)}:1`)); await I(msg(71, 1116, 'taksi 100 ming')); await D(bos(70, 'hammasi')); assert.deepEqual(await BU(71), [4300000, 10000]);
    // qayerdan kelgan: faqat yangi odam va faqat ro'yxatdagi manba
    await hook(msg(80, 1200, '/start instagram')); await hook(msg(80, 1201, 'obed 5 ming')); await hook(msg(81, 1202, '/start instagram')); await hook(msg(82, 1203, '/start kanal')); await hook(msg(82, 1204, '/start instagram')); await hook(msg(83, 1205, '/start toString')); await hook(msg(71, 1206, '/start instagram'));
    await hook(msg(20, 1207, '/statistika')); assert.match(songi(20).text, /Qayerdan kelgan\n• Instagram: 2, yozuv qilgan: 1\n• Telegram kanal: 1, yozuv qilgan: 0$/);
    // /odamlar: ism faqat xabar ko'rsatilib, odam davom etgach saqlanadi; egasidan boshqaga ko'rinmaydi
    { const N = (u, first_name, username) => { Object.assign((u.message || u.callback_query).from, { first_name, username }); return u; }, xabarlar = re => tan.filter(x => x[1].chat_id === 20 && re.test(x[1].text)).length, royx = async n => { await hook(msg(20, n, '/odamlar')); return songi(20).text; };
      await hook(N(msg(90, 1250, '/start instagram'), 'Nodira', 'nodira_x')); assert.equal(xabarlar(/Nodira/), 0); await hook(N(bos(90, 'tl:uz'), 'Nodira', 'nodira_x')); assert.match(songi(90).text, /bot egasi ismingiz va username/);
      assert.doesNotMatch(await royx(1251), /Nodira/); await Promise.all([1252, 1253].map(n => hook(N(msg(90, n, 'balans 987 ming'), 'Nodira', 'nodira_x')))); assert.equal(xabarlar(/Yangi odam: Nodira \(@nodira_x\)\n📣 Instagram orqali/), 1);
      const n1 = tan.length; await hook(N(msg(91, 1254, 'obed 5 ming'), 'Sardor')); assert.ok(tan.slice(n1).some(x => x[1].chat_id === 91 && /Shartlar yangilandi/.test(x[1].text))); assert.doesNotMatch(await royx(1255), /Sardor/);
      const n2 = tan.length; await hook(N(msg(91, 1256, 'non 5 ming'), 'Sardor')); assert.ok(!tan.slice(n2).some(x => /Shartlar yangilandi/.test(x[1].text)));
      const t = await royx(1257); assert.match(t, /Nodira \(@nodira_x\)\n    [\d.]+, Instagram, hali yozuv yo'q/); assert.match(t, /Sardor\n    [\d.]+, ✅ yozuv qilgan/); assert.match(t, /bu siz/); assert.doesNotMatch(t, /987|so'm/);
      await hook(msg(22, 1258, '/odamlar')); assert.doesNotMatch(songi(22).text, /Nodira|Sardor/); await hook(N(bos(90, 'hammasi'), 'Nodira', 'nodira_x')); assert.doesNotMatch(await royx(1259), /Nodira/); }
    // ketma-ket kunlar: kunning birinchi yozuvida bir marta, uzilsa noldan, kechqurun eslatma
    { const e = (id, n, t, old) => { const u = msg(id, n, t); u.message.date = Math.floor(Date.now() / 1000) - old * 86400; return hook(u); }, hm = id => ch.filter(x => x[1].chat_id === id).map(x => x[1].text || '').join('\n#\n');
      for (const K of [92, 93, 94]) { await hook(bos(K, 'tl:' + (K === 94 ? 'ru' : 'uz'))); await hook(msg(K, 1600, '3 mln')); }
      await e(92, 1601, 'obed 10 ming', 5); await e(92, 1602, 'obed 10 ming', 2); await e(92, 1603, 'obed 10 ming', 1); assert.deepEqual((await sor('men', 92))[1].ketma, { n: 2, b: false }); assert.doesNotMatch(hm(92), /🔥|🏆/);
      await e(92, 1604, 'non 5 ming, sut 6 ming', 0); assert.equal(hm(92).match(/🏆 3 kun ketma-ket/g).length, 1); await e(92, 1605, 'choy 5 ming', 0); assert.equal(hm(92).match(/🔥/g).length, 1); assert.deepEqual((await sor('men', 92))[1].ketma, { n: 3, b: true });
      await hook(msg(92, 1606, '/hafta')); assert.match(songi(92).text, /🔥 3 kun ketma-ket/);
      await e(93, 1607, 'obed 10 ming', 1); await e(93, 1608, 'Olimga 50 ming qarz berdim', 0); assert.match(songi(93).text, /🔥 2 kun/);
      await e(94, 1609, 'обед 10 тысяч', 2); await e(94, 1610, 'обед 10 тысяч', 1); for (let i = 0; i < 3; i++) { await fetch(A + '/__scheduled?cron=*/10+15+*+*+*'); await new Promise(r => setTimeout(r, 300)); } assert.equal(hm(94).match(/Не прерывайте серию/g).length, 1); assert.doesNotMatch(hm(92), /uzilib qolmasin/); }
    // yozmay qolganga kechqurun bir marta tugmali taklif: kategoriya, summa, keyin balans
    { const hm = id => ch.filter(x => x[1].chat_id === id).map(x => x[1].text || ''), kech = async () => { for (let i = 0; i < 3; i++) { await fetch(A + '/__scheduled?cron=*/10+15+*+*+*'); await new Promise(r => setTimeout(r, 300)); } }, bb = (id, data, n) => { const u = bos(id, data); u.callback_query.message.message_id = n; return hook(u); };
      for (const K of [105, 106, 107]) await hook(bos(K, 'tl:' + (K === 107 ? 'ru' : 'uz'))); await kech();
      for (const K of [105, 106]) { assert.equal(hm(K).filter(t => /^👋 Boshlash 5/.test(t)).length, 1); assert.ok(!hm(K).some(t => /^🌙/.test(t))); } assert.equal(hm(107).filter(t => /^👋 Начать/.test(t)).length, 1);
      await bb(105, 'bz:ovqat', 1700); assert.match(hm(105).at(-1), /🍽 Ovqat: qancha ketdi/); await bb(105, 'bx:ovqat:3', 1700); await bb(105, 'bx:ovqat:3', 1700); await bb(105, 'bx:oylik:3', 1701); await bb(105, 'bx:ovqat:999', 1702);
      let y = (await sor('men', 105))[1]; assert.deepEqual(y.yozuvlar.map(v => [v.t, v.s, v.k]), [['chiqim', 30000, 'ovqat']]); assert.equal(hm(105).filter(t => /birinchi yozuvingiz tayyor/.test(t)).length, 1);
      await hook(msg(105, 1703, '2 mln')); assert.match(songi(105).text, /Balans: 2 000 000/); assert.equal((await sor('men', 105))[1].yozuvlar.length, 1);
      await bb(106, 'bz:transport', 1704); await hook(msg(106, 1705, '35 ming')); y = (await sor('men', 106))[1]; assert.deepEqual([y.yozuvlar.map(v => [v.s, v.k]), y.boshlangich], [[[35000, 'transport']], 0]); await hook(msg(106, 1706, 'non 5 ming')); assert.ok((await sor('men', 106))[1].yozuvlar.some(v => v.k === 'bozor'));
      await bb(107, 'bz:boshqa', 1707); assert.match(hm(107).at(-1), /Например: одежда/); await bb(107, 'bo', 1707); assert.match(hm(107).at(-1), /^👋/); }
    // firibgarlikdan himoya: qadamlar va belgilar
    { await hook(bos(108, 'tl:uz')); await hook(msg(108, 1800, '/firib')); assert.match(songi(108).text, /kartani bloklang[^]*102 ga/); await hook(msg(108, 1801, 'Meni aldashdi, pulimni yechib olishdi')); assert.match(songi(108).text, /kartani bloklang/);
      await hook(msg(108, 1802, "/firib Siz 5 mln yutdingiz! SMS kodni ayting http://payme-bonus.top")); assert.match(songi(108).text, /Xavf belgisi: 3 ta/); await hook(msg(108, 1803, '/firib salom, qalaysan')); assert.match(songi(108).text, /xavfsiz degani emas/); assert.equal((await sor('men', 108))[1].yozuvlar.length, 0); }
    // kunlik limit: bir marta qo'yiladi, qoldiq har yozuvda, oshsa bir marta ogohlantiradi, kechqurun natija
    { const K = 90; await hook(bos(K, 'tl:uz')); await hook(msg(K, 1500, '3 mln')); await hook(msg(K, 1501, "bugun qancha sarflasam bo'ladi?")); assert.match(songi(K).text, /Kuniga taxminan[^]*Kunlik limit qancha/); await hook(bos(K, 'ls:kun:10')); assert.ok(ch.some(x => x[1].chat_id === K && /Kunlik limit: 0 so'm \/ 100 000/.test(x[1].text || '')));
      await hook(msg(K, 1502, 'obed 35 ming')); assert.ok(ch.some(x => x[1].chat_id === K && /📅 Bugun yana 65 000 so'm/.test(x[1].text || ''))); await hook(msg(K, 1503, 'Olimga 500 ming qarz berdim')); await hook(msg(K, 1504, 'kecha taksi 90 ming')); assert.ok(!ch.some(x => x[1].chat_id === K && /🔴/.test(x[1].text || '') && /limit/.test(x[1].text)));
      await hook(msg(K, 1505, 'kofe 80 ming')); const q = () => ch.filter(x => x[1].chat_id === K && /Bugungi limit tugadi/.test(x[1].text || '')).length; assert.equal(q(), 1); await hook(msg(K, 1506, 'non 5 ming')); assert.equal(q(), 1); assert.match(songi(K).text, /20 000 so'm oshib ketdi|💡/); assert.equal((await sor('men', K))[1].kunlik, 100000);
      for (let i = 0; i < 4; i++) { await fetch(A + '/__scheduled?cron=*/10+15+*+*+*'); await new Promise(r => setTimeout(r, 300)); } assert.equal(ch.filter(x => x[1].chat_id === K && /^🌙 Bugun 120 000 so'm sarfladingiz/.test(x[1].text || '')).length, 1);
      await hook(msg(K, 1507, "kunlik limitni o'chir")); assert.match(songi(K).text, /o'chirildi: Kunlik limit/); }
    // kanal: faqat egasi, faqat tugma bosilganda, ikki marta bosilsa bir marta
    const kp = () => ch.filter(x => x[0] === 'copyMessage'), pb = (id, data, n) => { const u = bos(id, data); u.callback_query.message.message_id = n; return hook(u); };
    await hook(msg(22, 1300, '/kanal @sinov_kanal')); assert.doesNotMatch(songi(22).text, /admin/i); await hook(msg(22, 1301, '/post')); await pb(22, 'pj:0', 1); assert.equal(kp().length, 0);
    await hook(msg(20, 1302, '/post')); assert.match(songi(20).text, /Kanalni ulash/); await hook(msg(20, 1303, '/kanal @sinov_kanal')); assert.match(songi(20).text, /admin emas/); await hook(msg(20, 1304, '/kanal @boshqa')); assert.match(songi(20).text, /topolmadim/);
    kAdmin = true; await hook(msg(20, 1305, '/kanal https://t.me/sinov_kanal')); assert.ok(ch.some(x => x[1].chat_id === 20 && /ulandi/.test(x[1].text))); const rich = () => ch.filter(x => x[0] === 'sendRichMessage');
    assert.equal(rich().length, 1); assert.equal(rich()[0][1].chat_id, 20); const sl = [...rich()[0][1].rich_message.html.matchAll(/img src="([^"]+)"/g)].map(x => x[1]); assert.equal(sl.length, 7); for (const u of sl) assert.equal((await fetch(u)).headers.get('content-type'), 'image/jpeg');
    await Promise.all([pb(20, 'pj:s', 49), pb(20, 'pj:s', 49)]); assert.equal(rich().length, 2); assert.equal(rich()[1][1].chat_id, -100); assert.match(rich()[1][1].reply_markup.inline_keyboard[0][0].url, /start=kanal/); assert.equal(kp().length, 0);
    await hook(msg(20, 1306, '/post')); assert.equal(rich().length, 2); assert.ok(rk().photo.endsWith('/post-2.jpg')); assert.equal(kp().length, 0); assert.equal((await fetch(rk().photo)).status, 200);
    await Promise.all([pb(20, 'pj:0', 50), pb(20, 'pj:0', 50)]); assert.equal(kp().length, 1); assert.deepEqual([kp()[0][1].chat_id, kp()[0][1].message_id], [-100, 50]); assert.ok(ch.some(x => /t\.me\/sinov_kanal\/7/.test(x[1].text)));
    await hook(msg(20, 1307, '/post')); assert.match(songi(20).text, /mayda xarajatlar/); await pb(20, 'po:1', 51); assert.ok(rk().photo.endsWith('/post-3.jpg')); await hook(msg(20, 1308, "/post O'zimning gapim")); assert.equal(songi(20).text, "O'zimning gapim"); await pb(20, 'pj:x', 52); assert.equal(kp().length, 2);
    await hook(msg(20, 1310, '/post boshidan')); assert.equal(rich().length, 3); assert.equal(rich()[2][1].chat_id, 20); await pb(20, 'po:s', 53); assert.ok(rk().photo.endsWith('/post-2.jpg')); await pb(20, 'po:b', 54); assert.equal(rich().length, 4); assert.equal(rich()[3][1].chat_id, 20); assert.equal(kp().length, 2);
    { const vd = () => ch.filter(x => x[0] === 'sendVideo'), nus = () => ch.filter(x => x[0] === 'copyMessage'), n0 = nus().length;
      await hook(msg(20, 1390, '/post video')); assert.equal(vd().length, 1); assert.equal(vd()[0][1].chat_id, 20); assert.ok(vd()[0][1].video.endsWith('/tanga-2.mp4') && vd()[0][1].cover.endsWith('/tanga-2.jpg')); assert.equal(nus().length, n0);
      await Promise.all([pb(20, 'pj:v', 91), pb(20, 'pj:v', 91)]); assert.equal(nus().length, n0 + 1); assert.equal(nus()[n0][1].chat_id, -100); assert.equal(nus()[n0][1].message_id, 91); assert.match(nus()[n0][1].reply_markup.inline_keyboard[0][0].url, /start=kanal/);
      await hook(msg(21, 1391, '/post video')); assert.equal(vd().length, 1);
      await hook(msg(21, 1392, '/post yangiyil')); assert.equal(vd().length, 1); await hook(msg(20, 1393, '/post yangi yil')); assert.equal(vd().length, 2); { const y = vd()[1][1]; assert.ok(y.video.endsWith('/yangiyil-2.mp4') && y.caption.length <= 1024); const [a, b] = await Promise.all([fetch(y.video), fetch(y.cover)]); assert.equal(a.headers.get('content-type'), 'video/mp4'); assert.equal(b.headers.get('content-type'), 'image/jpeg'); } }
    { const { tongMatn } = await import('./src/kurs.js'), { M } = await import('./src/til.js'), q = d => tongMatn(M.uz, { k: 12304, f: 2, d, mb: 1 }, [{ c: 'RUB', k: 147.7, f: -1.96 }], 0); assert.match(q('2026-12-31'), /Oxirgi e'lon qilingan kurs, 31\.12\.2026[^]*147,7 so'm ▼ 2\n/); assert.match(q('2099-01-01'), /Bugungi kurs/); }
    // boshidan boshlash: tozalash balans, qarz qoldig'i va maqsadga tegmaydi, 24 soat qaytariladi
    { const U = 95, tahr = () => ch.filter(x => x[0] === 'editMessageText').at(-1)[1], pul = async () => (await BU(U)).join(), qz = async () => (await Q(U)).qarzlar.map(q => q.r).join();
      await hook(bos(U, 'tl:uz')); await hook(msg(U, 1500, '3 mln')); await hook(msg(U, 1501, 'obed 35 ming')); await hook(msg(U, 1502, 'telefon 100 dollar')); await hook(msg(U, 1503, 'Olimga 500 ming qarz berdim')); await hook(msg(U, 1504, 'Olim 200 ming qaytardi')); await hook(msg(U, 1505, "telefon uchun 5 mln yig'moqchiman"));
      const p0 = await pul(), n0 = (await Q(U)).yozuvlar.length; assert.equal(p0, '2665000,-10000'); assert.equal(await qz(), '300000'); assert.equal(n0, 4);
      await hook(msg(U, 1506, 'Boshidan boshlash')); assert.match(songi(U).text, /Qaysi biri kerak/); await hook(bos(U, 'tz')); assert.match(tahr().text, /4 ta kirim-chiqim/); assert.equal((await Q(U)).yozuvlar.length, 0 + n0);
      await Promise.all([hook(bos(U, 'tt')), hook(bos(U, 'tt'))]); let d = await Q(U); assert.equal(d.yozuvlar.length, 0); assert.equal(await pul(), p0); assert.equal(await qz(), '300000'); assert.equal(d.maqsadlar.length, 1); assert.match(songi(U).text, /qancha pulingiz bor/);
      const qt = ch.filter(x => x[0] === 'editMessageText' && x[1].reply_markup?.inline_keyboard?.[0]?.[0]?.callback_data?.startsWith('bq:')).at(-1)[1].reply_markup.inline_keyboard[0][0].callback_data;
      await hook(bos(U, 'o:tg1501-0')); await hook(bos(U, 'q:tg1501-0')); assert.equal((await Q(U)).yozuvlar.length, 0); assert.equal(await pul(), p0);   // eski tugma tozalanganga tegmaydi
      await hook(msg(U, 1507, '4 mln')); await hook(msg(U, 1508, 'non 8 ming')); assert.equal(await pul(), '3992000,-10000'); assert.equal((await Q(U)).yozuvlar.length, 1);
      await hook(bos(96, qt)); await Promise.all([hook(bos(U, qt)), hook(bos(U, qt))]); assert.equal((await Q(U)).yozuvlar.length, 5); assert.equal(await pul(), '3992000,-10000'); assert.equal(await qz(), '300000');
      await hook(bos(U, 'bq:1700000000000')); assert.match(tahr().text, /24 soat o'tib/); await hook(msg(U, 1509, 'boshidan boshlangan kurs 50 ming')); assert.equal((await Q(U)).yozuvlar.length, 6);
      await hook(msg(U, 1510, '/ochirish')); await hook(bos(U, 'hs')); assert.match(tahr().text, /butunlay o'chadi/); await hook(bos(U, 'hammasi')); d = await Q(U); assert.equal(d.yozuvlar.length + d.qarzlar.length + d.maqsadlar.length + d.boshlangich, 0); }
    { const kan = () => ch.filter(x => x[1].chat_id === -100 && /^send(Message|Photo|Video)$/.test(x[0])), tush = async () => { await fetch(A + '/cdn-cgi/handler/scheduled?cron=' + '*/10 6-7 * * *'.replaceAll(' ', '+') + '&time=' + Date.parse('2026-06-10T07:00:00Z')); await new Promise(r => setTimeout(r, 300)); };
      await tush(); assert.equal(kan().length, 0);                                   // bugun qo'lda joylangan, o'zi chiqarmaydi
      await hook(msg(22, 1400, '/kanal')); assert.doesNotMatch(songi(22).text, /Navbatda/); await pb(22, 'pa:h', 95); assert.equal(kan().length, 0);
      await hook(msg(20, 1401, '/kanal')); assert.match(songi(20).text, /Har kuni 12 da[^]*Yangilik/); await pb(20, 'pa:h', 96);
      assert.equal(kan().length, 1); assert.ok(kan()[0][1].photo.endsWith('/yangi-milliy.jpg')); assert.equal((await fetch(kan()[0][1].photo)).status, 200); assert.match(songi(20).text, /sinov_kanal\/7|Kanalga post chiqardim/);
      await pb(20, 'pa:h', 97); assert.equal(kan().length, 2); assert.match(kan()[1][1].reply_markup.inline_keyboard[0][0].url, /start=kanal/);
      assert.ok(ch.some(x => x[0] === 'sendVideo' && x[1].chat_id === -100 && x[1].video.endsWith('/nega.mp4')) && (await pb(20, 'pa:h', 971), true));
      await tush(); assert.equal(kan().length, 3); await pb(20, 'pa:0', 98); assert.match(songi(20).text, /⏸/); await pb(20, 'pa:1', 99); assert.match(songi(20).text, /✅ Har kuni/);
      { const v = () => ch.filter(x => x[0] === 'sendVideo' && x[1].chat_id === 22).length, n = v(); await hook(msg(22, 1410, 'Bu bot nimaga kerak?')); assert.equal(v(), n + 1); await hook(msg(22, 1411, 'obed 35 ming')); assert.equal(v(), n + 1); const u = ch.filter(x => x[0] === 'sendVideo').pop()[1]; for (const [f, t] of [[u.video, 'video/mp4'], [u.cover, 'image/jpeg']]) assert.equal((await fetch(f)).headers.get('content-type'), t); } }
    await hook(msg(22, 1309, '/yordam')); assert.match(songi(22).text, /@sinov_kanal/);
    const kn = await import('./src/kanal.js'); for (const p of [...kn.POSTLAR, ...kn.YANGILIK]) assert.ok(p.t.length <= (p.rasm ? 1024 : 4096));
    // ertalabki kurs
    const TONG = '2-57/5 4 * * *', kun1 = (d, f) => d1(`UPDATE tizim SET qiymat='{"k":12303.85,"f":${f},"d":"${d}","mb":1,"v":${Date.now()}}' WHERE kalit='kurs'`), tong = async () => { const r = []; for (;;) { const x = await cron(TONG); if (!x.length) return r; r.push(...x); } };
    await kun1('2027-01-01', 85.4); e = await tong(); assert.equal(new Set(e.map(x => x.chat_id)).size, e.length); const tx = id => e.find(x => x.chat_id === id)?.text;
    assert.equal(tx(71).replace("Oxirgi e'lon qilingan kurs", 'Bugungi kurs'), "☀️ Xayrli tong! Bugungi kurs, 01.01.2027\n\n⚡️ Dollar keskin ko'tarildi: bir kunda 85 so'm (0,7%)\n\n💵 1 dollar = 12 304 so'm ▲ 85\n💶 1 yevro = 14 451 so'm ▼ 20\n🇷🇺 1 rubl = 156,5 so'm ▲ 0,35\n\n👛 Sizdagi $100 ≈ 1 230 385 so'm\n\nMarkaziy bank kursi. Bank va ayirboshlash shoxobchalarida biroz farq qiladi.");
    assert.doesNotMatch(tx(53), /Sizdagi/); assert.match(tx(7), /Доброе утро[\s\S]*Доллар резко вырос/); assert.equal(tx(15), undefined);   // bir oydan beri ishlatmagan
    await I(bos(71, 'tn:0')); await I(msg(71, 1120, '/kurs')); assert.ok(tm().includes('tn:1')); await kun1('2027-01-02', -3); e = await tong(); assert.equal(tx(71), undefined); assert.doesNotMatch(tx(53), /keskin/); await I(bos(71, 'tn:1')); e = await tong(); assert.equal(e.length, 1); assert.deepEqual(await tong(), []);
    if (process.env.EKRAN) await require(process.env.EKRAN)({ A, initData, sor });
    console.log('Hamma sinovdan o\'tdi');
  } catch (e) { kod = 1; console.error(e, '\n', log.slice(-1500)); }
  process.kill(-w.pid); s.close(); s.closeAllConnections(); process.exit(kod);
})();
