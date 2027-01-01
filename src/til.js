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

const OY_UZ = 'Yanvar Fevral Mart Aprel May Iyun Iyul Avgust Sentabr Oktabr Noyabr Dekabr'.split(' '), OY_RU = 'январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь'.split(' ');

const uz = {
  kod: 'uz', va: 'va', pul: (n, p) => p === 'usd' ? dollar(n) : raqam(n) + " so'm", nomi: k => Object.hasOwn(KAT, k) ? KAT[k][0] : 'Boshqa',
  nega: "Kecha cho'ntakda 200 ming bor edi, bugun 40 ming. Qolgani nimaga ketdi? 🤔\n\nMen shuni eslab qolaman:\n📊 pul nimaga ketganini ko'rsataman\n🤝 kim sizga qarz ekanini eslataman\n🔴 limit qo'ysangiz, oshib ketishidan oldin ogohlantiraman\n\nBoshlash oson, hozir yozib ko'ring: obed 35 ming",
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
/yakun – oy yakuni va rasmi
/maqsad – maqsad uchun pul yig'ish
/oila – oilaviy umumiy hisob
/limit – kunlik va oylik limit
/takror – har oygi to'lovlar
/firib – firibgardan himoya
/qarz – qarzlar ro'yxati
/excel – yozuvlarni Excel qilib olish
/eslatma – kechki eslatma
/til – tilni almashtirish 🇺🇿 🇷🇺
/dost – do'st taklif qilish
/aloqa – savol yoki muammo yozish
/shartlar – shartlar va maxfiylik
/ochirish – boshidan boshlash yoki hammasini o'chirish`,
  salom: ism => `👋 Salom${ism ? ', ' + ism : ''}! Men Cho'ntakman, pulingiz qayerga ketayotganini yozib boraman.`,
  tilOk: "O'zbekcha yozaveraman. Masalan: obed 35 ming",
  balans: 'Balans', togrimi: "To'g'rimi?", tayyor: "🎉 Hammasi tayyor! Endi har bir chiqim yoki kirimni shu yerga yozib yuboring:\n\n✍️ obed 35 ming\n✍️ oylik tushdi 6 mln\n🎙 yoki ovozda ayting\n\nBirinchisini hozir yozib ko'ring 👇", keyin: 'Mayli, keyin /balans orqali yozsangiz bo\'ladi.',
  balansSor: "💰 Hozir qancha pulingiz bor? Naqd va kartadagisini qo'shib yozing, masalan: 2 mln",
  balansBir: b => `Hisobingizda ${b} ko'rinyapti, lekin boshida qancha pulingiz borligini bilmayman.`,
  balansKichik: n => `${n} so'mmi yoki ${n} mingmi? Aniq qilib yozing, masalan: ${n || 500} ming`,
  maslahat: { 4: "💡 Kuniga qancha sarflashni belgilab qo'ying, qolganini har kuni o'zim hisoblayman. Shunday yozing: kunlik limit 100 ming", 1: "💡 Ovozda aytsangiz ham bo'ladi. Bir xabarda bir nechtasini yozish mumkin: non 8000, taksi 20 ming", 5: "💡 Qarzni ham yozib boraman: Olimga 500 ming qarz berdim, 15-yanvargacha", 7: "💡 Dollaringiz bo'lsa, alohida yuritaman. Shunday yozing: balans 100 dollar", 10: "💡 Pul nimaga ketganini ko'rish: /oy yoki ilovadagi Hisobot", 15: "💡 Ko'p sarflab qo'ymaslik uchun limit qo'ying: ovqatga limit 1 mln", 25: "💡 Har oygi to'lovlarni o'zim so'rab turaman: har oy 5-sanada ijara 2 mln", 35: "💡 Biror narsaga pul yig'yapsizmi? Shunday yozing: telefon uchun 5 mln yig'moqchiman", 45: '💡 Oilangiz bilan bitta hisobga yozsangiz ham bo\'ladi: /oila' },
  kurs: { bir: '1 dollar', mb: 'Markaziy bank kursi', zaxira: "Xalqaro bozor kursi (Markaziy bank hozir javob bermadi)", farq: "Bank va ayirboshlash shoxobchalarida biroz farq qiladi.", jami: "Hammasi so'mda", yoq: "Kursni hozir ololmadim. Birozdan keyin qayta urinib ko'ring." },
  ayir: { taklif: (k, s) => `Yoki bugungi kurs (${k}) bo'yicha ${s} deb yozaymi?`, sotildi: u => `${u} sotildi`, olindi: u => `${u} sotib olindi`, kurs: 'Kurs', som: "Necha so'mga ekanini ham yozing, shunda ikkala hisobingiz to'g'ri chiqadi. Masalan: 100 dollar sotdim 1 260 000 so'mga", xatoKurs: "Kurs g'alati chiqdi, hech narsa yozmadim. Summani tekshirib qayta yozing. Masalan: 100 dollar sotdim 1 260 000 so'mga" },
  maqsad: {
    sar: '🎯 Maqsadlar', nomsiz: "Jamg'arma", qoldi: s => `${s} qoldi`, toldi: "100%, yig'ib bo'ldingiz! 🎉", muddat: d => `Muddat: ${d}`, oyiga: s => `oyiga ${s} qo'ying`, qosh: "➕ Pul qo'yish", ol: '➖ Pul olish', yop: '✅ Yopish', shundan: "Shundan yig'ilgani",
    yoq: "🎯 Hali maqsad yo'q.\n\nNima uchun pul yig'moqchisiz? Shunday yozing:\n• telefon uchun 5 mln yig'moqchiman\n• mashinaga 10 000 dollar yig'moqchiman, 1-iyungacha\n\nQancha qolganini va oyiga qancha qo'yish kerakligini aytib turaman.",
    izoh: "Pul qo'yish: telefonga 200 ming qo'ydim", qoyildi: "🎯 Maqsad qo'yildi", muddatSor: 'Qachongacha yig\'moqchisiz? Tanlasangiz, oyiga qancha kerakligini aytaman.', qachon: "Qachongacha yig'amiz?", muddatlar: [['3 oy', 3], ['6 oy', 6], ['1 yil', 12], ['Muddatsiz', 0]],
    misol: g => `Pul qo'yganda shunday yozing: ${g.nom ? g.nom.toLowerCase() + ' uchun' : "jamg'armaga"} ${g.p ? '50 dollar' : '200 ming'} qo'ydim\nBu pul balansingizdan ayrilmaydi, faqat alohida belgilanadi.`,
    qoshSor: g => `Qancha qo'yasiz? Boshqa summa bo'lsa, yozing: ${g.nom ? g.nom.toLowerCase() + ' uchun' : "jamg'armaga"} ${g.p ? '75 dollar' : '350 ming'} qo'ydim`, olSor: 'Qancha oldingiz?', qaysi: "Qaysi maqsadga qo'yamiz?", topilmadi: 'Maqsad topilmadi', tabrik: "🎉 Tabriklayman, maqsadga yetdingiz! Sotib olgach, xarajatni odatdagidek yozing va maqsadni yoping.",
    summa: "Qancha yig'moqchi ekaningizni ham yozing. Masalan: telefon uchun 5 mln yig'moqchiman", qancha: "Qancha qo'yganingizni ham yozing. Masalan: telefonga 200 ming qo'ydim", bitta: 'Har bir maqsadni alohida xabarda yozing.',
    boshqaPul: (n, p) => p ? `${n} maqsadi dollarda. Dollarda yozing, masalan: 50 dollar` : `${n} maqsadi so'mda. So'mda yozing, masalan: 200 ming` },
  kursx: { qoy: "🔔 Kurs o'zgarsa ayt", qator: (s, y) => `${s}${y > 0 ? ' ga chiqsa' : ' ga tushsa'}`, qancha: k => `Hozir 1 dollar = ${k}. Qaysi kursda xabar beray?\nBoshqa son bo'lsa, shunday yozing: dollar 12 500 bo'lsa ayt`, son: "Qaysi kursda aytishimni raqam bilan yozing. Masalan: dollar 12 500 bo'lsa ayt",
    qoyildi: (s, y, k) => `🔔 Kelishdik! Markaziy bank kursi ${s} ga ${y > 0 ? 'chiqsa' : 'tushsa'}, bir marta xabar beraman. Hozir ${k}.\nKursni har kuni soat 12 dan keyin tekshiraman.`, hozirham: (k, y) => `Kurs hozirning o'zida ${k}, ya'ni siz aytganingizdan ${y > 0 ? 'past' : 'baland'} emas. Boshqa son yozing.`,
    yetdi: (s, y) => `🔔 Dollar ${s} ga ${y > 0 ? 'chiqdi' : 'tushdi'}!`, ochdi: "🔕 Kurs xabari o'chirildi.", kop: "Ko'pi bilan 10 ta kurs xabari qo'yish mumkin. Keraksizini /kurs dan o'chiring." },
  kanalimiz: 'Kanalimiz',
  tong: { salom: '☀️ Xayrli tong! Bugungi kurs', oxirgi: '☀️ Xayrli tong! Oxirgi e\'lon qilingan kurs', keskin: (s, f, p) => `⚡️ Dollar keskin ${f > 0 ? "ko'tarildi" : 'tushdi'}: bir kunda ${s} (${p}%)`, EUR: '💶 1 yevro', RUB: '🇷🇺 1 rubl', som: "so'm", sizda: (u, s) => `Sizdagi ${u} ≈ ${s}`,
    och: '🔕 Ertalabki kursni o\'chirish', yoq: '☀️ Har kuni soat 9 da kursni yubor', ochdi: '🔕 Ertalabki kurs xabari o\'chirildi. Kursni ko\'rish: /kurs', yondi: '☀️ Kelishdik! Kurs yangilangan har kuni ertalab soat 9 da yozaman.' },
  yakun: { sar: oy => `🏁 ${OY_UZ[+oy.slice(5) - 1]} yakuni`, kop: s => `oldingi oydan ${s} ko'p`, kam: s => `oldingi oydan ${s} kam 👏`, teng: 'oldingi oy bilan bir xil', rasm: '🖼 Chiroyli rasm qilish', ulash: "Do'stlaringizga ko'rsatish uchun rasm ham qilib beraman. Rasmda summalar yashirin, faqat foizlar ko'rinadi.",
    izoh: u => `📊 Mening oyim, Cho'ntak AI bilan. Siz ham sinab ko'ring 👇\n${u}` },
  oila: {
    sar: '👨‍👩‍👧 Oilaviy hisob', umumiy: 'Umumiy balans', sarfi: 'shu oy sarfladi', kirimi: 'kirim', oxirgi: 'Oxirgi xarajatlar', sobiq: 'Chiqib ketgan', qoldi: s => `${s} qoldi`, siz: 'Siz',
    pulQosh: "💰 Balansimni ham qo'shish", qoshilPul: "✅ Qo'shilish, pulimiz birga", qoshilPulsiz: "Faqat qo'shilish, pulim alohida", savolPul: s => `💰 Sizning balansingiz: ${s}. Uni ham umumiy balansga qo'shsangiz, hisobdagilar qancha pulingiz borligini ko'radi. Chiqsangiz, qolgan pulingiz o'zingizga qaytadi.`,
    pulSavol: s => `Balansingizdagi ${s} umumiy balansga qo'shilsinmi?\n\nHisobdagilar uni ko'radi. Chiqsangiz, qolgan pulingiz o'zingizga qaytadi.`, pulQoshdi: (i, s, j) => `💰 ${i} o'z balansini ham qo'shdi: ${s}. Umumiy balans: ${j}`, pulBirga: (s, j) => `💰 Sizning ${s} pulingiz qo'shildi. Umumiy balans: ${j}`,
    olibKetdi: s => `U bilan birga ${s} umumiy balansdan ayrildi.`, qaytdi: s => `Ulushingiz o'zingizga qaytdi: ${s}`, chaqir: "➕ Odam qo'shish", chiqar: i => `${i}ni chiqarish`, chiq: 'Hisobdan chiqish', izohEga: "Hamma shu hisobga yozadi va hamma yozuvni ko'radi.", izohAzo: "Hamma yozuvingiz shu umumiy hisobga tushadi. Chiqsangiz, o'zingizning oldingi hisobingizga qaytasiz.",
    yoq: "👨‍👩‍👧 Oilaviy hisob\n\nEr-xotin yoki oila bitta hisobga yozadi: balans, xarajat, qarz va maqsadlar umumiy bo'ladi. Kim nima yozganini ham ko'rasiz.\n\n⚠️ Qo'shilgan odam sizning hamma yozuvlaringizni, eskilarini ham, ko'radi va o'zgartira oladi. Faqat ishongan odamingizni qo'shing.",
    faqatEga: "Yangi odamni faqat hisob egasi qo'sha oladi.", tola: n => `Bitta hisobda ko'pi bilan ${n} kishi bo'ladi.`, yubor: '📤 Havolani yuborish', ulash: "👆 Birga hisob yuritamiz! Havolani bosib, Start ni bosing, keyin «Qo'shilish» ni tanlang.",
    havola: u => `Bu havolani faqat o'sha odamga yuboring:\n${u}\n\n• bir kishi uchun, 24 soat ishlaydi\n• yangi havola olsangiz, eskisi bekor bo'ladi\n• qo'shilgan odam hamma yozuvlaringizni ko'radi`,
    eskirgan: "Bu havola eskirgan yoki ishlatib bo'lingan. Yangisini so'rang: havola yuborgan odam botga /oila yozadi.", oziniki: "Bu sizning havolangiz. Uni oilangizdagi odamga yuboring.", allaqachon: 'Siz allaqachon shu hisobdasiz: /oila', boshqada: "Siz boshqa umumiy hisobdasiz yoki o'z hisobingizga odam qo'shgansiz. Avval /oila orqali undan chiqing yoki odamlarni chiqaring.",
    savol: i => `👨‍👩‍👧 ${i} sizni umumiy hisobga chaqirdi.\n\n• Bundan keyin yozganlaringiz umumiy hisobga tushadi, hisobdagilar uni ko'radi.\n• Siz ham ularning hamma yozuvlarini ko'rasiz.\n• O'zingizning oldingi yozuvlaringiz ko'rinmaydi va alohida saqlanadi. Chiqsangiz, ularga qaytasiz.`,
    qoshil: "✅ Qo'shilish", rad: "Yo'q", radOk: "Mayli, qo'shilmadingiz. O'zingizning hisobingiz o'zgarmadi.", yangiAzo: i => `🎉 ${i} umumiy hisobga qo'shildi! Endi birga yozasiz. Ko'rish: /oila`, qoshildi: i => `🎉 ${i} bilan umumiy hisobdasiz!\n\nOdatdagidek yozavering, masalan: obed 35 ming. Kim qancha sarflagani: /oila`,
    topilmadi: "Bu odam hisobda yo'q", chiqSavol: "Umumiy hisobdan chiqasizmi? U yerga yozganlaringiz o'sha yerda qoladi, siz esa o'zingizning oldingi hisobingizga qaytasiz.", chiqarSavol: i => `${i}ni umumiy hisobdan chiqaramizmi? Yozganlari hisobda qoladi, lekin u endi hisobni ko'rmaydi.`,
    chiqdi: i => `${i} endi umumiy hisobda emas.`, chiqarildingiz: "Siz endi umumiy hisobda emassiz. O'zingizning oldingi hisobingizga qaytdingiz: /balans", ozChiqdi: "Umumiy hisobdan chiqdingiz. O'zingizning hisobingizga qaytdingiz: /balans", yopildi: "Umumiy hisob egasi ma'lumotini o'chirdi. O'zingizning oldingi hisobingizga qaytdingiz: /balans",
    ochirEga: "⚠️ Hisobingiz umumiy: oiladagilar yozganlari ham o'chadi va ular bu hisobni yo'qotadi.", ochirAzo: "ℹ️ Umumiy hisobga yozganlaringiz o'chmaydi, ular hisob egasida qoladi. Siz hisobdan chiqasiz." },
  katSor: 'Qaysi kategoriya?', eslabQol: (i, k) => `Eslab qoldim: "${i}" endi ${k}`,
  birinchi: { taklif: '👋 Boshlash 5 soniya. Bugun nimaga pul ketdi?', ovqat: '🍽 Ovqat', transport: '🚕 Taksi', bozor: '🛒 Bozorlik', boshqa: '✍️ Boshqa narsa',
    qancha: k => `${k}: qancha ketdi?\n\nTugmani bosing yoki summani yozing, masalan: 35 ming`, yoz: '✍️ Nimaga va qancha ketganini yozing yoki ovozda ayting. Masalan: kiyim 200 ming', zor: "🎉 Zo'r, birinchi yozuvingiz tayyor!" },
  ketma: { kun: n => `🔥 ${n} kun ketma-ket yozyapsiz!`, uzilmasin: n => `🔥 ${n} kun ketma-ket yozdingiz, bugun uzilib qolmasin!\n\nBittagina yozuv yetadi. Masalan: obed 35 ming`,
    marra: n => `🏆 ${n} kun ketma-ket! ${n < 7 ? 'Zo\'r boshlanish, davom eting' : n < 30 ? 'Bu endi odatga aylanyapti' : 'Pulingiz endi haqiqiy nazoratda'} 🔥` },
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
    kunlik: 'Kunlik limit', almash: "✏️ O'zgartirish", kunAytaman: "Har kuni o'zim hisoblab boraman: har xarajatdan keyin bugun yana qancha sarflasangiz bo'lishini aytaman. Ertaga yana noldan boshlanadi.",
    kunQoldi: s => `📅 Bugun yana ${s} sarflasangiz bo'ladi`, kunOshdi: s => `🔴 Bugungi limitdan ${s} oshib ketdi`, kunTugadi: '🔴 Bugungi limit tugadi', kunKat: "Kunlik limit hamma chiqimga bitta bo'ladi. Masalan: kunlik limit 100 ming. Bitta narsaga oylik limit qo'ysangiz bo'ladi: ovqatga limit 1 mln",
    kunTaklif: o => `💡 Kuniga taxminan ${o.x} sarflasangiz, pulingiz oy oxirigacha yetadi.\n\n👛 Balans: ${o.s}${o.t ? `\n🔁 Shu oygi to'lovlar: −${o.t}` : ''}\n📅 Oy oxirigacha: ${o.n} kun`, kunQancha: "Kunlik limit qancha bo'lsin? Bir marta qo'yasiz, har kuni o'zim hisoblayman.\n\nTugmani bosing yoki yozing: kunlik limit 120 ming",
    kunYakun: (b, s, f, osh) => osh ? `🌙 Bugun ${b} sarfladingiz, limit ${s} edi. ${f} oshib ketdi.\n\nErtaga yangi kun, yana noldan boshlaymiz 💪` : `🌙 Bugun ${b} sarfladingiz, limit ${s} edi. ${f} tejab qoldingiz! 👏`,
    sar: '🎯 Limitlar', jami: 'Hamma chiqim', qoldi: s => `${s} qoldi`, oshdi: s => `${s} oshib ketdi`, qoyildi: "🎯 Limit qo'yildi", aytaman: '80 foizga yetganda ogohlantiraman.', ochdi: k => `🎯 Limit o'chirildi: ${k}`, topilmadi: k => `Bunday limit yo'q: ${k}`,
    yoq: "🎯 Hali limit yo'q.\n\nBir kunda yoki bir oyda qancha sarflashni belgilang, qolganini o'zim hisoblab, ogohlantirib turaman. Shunday yozing:\n• kunlik limit 100 ming\n• ovqatga limit 1 mln\n• oylik limit 5 mln", qaysi: 'Nimaga limit qo\'yamiz?', qancha: k => `${k}: bir oyga qancha?\nBoshqa summa bo'lsa, shunday yozing: ${k.toLowerCase()} limit 750 ming`,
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
  bosh: { savol: "🔄 Boshidan boshlash. Qaysi biri kerak?\n\n✏️ Faqat pulni to'g'rilash: yozuvlar joyida qoladi.\n🧹 Tozalash: kirim-chiqim yozuvlari ketadi, qarz, maqsad va limitlar qoladi.\n🗑 Hammasini o'chirish: hech narsa qolmaydi.",
    pul: "✏️ Faqat pulimni to'g'rilash", toza: '🧹 Kirim-chiqimni tozalash', hammasi: "🗑 Hammasini o'chirish", ha: '🧹 Ha, tozala', qaytar: '↩️ Qaytarish', bosh: "Tozalaydigan yozuv yo'q.",
    rost: n => `🧹 ${n} ta kirim-chiqim yozuvingiz tozalanadi, hisobotlar noldan boshlanadi.\n\nQarz, maqsad, limit va balansingiz qoladi. Avval nusxasini olmoqchi bo'lsangiz: /excel\n\nTozalaymi?`,
    boldi: (n, b) => `🧹 ${n} ta yozuv tozalandi.\n👛 ${b}\n\nAdashgan bo'lsangiz, 24 soat ichida qaytarib olasiz 👇`, qaytdi: (n, b) => `↩️ ${n} ta yozuv joyiga qaytdi.\n👛 ${b}`, kech: "24 soat o'tib ketdi, endi qaytarib bo'lmaydi.",
    oila: "Hisobingiz umumiy, unda oiladagilarning yozuvlari ham bor. Tozalash uchun avval /oila orqali umumiy hisobni to'xtating." },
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
  shart: { rozi: "Davom etsangiz, /shartlar ga rozisiz (bot egasi ismingiz va username'ingizni ko'radi)",
    yangi: "📄 Shartlar yangilandi: bot egasi endi kimlar qo'shilganini ko'radi, ya'ni Telegram'dagi ismingiz va username'ingizni. Yozuv va summalaringiz unga ko'rsatilmaydi.\n\nBotdan foydalanishda davom etsangiz, rozi bo'lasiz. Batafsil: /shartlar", och: "📄 To'liq o'qish",
    matn: "📄 Qisqacha:\n\n• Yozuvlaringiz sotilmaydi va reklamaga berilmaydi.\n• Bot egasi Telegram'dagi ismingizni ko'radi, summalaringiz unga ko'rsatilmaydi.\n• Bot bankingizga ulanmaydi, karta raqami va SMS kod so'ramaydi.\n• Hozir hammasi bepul.\n• Hamma ma'lumotingizni istalgan payt o'chirasiz: /ochirish\n• Savol yoki muammo bo'lsa: /aloqa" },
  aloqa: { sor: "Savolingiz yoki muammoni shu xabarga javob qilib yozing. Karta raqami, parol yoki SMS kod yozmang.", joy: 'Savolingiz…', ketdi: '✅ Xabaringiz bot egasiga yuborildi. Javobi shu yerga keladi.', yoq: 'Hozircha xabar yuborib bo\'lmadi. Keyinroq qayta urinib ko\'ring.',
    kop: n => `Bir kunda ${n} tagacha xabar yuborsa bo'ladi. Ertaga yozing.`, javob: 'Bot egasidan javob:' },
  buyruq: { bugun: 'Bugungi hisob', oy: 'Shu oy', hafta: 'Haftalik xulosa', yakun: 'Oy yakuni va rasmi', maqsad: "Maqsad uchun yig'ish", oila: 'Oilaviy hisob', limit: 'Kunlik va oylik limit', takror: "Har oygi to'lovlar", excel: 'Excel qilib olish', firib: 'Firibgardan himoya', balans: 'Hozirgi pulim', kurs: 'Dollar kursi', qarz: 'Qarzlar', eslatma: 'Kechki eslatma', dost: "Do'st taklif qilish", aloqa: 'Savol yoki muammo', shartlar: 'Shartlar va maxfiylik', til: 'Til / Язык', yordam: 'Qanday ishlatiladi', ochirish: "Boshidan boshlash, o'chirish" },
};
const ru = {
  kod: 'ru', va: 'и', pul: (n, p) => p === 'usd' ? dollar(n) : raqam(n) + ' сум', nomi: k => Object.hasOwn(RU_KAT, k) ? RU_KAT[k] : 'Другое',
  nega: 'Вчера в кармане было 200 тысяч, сегодня 40. Куда ушли остальные? 🤔\n\nЯ это запоминаю:\n📊 показываю, на что уходят деньги\n🤝 напоминаю, кто вам должен\n🔴 если поставите лимит, предупрежу заранее\n\nНачать легко, напишите прямо сейчас: обед 35 тысяч',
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
/yakun – итоги месяца и картинка
/maqsad – копить на цель
/oila – общий счёт для семьи
/limit – лимиты на день и месяц
/takror – ежемесячные платежи
/firib – защита от мошенников
/qarz – список долгов
/excel – выгрузить записи в Excel
/eslatma – вечернее напоминание
/til – сменить язык 🇺🇿 🇷🇺
/dost – пригласить друга
/aloqa – задать вопрос
/shartlar – условия и конфиденциальность
/ochirish – начать сначала или удалить всё`,
  salom: ism => `👋 Здравствуйте${ism ? ', ' + ism : ''}! Я Cho'ntak, записываю, куда уходят ваши деньги.`,
  tilOk: 'Буду писать по-русски. Например: обед 35 тысяч',
  balans: 'Баланс', togrimi: 'Всё верно?', tayyor: '🎉 Всё готово! Теперь отправляйте сюда каждый расход или доход:\n\n✍️ обед 35 тысяч\n✍️ пришла зарплата 6 млн\n🎙 или скажите голосом\n\nПопробуйте прямо сейчас 👇', keyin: 'Хорошо, указать можно позже: /balans',
  balansSor: '💰 Сколько у вас сейчас денег? Сложите наличные и карту и напишите, например: 2 млн',
  balansBir: b => `Сейчас на счету ${b}, но я не знаю, сколько денег у вас было вначале.`,
  balansKichik: n => `${n} сум или ${n} тысяч? Напишите точнее, например: ${n || 500} тысяч`,
  maslahat: { 4: '💡 Задайте, сколько тратить в день, и я буду считать остаток каждый день. Напишите так: лимит на день 100 тысяч', 1: '💡 Можно и голосом. В одном сообщении можно написать несколько трат: хлеб 8000, такси 20 тысяч', 5: '💡 Долги я тоже записываю: дал Олиму в долг 500 тысяч до 15 января', 7: '💡 Если есть доллары, веду их отдельно. Напишите: баланс 100 долларов', 10: '💡 Посмотреть, на что ушли деньги: /oy или «Отчёт» в приложении', 15: '💡 Чтобы не потратить лишнего, поставьте лимит: лимит на еду 1 млн', 25: '💡 О ежемесячных платежах спрошу сам: каждый месяц 5 числа аренда 2 млн', 35: '💡 Копите на что-то? Напишите: хочу накопить 5 млн на телефон', 45: '💡 Можно вести один счёт всей семьёй: /oila' },
  kurs: { bir: '1 доллар', mb: 'Курс Центрального банка', zaxira: 'Международный рыночный курс (Центробанк сейчас не ответил)', farq: 'В банках и обменниках курс немного отличается.', jami: 'Всего в сумах', yoq: 'Не удалось получить курс. Попробуйте чуть позже.' },
  ayir: { taklif: (k, s) => `Или записать по сегодняшнему курсу (${k}): ${s}?`, sotildi: u => `Продано ${u}`, olindi: u => `Куплено ${u}`, kurs: 'Курс', som: 'Напишите и сумму в сумах, чтобы оба счёта сошлись. Например: продал 100 долларов за 1 260 000 сум', xatoKurs: 'Курс получился странным, ничего не записал. Проверьте сумму и напишите ещё раз. Например: продал 100 долларов за 1 260 000 сум' },
  maqsad: {
    sar: '🎯 Цели', nomsiz: 'Накопления', qoldi: s => `осталось ${s}`, toldi: '100%, вы накопили! 🎉', muddat: d => `Срок: ${d}`, oyiga: s => `откладывайте ${s} в месяц`, qosh: '➕ Отложить', ol: '➖ Взять', yop: '✅ Закрыть', shundan: 'Из них отложено',
    yoq: '🎯 Целей пока нет.\n\nНа что хотите накопить? Напишите так:\n• хочу накопить 5 млн на телефон\n• коплю на машину 10 000 долларов до 1 июня\n\nПодскажу, сколько осталось и сколько откладывать в месяц.',
    izoh: 'Отложить деньги: отложил 200 тысяч на телефон', qoyildi: '🎯 Цель поставлена', muddatSor: 'К какому сроку хотите накопить? Выберите, и я посчитаю, сколько откладывать в месяц.', qachon: 'К какому сроку?', muddatlar: [['3 мес.', 3], ['6 мес.', 6], ['1 год', 12], ['Без срока', 0]],
    misol: g => `Когда откладываете, пишите так: отложил ${g.p ? '50 долларов' : '200 тысяч'} ${g.nom ? 'на ' + g.nom.toLowerCase() : 'в копилку'}\nЭти деньги не вычитаются из баланса, а только отмечаются отдельно.`,
    qoshSor: g => `Сколько отложить? Другую сумму напишите: отложил ${g.p ? '75 долларов' : '350 тысяч'} ${g.nom ? 'на ' + g.nom.toLowerCase() : 'в копилку'}`, olSor: 'Сколько взяли?', qaysi: 'На какую цель отложить?', topilmadi: 'Цель не найдена', tabrik: '🎉 Поздравляю, цель достигнута! После покупки запишите расход как обычно и закройте цель.',
    summa: 'Напишите и сумму. Например: хочу накопить 5 млн на телефон', qancha: 'Напишите, сколько отложили. Например: отложил 200 тысяч на телефон', bitta: 'Каждую цель пишите отдельным сообщением.',
    boshqaPul: (n, p) => p ? `Цель «${n}» в долларах. Напишите сумму в долларах, например: 50 долларов` : `Цель «${n}» в сумах. Напишите сумму в сумах, например: 200 тысяч` },
  kursx: { qoy: '🔔 Сообщить о курсе', qator: (s, y) => `${y > 0 ? 'выше' : 'ниже'} ${s}`, qancha: k => `Сейчас 1 доллар = ${k}. При каком курсе сообщить?\nДругое число напишите так: скажи когда доллар будет 12 500`, son: 'Напишите курс цифрами. Например: скажи когда доллар будет 12 500',
    qoyildi: (s, y, k) => `🔔 Договорились! Когда курс Центробанка ${y > 0 ? 'поднимется' : 'опустится'} до ${s}, сообщу один раз. Сейчас ${k}.\nПроверяю курс каждый день после 12:00.`, hozirham: (k, y) => `Курс уже сейчас ${k}, то есть не ${y > 0 ? 'ниже' : 'выше'} вашего числа. Напишите другое.`,
    yetdi: (s, y) => `🔔 Доллар ${y > 0 ? 'поднялся' : 'опустился'} до ${s}!`, ochdi: '🔕 Уведомление о курсе удалено.', kop: 'Можно поставить не больше 10 уведомлений. Лишние удалите в /kurs.' },
  kanalimiz: 'Наш канал',
  tong: { salom: '☀️ Доброе утро! Курс на сегодня', oxirgi: '☀️ Доброе утро! Последний курс', keskin: (s, f, p) => `⚡️ Доллар резко ${f > 0 ? 'вырос' : 'упал'}: за день на ${s} (${p}%)`, EUR: '💶 1 евро', RUB: '🇷🇺 1 рубль', som: 'сум', sizda: (u, s) => `Ваши ${u} ≈ ${s}`,
    och: '🔕 Отключить утренний курс', yoq: '☀️ Присылать курс каждый день в 9:00', ochdi: '🔕 Утренний курс отключён. Посмотреть: /kurs', yondi: '☀️ Договорились! Буду писать в 9 утра каждый день, когда курс обновился.' },
  yakun: { sar: oy => `🏁 Итоги: ${OY_RU[+oy.slice(5) - 1]}`, kop: s => `на ${s} больше, чем месяцем раньше`, kam: s => `на ${s} меньше, чем месяцем раньше 👏`, teng: 'столько же, сколько месяцем раньше', rasm: '🖼 Сделать картинку', ulash: 'Могу сделать картинку, чтобы показать друзьям. Суммы на ней скрыты, видны только проценты.',
    izoh: u => `📊 Мой месяц с Cho'ntak AI. Попробуйте и вы 👇\n${u}` },
  oila: {
    sar: '👨‍👩‍👧 Семейный счёт', umumiy: 'Общий баланс', sarfi: 'потрачено за месяц', kirimi: 'доход', oxirgi: 'Последние расходы', sobiq: 'Бывший участник', qoldi: s => `осталось ${s}`, siz: 'Вы',
    pulQosh: '💰 Добавить и мой баланс', qoshilPul: '✅ Присоединиться, деньги общие', qoshilPulsiz: 'Присоединиться, мои деньги отдельно', savolPul: s => `💰 Ваш баланс: ${s}. Если добавить его в общий, участники увидят, сколько у вас денег. Если выйдете, остаток ваших денег вернётся к вам.`,
    pulSavol: s => `Добавить ваш баланс ${s} в общий?\n\nУчастники его увидят. Если выйдете, остаток ваших денег вернётся к вам.`, pulQoshdi: (i, s, j) => `💰 ${i}: добавлен свой баланс, ${s}. Общий баланс: ${j}`, pulBirga: (s, j) => `💰 Ваши ${s} добавлены. Общий баланс: ${j}`,
    olibKetdi: s => `Из общего баланса вычтено: ${s}.`, qaytdi: s => `Ваша доля вернулась к вам: ${s}`, chaqir: '➕ Добавить человека', chiqar: i => `Убрать: ${i}`, chiq: 'Выйти из счёта', izohEga: 'Все пишут в этот счёт и видят все записи.', izohAzo: 'Все ваши записи попадают в этот общий счёт. Если выйдете, вернётесь к своему прежнему счёту.',
    yoq: '👨‍👩‍👧 Семейный счёт\n\nМуж и жена или вся семья пишут в один счёт: баланс, расходы, долги и цели общие. Видно, кто что записал.\n\n⚠️ Добавленный человек увидит и сможет менять все ваши записи, включая старые. Добавляйте только тех, кому доверяете.',
    faqatEga: 'Добавлять людей может только владелец счёта.', tola: n => `В одном счёте может быть не больше ${n} человек.`, yubor: '📤 Отправить ссылку', ulash: '👆 Давай вести счёт вместе! Открой ссылку, нажми Start, затем «Присоединиться».',
    havola: u => `Отправьте эту ссылку только нужному человеку:\n${u}\n\n• для одного человека, действует 24 часа\n• новая ссылка отменяет старую\n• этот человек увидит все ваши записи`,
    eskirgan: 'Ссылка устарела или уже использована. Попросите новую: отправивший её пишет боту /oila.', oziniki: 'Это ваша ссылка. Отправьте её члену семьи.', allaqachon: 'Вы уже в этом счёте: /oila', boshqada: 'Вы уже в другом общем счёте или добавили людей в свой. Сначала выйдите из него или уберите людей через /oila.',
    savol: i => `👨‍👩‍👧 ${i} приглашает вас в общий счёт.\n\n• Всё, что вы запишете, попадёт в общий счёт, и его участники это увидят.\n• Вы тоже увидите все их записи.\n• Ваши прежние записи им не видны и хранятся отдельно. Если выйдете, вернётесь к ним.`,
    qoshil: '✅ Присоединиться', rad: 'Нет', radOk: 'Хорошо, вы не присоединились. Ваш счёт не изменился.', yangiAzo: i => `🎉 ${i} теперь в общем счёте! Теперь пишете вместе. Посмотреть: /oila`, qoshildi: i => `🎉 Вы в общем счёте (${i})!\n\nПишите как обычно, например: обед 35 тысяч. Кто сколько потратил: /oila`,
    topilmadi: 'Этого человека нет в счёте', chiqSavol: 'Выйти из общего счёта? Ваши записи останутся там, а вы вернётесь к своему прежнему счёту.', chiqarSavol: i => `Убрать из общего счёта: ${i}? Записи этого человека останутся, но счёт он больше не увидит.`,
    chiqdi: i => `${i} больше не в общем счёте.`, chiqarildingiz: 'Вы больше не в общем счёте. Вы вернулись к своему прежнему счёту: /balans', ozChiqdi: 'Вы вышли из общего счёта и вернулись к своему: /balans', yopildi: 'Владелец общего счёта удалил свои данные. Вы вернулись к своему прежнему счёту: /balans',
    ochirEga: '⚠️ Ваш счёт общий: записи членов семьи тоже удалятся, и они потеряют этот счёт.', ochirAzo: 'ℹ️ Ваши записи в общем счёте не удалятся, они останутся у его владельца. Вы выйдете из счёта.' },
  katSor: 'Какая категория?', eslabQol: (i, k) => `Запомнил: «${i}» теперь ${k}`,
  birinchi: { taklif: '👋 Начать можно за 5 секунд. На что сегодня ушли деньги?', ovqat: '🍽 Еда', transport: '🚕 Такси', bozor: '🛒 Продукты', boshqa: '✍️ Другое',
    qancha: k => `${k}: сколько потратили?\n\nНажмите кнопку или напишите сумму, например: 35 тысяч`, yoz: '✍️ Напишите или скажите голосом, на что и сколько ушло. Например: одежда 200 тысяч', zor: '🎉 Отлично, первая запись готова!' },
  ketma: { kun: n => `🔥 Записываете подряд, дней: ${n}`, uzilmasin: n => `🔥 Вы записываете подряд, дней: ${n}. Не прерывайте серию сегодня!\n\nДостаточно одной записи. Например: обед 35 тысяч`,
    marra: n => `🏆 Дней подряд: ${n}! ${n < 7 ? 'Отличное начало, продолжайте' : n < 30 ? 'Это уже входит в привычку' : 'Ваши деньги под настоящим контролем'} 🔥` },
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
    kunlik: 'Лимит на день', almash: '✏️ Изменить', kunAytaman: 'Каждый день считаю сам: после каждой траты скажу, сколько ещё можно потратить сегодня. Завтра отсчёт начнётся заново.',
    kunQoldi: s => `📅 Сегодня можно потратить ещё ${s}`, kunOshdi: s => `🔴 Лимит на сегодня превышен на ${s}`, kunTugadi: '🔴 Лимит на сегодня исчерпан', kunKat: 'Дневной лимит один на все расходы. Например: лимит на день 100 тысяч. На одну категорию можно поставить лимит на месяц: лимит на еду 1 млн',
    kunTaklif: o => `💡 Если тратить примерно ${o.x} в день, денег хватит до конца месяца.\n\n👛 Баланс: ${o.s}${o.t ? `\n🔁 Платежи в этом месяце: −${o.t}` : ''}\n📅 До конца месяца дней: ${o.n}`, kunQancha: 'Какой лимит на день? Ставите один раз, дальше я считаю каждый день сам.\n\nНажмите кнопку или напишите: лимит на день 120 тысяч',
    kunYakun: (b, s, f, osh) => osh ? `🌙 Сегодня потрачено ${b} при лимите ${s}. Превышение ${f}.\n\nЗавтра новый день, начнём заново 💪` : `🌙 Сегодня потрачено ${b} при лимите ${s}. Сэкономлено ${f}! 👏`,
    sar: '🎯 Лимиты', jami: 'Все расходы', qoldi: s => `осталось ${s}`, oshdi: s => `превышение ${s}`, qoyildi: '🎯 Лимит установлен', aytaman: 'Предупрежу, когда потратите 80 процентов.', ochdi: k => `🎯 Лимит удалён: ${k}`, topilmadi: k => `Такого лимита нет: ${k}`,
    yoq: '🎯 Лимитов пока нет.\n\nУкажите, сколько готовы тратить в день или в месяц, и я предупрежу, когда сумма будет близко. Напишите так:\n• лимит на день 100 тысяч\n• лимит на еду 1 млн\n• общий лимит 5 млн', qaysi: 'На что поставить лимит?', qancha: k => `${k}: сколько на месяц?\nДругую сумму напишите так: лимит ${k.toLowerCase()} 750 тысяч`,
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
  bosh: { savol: '🔄 Начать сначала. Что нужно?\n\n✏️ Исправить только сумму: записи останутся.\n🧹 Очистить: доходы и расходы уйдут, долги, цели и лимиты останутся.\n🗑 Удалить всё: не останется ничего.',
    pul: '✏️ Исправить только сумму', toza: '🧹 Очистить доходы и расходы', hammasi: '🗑 Удалить всё', ha: '🧹 Да, очистить', qaytar: '↩️ Вернуть', bosh: 'Очищать нечего, записей нет.',
    rost: n => `🧹 Будет очищено записей: ${n}. Отчёты начнутся с нуля.\n\nДолги, цели, лимиты и баланс останутся. Если сначала нужна копия: /excel\n\nОчистить?`,
    boldi: (n, b) => `🧹 Очищено записей: ${n}.\n👛 ${b}\n\nЕсли ошиблись, вернуть можно в течение 24 часов 👇`, qaytdi: (n, b) => `↩️ Возвращено записей: ${n}.\n👛 ${b}`, kech: 'Прошло больше 24 часов, вернуть уже нельзя.',
    oila: 'Ваш счёт общий, в нём есть записи членов семьи. Чтобы очистить, сначала остановите общий счёт через /oila.' },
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
  shart: { rozi: 'Продолжая, вы принимаете /shartlar (владелец бота видит ваше имя и username)',
    yangi: '📄 Условия обновились: владелец бота теперь видит, кто присоединился, то есть ваше имя и username в Telegram. Записи и суммы ему не показываются.\n\nПродолжая пользоваться ботом, вы соглашаетесь. Подробнее: /shartlar', och: '📄 Читать полностью',
    matn: '📄 Коротко:\n\n• Ваши записи не продаются и не передаются для рекламы.\n• Владелец бота видит ваше имя в Telegram, суммы ему не показываются.\n• Бот не подключается к банку и не спрашивает номер карты и коды из SMS.\n• Сейчас всё бесплатно.\n• Все свои данные можно удалить в любой момент: /ochirish\n• Вопрос или проблема: /aloqa' },
  aloqa: { sor: 'Напишите вопрос или проблему ответом на это сообщение. Не пишите номер карты, пароли и коды из SMS.', joy: 'Ваш вопрос…', ketdi: '✅ Сообщение отправлено владельцу бота. Ответ придёт сюда.', yoq: 'Пока не удалось отправить сообщение. Попробуйте позже.',
    kop: n => `В день можно отправить до ${n} сообщений. Напишите завтра.`, javob: 'Ответ владельца бота:' },
  buyruq: { bugun: 'За сегодня', oy: 'За этот месяц', hafta: 'Итоги недели', yakun: 'Итоги месяца и картинка', maqsad: 'Копить на цель', oila: 'Семейный счёт', limit: 'Лимиты на день и месяц', takror: 'Ежемесячные платежи', excel: 'Выгрузить в Excel', firib: 'Защита от мошенников', balans: 'Сколько денег сейчас', kurs: 'Курс доллара', qarz: 'Долги', eslatma: 'Вечернее напоминание', dost: 'Пригласить друга', aloqa: 'Вопрос или проблема', shartlar: 'Условия и конфиденциальность', til: 'Til / Язык', yordam: 'Как пользоваться', ochirish: 'Начать сначала, удалить' },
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
