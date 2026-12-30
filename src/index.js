// Cho'ntak serveri: Telegram bot, Mini App uchun API va D1 baza.
import Tahlil from '../public/tahlil.js';
const { tahlil, KATEGORIYALAR: KAT, orgatilgan } = Tahlil;

const ENG_KOP_YOZUV = 20000, OVOZ_SONIYA = 60, OVOZ_KUNIGA = 40, UMR = 48 * 3600;
const matnBayt = s => new TextEncoder().encode(s);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const json = (d, status = 200) => Response.json(d, { status, headers: { 'Cache-Control': 'no-store' } });
const kun = (oldin = 0) => new Date(Date.now() + 5 * 3600e3 - oldin * 86400e3).toISOString().slice(0, 10);   // Toshkent
const pul = n => (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, ' ') + " so'm";
const nomi = k => Object.hasOwn(KAT, k) ? KAT[k][0] : 'Boshqa';
class Xato extends Error { constructor(status, m) { super(m); this.status = status; } }

// --- baza ---
let tayyor;
const baza = env => tayyor ??= env.DB.batch([
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS odam(id INTEGER PRIMARY KEY, qoshildi TEXT NOT NULL, sozlama TEXT NOT NULL DEFAULT '{}', lugat TEXT NOT NULL DEFAULT '{}')`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS yozuv(odam INTEGER NOT NULL, id TEXT NOT NULL, t TEXT NOT NULL, s INTEGER NOT NULL, k TEXT NOT NULL,
    i TEXT NOT NULL, d TEXT NOT NULL, v INTEGER NOT NULL, o INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(odam, id)) WITHOUT ROWID`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS ovoz(odam INTEGER PRIMARY KEY, d TEXT NOT NULL, n INTEGER NOT NULL)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS tizim(kalit TEXT PRIMARY KEY, qiymat TEXT NOT NULL)`),
]).catch(e => { tayyor = null; throw e; });
const royxatga = (env, id) => env.DB.prepare('INSERT OR IGNORE INTO odam(id, qoshildi) VALUES(?, ?)').bind(id, kun()).run();
const qoshish = (env, odam, id, y, almash) => env.DB.prepare(`INSERT INTO yozuv(odam,id,t,s,k,i,d,v,o) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(odam,id) DO ${
  almash ? 'UPDATE SET t=excluded.t,s=excluded.s,k=excluded.k,i=excluded.i,d=excluded.d,v=excluded.v,o=excluded.o' : 'NOTHING'}`)
  .bind(odam, id, y.t, y.s, y.k, y.i, y.d, y.v, y.o ? 1 : 0);
const belgila = (env, odam, id, o) => env.DB.prepare('UPDATE yozuv SET o=? WHERE odam=? AND id=?').bind(o ? 1 : 0, odam, id);

// --- Telegram imzosi ---
async function hmac(kalit, matn) {
  const k = await crypto.subtle.importKey('raw', kalit, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return crypto.subtle.sign('HMAC', k, matnBayt(matn));
}
function teng(a, b) {
  if (a.length !== b.length) return false;
  let f = 0;
  for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return f === 0;
}
async function kim(req, env) {
  const p = new URLSearchParams((req.headers.get('Authorization') || '').replace(/^tma /, ''));
  const hash = p.get('hash') || ''; p.delete('hash');
  const matn = [...p].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const togri = hex(await hmac(await hmac(matnBayt('WebAppData'), env.BOT_TOKEN), matn));
  if (!teng(hash, togri) || Date.now() / 1000 - Number(p.get('auth_date')) > UMR) throw new Xato(401, 'kirish');
  const id = JSON.parse(p.get('user') || '{}').id;
  if (!Number.isSafeInteger(id)) throw new Xato(401, 'kirish');
  return id;
}
const maxfiy = async env => hex(await hmac(matnBayt(env.BOT_TOKEN), 'webhook'));

async function tg(env, usul, q = {}) {
  const r = await fetch(`${env.TELEGRAM_API || 'https://api.telegram.org'}/bot${env.BOT_TOKEN}/${usul}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(q) });
  const d = await r.json().catch(() => ({}));
  if (!d.ok) console.log('Telegram', usul, r.status, d.description);
  return d;
}

