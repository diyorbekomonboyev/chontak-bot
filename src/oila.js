// Oilaviy hisob: bir nechta odam bitta hisobga yozadi. Har kimning o'z hisobi alohida saqlanib qoladi, chiqsa unga qaytadi.
// oila: odam -> hisob (hisob egasining raqami). Egasi ham jadvalda turadi. Shaxsiy qoladi: til, profil, eslatmalar, o'rgatilgan so'zlar.
import { M, kun } from './til.js';
import { balansOl, pulYoz } from './hisob.js';
// Ulush: q=1 - odam balansini umumiyga qo'shgan. Uning ulushi = oila.s + umumiy hisobga yozganlari yig'indisi (kirim +, chiqim -); u - xuddi shu, sentda.
// Qolgani egasiniki. Odam chiqsa, ulushi umumiydan ayrilib, o'zining hisobiga qaytadi.
export const ENG_KOP_OILA = 5;
const KUN = 86400e3;
const ismQil = u => String(u?.first_name || '').replace(/\s+/g, ' ').trim().slice(0, 30) || '—';
export const azolar = async (env, hisob) => (await env.DB.prepare('SELECT o.odam, o.ism, (SELECT t FROM til WHERE odam=o.odam) til FROM oila o WHERE o.hisob=? ORDER BY o.odam<>o.hisob, o.v').bind(hisob).all()).results;
const OZI = p => `COALESCE((SELECT SUM(CASE t WHEN 'kirim' THEN s ELSE -s END) FROM yozuv WHERE odam=?1 AND a=o.odam AND o=0 AND p='${p}'), 0)`;
const ulushlar = async (env, hisob) => (await env.DB.prepare(`SELECT o.odam, o.q, o.s + ${OZI('')} s, o.u + ${OZI('usd')} u FROM oila o WHERE o.hisob=?1 AND o.odam<>?1`).bind(hisob).all()).results;
const holatga = (env, odam, s, u, azo, hisob) => env.DB.prepare('INSERT INTO holat(odam, b, bu) SELECT ?1, ?2, ?3 WHERE EXISTS(SELECT 1 FROM oila WHERE odam=?4 AND hisob=?5 AND q=1) ON CONFLICT(odam) DO UPDATE SET b=b+?2, bu=bu+?3').bind(odam, s, u, azo, hisob);
/** Umumiy balansni a'zo o'zgartirsa ("balans 3 mln"), farqi uning ulushiga yoziladi */
export async function ulushga(env, hisob, yangi) {
  if (!env.KIM || env.KIM === hisob) return [];
  const b = await balansOl(env, hisob);
  return [env.DB.prepare('UPDATE oila SET s=s+?1, u=u+?2 WHERE odam=?3 AND hisob=?4 AND q=1').bind(yangi.s == null ? 0 : yangi.s - b.s, yangi.u == null ? 0 : yangi.u - b.u, env.KIM, hisob)];
}
/** A'zoning o'z hisobidagi pulini umumiy balansga qo'shadi (bir marta). Qo'shilgan pulni qaytaradi yoki null */
export async function balansQosh(env, tg, azo, hisob, jim) {
  if (azo === hisob) return null;
  const b = await balansOl(env, azo);
  const r = await env.DB.batch([env.DB.prepare('INSERT INTO holat(odam, b, bu) SELECT ?1, ?2, ?3 WHERE EXISTS(SELECT 1 FROM oila WHERE odam=?4 AND hisob=?1 AND q=0) ON CONFLICT(odam) DO UPDATE SET b=b+?2, bu=bu+?3').bind(hisob, b.s, b.u, azo),
    env.DB.prepare('UPDATE oila SET q=1, s=s+?3, u=u+?4 WHERE odam=?1 AND hisob=?2 AND q=0').bind(azo, hisob, b.s, b.u)]);
  if (!r[1].meta.changes) return null;
  const jami = await balansOl(env, hisob), ism = jim || (await azolar(env, hisob)).find(a => a.odam === azo)?.ism;
  if (!jim) await hammaga(env, tg, hisob, m => ({ text: m.oila.pulQoshdi(ism, pulYoz(m, b), pulYoz(m, jami)) }), azo);
  return { ...b, jami };
}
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
  const oy = kun().slice(0, 7), bal = await balansOl(env, hisob), ul = await ulushlar(env, hisob), birga = ul.filter(q => q.q);
  const [{ results: s }, { results: ox }] = await env.DB.batch([env.DB.prepare("SELECT CASE a WHEN 0 THEN odam ELSE a END kim, t, p, SUM(s) s FROM yozuv WHERE odam=? AND o=0 AND k NOT IN ('qarz', 'valyuta') AND d>=? AND d<=? GROUP BY 1, t, p ORDER BY p").bind(hisob, oy + '-01', oy + '-31'),
    env.DB.prepare("SELECT CASE a WHEN 0 THEN odam ELSE a END kim, i, k, s, p FROM yozuv WHERE odam=? AND o=0 AND t='chiqim' AND k NOT IN ('qarz', 'valyuta') ORDER BY d DESC, v DESC LIMIT 6").bind(hisob)]);
  // egasining ulushi: umumiydan boshqalarning ulushi ayrilgani
  const ulush = q => q.odam === hisob ? birga.reduce((j, y) => ({ s: j.s - y.s, u: j.u - y.u }), bal) : birga.find(y => y.odam === q.odam);
  const ism = q => q.odam === kim ? x.siz : q.ism, oyda = (q, t) => s.filter(y => y.kim === q.odam && y.t === t).map(y => m.pul(y.s, y.p)).join(` ${m.va} `);
  const qator = q => { const k = oyda(q, 'kirim'), y = birga.length && ulush(q); return `👤 ${ism(q)}${y ? `: ${x.qoldi(pulYoz(m, y))}` : ''}\n${x.sarfi}: ${oyda(q, 'chiqim') || m.pul(0)}${k ? `, ${x.kirimi}: ${k}` : ''}`; };
  const olgan = ox.map(y => { const q = a.find(q => q.odam === y.kim); return `• ${q ? ism(q) : x.sobiq}: ${y.i || m.nomi(y.k)}, ${m.pul(y.s, y.p)}`; });
  const boshqa = a.filter(q => q.odam !== hisob);
  return { text: `${x.sar}\n💰 ${x.umumiy}: ${pulYoz(m, bal)}\n\n${a.map(qator).join('\n\n')}${olgan.length ? `\n\n🛍 ${x.oxirgi}:\n${olgan.join('\n')}` : ''}\n\n${kim === hisob ? x.izohEga : x.izohAzo}`, tugma: { inline_keyboard: kim === hisob ?
    [...a.length < ENG_KOP_OILA ? [[{ text: x.chaqir, callback_data: 'oc' }]] : [], ...boshqa.map(q => [{ text: `✕ ${x.chiqar(q.ism)}`, callback_data: 'or:' + q.odam }])] : [...birga.some(q => q.odam === kim) ? [] : [[{ text: x.pulQosh, callback_data: 'op' }]], [{ text: x.chiq, callback_data: 'ox' }]] } };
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
  if (xato) return { text: xato };
  const b = await balansOl(env, kim), pul = b.s || b.u;
  return { text: m.oila.savol(k.ism) + (pul ? `\n\n${m.oila.savolPul(pulYoz(m, b))}` : ''), tugma: { inline_keyboard: [...pul ? [[{ text: m.oila.qoshilPul, callback_data: `oj:${kod}:1` }]] : [], [{ text: pul ? m.oila.qoshilPulsiz : m.oila.qoshil, callback_data: 'oj:' + kod }], [{ text: m.oila.rad, callback_data: 'on' }]] } };
}
export async function oilaQoshil(m, env, tg, u, kod, pul) {
  const k = /^[0-9a-f]{32}$/.test(kod) ? await kodOl(env, kod) : null, xato = await tekshir(m, env, k, u.id);
  if (xato) return { text: xato };
  if (!(await env.DB.prepare('DELETE FROM oilakod WHERE kod=?').bind(kod).run()).meta.changes) return { text: m.oila.eskirgan };
  await env.DB.batch([env.DB.prepare('INSERT OR IGNORE INTO oila(odam, hisob, ism, v) VALUES(?1, ?1, ?2, ?3)').bind(k.hisob, k.ism, Date.now()), env.DB.prepare('INSERT OR IGNORE INTO oila(odam, hisob, ism, v) VALUES(?, ?, ?, ?)').bind(u.id, k.hisob, ismQil(u), Date.now()),
    env.DB.prepare(`UPDATE oila AS o SET s=-${OZI('')}, u=-${OZI('usd')} WHERE o.odam=?2 AND o.hisob=?1`).bind(k.hisob, u.id),   // oldin ham a'zo bo'lgan bo'lsa, eski yozuvlari ulushiga kirmasin
   
    env.DB.prepare('INSERT INTO holat(odam, sorov) VALUES(?, 1) ON CONFLICT(odam) DO UPDATE SET sorov=1, kut=0').bind(u.id)]);
  const q = pul ? await balansQosh(env, tg, u.id, k.hisob, ismQil(u)) : null;
  await hammaga(env, tg, k.hisob, m => ({ text: m.oila.yangiAzo(ismQil(u)) + (q ? '\n\n' + m.oila.pulQoshdi(ismQil(u), pulYoz(m, q), pulYoz(m, q.jami)) : '') }), u.id);
  return { ok: true, text: m.oila.qoshildi(k.ism) + (q ? '\n\n' + m.oila.pulBirga(pulYoz(m, q), pulYoz(m, q.jami)) : '') };
}
/** Chiqish yoki chiqarish. Oxirgi a'zo ketsa, hisob yana oddiy bo'ladi. {q, s, u} - ulushi bilan ketdi, null - bajarilmadi */
export async function oilaChiq(env, hisob, azo) {
  if (azo === hisob) return null;
  const y = (await ulushlar(env, hisob)).find(q => q.odam === azo);
  if (!y) return null;
  const b = y.q ? await balansOl(env, azo) : null;
  const r = await env.DB.batch([...b ? [holatga(env, hisob, -y.s, -y.u, azo, hisob), holatga(env, azo, y.s - b.s, y.u - b.u, azo, hisob)] : [],
    env.DB.prepare('DELETE FROM oila WHERE odam=? AND hisob=?').bind(azo, hisob),
    env.DB.prepare('DELETE FROM oila WHERE odam=?1 AND hisob=?1 AND (SELECT COUNT(*) FROM oila WHERE hisob=?1)=1').bind(hisob)]);
  return r.at(-2).meta.changes ? y : null;
}
