// Cho'ntak serveri: Telegram bot, Mini App uchun API va D1 baza.
import Tahlil from '../public/tahlil.js';
import Firib from '../public/firib.js';
import { qarzTahlil, qoshKun } from './qarz.js';
import { limitTahlil, takrorTahlil, oyKuni, keyingiOy } from './reja.js';
import { excel } from './excel.js';
import { balansTahlil } from './balans.js';
import { M, kun, RU_TAVSIF, RU_QISQA, RU_OVOZ } from './til.js';
import { statistika, odamlar, tanish, kimlarAytildi, dostHavola, dostKeldi, manbaYoz, aloqa, aloqaSor } from './egasi.js';
import { kursOl, kursMatn, somda, tongMatn, boshqaKurs } from './kurs.js';
import { kanalUla, postKorsat, postTugma, kanalNomi, kanalAvto, videoYubor } from './kanal.js';
import { YIGINDI, balansOl, pulYoz } from './hisob.js';
import { kursXabarTahlil, maqsadGap, maqsadlar, maqsadQator, maqsadRoyxat, maqsadTugma, summaTugma, muddatTugma, maqsadQosh, gNom } from './maqsad.js';
import { azolar, hammaga, azoXarita, oilaMatn, oilaChaqir, oilaTaklif, oilaQoshil, oilaChiq, balansQosh, ulushga } from './oila.js';
const { tahlil, ayirbosh, kursSorov, KATEGORIYALAR: KAT, orgatilgan, asosiy } = Tahlil;

const ENG_KOP_YOZUV = 20000, OVOZ_SONIYA = 60, OVOZ_KUNIGA = 40, UMR = 48 * 3600;
const matnBayt = s => new TextEncoder().encode(s);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const json = (d, status = 200) => Response.json(d, { status, headers: { 'Cache-Control': 'no-store' } });
class Xato extends Error { constructor(status, m) { super(m); this.status = status; } }

// --- baza ---
// Jadvallar o'zgarsa SXEMA oshiriladi. D1 bepul tarifida bir ishga tushishda 50 ta so'rov, shuning uchun har safar yaratmaymiz.
const SXEMA = '7';
let tayyor;
const baza = env => tayyor ??= (async () => {
  const bor = await env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='sxema'").first().catch(() => null);
  if (bor?.qiymat !== SXEMA) await yarat(env);
})().catch(e => { tayyor = null; throw e; });
// p - valyuta: '' so'm (s butun so'm), 'usd' dollar (s sentda). Yozuv valyutasi keyin o'zgarmaydi. holat.bu - boshlang'ich dollar.
const USTUN = ["yozuv ADD COLUMN p TEXT NOT NULL DEFAULT ''", "qarz ADD COLUMN p TEXT NOT NULL DEFAULT ''", "takror ADD COLUMN p TEXT NOT NULL DEFAULT ''", 'holat ADD COLUMN bu INTEGER NOT NULL DEFAULT 0',
  'yozuv ADD COLUMN a INTEGER NOT NULL DEFAULT 0', "hafta ADD COLUMN oy TEXT NOT NULL DEFAULT ''",
  "odam ADD COLUMN m TEXT NOT NULL DEFAULT ''",   // qaysi sahifadan kelgan: ?start=instagram, kanal...
  "holat ADD COLUMN tk TEXT NOT NULL DEFAULT ''", "holat ADD COLUMN bk TEXT NOT NULL DEFAULT ''",   // tk - yozmay qolganga tugmali taklif yuborilgan kun, bk - tugmadan tanlangan, summasi kutilayotgan kategoriya
  'hafta ADD COLUMN kn INTEGER NOT NULL DEFAULT 1', "hafta ADD COLUMN kd TEXT NOT NULL DEFAULT ''",   // kn - ertalabki kurs yoqilganmi, kd - qaysi sananing kursi aytilgan
  'oila ADD COLUMN s INTEGER NOT NULL DEFAULT 0', 'oila ADD COLUMN u INTEGER NOT NULL DEFAULT 0', 'oila ADD COLUMN q INTEGER NOT NULL DEFAULT 0'];   // src/oila.js, ulushlar   // a - yozuvni kim yozgan (oilaviy hisobda), 0 - hisob egasi
// Bot xabaridan olingan id'lar endi "tg<xabar>m<odam>": oilaviy hisobda ikki odamning xabar raqami bir xil bo'lsa ham yozuvlar aralashmaydi.
// Eski "tg<xabar>" id'larga bir marta egasining raqami qo'shiladi; eski tugmalardagi id'ni idTogri to'ldiradi.
const ESKI_ID = u => { const q = `substr(${u}, instr(${u}, 'tg'))`; return [`CASE instr(${q}, '-') WHEN 0 THEN ${u} || 'm' || odam ELSE substr(${u}, 1, instr(${u}, 'tg') - 1) || substr(${q}, 1, instr(${q}, '-') - 1) || 'm' || odam || substr(${q}, instr(${q}, '-')) END`,
  `(${u} GLOB 'tg[0-9]*' OR ${u} GLOB 'y[0-9]*-tg[0-9]*' OR ${u} GLOB 'r[0-9][0-9][0-9][0-9][0-9][0-9]-tg[0-9]*') AND ${u} NOT GLOB '*tg[0-9]*m[0-9]*'`]; };