// --- ovozli xabarni matnga aylantirish (ElevenLabs Scribe). Audio va matn bizda saqlanmaydi. ---
const OVOZ_YOQ = 'Ovozni hozir taniy olmadim. Birozdan keyin qayta yuboring yoki matn qilib yozing.';
const OVOZ_SABAB = [[/permission/, "kalitda Speech to Text ruxsati yo'q"], [/unusual/, "ElevenLabs bepul hisobni server orqali ishlatishga ruxsat bermadi"],
  [/quota|credit|limit/, 'bepul limit tugagan'], [/api_key|authorization/, "kalit noto'g'ri yoki to'liq nusxalanmagan"]];
async function ovozSababi(r) {
  const d = (await r.json().catch(() => ({}))).detail || {};
  const kod = [d.status, d.code, d.type].filter(x => typeof x === 'string').join(' ').toLowerCase().slice(0, 80);
  console.log('ovoz', r.status, kod);
  return `${(OVOZ_SABAB.find(([q]) => q.test(kod)) || [0, "sababi noma'lum"])[1]} [${r.status}${kod ? ' ' + kod : ''}]`;
}
async function ovozMatni(env, odam, v) {
  const kalit = (env.ELEVENLABS_API_KEY || '').trim();
  if (!kalit) return { xato: "Ovozli xabar hali ulanmagan. Hozircha matn qilib yozing, masalan: obed 35 ming" };
  if (v.duration > OVOZ_SONIYA) return { xato: `Ovozli xabar ${OVOZ_SONIYA} soniyadan oshmasin. Qisqaroq qilib qayta yuboring.` };
  const { n } = await env.DB.prepare('INSERT INTO ovoz VALUES(?1, ?2, 1) ON CONFLICT(odam) DO UPDATE SET n=CASE WHEN d=?2 THEN n+1 ELSE 1 END, d=?2 RETURNING n').bind(odam, kun()).first();
  if (n > OVOZ_KUNIGA) return { xato: `Bir kunda ${OVOZ_KUNIGA} tagacha ovozli xabar yuborsa bo'ladi. Bugun matn qilib yozing.` };
  try {
    const f = await tg(env, 'getFile', { file_id: v.file_id });
    if (!f.ok) return { xato: OVOZ_YOQ };
    const a = await fetch(`${env.TELEGRAM_API || 'https://api.telegram.org'}/file/bot${env.BOT_TOKEN}/${f.result.file_path}`, { signal: AbortSignal.timeout(10000) });
    if (!a.ok) return { xato: OVOZ_YOQ };
    const q = new FormData();
    q.append('model_id', 'scribe_v3'); q.append('language_code', 'uzb'); q.append('secondary_language_codes', 'rus');
    q.append('numbers_format', 'digits'); q.append('tag_audio_events', 'false'); q.append('no_verbatim', 'true');
    q.append('file', new File([await a.arrayBuffer()], 'ovoz.ogg', { type: v.mime_type || 'audio/ogg' }));
    const r = await fetch(`${env.OVOZ_API || 'https://api.elevenlabs.io'}/v1/speech-to-text`, { method: 'POST', headers: { 'xi-api-key': kalit }, body: q, signal: AbortSignal.timeout(25000) });
    if (!r.ok) {
      const sabab = await ovozSababi(r);
      return { xato: [401, 402, 403].includes(r.status) ? `Ovoz xizmati ishlamayapti: ${sabab}. Hozircha matn qilib yozing.` : OVOZ_YOQ };
    }
    return { matn: String((await r.json()).text || '').trim() };
  } catch (e) { console.log('ovoz', e.name); return { xato: OVOZ_YOQ }; }
}

