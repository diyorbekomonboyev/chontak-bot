// Oilaviy hisob: bir nechta odam bitta hisobga yozadi. Har kimning o'z hisobi alohida saqlanib qoladi, chiqsa unga qaytadi.
// oila: odam -> hisob (hisob egasining raqami). Egasi ham jadvalda turadi. Shaxsiy qoladi: til, profil, eslatmalar, o'rgatilgan so'zlar.
import { M, kun } from './til.js';
export const ENG_KOP_OILA = 5;
const KUN = 86400e3;
const ismQil = u => String(u?.first_name || '').replace(/\s+/g, ' ').trim().slice(0, 30) || '—';
export const azolar = async (env, hisob) => (await env.DB.prepare('SELECT o.odam, o.ism, (SELECT t FROM til WHERE odam=o.odam) til FROM oila o WHERE o.hisob=? ORDER BY o.odam<>o.hisob, o.v').bind(hisob).all()).results;
/** Hisobdagi hammaga yuboradi. f(m, odam) -> sendMessage maydonlari */
export async function hammaga(env, tg, hisob, f, tashqari) {
  const a = await azolar(env, hisob);
  const r = a.length ? a : [{ odam: hisob, til: (await env.DB.prepare('SELECT t FROM til WHERE odam=?').bind(hisob).first())?.t }];
  await Promise.all(r.filter(x => x.odam !== tashqari).map(x => tg(env, 'sendMessage', { chat_id: x.odam, ...f(M[x.til] || M.uz, x.odam) }).catch(e => console.log('oila', e.name))));
}
/** Cron uchun: hisob -> [{odam, til}] */
export async function azoXarita(env, hisoblar) {
  const { results: r } = await env.DB.prepare('SELECT j.value hisob, COALESCE(o.odam, j.value) odam, (SELECT t FROM til WHERE odam=COALESCE(o.odam, j.value)) til FROM json_each(?) j LEFT JOIN oila o ON o.hisob=j.value').bind(JSON.stringify(hisoblar)).all();
  return Map.groupBy(r, x => x.hisob);
}

