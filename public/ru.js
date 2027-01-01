// Ilovaning ruscha matnlari. TR("o'zbekcha") tanlangan tildagisini qaytaradi.
window.TIL = (() => { try { return localStorage.til === 'ru' ? 'ru' : 'uz'; } catch { return 'uz'; } })();
{
const RU = {
  "Ovqat": 'Еда', "Oziq-ovqat": 'Продукты', "Transport": 'Транспорт', "Uy va kommunal": 'Дом и коммунальные', "Aloqa va internet": 'Связь и интернет', "Salomatlik": 'Здоровье', "Kiyim": 'Одежда', "Ta'lim": 'Учёба',
  "Ko'ngilochar": 'Развлечения', "Go'zallik va sport": 'Красота и спорт', "Sovg'a va oila": 'Подарки и семья', "Qarz": 'Долг', "Oylik va ish haqi": 'Зарплата', "Savdo va foyda": 'Продажи и прибыль', "Boshqa kirim": 'Другой доход', "Boshqa": 'Другое',
  "Yanvar": 'Январь', "Fevral": 'Февраль', "Mart": 'Март', "Aprel": 'Апрель', "May": 'Май', "Iyun": 'Июнь', "Iyul": 'Июль', "Avgust": 'Август', "Sentabr": 'Сентябрь', "Oktabr": 'Октябрь', "Noyabr": 'Ноябрь', "Dekabr": 'Декабрь',
  "so'm": 'сум', "ming": 'тысяч', "obed 35 ming": 'обед 35 тысяч', "taksi 20 ming": 'такси 20 тысяч', "oylik tushdi 6 mln": 'пришла зарплата 6 млн', "non 8000, sut 14 ming": 'хлеб 8000, молоко 14 тысяч',
  "Profilni o'zgartirish": 'Изменить профиль', "Profilni sozlash": 'Настроить профиль', "Balans": 'Баланс', "Oylik kirim": 'Доход за месяц', "Oylik chiqim": 'Расход за месяц', "Oldingi oy": 'Прошлый месяц', "Keyingi oy": 'Следующий месяц',
  "Bu oyda hali yozuv yo'q. Pastga oddiy qilib yozing, masalan:": 'В этом месяце записей ещё нет. Напишите внизу простыми словами, например:', "Qidirish": 'Поиск', "Yozuvlardan qidirish": 'Поиск по записям', "Kirim yoki chiqim": 'Доход или расход',
  "Yozish": 'Записать', "Bo'limlar": 'Разделы', "Yozuvlar": 'Записи', "Hisobot": 'Отчёт', "Qarzlar": 'Долги', "Yozuvni tuzatish": 'Исправить запись', "Summa, so'm": 'Сумма, сум', "Summa, dollar": 'Сумма, доллары', "Valyuta": 'Валюта', "hammasi": 'всего', "So'm": 'Сумы', "Dollar": 'Доллары', "Valyuta ayirboshlash": 'Обмен валюты', "Izoh": 'Описание', "Turi": 'Тип', "Chiqim": 'Расход', "Kirim": 'Доход',
  "Kategoriya": 'Категория', "Sana": 'Дата', "O'chirish": 'Удалить', "Yopish": 'Закрыть', "Saqlash": 'Сохранить', "Profil": 'Профиль', "Rasm tanlash": 'Выбрать фото', "Rasmni olib tashlash": 'Убрать фото', "Ismingiz": 'Ваше имя', "Fon": 'Фон', "Qorong'i": 'Тёмный', "Oq": 'Светлый',
  "Til": 'Язык', "Mos yozuv topilmadi.": 'Ничего не найдено.', "Bugun": 'Сегодня', "Kecha": 'Вчера', "1% dan kam": 'меньше 1%', "Bu oyda yozuv yo'q. Yozuvlar bo'limida birinchi yozuvni qo'shing.": 'В этом месяце записей нет. Добавьте первую в разделе «Записи».',
  "Xarajatlar ulushi, pastdagi ro'yxatda raqamlari bor": 'Доли расходов, цифры в списке ниже', "Jami chiqim": 'Всего расход', "yozuvlari": 'записи', "Hammasini ko'rsatish": 'Показать все', "Nimaga ketdi": 'На что ушло', "Qayerdan keldi": 'Откуда пришло',
  "Saqlanmadi: joy to'lgan.": 'Не сохранено: место закончилось.', "Saqlanmadi. Internetni tekshirib, qayta urinib ko'ring.": 'Не сохранено. Проверьте интернет и попробуйте ещё раз.',
  "Summani topa olmadim. Masalan: obed 35 ming": 'Не нашёл сумму. Например: обед 35 тысяч', "So'm va dollarni tushunaman. Masalan: telefon 100 dollar": 'Понимаю сумы и доллары. Например: телефон 100 долларов', "Summa juda katta chiqdi, tekshirib qayta yozing.": 'Сумма слишком большая, проверьте и напишите ещё раз.',
  "Ma'lumotlar hali yuklanmadi, bir oz kutib qayta bosing.": 'Данные ещё загружаются, подождите немного и нажмите снова.', "Qaysi biri?": 'Что именно?', "Saqlanmoqda…": 'Сохраняю…', "ta yozuv saqlandi": 'записей сохранено', "Saqlandi": 'Сохранено', "Bekor qilish": 'Отменить',
  "O'chirildi": 'Удалено', "Qaytarildi": 'Восстановлено', "Qaytarish": 'Вернуть', "Summani faqat raqam bilan yozing, masalan 35000.": 'Введите сумму цифрами, например 35000.', "Sanani tanlang.": 'Выберите дату.', "Tuzatildi": 'Исправлено',
  "Eslab qoldim": 'Запомнил', "endi": 'теперь', "Tuzatildi, lekin so'zni eslab qololmadim.": 'Исправлено, но запомнить слово не удалось.', "Saqlanmadi. Qayta urinib ko'ring.": 'Не сохранено. Попробуйте ещё раз.', "Ism va rasm qo'yish": 'Добавить имя и фото',
  "Bu rasm ochilmadi. JPG yoki PNG rasm tanlang.": 'Не удалось открыть фото. Выберите JPG или PNG.', "Shartlar va maxfiylik": 'Условия и конфиденциальность', "Profil saqlandi": 'Профиль сохранён', "Ma'lumotlar hali yuklanmadi. Internetni tekshiring.": 'Данные ещё не загрузились. Проверьте интернет.',
  "Ma'lumotlar bazasi bilan aloqa uzildi. Sahifani qayta oching.": 'Связь с базой прервалась. Откройте страницу заново.', "Kirib bo'lmadi. Ilovani yopib, Telegramdagi botdan qayta oching.": 'Не удалось войти. Закройте приложение и откройте его снова из бота в Telegram.',
  "Yuklanmoqda…": 'Загрузка…', "muddati o'tgan": 'срок прошёл', "bugun": 'сегодня', "Muddatsiz": 'Без срока', "jami": 'всего', "Sizga qaytarishadi": 'Вам вернут', "Siz qaytarasiz": 'Вы вернёте', "Sizga qarz": 'Вам должны', "Sizning qarzingiz": 'Вы должны',
  "Ochiq qarz yo'q. Pastga shunday yozing: Olimga 500 ming qarz berdim, 15-yanvargacha": 'Открытых долгов нет. Напишите внизу: дал Олиму в долг 500 тысяч до 15 января', "Olimga 500 ming qarz berdim": 'дал Олиму в долг 500 тысяч',
  "Maqsad": 'Цели', "Jamg'arma": 'Накопления', "Yig'ib bo'ldingiz!": 'Вы накопили!', "Qoldi": 'Осталось', "Oyiga": 'В месяц', "muddat": 'срок', "Pul qo'yish": 'Отложить', "Pul olish": 'Взять', "Maqsad o'chirildi": 'Цель удалена', "Maqsad o'chirilsinmi? Balansingiz o'zgarmaydi.": 'Удалить цель? Баланс не изменится.',
  "Hali maqsad yo'q. Pastga shunday yozing: telefon uchun 5 mln yig'moqchiman": 'Целей пока нет. Напишите внизу: хочу накопить 5 млн на телефон', "telefon uchun 5 mln yig'moqchiman": 'хочу накопить 5 млн на телефон',
  "Oy rasmi": 'Картинка месяца', "Oy rasmini yasash": 'Сделать картинку месяца', "Oy xarajatlari rasmi": 'Картинка с расходами месяца', "Summalar ham ko'rinsin": 'Показать суммы', "Telegramga yuborish": 'Отправить в Telegram', "Yuborilmoqda…": 'Отправляю…', "Mening oyim": 'Мой месяц', "O'tgan oydan": 'К прошлому месяцу:', "ko'p": 'больше', "kam": 'меньше', "O'tgan oy bilan bir xil": 'Как в прошлом месяце', "Qolganlari": 'Остальное', "ta xarajat": 'расходов',
  "Rasm botga yuborildi. Uni do'stlaringizga ulashing.": 'Картинка отправлена в чат с ботом. Поделитесь ею с друзьями.', "Rasm yuborilmadi. Internetni tekshirib, qayta urinib ko'ring.": 'Картинка не отправлена. Проверьте интернет и попробуйте ещё раз.', "Bu oyda xarajat yo'q, rasm qiladigan narsa ham yo'q.": 'В этом месяце нет расходов, картинку делать не из чего.',
  "kun": 'дн.', "Ketma-ket yozgan kunlar": 'Дней подряд с записями', "Bugun ham yozing, uzilmasin": 'Запишите и сегодня', "Kunlik limit": 'Лимит на день', "Bugungi limitdan {s} oshib ketdi.": 'Лимит на сегодня превышен на {s}.', "Bugun yana {s} sarflasangiz bo'ladi.": 'Сегодня можно потратить ещё {s}.', "Kunlik limit qo'ying, har kuni o'zim hisoblayman. Pastga yozing: kunlik limit 100 ming": 'Поставьте лимит на день, остаток посчитаю сам. Напишите внизу: лимит на день 100 тысяч',
  "Kunlik limit qo'ying": "Поставьте лимит на день",
  "Pulni himoyalash": "Защита денег",
  "Tez yozish": "Быстрая запись",
  "Boshqa summa, so'm": "Другая сумма, сум",
  "Bugungi cho'ntakda oz qoldi, ehtiyot bo'ling.": "В сегодняшнем кармане осталось мало, осторожнее.",
  "Bugungi limitdan oshdi": "Лимит на сегодня превышен",
  "Bugun cho'ntakda qoldi": "Сегодня в кармане осталось",
  "＋ Kunlik limit qo'yish": "＋ Поставить лимит на день",
  "Taksi": "Такси",
  "Bozorlik": "Продукты",
  "Nimaga va qancha ketganini yozing: kiyim 200 ming": "Напишите, на что и сколько ушло: одежда 200 тысяч",
  "qancha ketdi?": "сколько потратили?",
  "Summani yozing yoki tugmani bosing.": "Напишите сумму или нажмите кнопку.",
  "To'liq yozing, masalan": "Напишите полностью, например",
  "Kuniga qancha sarflaysiz? Har kuni shu cho'ntakdan hisoblab boraman.": "Сколько тратить в день? Буду каждый день считать из этого кармана.",
  "Limit qo'yish": "Поставить лимит",
  "Tayyor! Endi bugungi xarajatingizni bosing 👆": "Готово! Теперь нажмите, на что потратили сегодня 👆",
  "O'tkazib yuborish": "Пропустить",
  "Bu yil nimaga pul yig'amiz?": "На что копим в этом году?",
  "qancha yig'amiz?": "сколько копим?",
  "Maqsad qo'yish": "Поставить цель",
  "Assalomu alaykum! Hozir qancha pulingiz bor? Taxminan bo'lsa ham bo'ladi.": "Здравствуйте! Сколько у вас сейчас денег? Можно примерно.",
  "Davom etish": "Продолжить",
  "Telefon": "Телефон",
  "Mashina": "Машина",
  "To'y": "Свадьба",
  "Uy": "Дом",
  "O'qish": "Учёба",
  "Umra": "Умра",
  "Rang va fon": 'Цвет и фон', "Yashil": 'Зелёный', "Moviy": 'Синий', "Binafsha": 'Фиолетовый', "Pushti": 'Розовый', "Olov": 'Огонь', "Tun": 'Ночь', "Feruza": 'Бирюза', "Anor": 'Гранат', "Atlas": 'Атлас', "Registon": 'Регистан', "Xiva": 'Хива', "Buxoro": 'Бухара', "Go'ri Amir": 'Гур-Эмир', "Tayyor": 'Готово', "Oxirgi 7 kun": 'Последние 7 дней',
  "Assalomu alaykum! Men tangaman. Birinchi xarajatingizni pastga yozing.": 'Ассалому алейкум! Я Монетка. Запишите внизу первый расход.', "Bugun {s} sarfladingiz.": 'Сегодня вы потратили {s}.', "Bugun hali xarajat yozmadingiz. Esingizdan chiqmadimi?": 'Сегодня расходов ещё нет. Не забыли записать?', "Ehtiyot bo'ling! Bu oy chiqim kirimdan {s} ko'p.": 'Осторожно! В этом месяце расходы больше доходов на {s}.', "Bu oy kirimdan {s} yoningizda qoldi. Zo'r!": 'В этом месяце из доходов осталось {s}. Отлично!', "Bu oy eng ko'p shunga ketdi: {k}, {s}.": 'Больше всего в этом месяце ушло на: {k}, {s}.', "Bu oy kuniga o'rtacha {s} sarflayapsiz.": 'В этом месяце вы тратите в среднем {s} в день.',
  "Hammasi qaytdi": 'Всё вернули', "Hammasini to'ladim": 'Я всё вернул', "Qarzni o'chirish": 'Удалить долг', "Qarz o'chirildi": 'Долг удалён',
};
window.TR = s => TIL === 'ru' && Object.hasOwn(RU, s) ? RU[s] : s;
window.TR_YOQ = [];
if (TIL === 'ru') {
  document.documentElement.lang = 'ru';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode, t = n.nodeValue.trim();
    if (!t || n.parentElement.closest('script')) continue;
    if (Object.hasOwn(RU, t)) n.nodeValue = n.nodeValue.replace(t, () => RU[t]); else if (/[a-z]/i.test(t)) TR_YOQ.push(t);
  }
  for (const a of ['aria-label', 'placeholder']) document.querySelectorAll(`[${a}]`).forEach(e => e.setAttribute(a, TR(e.getAttribute(a))));
}
}