// --- API ---
const matnMi = (x, n) => typeof x === 'string' && x.length <= n;
function yozuvTekshir(y) {
  const ok = y && ['kirim', 'chiqim'].includes(y.t) && Number.isSafeInteger(y.s) && y.s > 0 && y.s <= 1e11 && Object.hasOwn(KAT, y.k) &&
    matnMi(y.i, 80) && /^\d{4}-(0\d|1[0-2])-[0-3]\d$/.test(y.d) && Number.isSafeInteger(y.v);
  if (!ok) throw new Xato(400, 'yozuv');
  return y;
}
async function tana(req) {
  const m = await req.text();
  if (m.length > 150000) throw new Xato(413, 'katta');
  let d; try { d = JSON.parse(m); } catch {}
  if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Xato(400, 'json');
  return d;
}
async function api(req, env, yol) {
  const odam = await kim(req, env);
  await baza(env);
  if (req.method === 'GET' && yol === '/api/men') {
    await royxatga(env, odam);
    const [o, y] = await env.DB.batch([env.DB.prepare('SELECT sozlama, lugat FROM odam WHERE id=?').bind(odam),
      env.DB.prepare('SELECT id,t,s,k,i,d,v FROM yozuv WHERE odam=? AND o=0').bind(odam)]);
    return json({ sozlama: JSON.parse(o.results[0].sozlama), lugat: JSON.parse(o.results[0].lugat), yozuvlar: y.results });
  }
  if (req.method !== 'POST') throw new Xato(404, 'yoq');
  const d = await tana(req);
  if (yol === '/api/yozuv') {
    const e = Object.entries(d);
    if (!e.length || e.length > 100) throw new Xato(400, 'soni');
    const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM yozuv WHERE odam=?').bind(odam).first();
    await env.DB.batch(e.map(([id, y]) => {
      if (!/^[\w-]{1,40}$/.test(id)) throw new Xato(400, 'id');
      if (y && Object.keys(y).length === 1 && typeof y.o === 'boolean') return belgila(env, odam, id, y.o);
      if (n >= ENG_KOP_YOZUV) throw new Xato(409, 'joy');
      return qoshish(env, odam, id, yozuvTekshir(y), true);
    }));
  } else if (yol === '/api/sozlama') {
    const rasm = d.rasm || '';
    if (!matnMi(d.ism, 40) || !['toq', 'oq'].includes(d.fon) || !matnMi(rasm, 80000) || rasm && !/^data:image\/jpeg;base64,[\w+/=]+$/.test(rasm)) throw new Xato(400, 'sozlama');
    await env.DB.prepare('UPDATE odam SET sozlama=? WHERE id=?').bind(JSON.stringify({ ism: d.ism, rasm, fon: d.fon }), odam).run();
  } else if (yol === '/api/lugat') {
    const w = Object.entries(d);
    if (w.length > 1000 || w.some(([k, v]) => k.length > 40 || !Object.hasOwn(KAT, v))) throw new Xato(400, 'lugat');
    await env.DB.prepare('UPDATE odam SET lugat=? WHERE id=?').bind(JSON.stringify(d), odam).run();
  } else throw new Xato(404, 'yoq');
  return json({ ok: true });
}

// --- bot ---
const YORDAM = `Menga oddiy qilib yozing, o'zim hisoblab boraman:

• obed 35 ming
• kecha bozorlik 1 mln 200 ming
• non 8000, sut 14 ming
• oylik tushdi 6 mln

Ovozli xabar yuborsangiz ham bo'ladi 🎙 (ovoz ElevenLabs xizmatida matnga aylantiriladi).

Hisobot, diagramma va tuzatish uchun ilovani oching.

/bugun – bugungi hisob
/oy – shu oy
/ochirish – hamma ma'lumotimni o'chirish`;
const XATO = { summa_yoq: 'Summani topa olmadim. Masalan, bunday yozing: obed 35 ming', valyuta: "Hozircha faqat so'mda hisoblayman. Summani so'mda yozing.",
  katta: 'Summa juda katta chiqdi. Tekshirib qayta yozing.' };

const kartaMatn = y => `${y.t === 'kirim' ? '🟢 Kirim: +' : '🔴 Chiqim: −'}${pul(y.s)}\n${nomi(y.k)}${y.i ? '\n' + y.i : ''}${y.d === kun() ? '' : '\n' + y.d.split('-').reverse().join('.')}`;
const kartaTugma = (id, asos) => ({ inline_keyboard: [[{ text: "O'chirish", callback_data: 'o:' + id }, { text: 'Tuzatish', web_app: { url: asos } }]] });

