// Bot egasi uchun statistika, do'st taklif qilish va egasiga savol yuborish.
import { M, kun } from './til.js';
export const ALOQA_KUNIGA = 5;
export const egaId = env => { const n = Number(String(env.ADMIN_ID ?? '').trim()); return Number.isSafeInteger(n) && n > 0 ? n : 0; };
const son = n => String(n ?? 0).replace(/\B(?=(\d{3})+$)/g, ' ');

/** Faqat sonlar: hech kimning yozuvi yoki summasi ko'rsatilmaydi (ismlar: /odamlar). null - so'ragan odam egasi emas */
export async function statistika(env, odam) {
  const ega = egaId(env);
  if (!ega) return `Statistika faqat bot egasiga ko'rinadi.\n\nBot sizniki bo'lsa, Cloudflare'da ADMIN_ID nomli Secret qo'shing. Qiymati, ya'ni sizning Telegram raqamingiz:\n${odam}`;
  if (ega !== odam) return null;
  const b = kun(), v = n => Date.parse(kun(n) + 'T00:00:00+05:00');
  const s = await env.DB.prepare(`WITH f AS (SELECT CASE a WHEN 0 THEN odam ELSE a END odam, MAX(v) v, SUM(v>=?3) bugun FROM yozuv WHERE o<>1 GROUP BY 1)
    SELECT (SELECT COUNT(*) FROM odam) jami, (SELECT COUNT(*) FROM odam WHERE qoshildi=?1) yb, (SELECT COUNT(*) FROM odam WHERE qoshildi>=?2) yh,
      (SELECT COUNT(*) FROM f) yozgan, (SELECT COUNT(*) FROM f WHERE v>=?3) fb, (SELECT COUNT(*) FROM f WHERE v>=?4) fh, (SELECT COUNT(*) FROM f WHERE v>=?5) fo,
      (SELECT SUM(bugun) FROM f) yozuv, (SELECT SUM(n) FROM ovoz WHERE d=?1) ovoz, (SELECT COUNT(*) FROM til WHERE t='ru') ru,
      (SELECT COUNT(*) FROM odam WHERE qoshildi<?2) eski, (SELECT COUNT(*) FROM odam JOIN f ON f.odam=odam.id WHERE qoshildi<?2 AND f.v>=?4) qolgan,
      (SELECT COUNT(*) FROM taklif) dost, (SELECT COUNT(DISTINCT kim) FROM taklif) chaqirgan, (SELECT COUNT(DISTINCT hisob) FROM oila) oila, (SELECT COUNT(DISTINCT odam) FROM maqsad WHERE o=0) maqsad`).bind(b, kun(6), v(0), v(6), v(29)).first();
  const { results: mb } = await env.DB.prepare("SELECT m, COUNT(*) n, SUM(id IN (SELECT CASE a WHEN 0 THEN odam ELSE a END FROM yozuv WHERE o<>1)) f FROM odam WHERE m<>'' GROUP BY m ORDER BY n DESC").all();
  return `📊 Statistika, ${b.split('-').reverse().join('.')}

👥 Jami odam: ${son(s.jami)} (kimlar: /odamlar)
• bugun qo'shildi: ${son(s.yb)}
• 7 kunda qo'shildi: ${son(s.yh)}
• kamida bitta yozuv qilgan: ${son(s.yozgan)}
• ruscha ishlatadi: ${son(s.ru)}
• oilaviy hisoblar: ${son(s.oila)}, maqsad qo'yganlar: ${son(s.maqsad)}
${s.jami < 100 ? `🚀 Pullik qismgacha: ${100 - s.jami} odam qoldi (reja 100)` : "🚀 100 odam yig'ildi: pullik qismni boshlasa bo'ladi"}

✍️ Yozganlar
• bugun: ${son(s.fb)}
• 7 kunda: ${son(s.fh)}
• 30 kunda: ${son(s.fo)}
• bugungi yozuvlar: ${son(s.yozuv)}
• bugungi ovozli xabarlar: ${son(s.ovoz)}

🔁 Qaytganlar: ${s.eski ? `bir haftadan oldin kelgan ${son(s.eski)} odamdan ${son(s.qolgan)} tasi shu hafta yozdi (${Math.round(100 * s.qolgan / s.eski)}%)` : "hali bir hafta o'tmagan"}

🎁 Do'st taklifi bilan kelgan: ${son(s.dost)} (${son(s.chaqirgan)} kishi chaqirgan)

📣 Qayerdan kelgan${mb.length ? mb.map(x => `\n• ${MANBA[x.m] || x.m}: ${son(x.n)}, yozuv qilgan: ${son(x.f)}`).join('') : ': hali maxsus havoladan hech kim kelmagan'}`;
}

