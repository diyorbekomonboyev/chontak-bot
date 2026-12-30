// Cho'ntak serveri: Telegram bot, Mini App uchun API va D1 baza.
import Tahlil from '../public/tahlil.js';
import { qarzTahlil, qoshKun, farq } from './qarz.js';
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
  // qarz: b='b' sizga qarz, 'o' sizning qarzingiz; m - muddat; e - oxirgi eslatma kuni. Qaytarilgan pul - oddiy yozuv, qtolov uni qarzga bog'laydi.
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS qarz(odam INTEGER NOT NULL, id TEXT NOT NULL, b TEXT NOT NULL, ism TEXT NOT NULL, s INTEGER NOT NULL, m TEXT,
    d TEXT NOT NULL, v INTEGER NOT NULL, o INTEGER NOT NULL DEFAULT 0, e TEXT NOT NULL DEFAULT '', PRIMARY KEY(odam, id)) WITHOUT ROWID`),
  env.DB.prepare(`CREATE INDEX IF NOT EXISTS qarz_m ON qarz(m) WHERE o=0`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS qtolov(odam INTEGER NOT NULL, id TEXT NOT NULL, qarz TEXT NOT NULL, PRIMARY KEY(odam, id)) WITHOUT ROWID`),
  env.DB.prepare(`CREATE INDEX IF NOT EXISTS qtolov_q ON qtolov(odam, qarz)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS tizim(kalit TEXT PRIMARY KEY, qiymat TEXT NOT NULL)`),
]).catch(e => { tayyor = null; throw e; });
const royxatga = (env, id) => env.DB.prepare('INSERT OR IGNORE INTO odam(id, qoshildi) VALUES(?, ?)').bind(id, kun()).run();
const qoshish = (env, odam, id, y, almash) => env.DB.prepare(`INSERT INTO yozuv(odam,id,t,s,k,i,d,v,o) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(odam,id) DO ${
  almash ? 'UPDATE SET t=excluded.t,s=excluded.s,k=excluded.k,i=excluded.i,d=excluded.d,v=excluded.v,o=excluded.o' : 'NOTHING'}`)
  .bind(odam, id, y.t, y.s, y.k, y.i, y.d, y.v, y.o ? 1 : 0);
const belgila = (env, odam, id, o) => env.DB.prepare('UPDATE yozuv SET o=? WHERE odam=? AND id=?').bind(o ? 1 : 0, odam, id);

// --- qarzlar ---
const ENG_KOP_QARZ = 1000;
const QOLDI = `q.s - COALESCE((SELECT SUM(y.s) FROM qtolov t JOIN yozuv y ON y.odam=t.odam AND y.id=t.id WHERE t.odam=q.odam AND t.qarz=q.id AND y.o=0), 0)`;
const ochiqlar = async (env, odam) => (await env.DB.prepare(`SELECT * FROM (SELECT q.id, q.b, q.ism, q.s, q.m, q.d, q.v, ${QOLDI} r FROM qarz q WHERE q.odam=? AND q.o=0) WHERE r>0 ORDER BY m IS NULL, m, d, v`).bind(odam).all()).results;
const qarzOl = (env, odam, id) => env.DB.prepare(`SELECT q.*, ${QOLDI} r, EXISTS(SELECT 1 FROM yozuv y WHERE y.odam=q.odam AND y.id=q.id AND y.o=0) naqd FROM qarz q WHERE q.odam=? AND q.id=?`).bind(odam, id).first();
const sanaYoz = d => d.split('-').reverse().join('.');
function muddatYoz(m) {
  if (!m) return "Muddat qo'yilmagan";
  const n = farq(m, kun());
  return `Muddat: ${sanaYoz(m)} (${n > 1 ? n + ' kun qoldi' : n === 1 ? 'ertaga' : n === 0 ? 'bugun' : `${-n} kun o'tib ketdi`})`;
}
const kimga = q => q.b === 'b' ? `Sizga qarz: ${q.ism}` : `Sizning qarzingiz: ${q.ism}`;
const qarzMatn = q => `🤝 ${kimga(q)}\n` + (q.r <= 0 ? `${pul(q.s)}\n✅ To'liq yopilgan` :
  `${q.r < q.s ? `Qoldi: ${pul(q.r)} (jami ${pul(q.s)})` : pul(q.s)}\n${muddatYoz(q.m)}`) + (q.naqd ? '' : "\nBalansga qo'shilmagan");