const idTogri = (id, odam) => id.replace(/^((?:y\d+-|r\d{6}-)?tg\d+)(?=-|$)/, `$1m${odam}`);
async function yarat(env) {
  await env.DB.batch(jadvallar(env));
  for (const u of USTUN) await env.DB.prepare(`ALTER TABLE ${u}`).run().catch(e => { if (!/duplicate column/i.test(e.message)) throw e; });
  await env.DB.batch([['yozuv', 'id'], ['qarz', 'id'], ['qtolov', 'id'], ['qtolov', 'qarz'], ['takror', 'id']].map(([j, u]) => { const [q, w] = ESKI_ID(u); return env.DB.prepare(`UPDATE ${j} SET ${u}=${q} WHERE ${w}`); }));
  await env.DB.prepare("INSERT INTO tizim VALUES('sxema', ?) ON CONFLICT(kalit) DO UPDATE SET qiymat=excluded.qiymat").bind(SXEMA).run();
}
const jadvallar = env => [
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
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS til(odam INTEGER PRIMARY KEY, t TEXT NOT NULL)`),
  // holat: b - boshlang'ich pul (balans = b + yozuvlar); kut - balans savoliga javob shu vaqtgacha kutiladi; sorov - savol berilgan;
  // mid - balans qilib olingan oxirgi xabar; esl, esl_d - kechki eslatma yoqilganmi va oxirgi kuni
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS holat(odam INTEGER PRIMARY KEY, b INTEGER NOT NULL DEFAULT 0, kut INTEGER NOT NULL DEFAULT 0, sorov INTEGER NOT NULL DEFAULT 0,
    mid INTEGER NOT NULL DEFAULT 0, esl INTEGER NOT NULL DEFAULT 1, esl_d TEXT NOT NULL DEFAULT '')`),
  // chegara: oylik limit, k='jami' - hamma chiqim, k='kun' - kunlik limit; x80, x100 - ogohlantirilgan oy (kunlikda kun)
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS chegara(odam INTEGER NOT NULL, k TEXT NOT NULL, s INTEGER NOT NULL, x80 TEXT NOT NULL DEFAULT '', x100 TEXT NOT NULL DEFAULT '', PRIMARY KEY(odam, k)) WITHOUT ROWID`),
  // takror: har oygi to'lov; n - keyingi so'raladigan kun, oy - o'sha so'rov qaysi oyniki
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS takror(odam INTEGER NOT NULL, id TEXT NOT NULL, t TEXT NOT NULL, s INTEGER NOT NULL, k TEXT NOT NULL, i TEXT NOT NULL, kun INTEGER NOT NULL, n TEXT NOT NULL, oy TEXT NOT NULL, PRIMARY KEY(odam, id)) WITHOUT ROWID`),
  env.DB.prepare(`CREATE INDEX IF NOT EXISTS takror_n ON takror(n)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS hafta(odam INTEGER PRIMARY KEY, d TEXT NOT NULL DEFAULT '', y INTEGER NOT NULL DEFAULT 1)`),
  env.DB.prepare(`CREATE INDEX IF NOT EXISTS yozuv_v ON yozuv(odam, v)`),
  // dost: odamning taklif kodi; taklif: odam kimning havolasi bilan kelgan; aloqa: egasiga kunlik savollar soni
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS dost(odam INTEGER PRIMARY KEY, kod TEXT NOT NULL UNIQUE)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS taklif(odam INTEGER PRIMARY KEY, kim INTEGER NOT NULL, d TEXT NOT NULL)`),
  env.DB.prepare(`CREATE INDEX IF NOT EXISTS taklif_k ON taklif(kim)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS aloqa(odam INTEGER PRIMARY KEY, d TEXT NOT NULL, n INTEGER NOT NULL)`),
  // maqsad: yig'ish maqsadi, mqosh - unga qo'yilgan (s<0 - olingan) pul; kxabar: kurs shu songa yetganda bir marta aytish (odamning o'ziga)
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS maqsad(odam INTEGER NOT NULL, id TEXT NOT NULL, nom TEXT NOT NULL, s INTEGER NOT NULL, p TEXT NOT NULL DEFAULT '', m TEXT, v INTEGER NOT NULL, o INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(odam, id)) WITHOUT ROWID`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS mqosh(odam INTEGER NOT NULL, id TEXT NOT NULL, g TEXT NOT NULL, s INTEGER NOT NULL, v INTEGER NOT NULL, o INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(odam, id)) WITHOUT ROWID`),
  env.DB.prepare(`CREATE INDEX IF NOT EXISTS mqosh_g ON mqosh(odam, g)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS kxabar(odam INTEGER NOT NULL, s INTEGER NOT NULL, y INTEGER NOT NULL, PRIMARY KEY(odam, s)) WITHOUT ROWID`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS oila(odam INTEGER PRIMARY KEY, hisob INTEGER NOT NULL, ism TEXT NOT NULL, v INTEGER NOT NULL)`),
  env.DB.prepare(`CREATE INDEX IF NOT EXISTS oila_h ON oila(hisob)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS oilakod(kod TEXT PRIMARY KEY, hisob INTEGER NOT NULL, ism TEXT NOT NULL, v INTEGER NOT NULL)`),
  // kimlar: qo'shilganlarning Telegram'dagi ismi va username'i, egasiga /odamlar uchun (src/egasi.js, tanish)
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS kimlar(odam INTEGER PRIMARY KEY, ism TEXT NOT NULL, u TEXT NOT NULL)`),
  env.DB.prepare(`CREATE TABLE IF NOT EXISTS tizim(kalit TEXT PRIMARY KEY, qiymat TEXT NOT NULL)`),
];
const royxatga = (env, id) => env.DB.prepare('INSERT OR IGNORE INTO odam(id, qoshildi) VALUES(?, ?)').bind(id, kun()).run();
/** Odamning tili va u yozadigan hisob (oilaviy bo'lsa - hisob egasiniki). e.KIM - yozayotgan odamning o'zi */
async function kimOl(env, kim, kod) {
  const r = await env.DB.prepare('SELECT (SELECT t FROM til WHERE odam=?1) t, (SELECT hisob FROM oila WHERE odam=?1) h').bind(kim).first();
  return { m: M[r.t] || (kod === 'ru' ? M.ru : M.uz), odam: r.h || kim, env: { ...env, KIM: kim } };
}
const tilQoy = (env, odam, t) => env.DB.prepare('INSERT INTO til VALUES(?1, ?2) ON CONFLICT(odam) DO UPDATE SET t=?2').bind(odam, t).run();
const qoshish = (env, odam, id, y, almash) => env.DB.prepare(`INSERT INTO yozuv(odam,id,t,s,k,i,d,v,o,p,a) VALUES(?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(odam,id) DO ${
  almash ? 'UPDATE SET t=excluded.t,s=excluded.s,k=excluded.k,i=excluded.i,d=excluded.d,v=excluded.v,o=excluded.o WHERE yozuv.o<2' : 'NOTHING'}`)
  .bind(odam, id, y.t, y.s, y.k, y.i, y.d, y.v, y.o ? 1 : 0, y.p || '', env.KIM || 0);
// yozuv.o: 0 - hisobda, 1 - bittalab o'chirilgan, >1 - "tozalash" bilan olib qo'yilgan vaqti (eski tugmalar unga tegmaydi)
const belgila = (env, odam, id, o) => env.DB.prepare('UPDATE yozuv SET o=? WHERE odam=? AND id=? AND o<2').bind(o ? 1 : 0, odam, id);

// --- ketma-ket yozilgan kunlar ---
const KUN_MS = 86400e3, kunRaqam = v => Math.floor((v + 5 * 3600e3) / KUN_MS);   // Toshkent kuni
const MARRA = [3, 7, 14, 30, 50, 100, 200, 365];
/** hisob -> {n: ketma-ket kun, b: bugun yozilganmi}. Yozilgan vaqt (v) sanaladi, yozuvning sanasi emas; tozalangan yozuv ham kun bo'lib qoladi */
async function ketmaXarita(env, hisoblar) {
  const { results: r } = await env.DB.prepare(`SELECT odam, (v+18000000)/86400000 k FROM yozuv WHERE odam IN (SELECT value FROM json_each(?1)) AND o<>1 AND v>=?2
    UNION SELECT odam, (v+18000000)/86400000 FROM qarz WHERE odam IN (SELECT value FROM json_each(?1)) AND o=0 AND v>=?2`).bind(JSON.stringify(hisoblar), Date.now() - 400 * KUN_MS).all();
  const t = kunRaqam(Date.now()), x = {};
  for (const y of r) (x[y.odam] ||= new Set()).add(Math.floor(y.k));
  return Object.fromEntries(hisoblar.map(h => { const s = x[h] || new Set(), b = s.has(t); let n = 0; for (let k = b ? t : t - 1; s.has(k); k--) n++; return [h, { n, b }]; }));
}
const ketma = async (env, odam) => (await ketmaXarita(env, [odam]))[odam];
/** Kunning birinchi yozuvida bir marta; oldin - yozishdan avvalgi holat */
async function ketmaQator(m, env, odam, oldin) {
  if (oldin.b) return '';
  const { n, b } = await ketma(env, odam);
  return !b || n < 2 ? '' : `\n\n${MARRA.includes(n) ? m.ketma.marra(n) : m.ketma.kun(n)}`;
}

// --- balans ---
const holatOl = async (env, odam) => (await env.DB.prepare('SELECT * FROM holat WHERE odam=?').bind(odam).first()) || { b: 0, bu: 0, kut: 0, sorov: 0, mid: 0, esl: 1 };
/** {s: so'm, u: sent} */
const balSatr = async (m, env, odam) => `${m.balans}: ${pulYoz(m, await balansOl(env, odam))}`;
/** Dollari borlarga: hammasi so'mda taxminan qancha */
async function balToliq(m, env, odam) {
  const b = await balansOl(env, odam), k = b.u && await kursOl(env);
  return `👛 ${m.balans}: ${pulYoz(m, b)}` + (k ? `\n≈ ${m.kurs.jami}: ${m.pul(b.s + somda(b.u, k))}\n(${m.kurs.bir} = ${m.pul(Math.round(k.k))})` : '') + await yigilgan(m, env, odam);
}
async function yigilgan(m, env, odam) { const g = (await maqsadlar(env, odam)).filter(g => g.y); return g.length ? `\n🎯 ${m.maqsad.shundan}: ${jamla(m, g, 'y')}` : ''; }
const balansKut = (env, odam) => env.DB.prepare('INSERT INTO holat(odam, kut, sorov) VALUES(?1, ?2, 1) ON CONFLICT(odam) DO UPDATE SET kut=?2, sorov=1').bind(odam, Date.now() + 86400e3).run();
/** Faqat aytilgan valyutani o'zgartiradi. Pul hisobniki, savol holati esa yozgan odamniki */
const balansQoy = async (env, odam, b, mid) => env.DB.batch([...await ulushga(env, odam, b), env.DB.prepare(`INSERT INTO holat(odam, b, bu) VALUES(?1, COALESCE(?2 - ${YIGINDI('')}, 0), COALESCE(?3 - ${YIGINDI('usd')}, 0))
  ON CONFLICT(odam) DO UPDATE SET b=CASE WHEN ?2 IS NULL THEN b ELSE excluded.b END, bu=CASE WHEN ?3 IS NULL THEN bu ELSE excluded.bu END`).bind(odam, b.s ?? null, b.u ?? null),
  env.DB.prepare('INSERT INTO holat(odam, sorov, mid) VALUES(?1, 1, ?2) ON CONFLICT(odam) DO UPDATE SET kut=0, sorov=1, mid=?2').bind(env.KIM, mid)]);
const kutma = (env, odam) => env.DB.prepare('UPDATE holat SET kut=0 WHERE odam=? AND kut<>0').bind(odam).run();
const balansTugma = m => ({ inline_keyboard: [[{ text: m.t.togrila, callback_data: 'bk' }]] });
const tasdiqTugma = m => ({ inline_keyboard: [[{ text: m.t.tayyor, callback_data: 'bt' }, { text: m.t.togrila, callback_data: 'bk' }]] });
const keyinTugma = m => ({ inline_keyboard: [[{ text: m.t.keyinroq, callback_data: 'bs' }]] });

// --- boshidan boshlash ---
const boshidanTugma = m => ({ inline_keyboard: [[{ text: m.bosh.pul, callback_data: 'bk' }], [{ text: m.bosh.toza, callback_data: 'tz' }], [{ text: m.bosh.hammasi, callback_data: 'hs' }], [{ text: m.t.bekor, callback_data: 'yoq' }]] });
const BOSHIDAN = /^(?:(?:hammasini\s+)?(?:boshidan|boshqatdan|noldan)\s+(?:boshla|yoz)\p{L}*|(?:hammasini|hamma\s+(?:yozuv|narsa|ma'?lumot)\p{L}*|yozuvlar(?:im)?ni)\s+(?:o'?chir|tozala)\p{L}*|начать\s+(?:вс[её]\s+)?(?:сначала|заново|с\s+нуля)|(?:удалить|очистить|стереть)\s+(?:вс[её]|(?:все\s+)?записи))[\s.!?]*$/iu;
const yozuvSoni = async (env, odam) => (await env.DB.prepare('SELECT COUNT(*) n FROM yozuv WHERE odam=? AND o=0').bind(odam).first()).n;
const OLINGAN = p => `COALESCE((SELECT SUM(CASE t WHEN 'kirim' THEN s ELSE -s END) FROM yozuv WHERE odam=?1 AND o=?2 AND p='${p}'), 0)`;
/** Hamma yozuvni hisobdan oladi, balansdagi pul o'zgarmaydi. Tozalangan soni (0 - yozuv yo'q ekan) */
async function tozala(env, odam, vaqt) {
  const r = await env.DB.batch([env.DB.prepare(`INSERT INTO holat(odam, b, bu) VALUES(?1, ${YIGINDI('')}, ${YIGINDI('usd')}) ON CONFLICT(odam) DO UPDATE SET b=b+excluded.b, bu=bu+excluded.bu`).bind(odam),
    env.DB.prepare('UPDATE yozuv SET o=? WHERE odam=? AND o=0').bind(vaqt, odam), env.DB.prepare("UPDATE chegara SET x80='', x100='' WHERE odam=?").bind(odam)]);
  return r[1].meta.changes;
}
async function tozaQaytar(env, odam, vaqt) {
  const r = await env.DB.batch([env.DB.prepare(`UPDATE holat SET b=b-${OLINGAN('')}, bu=bu-${OLINGAN('usd')} WHERE odam=?1`).bind(odam, vaqt), env.DB.prepare('UPDATE yozuv SET o=0 WHERE odam=? AND o=?').bind(odam, vaqt)]);
  return r[1].meta.changes;
}

// --- qarzlar ---
const ENG_KOP_QARZ = 1000;
const QOLDI = `q.s - COALESCE((SELECT SUM(y.s) FROM qtolov t JOIN yozuv y ON y.odam=t.odam AND y.id=t.id WHERE t.odam=q.odam AND t.qarz=q.id AND y.o<>1), 0)`;   // tozalangan to'lov ham to'langan
const ochiqlar = async (env, odam) => (await env.DB.prepare(`SELECT * FROM (SELECT q.id, q.b, q.ism, q.s, q.p, q.m, q.d, q.v, ${QOLDI} r FROM qarz q WHERE q.odam=? AND q.o=0) WHERE r>0 ORDER BY m IS NULL, m, d, v`).bind(odam).all()).results;
const qarzOl = (env, odam, id) => env.DB.prepare(`SELECT q.*, ${QOLDI} r, EXISTS(SELECT 1 FROM yozuv y WHERE y.odam=q.odam AND y.id=q.id AND y.o<>1) naqd FROM qarz q WHERE q.odam=? AND q.id=?`).bind(odam, id).first();
const sanaYoz = d => d.split('-').reverse().join('.');
const qarzMatn = (m, q) => `🤝 ${m.kimga(q)}\n` + (q.r <= 0 ? `${m.pul(q.s, q.p)}\n${m.yopilgan}` :
  `${q.r < q.s ? `${m.qoldi}: ${m.pul(q.r, q.p)} (${m.jami} ${m.pul(q.s, q.p)})` : m.pul(q.s, q.p)}\n${m.muddat(q.m)}`) + (q.naqd ? '' : '\n' + m.naqdsiz);
const qarzTugma = (m, q) => ({ inline_keyboard: [...q.r > 0 ? [[{ text: q.b === 'b' ? m.t.qaytdi : m.t.toladim, callback_data: 'qy:' + q.id }]] : [],
  [...q.r > 0 ? [{ text: m.t.muddat, callback_data: 'qm:' + q.id }] : [], { text: m.t.ochir, callback_data: 'qo:' + q.id }]] });
/** Ikki valyutani qo'shmasdan yonma-yon: "500 000 so'm va $100" */
const jamla = (m, r, f) => { const j = p => r.reduce((a, x) => a + ((x.p || '') === p ? x[f] : 0), 0), s = j(''), u = j('usd'); return [s || !u ? m.pul(s) : '', u ? m.pul(u, 'usd') : ''].filter(Boolean).join(` ${m.va} `); };
function royxatMatn(m, r) {
  if (!r.length) return { text: m.qarzYoq };
  const bol = (b, sar) => { const x = r.filter(q => q.b === b); return x.length ? `\n\n${sar}: ${jamla(m, x, 'r')}\n` + x.slice(0, 40).map(q => `• ${q.ism}: ${m.pul(q.r, q.p)}${q.m ? `, ${sanaYoz(q.m)}${q.m < kun() ? ` ⚠️ ${m.otgan}` : ''}` : ''}`).join('\n') : ''; };
  return { text: m.qarzSar[0] + bol('b', m.qarzSar[1]) + bol('o', m.qarzSar[2]),
    tugma: { inline_keyboard: r.slice(0, 20).map(q => [{ text: `${q.ism}: ${m.pul(q.r, q.p)}`, callback_data: 'qk:' + q.id }]) } };
}
const tolovlar = (m, env, odam, q, id, s, d, v) => [
  qoshish(env, odam, id, { t: q.b === 'b' ? 'kirim' : 'chiqim', s, k: 'qarz', i: `${q.ism}: ${q.b === 'b' ? m.izoh.qaytdi : m.izoh.tolandi}`, d, v, p: q.p }, false),
  env.DB.prepare('INSERT OR IGNORE INTO qtolov VALUES(?,?,?)').bind(odam, id, q.id)];
const tolovMatn = (m, q, s, qoldi) => `${m.tolov(q, m.pul(s, q.p))}\n${qoldi > 0 ? `${m.qoldi}: ${m.pul(qoldi, q.p)}` : m.yopildi}`;
const bekor = (m, id) => ({ inline_keyboard: [[{ text: m.t.bekor, callback_data: 'o:' + id }]] });
/** Qarzni to'liq yopadi. Ikki marta bosilsa ham bitta to'lov yoziladi. */
async function qarzYop(m, env, odam, id) {
  const q = await qarzOl(env, odam, id);
  if (!q || q.o || q.r <= 0) return null;
  const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM qtolov WHERE odam=? AND qarz=?').bind(odam, id).first();
  const y = `y${n}-${id}`;
  await env.DB.batch(tolovlar(m, env, odam, q, y, q.r, kun(), Date.now()));
  return { text: tolovMatn(m, q, q.r, 0), tugma: bekor(m, y) };
}
const qarzBelgi = (env, odam, id, o) => env.DB.batch([env.DB.prepare('UPDATE qarz SET o=? WHERE odam=? AND id=?').bind(o ? 1 : 0, odam, id), belgila(env, odam, id, o)]);

/** Qarz haqidagi gapni bajaradi; javoblar ro'yxati yoki null (qarz haqida emas). */
async function qarzGap(m, env, odam, matn, pref, vaqt, asos) {
  if (!/(qarz|nasiya|qaytar|to'?la|uz)|[қКк]арз|насия|қайтар|тўла|уз|дол[гж]|одолж|занял|взаймы|верн|погасил|отда/iu.test(matn.replace(/[ʻʼ‘’`´]/g, "'"))) return null;
  const ochiq = await ochiqlar(env, odam), n = qarzTahlil(matn, kun(), ochiq, m.kod);
  if (!n) return null;
  if (n.royxat) return [royxatMatn(m, ochiq)];
  if (n.xato === 'kop') return [{ text: m.oxshash(n.son) }];
  if (n.xato) return [{ text: n.xato === 'kichik' ? m.kichik(n.son) : m.xato[n.xato] }];
  if (n.amallar.length > 20) return [{ text: m.kop }];
  const ikki = n.amallar.find(a => a.mos === 'kop');
  if (ikki) return [{ text: m.oxshash(ikki.ism) }];
  // Telegram xabarni takror yuborsa, ikkinchi marta bajarmaymiz
  if (await env.DB.prepare("SELECT 1 FROM yozuv WHERE odam=?1 AND id>=?2 AND id<?3 UNION ALL SELECT 1 FROM qarz WHERE odam=?1 AND id>=?2 AND id<?3").bind(odam, pref + '-', pref + '.').first()) return [];
  const { n: soni, q: qsoni } = await env.DB.prepare('SELECT (SELECT COUNT(*) FROM yozuv WHERE odam=?1) n, (SELECT COUNT(*) FROM qarz WHERE odam=?1) q').bind(odam).first();
  if (soni >= ENG_KOP_YOZUV || qsoni >= ENG_KOP_QARZ) return [{ text: m.tolgan }];
  const ish = [], javob = [], qoldi = new Map(ochiq.map(q => [q.id, q.r]));
  let lugat;
  for (const [i, a] of n.amallar.entries()) {
    const id = `${pref}-${i}`, v = vaqt + i;
    if (a.tur === 'oddiy') {
      const y = yozuvga(a.y, v, lugat ??= await lugatOl(env));
      ish.push(qoshish(env, odam, id, y, false)); javob.push({ text: kartaMatn(m, y), tugma: kartaTugma(m, id, asos, y) });
    } else if (a.tur === 'muddat') {
      const q = a.mos[0];
      if (a.mos.length > 1) return [{ text: m.kopQarz(q.ism) }];
      ish.push(env.DB.prepare("UPDATE qarz SET m=?, e='' WHERE odam=? AND id=?").bind(a.m, odam, q.id));
      javob.push({ text: qarzMatn(m, { ...q, m: a.m, naqd: 1 }), tugma: qarzTugma(m, q) });
    } else if (a.tur === 'yangi') {
      const q = { id, b: a.b, ism: a.ism, s: a.s, r: a.s, m: a.m, naqd: a.naqd, p: a.p || '' };
      ish.push(env.DB.prepare('INSERT OR IGNORE INTO qarz(odam,id,b,ism,s,m,d,v,p) VALUES(?,?,?,?,?,?,?,?,?)').bind(odam, id, a.b, a.ism, a.s, a.m, a.d, v, q.p));
      if (a.naqd) ish.push(qoshish(env, odam, id, { t: a.b === 'b' ? 'chiqim' : 'kirim', s: a.s, k: 'qarz', i: `${a.ism}: ${a.b === 'b' ? m.izoh.berildi : m.izoh.olindi}`, d: a.d, v, p: q.p }, false));
      javob.push({ text: qarzMatn(m, q), tugma: qarzTugma(m, q) });
    } else {
      // summa aytilgan bo'lsa, faqat o'sha valyutadagi qarz kamayadi; aytilmasa, hammasi yopiladi
      const ochiq1 = a.mos.filter(q => qoldi.get(q.id) > 0), mos = ochiq1.filter(q => a.s == null || q.p === (a.p || '')), jami = mos.reduce((x, q) => x + qoldi.get(q.id), 0);
      if (!mos.length) return [{ text: ochiq1.length ? m.boshqaPul(a.ism, jamla(m, ochiq1.map(q => ({ p: q.p, r: qoldi.get(q.id) })), 'r'), ochiq1[0].p) : m.ochiqYoq(a.ism) }];
      if (a.s > jami) return [{ text: m.ortiq(a.ism, m.pul(jami, a.p), m.pul(a.s, a.p)) }];
      let s = a.s ?? Infinity;
      for (const [j, q] of mos.entries()) {
        const x = Math.min(s, qoldi.get(q.id));
        if (x <= 0) break;
        s -= x; qoldi.set(q.id, qoldi.get(q.id) - x);
        ish.push(...tolovlar(m, env, odam, q, `${id}-${j}`, x, a.d, v));
        javob.push({ text: tolovMatn(m, q, x, qoldi.get(q.id)), tugma: bekor(m, `${id}-${j}`) });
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
  const { results: r } = await env.DB.prepare(`WITH a AS (SELECT * FROM (SELECT q.odam, q.b, q.ism, q.m, q.p, ${QOLDI} r FROM qarz q WHERE q.o=0 AND q.m IN (?1, ?2, ?3) AND q.e<>?1) WHERE r>0)
    SELECT a.* FROM a WHERE odam IN (SELECT DISTINCT odam FROM a ORDER BY odam LIMIT 40) ORDER BY odam, m`).bind(b, er, ke).all();
  if (!r.length) return;
  const g = Map.groupBy(r, q => q.odam), kimga = sigdir(await azoXarita(env, [...g.keys()]));
  await Promise.all(kimga.flatMap(([hisob, a]) => a.map(({ odam, til }) => {
    const m = M[til] || M.uz;
    return tg(env, 'sendMessage', { chat_id: odam, reply_markup: { inline_keyboard: [[{ text: m.t.qarzlar, callback_data: 'ql' }]] },
      text: m.eslatma + '\n\n' + g.get(hisob).slice(0, 30).map(x => `• ${m.kunSoz[[ke, b, er].indexOf(x.m)]}: ${m.eslat(x, m.pul(x.r, x.p))}`).join('\n') }).catch(e => console.log('eslatma', e.name));
  })));
  await env.DB.prepare('UPDATE qarz SET e=?1 WHERE o=0 AND m IN (?1, ?2, ?3) AND odam IN (SELECT value FROM json_each(?4))').bind(b, er, ke, JSON.stringify(kimga.map(x => x[0]))).run();
}
/** Bir ishga tushishda ko'pi bilan 45 ta xabar: sig'magan hisoblar keyingi safarga qoladi */
function sigdir(x) { const r = []; let n = 0; for (const [h, a] of x) { if (n + a.length > 45) break; n += a.length; r.push([h, a]); } return r; }

/** Bugun hech narsa yozmaganlarga kechqurun bir marta. Bir hafta yozmay qo'yganlarni boshqa bezovta qilmaydi. */
const eslTugma = (m, yoq) => ({ inline_keyboard: [[yoq ? { text: m.t.eslOchir, callback_data: 'es:0' } : { text: m.t.eslYoq, callback_data: 'es:1' }]] });
async function kechki(env) {
  await baza(env);
  const b = kun(), bugun = Date.parse(b + 'T00:00:00+05:00'), hafta = bugun - 7 * 86400e3;
  const { results: r } = await env.DB.prepare(`SELECT o.id, o.hs, (SELECT t FROM til WHERE odam=o.id) til, NOT EXISTS(SELECT 1 FROM yozuv WHERE odam=o.hs) AND NOT EXISTS(SELECT 1 FROM qarz WHERE odam=o.hs) yangi FROM (SELECT o.id, o.qoshildi, COALESCE(f.hisob, o.id) hs FROM odam o LEFT JOIN oila f ON f.odam=o.id) o LEFT JOIN holat h ON h.odam=o.id
    WHERE COALESCE(h.esl, 1)=1 AND COALESCE(h.esl_d, '')<>?1 AND (o.qoshildi>=?2 OR EXISTS(SELECT 1 FROM yozuv WHERE odam=o.hs AND v>=?3))
      AND NOT EXISTS(SELECT 1 FROM yozuv WHERE odam=o.hs AND v>=?4) AND NOT EXISTS(SELECT 1 FROM qarz WHERE odam=o.hs AND v>=?4)
      AND (COALESCE(h.tk, '')='' OR EXISTS(SELECT 1 FROM yozuv WHERE odam=o.hs) OR EXISTS(SELECT 1 FROM qarz WHERE odam=o.hs)) LIMIT 40`).bind(b, kun(7), hafta, bugun).all();
  if (!r.length) return kunYakuni(env);
  await env.DB.prepare("INSERT INTO holat(odam, esl_d) SELECT value, ?1 FROM json_each(?2) WHERE 1 ON CONFLICT(odam) DO UPDATE SET esl_d=?1").bind(b, JSON.stringify(r.map(x => x.id))).run();
  // hali bitta ham yozmaganga oddiy eslatma emas, tugmali taklif, u ham faqat bir marta
  const yn = r.filter(x => x.yangi).map(x => x.id);
  if (yn.length) await env.DB.prepare('UPDATE holat SET tk=?1 WHERE odam IN (SELECT value FROM json_each(?2))').bind(b, JSON.stringify(yn)).run();
  const kx = await ketmaXarita(env, [...new Set(r.map(x => x.hs))]);
  await Promise.all(r.map(x => { const m = M[x.til] || M.uz, n = kx[x.hs].n; return tg(env, 'sendMessage', { chat_id: x.id, ...x.yangi ? { text: m.birinchi.taklif, reply_markup: birinchiTugma(m) } : { text: n > 1 ? m.ketma.uzilmasin(n) : m.kechki, reply_markup: eslTugma(m, true) } }).catch(e => console.log('kechki', e.name)); }));
}

// --- birinchi yozuv tugmalar bilan: kategoriya, keyin summa ---
const BIR_KAT = ['ovqat', 'transport', 'bozor'], BIR_SUMMA = [1, 2, 3, 5, 10, 20];   // o'n minglarda
const birinchiTugma = m => ({ inline_keyboard: [BIR_KAT.slice(0, 2), BIR_KAT.slice(2).concat('boshqa')].map(q => q.map(k => ({ text: m.birinchi[k], callback_data: 'bz:' + k }))) });
async function birinchiBos(m, env, odam, kim, x, k, s, almash, asos) {
  if (!s) {
    // balans savoli ochiq qolgan bo'lsa yopamiz: endi yozilgan son balans emas, shu xarajat
    await env.DB.prepare('INSERT INTO holat(odam, bk) VALUES(?1, ?2) ON CONFLICT(odam) DO UPDATE SET bk=?2, kut=0').bind(kim, k === 'boshqa' ? '' : k).run();
    return almash(k === 'boshqa' ? m.birinchi.yoz : m.birinchi.qancha(m.birinchi[k]), { inline_keyboard: [...k === 'boshqa' ? [] : [0, 3].map(i => BIR_SUMMA.slice(i, i + 3).map(n => ({ text: m.pul(n * 1e4), callback_data: `bx:${k}:${n}` }))), [{ text: '← ' + m.t.orqaga, callback_data: 'bo' }]] });
  }
  const id = `tg${x.message_id}m${kim}-0`, y = { t: 'chiqim', s: s * 1e4, k, i: '', d: kun(), v: Date.now(), p: '' }, kt = await ketma(env, odam), r = await qoshish(env, odam, id, y, false).run();
  if (!r.meta.changes) return;                               // ikki marta bosilsa ham bitta yozuv
  await env.DB.prepare("UPDATE holat SET bk='', kut=0 WHERE odam=?").bind(kim).run();
  await almash(kartaMatn(m, y) + await ketmaQator(m, env, odam, kt), kartaTugma(m, id, asos, y));
  await limitTekshir(m, env, odam);
  const h = await holatOl(env, odam);
  if (h.b || h.bu) return;
  await balansKut(env, kim);
  await tg(env, 'sendMessage', { chat_id: x.chat.id, text: `${m.birinchi.zor}\n\n${m.balansSor}`, reply_markup: keyinTugma(m) });
}

// --- haftalik xulosa ---
const dushanba = d => qoshKun(d, -((new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7));
/** [dan, dan+7) haftasi; null - yozuv yo'q */
const haftaMatn = (m, env, odam, dan, sarlavha) => xulosa(m, env, odam, qoshKun(dan, -7), dan, qoshKun(dan, 6), `📅 ${sarlavha}, ${sanaYoz(dan).slice(0, 5)}–${sanaYoz(qoshKun(dan, 6)).slice(0, 5)}`, m.hafta);
async function xulosa(m, env, odam, old, dan, oxir, sarlavha, h) {
  const { results: r } = await env.DB.prepare('SELECT d>=?3 h, t, k, p, SUM(s) s FROM yozuv WHERE odam=?1 AND o=0 AND d>=?2 AND d<=?4 GROUP BY 1, t, k, p ORDER BY p, s DESC').bind(odam, old, dan, oxir).all();
  const shu = r.filter(x => x.h), tur = (y, t) => y.filter(x => x.t === t), som = y => y.reduce((a, x) => a + (x.p ? 0 : x.s), 0), chiq = tur(shu, 'chiqim'), c = som(chiq), avval = som(tur(r.filter(x => !x.h), 'chiqim'));
  if (!shu.length) return null;
  // tugamagan haftani to'liq hafta bilan solishtirmaymiz; solishtirish faqat so'mda
  const farqi = !avval || kun() <= oxir ? '' : `\n${c === avval ? h.teng : c > avval ? h.kop(m.pul(c - avval)) : h.kam(m.pul(avval - c))}`;
  const eng = [...chiq.filter(x => !x.p).slice(0, 3), ...chiq.filter(x => x.p).slice(0, 2)];
  return `${sarlavha}\n\n${m.chiqim}: ${jamla(m, chiq, 's')}${farqi}\n${m.kirim}: ${jamla(m, tur(shu, 'kirim'), 's')}` + (eng.length ? `\n\n${m.hafta.eng}:\n` + eng.map(x => `• ${m.nomi(x.k)}: ${m.pul(x.s, x.p)}`).join('\n') : '');
}
const haftaTugma = (m, yoq) => ({ inline_keyboard: [[{ text: yoq ? m.t.haftaOchir : m.t.haftaYoq, callback_data: yoq ? 'hx:0' : 'hx:1' }]] });
async function haftalik(env) {
  await baza(env);
  const dan = qoshKun(dushanba(kun()), -7);
  const { results: r } = await env.DB.prepare(`SELECT o.id, o.hs, (SELECT t FROM til WHERE odam=o.id) til FROM (SELECT o.id, COALESCE(f.hisob, o.id) hs FROM odam o LEFT JOIN oila f ON f.odam=o.id) o LEFT JOIN hafta h ON h.odam=o.id
    WHERE COALESCE(h.y, 1)=1 AND COALESCE(h.d, '')<>?1 AND EXISTS(SELECT 1 FROM yozuv WHERE odam=o.hs AND o=0 AND d>=?1 AND d<=?2) LIMIT 20`).bind(dan, qoshKun(dan, 6)).all();
  if (!r.length) return;
  await env.DB.prepare("INSERT INTO hafta(odam, d) SELECT value, ?1 FROM json_each(?2) WHERE 1 ON CONFLICT(odam) DO UPDATE SET d=?1").bind(dan, JSON.stringify(r.map(x => x.id))).run();
  await Promise.all(r.map(async x => { const m = M[x.til] || M.uz, text = await haftaMatn(m, env, x.hs, dan, m.hafta.otgan); if (text) await tg(env, 'sendMessage', { chat_id: x.id, text, reply_markup: haftaTugma(m, true) }); }).map(p => p.catch(e => console.log('haftalik', e.name))));
}

// --- oy yakuni: oyning birinchi uch kunida, o'tgan oy haqida bir marta ---
async function yakunMatn(m, env, odam, oy) {
  const x = m.yakun, t = await xulosa(m, env, odam, oySur(oy, -1) + '-01', oy + '-01', oy + '-31', x.sar(oy), x);
  if (!t) return null;
  const g = await maqsadlar(env, odam);
  return t + (g.length ? '\n\n' + g.slice(0, 5).map(g => maqsadQator(m, g)).join('\n\n') : '');
}
const oySur = (oy, n) => { const [y, m] = oy.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7); };
const yakunTugma = (m, asos, oy) => ({ inline_keyboard: [[{ text: m.yakun.rasm, web_app: { url: `${asos}/?yakun=${oy}` } }]] });
async function oyYakuni(env, asos) {
  const oy = oySur(kun().slice(0, 7), -1);
  const { results: r } = await env.DB.prepare(`SELECT o.id, o.hs, (SELECT t FROM til WHERE odam=o.id) til FROM (SELECT o.id, COALESCE(f.hisob, o.id) hs FROM odam o LEFT JOIN oila f ON f.odam=o.id) o LEFT JOIN hafta h ON h.odam=o.id
    WHERE COALESCE(h.oy, '')<>?1 AND EXISTS(SELECT 1 FROM yozuv WHERE odam=o.hs AND o=0 AND d>=?2 AND d<=?3) LIMIT 15`).bind(oy, oy + '-01', oy + '-31').all();
  if (!r.length) return;
  await env.DB.prepare('INSERT INTO hafta(odam, oy) SELECT value, ?1 FROM json_each(?2) WHERE 1 ON CONFLICT(odam) DO UPDATE SET oy=?1').bind(oy, JSON.stringify(r.map(x => x.id))).run();
  await Promise.all(r.map(async x => { const m = M[x.til] || M.uz, text = await yakunMatn(m, env, x.hs, oy); if (text) await tg(env, 'sendMessage', { chat_id: x.id, text: `${text}\n\n${m.yakun.ulash}`, reply_markup: yakunTugma(m, asos, oy) }); }).map(p => p.catch(e => console.log('yakun', e.name))));
}

// --- kurs xabari: Markaziy bank kursi aytilgan songa yetganda bir marta ---
const kxOl = async env => (await env.DB.prepare('SELECT s, y FROM kxabar WHERE odam=? ORDER BY s').bind(env.KIM).all()).results;
const kxTugma = (m, r) => ({ inline_keyboard: [[{ text: m.kursx.qoy, callback_data: 'kx' }], ...r.map(x => [{ text: `✕ ${m.kursx.qator(m.pul(x.s), x.y)}`, callback_data: 'ko:' + x.s }])] });
async function kursTugma(m, env, kim) {
  const t = kxTugma(m, await kxOl(env)), e = (await env.DB.prepare('SELECT kn FROM hafta WHERE odam=?').bind(kim).first())?.kn ?? 1;
  t.inline_keyboard.push([{ text: e ? m.tong.och : m.tong.yoq, callback_data: `tn:${e ? 0 : 1}` }]);
  return t;
}
async function kxQoy(m, env, n) {
  const k = await kursOl(env);
  if (!k) return { text: m.kurs.yoq };
  const y = n.y || (n.s > k.k ? 1 : -1);
  if (y > 0 ? k.k >= n.s : k.k <= n.s) return { text: m.kursx.hozirham(m.pul(Math.round(k.k)), y) };
  const bor = await kxOl(env);
  if (bor.length >= 10 && !bor.some(x => x.s === n.s)) return { text: m.kursx.kop };
  await env.DB.prepare('INSERT INTO kxabar VALUES(?1, ?2, ?3) ON CONFLICT(odam, s) DO UPDATE SET y=?3').bind(env.KIM, n.s, y).run();
  return { text: m.kursx.qoyildi(m.pul(n.s), y, m.pul(Math.round(k.k))), tugma: { inline_keyboard: [[{ text: m.t.bekor, callback_data: 'ko:' + n.s }]] } };
}
/** Ertalab 9 da bugungi kurs. Kurs yangilanmagan kuni (dam olish) yozmaydi */
async function tongKurs(env) {
  await baza(env);
  const k = await kursOl(env);
  if (!k?.mb) return;                                        // Markaziy bank javob bermasa, besh daqiqadan keyin yana urinadi
  const oy = Date.now() - 30 * 86400e3;
  const { results: r } = await env.DB.prepare(`SELECT o.id, (SELECT t FROM til WHERE odam=o.id) til, COALESCE((SELECT bu FROM holat WHERE odam=o.hs), 0) + COALESCE((SELECT SUM(CASE t WHEN 'kirim' THEN s ELSE -s END) FROM yozuv WHERE odam=o.hs AND o=0 AND p='usd'), 0) u
    FROM (SELECT o.id, o.qoshildi, COALESCE(f.hisob, o.id) hs FROM odam o LEFT JOIN oila f ON f.odam=o.id) o LEFT JOIN hafta h ON h.odam=o.id
    WHERE COALESCE(h.kn, 1)=1 AND COALESCE(h.kd, '')<>?1 AND (o.qoshildi>=?2 OR EXISTS(SELECT 1 FROM yozuv WHERE odam=o.hs AND v>=?3)) LIMIT 35`).bind(k.d, qoshKun(kun(), -30), oy).all();
  if (!r.length) return;
  const b = await boshqaKurs(env, k.d);
  await env.DB.prepare('INSERT INTO hafta(odam, kd) SELECT value, ?1 FROM json_each(?2) WHERE 1 ON CONFLICT(odam) DO UPDATE SET kd=?1').bind(k.d, JSON.stringify(r.map(x => x.id))).run();
  await Promise.all(r.map(x => { const m = M[x.til] || M.uz; return tg(env, 'sendMessage', { chat_id: x.id, text: tongMatn(m, k, b, x.u), reply_markup: { inline_keyboard: [[{ text: m.kursx.qoy, callback_data: 'kx' }], [{ text: m.tong.och, callback_data: 'tn:0' }]] } }).catch(e => console.log('tong', e.name)); }));
}
async function kursAyt(env) {
  if (!(await env.DB.prepare('SELECT 1 FROM kxabar LIMIT 1').first())) return;
  const k = await kursOl(env);
  if (!k?.mb) return;                                        // zaxira manbaning kursi boshqacha, unga qarab aytmaymiz
  const { results: r } = await env.DB.prepare('DELETE FROM kxabar WHERE (odam, s) IN (SELECT odam, s FROM kxabar WHERE y>0 AND s<=?1 OR y<0 AND s>=?1 LIMIT 25) RETURNING odam, s, y, (SELECT t FROM til WHERE til.odam=kxabar.odam) til').bind(k.k).all();
  await Promise.all(r.map(x => { const m = M[x.til] || M.uz; return tg(env, 'sendMessage', { chat_id: x.odam, text: `${m.kursx.yetdi(m.pul(x.s), x.y)}\n\n${kursMatn(m, k)}`, reply_markup: kxTugma(m, []) }).catch(e => console.log('kurs xabari', e.name)); }));
}

// --- oylik limit ---
const davr = k => k === 'kun' ? kun() : kun().slice(0, 7);
const limitNomi = (m, k) => k === 'kun' ? m.limit.kunlik : k === 'jami' ? m.limit.jami : m.nomi(k);
// Qarzga berilgan va dollarga almashtirilgan pul sarf emas, limitga kirmaydi. Limit faqat so'mdagi chiqimga
const limitlar = async (env, odam) => (await env.DB.prepare(`SELECT c.*, COALESCE((SELECT SUM(y.s) FROM yozuv y WHERE y.odam=c.odam AND y.o=0 AND y.t='chiqim' AND y.d>=?2 AND y.d<=?3 AND y.p='' AND y.k NOT IN ('qarz', 'valyuta') AND (c.k='jami' OR c.k='kun' AND y.d=?4 OR y.k=c.k)), 0) b
  FROM chegara c WHERE c.odam=?1 ORDER BY c.k<>'kun', c.k<>'jami', c.s DESC`).bind(odam, kun().slice(0, 7) + '-01', kun().slice(0, 7) + '-31', kun()).all()).results;
const limitQator = (m, c) => { const f = c.b / c.s, n = Math.min(10, Math.floor(f * 10)); return `${f >= 1 ? '🔴' : f >= .8 ? '🟡' : '🟢'} ${limitNomi(m, c.k)}: ${m.pul(c.b)} / ${m.pul(c.s)}\n${'▓'.repeat(n)}${'░'.repeat(10 - n)} ${c.b > c.s ? m.limit.oshdi(m.pul(c.b - c.s)) : m.limit.qoldi(m.pul(c.s - c.b))}`; };
const limitRoyxat = (m, r) => ({ text: r.length ? `${m.limit.sar}\n\n${r.map(c => limitQator(m, c)).join('\n\n')}` : m.limit.yoq,
  tugma: { inline_keyboard: [[{ text: m.limit.qosh, callback_data: 'lk' }], ...r.map(c => [{ text: m.limit.och(limitNomi(m, c.k)), callback_data: 'lo:' + c.k }])] } });
const limitKat = m => { const k = ['kun', 'jami', ...Object.keys(KAT).filter(k => KAT[k][1] === 'chiqim')]; return { inline_keyboard: Array.from({ length: Math.ceil(k.length / 2) }, (_, i) => k.slice(2 * i, 2 * i + 2).map(x => ({ text: limitNomi(m, x), callback_data: 'ls:' + x }))) }; };
const limitMi = k => k === 'jami' || k === 'kun' || Object.hasOwn(KAT, k) && KAT[k][1] === 'chiqim';
async function limitQoy(m, env, odam, k, s) {
  await env.DB.prepare("INSERT INTO chegara(odam, k, s) VALUES(?1, ?2, ?3) ON CONFLICT(odam, k) DO UPDATE SET s=?3, x80='', x100=''").bind(odam, k, s).run();
  const c = (await limitlar(env, odam)).find(c => c.k === k), oy = davr(k);
  // holat shu javobda ko'rinib turibdi, o'zini darrov qayta ogohlantirmaymiz
  await env.DB.prepare('UPDATE chegara SET x80=?, x100=? WHERE odam=? AND k=?').bind(c.b >= .8 * s ? oy : '', c.b >= s ? oy : '', odam, k).run();
  return { text: `${m.limit.qoyildi}\n\n${limitQator(m, c)}${k === 'kun' ? '\n\n' + m.limit.kunAytaman : c.b < .8 * s ? '\n\n' + m.limit.aytaman : ''}`, tugma: { inline_keyboard: [[{ text: m.limit.qosh, callback_data: 'lk' }, { text: m.t.ochir, callback_data: 'lo:' + k }]] } };
}
const limitOchir = async (m, env, odam, k) => (await env.DB.prepare('DELETE FROM chegara WHERE odam=? AND k=?').bind(odam, k).run()).meta.changes ? m.limit.ochdi(limitNomi(m, k)) : m.limit.topilmadi(limitNomi(m, k));
/** Yangi chiqimdan keyin: 80% va 100% da oyiga bir martadan ogohlantiradi */
async function limitTekshir(m, env, odam) {
  for (const c of await limitlar(env, odam)) {
    const oy = davr(c.k), u = c.b >= c.s ? 'x100' : c.b >= .8 * c.s && c.k !== 'kun' ? 'x80' : null;   // kunlikda qoldiq har yozuvda ko'rinadi
    if (!u || c[u] === oy) continue;
    const { meta } = await env.DB.prepare(`UPDATE chegara SET x80=?1${u === 'x100' ? ', x100=?1' : ''} WHERE odam=?2 AND k=?3 AND ${u}<>?1`).bind(oy, odam, c.k).run();
    if (meta.changes) await hammaga(env, tg, odam, m => { const nom = limitNomi(m, c.k); return { text: `${u === 'x80' ? m.limit.yaqin(nom, Math.floor(100 * c.b / c.s)) : c.k === 'kun' ? m.limit.kunTugadi : c.b > c.s ? m.limit.tugadi(nom) : m.limit.toldi(nom)}\n\n${limitQator(m, c)}` }; });
  }
}

// --- kunlik limit ---
const KUN_SUMMA = [5, 10, 15, 20, 30, 50];   // o'n minglarda
const kunQator = (m, c) => c.b > c.s ? m.limit.kunOshdi(m.pul(c.b - c.s)) : m.limit.kunQoldi(m.pul(c.s - c.b));
/** Limit bor bo'lsa bugungi qoldiq, yo'q bo'lsa balansdan hisoblangan taklif */
async function kunSavol(m, env, odam) {
  const c = (await limitlar(env, odam)).find(c => c.k === 'kun');
  if (c) return { text: `${kunQator(m, c)}\n\n${limitQator(m, c)}`, tugma: { inline_keyboard: [[{ text: m.limit.almash, callback_data: 'ls:kun' }, { text: m.t.ochir, callback_data: 'lo:kun' }]] } };
  const b = kun(), oxir = oyKuni(b.slice(0, 7), 31), { s, t } = await env.DB.prepare(`SELECT COALESCE((SELECT b FROM holat WHERE odam=?1), 0) + ${YIGINDI('')} s, COALESCE((SELECT SUM(s) FROM takror WHERE odam=?1 AND t='chiqim' AND n<=?2), 0) t`).bind(odam, oxir).first();
  const kunlar = +oxir.slice(8) - +b.slice(8) + 1, x = Math.floor((s - t) / kunlar / 5000) * 5000;
  return { text: (x > 0 ? m.limit.kunTaklif({ x: m.pul(x), s: m.pul(s), t: t && m.pul(t), n: kunlar }) + '\n\n' : '') + m.limit.kunQancha, tugma: kunTugma(m) };
}
const kunTugma = m => ({ inline_keyboard: [0, 3].map(i => KUN_SUMMA.slice(i, i + 3).map(s => ({ text: m.pul(s * 1e4), callback_data: 'ls:kun:' + s }))) });
/** Kechqurun: bugun yozuv qilgan va kunlik limiti borlarga qisqa natija. Kechki eslatma bilan bitta sozlama */
async function kunYakuni(env) {
  const b = kun(), { results: r } = await env.DB.prepare(`SELECT o.id, c.s, (SELECT t FROM til WHERE odam=o.id) til, COALESCE((SELECT SUM(y.s) FROM yozuv y WHERE y.odam=c.odam AND y.o=0 AND y.t='chiqim' AND y.d=?1 AND y.p='' AND y.k NOT IN ('qarz', 'valyuta')), 0) b
    FROM (SELECT o.id, COALESCE(f.hisob, o.id) hs FROM odam o LEFT JOIN oila f ON f.odam=o.id) o JOIN chegara c ON c.odam=o.hs AND c.k='kun' LEFT JOIN holat h ON h.odam=o.id
    WHERE COALESCE(h.esl, 1)=1 AND COALESCE(h.esl_d, '')<>?1 AND EXISTS(SELECT 1 FROM yozuv WHERE odam=o.hs AND o=0 AND d=?1) LIMIT 40`).bind(b).all();
  if (!r.length) return;
  await env.DB.prepare("INSERT INTO holat(odam, esl_d) SELECT value, ?1 FROM json_each(?2) WHERE 1 ON CONFLICT(odam) DO UPDATE SET esl_d=?1").bind(b, JSON.stringify(r.map(x => x.id))).run();
  await Promise.all(r.map(x => { const m = M[x.til] || M.uz; return tg(env, 'sendMessage', { chat_id: x.id, text: m.limit.kunYakun(m.pul(x.b), m.pul(x.s), m.pul(Math.abs(x.s - x.b)), x.b > x.s), reply_markup: eslTugma(m, true) }).catch(e => console.log('kun yakuni', e.name)); }));
}

// --- har oygi to'lovlar ---
const ENG_KOP_TAKROR = 50;
const takrorQator = (m, x) => `${x.i || m.nomi(x.k)}: ${x.t === 'kirim' ? '+' : '−'}${m.pul(x.s, x.p)}`;
async function takrorRoyxat(m, env, odam) {
  const { results: r } = await env.DB.prepare('SELECT * FROM takror WHERE odam=? ORDER BY kun').bind(odam).all();
  if (!r.length) return { text: m.takror.yoq };
  return { text: `${m.takror.sar}\n\n${r.map(x => `• ${m.takror.kun(x.kun)}: ${takrorQator(m, x)}`).join('\n')}`, tugma: { inline_keyboard: r.map(x => [{ text: `✕ ${x.i || m.nomi(x.k)}`, callback_data: 'to:' + x.id }]) } };
}
async function takrorQosh(m, env, odam, n, id, vaqt) {
  const y = yozuvga(n.y, vaqt, await lugatOl(env)), b = kun(), k = n.kun || +b.slice(8);
  if ((await env.DB.prepare('SELECT COUNT(*) n FROM takror WHERE odam=?').bind(odam).first()).n >= ENG_KOP_TAKROR) return { text: m.tolgan };
  // bugun yoki o'tib ketgan kun bo'lsa, keyingi oydan so'raymiz
  let oy = b.slice(0, 7); if (oyKuni(oy, k) <= b) oy = keyingiOy(oy);
  const x = { ...y, kun: k, n: oyKuni(oy, k) };
  await env.DB.prepare('INSERT OR IGNORE INTO takror(odam,id,t,s,k,i,kun,n,oy,p) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(odam, id, x.t, x.s, x.k, x.i, k, x.n, oy, x.p).run();
  return { text: `${m.takror.qoshildi}: ${takrorQator(m, x)}\n${m.takror.kun(k)}. ${m.takror.birinchi(sanaYoz(x.n))}`, tugma: { inline_keyboard: [[{ text: m.t.ochir, callback_data: 'to:' + id }]] } };
}
async function takrorSora(env) {
  await baza(env);
  const { results: h } = await env.DB.prepare('SELECT * FROM takror WHERE n<=? ORDER BY n LIMIT 20').bind(kun()).all();
  if (!h.length) return;
  const azo = await azoXarita(env, [...new Set(h.map(x => x.odam))]), r = []; let soni = 0;
  for (const x of h) { soni += azo.get(x.odam).length; if (soni > 45) break; r.push(x); }
  // keyingi oyga surib qo'yamiz; "ertaga" bosilsa, n ertangi kunga qaytadi
  await env.DB.batch(r.map(x => { let oy = keyingiOy(x.oy); while (oyKuni(oy, x.kun) <= kun()) oy = keyingiOy(oy); return env.DB.prepare('UPDATE takror SET n=?, oy=? WHERE odam=? AND id=?').bind(oyKuni(oy, x.kun), oy, x.odam, x.id); }));
  await Promise.all(r.flatMap(x => azo.get(x.odam).map(({ odam, til }) => { const m = M[til] || M.uz, d = `${x.id}:${x.oy}`; return tg(env, 'sendMessage', { chat_id: odam, text: m.takror.sora(x.i || m.nomi(x.k), m.pul(x.s, x.p), x.t),
    reply_markup: { inline_keyboard: [[{ text: m.takror.ha(x.t), callback_data: 'th:' + d }], [{ text: m.takror.ertaga, callback_data: 'te:' + d }, { text: m.takror.otkaz, callback_data: 'ty:' + d }]] } }).catch(e => console.log('takror', e.name)); })));
}
// --- dollar ayirboshlash: bitta gap - ikkita yozuv (biridan chiqadi, ikkinchisiga kiradi) ---
const ayirMatn = (m, u, s, yon, d) => `💱 ${m.ayir[yon](m.pul(u, 'usd'))}\n${yon === 'sotildi' ? `−${m.pul(u, 'usd')}, +${m.pul(s)}` : `+${m.pul(u, 'usd')}, −${m.pul(s)}`}\n${m.ayir.kurs}: ${m.pul(Math.round(s * 100 / u))}${d === kun() ? '' : '\n' + sanaYoz(d)}`;
/** Javob yoki null */
async function ayirGap(m, env, odam, matn, pref, vaqt) {
  const a = ayirbosh(matn, m.kod);
  if (!a) return null;
  if (a.xato === 'kurs') return { text: m.ayir.xatoKurs };
  if (a.xato) {
    // so'mi aytilmagan: Markaziy bank kursi bilan yozishni taklif qilamiz, o'zimizcha yozmaymiz
    const k = await kursOl(env), s = k ? somda(a.u, k) : 0;
    return { text: m.ayir.som + (s ? `\n\n${m.ayir.taklif(m.pul(Math.round(k.k)), m.pul(s))}` : ''), tugma: s ? { inline_keyboard: [[{ text: `✅ ${m.pul(s)}`, callback_data: `vk:${pref}:${a.yon[0]}${a.kun}-${a.u}-${s}` }]] } : undefined };
  }
  return ayirYoz(m, env, odam, a, pref, vaqt);
}
async function ayirYoz(m, env, odam, a, pref, vaqt) {
  const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM yozuv WHERE odam=?').bind(odam).first();
  if (n >= ENG_KOP_YOZUV) return { text: m.tolgan };
  const d = kun(a.kun), y = { k: 'valyuta', i: m.ayir[a.yon](m.pul(a.u, 'usd')), d }, sot = a.yon === 'sotildi';
  await env.DB.batch([qoshish(env, odam, pref + '-0', { ...y, t: sot ? 'chiqim' : 'kirim', s: a.u, p: 'usd', v: vaqt }, false), qoshish(env, odam, pref + '-1', { ...y, t: sot ? 'kirim' : 'chiqim', s: a.s, v: vaqt + 1 }, false)]);
  return { text: ayirMatn(m, a.u, a.s, a.yon, d), tugma: { inline_keyboard: [[{ text: m.t.ochir, callback_data: 'vo:' + pref }]] } };
}
/** Limit va har oygi to'lov gaplari; null - bular haqida emas */
async function rejaGap(m, env, odam, matn, id, vaqt) {
  const kx = kursXabarTahlil(matn, m.kod);
  if (kx) return kx.xato ? { text: m.kursx.son } : kxQoy(m, env, kx);
  const g = await maqsadGap(m, env, odam, matn, id, vaqt);
  if (g !== null) return g || { takror: true };
  const t = takrorTahlil(matn, m.kod);
  if (t) return t.xato ? { text: t.xato === 'kun' ? m.takror.xatoKun : t.xato === 'bitta' ? m.takror.bitta : t.xato === 'kichik' ? m.balansKichik(t.son) : m.xato[t.xato] } : takrorQosh(m, env, odam, t, id, vaqt);
  const l = limitTahlil(matn, m.kod);
  if (!l) return null;
  if (l.kun) return kunSavol(m, env, odam);
  if (l.royxat) return limitRoyxat(m, await limitlar(env, odam));
  if (l.ochir) return { text: await limitOchir(m, env, odam, l.ochir) };
  if (l.xato) return { text: l.xato === 'kichik' ? m.balansKichik(l.son) : m.limit[l.xato], tugma: l.xato === 'kat' ? limitKat(m) : undefined };
  return limitQoy(m, env, odam, l.k, l.s);
}

// --- Excel ---
async function excelYubor(m, env, odam, kim) {
  const e = m.excel, [y, q] = await env.DB.batch([env.DB.prepare('SELECT t, s, k, i, d, p FROM yozuv WHERE odam=? AND o=0 ORDER BY d DESC, v DESC').bind(odam),
    env.DB.prepare(`SELECT q.b, q.ism, q.s, q.p, q.m, ${QOLDI} r FROM qarz q WHERE q.odam=? AND q.o=0 ORDER BY q.d DESC`).bind(odam)]);
  if (!y.results.length && !q.results.length) return tg(env, 'sendMessage', { chat_id: kim, text: e.yoq });
  const dol = [...y.results, ...q.results].some(x => x.p), ust = (x, t, p) => x.t === t && x.p === p ? p ? { usd: x.s / 100 } : x.s : null;
  const fayl = excel([{ nom: e.varaq[0], eni: [12, 24, 34, 16, 16, ...dol ? [14, 14] : []], qatorlar: [[...e.ustun, ...dol ? e.dollar : []], ...y.results.map(x => [x.d, m.nomi(x.k), x.i, ust(x, 'kirim', ''), ust(x, 'chiqim', ''), ...dol ? [ust(x, 'kirim', 'usd'), ust(x, 'chiqim', 'usd')] : []])] },
    { nom: e.varaq[1], eni: [24, 16, 16, 16, 12], qatorlar: [e.qarz, ...q.results.map(x => [x.ism, e.kim[x.b], ...x.p ? [{ usd: x.s / 100 }, { usd: x.r / 100 }] : [x.s, x.r], x.m])] }]);
  const f = new FormData();
  f.append('chat_id', String(kim)); f.append('caption', e.izoh); f.append('document', fayl, `${e.nom}-${kun()}.xlsx`);
  const r = await fetch(`${env.TELEGRAM_API || 'https://api.telegram.org'}/bot${env.BOT_TOKEN}/sendDocument`, { method: 'POST', body: f }).catch(() => null);
  if (!r?.ok) { console.log('excel', r?.status); return tg(env, 'sendMessage', { chat_id: kim, text: e.xato }); }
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
const OVOZ_SABAB = [[/permission/, "kalitda Speech to Text ruxsati yo'q"], [/unusual/, "ElevenLabs bepul hisobni server orqali ishlatishga ruxsat bermadi"],
  [/quota|credit|limit/, 'bepul limit tugagan'], [/api_key|authorization/, "kalit noto'g'ri yoki to'liq nusxalanmagan"]];
async function ovozSababi(m, r) {
  const d = (await r.json().catch(() => ({}))).detail || {};
  const kod = [d.status, d.code, d.type].filter(x => typeof x === 'string').join(' ').toLowerCase().slice(0, 80);
  console.log('ovoz', r.status, kod);
  const s = (OVOZ_SABAB.find(([q]) => q.test(kod)) || [0, "sababi noma'lum"])[1];
  return `${m.kod === 'ru' ? RU_OVOZ[s] : s} [${r.status}${kod ? ' ' + kod : ''}]`;
}
async function ovozMatni(m, env, odam, v) {
  const kalit = (env.ELEVENLABS_API_KEY || '').trim();
  if (!kalit) return { xato: m.ovoz.ulanmagan };
  if (v.duration > OVOZ_SONIYA) return { xato: m.ovoz.uzun(OVOZ_SONIYA) };
  const { n } = await env.DB.prepare('INSERT INTO ovoz VALUES(?1, ?2, 1) ON CONFLICT(odam) DO UPDATE SET n=CASE WHEN d=?2 THEN n+1 ELSE 1 END, d=?2 RETURNING n').bind(odam, kun()).first();
  if (n > OVOZ_KUNIGA) return { xato: m.ovoz.kunlik(OVOZ_KUNIGA) };
  try {
    const f = await tg(env, 'getFile', { file_id: v.file_id });
    if (!f.ok) return { xato: m.ovoz.yoq };
    const a = await fetch(`${env.TELEGRAM_API || 'https://api.telegram.org'}/file/bot${env.BOT_TOKEN}/${f.result.file_path}`, { signal: AbortSignal.timeout(10000) });
    if (!a.ok) return { xato: m.ovoz.yoq };
    const q = new FormData();
    q.append('model_id', 'scribe_v3'); q.append('language_code', m.kod === 'ru' ? 'rus' : 'uzb'); q.append('secondary_language_codes', m.kod === 'ru' ? 'uzb' : 'rus');
    q.append('numbers_format', 'digits'); q.append('tag_audio_events', 'false'); q.append('no_verbatim', 'true');
    q.append('file', new File([await a.arrayBuffer()], 'ovoz.ogg', { type: v.mime_type || 'audio/ogg' }));
    const r = await fetch(`${env.OVOZ_API || 'https://api.elevenlabs.io'}/v1/speech-to-text`, { method: 'POST', headers: { 'xi-api-key': kalit }, body: q, signal: AbortSignal.timeout(25000) });
    if (!r.ok) {
      const sabab = await ovozSababi(m, r);
      return { xato: [401, 402, 403].includes(r.status) ? m.ovoz.xato(sabab) : m.ovoz.yoq };
    }
    return { matn: String((await r.json()).text || '').trim() };
  } catch (e) { console.log('ovoz', e.name); return { xato: m.ovoz.yoq }; }
}

// --- API ---
const matnMi = (x, n) => typeof x === 'string' && x.length <= n;
function yozuvTekshir(y) {
  const ok = y && ['kirim', 'chiqim'].includes(y.t) && Number.isSafeInteger(y.s) && y.s > 0 && y.s <= 1e11 && Object.hasOwn(KAT, y.k) &&
    matnMi(y.i, 80) && /^\d{4}-(0\d|1[0-2])-[0-3]\d$/.test(y.d) && Number.isSafeInteger(y.v) && [undefined, '', 'usd'].includes(y.p);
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
async function api(req, xom, yol, fon) {
  const odamId = await kim(req, xom);
  await baza(xom);
  const { m, odam, env } = await kimOl(xom, odamId);
  if (req.method === 'GET' && yol === '/api/men') {
    await royxatga(env, odamId);
    const [o, y, bot] = await env.DB.batch([env.DB.prepare('SELECT sozlama, lugat FROM odam WHERE id=?').bind(odamId),
      env.DB.prepare('SELECT id,t,s,k,i,d,v,p,a FROM yozuv WHERE odam=? AND o=0').bind(odam), env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='bot'")]);
    const h = await holatOl(env, odam);
    return json({ sozlama: JSON.parse(o.results[0].sozlama), lugat: JSON.parse(o.results[0].lugat), yozuvlar: y.results, qarzlar: await ochiqlar(env, odam), til: m.kod, boshlangich: h.b, boshlangichU: h.bu, kurs: await kursOl(env, fon), kunlik: (await env.DB.prepare("SELECT s FROM chegara WHERE odam=? AND k='kun'").bind(odam).first())?.s || 0, ketma: await ketma(env, odam),
      maqsadlar: await maqsadlar(env, odam).then(g => g.map(({ id, nom, s, p, m, y }) => ({ id, nom, s, p, m, y }))), oila: Object.fromEntries((await azolar(env, odam)).flatMap(a => { const i = a.odam === odamId ? '' : a.ism; return a.odam === odam ? [[0, i], [odam, i]] : [[a.odam, i]]; })), bot: bot.results[0] ? JSON.parse(bot.results[0].qiymat).bot : '' });
  }
  if (req.method !== 'POST') throw new Xato(404, 'yoq');
  if (yol === '/api/rasm') {
    // oy yakuni rasmi: ilova chizadi, bot faqat o'sha odamning o'ziga yuboradi
    const b = await req.arrayBuffer(), bosh = new Uint8Array(b.slice(0, 3));
    if (b.byteLength > 1e6 || bosh[0] !== 0xff || bosh[1] !== 0xd8 || bosh[2] !== 0xff) throw new Xato(400, 'rasm');
    const j = await dostHavola(m, env, odamId), f = new FormData();
    f.append('chat_id', String(odamId)); f.append('photo', new File([b], 'yakun.jpg', { type: 'image/jpeg' }));
    if (j.url) { f.append('caption', m.yakun.izoh(j.url)); f.append('reply_markup', JSON.stringify({ inline_keyboard: [[{ text: m.dost.och, url: j.url }]] })); }
    const r = await fetch(`${env.TELEGRAM_API || 'https://api.telegram.org'}/bot${env.BOT_TOKEN}/sendPhoto`, { method: 'POST', body: f }).catch(() => null);
    if (!r?.ok) { console.log('yakun rasmi', r?.status); throw new Xato(502, 'telegram'); }
    return json({ ok: true });
  }
  const d = await tana(req);
  if (yol === '/api/yozuv') {
    const e = Object.entries(d);
    if (!e.length || e.length > 100) throw new Xato(400, 'soni');
    const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM yozuv WHERE odam=?').bind(odam).first();
    await env.DB.batch(e.map(([xid, y]) => {
      const id = idTogri(xid, odamId);
      if (!/^[\w-]{1,40}$/.test(id)) throw new Xato(400, 'id');
      if (y && Object.keys(y).length === 1 && typeof y.o === 'boolean') return belgila(env, odam, id, y.o);
      if (n >= ENG_KOP_YOZUV) throw new Xato(409, 'joy');
      return qoshish(env, odam, id, yozuvTekshir(y), true);
    }));
    if (e.some(([, y]) => y.t === 'chiqim')) await limitTekshir(m, env, odam);
  } else if (yol === '/api/qarz') {
    if (!/^[\w-]{1,40}$/.test(d.id)) throw new Xato(400, 'id');
    d.id = idTogri(d.id, odamId);
    const rj = matnMi(d.matn, 1000) && await rejaGap(m, env, odam, d.matn, 'i' + d.id.replaceAll('-', '_'), Date.now());
    if (rj) return json({ javob: rj.takror ? [] : [rj.text] });
    const ks = matnMi(d.matn, 1000) && kursSorov(d.matn, m.kod);
    if (ks) { const k = await kursOl(env); return json({ javob: [k ? kursMatn(m, k, ks) : m.kurs.yoq] }); }
    const ay = matnMi(d.matn, 1000) && await ayirGap(m, env, odam, d.matn, 'i' + d.id.replaceAll('-', '_'), Date.now());
    if (ay) return json({ javob: [ay.text] });
    const bal = matnMi(d.matn, 1000) && balansTahlil(d.matn, m.kod, false);
    if (bal) {
      if (bal.kichik) return json({ javob: [m.balansKichik(bal.kichik)] });
      await balansQoy(env, odam, bal, 0);
      return json({ javob: [`✅ ${await balSatr(m, env, odam)}`] });
    }
    if (matnMi(d.matn, 1000)) { const j = await qarzGap(m, env, odam, d.matn, 'i' + d.id.replaceAll('-', '_'), Date.now(), new URL(req.url).origin); return json({ javob: j && j.map(x => x.text) }); }
    if (d.amal === 'yop') { const j = await qarzYop(m, env, odam, d.id); return json({ javob: j ? [j.text] : [m.yopiq] }); }
    if (d.amal !== 'ochir') throw new Xato(400, 'amal');
    await qarzBelgi(env, odam, d.id, true);
  } else if (yol === '/api/maqsad') {
    const [g] = matnMi(d.id, 40) ? await maqsadlar(env, odam, d.id) : [];
    if (!g || g.o) throw new Xato(404, 'maqsad');
    if (d.amal === 'ochir') await env.DB.prepare('UPDATE maqsad SET o=1 WHERE odam=? AND id=?').bind(odam, g.id).run();
    else {
      if (!Number.isSafeInteger(d.s) || !d.s || Math.abs(d.s) > 1e11 || !/^[\w-]{1,40}$/.test(d.yid)) throw new Xato(400, 'summa');
      const j = await maqsadQosh(m, env, odam, g, d.s, 'a' + d.yid, Date.now());
      return json({ javob: j ? [j.text] : [] });
    }
  } else if (yol === '/api/sozlama') {
    const rasm = d.rasm || '';
    if (!matnMi(d.ism, 40) || !['toq', 'oq'].includes(d.fon) || ![undefined, 'yashil', 'moviy', 'binafsha', 'pushti', 'olov', 'tun', 'feruza', 'anor', 'atlas'].includes(d.rang) || !matnMi(rasm, 80000) || rasm && !/^data:image\/jpeg;base64,[\w+/=]+$/.test(rasm)) throw new Xato(400, 'sozlama');
    await env.DB.prepare('UPDATE odam SET sozlama=? WHERE id=?').bind(JSON.stringify({ ism: d.ism, rasm, fon: d.fon, rang: d.rang }), odamId).run();
  } else if (yol === '/api/til') {
    if (!Object.hasOwn(M, d.til)) throw new Xato(400, 'til');
    await tilQoy(env, odamId, d.til);
  } else if (yol === '/api/lugat') {
    const w = Object.entries(d);
    if (w.length > 1000 || w.some(([k, v]) => k.length > 40 || !Object.hasOwn(KAT, v))) throw new Xato(400, 'lugat');
    await env.DB.prepare('UPDATE odam SET lugat=? WHERE id=?').bind(JSON.stringify(d), odamId).run();
  } else throw new Xato(404, 'yoq');
  return json({ ok: true });
}

// --- bot ---
const lugatOl = async env => JSON.parse((await env.DB.prepare('SELECT lugat FROM odam WHERE id=?').bind(env.KIM).first())?.lugat || '{}');
const yozuvga = (y, v, lugat) => ({ t: y.tur, s: y.summa, k: orgatilgan(y.izoh, y.tur, lugat) || y.kategoriya, i: y.izoh, d: kun(y.kun), v, p: y.p || '' });

const kartaMatn = (m, y) => `${y.t === 'kirim' ? m.kirim + ': +' : m.chiqim + ': −'}${m.pul(y.s, y.p)}\n${m.nomi(y.k)}${y.i ? '\n' + y.i : ''}${y.d === kun() ? '' : '\n' + sanaYoz(y.d)}`;
const KAT_YOQ = ['boshqa', 'boshqa_kirim'];
function katTugma(m, id, y, orqaga) {
  const t = Object.keys(KAT).filter(k => k !== 'qarz' && KAT[k][1] === y.t && (k !== y.k)).map(k => ({ text: m.nomi(k), callback_data: `k:${id}:${k}` }));
  return [...Array.from({ length: Math.ceil(t.length / 2) }, (_, i) => t.slice(2 * i, 2 * i + 2)), ...orqaga ? [[{ text: '← ' + m.t.orqaga, callback_data: 'kb:' + id }]] : []];
}
// Kategoriyasi topilmagan yozuvda tanlash tugmalari darrov chiqadi
const kartaTugma = (m, id, asos, y) => ({ inline_keyboard: [...KAT_YOQ.includes(y.k) ? katTugma(m, id, y) : [],
  [{ text: m.t.ochir, callback_data: 'o:' + id }, ...KAT_YOQ.includes(y.k) || ['qarz', 'valyuta'].includes(y.k) ? [] : [{ text: m.t.kat, callback_data: 'km:' + id }], { text: m.t.tuzat, web_app: { url: asos } }]] });
const ilovaTugma = (m, asos) => ({ inline_keyboard: [[{ text: m.t.ilova, web_app: { url: asos } }]] });
const TIL_TUGMA = { inline_keyboard: [[{ text: "🇺🇿 O'zbekcha", callback_data: 'tl:uz' }, { text: '🇷🇺 Русский', callback_data: 'tl:ru' }]] };

async function hisob(m, env, odam, boshi, oxiri, sarlavha) {
  const { results: r } = await env.DB.prepare('SELECT t, k, p, SUM(s) s FROM yozuv WHERE odam=? AND o=0 AND d>=? AND d<=? GROUP BY t, k, p ORDER BY p, s DESC').bind(odam, boshi, oxiri).all();
  const bal = `👛 ${await balSatr(m, env, odam)}`;
  const jami = t => jamla(m, r.filter(x => x.t === t), 's');
  if (!r.length) return `${sarlavha}\n\n${m.yozuvYoq}\n\n${bal}`;
  return `${sarlavha}\n\n${m.kirim}: ${jami('kirim')}\n${m.chiqim}: ${jami('chiqim')}\n${bal}\n\n` + r.filter(x => x.t === 'chiqim').map(x => `${m.nomi(x.k)}: ${m.pul(x.s, x.p)}`).join('\n');
}
async function xabar(xom, x, asos) {
  if (x.chat?.type !== 'private' || !x.from) return;
  const kim = x.from.id, { m, odam, env } = await kimOl(xom, kim, x.from.language_code), pref = `tg${x.message_id}m${kim}`, yoz = (text, q = {}) => tg(env, 'sendMessage', { chat_id: x.chat.id, text, ...q });
  const ochish = { reply_markup: ilovaTugma(m, asos) };
  let matn = (x.text || '').trim();
  const b = matn.startsWith('/') ? matn.split(/[\s@]/)[0].toLowerCase() : '';
  const yangiOdam = (await royxatga(env, kim)).meta.changes;
  if (x.voice) {
    await tg(env, 'sendChatAction', { chat_id: x.chat.id, action: 'typing' });
    const o = await ovozMatni(m, env, kim, x.voice);
    if (o.xato) return yoz(o.xato);
    if (!o.matn) return yoz(m.ovoz.jim);
    matn = o.matn;
    await yoz(`🎙 «${matn.slice(0, 1000)}»`);
  }
  if (!matn) return yoz(m.matnKerak);
  await tanish(env, tg, x.from, m, b === '/start' || b === '/til').catch(e => console.error('tanish', e.message));
  if (b === '/start' && yangiOdam) { await dostKeldi(env, tg, kim, matn); await manbaYoz(env, kim, matn); }
  const taklif = b === '/start' && await oilaTaklif(m, env, kim, matn);
  if (taklif) return yoz(taklif.text, taklif.tugma && { reply_markup: taklif.tugma });
  if (b === '/start' || b === '/til') return yoz("Tilni tanlang 👇\nВыберите язык 👇", { reply_markup: TIL_TUGMA });
  if (b === '/bugun') return yoz(await hisob(m, env, odam, kun(), kun(), m.bugun), ochish);
  const ks = b === '/kurs' ? kursSorov(matn.slice(5), m.kod) || {} : !b && kursSorov(matn.slice(0, 1000), m.kod);
  if (ks) { const k = await kursOl(env); return yoz(k ? kursMatn(m, k, ks) : m.kurs.yoq, k && { reply_markup: await kursTugma(m, env, kim) }); }
  if (b === '/oy') return yoz(await hisob(m, env, odam, kun().slice(0, 7) + '-01', kun().slice(0, 7) + '-31', m.oy), ochish);
  if (b === '/balans' && !/\d/.test(matn)) return yoz(await balToliq(m, env, odam), { reply_markup: balansTugma(m) });
  if (b === '/eslatma') { const { esl } = await holatOl(env, kim); return yoz(esl ? m.eslBor : m.eslYoq, { reply_markup: eslTugma(m, esl) }); }
  if (b === '/ochirish' || b === '/boshidan' || !b && BOSHIDAN.test(matn.replace(/[ʻʼ‘’`´]/g, "'"))) return yoz(m.bosh.savol, { reply_markup: boshidanTugma(m) });
  if (b === '/qarz') { const j = royxatMatn(m, await ochiqlar(env, odam)); return yoz(j.text, j.tugma && { reply_markup: j.tugma }); }
  if (b === '/hafta') { const t = await haftaMatn(m, env, odam, dushanba(kun()), m.hafta.shu), { n } = await ketma(env, odam); return yoz((t || `📅 ${m.hafta.shu}\n\n${m.yozuvYoq}`) + (n > 1 ? `\n\n${m.ketma.kun(n)}` : ''), ochish); }
  if (b === '/oila') { const j = await oilaMatn(m, env, kim, odam); return yoz(j.text, { reply_markup: j.tugma }); }
  if (b === '/yakun') { const o = kun().slice(0, 7), t = await yakunMatn(m, env, odam, o); return yoz(t ? `${t}\n\n${m.yakun.ulash}` : `${m.yakun.sar(o)}\n\n${m.yozuvYoq}`, t && { reply_markup: yakunTugma(m, asos, o) }); }
  if (b === '/takror') { const j = await takrorRoyxat(m, env, odam); return yoz(j.text, j.tugma && { reply_markup: j.tugma }); }
  if (b === '/dost') {
    // avval rasmli tayyor post (forward qilsa tugmasi va havolasi bilan ketadi), keyin bir bosishda yuborish tugmasi
    const j = await dostHavola(m, env, kim);
    if (j.url) await tg(env, 'sendPhoto', { chat_id: x.chat.id, photo: `${asos}/reklama-${m.kod}.jpg`, caption: m.dost.reklama(j.url), reply_markup: { inline_keyboard: [[{ text: m.dost.och, url: j.url }]] } });
    return yoz(j.text, j.tugma && { reply_markup: j.tugma });
  }
  if (b === '/shartlar') return yoz(m.shart.matn, { reply_markup: { inline_keyboard: [[{ text: m.shart.och, web_app: { url: `${asos}/shartlar?til=${m.kod}` } }]] } });
  if (b === '/kanal') { const t = await kanalUla(env, tg, kim, matn); if (t === '') return; if (t) { await yoz(t, { link_preview_options: { is_disabled: true } }); if (t.includes('ulandi!')) await postKorsat(env, tg, kim, '/post', asos); return; } }
  if (b === '/post' && await postKorsat(env, tg, kim, matn, asos)) return;
  if (b === '/odamlar') { const t = await odamlar(env, kim); if (t) return yoz(t); }
  if (b === '/statistika') { const t = await statistika(env, kim); if (t) return yoz(t); }
  if (!x.voice) {
    const savol = b === '/aloqa' ? matn.replace(/^\S+\s*/, '') : matn;
    if (b === '/aloqa' && !savol) { const j = aloqaSor(m); return yoz(j.text, j.q); }
    const j = await aloqa(m, env, tg, kim, x, savol, b === '/aloqa');
    if (j) return yoz(j);
  }
  // "Bu bot nimaga kerak?" - o'zbekchada video bilan, ruschada matn bilan
  if (b === '/nega' || !b && matn.length < 80 && !/\d/.test(matn) && NEGA.test(matn)) {
    const q = { reply_markup: ilovaTugma(m, asos) };
    if (m.kod === 'uz' && (await videoYubor(env, tg, x.chat.id, asos, 'nega', 21, m.nega, q.reply_markup)).ok) return;
    return yoz(m.nega, q);
  }
  // firibgarlik: matn qo'shilsa belgilarini aytadi (saqlanmaydi), bo'lmasa nima qilish kerakligini
  if (b === '/firib' || !b && matn.length < 120 && !/\d/.test(matn) && FIRIB.test(matn)) {
    const q = b ? matn.replace(/^\S+\s*/, '') : '', f = Firib.M[m.kod], j = q && Firib.javob(m.kod, q);
    return yoz(j ? [j.bosh, j.royxat.map(r => '• ' + r).join('\n'), j.oxir].filter(Boolean).join('\n\n') : `${f.sar}\n\n${f.tez}\n${f.qadam.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\n${f.bot}`, { link_preview_options: { is_disabled: true } });
  }
  if (b === '/excel') return excelYubor(m, env, odam, kim);
  if (b && !['/balans', '/limit', '/maqsad'].includes(b)) { const k = await kanalNomi(env); return yoz(m.yordam + (k ? `\n\n📢 ${m.kanalimiz}: @${k}` : ''), ochish); }
  const rj = await rejaGap(m, env, odam, matn.slice(0, 1000), pref, x.date * 1000);
  if (rj?.takror) return;
  if (rj) { await kutma(env, kim); return yoz(rj.text, rj.tugma && { reply_markup: rj.tugma }); }
  const ay = await ayirGap(m, env, odam, matn.slice(0, 1000), pref, x.date * 1000);
  if (ay) { await kutma(env, kim); return yoz(ay.text, ay.tugma && { reply_markup: ay.tugma }); }
  const h = await holatOl(env, kim);
  if (h.mid === x.message_id) return;                       // Telegram balans xabarini takror yubordi
  const bal = balansTahlil(matn.slice(0, 1000), m.kod, h.kut > Date.now());
  if (bal?.kichik) { await balansKut(env, kim); return yoz(m.balansKichik(bal.kichik)); }
  if (bal) {
    await balansQoy(env, odam, bal, x.message_id);
    return yoz(`✅ ${await balSatr(m, env, odam)}\n\n${m.togrimi}`, { reply_markup: tasdiqTugma(m) });
  }
  const kt = await ketma(env, odam), qj = await qarzGap(m, env, odam, matn.slice(0, 1000), pref, x.date * 1000, asos);
  if (qj) { await kutma(env, kim); if (qj.length) qj.at(-1).text += await ketmaQator(m, env, odam, kt); for (const j of qj) await yoz(j.text, j.tugma && { reply_markup: j.tugma }); await limitTekshir(m, env, odam); return; }

  const n = tahlil(matn.slice(0, 1000), m.kod);
  if (n.xato === 'kichik') return yoz(m.kichik(n.son));
  if (n.xato) return yoz(m.xato[n.xato]);
  if (n.yozuvlar.length > 20) return yoz(m.kop);
  const lugat = await lugatOl(env);
  const { n: soni } = await env.DB.prepare('SELECT COUNT(*) n FROM yozuv WHERE odam=?').bind(odam).first();
  if (soni >= ENG_KOP_YOZUV) return yoz(m.tolgan);
  const yangi = n.yozuvlar.map((y, i) => [`${pref}-${i}`, yozuvga(y, x.date * 1000 + i, lugat)]);
  if (h.bk) {
    // tugmadan kategoriya tanlab, faqat summani yozgan: "35 ming"
    if (yangi.length === 1 && yangi[0][1].t === 'chiqim' && !yangi[0][1].i) yangi[0][1].k = h.bk;
    await env.DB.prepare("UPDATE holat SET bk='' WHERE odam=?").bind(kim).run();
  }
  const r = await env.DB.batch(yangi.map(([id, y]) => qoshish(env, odam, id, y, false)));   // Telegram takror yuborsa ham bitta yozuv
  await kutma(env, kim);
  // kunlik limit qo'yilgan bo'lsa, bugungi qoldiq oxirgi yozuv tagida ko'rinadi
  const kl = yangi.some(([, y]) => y.t === 'chiqim' && y.d === kun() && !y.p && !['qarz', 'valyuta'].includes(y.k)) && (await limitlar(env, odam)).find(c => c.k === 'kun');
  const tag = (kl ? `\n\n${kunQator(m, kl)}` : '') + await ketmaQator(m, env, odam, kt);
  for (const [i, [id, y]] of yangi.entries()) await yoz(kartaMatn(m, y) + (i === yangi.length - 1 ? tag : ''), { reply_markup: kartaTugma(m, id, asos, y) });
  if (!r[0].meta.changes) return;
  if (yangi.some(([, y]) => y.t === 'chiqim')) await limitTekshir(m, env, odam);
  // boshlang'ich pul hech so'ralmagan bo'lsa bir marta so'raymiz, aks holda vaqti kelgan maslahat
  if (!h.sorov) { const s = await balansOl(env, odam); await balansKut(env, kim); return yoz(`${m.balansBir(pulYoz(m, s))}\n\n${m.balansSor}`, { reply_markup: keyinTugma(m) }); }
  const k = Object.keys(m.maslahat).findLast(k => soni < k && k <= soni + yangi.length);
  if (k && !(k === '4' && kl)) await yoz(m.maslahat[k]);          // 4 - kunlik limit haqida, limiti borga kerak emas
}
const LIMIT_SUMMA = [3, 5, 10, 20, 30, 50];   // yuz minglarda
async function tugma(xom, c, asos) {
  const kim = c.from.id, x = c.message, [amal, xid = '', son] = (c.data || '').split(':'), id = idTogri(xid, kim), { odam, env, ...k0 } = await kimOl(xom, kim, c.from.language_code);
  let javob = '', m = k0.m;
  if (x) {
    const almash = (text, reply_markup) => tg(env, 'editMessageText', { chat_id: x.chat.id, message_id: x.message_id, text, reply_markup });
    if (amal === 'hammasi') {
      const ismi = String(c.from.first_name || '—').slice(0, 30);
      // odamning o'z ma'lumoti o'chadi; u kirgan oilaviy hisobdagi yozuvlar hisob egasida qoladi
      const azo = kim === odam ? (await azolar(env, kim)).filter(a => a.odam !== kim) : [];
      if (kim !== odam) { const u = await oilaChiq(env, odam, kim); if (u) await hammaga(env, tg, odam, m => ({ text: m.oila.chiqdi(ismi) + (u.q ? '\n' + m.oila.olibKetdi(pulYoz(m, u)) : '') })); }
      for (const a of azo) await oilaChiq(env, kim, a.odam);   // birlashtirgan puli o'ziga qaytadi
      await env.DB.batch([env.DB.prepare('DELETE FROM yozuv WHERE odam=?').bind(kim), env.DB.prepare('DELETE FROM odam WHERE id=?').bind(kim), env.DB.prepare('DELETE FROM taklif WHERE kim=?').bind(kim), ...['oila', 'oilakod'].map(j => env.DB.prepare(`DELETE FROM ${j} WHERE hisob=?`).bind(kim)),
        ...['dost', 'taklif', 'aloqa', 'ovoz', 'qarz', 'qtolov', 'til', 'holat', 'chegara', 'takror', 'hafta', 'maqsad', 'mqosh', 'kxabar', 'kimlar'].map(j => env.DB.prepare(`DELETE FROM ${j} WHERE odam=?`).bind(kim))]);
      await almash(m.hammasiOchdi);
      await Promise.all(azo.map(a => tg(env, 'sendMessage', { chat_id: a.odam, text: (M[a.til] || M.uz).oila.yopildi })));
    } else if (amal === 'yoq') await almash(m.ochmadi);
    else if (amal === 'hs') await almash(m.ochirSavol + ((await azolar(env, odam)).length ? '\n\n' + (kim === odam ? m.oila.ochirEga : m.oila.ochirAzo) : ''), { inline_keyboard: [[{ text: m.t.ha, callback_data: 'hammasi' }, { text: m.t.yoq, callback_data: 'yoq' }]] });
    else if (['tz', 'tt', 'bq'].includes(amal) && (await azolar(env, odam)).length) await almash(m.bosh.oila);   // birovning yozuvi ham bor
    else if (amal === 'tz') {
      const n = await yozuvSoni(env, odam);
      await almash(n ? m.bosh.rost(n) : m.bosh.bosh, n ? { inline_keyboard: [[{ text: m.bosh.ha, callback_data: 'tt' }, { text: m.t.yoq, callback_data: 'yoq' }]] } : undefined);
    } else if (amal === 'tt') {
      const v = Date.now(), n = await tozala(env, odam, v);
      if (n) {
        await almash(m.bosh.boldi(n, await balSatr(m, env, odam)), { inline_keyboard: [[{ text: m.bosh.qaytar, callback_data: 'bq:' + v }]] });
        await balansKut(env, kim);
        await tg(env, 'sendMessage', { chat_id: x.chat.id, text: m.balansSor, reply_markup: keyinTugma(m) });
      } else javob = m.bosh.bosh;
    } else if (amal === 'bq') {
      const v = /^\d{13}$/.test(xid) ? +xid : 0, eski = v < Date.now() - 86400e3, n = eski ? 0 : await tozaQaytar(env, odam, v);
      if (n) { await kutma(env, kim); await almash(m.bosh.qaytdi(n, await balSatr(m, env, odam))); } else if (eski) await almash(m.bosh.kech); else javob = m.bosh.bosh;
    }
    else if (amal === 'tl' && Object.hasOwn(M, id)) {
      await royxatga(env, kim); await tilQoy(env, kim, id); m = M[id];
      await almash(m.til);
      if ((await holatOl(env, kim)).sorov) await tg(env, 'sendMessage', { chat_id: x.chat.id, text: m.tilOk, reply_markup: ilovaTugma(m, asos) });
      else {
        await balansKut(env, kim);
        await tg(env, 'sendMessage', { chat_id: x.chat.id, text: `${m.salom(c.from.first_name)}\n\n${m.balansSor}\n\n${m.shart.rozi}`, reply_markup: keyinTugma(m) });
        await kimlarAytildi(env, kim);
      }
    } else if (amal === 'bk') {
      await balansKut(env, kim);
      await tg(env, 'sendMessage', { chat_id: x.chat.id, text: m.balansSor, reply_markup: { inline_keyboard: [[{ text: m.t.bekor, callback_data: 'bb' }]] } });
    } else if (amal === 'bb') {
      await kutma(env, kim);
      await almash(`👛 ${await balSatr(m, env, odam)}`, balansTugma(m));
    } else if (amal === 'bt' || amal === 'bs') {
      // bt - balans to'g'ri, bs - keyinroq: ikkalasida ham keyingi qadam bitta, yozuv kiritish
      await kutma(env, kim);
      await almash(amal === 'bs' ? m.keyin : `✅ ${await balSatr(m, env, odam)}`);
      await tg(env, 'sendMessage', { chat_id: x.chat.id, text: m.tayyor, reply_markup: ilovaTugma(m, asos) });
    } else if (amal === 'hx') {
      const e = id === '1' ? 1 : 0;
      await env.DB.prepare('INSERT INTO hafta(odam, y) VALUES(?1, ?2) ON CONFLICT(odam) DO UPDATE SET y=?2').bind(kim, e).run();
      await tg(env, 'sendMessage', { chat_id: x.chat.id, text: e ? m.hafta.bor : m.hafta.yoq, reply_markup: haftaTugma(m, e) });
    } else if (amal === 'pj' || amal === 'po' || amal === 'pa') javob = await postTugma(env, tg, kim, x, amal, xid, asos) || '';
    else if (amal === 'tn') {
      const e = id === '1' ? 1 : 0;
      await env.DB.prepare('INSERT INTO hafta(odam, kn) VALUES(?1, ?2) ON CONFLICT(odam) DO UPDATE SET kn=?2').bind(kim, e).run();
      await tg(env, 'sendMessage', { chat_id: x.chat.id, text: e ? m.tong.yondi : m.tong.ochdi, reply_markup: { inline_keyboard: [[{ text: e ? m.tong.och : m.tong.yoq, callback_data: `tn:${e ? 0 : 1}` }]] } });
    } else if (amal === 'lk') await tg(env, 'sendMessage', { chat_id: x.chat.id, text: m.limit.qaysi, reply_markup: limitKat(m) });
    else if (amal === 'ls' && limitMi(id)) {
      const s = +son;
      if (id === 'kun') { if (KUN_SUMMA.includes(s)) { const j = await limitQoy(m, env, odam, id, s * 1e4); await almash(j.text, j.tugma); } else await almash(m.limit.kunQancha, kunTugma(m)); }
      else if (LIMIT_SUMMA.includes(s)) { const j = await limitQoy(m, env, odam, id, s * 1e5); await almash(j.text, j.tugma); }
      else await almash(m.limit.qancha(limitNomi(m, id)), { inline_keyboard: [0, 3].map(i => LIMIT_SUMMA.slice(i, i + 3).map(s => ({ text: m.pul(s * 1e5), callback_data: `ls:${id}:${s}` }))) });
    } else if (amal === 'lo' && limitMi(id)) await almash(await limitOchir(m, env, odam, id));
    else if (amal === 'to') {
      const t = await env.DB.prepare('DELETE FROM takror WHERE odam=? AND id=? RETURNING *').bind(odam, id).first();
      if (t) await almash(`${m.takror.ochdi}: ${takrorQator(m, t)}`); else javob = m.takror.topilmadi;
    } else if (['th', 'te', 'ty'].includes(amal) && /^\d{4}-\d\d$/.test(son)) {
      const t = await env.DB.prepare('SELECT * FROM takror WHERE odam=? AND id=?').bind(odam, id).first(), yid = `r${son.replace('-', '')}-${id}`;
      // oilada boshqasi allaqachon "ha" degan bo'lsa, "ertaga" yoki "yo'q" uni buzmaydi
      const bor = t && amal !== 'th' && await env.DB.prepare('SELECT * FROM yozuv WHERE odam=? AND id=? AND o=0').bind(odam, yid).first();
      if (!t) javob = m.takror.topilmadi;
      else if (bor) await almash(kartaMatn(m, bor), kartaTugma(m, yid, asos, bor));
      else if (amal === 'th') {
        const y = { t: t.t, s: t.s, k: t.k, i: t.i, d: kun(), v: Date.now(), p: t.p }, r = await qoshish(env, odam, yid, y, false).run();   // ikki marta bosilsa ham bitta yozuv
        // "ertaga" deyilib, keyin "ha" bosilgan bo'lsa, ertaga qayta so'ramaymiz
        if (t.oy === son) { const oy = keyingiOy(son); await env.DB.prepare('UPDATE takror SET n=?, oy=? WHERE odam=? AND id=?').bind(oyKuni(oy, t.kun), oy, odam, id).run(); }
        await almash(kartaMatn(m, y), kartaTugma(m, yid, asos, y));
        if (r.meta.changes && y.t === 'chiqim') await limitTekshir(m, env, odam);
      } else {
        if (amal === 'te') await env.DB.prepare('UPDATE takror SET n=?, oy=? WHERE odam=? AND id=?').bind(kun(-1), son, odam, id).run();
        await almash((amal === 'te' ? m.takror.ertagaOk : m.takror.otkazOk)(t.i || m.nomi(t.k)));
      }
    } else if (amal === 'bo') await almash(m.birinchi.taklif, birinchiTugma(m));
    else if (amal === 'bz' && [...BIR_KAT, 'boshqa'].includes(xid)) await birinchiBos(m, env, odam, kim, x, xid, 0, almash, asos);
    else if (amal === 'bx' && BIR_KAT.includes(xid) && BIR_SUMMA.includes(+son)) await birinchiBos(m, env, odam, kim, x, xid, +son, almash, asos);
    else if (amal === 'es') {
      const e = id === '1' ? 1 : 0;
      await env.DB.prepare('INSERT INTO holat(odam, esl) VALUES(?1, ?2) ON CONFLICT(odam) DO UPDATE SET esl=?2').bind(kim, e).run();
      await almash(e ? m.eslBor : m.eslYoq, eslTugma(m, e));
    } else if (amal === 'k' || amal === 'km' || amal === 'kb') {
      const y = await env.DB.prepare('SELECT * FROM yozuv WHERE odam=? AND id=? AND o=0').bind(odam, id).first();
      if (!y) javob = m.topilmadi;
      else if (amal === 'km') await almash(`${kartaMatn(m, y)}\n\n${m.katSor}`, { inline_keyboard: katTugma(m, id, y, true) });
      else {
        if (amal === 'k' && Object.hasOwn(KAT, son) && KAT[son][1] === y.t && son !== y.k) {
          y.k = son;
          const ish = [env.DB.prepare('UPDATE yozuv SET k=? WHERE odam=? AND id=?').bind(son, odam, id)], soz = KAT_YOQ.includes(son) ? [] : asosiy(y.i);
          // bitta so'zli izohdan o'rganamiz (ilovadagi kabi)
          if (soz.length === 1 && soz[0].length <= 40 && Object.keys(await lugatOl(env)).length < 1000) {
            ish.push(env.DB.prepare('UPDATE odam SET lugat=json_patch(lugat, ?) WHERE id=?').bind(JSON.stringify({ [soz[0]]: son }), kim));
            javob = m.eslabQol(y.i, m.nomi(son));
          }
          await env.DB.batch(ish);
        }
        await almash(kartaMatn(m, y), kartaTugma(m, id, asos, y));
      }
    } else if (amal === 'ql') {
      const j = royxatMatn(m, await ochiqlar(env, odam));
      await tg(env, 'sendMessage', { chat_id: x.chat.id, text: j.text, reply_markup: j.tugma });
    } else if (['qk', 'qy', 'qm', 'qd', 'qo', 'qq'].includes(amal)) {
      if (amal === 'qo' || amal === 'qq') await qarzBelgi(env, odam, id, amal === 'qo');
      if (amal === 'qd') await env.DB.prepare("UPDATE qarz SET m=?, e='' WHERE odam=? AND id=?").bind(+son ? kun(-son) : null, odam, id).run();
      const y = amal === 'qy' && await qarzYop(m, env, odam, id), q = !y && await qarzOl(env, odam, id);
      if (y) await almash(y.text, y.tugma);
      else if (!q) javob = m.qarzTopilmadi;
      else if (amal === 'qk') await tg(env, 'sendMessage', { chat_id: x.chat.id, text: qarzMatn(m, q), reply_markup: qarzTugma(m, q) });
      else if (amal === 'qm') await almash(`${qarzMatn(m, q)}\n\n${m.qachon}`, { inline_keyboard: [0, 3].map(i => m.muddatlar.slice(i, i + 3).map(([text, n]) => ({ text, callback_data: `qd:${id}:${n}` }))) });
      else if (q.o) await almash(`${m.ochildi}: ${m.kimga(q)}, ${m.pul(q.s, q.p)}`, { inline_keyboard: [[{ text: m.t.qaytar, callback_data: 'qq:' + id }]] });
      else await almash(qarzMatn(m, q), qarzTugma(m, q));
    } else if (amal === 'kx') {
      const k = await kursOl(env), a = k && Math.round(k.k / 50) * 50;
      await tg(env, 'sendMessage', k ? { chat_id: x.chat.id, text: m.kursx.qancha(m.pul(Math.round(k.k))), reply_markup: { inline_keyboard: [[100, 200, 500], [-100, -200, -500]].map(q => q.map(n => ({ text: `${n > 0 ? '▲' : '▼'} ${m.pul(a + n)}`, callback_data: `ks:${a + n}` }))) } } : { chat_id: x.chat.id, text: m.kurs.yoq });
    } else if (amal === 'ks' && +id >= 5000 && +id <= 50000 && Number.isInteger(+id)) { const j = await kxQoy(m, env, { s: +id, y: 0 }); await almash(j.text, j.tugma); }
    else if (amal === 'ko') { await env.DB.prepare('DELETE FROM kxabar WHERE odam=? AND s=?').bind(kim, +id || 0).run(); await almash(m.kursx.ochdi); }
    else if (amal === 'oc') { const j = await oilaChaqir(m, env, c.from, odam); await tg(env, 'sendMessage', { chat_id: x.chat.id, text: j.text, reply_markup: j.tugma, link_preview_options: { is_disabled: true } }); }
    else if (amal === 'oj') {
      const j = await oilaQoshil(m, env, tg, c.from, id, son === '1');
      if (j.ok) await tilQoy(env, kim, m.kod);
      await almash(j.text, j.ok ? ilovaTugma(m, asos) : undefined);
    } else if (amal === 'op') {
      if (son !== '1' && id !== '1') { const b = await balansOl(env, kim); await almash(m.oila.pulSavol(pulYoz(m, b)), { inline_keyboard: [[{ text: m.oila.pulQosh, callback_data: 'op:1' }], [{ text: m.t.yoq, callback_data: 'ol' }]] }); }
      else { await balansQosh(env, tg, kim, odam); const j = await oilaMatn(m, env, kim, odam); await almash(j.text, j.tugma); }
    } else if (amal === 'on') await almash(m.oila.radOk);
    else if (amal === 'ox' || amal === 'or') {
      // birinchi bosishda so'raydi, ikkinchisida bajaradi
      const azo = amal === 'ox' ? kim : +id, bor = (kim === odam) === (amal === 'or') && (await azolar(env, odam)).find(a => a.odam === azo && azo !== odam);
      if (!bor) javob = m.oila.topilmadi;
      else if (son !== '1') await almash(amal === 'ox' ? m.oila.chiqSavol : m.oila.chiqarSavol(bor.ism), { inline_keyboard: [[{ text: amal === 'ox' ? m.oila.chiq : m.oila.chiqar(bor.ism), callback_data: `${amal}:${id}:1` }, { text: m.t.yoq, callback_data: 'ol' }]] });
      else {
        const u = await oilaChiq(env, odam, azo), ek = m => u?.q ? '\n' + m.oila.olibKetdi(pulYoz(m, u)) : '', qayt = m => u?.q ? '\n' + m.oila.qaytdi(pulYoz(m, u)) : '';
        if (amal === 'or') { const mm = M[bor.til] || M.uz; await almash(m.oila.chiqdi(bor.ism) + ek(m)); await tg(env, 'sendMessage', { chat_id: azo, text: mm.oila.chiqarildingiz + qayt(mm) }); }
        else { await almash(m.oila.ozChiqdi + qayt(m)); await hammaga(env, tg, odam, m => ({ text: m.oila.chiqdi(bor.ism) + ek(m) })); }
      }
    } else if (amal === 'ol') { const j = await oilaMatn(m, env, kim, odam); await almash(j.text, j.tugma); }
    else if (['gk', 'gb', 'gq', 'gz', 'gm', 'go', 'gr', 'gu'].includes(amal)) {
      let gid = id;
      if (amal === 'gu') gid = (await env.DB.prepare('UPDATE mqosh SET o=1 WHERE odam=? AND id=? RETURNING g').bind(odam, id).first())?.g || '';
      if (amal === 'go' || amal === 'gr') await env.DB.prepare('UPDATE maqsad SET o=? WHERE odam=? AND id=?').bind(amal === 'go' ? 1 : 0, odam, id).run();
      if (amal === 'gm' && /^\d{1,2}$/.test(son)) await env.DB.prepare('UPDATE maqsad SET m=? WHERE odam=? AND id=?').bind(+son ? qoshKun(kun(), Math.round(30.44 * son)) : null, odam, id).run();
      const [g] = await maqsadlar(env, odam, gid), t = g && maqsadQator(m, g);
      if (!g) javob = m.maqsad.topilmadi;
      else if (amal === 'gk') await tg(env, 'sendMessage', { chat_id: x.chat.id, text: t, reply_markup: maqsadTugma(m, g) });
      else if (g.o) await almash(`${m.ochildi}: ${gNom(m, g)}`, maqsadTugma(m, g));
      else if (amal === 'gz' || amal === 'gq' && !son) await almash(`${t}\n\n${amal === 'gz' ? m.maqsad.olSor : m.maqsad.qoshSor(g)}`, summaTugma(m, g, amal === 'gz' ? -1 : 1));
      else if (amal === 'gq') { const s = /^-?\d{1,12}$/.test(son) ? +son : 0, j = s && Math.abs(s) <= 1e11 && await maqsadQosh(m, env, odam, g, s, 'b' + String(c.id).replace(/\W/g, '').slice(-30), Date.now()); if (j) await almash(j.text, j.tugma); else await almash(t, maqsadTugma(m, g)); }
      else if (amal === 'gm' && !son) await almash(`${t}\n\n${m.maqsad.qachon}`, muddatTugma(m, g));
      else await almash(t, maqsadTugma(m, g));
    } else if (amal === 'vk' && /^[so][01]-\d{1,12}-\d{1,12}$/.test(son)) {
      const [y, u, s] = son.split('-').map((q, i) => i ? +q : q);
      if (u > 0 && s > 0 && u <= 1e11 && s <= 1e11) { const j = await ayirYoz(m, env, odam, { yon: y[0] === 's' ? 'sotildi' : 'olindi', u, s, kun: +y[1] }, id, Date.now()); await almash(j.text, j.tugma); }
    } else if (amal === 'vo' || amal === 'vq') {
      // ayirboshlashning ikkala tomoni birga o'chadi va birga qaytadi
      const ids = [id + '-0', id + '-1'];
      await env.DB.batch(ids.map(i => belgila(env, odam, i, amal === 'vo')));
      const { results: v } = await env.DB.prepare("SELECT * FROM yozuv WHERE odam=? AND id IN (?, ?) AND k='valyuta' AND o<2 ORDER BY id").bind(odam, ...ids).all();
      if (v.length < 2) javob = m.topilmadi;
      else {
        const matn = ayirMatn(m, v[0].s, v[1].s, v[0].t === 'chiqim' ? 'sotildi' : 'olindi', v[0].d);
        await almash(amal === 'vo' ? `${m.ochildi}:\n${matn}` : matn, { inline_keyboard: [[amal === 'vo' ? { text: m.t.qaytar, callback_data: 'vq:' + id } : { text: m.t.ochir, callback_data: 'vo:' + id }]] });
      }
    } else if (amal === 'o' || amal === 'q') {
      await belgila(env, odam, id, amal === 'o').run();
      const y = await env.DB.prepare('SELECT * FROM yozuv WHERE odam=? AND id=?').bind(odam, id).first();
      if (!y || y.o > 1) javob = m.topilmadi;
      else if (y.o) await almash(`${m.ochildi}: ${y.i || m.nomi(y.k)}, ${m.pul(y.s, y.p)}`, { inline_keyboard: [[{ text: m.t.qaytar, callback_data: 'q:' + id }]] });
      else await almash(kartaMatn(m, y), kartaTugma(m, id, asos, y));
    }
  }
  await tg(env, 'answerCallbackQuery', { callback_query_id: c.id, text: javob });
}

// Buyruqlar menyusi o'zgarsa (yangi BUYRUQ_V), bot ulangan bo'lsa ham o'zi yangilanadi
const BUYRUQ_V = '11';
let buyruqOk;
async function buyruqlar(env) {
  const b = m => ({ commands: Object.entries(m.buyruq).map(([command, description]) => ({ command, description })) });
  const r = await tg(env, 'setMyCommands', b(M.uz));
  // Telegrami ruscha bo'lganlarga; o'zbekcha tavsifni egasi BotFather'da o'zi qo'ygan
  await tg(env, 'setMyCommands', { ...b(M.ru), language_code: 'ru' });
  await tg(env, 'setMyDescription', { description: RU_TAVSIF, language_code: 'ru' });
  await tg(env, 'setMyShortDescription', { short_description: RU_QISQA, language_code: 'ru' });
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

// wrangler.jsonc dagi bilan bir xil bo'lsin (UTC). Bittadan: bir ishga tushishda so'rovlar soni cheklangan
const JADVAL = { '*/10 4-5 * * *': eslat, '5-55/10 4-5 * * *': takrorSora, '*/10 15 * * *': kechki, '2-57/5 4 * * *': tongKurs };
const FIRIB = /firibgar|aldan(ib|dim)|pulim(ni)?\s+(o'g'irla|yech|ketib)|фирибгар|алдан(иб|дим)|мошенни|обманули|украли\s+деньги/i;
const NEGA = /(nimaga|nega|nima\s+uchun)\s+kerak|nima\s+qila\s+ol|qanday\s+ishlaydi|(нимага|нега|нима\s+учун)\s+керак|нима\s+қила\s+ол|қандай\s+ишлайди|зачем|для\s+чего|что\s+(ты\s+|он\s+)?умее/i;
/** Toshkent 11-12: dushanba haftalik xulosa. 12-13: kanalga kunlik post, kurs xabari, oyning 1-3-kunlari o'tgan oy yakuni */
async function tushlik(env, vaqt) {
  const t = new Date(vaqt);
  if (t.getUTCHours() === 6) { if (t.getUTCDay() === 1) await haftalik(env); return; }
  await baza(env);
  const bot = await env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='bot'").first(), asos = bot && JSON.parse(bot.qiymat).iz.split(' ')[0];
  if (asos && await kanalAvto(env, tg, asos).catch(e => console.error('kanal', e.message))) return;   // qolgan ishlar 10 daqiqadan keyingi safarda
  await kursAyt(env);
  if (+kun().slice(8) > 3) return;
  if (asos) await oyYakuni(env, asos);
}
export default {
  async scheduled(c, env) { if (env.BOT_TOKEN) await (JADVAL[c.cron] || (c.cron.startsWith('*/10 6') ? e => tushlik(e, c.scheduledTime) : eslat))(env); },
  async fetch(req, env, ctx) {
    const u = new URL(req.url), asos = u.origin;
    try {
      if (u.pathname === '/sozla') return await sozla(env, asos);
      if (!env.BOT_TOKEN) return json({ xato: 'token_yoq' }, 500);
      if (u.pathname === '/webhook') {
        if (req.method !== 'POST' || !teng(req.headers.get('X-Telegram-Bot-Api-Secret-Token') || '', await maxfiy(env))) return json({}, 403);
        await baza(env);
        const up = await req.json();
        if (up.message) await xabar(env, up.message, asos);
        else if (up.callback_query) {
          const f = up.callback_query.from; await tugma(env, up.callback_query, asos);
          if (/^b[ts]$/.test(up.callback_query.data)) await tanish(env, tg, f, M.uz, false, true).catch(e => console.error('tanish', e.message));
        }
        await buyruqTekshir(env);
        return json({});
      }
      if (u.pathname.startsWith('/api/')) return await api(req, env, u.pathname, p => ctx.waitUntil(p));
      return env.ASSETS.fetch(req);
    } catch (e) {
      if (e instanceof Xato) return json({ xato: e.message }, e.status);
      console.error(e);
      return json({ xato: 'server' }, 500);
    }
  },
};