// Reklama manbalari: t.me/<bot>?start=instagram. Faqat shu ro'yxatdagilar sanaladi
const MANBA = { instagram: 'Instagram', reels: 'Instagram Reels', tiktok: 'TikTok', kanal: 'Telegram kanal', guruh: 'Guruhlar', reklama: 'Reklama' };
export async function manbaYoz(env, odam, matn) {
  const k = matn.match(/^\/start(?:@\w+)? ([a-z]{4,10})$/)?.[1];
  if (k && Object.hasOwn(MANBA, k)) await env.DB.prepare('UPDATE odam SET m=? WHERE id=?').bind(k, odam).run();
}

// --- kimlar qo'shilgan --- Ism va username faqat odam bu haqdagi xabarni ko'rib, botdan foydalanishda davom etgach saqlanadi.
// kimlar.ism: '' - xabar ko'rsatilgan, hali davom etmagan. Yozuv va summalar bu yerga kirmaydi
export const kimlarAytildi = (env, odam) => env.DB.prepare("INSERT OR IGNORE INTO kimlar VALUES(?, '', '')").bind(odam).run();
const kimNomi = k => k.ism ? k.ism + (k.u ? ` (@${k.u})` : '') : "Ismi hali noma'lum";
const qayerdan = o => MANBA[o.m] || (o.dost ? "do'st taklifi" : '');
export async function tanish(env, tg, f, m, boshlash, tugma) {
  const ega = egaId(env); if (!ega || !f?.id) return;
  const bor = await env.DB.prepare('SELECT ism FROM kimlar WHERE odam=?').bind(f.id).first();
  if (bor?.ism) return;
  if (!bor && f.id !== ega) {   // /start da bu gap til tanlangach, birinchi xabar ichida aytiladi
    if (!boshlash && !tugma && (await tg(env, 'sendMessage', { chat_id: f.id, text: m.shart.yangi })).ok) await kimlarAytildi(env, f.id);
    return;
  }
  if (boshlash) return;
  await kimlarAytildi(env, f.id);
  const ism = [f.first_name, f.last_name].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim().slice(0, 40) || '—', u = /^\w{3,32}$/.test(f.username || '') ? f.username : '';
  if (!(await env.DB.prepare("UPDATE kimlar SET ism=?, u=? WHERE odam=? AND ism=''").bind(ism, u, f.id).run()).meta.changes || f.id === ega) return;
  const o = await env.DB.prepare('SELECT m, qoshildi, EXISTS(SELECT 1 FROM taklif WHERE odam=?1) dost, (SELECT COUNT(*) FROM odam) jami, (SELECT COUNT(*) FROM odam WHERE qoshildi=?2) bugun FROM odam WHERE id=?1').bind(f.id, kun()).first();
  // kuniga 30 tadan oshsa, har biri uchun xabar bermaymiz: /odamlar yetadi
  if (o?.qoshildi === kun() && o.bugun <= 30) await tg(env, 'sendMessage', { chat_id: ega, text: `🎉 Yangi odam: ${kimNomi({ ism, u })}${qayerdan(o) ? `\n📣 ${qayerdan(o)} orqali` : ''}\n👥 Jami: ${son(o.jami)}. Ro'yxat: /odamlar` });
}
export async function odamlar(env, odam) {
  if (egaId(env) !== odam) return null;
  const { results: r } = await env.DB.prepare(`SELECT o.id, o.qoshildi, o.m, k.ism, k.u, EXISTS(SELECT 1 FROM taklif t WHERE t.odam=o.id) dost, (SELECT COUNT(*) FROM odam) jami,
    o.id IN (SELECT CASE a WHEN 0 THEN odam ELSE a END FROM yozuv WHERE o<>1) yozgan
    FROM odam o LEFT JOIN kimlar k ON k.odam=o.id ORDER BY o.qoshildi DESC, o.rowid DESC LIMIT 40`).all();
  return `👥 Botga qo'shilganlar: ${son(r[0]?.jami)}${r[0]?.jami > 40 ? ' (oxirgi 40 tasi)' : ''}\n\n` + r.map((o, i) => `${i + 1}. ${kimNomi(o)}${o.id === odam ? ', bu siz' : ''}\n    ${o.qoshildi.split('-').reverse().join('.')}${qayerdan(o) ? ', ' + qayerdan(o) : ''}, ${o.yozgan ? '✅ yozuv qilgan' : "hali yozuv yo'q"}`).join('\n')
    + "\n\nIsmi noma'lum odam botga yana yozganda, ismi chiqadi. Summalar va yozuvlar bu yerda ko'rinmaydi.";
}