const qarzTugma = q => ({ inline_keyboard: [...q.r > 0 ? [[{ text: q.b === 'b' ? 'Hammasi qaytdi' : "Hammasini to'ladim", callback_data: 'qy:' + q.id }]] : [],
  [...q.r > 0 ? [{ text: 'Muddat', callback_data: 'qm:' + q.id }] : [], { text: "O'chirish", callback_data: 'qo:' + q.id }]] });
const MUDDATLAR = [['Ertaga', 1], ['1 hafta', 7], ['2 hafta', 14], ['1 oy', 30], ['3 oy', 90], ['Muddatsiz', 0]];
function royxatMatn(r) {
  if (!r.length) return { text: "🤝 Ochiq qarz yo'q.\n\nQo'shish uchun shunday yozing:\n• Olimga 500 ming qarz berdim, 15-yanvargacha\n• Anvardan 1 mln qarz oldim" };
  const bol = (b, sar) => { const x = r.filter(q => q.b === b); return x.length ? `\n\n${sar}: ${pul(x.reduce((a, q) => a + q.r, 0))}\n` + x.slice(0, 40).map(q => `• ${q.ism}: ${pul(q.r)}${q.m ? `, ${sanaYoz(q.m)}${q.m < kun() ? " ⚠️ muddati o'tgan" : ''}` : ''}`).join('\n') : ''; };
  return { text: '🤝 Qarzlar' + bol('b', '🟢 Sizga qaytarishadi') + bol('o', '🔴 Siz qaytarasiz'),
    tugma: { inline_keyboard: r.slice(0, 20).map(q => [{ text: `${q.ism}: ${pul(q.r)}`, callback_data: 'qk:' + q.id }]) } };
}
const tolovlar = (env, odam, q, id, s, d, v) => [
  qoshish(env, odam, id, { t: q.b === 'b' ? 'kirim' : 'chiqim', s, k: 'qarz', i: `${q.ism}: qarz ${q.b === 'b' ? 'qaytdi' : "to'landi"}`, d, v }, false),
  env.DB.prepare('INSERT OR IGNORE INTO qtolov VALUES(?,?,?)').bind(odam, id, q.id)];
const tolovMatn = (q, s, qoldi) => `✅ ${q.b === 'b' ? `${q.ism} qaytardi` : `${q.ism}: to'ladingiz`}: ${pul(s)}\n${qoldi > 0 ? `Qoldi: ${pul(qoldi)}` : 'Qarz yopildi'}`;
const bekor = id => ({ inline_keyboard: [[{ text: 'Bekor qilish', callback_data: 'o:' + id }]] });
/** Qarzni to'liq yopadi. Ikki marta bosilsa ham bitta to'lov yoziladi. */
async function qarzYop(env, odam, id) {
  const q = await qarzOl(env, odam, id);
  if (!q || q.o || q.r <= 0) return null;
  const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM qtolov WHERE odam=? AND qarz=?').bind(odam, id).first();
  const y = `y${n}-${id}`;
  await env.DB.batch(tolovlar(env, odam, q, y, q.r, kun(), Date.now()));
  return { text: tolovMatn(q, q.r, 0), tugma: bekor(y) };
}
const qarzBelgi = (env, odam, id, o) => env.DB.batch([env.DB.prepare('UPDATE qarz SET o=? WHERE odam=? AND id=?').bind(o ? 1 : 0, odam, id), belgila(env, odam, id, o)]);

