// Firibgarlik belgilari va pul ketib qolganda qilinadigan ishlar. Ilovada ham, botda ham shu fayl ishlaydi.
// Hech qachon "xavfsiz" demaydi: faqat topgan belgisini aytadi. Matn hech qayerga yuborilmaydi va saqlanmaydi.
const Firib = (() => {
const RASMIY = { click: ['click.uz'], payme: ['payme.uz'], uzum: ['uzum.uz', 'uzumbank.uz'], uzcard: ['uzcard.uz'], humo: ['humocard.uz'], gov: ['gov.uz'], telegram: ['telegram.org', 't.me'] };
const QISQA = /^(bit\.ly|clck\.ru|tinyurl\.com|goo\.su|is\.gd|cutt\.ly|t\.co|vk\.cc|rb\.gy|shorturl\.at)$/;
const hostlar = t => [...t.matchAll(/(https?:\/\/)?((?:[a-z0-9а-яё-]+\.)+[a-zа-яё]{2,})(?=[\/\s:?#),]|$)/gi)].map(x => ({ h: x[2].toLowerCase(), ochiq: /^http:/i.test(x[1] || '') }));
const rasmiymi = (h, r) => r.some(d => h === d || h.endsWith('.' + d));
const YOL = {
  apk: t => /\.apk(?![a-z])/i.test(t) || /(ilova|dastur|prilojeni\w*|приложени\p{L}*|файл|fayl)[^.!?]{0,40}(o'rnat|yuklab|skachay|установ|скача)/iu.test(t),
  kod: t => /(sms|смс|tasdiqlash|kod|код)\p{L}*[^.!?]{0,40}(ayting|aytib|yubor|bering|kiriting|сообщ|скаж|отправ|пришл|введ)/iu.test(t) || /(сообщ|скаж|отправ|пришл|введ|назов)\p{L}*[^.!?]{0,20}(код|смс|sms)/iu.test(t),
  karta: t => /(karta|plastik|карт)\p{L}*[^.!?]{0,40}(raqam|muddat|cvv|ma'lumot|номер|срок|данны)/iu.test(t) || /\b(cvv|cvc|pin-?kod|пин-?код)/iu.test(t),
  shoshil: t => /(shoshil|zudlik|tezroq|hoziroq|bloklan|cheklan|срочно|немедленно|заблокир|огранич)/iu.test(t) || /\d+\s*(daqiqa|minut|soat|минут|час)\p{L}*\s*(ichida|qoldi|остал)|(в течение|осталось)\s*\d+\s*(минут|час)/iu.test(t),
  yutuq: t => /(yutdingiz|yutib oldingiz|yutuq|sovrin|g'olib|kompensatsiya|выигра|приз|компенсаци)/iu.test(t) || /(bepul|tekin|бесплатн)\p{L}*[^.!?]{0,20}(pul|sovg'a|ming|mln|деньг|подар)/iu.test(t),
  daromad: t => /(kuniga|oyiga|haftasiga|в день|в месяц)[^.!?]{0,30}(daromad|ishlab|topasiz|foyda|заработ|доход)/iu.test(t) || /(kafolatlangan|гарантирован)\p{L}*[^.!?]{0,20}(foyda|daromad|доход|прибыл)/iu.test(t),
  tanish: t => /(raqamim|telefonim|nomerim)[^.!?]{0,20}(yangi|almash|buzil)|yangi (raqamim|nomerim)|(новый|другой) номер/iu.test(t) || /(qarz|pul)[^.!?]{0,25}(tashlab|yuborib|o'tkazib)\s*(tur|ber|yubor)|(скинь|переведи|займи)[^.!?]{0,25}(денег|деньги|на карту)/iu.test(t),
  havola: t => hostlar(t).some(({ h, ochiq }) => ochiq || QISQA.test(h) || h.includes('xn--') || /[а-яё]/.test(h) && /[a-z]/.test(h) || Object.entries(RASMIY).some(([b, r]) => h.split(/[.-]/).some(q => q.includes(b) && !['governor'].includes(q)) && !rasmiymi(h, r)) && !/^(t\.me|telegram\.(org|me))$/.test(h)),
};
const M = {
  uz: { sar: '🛡 Pulni himoyalash', ketdi: 'Pulim ketib qoldi', tez: 'Tez harakat qiling, har daqiqa muhim:',
    qadam: ["Bank ilovasida kartani bloklang yoki karta orqasidagi raqamga qo'ng'iroq qiling", "Kelgan SMS-kodni hech kimga aytmang, \"bank xodimi\" desa ham", "Begona ilova o'rnatgan bo'lsangiz, telefonni internetdan uzing va boshqa telefondan qo'ng'iroq qiling", "102 ga qo'ng'iroq qilib, ariza bering", "Yozishma, chek va raqamlarni o'chirmang, ular dalil bo'ladi"],
    qong: "102 ga qo'ng'iroq", tekshir: 'Shubhali xabarni tekshirish', joy: 'SMS yoki xabar matnini shu yerga qo\'ying', tugma: 'Tekshirish', bosh: "Avval xabar matnini qo'ying.", maxfiy: "Matn telefoningizdan chiqmaydi va saqlanmaydi.",
    topdi: n => `🔴 Xavf belgisi: ${n} ta`, yoq: "🟡 Tanish belgi topmadim. Bu xavfsiz degani emas!", maslahat: "Havolani ochmang, kod aytmang, pul yubormang. Avval o'sha odamga yoki bankka o'zingiz qo'ng'iroq qiling.",
    bot: "Shubhali xabar keldimi? Shunday yuboring, belgilarini aytaman:\n/firib va xabar matni",
    b: { apk: "Ilova yoki fayl o'rnatishni so'rayapti. Shunday ilovalar SMS-kodlarni o'g'irlaydi", kod: "SMS-kod so'rayapti. Bank hech qachon kod so'ramaydi", karta: "Karta ma'lumotini so'rayapti", shoshil: "Shoshiltiryapti yoki qo'rqityapti, o'ylab ko'rishga vaqt bermayapti", yutuq: "Kutilmagan yutuq yoki tekin pul va'da qilyapti", daromad: "Oson va katta daromad va'da qilyapti", tanish: "Tanishingiz nomidan pul so'rayotgan bo'lishi mumkin. Uning o'ziga qo'ng'iroq qiling", havola: "Havolasi shubhali: qisqartirilgan, himoyasiz yoki mashhur nomga o'xshatilgan" } },
  ru: { sar: '🛡 Защита денег', ketdi: 'У меня украли деньги', tez: 'Действуйте быстро, важна каждая минута:',
    qadam: ['Заблокируйте карту в приложении банка или позвоните по номеру на обороте карты', 'Никому не говорите код из SMS, даже «сотруднику банка»', 'Если установили чужое приложение, отключите телефон от интернета и звоните с другого', 'Позвоните 102 и подайте заявление', 'Не удаляйте переписку, чеки и номера, это доказательства'],
    qong: 'Позвонить 102', tekshir: 'Проверить подозрительное сообщение', joy: 'Вставьте сюда текст SMS или сообщения', tugma: 'Проверить', bosh: 'Сначала вставьте текст сообщения.', maxfiy: 'Текст не покидает телефон и не сохраняется.',
    topdi: n => `🔴 Признаков опасности: ${n}`, yoq: '🟡 Знакомых признаков не нашёл. Это не значит, что всё безопасно!', maslahat: 'Не открывайте ссылку, не говорите код, не отправляйте деньги. Сначала сами позвоните этому человеку или в банк.',
    bot: 'Пришло подозрительное сообщение? Отправьте так, и я назову признаки:\n/firib и текст сообщения',
    b: { apk: 'Просят установить приложение или файл. Такие приложения крадут SMS-коды', kod: 'Просят код из SMS. Банк никогда не спрашивает код', karta: 'Просят данные карты', shoshil: 'Торопят или пугают, не дают подумать', yutuq: 'Обещают неожиданный выигрыш или бесплатные деньги', daromad: 'Обещают лёгкий и большой доход', tanish: 'Возможно, просят деньги от имени знакомого. Позвоните ему сами', havola: 'Подозрительная ссылка: сокращённая, незащищённая или похожа на известное имя' } },
};
const belgilar = x => { const t = String(x).slice(0, 4000).replace(/[ʻʼ‘’`´]/g, "'"); return Object.keys(YOL).filter(k => YOL[k](t)); };
const javob = (til, x) => { const m = M[til] || M.uz, b = belgilar(x); return { xavf: b.length, bosh: b.length ? m.topdi(b.length) : m.yoq, royxat: b.map(k => m.b[k]), oxir: m.maslahat }; };
return { belgilar, javob, M };
})();
if (typeof module !== 'undefined') module.exports = Firib;