// --- do'st taklif qilish --- Havolada Telegram raqami emas, tasodifiy kod turadi
export async function dostHavola(m, env, odam) {
  const kod = [...crypto.getRandomValues(new Uint8Array(6))].map(x => x.toString(16).padStart(2, '0')).join('');
  const [, k, n, bot] = await env.DB.batch([env.DB.prepare('INSERT OR IGNORE INTO dost VALUES(?, ?)').bind(odam, kod), env.DB.prepare('SELECT kod FROM dost WHERE odam=?').bind(odam),
    env.DB.prepare('SELECT COUNT(*) n FROM taklif WHERE kim=?').bind(odam), env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='bot'")]);
  const nom = bot.results[0] && JSON.parse(bot.results[0].qiymat).bot;
  if (!nom) return { text: m.dost.yoq };
  const url = `https://t.me/${nom}?start=d${k.results[0].kod}`;
  return { url, text: m.dost.matn(n.results[0].n), tugma: { inline_keyboard: [[{ text: m.dost.yubor, url: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(m.dost.ulash)}` }]] } };
}
/** Yangi odam havola orqali kelgan bo'lsa yozib qo'yadi va chaqirgan odamga aytadi */
export async function dostKeldi(env, tg, odam, matn) {
  const kod = matn.match(/^\/start(?:@\w+)? d([0-9a-f]{12})$/)?.[1];
  if (!kod) return;
  const k = await env.DB.prepare('SELECT d.odam, (SELECT t FROM til WHERE odam=d.odam) til FROM dost d WHERE kod=? AND d.odam<>?').bind(kod, odam).first();
  if (!k || !(await env.DB.prepare('INSERT OR IGNORE INTO taklif VALUES(?, ?, ?)').bind(odam, k.odam, kun()).run()).meta.changes) return;
  const { n } = await env.DB.prepare('SELECT COUNT(*) n FROM taklif WHERE kim=?').bind(k.odam).first();
  await tg(env, 'sendMessage', { chat_id: k.odam, text: (M[k.til] || M.uz).dost.keldi(n) });
}

// --- egasiga savol --- Odam ham, egasi ham xabarga "javob berish" (reply) orqali yozadi
const BELGI = '✉️';
export const aloqaSor = m => ({ text: `${BELGI} ${m.aloqa.sor}`, q: { reply_markup: { force_reply: true, input_field_placeholder: m.aloqa.joy } } });
/** Javob matni; null - bu xabar aloqaga tegishli emas */
export async function aloqa(m, env, tg, odam, x, matn, buyruq) {
  const r = x.reply_to_message, ega = egaId(env), javobmi = r?.from?.is_bot && r.text?.startsWith(BELGI) && !matn.startsWith('/');
  if (!buyruq && !javobmi) return null;
  const kimga = odam === ega && javobmi && r.text.match(/^✉️ Savol #(\d+)\n/)?.[1];
  if (kimga) {
    const { t } = await env.DB.prepare('SELECT t FROM til WHERE odam=?').bind(+kimga).first() || {};
    const j = await tg(env, 'sendMessage', { chat_id: +kimga, text: `${BELGI} ${(M[t] || M.uz).aloqa.javob}\n\n${matn.slice(0, 3500)}` });
    return j.ok ? '✅ Javobingiz yuborildi.' : "Yuborilmadi: odam botni to'xtatgan bo'lishi mumkin.";
  }
  if (!ega) return m.aloqa.yoq;
  const { n } = await env.DB.prepare('INSERT INTO aloqa VALUES(?1, ?2, 1) ON CONFLICT(odam) DO UPDATE SET n=CASE WHEN d=?2 THEN n+1 ELSE 1 END, d=?2 RETURNING n').bind(odam, kun()).first();
  if (n > ALOQA_KUNIGA) return m.aloqa.kop(ALOQA_KUNIGA);
  const j = await tg(env, 'sendMessage', { chat_id: ega, text: `${BELGI} Savol #${odam}\n${matn.slice(0, 3500)}\n\n↩️ Javob berish uchun shu xabarga reply qiling.` });
  return j.ok ? m.aloqa.ketdi : m.aloqa.yoq;
}