const QARZ_XATO = {
  qancha: 'Qancha qaytganini summa bilan yozing. Masalan: Olim 200 ming qaytardi',
  kim: "Kim bilan ekanini ham yozing. Masalan: Olimga 500 ming qarz berdim",
  yon: "Kim kimga qarz ekanini tushunmadim. Shunday yozing:\n• Olimga 500 ming qarz berdim\n• Olimdan 500 ming qarz oldim\n• Olim 200 ming qaytardi",
  summa: 'Qancha ekanini ham yozing. Masalan: Olimga 500 ming qarz berdim',
  sana: 'Har bir qarzni alohida xabarda yozing, muddatlari aralashib ketmasin.',
};
/** Qarz haqidagi gapni bajaradi; javoblar ro'yxati yoki null (qarz haqida emas). */
async function qarzGap(env, odam, matn, pref, vaqt, asos) {
  if (!/(qarz|nasiya|qaytar|to'?la|uz)|[қКк]арз|насия|қайтар|тўла|уз/iu.test(matn.replace(/[ʻʼ‘’`´]/g, "'"))) return null;
  const ochiq = await ochiqlar(env, odam), n = qarzTahlil(matn, kun(), ochiq);
  if (!n) return null;
  if (n.royxat) return [royxatMatn(ochiq)];
  if (n.xato === 'kop') return [{ text: `"${n.son}" ga o'xshash bir nechta ism bor. To'liqroq yozing yoki /qarz dan tanlang.` }];
  if (n.xato) return [{ text: n.xato === 'kichik' ? kichik(n.son) : QARZ_XATO[n.xato] || XATO[n.xato] }];
  if (n.amallar.length > 20) return [{ text: KOP }];
  if (n.amallar.some(a => a.mos === 'kop')) return [{ text: `"${n.amallar.find(a => a.mos === 'kop').ism}" ga o'xshash bir nechta ism bor. To'liqroq yozing yoki /qarz dan tanlang.` }];
  // Telegram xabarni takror yuborsa, ikkinchi marta bajarmaymiz
  if (await env.DB.prepare("SELECT 1 FROM yozuv WHERE odam=?1 AND id>=?2 AND id<?3 UNION ALL SELECT 1 FROM qarz WHERE odam=?1 AND id>=?2 AND id<?3").bind(odam, pref + '-', pref + '.').first()) return [];
  const { n: soni, q: qsoni } = await env.DB.prepare('SELECT (SELECT COUNT(*) FROM yozuv WHERE odam=?1) n, (SELECT COUNT(*) FROM qarz WHERE odam=?1) q').bind(odam).first();
  if (soni >= ENG_KOP_YOZUV || qsoni >= ENG_KOP_QARZ) return [{ text: TOLGAN }];
  const ish = [], javob = [], qoldi = new Map(ochiq.map(q => [q.id, q.r]));
  let lugat;
  for (const [i, a] of n.amallar.entries()) {
    const id = `${pref}-${i}`, v = vaqt + i;
    if (a.tur === 'oddiy') {
      const y = yozuvga(a.y, v, lugat ??= await lugatOl(env, odam));
      ish.push(qoshish(env, odam, id, y, false)); javob.push({ text: kartaMatn(y), tugma: kartaTugma(id, asos) });
    } else if (a.tur === 'muddat') {
      const q = a.mos[0];
      if (a.mos.length > 1) return [{ text: `${q.ism} bilan bir nechta ochiq qarz bor. /qarz dan keraklisini tanlab, Muddat ni bosing.` }];
      ish.push(env.DB.prepare("UPDATE qarz SET m=?, e='' WHERE odam=? AND id=?").bind(a.m, odam, q.id));
      javob.push({ text: qarzMatn({ ...q, m: a.m, naqd: 1 }), tugma: qarzTugma(q) });
    } else if (a.tur === 'yangi') {
      const q = { id, b: a.b, ism: a.ism, s: a.s, r: a.s, m: a.m, naqd: a.naqd };
      ish.push(env.DB.prepare('INSERT OR IGNORE INTO qarz(odam,id,b,ism,s,m,d,v) VALUES(?,?,?,?,?,?,?,?)').bind(odam, id, a.b, a.ism, a.s, a.m, a.d, v));
      if (a.naqd) ish.push(qoshish(env, odam, id, { t: a.b === 'b' ? 'chiqim' : 'kirim', s: a.s, k: 'qarz', i: `${a.ism}: qarz ${a.b === 'b' ? 'berildi' : 'olindi'}`, d: a.d, v }, false));
      javob.push({ text: qarzMatn(q), tugma: qarzTugma(q) });
    } else {
      const mos = a.mos.filter(q => qoldi.get(q.id) > 0), jami = mos.reduce((x, q) => x + qoldi.get(q.id), 0);
      if (!mos.length) return [{ text: `${a.ism} bilan bunday ochiq qarz topilmadi, hech narsa yozmadim. Ro'yxat: /qarz` }];
      if (a.s > jami) return [{ text: `${a.ism} bilan qarz qoldig'i ${pul(jami)}, siz ${pul(a.s)} yozdingiz. Tekshirib qayta yozing.` }];
      let s = a.s ?? jami;
      for (const [j, q] of mos.entries()) {
        const x = Math.min(s, qoldi.get(q.id));
        if (x <= 0) break;
        s -= x; qoldi.set(q.id, qoldi.get(q.id) - x);
        ish.push(...tolovlar(env, odam, q, `${id}-${j}`, x, a.d, v));
        javob.push({ text: tolovMatn(q, x, qoldi.get(q.id)), tugma: bekor(`${id}-${j}`) });
      }
    }
  }
  await env.DB.batch(ish);
  return javob;
}
/** Muddati ertaga, bugun yoki kecha bo'lgan qarzlarni kuniga bir marta eslatadi. */
async function eslat(env) {
  await baza(env);
  const b = kun(), er = qoshKun(b, 1), ke = qoshKun(b, -1);
  const { results: r } = await env.DB.prepare(`WITH a AS (SELECT * FROM (SELECT q.odam, q.b, q.ism, q.m, ${QOLDI} r FROM qarz q WHERE q.o=0 AND q.m IN (?1, ?2, ?3) AND q.e<>?1) WHERE r>0)
    SELECT * FROM a WHERE odam IN (SELECT DISTINCT odam FROM a ORDER BY odam LIMIT 40) ORDER BY odam, m`).bind(b, er, ke).all();
  if (!r.length) return;
  const g = Map.groupBy(r, q => q.odam);
  await Promise.all([...g].map(([odam, q]) => tg(env, 'sendMessage', { chat_id: odam, reply_markup: { inline_keyboard: [[{ text: 'Qarzlar', callback_data: 'ql' }]] },
    text: '🔔 Qarz eslatmasi\n\n' + q.slice(0, 30).map(x => `• ${x.m === er ? 'Ertaga' : x.m === b ? 'Bugun' : 'Muddati kecha edi'}: ${x.b === 'b' ? `${x.ism} sizga ${pul(x.r)} qaytaradi` : `siz ${pul(x.r)} qaytarasiz (${x.ism})`}`).join('\n') }).catch(e => console.log('eslatma', e.name))));
  await env.DB.prepare('UPDATE qarz SET e=?1 WHERE o=0 AND m IN (?1, ?2, ?3) AND odam IN (SELECT value FROM json_each(?4))').bind(b, er, ke, JSON.stringify([...g.keys()])).run();
}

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
    return json({ sozlama: JSON.parse(o.results[0].sozlama), lugat: JSON.parse(o.results[0].lugat), yozuvlar: y.results, qarzlar: await ochiqlar(env, odam) });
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
  } else if (yol === '/api/qarz') {
    if (!/^[\w-]{1,30}$/.test(d.id)) throw new Xato(400, 'id');
    if (matnMi(d.matn, 1000)) { const j = await qarzGap(env, odam, d.matn, 'i' + d.id.replaceAll('-', '_'), Date.now(), new URL(req.url).origin); return json({ javob: j && j.map(x => x.text) }); }
    if (d.amal === 'yop') { const j = await qarzYop(env, odam, d.id); return json({ javob: j ? [j.text] : ['Bu qarz allaqachon yopilgan.'] }); }
    if (d.amal !== 'ochir') throw new Xato(400, 'amal');
    await qarzBelgi(env, odam, d.id, true);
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

Qarzlar 🤝
• Olimga 500 ming qarz berdim, 15-yanvargacha
• Anvardan 1 mln qarz oldim
• Olim 200 ming qaytardi
Muddatidan bir kun oldin va o'sha kuni eslataman.

Ovozli xabar yuborsangiz ham bo'ladi 🎙 (ovoz ElevenLabs xizmatida matnga aylantiriladi).

Hisobot, diagramma va tuzatish uchun ilovani oching.

/bugun – bugungi hisob
/oy – shu oy
/qarz – qarzlar ro'yxati
/ochirish – hamma ma'lumotimni o'chirish`;
const XATO = { summa_yoq: 'Summani topa olmadim. Masalan, bunday yozing: obed 35 ming', valyuta: "Hozircha faqat so'mda hisoblayman. Summani so'mda yozing.",
  katta: 'Summa juda katta chiqdi. Tekshirib qayta yozing.' };

const KOP = "Bitta xabarda ko'pi bilan 20 ta yozuv bo'lsin.", TOLGAN = "Yozuvlar uchun joy to'lgan.";
const kichik = n => `${n} so'mmi yoki ${n} mingmi? Aniq qilib yozing, masalan: obed ${n} ming`;
const lugatOl = async (env, odam) => JSON.parse((await env.DB.prepare('SELECT lugat FROM odam WHERE id=?').bind(odam).first())?.lugat || '{}');
const yozuvga = (y, v, lugat) => ({ t: y.tur, s: y.summa, k: orgatilgan(y.izoh, y.tur, lugat) || y.kategoriya, i: y.izoh, d: kun(y.kun), v });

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
  if (b === '/qarz') { const j = royxatMatn(await ochiqlar(env, odam)); return yoz(j.text, j.tugma && { reply_markup: j.tugma }); }
  if (b) return yoz(YORDAM, ochish);
  const qj = await qarzGap(env, odam, matn.slice(0, 1000), 'tg' + x.message_id, x.date * 1000, asos);
  if (qj) { for (const j of qj) await yoz(j.text, j.tugma && { reply_markup: j.tugma }); return; }

  const n = tahlil(matn.slice(0, 1000));
  if (n.xato === 'kichik') return yoz(kichik(n.son));
  if (n.xato) return yoz(XATO[n.xato]);
  if (n.yozuvlar.length > 20) return yoz(KOP);
  const lugat = await lugatOl(env, odam);
  const { n: soni } = await env.DB.prepare('SELECT COUNT(*) n FROM yozuv WHERE odam=?').bind(odam).first();
  if (soni >= ENG_KOP_YOZUV) return yoz(TOLGAN);
  const yangi = n.yozuvlar.map((y, i) => [`tg${x.message_id}-${i}`, yozuvga(y, x.date * 1000 + i, lugat)]);
  await env.DB.batch(yangi.map(([id, y]) => qoshish(env, odam, id, y, false)));   // Telegram takror yuborsa ham bitta yozuv
  for (const [id, y] of yangi) await yoz(kartaMatn(y), { reply_markup: kartaTugma(id, asos) });
}
async function tugma(env, c, asos) {
  const odam = c.from.id, x = c.message, [amal, id = '', son] = (c.data || '').split(':');
  let javob = '';
  if (x) {
    const almash = (text, reply_markup) => tg(env, 'editMessageText', { chat_id: x.chat.id, message_id: x.message_id, text, reply_markup });
    if (amal === 'hammasi') {
      await env.DB.batch([env.DB.prepare('DELETE FROM yozuv WHERE odam=?').bind(odam), env.DB.prepare('DELETE FROM odam WHERE id=?').bind(odam), ...['ovoz', 'qarz', 'qtolov'].map(j => env.DB.prepare(`DELETE FROM ${j} WHERE odam=?`).bind(odam))]);
      await almash("Hamma ma'lumotingiz o'chirildi.");
    } else if (amal === 'yoq') await almash("Hech narsa o'chirilmadi.");
    else if (amal === 'ql') {
      const j = royxatMatn(await ochiqlar(env, odam));
      await tg(env, 'sendMessage', { chat_id: x.chat.id, text: j.text, reply_markup: j.tugma });
    } else if (['qk', 'qy', 'qm', 'qd', 'qo', 'qq'].includes(amal)) {
      if (amal === 'qo' || amal === 'qq') await qarzBelgi(env, odam, id, amal === 'qo');
      if (amal === 'qd') await env.DB.prepare("UPDATE qarz SET m=?, e='' WHERE odam=? AND id=?").bind(+son ? kun(-son) : null, odam, id).run();
      const y = amal === 'qy' && await qarzYop(env, odam, id), q = !y && await qarzOl(env, odam, id);
      if (y) await almash(y.text, y.tugma);
      else if (!q) javob = 'Qarz topilmadi';
      else if (amal === 'qk') await tg(env, 'sendMessage', { chat_id: x.chat.id, text: qarzMatn(q), reply_markup: qarzTugma(q) });
      else if (amal === 'qm') await almash(qarzMatn(q) + '\n\nQachongacha?', { inline_keyboard: [0, 3].map(i => MUDDATLAR.slice(i, i + 3).map(([text, n]) => ({ text, callback_data: `qd:${id}:${n}` }))) });
      else if (q.o) await almash(`O'chirildi: ${kimga(q)}, ${pul(q.s)}`, { inline_keyboard: [[{ text: 'Qaytarish', callback_data: 'qq:' + id }]] });
      else await almash(qarzMatn(q), qarzTugma(q));
    } else if (amal === 'o' || amal === 'q') {
      await belgila(env, odam, id, amal === 'o').run();
      const y = await env.DB.prepare('SELECT * FROM yozuv WHERE odam=? AND id=?').bind(odam, id).first();
      if (!y) javob = 'Yozuv topilmadi';
      else if (y.o) await almash(`O'chirildi: ${y.i || nomi(y.k)}, ${pul(y.s)}`, { inline_keyboard: [[{ text: 'Qaytarish', callback_data: 'q:' + id }]] });
      else await almash(kartaMatn(y), kartaTugma(id, asos));
    }
  }
  await tg(env, 'answerCallbackQuery', { callback_query_id: c.id, text: javob });
}

// Buyruqlar menyusi o'zgarsa (yangi BUYRUQ_V), bot ulangan bo'lsa ham o'zi yangilanadi
const BUYRUQ_V = '2';
let buyruqOk;
async function buyruqlar(env) {
  const r = await tg(env, 'setMyCommands', { commands: [{ command: 'bugun', description: 'Bugungi hisob' }, { command: 'oy', description: 'Shu oy' }, { command: 'qarz', description: 'Qarzlar' },
    { command: 'yordam', description: 'Qanday ishlatiladi' }, { command: 'ochirish', description: "Ma'lumotlarimni o'chirish" }] });
  if (r.ok) await env.DB.prepare("INSERT INTO tizim VALUES('buyruq', ?) ON CONFLICT(kalit) DO UPDATE SET qiymat=excluded.qiymat").bind(BUYRUQ_V).run();
}
async function buyruqTekshir(env) {
  if (buyruqOk) return;
  buyruqOk = true;
  if ((await env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='buyruq'").first())?.qiymat !== BUYRUQ_V) await buyruqlar(env);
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
  await buyruqlar(env);
  await env.DB.prepare("INSERT INTO tizim VALUES('bot', ?) ON CONFLICT(kalit) DO UPDATE SET qiymat=excluded.qiymat").bind(JSON.stringify({ iz, bot: men.result.username })).run();
  return json({ bot: men.result.username });
}

export default {
  async scheduled(_, env) { if (env.BOT_TOKEN) await eslat(env); },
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
        await buyruqTekshir(env);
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
