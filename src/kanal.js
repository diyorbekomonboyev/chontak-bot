// Telegram kanal: egasi botni kanalga admin qiladi, /kanal @nomi bilan ulaydi. Har kuni 12 da bot bitta postni o'zi chiqaradi (kanalAvto), /post bilan qo'lda ham joylasa bo'ladi.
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
  { t: "📅 Oylik tushgan kuni 3 ta ish\n\n1️⃣ Ijara, kredit va qarzlarni ajrating\n2️⃣ Maqsadingizga pul qo'ying\n3️⃣ Qolganini oy oxirigacha bo'lgan kunlarga bo'ling\n\nMasalan, 3 mln qolsa, 30 kunga kuniga 100 mingdan to'g'ri keladi. Shu bitta sonni eslab yursangiz ham, oy oxiri yengilroq o'tadi." },
  { t: "🎙 Qo'lingiz bandmi? Ayting\n\n«Non sakkiz ming, taksi yigirma ming, obed o'ttiz besh ming». Bitta ovozli xabardan uchta yozuv chiqadi.\n\nBozordan chiqiboq aytib yuboring, uyga borguncha unutib qo'ymaysiz." },
  { t: "🔁 Har oy takrorlanadigan to'lovlar\n\nIjara, internet, kredit... Botga bir marta yozing: «har oy 5-sanada ijara 2 mln». Kuni kelganda bot o'zi so'raydi, siz faqat «Ha, to'ladim» ni bosasiz.\n\nRo'yxat: botda /takror" },
  { t: "📊 O'tgan hafta qancha sarfladingiz?\n\nHar dushanba bot haftalik xulosa yuboradi: qancha ketdi, oldingi haftadan ko'pmi yoki kammi, eng ko'pi nimaga.\n\nHozir ko'rish uchun botga /hafta deb yozing." },
  { t: "💵 Dollaringiz so'mga aralashib ketmasin\n\nBotga yozing: «balans 300 dollar». Dollar alohida hisobda turadi, kurs o'zgarsa ham $100 qarz $100 ligicha qoladi.\n\nMarkaziy bank kursi: botda /kurs" },
  { t: "🧾 Hamma yozuvlaringiz bitta faylda\n\nBotga /excel deb yozing, kirim, chiqim va qarzlaringiz fayl bo'lib keladi. Kompyuterda ochsa ham, saqlab qo'ysa ham bo'ladi." },
  { t: "🏁 O'tgan oy pulingiz eng ko'p nimaga ketdi?\n\nBotda /yakun deb yozing. Chiroyli rasm ham yasab beradi, unda summalar yashirin, faqat foizlar ko'rinadi. Do'stingizga yuboring, kimniki qiziqroq chiqarkan? 😄" },
  { t: "🔄 Sinab ko'rdingiz, endi rostdan boshlamoqchimisiz?\n\nBotga «boshidan boshlash» deb yozing. Faqat pulingizni to'g'rilash, kirim-chiqimni tozalash yoki hammasini o'chirishni tanlaysiz. Tozalaganingizni 24 soat ichida qaytarib olsa bo'ladi." },
];
// Bot yangiliklari: navbatda maslahatlardan oldin chiqadi. Yangi imkoniyat qo'shilganda shu ro'yxat OXIRIGA yoziladi
export const YANGILIK = [
  { rasm: 'yangi-milliy.jpg', t: "🇺🇿 Yangilik: ilova endi milliy ko'rinishda!\n\n🕌 Registon, Xiva, Buxoro va Go'ri Amir manzaralari\n🎨 9 xil rang, qorong'i yoki oq fonda\n🪙 Do'ppili tanga bugun qancha sarflaganingizni aytadi\n📊 Oxirgi 7 kunlik xarajat ustunlarda\n\nIlovani oching, tepadagi 🎨 palitrani bosing va rangingizni tanlang. Sizga qaysi biri yoqdi? 👇" },
  { video: 'nega', sek: 21, t: "❓ Bu bot nimaga kerak?\n\nKecha cho'ntakda 200 ming bor edi, bugun 40 ming. Qolgani nimaga ketganini eslay olasizmi? 🤔\n\nBot shuni eslab qoladi: nima olganingizni yozasiz yoki aytasiz, qancha ketib, qancha qolganini o'zi hisoblaydi. Bergan qarzingizni ham eslatadi.\n\nBepul, sinab ko'ring 👇" },
  { t: "📅 Yangilik: kunlik limit!\n\nBotga bir marta yozasiz: «kunlik limit 100 ming». Keyin har xarajatdan so'ng bot aytadi: «Bugun yana 65 000 so'm sarflasangiz bo'ladi».\n\n🔴 Oshib ketsa, ogohlantiradi\n🌙 Kechqurun qancha tejaganingizni aytadi\n🔄 Ertaga yana noldan boshlanadi\n\nQancha qo'yishni bilmasangiz, botdan so'rang: «bugun qancha sarflasam bo'ladi?» 👇" },
  { t: "🔥 Yangilik: necha kun uzmay yoza olasiz?\n\nBot endi ketma-ket yozgan kunlaringizni sanaydi. Kuniga bittagina yozuv yetadi.\n\n🏆 3, 7, 14, 30 kunda tabriklaydi\n🌙 Unutsangiz, kechqurun eslatadi\n\n7 kun uzmay yozib ko'ring: pulingiz qayerga ketayotgani o'zi ko'rinib qoladi 👇" },
  { t: "👆 Yangilik: endi yozish ham shart emas!\n\nIlovani oching, Ovqat yoki Taksi belgisini bosing, summani tanlang. Ikki marta bosasiz, tamom.\n\n🪙 Bugungi cho'ntak: bugun yana qancha sarflash mumkinligi tangalarda ko'rinadi\n🛡 Himoya: shubhali SMS keldimi, belgilarini aytadi\n\nIlovani ochib ko'ring 👇" },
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
  if (!nom) { if (!bor || /\s\S/.test(matn)) return YORIQ; await holatKorsat(env, tg, odam, bor); return ''; }
  const c = await tg(env, 'getChat', { chat_id: '@' + nom });
  if (!c.ok || c.result.type !== 'channel') return `@${nom} degan ochiq kanalni topolmadim. Nomini tekshiring va botni kanalga admin qiling.\n\n${YORIQ}`;
  const id = c.result.id, [bot, ega] = await Promise.all([+env.BOT_TOKEN.split(':')[0], odam].map(user_id => tg(env, 'getChatMember', { chat_id: id, user_id })));
  if (!['administrator', 'creator'].includes(bot.result?.status) || !bot.result.can_post_messages) return `Bot @${nom} kanalida admin emas yoki xabar joylash ruxsati yo'q.\n\n${YORIQ}`;
  if (!['administrator', 'creator'].includes(ega.result?.status)) return `Siz @${nom} kanalining admini emassiz.`;
  await qoy(env, { ...bor, n: bor?.n || 0, s: bor?.id === id ? bor.s : 0, id, nom: c.result.username || nom });
  return `✅ @${c.result.username || nom} kanali ulandi!\n\nBirinchi post pastda 👇 Yoqsa, «✅ Kanalga joylash» ni bosing. Keyingilarini har kuni 12 da o'zim chiqaraman, to'xtatish: /kanal\n\nKeyingi postlar: /post\nO'zingiz yozmoqchi bo'lsangiz: /post va matni`;
}
// /post video: tayyor video, muqovasi bilan. Matndagi havola ham kanaldan kelganlarni sanaydi
const VIDEO = { f: 'tanga-2', sek: 39, t: "Oyligingiz gapira olganida, nima derdi? 😅\n\nPulingizni 3 qadamda ushlang:\n\n1️⃣ Tagidagi tugma bilan botni oching va Start ni bosing\n2️⃣ Qancha pulingiz borligini yozing: 2 mln\n3️⃣ Har xarajatni yozing yoki ovozda ayting: kofe 15 ming\n\nQolganini bot o'zi hisoblaydi. Bepul 👇" };
// /post yangiyil: bayram videosi
const YANGI_YIL = { f: 'yangiyil-2', sek: 17, t: "Yangi yilingiz muborak! 🎄\n\nYana «bu yil pul yig'aman» deysizmi? 😅 Fevralda unutib qo'ymang.\n\n🎯 Botga yozing: «telefon uchun 5 mln yig'moqchiman». Qancha yig'ilgani va qancha qolganini o'zi hisoblab boradi.\n\n2027-yil pulingiz o'zingizda qolsin! Bepul 👇" };
const NEGA = { ...YANGILIK[1], f: YANGILIK[1].video };
/** Muqova o'tmasa, muqovasiz yuboradi */
export async function videoYubor(env, tg, chat_id, asos, f, sek, caption, reply_markup) {
  const d = { chat_id, video: `${asos}/${f}.mp4`, caption, width: 1080, height: 1920, duration: sek, supports_streaming: true, reply_markup };
  const j = await tg(env, 'sendVideo', { ...d, cover: `${asos}/${f}.jpg` });
  return j.ok ? j : tg(env, 'sendVideo', d);
}
async function videoKorsat(env, tg, odam, asos, VIDEO) {
  const j = await videoYubor(env, tg, odam, asos, VIDEO.f, VIDEO.sek, VIDEO.t, { inline_keyboard: [[{ text: '✅ Kanalga joylash', callback_data: 'pj:v' }]] });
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
  const vid = matn.trim().match(/^\/post(?:@\w+)?\s+(video|nega|yangi\s?yil)$/i)?.[1];
  if (vid) { await videoKorsat(env, tg, odam, asos, /^video$/i.test(vid) ? VIDEO : /^nega$/i.test(vid) ? NEGA : YANGI_YIL); return true; }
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
// --- o'zi chiqarish: kuniga bitta, avval yangiliklar, keyin maslahatlar. k: y - yangilik navbati, n - maslahat navbati, d - oxirgi post kuni, a=0 - to'xtatilgan, tg - tugagani aytilgan
const bugun = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const navbat = k => YANGILIK[k.y || 0] ? { q: 'y', i: k.y || 0, p: YANGILIK[k.y || 0] } : POSTLAR[k.n] ? { q: 'n', i: k.n, p: POSTLAR[k.n] } : null;
const qoldi = k => Math.max(0, YANGILIK.length - (k.y || 0)) + Math.max(0, POSTLAR.length - k.n);
const avtoTugma = k => ({ inline_keyboard: [...navbat(k) ? [[{ text: '📤 Navbatdagisini hozir chiqarish', callback_data: 'pa:h' }]] : [], [k.a === 0 ? { text: "▶️ O'zi chiqarishni yoqish", callback_data: 'pa:1' } : { text: "⏸ O'zi chiqarishni to'xtatish", callback_data: 'pa:0' }]] });
const holatKorsat = (env, tg, odam, k) => { const x = navbat(k); return tg(env, 'sendMessage', { chat_id: odam, reply_markup: avtoTugma(k), text: `📢 Kanal: @${k.nom}\n${k.a === 0 ? "⏸ O'zim post chiqarmayapman" : "✅ Har kuni 12 da bitta postni o'zim chiqaraman"}\n\n${x ? `Navbatda ${qoldi(k)} ta post bor. Keyingisi:\n«${x.p.t.split('\n')[0]}»` : 'Tayyor postlar tugagan.'}\n\nO'zingiz yozmoqchi bo'lsangiz: /post va matni` }); };
/** Navbatdagi postni chiqaradi. hozir - tugma bosilgan, bugun chiqqan bo'lsa ham. Ish qilgan bo'lsa true */
export async function kanalAvto(env, tg, asos, hozir) {
  const odam = egaId(env), k = odam && await ol(env), d = bugun();
  if (!k || !hozir && (k.a === 0 || k.d === d)) return false;
  const x = navbat(k), ayt = (text, q) => tg(env, 'sendMessage', { chat_id: odam, text, link_preview_options: { is_disabled: true }, ...q });
  if (!x) {
    if (k.tg === POSTLAR.length) return false;
    await env.DB.prepare("UPDATE tizim SET qiymat=json_set(qiymat, '$.tg', ?1) WHERE kalit='kanal'").bind(POSTLAR.length).run();
    await ayt("📢 Kanal uchun tayyor postlar tugadi. Yangi postlar qo'shilmaguncha kanalga hech narsa chiqmaydi.\n\nO'zingiz yozsangiz ham bo'ladi: /post va matni"); return true;
  }
  // avval navbatni suramiz: ikki marta ishga tushsa ham post bitta chiqadi
  const q = `$.${x.q}`, sur = (dan, ga, kun) => env.DB.prepare("UPDATE tizim SET qiymat=json_set(qiymat, ?1, ?2, '$.d', ?3) WHERE kalit='kanal' AND COALESCE(json_extract(qiymat, ?1), 0)=?4").bind(q, ga, kun, dan).run();
  if (!(await sur(x.i, x.i + 1, d)).meta.changes) return true;
  const reply_markup = { inline_keyboard: [[{ text: '🤖 Botni ochish', url: BOT }]] };
  const r = await (x.p.video ? videoYubor(env, tg, k.id, asos, x.p.video, x.p.sek, x.p.t, reply_markup) : x.p.rasm ? tg(env, 'sendPhoto', { chat_id: k.id, photo: `${asos}/${x.p.rasm}`, caption: x.p.t, reply_markup }) : tg(env, 'sendMessage', { chat_id: k.id, text: x.p.t, reply_markup })).catch(e => ({ description: e.name }));
  if (!r.ok) { await sur(x.i + 1, x.i, d); await ayt(`📢 Kanalga post chiqara olmadim: ${r.description || "noma'lum xato"}\n\nBot @${k.nom} kanalida admin ekanini tekshiring. Ertaga yana urinaman yoki hozir: /kanal`); return true; }
  const y = { ...k, [x.q]: x.i + 1 };
  await ayt(`📢 Kanalga post chiqardim: https://t.me/${k.nom}/${r.result.message_id}\n\nNavbatda yana ${qoldi(y)} ta bor. Sozlash: /kanal`);
  return true;
}
const keyingi = (env, n) => env.DB.prepare("UPDATE tizim SET qiymat=json_set(qiymat, '$.n', ?1) WHERE kalit='kanal' AND json_extract(qiymat, '$.n')=?2").bind(n + 1, n).run();
/** Tugmalar: javob matni yoki null (egasi emas) */
export async function postTugma(env, tg, odam, x, amal, id, asos) {
  if (egaId(env) !== odam) return null;
  const s = id === 's', n = /^\d{1,4}$/.test(id) ? +id : -1, k = await ol(env), tugmasiz = () => tg(env, 'editMessageReplyMarkup', { chat_id: odam, message_id: x.message_id });
  if (!k) return 'Kanal ulanmagan: /kanal';
  const slaydOk = () => env.DB.prepare("UPDATE tizim SET qiymat=json_set(qiymat, '$.s', 1) WHERE kalit='kanal'").run();
  if (amal === 'pa') {
    if (id === 'h') { await tugmasiz(); await kanalAvto(env, tg, asos, true); return ''; }
    const a = id === '1' ? 1 : 0;
    await env.DB.prepare("UPDATE tizim SET qiymat=json_set(qiymat, '$.a', ?1) WHERE kalit='kanal'").bind(a).run();
    await tugmasiz(); await holatKorsat(env, tg, odam, { ...k, a }); return '';
  }
  if (amal === 'po') { await (id === 'b' ? boshidan(env) : s ? slaydOk() : keyingi(env, n)); await tugmasiz(); await postKorsat(env, tg, odam, '/post', asos); return ''; }
  // ikki marta bosilsa ham bir marta chiqadi
  const kalit = 'post:' + x.message_id;
  if (!(await env.DB.prepare('INSERT OR IGNORE INTO tizim VALUES(?, ?)').bind(kalit, '1').run()).meta.changes) return 'Bu post allaqachon joylangan';
  const reply_markup = { inline_keyboard: [[{ text: '🤖 Botni ochish', url: BOT }]] };
  const r = s ? await tg(env, 'sendRichMessage', { chat_id: k.id, rich_message: suriladigan(asos), reply_markup }) : await tg(env, 'copyMessage', { chat_id: k.id, from_chat_id: odam, message_id: x.message_id, reply_markup });
  if (!r.ok) { await env.DB.prepare('DELETE FROM tizim WHERE kalit=?').bind(kalit).run(); return "Joylab bo'lmadi. Bot kanalda admin ekanini tekshiring"; }
  if (s) await slaydOk(); else if (n >= 0) await keyingi(env, n);
  await env.DB.prepare("UPDATE tizim SET qiymat=json_set(qiymat, '$.d', ?1) WHERE kalit='kanal'").bind(bugun()).run();   // bugun yana o'zi chiqarmasin
  await tugmasiz();
  await tg(env, 'sendMessage', { chat_id: odam, text: `✅ Joylandi: https://t.me/${k.nom}/${r.result.message_id}${s ? "\n\n📌 Uni kanalda bosib turib, qadab qo'ying (Закрепить)." : ''}\n\nKeyingisi: /post` });
  return 'Joylandi';
}