export async function oilaMatn(m, env, kim, hisob) {
  const a = await azolar(env, hisob), x = m.oila;
  if (!a.length) return { text: x.yoq, tugma: { inline_keyboard: [[{ text: x.chaqir, callback_data: 'oc' }]] } };
  const oy = kun().slice(0, 7);
  const { results: s } = await env.DB.prepare("SELECT CASE a WHEN 0 THEN odam ELSE a END kim, p, SUM(s) s FROM yozuv WHERE odam=? AND o=0 AND t='chiqim' AND k NOT IN ('qarz', 'valyuta') AND d>=? AND d<=? GROUP BY 1, p ORDER BY p").bind(hisob, oy + '-01', oy + '-31').all();
  const qator = q => `• ${q.odam === kim ? x.siz : q.ism}: ${s.filter(y => y.kim === q.odam).map(y => m.pul(y.s, y.p)).join(` ${m.va} `) || m.pul(0)}`;
  const boshqa = a.filter(q => q.odam !== hisob);
  return { text: `${x.sar}\n\n${x.sarfladi}:\n${a.map(qator).join('\n')}\n\n${kim === hisob ? x.izohEga : x.izohAzo}`, tugma: { inline_keyboard: kim === hisob ?
    [...a.length < ENG_KOP_OILA ? [[{ text: x.chaqir, callback_data: 'oc' }]] : [], ...boshqa.map(q => [{ text: `✕ ${x.chiqar(q.ism)}`, callback_data: 'or:' + q.odam }])] : [[{ text: x.chiq, callback_data: 'ox' }]] } };
}
/** Bir martalik havola: 24 soat, bitta odam. Kod taxmin qilib bo'lmaydigan 128 bit */
export async function oilaChaqir(m, env, u, hisob) {
  if (u.id !== hisob) return { text: m.oila.faqatEga };
  if ((await azolar(env, hisob)).length >= ENG_KOP_OILA) return { text: m.oila.tola(ENG_KOP_OILA) };
  const bot = await env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='bot'").first(), nom = bot && JSON.parse(bot.qiymat).bot;
  if (!nom) return { text: m.dost.yoq };
  const kod = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  // yangi havola eskisini bekor qiladi
  await env.DB.batch([env.DB.prepare('DELETE FROM oilakod WHERE hisob=? OR v<?').bind(hisob, Date.now() - KUN), env.DB.prepare('INSERT INTO oilakod VALUES(?, ?, ?, ?)').bind(kod, hisob, ismQil(u), Date.now())]);
  const url = `https://t.me/${nom}?start=f${kod}`;
  return { text: m.oila.havola(url), tugma: { inline_keyboard: [[{ text: m.oila.yubor, url: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(m.oila.ulash)}` }]] } };
}
const kodOl = (env, kod) => env.DB.prepare('SELECT * FROM oilakod WHERE kod=? AND v>=?').bind(kod, Date.now() - KUN).first();
async function tekshir(m, env, k, kim) {
  if (!k) return m.oila.eskirgan;
  if (k.hisob === kim) return m.oila.oziniki;
  const { results: r } = await env.DB.prepare('SELECT odam, hisob FROM oila WHERE odam IN (?1, ?2)').bind(kim, k.hisob).all();
  const men = r.find(x => x.odam === kim), ega = r.find(x => x.odam === k.hisob);
  if (men) return men.hisob === k.hisob ? m.oila.allaqachon : m.oila.boshqada;
  if (ega && ega.hisob !== k.hisob) return m.oila.eskirgan;
  if ((await azolar(env, k.hisob)).length >= ENG_KOP_OILA) return m.oila.tola(ENG_KOP_OILA);
}
/** /start f<kod>: avval nimani ko'rishini aytib, rozilik so'raydi. null - bu oila havolasi emas */
export async function oilaTaklif(m, env, kim, matn) {
  const kod = matn.match(/^\/start(?:@\w+)? f([0-9a-f]{32})$/)?.[1];
  if (!kod) return null;
  const k = await kodOl(env, kod), xato = await tekshir(m, env, k, kim);
  return xato ? { text: xato } : { text: m.oila.savol(k.ism), tugma: { inline_keyboard: [[{ text: m.oila.qoshil, callback_data: 'oj:' + kod }], [{ text: m.oila.rad, callback_data: 'on' }]] } };
}
export async function oilaQoshil(m, env, tg, u, kod) {
  const k = /^[0-9a-f]{32}$/.test(kod) ? await kodOl(env, kod) : null, xato = await tekshir(m, env, k, u.id);
  if (xato) return { text: xato };
  if (!(await env.DB.prepare('DELETE FROM oilakod WHERE kod=?').bind(kod).run()).meta.changes) return { text: m.oila.eskirgan };
  await env.DB.batch([env.DB.prepare('INSERT OR IGNORE INTO oila VALUES(?1, ?1, ?2, ?3)').bind(k.hisob, k.ism, Date.now()), env.DB.prepare('INSERT OR IGNORE INTO oila VALUES(?, ?, ?, ?)').bind(u.id, k.hisob, ismQil(u), Date.now()),
    env.DB.prepare('INSERT INTO holat(odam, sorov) VALUES(?, 1) ON CONFLICT(odam) DO UPDATE SET sorov=1, kut=0').bind(u.id)]);
  await hammaga(env, tg, k.hisob, m => ({ text: m.oila.yangiAzo(ismQil(u)) }), u.id);
  return { ok: true, text: m.oila.qoshildi(k.ism) };
}
/** Chiqish yoki chiqarish. Oxirgi a'zo ketsa, hisob yana oddiy bo'ladi. true - bajarildi */
export async function oilaChiq(env, hisob, azo) {
  if (azo === hisob) return false;
  const r = await env.DB.batch([env.DB.prepare('DELETE FROM oila WHERE odam=? AND hisob=?').bind(azo, hisob),
    env.DB.prepare('DELETE FROM oila WHERE odam=?1 AND hisob=?1 AND (SELECT COUNT(*) FROM oila WHERE hisob=?1)=1').bind(hisob)]);
  return r[0].meta.changes > 0;
}