async function hisob(env, odam, boshi, oxiri, sarlavha) {
  const { results: r } = await env.DB.prepare('SELECT t, k, SUM(s) s FROM yozuv WHERE odam=? AND o=0 AND d>=? AND d<=? GROUP BY t, k ORDER BY s DESC').bind(odam, boshi, oxiri).all();
  const jami = t => r.reduce((a, x) => a + (x.t === t ? x.s : 0), 0);
  if (!r.length) return `${sarlavha}\n\nHali yozuv yo'q.`;
  return `${sarlavha}\n\n🟢 Kirim: ${pul(jami('kirim'))}\n🔴 Chiqim: ${pul(jami('chiqim'))}\n\n` + r.filter(x => x.t === 'chiqim').map(x => `${nomi(x.k)}: ${pul(x.s)}`).join('\n');
}
async function xabar(env, x, asos) {
  if (x.chat?.type !== 'private' || !x.from) return;
  const odam = x.from.id, yoz = (text, q = {}) => tg(env, 'sendMessage', { chat_id: x.chat.id, text, ...q });
  const ochish = { reply_markup: { inline_keyboard: [[{ text: 'Ilovani ochish', web_app: { url: asos } }]] } };
  let matn = (x.text || '').trim();
  const b = matn.startsWith('/') ? matn.split(/[\s@]/)[0].toLowerCase() : '';
  await royxatga(env, odam);
  if (x.voice) {
    await tg(env, 'sendChatAction', { chat_id: x.chat.id, action: 'typing' });
    const o = await ovozMatni(env, odam, x.voice);
    if (o.xato) return yoz(o.xato);
    if (!o.matn) return yoz("Ovozda gap eshitilmadi. Balandroq aytib, qayta yuboring.");
    matn = o.matn;
    await yoz(`🎙 «${matn.slice(0, 1000)}»`);
  }
  if (!matn) return yoz('Hozircha matn va ovozli xabarni tushunaman. Masalan: obed 35 ming');
  if (b === '/start') return yoz(`Salom${x.from.first_name ? ', ' + x.from.first_name : ''}! Men Cho'ntakman, pulingiz qayerga ketayotganini yozib boraman. Ro'yxatdan o'tdingiz, boshlayvering.\n\n` + YORDAM, ochish);
  if (b === '/bugun') return yoz(await hisob(env, odam, kun(), kun(), 'Bugun'), ochish);
  if (b === '/oy') return yoz(await hisob(env, odam, kun().slice(0, 7) + '-01', kun().slice(0, 7) + '-31', 'Shu oy'), ochish);
  if (b === '/ochirish') return yoz("Hamma yozuvlaringiz va sozlamalaringiz butunlay o'chadi. Qaytarib bo'lmaydi. O'chiraymi?",
    { reply_markup: { inline_keyboard: [[{ text: "Ha, hammasini o'chir", callback_data: 'hammasi' }, { text: "Yo'q", callback_data: 'yoq' }]] } });
  if (b) return yoz(YORDAM, ochish);

  const n = tahlil(matn.slice(0, 1000));
  if (n.xato === 'kichik') return yoz(`${n.son} so'mmi yoki ${n.son} mingmi? Aniq qilib yozing, masalan: obed ${n.son} ming`);
  if (n.xato) return yoz(XATO[n.xato]);
  if (n.yozuvlar.length > 20) return yoz("Bitta xabarda ko'pi bilan 20 ta yozuv bo'lsin.");
  const lugat = JSON.parse((await env.DB.prepare('SELECT lugat FROM odam WHERE id=?').bind(odam).first()).lugat);
  const { n: soni } = await env.DB.prepare('SELECT COUNT(*) n FROM yozuv WHERE odam=?').bind(odam).first();
  if (soni >= ENG_KOP_YOZUV) return yoz("Yozuvlar uchun joy to'lgan.");
  const yangi = n.yozuvlar.map((y, i) => [`tg${x.message_id}-${i}`, { t: y.tur, s: y.summa, k: orgatilgan(y.izoh, y.tur, lugat) || y.kategoriya, i: y.izoh, d: kun(y.kun), v: x.date * 1000 + i }]);
  await env.DB.batch(yangi.map(([id, y]) => qoshish(env, odam, id, y, false)));   // Telegram takror yuborsa ham bitta yozuv
  for (const [id, y] of yangi) await yoz(kartaMatn(y), { reply_markup: kartaTugma(id, asos) });
}
async function tugma(env, c, asos) {
  const odam = c.from.id, x = c.message, [amal, id = ''] = (c.data || '').split(':');
  let javob = '';
  if (x) {
    const almash = (text, reply_markup) => tg(env, 'editMessageText', { chat_id: x.chat.id, message_id: x.message_id, text, reply_markup });
    if (amal === 'hammasi') {
      await env.DB.batch([env.DB.prepare('DELETE FROM yozuv WHERE odam=?').bind(odam), env.DB.prepare('DELETE FROM odam WHERE id=?').bind(odam), env.DB.prepare('DELETE FROM ovoz WHERE odam=?').bind(odam)]);
      await almash("Hamma ma'lumotingiz o'chirildi.");
    } else if (amal === 'yoq') await almash("Hech narsa o'chirilmadi.");
    else if (amal === 'o' || amal === 'q') {
      await belgila(env, odam, id, amal === 'o').run();
      const y = await env.DB.prepare('SELECT * FROM yozuv WHERE odam=? AND id=?').bind(odam, id).first();
      if (!y) javob = 'Yozuv topilmadi';
      else if (y.o) await almash(`O'chirildi: ${y.i || nomi(y.k)}, ${pul(y.s)}`, { inline_keyboard: [[{ text: 'Qaytarish', callback_data: 'q:' + id }]] });
      else await almash(kartaMatn(y), kartaTugma(id, asos));
    }
  }
  await tg(env, 'answerCallbackQuery', { callback_query_id: c.id, text: javob });
}

