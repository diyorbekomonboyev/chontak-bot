// Botning ikki tildagi matnlari. m = M[til]
import Tahlil from '../public/tahlil.js';
import { farq } from './qarz.js';
const KAT = Tahlil.KATEGORIYALAR;
const RU_KAT = { ovqat: 'Еда', bozor: 'Продукты', transport: 'Транспорт', uy: 'Дом и коммунальные', aloqa: 'Связь и интернет', salomatlik: 'Здоровье', kiyim: 'Одежда', talim: 'Учёба', kongil: 'Развлечения', goza: 'Красота и спорт',
  sovga: 'Подарки и семья', qarz: 'Долг', oylik: 'Зарплата', savdo: 'Продажи и прибыль', boshqa_kirim: 'Другой доход', valyuta: 'Обмен валюты', boshqa: 'Другое' };
const raqam = n => (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, ' ');
const dollar = n => (n < 0 ? '−' : '') + '$' + raqam(Math.floor(Math.abs(n) / 100)) + (n % 100 ? '.' + String(Math.abs(n) % 100).padStart(2, '0') : '');   // n - sent
export const kun = (oldin = 0) => new Date(Date.now() + 5 * 3600e3 - oldin * 86400e3).toISOString().slice(0, 10);   // Toshkent
const sana = d => d.split('-').reverse().join('.');
const kunlar = n => n % 10 === 1 && n % 100 !== 11 ? 'день' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'дня' : 'дней';

