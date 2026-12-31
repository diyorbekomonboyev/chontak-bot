// Telegram kanal: egasi botni kanalga admin qiladi, /kanal @nomi bilan ulaydi, /post bilan tayyor postni ko'rib, bir bosishda joylaydi.
import { egaId } from './egasi.js';
const BOT = 'https://t.me/chontak_hisob_bot?start=kanal';
// Tayyor postlar. Oxiriga yangisini qo'shsa bo'ladi, o'rtasidan o'chirilmaydi: navbat tartib raqami bilan yuradi
export const POSTLAR = [
  { rasm: 'post-2.jpg', t: "✍️ Jadval ham, daftar ham kerak emas.\n\nBotga oddiy qilib yozasiz: «obed 35 ming, taksi 20 ming». U ikkalasini alohida yozib, kategoriyasini o'zi tanlaydi.\n\n🎙 Yozishga vaqt bo'lmasa, ovozda ayting.\n\nBugun nimaga pul sarfladingiz? Birinchisini hozir yozib ko'ring 👇" },
  { t: "💡 Maslahat: mayda xarajatlar\n\nKuniga 15 ming so'mlik kofe oyiga 450 ming so'm bo'ladi. Yiliga esa 5 mln so'mdan oshadi.\n\nKofeni tashlash shart emas. Bir oy hammasini yozib boring va qaysi mayda xarajat sizni hayron qoldirganini ko'ring.\n\n📊 Bot oy oxirida pul nimaga ketganini diagrammada ko'rsatadi." },
  { rasm: 'post-3.jpg', t: "🤝 Kimga qarz berganingiz esingizdami?\n\nBotga yozing: «Olimga 500 ming qarz berdim, 15-yanvargacha». Muddatidan bir kun oldin bot sizga eslatadi.\n\nHamma qarzlar bitta ro'yxatda: /qarz" },
  { t: "🎯 Nimaga pul yig'yapsiz?\n\nBotga yozing: «telefon uchun 5 mln yig'moqchiman». Muddatini tanlasangiz, oyiga qancha qo'yish kerakligini aytadi.\n\nMaslahat: oylik tushgan kuni avval maqsadga qo'ying, keyin qolganini sarflang. Teskarisi qilinsa, odatda hech narsa qolmaydi." },
  { rasm: 'post-4.jpg', t: "👨‍👩‍👧 Oilada pul nimaga ketyapti?\n\nEr-xotin bitta hisobga yozadi. Umumiy balans, kim nima olgani va kimda qancha qolgani ikkalasiga ham ko'rinadi.\n\nBoshlash: botda /oila" },
  { t: "💵 Dollar kursi har kuni ertalab\n\nBot soat 9 dan keyin Markaziy bank kursini yuboradi. Kerakli songa yetganda ham aytadi, shunday yozing: «dollar 12 500 bo'lsa ayt».\n\nKerak bo'lmasa, bitta tugma bilan o'chirasiz." },
  { t: "🔴 Oylik limit qo'ying\n\nBotga yozing: «ovqatga limit 1 mln». Limitning 80 foizi tugaganda bot ogohlantiradi, ya'ni hali kech bo'lmasidan.\n\nQaysi xarajatingizga limit kerak? Avval bir oy yozib boring, keyin qo'ying." },
];
// Yonga suriladigan post (Bot API rich message, tg-slideshow): kanalning birinchi, qadab qo'yiladigan posti
const SLAYD = 7;
export const suriladigan = asos => ({ html: `<tg-slideshow>${Array.from({ length: SLAYD }, (_, i) => `<img src="${asos}/s${i + 1}.jpg"/>`).join('')}</tg-slideshow>
<p>👋 Salom! Bu <b>Cho'ntak AI</b> kanali. Rasmlarni yonga suring 👉</p>
<p>✍️ «Obed 35 ming» deb yozasiz yoki 🎙 ovozda aytasiz, bot pulingizni o'zi hisoblab boradi.</p>
<p>Bu yerda yangiliklar va pul tejash maslahatlari bo'ladi. Bot bepul, sinab ko'ring 👇</p>` });
const ol = async env => { const r = await env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='kanal'").first(); return r && JSON.parse(r.qiymat); };
const qoy = (env, k) => env.DB.prepare("INSERT INTO tizim VALUES('kanal', ?) ON CONFLICT(kalit) DO UPDATE SET qiymat=excluded.qiymat").bind(JSON.stringify(k)).run();
export const kanalNomi = async env => (await ol(env))?.nom;
const YORIQ = "📢 Kanalni ulash\n\n1. Kanalingizni oching → tepadagi nomi → Edit → Administrators → Add Admin.\n2. Qidiruvga chontak_hisob_bot deb yozib, botni tanlang.\n3. Faqat Post Messages (xabar joylash) ruxsati yoqilgan bo'lsin.\n4. Keyin menga kanal nomini yozing, masalan:\n/kanal @chontak_ai_kanal";

/** Egasidan boshqaga null */
export async function kanalUla(env, tg, odam, matn) {
  if (egaId(env) !== odam) return null;
  const nom = matn.match(/^\/kanal(?:@\w+)?\s+(?:https?:\/\/)?(?:t\.me\/|@)?([a-z]\w{3,31})\/?\s*$/i)?.[1], bor = await ol(env);
  if (!nom) return bor && !/\s\S/.test(matn) ? `✅ Ulangan kanal: @${bor.nom}\n\nPost joylash: /post` : YORIQ;
  const c = await tg(env, 'getChat', { chat_id: '@' + nom });
  if (!c.ok || c.result.type !== 'channel') return `@${nom} degan ochiq kanalni topolmadim. Nomini tekshiring va botni kanalga admin qiling.\n\n${YORIQ}`;
  const id = c.result.id, [bot, ega] = await Promise.all([+env.BOT_TOKEN.split(':')[0], odam].map(user_id => tg(env, 'getChatMember', { chat_id: id, user_id })));
  if (!['administrator', 'creator'].includes(bot.result?.status) || !bot.result.can_post_messages) return `Bot @${nom} kanalida admin emas yoki xabar joylash ruxsati yo'q.\n\n${YORIQ}`;
  if (!['administrator', 'creator'].includes(ega.result?.status)) return `Siz @${nom} kanalining admini emassiz.`;
  await qoy(env, { n: bor?.n || 0, s: bor?.id === id ? bor.s : 0, id, nom: c.result.username || nom });
  return `✅ @${c.result.username || nom} kanali ulandi!\n\nBirinchi post pastda 👇 Yoqsa, «✅ Kanalga joylash» ni bosing. Bosmaguningizcha kanalga hech narsa chiqmaydi.\n\nKeyingi postlar: /post\nO'zingiz yozmoqchi bo'lsangiz: /post va matni`;
}
// /post video: tayyor video, muqovasi bilan. Matndagi havola ham kanaldan kelganlarni sanaydi
const VIDEO = { f: 'tanga-2', sek: 39, t: "Oyligingiz gapira olganida, nima derdi? 😅\n\nPulingizni 3 qadamda ushlang:\n\n1️⃣ Tagidagi tugma bilan botni oching va Start ni bosing\n2️⃣ Qancha pulingiz borligini yozing: 2 mln\n3️⃣ Har xarajatni yozing yoki ovozda ayting: kofe 15 ming\n\nQolganini bot o'zi hisoblaydi. Bepul 👇" };
// /post yangiyil: bayram videosi
const YANGI_YIL = { f: 'yangiyil-2', sek: 17, t: "Yangi yilingiz muborak! 🎄\n\nYana «bu yil pul yig'aman» deysizmi? 😅 Fevralda unutib qo'ymang.\n\n🎯 Botga yozing: «telefon uchun 5 mln yig'moqchiman». Qancha yig'ilgani va qancha qolganini o'zi hisoblab boradi.\n\n2027-yil pulingiz o'zingizda qolsin! Bepul 👇" };
async function videoKorsat(env, tg, odam, asos, VIDEO) {
  const d = { chat_id: odam, video: `${asos}/${VIDEO.f}.mp4`, caption: VIDEO.t, width: 1080, height: 1920, duration: VIDEO.sek, supports_streaming: true, reply_markup: { inline_keyboard: [[{ text: '✅ Kanalga joylash', callback_data: 'pj:v' }]] } };
  let j = await tg(env, 'sendVideo', { ...d, cover: `${asos}/${VIDEO.f}.jpg` });
  if (!j.ok) j = await tg(env, 'sendVideo', d);
  if (!j.ok) await tg(env, 'sendMessage', { chat_id: odam, text: `Videoni ko'rsatib bo'lmadi. Shu xabarni skrinshot qilib, dasturchiga yuboring:\n${j.description || "noma'lum xato"}` });
}
const boshidan = env => env.DB.prepare("UPDATE tizim SET qiymat=json_set(qiymat, '$.s', 0, '$.n', 0) WHERE kalit='kanal'").run();
const QAYT = [{ text: '↩️ Birinchi postga qaytish', callback_data: 'po:b' }];
/** Postni avval egasining o'ziga ko'rsatadi */
export async function postKorsat(env, tg, odam, matn, asos) {
  if (egaId(env) !== odam) return null;
  if (/^\/post(@\w+)?\s+boshidan$/i.test(matn.trim())) { await boshidan(env); matn = '/post'; }
  const k = await ol(env), yoz = (text, q) => tg(env, 'sendMessage', { chat_id: odam, text, ...q });
  if (!k) { await yoz(YORIQ); return true; }
  const vid = matn.trim().match(/^\/post(?:@\w+)?\s+(video|yangi\s?yil)$/i)?.[1];
  if (vid) { await videoKorsat(env, tg, odam, asos, /^video$/i.test(vid) ? VIDEO : YANGI_YIL); return true; }
  const ozi = matn.replace(/^\/post(@\w+)?/, '').trim(), p = ozi ? { t: ozi } : POSTLAR[k.n];
  if (!p && k.s) { await yoz("Tayyor postlar tugadi. O'zingiz yozing: /post va matni.", { reply_markup: { inline_keyboard: [QAYT] } }); return true; }
  if (!ozi && !k.s) {
    const j = await tg(env, 'sendRichMessage', { chat_id: odam, rich_message: suriladigan(asos), reply_markup: { inline_keyboard: [[{ text: '✅ Kanalga joylash', callback_data: 'pj:s' }], [{ text: '⏭ Buni tashlab, keyingisi', callback_data: 'po:s' }]] } });
    if (!j.ok) await yoz(`Suriladigan postni ko'rsatib bo'lmadi. Shu xabarni skrinshot qilib, dasturchiga yuboring:\n${j.description || "noma'lum xato"}`, { reply_markup: { inline_keyboard: [[{ text: '⏭ Keyingi post', callback_data: 'po:s' }]] } });
    return true;
  }
  const reply_markup = { inline_keyboard: [[{ text: '✅ Kanalga joylash', callback_data: `pj:${ozi ? 'x' : k.n}` }], ...ozi ? [] : [[{ text: '⏭ Buni tashlab, keyingisi', callback_data: 'po:' + k.n }], QAYT]] };
  const r = p.rasm ? await tg(env, 'sendPhoto', { chat_id: odam, photo: `${asos}/${p.rasm}`, caption: p.t, reply_markup }) : await yoz(p.t, { reply_markup });
  if (!r.ok) await yoz("Postni ko'rsatib bo'lmadi. Birozdan keyin qayta urinib ko'ring.");
  return true;
}
const keyingi = (env, n) => env.DB.prepare("UPDATE tizim SET qiymat=json_set(qiymat, '$.n', ?1) WHERE kalit='kanal' AND json_extract(qiymat, '$.n')=?2").bind(n + 1, n).run();
/** Tugmalar: javob matni yoki null (egasi emas) */
export async function postTugma(env, tg, odam, x, amal, id, asos) {
  if (egaId(env) !== odam) return null;
  const s = id === 's', n = /^\d{1,4}$/.test(id) ? +id : -1, k = await ol(env), tugmasiz = () => tg(env, 'editMessageReplyMarkup', { chat_id: odam, message_id: x.message_id });
  if (!k) return 'Kanal ulanmagan: /kanal';
  const slaydOk = () => env.DB.prepare("UPDATE tizim SET qiymat=json_set(qiymat, '$.s', 1) WHERE kalit='kanal'").run();
  if (amal === 'po') { await (id === 'b' ? boshidan(env) : s ? slaydOk() : keyingi(env, n)); await tugmasiz(); await postKorsat(env, tg, odam, '/post', asos); return ''; }
  // ikki marta bosilsa ham bir marta chiqadi
  const kalit = 'post:' + x.message_id;
  if (!(await env.DB.prepare('INSERT OR IGNORE INTO tizim VALUES(?, ?)').bind(kalit, '1').run()).meta.changes) return 'Bu post allaqachon joylangan';
  const reply_markup = { inline_keyboard: [[{ text: '🤖 Botni ochish', url: BOT }]] };
  const r = s ? await tg(env, 'sendRichMessage', { chat_id: k.id, rich_message: suriladigan(asos), reply_markup }) : await tg(env, 'copyMessage', { chat_id: k.id, from_chat_id: odam, message_id: x.message_id, reply_markup });
  if (!r.ok) { await env.DB.prepare('DELETE FROM tizim WHERE kalit=?').bind(kalit).run(); return "Joylab bo'lmadi. Bot kanalda admin ekanini tekshiring"; }
  if (s) await slaydOk(); else if (n >= 0) await keyingi(env, n);
  await tugmasiz();
  await tg(env, 'sendMessage', { chat_id: odam, text: `✅ Joylandi: https://t.me/${k.nom}/${r.result.message_id}${s ? "\n\n📌 Uni kanalda bosib turib, qadab qo'ying (Закрепить)." : ''}\n\nKeyingi post tayyor turibdi, ertaga /post deb yozing.` });
  return 'Joylandi';
}