// --- birinchi ochilganda botni shu serverga ulaydi ---
async function sozla(env, asos) {
  if (!env.BOT_TOKEN) return json({ xato: 'token_yoq' }, 500);
  await baza(env);
  const iz = asos + ' ' + (await maxfiy(env)).slice(0, 16);
  const bor = await env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='bot'").first();
  if (bor) { const q = JSON.parse(bor.qiymat); if (q.iz === iz) return json({ bot: q.bot }); }
  const men = await tg(env, 'getMe');
  if (!men.ok) return json({ xato: 'token' }, 500);
  const w = await tg(env, 'setWebhook', { url: asos + '/webhook', secret_token: await maxfiy(env), allowed_updates: ['message', 'callback_query'] });
  if (!w.ok) return json({ xato: 'webhook' }, 500);
  await tg(env, 'setChatMenuButton', { menu_button: { type: 'web_app', text: "Cho'ntak", web_app: { url: asos } } });
  await tg(env, 'setMyCommands', { commands: [{ command: 'bugun', description: 'Bugungi hisob' }, { command: 'oy', description: 'Shu oy' },
    { command: 'yordam', description: 'Qanday ishlatiladi' }, { command: 'ochirish', description: "Ma'lumotlarimni o'chirish" }] });
  await env.DB.prepare("INSERT INTO tizim VALUES('bot', ?) ON CONFLICT(kalit) DO UPDATE SET qiymat=excluded.qiymat").bind(JSON.stringify({ iz, bot: men.result.username })).run();
  return json({ bot: men.result.username });
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), asos = u.origin;
    try {
      if (u.pathname === '/sozla') return await sozla(env, asos);
      if (!env.BOT_TOKEN) return json({ xato: 'token_yoq' }, 500);
      if (u.pathname === '/webhook') {
        if (req.method !== 'POST' || !teng(req.headers.get('X-Telegram-Bot-Api-Secret-Token') || '', await maxfiy(env))) return json({}, 403);
        await baza(env);
        const up = await req.json();
        if (up.message) await xabar(env, up.message, asos);
        else if (up.callback_query) await tugma(env, up.callback_query, asos);
        return json({});
      }
      if (u.pathname.startsWith('/api/')) return await api(req, env, u.pathname);
      return env.ASSETS.fetch(req);
    } catch (e) {
      if (e instanceof Xato) return json({ xato: e.message }, e.status);
      console.error(e);
      return json({ xato: 'server' }, 500);
    }
  },
};