const uz = {
  kod: 'uz', va: 'va', pul: (n, p) => p === 'usd' ? dollar(n) : raqam(n) + " so'm", nomi: k => Object.hasOwn(KAT, k) ? KAT[k][0] : 'Boshqa',
  yordam: `Menga oddiy qilib yozing, o'zim hisoblab boraman:

✍️ obed 35 ming
✍️ kecha bozorlik 1 mln 200 ming
✍️ non 8000, sut 14 ming
✍️ oylik tushdi 6 mln

💵 Dollar so'mdan alohida yuradi:
• telefon 100 dollar
• 100 dollar sotdim 1 260 000 so'mga
• 100 dollar necha so'm?

🤝 Qarzlar:
• Olimga 500 ming qarz berdim, 15-yanvargacha
• Anvardan 1 mln qarz oldim
• Olim 200 ming qaytardi
Muddatidan bir kun oldin va o'sha kuni eslataman.

🎙 Ovozli xabar yuborsangiz ham bo'ladi (ovoz ElevenLabs xizmatida matnga aylantiriladi).

📊 Hisobot, diagramma va tuzatish uchun ilovani oching.

/bugun – bugungi hisob
/oy – shu oy
/balans – hozirgi pulingiz
/kurs – dollar kursi
/hafta – haftalik xulosa
/limit – oylik limitlar
/takror – har oygi to'lovlar
/qarz – qarzlar ro'yxati
/excel – yozuvlarni Excel qilib olish
/eslatma – kechki eslatma
/til – tilni almashtirish 🇺🇿 🇷🇺
/dost – do'st taklif qilish
/aloqa – savol yoki muammo yozish
/shartlar – shartlar va maxfiylik
/ochirish – hamma ma'lumotimni o'chirish`,
  salom: ism => `👋 Salom${ism ? ', ' + ism : ''}! Men Cho'ntakman, pulingiz qayerga ketayotganini yozib boraman.`,
  tilOk: "O'zbekcha yozaveraman. Masalan: obed 35 ming",
  balans: 'Balans', togrimi: "To'g'rimi?", tayyor: "🎉 Hammasi tayyor! Endi har bir chiqim yoki kirimni shu yerga yozib yuboring:\n\n✍️ obed 35 ming\n✍️ oylik tushdi 6 mln\n🎙 yoki ovozda ayting\n\nBirinchisini hozir yozib ko'ring 👇", keyin: 'Mayli, keyin /balans orqali yozsangiz bo\'ladi.',
  balansSor: "💰 Hozir qancha pulingiz bor? Naqd va kartadagisini qo'shib yozing, masalan: 2 mln",
  balansBir: b => `Hisobingizda ${b} ko'rinyapti, lekin boshida qancha pulingiz borligini bilmayman.`,
  balansKichik: n => `${n} so'mmi yoki ${n} mingmi? Aniq qilib yozing, masalan: ${n || 500} ming`,
  maslahat: { 1: "💡 Ovozda aytsangiz ham bo'ladi. Bir xabarda bir nechtasini yozish mumkin: non 8000, taksi 20 ming", 5: "💡 Qarzni ham yozib boraman: Olimga 500 ming qarz berdim, 15-yanvargacha", 7: "💡 Dollaringiz bo'lsa, alohida yuritaman. Shunday yozing: balans 100 dollar", 10: "💡 Pul nimaga ketganini ko'rish: /oy yoki ilovadagi Hisobot", 15: "💡 Ko'p sarflab qo'ymaslik uchun limit qo'ying: ovqatga limit 1 mln", 25: "💡 Har oygi to'lovlarni o'zim so'rab turaman: har oy 5-sanada ijara 2 mln" },
  kurs: { bir: '1 dollar', mb: 'Markaziy bank kursi', zaxira: "Xalqaro bozor kursi (Markaziy bank hozir javob bermadi)", farq: "Bank va ayirboshlash shoxobchalarida biroz farq qiladi.", jami: "Hammasi so'mda", yoq: "Kursni hozir ololmadim. Birozdan keyin qayta urinib ko'ring." },
  ayir: { taklif: (k, s) => `Yoki bugungi kurs (${k}) bo'yicha ${s} deb yozaymi?`, sotildi: u => `${u} sotildi`, olindi: u => `${u} sotib olindi`, kurs: 'Kurs', som: "Necha so'mga ekanini ham yozing, shunda ikkala hisobingiz to'g'ri chiqadi. Masalan: 100 dollar sotdim 1 260 000 so'mga", xatoKurs: "Kurs g'alati chiqdi, hech narsa yozmadim. Summani tekshirib qayta yozing. Masalan: 100 dollar sotdim 1 260 000 so'mga" },
  katSor: 'Qaysi kategoriya?', eslabQol: (i, k) => `Eslab qoldim: "${i}" endi ${k}`,
  kechki: '🌙 Bugun hech narsa yozmadingiz. Pul ketgan bo\'lsa, unutmasdan yozib qo\'ying. Masalan: obed 35 ming',
  eslYoq: "🔕 Kechki eslatma o'chirilgan.", eslBor: "🔔 Kechki eslatma yoqilgan. Bir kun hech narsa yozmasangiz, soat 20:00 dan keyin eslataman.",
  til: "🇺🇿 Til: o'zbekcha",
  xato: { summa_yoq: 'Summani topa olmadim. Masalan, bunday yozing: obed 35 ming', valyuta: "So'm va dollarni tushunaman. Summani yoniga yozing, masalan: telefon 100 dollar", katta: 'Summa juda katta chiqdi. Tekshirib qayta yozing.',
    qancha: 'Qancha qaytganini summa bilan yozing. Masalan: Olim 200 ming qaytardi', kim: 'Kim bilan ekanini ham yozing. Masalan: Olimga 500 ming qarz berdim',
    yon: "Kim kimga qarz ekanini tushunmadim. Shunday yozing:\n• Olimga 500 ming qarz berdim\n• Olimdan 500 ming qarz oldim\n• Olim 200 ming qaytardi",
    summa: 'Qancha ekanini ham yozing. Masalan: Olimga 500 ming qarz berdim', sana: 'Har bir qarzni alohida xabarda yozing, muddatlari aralashib ketmasin.' },
  kichik: n => `${n} so'mmi yoki ${n} mingmi? Aniq qilib yozing, masalan: obed ${n} ming`,
  kop: "Bitta xabarda ko'pi bilan 20 ta yozuv bo'lsin.", tolgan: "Yozuvlar uchun joy to'lgan.",
  kirim: '🟢 Kirim', chiqim: '🔴 Chiqim', bugun: 'Bugun', oy: 'Shu oy', yozuvYoq: "Hali yozuv yo'q.", ochildi: "O'chirildi",
  hafta: { shu: 'Shu hafta', otgan: "O'tgan hafta", kop: s => `undan oldingi haftadan ${s} ko'p`, kam: s => `undan oldingi haftadan ${s} kam`, teng: 'undan oldingi hafta bilan bir xil', eng: "Eng ko'pi", bor: '🔔 Haftalik xulosa yoqildi. Har dushanba yuboraman.', yoq: "🔕 Haftalik xulosa o'chirildi. Ko'rish uchun: /hafta" },
  limit: {
    sar: '🎯 Shu oygi limitlar', jami: 'Hamma chiqim', qoldi: s => `${s} qoldi`, oshdi: s => `${s} oshib ketdi`, qoyildi: "🎯 Limit qo'yildi", aytaman: '80 foizga yetganda ogohlantiraman.', ochdi: k => `🎯 Limit o'chirildi: ${k}`, topilmadi: k => `Bunday limit yo'q: ${k}`,
    yoq: "🎯 Hali limit yo'q.\n\nBir oyda bir narsaga qancha sarflashni belgilang, yaqinlashsangiz ogohlantiraman. Shunday yozing:\n• ovqatga limit 1 mln\n• oylik limit 5 mln", qaysi: 'Nimaga limit qo\'yamiz?', qancha: k => `${k}: bir oyga qancha?\nBoshqa summa bo'lsa, shunday yozing: ${k.toLowerCase()} limit 750 ming`,
    kat: "Qaysi kategoriya ekanini tushunmadim. Shunday yozing: ovqatga limit 1 mln. Yoki tugmadan tanlang:", summa: "Summani ham yozing. Masalan: ovqatga limit 1 mln", dollar: "Limit hozircha faqat so'mda bo'ladi. Masalan: ovqatga limit 1 mln", yaqin: (k, f) => `⚠️ ${k}: oylik limitning ${f} foizi ishlatildi`, tugadi: k => `🔴 ${k}: oylik limitdan oshdi`, toldi: k => `🔴 ${k}: oylik limit tugadi`,
    qosh: "➕ Limit qo'yish", och: k => `✕ ${k}` },
  takror: {
    sar: "🔁 Har oygi to'lovlar", kun: k => `Har oy ${k}-kuni`, birinchi: d => `Birinchi marta ${d} kuni so'rayman.`, qoshildi: "🔁 Eslab qoldim", ochdi: "🔁 O'chirildi", topilmadi: "Bu to'lov ro'yxatda yo'q",
    yoq: "🔁 Hali har oygi to'lov yo'q.\n\nKuni kelganda o'zim so'rayman, siz faqat tugmani bosasiz. Shunday yozing:\n• har oy 5-sanada ijara 2 mln\n• har oy 10-sanada internet 150 ming", xatoKun: "Kun 1 dan 31 gacha bo'lsin. Masalan: har oy 5-sanada ijara 2 mln", bitta: "Har bir to'lovni alohida yozing. Masalan: har oy 5-sanada ijara 2 mln",
    sora: (i, s, t) => t === 'kirim' ? `🔁 Bugun kelishi kerak: ${i}, ${s}. Keldimi?` : `🔁 Bugun to'lov kuni: ${i}, ${s}. To'ladingizmi?`, ha: t => t === 'kirim' ? '✅ Ha, keldi' : "✅ Ha, to'ladim", ertaga: "Yo'q, ertaga so'ra", otkaz: "Bu oy yo'q", ertagaOk: i => `🔁 ${i}: ertaga yana so'rayman.`, otkazOk: i => `🔁 ${i}: keyingi oy so'rayman.` },
  excel: { nom: 'chontak', izoh: '📄 Hamma yozuvlaringiz. Telefonda Excel, Google Jadvallar yoki Numbers bilan ochiladi.', yoq: "Hali yozuv yo'q, Excel qiladigan narsa ham yo'q. Masalan yozing: obed 35 ming", xato: 'Faylni yubora olmadim. Birozdan keyin qayta /excel yozing.',
    varaq: ['Yozuvlar', 'Qarzlar'], ustun: ['Sana', 'Kategoriya', 'Izoh', "Kirim, so'm", "Chiqim, so'm"], dollar: ['Kirim, $', 'Chiqim, $'], qarz: ['Kim', 'Kim qarz', 'Summa', 'Qoldi', 'Muddat'], kim: { b: 'Sizga qarz', o: 'Siz qarzsiz' } },
  t: { haftaOchir: "Haftalik xulosani o'chirish", haftaYoq: 'Haftalik xulosani yoqish', kat: 'Kategoriya', orqaga: 'Orqaga', keyinroq: 'Keyinroq', togrila: "✏️ To'g'rilash", tayyor: '✅ Tayyor', eslOchir: "Eslatmani o'chirish", eslYoq: 'Eslatmani yoqish', ochir: "O'chirish", tuzat: 'Tuzatish', qaytar: 'Qaytarish', bekor: 'Bekor qilish', ilova: 'Ilovani ochish', muddat: 'Muddat', qarzlar: 'Qarzlar', qaytdi: 'Hammasi qaytdi', toladim: "Hammasini to'ladim", ha: "Ha, hammasini o'chir", yoq: "Yo'q" },
  muddatlar: [['Ertaga', 1], ['1 hafta', 7], ['2 hafta', 14], ['1 oy', 30], ['3 oy', 90], ['Muddatsiz', 0]], qachon: 'Qachongacha?',
  ochirSavol: "Hamma yozuvlaringiz va sozlamalaringiz butunlay o'chadi. Qaytarib bo'lmaydi. O'chiraymi?", hammasiOchdi: "Hamma ma'lumotingiz o'chirildi.", ochmadi: "Hech narsa o'chirilmadi.",
  topilmadi: 'Yozuv topilmadi', qarzTopilmadi: 'Qarz topilmadi', matnKerak: 'Hozircha matn va ovozli xabarni tushunaman. Masalan: obed 35 ming',
  ovoz: { yoq: 'Ovozni hozir taniy olmadim. Birozdan keyin qayta yuboring yoki matn qilib yozing.', ulanmagan: 'Ovozli xabar hali ulanmagan. Hozircha matn qilib yozing, masalan: obed 35 ming',
    uzun: n => `Ovozli xabar ${n} soniyadan oshmasin. Qisqaroq qilib qayta yuboring.`, kunlik: n => `Bir kunda ${n} tagacha ovozli xabar yuborsa bo'ladi. Bugun matn qilib yozing.`,
    jim: 'Ovozda gap eshitilmadi. Balandroq aytib, qayta yuboring.', xato: s => `Ovoz xizmati ishlamayapti: ${s}. Hozircha matn qilib yozing.` },
  muddat: d => {
    if (!d) return "Muddat qo'yilmagan";
    const n = farq(d, kun());
    return `Muddat: ${sana(d)} (${n > 1 ? n + ' kun qoldi' : n === 1 ? 'ertaga' : n === 0 ? 'bugun' : `${-n} kun o'tib ketdi`})`;
  },
  kimga: q => q.b === 'b' ? `Sizga qarz: ${q.ism}` : `Sizning qarzingiz: ${q.ism}`, yopilgan: "✅ To'liq yopilgan", qoldi: 'Qoldi', jami: 'jami', naqdsiz: "Balansga qo'shilmagan",
  qarzYoq: "🤝 Ochiq qarz yo'q.\n\nQo'shish uchun shunday yozing:\n• Olimga 500 ming qarz berdim, 15-yanvargacha\n• Anvardan 1 mln qarz oldim",
  qarzSar: ['🤝 Qarzlar', '🟢 Sizga qaytarishadi', '🔴 Siz qaytarasiz'], otgan: "muddati o'tgan",
  izoh: { berildi: 'qarz berildi', olindi: 'qarz olindi', qaytdi: 'qarz qaytdi', tolandi: "qarz to'landi" },
  tolov: (q, s) => `✅ ${q.b === 'b' ? `${q.ism} qaytardi` : `${q.ism}: to'ladingiz`}: ${s}`, yopildi: 'Qarz yopildi', yopiq: 'Bu qarz allaqachon yopilgan.',
  oxshash: s => `"${s}" ga o'xshash bir nechta ism bor. To'liqroq yozing yoki /qarz dan tanlang.`, kopQarz: s => `${s} bilan bir nechta ochiq qarz bor. /qarz dan keraklisini tanlab, Muddat ni bosing.`,
  ochiqYoq: s => `${s} bilan bunday ochiq qarz topilmadi, hech narsa yozmadim. Ro'yxat: /qarz`, ortiq: (i, a, b) => `${i} bilan qarz qoldig'i ${a}, siz ${b} yozdingiz. Tekshirib qayta yozing.`,
  boshqaPul: (i, r, p) => p ? `${i} bilan qarz dollarda: ${r}. Qaytgan pulni ham dollarda yozing.` : `${i} bilan qarz so'mda: ${r}. Qaytgan pulni ham so'mda yozing.`,
  eslatma: '🔔 Qarz eslatmasi', kunSoz: ['Muddati kecha edi', 'Bugun', 'Ertaga'], eslat: (x, s) => x.b === 'b' ? `${x.ism} sizga ${s} qaytaradi` : `siz ${s} qaytarasiz (${x.ism})`,
  dost: { yoq: "Havola hali tayyor emas. Birozdan keyin qayta urinib ko'ring.", yubor: "📤 Do'stga yuborish", och: '🚀 Botni ochish',
    ulash: "👆 Pulingiz qayerga ketyapti? 🤔💸\n\nCho'ntak AI hammasini o'zi yozib boradi:\n\n✍️ «obed 35 ming» deb yozing\n🎙 yoki shunchaki ovozda ayting\n📊 pul nimaga ketganini ko'ring\n🤝 kim qarz, qachon qaytaradi, eslatadi\n🎯 limit qo'ying, oshsa ogohlantiradi\n\n🎁 Hozir bepul. Kirib, Start ni bosing 🚀",
    reklama: u => `💸 Oylik keldi... va yana qayergadir ketdi? 🤔\n\n💚 Cho'ntak AI pulingizni o'zi yozib boradi:\n\n✍️ «obed 35 ming» deb yozing\n🎙 yoki shunchaki ovozda ayting\n📊 pul nimaga ketganini ko'ring\n🤝 kim sizga qarz, eslatib turadi\n🎯 limit qo'ying, oshsa ogohlantiradi\n\n🎁 Hozir bepul. Kirib ko'ring 👇\n${u}`,
    matn: n => `👆 Do'stlaringiz uchun tayyor reklama. Hech narsa yozish shart emas, havolangiz ichida bor.\n\n📤 Tugmani bosib, do'stingizni tanlang. Matn o'zi qo'yiladi.\n🖼 Rasmi bilan yubormoqchi bo'lsangiz, yuqoridagi postni ulashing (forward).\n\n👥 Havolangiz orqali kelganlar: ${n}\n\n🎁 Pullik Pro ochilganda, uni sotib olgan har bir do'stingiz uchun obunangizga 5% chegirma: 1 do'st 5%, 2 do'st 10%, 20 do'st 100%.`,
    keldi: n => `🎉 Havolangiz orqali yangi do'st qo'shildi! Jami: ${n}` },
  shart: { rozi: "Davom etsangiz, shartlarga rozi bo'lasiz: /shartlar", och: "📄 To'liq o'qish",
    matn: "📄 Qisqacha:\n\n• Yozuvlaringiz sotilmaydi va reklamaga berilmaydi.\n• Bot bankingizga ulanmaydi, karta raqami va SMS kod so'ramaydi.\n• Hozir hammasi bepul.\n• Hamma ma'lumotingizni istalgan payt o'chirasiz: /ochirish\n• Savol yoki muammo bo'lsa: /aloqa" },
  aloqa: { sor: "Savolingiz yoki muammoni shu xabarga javob qilib yozing. Karta raqami, parol yoki SMS kod yozmang.", joy: 'Savolingiz…', ketdi: '✅ Xabaringiz bot egasiga yuborildi. Javobi shu yerga keladi.', yoq: 'Hozircha xabar yuborib bo\'lmadi. Keyinroq qayta urinib ko\'ring.',
    kop: n => `Bir kunda ${n} tagacha xabar yuborsa bo'ladi. Ertaga yozing.`, javob: 'Bot egasidan javob:' },
  buyruq: { bugun: 'Bugungi hisob', oy: 'Shu oy', hafta: 'Haftalik xulosa', limit: 'Oylik limitlar', takror: "Har oygi to'lovlar", excel: 'Excel qilib olish', balans: 'Hozirgi pulim', kurs: 'Dollar kursi', qarz: 'Qarzlar', eslatma: 'Kechki eslatma', dost: "Do'st taklif qilish", aloqa: 'Savol yoki muammo', shartlar: 'Shartlar va maxfiylik', til: 'Til / Язык', yordam: 'Qanday ishlatiladi', ochirish: "Ma'lumotlarimni o'chirish" },
};
const ru = {
  kod: 'ru', va: 'и', pul: (n, p) => p === 'usd' ? dollar(n) : raqam(n) + ' сум', nomi: k => Object.hasOwn(RU_KAT, k) ? RU_KAT[k] : 'Другое',
  yordam: `Пишите мне простыми словами, а я всё посчитаю:

✍️ обед 35 тысяч
✍️ вчера продукты 1 млн 200 тысяч
✍️ хлеб 8000, молоко 14 тысяч
✍️ пришла зарплата 6 млн

💵 Доллары считаются отдельно от сумов:
• телефон 100 долларов
• продал 100 долларов за 1 260 000 сум
• сколько сум 100 долларов?

🤝 Долги:
• дал Олиму в долг 500 тысяч до 15 января
• взял в долг у Анвара 1 млн
• Олим вернул 200 тысяч
Напомню за день до срока и в сам день.

🎙 Можно отправить голосовое (речь в текст переводит сервис ElevenLabs).

📊 Отчёт, диаграмма и исправления – в приложении.

/bugun – за сегодня
/oy – за этот месяц
/balans – сколько денег сейчас
/kurs – курс доллара
/hafta – итоги недели
/limit – лимиты на месяц
/takror – ежемесячные платежи
/qarz – список долгов
/excel – выгрузить записи в Excel
/eslatma – вечернее напоминание
/til – сменить язык 🇺🇿 🇷🇺
/dost – пригласить друга
/aloqa – задать вопрос
/shartlar – условия и конфиденциальность
/ochirish – удалить все мои данные`,
  salom: ism => `👋 Здравствуйте${ism ? ', ' + ism : ''}! Я Cho'ntak, записываю, куда уходят ваши деньги.`,
  tilOk: 'Буду писать по-русски. Например: обед 35 тысяч',
  balans: 'Баланс', togrimi: 'Всё верно?', tayyor: '🎉 Всё готово! Теперь отправляйте сюда каждый расход или доход:\n\n✍️ обед 35 тысяч\n✍️ пришла зарплата 6 млн\n🎙 или скажите голосом\n\nПопробуйте прямо сейчас 👇', keyin: 'Хорошо, указать можно позже: /balans',
  balansSor: '💰 Сколько у вас сейчас денег? Сложите наличные и карту и напишите, например: 2 млн',
  balansBir: b => `Сейчас на счету ${b}, но я не знаю, сколько денег у вас было вначале.`,
  balansKichik: n => `${n} сум или ${n} тысяч? Напишите точнее, например: ${n || 500} тысяч`,
  maslahat: { 1: '💡 Можно и голосом. В одном сообщении можно написать несколько трат: хлеб 8000, такси 20 тысяч', 5: '💡 Долги я тоже записываю: дал Олиму в долг 500 тысяч до 15 января', 7: '💡 Если есть доллары, веду их отдельно. Напишите: баланс 100 долларов', 10: '💡 Посмотреть, на что ушли деньги: /oy или «Отчёт» в приложении', 15: '💡 Чтобы не потратить лишнего, поставьте лимит: лимит на еду 1 млн', 25: '💡 О ежемесячных платежах спрошу сам: каждый месяц 5 числа аренда 2 млн' },
  kurs: { bir: '1 доллар', mb: 'Курс Центрального банка', zaxira: 'Международный рыночный курс (Центробанк сейчас не ответил)', farq: 'В банках и обменниках курс немного отличается.', jami: 'Всего в сумах', yoq: 'Не удалось получить курс. Попробуйте чуть позже.' },
  ayir: { taklif: (k, s) => `Или записать по сегодняшнему курсу (${k}): ${s}?`, sotildi: u => `Продано ${u}`, olindi: u => `Куплено ${u}`, kurs: 'Курс', som: 'Напишите и сумму в сумах, чтобы оба счёта сошлись. Например: продал 100 долларов за 1 260 000 сум', xatoKurs: 'Курс получился странным, ничего не записал. Проверьте сумму и напишите ещё раз. Например: продал 100 долларов за 1 260 000 сум' },
  katSor: 'Какая категория?', eslabQol: (i, k) => `Запомнил: «${i}» теперь ${k}`,
  kechki: '🌙 Сегодня вы ничего не записали. Если были траты, запишите, пока не забыли. Например: обед 35 тысяч',
  eslYoq: '🔕 Вечернее напоминание выключено.', eslBor: '🔔 Вечернее напоминание включено. Если за день ничего не записано, напомню после 20:00.',
  til: '🇷🇺 Язык: русский',
  xato: { summa_yoq: 'Не нашёл сумму. Напишите, например: обед 35 тысяч', valyuta: 'Понимаю сумы и доллары. Напишите сумму рядом, например: телефон 100 долларов', katta: 'Сумма получилась слишком большой. Проверьте и напишите ещё раз.',
    qancha: 'Напишите, сколько именно вернули. Например: Олим вернул 200 тысяч', kim: 'Напишите, с кем этот долг. Например: дал Олиму в долг 500 тысяч',
    yon: 'Не понял, кто кому должен. Напишите так:\n• дал Олиму в долг 500 тысяч\n• взял в долг у Олима 500 тысяч\n• Олим вернул 200 тысяч',
    summa: 'Напишите и сумму. Например: дал Олиму в долг 500 тысяч', sana: 'Напишите каждый долг отдельным сообщением, чтобы сроки не перепутались.' },
  kichik: n => `${n} сум или ${n} тысяч? Напишите точнее, например: обед ${n} тысяч`,
  kop: 'В одном сообщении может быть не больше 20 записей.', tolgan: 'Место для записей закончилось.',
  kirim: '🟢 Доход', chiqim: '🔴 Расход', bugun: 'Сегодня', oy: 'Этот месяц', yozuvYoq: 'Записей пока нет.', ochildi: 'Удалено',
  hafta: { shu: 'Эта неделя', otgan: 'Прошлая неделя', kop: s => `на ${s} больше, чем неделей раньше`, kam: s => `на ${s} меньше, чем неделей раньше`, teng: 'столько же, сколько неделей раньше', eng: 'Больше всего', bor: '🔔 Итоги недели включены. Буду присылать по понедельникам.', yoq: '🔕 Итоги недели выключены. Посмотреть самому: /hafta' },
  limit: {
    sar: '🎯 Лимиты на этот месяц', jami: 'Все расходы', qoldi: s => `осталось ${s}`, oshdi: s => `превышение ${s}`, qoyildi: '🎯 Лимит установлен', aytaman: 'Предупрежу, когда потратите 80 процентов.', ochdi: k => `🎯 Лимит удалён: ${k}`, topilmadi: k => `Такого лимита нет: ${k}`,
    yoq: '🎯 Лимитов пока нет.\n\nУкажите, сколько готовы тратить в месяц, и я предупрежу, когда сумма будет близко. Напишите так:\n• лимит на еду 1 млн\n• общий лимит 5 млн', qaysi: 'На что поставить лимит?', qancha: k => `${k}: сколько на месяц?\nДругую сумму напишите так: лимит ${k.toLowerCase()} 750 тысяч`,
    kat: 'Не понял категорию. Напишите так: лимит на еду 1 млн. Или выберите кнопкой:', summa: 'Напишите и сумму. Например: лимит на еду 1 млн', dollar: 'Лимит пока можно поставить только в сумах. Например: лимит на еду 1 млн', yaqin: (k, f) => `⚠️ ${k}: потрачено ${f}% лимита на месяц`, tugadi: k => `🔴 ${k}: лимит на месяц превышен`, toldi: k => `🔴 ${k}: лимит на месяц исчерпан`,
    qosh: '➕ Поставить лимит', och: k => `✕ ${k}` },
  takror: {
    sar: '🔁 Ежемесячные платежи', kun: k => `Каждый месяц ${k}-го числа`, birinchi: d => `Первый раз спрошу ${d}.`, qoshildi: '🔁 Запомнил', ochdi: '🔁 Удалено', topilmadi: 'Этого платежа нет в списке',
    yoq: '🔁 Ежемесячных платежей пока нет.\n\nВ нужный день я спрошу сам, вам останется нажать кнопку. Напишите так:\n• каждый месяц 5 числа аренда 2 млн\n• каждый месяц 10 числа интернет 150 тысяч', xatoKun: 'День должен быть от 1 до 31. Например: каждый месяц 5 числа аренда 2 млн', bitta: 'Напишите каждый платёж отдельно. Например: каждый месяц 5 числа аренда 2 млн',
    sora: (i, s, t) => t === 'kirim' ? `🔁 Сегодня должно прийти: ${i}, ${s}. Пришло?` : `🔁 Сегодня день оплаты: ${i}, ${s}. Оплатили?`, ha: t => t === 'kirim' ? '✅ Да, пришло' : '✅ Да, оплачено', ertaga: 'Нет, спроси завтра', otkaz: 'В этом месяце нет', ertagaOk: i => `🔁 ${i}: спрошу завтра.`, otkazOk: i => `🔁 ${i}: спрошу в следующем месяце.` },
  excel: { nom: 'chontak', izoh: '📄 Все ваши записи. На телефоне открывается в Excel, Google Таблицах или Numbers.', yoq: 'Записей пока нет, выгружать нечего. Напишите, например: обед 35 тысяч', xato: 'Не удалось отправить файл. Попробуйте /excel чуть позже.',
    varaq: ['Записи', 'Долги'], ustun: ['Дата', 'Категория', 'Описание', 'Доход, сум', 'Расход, сум'], dollar: ['Доход, $', 'Расход, $'], qarz: ['Кто', 'Кто должен', 'Сумма', 'Осталось', 'Срок'], kim: { b: 'Должны вам', o: 'Должны вы' } },
  t: { haftaOchir: 'Выключить итоги недели', haftaYoq: 'Включить итоги недели', kat: 'Категория', orqaga: 'Назад', keyinroq: 'Позже', togrila: '✏️ Исправить', tayyor: '✅ Готово', eslOchir: 'Выключить напоминание', eslYoq: 'Включить напоминание', ochir: 'Удалить', tuzat: 'Исправить', qaytar: 'Вернуть', bekor: 'Отменить', ilova: 'Открыть приложение', muddat: 'Срок', qarzlar: 'Долги', qaytdi: 'Всё вернули', toladim: 'Я всё вернул', ha: 'Да, удалить всё', yoq: 'Нет' },
  muddatlar: [['Завтра', 1], ['1 неделя', 7], ['2 недели', 14], ['1 месяц', 30], ['3 месяца', 90], ['Без срока', 0]], qachon: 'До какого числа?',
  ochirSavol: 'Все ваши записи и настройки будут удалены навсегда. Восстановить их нельзя. Удалить?', hammasiOchdi: 'Все ваши данные удалены.', ochmadi: 'Ничего не удалено.',
  topilmadi: 'Запись не найдена', qarzTopilmadi: 'Долг не найден', matnKerak: 'Пока понимаю только текст и голосовые. Например: обед 35 тысяч',
  ovoz: { yoq: 'Не удалось распознать голос. Попробуйте чуть позже или напишите текстом.', ulanmagan: 'Голосовые пока не подключены. Напишите текстом, например: обед 35 тысяч',
    uzun: n => `Голосовое должно быть не длиннее ${n} секунд. Отправьте покороче.`, kunlik: n => `В день можно отправить до ${n} голосовых. Сегодня пишите текстом.`,
    jim: 'Не расслышал речь. Скажите громче и отправьте ещё раз.', xato: s => `Голосовой сервис не работает: ${s}. Пока пишите текстом.` },
  muddat: d => {
    if (!d) return 'Срок не указан';
    const n = farq(d, kun());
    return `Срок: ${sana(d)} (${n > 1 ? `через ${n} ${kunlar(n)}` : n === 1 ? 'завтра' : n === 0 ? 'сегодня' : `просрочен на ${-n} ${kunlar(-n)}`})`;
  },
  kimga: q => q.b === 'b' ? `Вам должны: ${q.ism}` : `Вы должны: ${q.ism}`, yopilgan: '✅ Полностью закрыт', qoldi: 'Осталось', jami: 'всего', naqdsiz: 'В балансе не учтено',
  qarzYoq: '🤝 Открытых долгов нет.\n\nЧтобы добавить, напишите:\n• дал Олиму в долг 500 тысяч до 15 января\n• взял в долг у Анвара 1 млн',
  qarzSar: ['🤝 Долги', '🟢 Вам вернут', '🔴 Вы вернёте'], otgan: 'срок прошёл',
  izoh: { berildi: 'дано в долг', olindi: 'взято в долг', qaytdi: 'возврат долга', tolandi: 'долг выплачен' },
  tolov: (q, s) => `✅ ${q.b === 'b' ? 'Вам вернули' : 'Вы вернули'} (${q.ism}): ${s}`, yopildi: 'Долг закрыт', yopiq: 'Этот долг уже закрыт.',
  oxshash: s => `Имён, похожих на «${s}», несколько. Напишите полнее или выберите в /qarz.`, kopQarz: s => `С этим человеком (${s}) несколько открытых долгов. Выберите нужный в /qarz и нажмите «Срок».`,
  ochiqYoq: s => `Не нашёл такого открытого долга (${s}), ничего не записал. Список: /qarz`, ortiq: (i, a, b) => `Остаток долга (${i}): ${a}, а вы написали ${b}. Проверьте и напишите ещё раз.`,
  boshqaPul: (i, r, p) => p ? `Долг (${i}) в долларах: ${r}. Напишите возврат тоже в долларах.` : `Долг (${i}) в сумах: ${r}. Напишите возврат тоже в сумах.`,
  eslatma: '🔔 Напоминание о долге', kunSoz: ['Срок был вчера', 'Сегодня', 'Завтра'], eslat: (x, s) => x.b === 'b' ? `вам вернут ${s} (${x.ism})` : `вы возвращаете ${s} (${x.ism})`,
  dost: { yoq: 'Ссылка пока не готова. Попробуйте чуть позже.', yubor: '📤 Отправить другу', och: '🚀 Открыть бота',
    ulash: "👆 Куда уходят ваши деньги? 🤔💸\n\nCho'ntak AI всё записывает сам:\n\n✍️ напишите «обед 35 тысяч»\n🎙 или просто скажите голосом\n📊 смотрите, на что ушли деньги\n🤝 напомнит, кто и когда вернёт долг\n🎯 предупредит, если превысите лимит\n\n🎁 Сейчас бесплатно. Заходите и нажмите Start 🚀",
    reklama: u => `💸 Пришла зарплата... и снова куда-то исчезла? 🤔\n\n💚 Cho'ntak AI сам записывает ваши деньги:\n\n✍️ напишите «обед 35 тысяч»\n🎙 или просто скажите голосом\n📊 смотрите, на что ушли деньги\n🤝 напомнит, кто вам должен\n🎯 предупредит, если превысите лимит\n\n🎁 Сейчас бесплатно. Попробуйте 👇\n${u}`,
    matn: n => `👆 Готовая реклама для друзей. Писать ничего не нужно, ваша ссылка уже внутри.\n\n📤 Нажмите кнопку и выберите друга. Текст подставится сам.\n🖼 Чтобы отправить с картинкой, перешлите пост выше.\n\n👥 Пришло по вашей ссылке: ${n}\n\n🎁 Когда появится платный Pro, за каждого друга, который его купит, вы получите скидку 5% на свою подписку: 1 друг 5%, 2 друга 10%, 20 друзей 100%.`,
    keldi: n => `🎉 По вашей ссылке пришёл новый друг! Всего: ${n}` },
  shart: { rozi: 'Продолжая, вы принимаете условия: /shartlar', och: '📄 Читать полностью',
    matn: '📄 Коротко:\n\n• Ваши записи не продаются и не передаются для рекламы.\n• Бот не подключается к банку и не спрашивает номер карты и коды из SMS.\n• Сейчас всё бесплатно.\n• Все свои данные можно удалить в любой момент: /ochirish\n• Вопрос или проблема: /aloqa' },
  aloqa: { sor: 'Напишите вопрос или проблему ответом на это сообщение. Не пишите номер карты, пароли и коды из SMS.', joy: 'Ваш вопрос…', ketdi: '✅ Сообщение отправлено владельцу бота. Ответ придёт сюда.', yoq: 'Пока не удалось отправить сообщение. Попробуйте позже.',
    kop: n => `В день можно отправить до ${n} сообщений. Напишите завтра.`, javob: 'Ответ владельца бота:' },
  buyruq: { bugun: 'За сегодня', oy: 'За этот месяц', hafta: 'Итоги недели', limit: 'Лимиты на месяц', takror: 'Ежемесячные платежи', excel: 'Выгрузить в Excel', balans: 'Сколько денег сейчас', kurs: 'Курс доллара', qarz: 'Долги', eslatma: 'Вечернее напоминание', dost: 'Пригласить друга', aloqa: 'Вопрос или проблема', shartlar: 'Условия и конфиденциальность', til: 'Til / Язык', yordam: 'Как пользоваться', ochirish: 'Удалить мои данные' },
};
export const M = { uz, ru };
export const RU_TAVSIF = `💰 Знайте, куда уходят ваши деньги!

✍️ Пишите просто: «обед 35 тысяч»
🎙 Или скажите голосом
📊 Отчёт по доходам и расходам
🤝 Долги: кто должен вам и кому вы
🔔 Напомню о сроке долга

👇 Чтобы начать, нажмите Start`;
export const RU_QISQA = '💰 Личный бухгалтер: доходы, расходы и долги. ✍️ Пишите или 🎙 говорите';
export const RU_OVOZ = { "kalitda Speech to Text ruxsati yo'q": 'у ключа нет доступа Speech to Text', 'ElevenLabs bepul hisobni server orqali ishlatishga ruxsat bermadi': 'ElevenLabs не разрешил бесплатный аккаунт',
  'bepul limit tugagan': 'закончился бесплатный лимит', "kalit noto'g'ri yoki to'liq nusxalanmagan": 'неверный ключ', "sababi noma'lum": 'причина неизвестна' };
