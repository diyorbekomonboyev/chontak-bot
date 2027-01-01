# Cho'ntak

Kirim va chiqimni oddiy gapdan ("obed 35 ming") yozib boradigan Telegram bot va Mini App.
Odam botni ochishi bilan ro'yxatdan o'tadi. Har kim faqat o'z yozuvlarini ko'radi; o'zi rozi bo'lsa, oilasi bilan bitta hisob yuritadi.

## Ishga tushirish

1. Telegramda @BotFather ga `/newbot` yozib, bot oching va tokenni oling.
2. Cloudflare'da Workers & Pages bo'limida shu repozitoriyni ulang va Deploy ni bosing. D1 baza o'zi yaratiladi.
3. Worker sozlamalarida (Settings, Variables and Secrets) `BOT_TOKEN` nomli Secret qo'shing.
4. `...workers.dev` havolasini bir marta oching. Bot o'zi ulanadi.
5. Ovozli xabar uchun (ixtiyoriy) xuddi shu joyga `ELEVENLABS_API_KEY` nomli Secret qo'shing.
6. Statistika va savollar uchun (ixtiyoriy) `ADMIN_ID` nomli Secret qo'shing. Raqamni botga `/statistika` yozib bilib olasiz.

Token hech qachon repozitoriyga yozilmaydi.

## Tuzilishi

- `src/index.js`: server (bot, API, D1 baza)
- `src/qarz.js`: qarz haqidagi gapni tushunadi (kim, qancha, qachongacha); eslatma har kuni ertalab cron orqali ketadi
- `src/egasi.js`: egasi uchun statistika (faqat sonlar), kimlar qo'shilgani (/odamlar: ism va username), do'st taklifi, savol-javob
- `src/maqsad.js`: maqsad uchun yig'ish va kurs xabari
- `src/oila.js`: oilaviy umumiy hisob, har kimning ulushi
- `src/kurs.js`: Markaziy bank kursi, ertalabki kurs xabari
- `src/kanal.js`: Telegram kanalga post joylash (/kanal, /post, /post video, /post yangiyil, faqat egasi). Har kuni 12 da (Toshkent) navbatdagi post o'zi chiqadi: avval `YANGILIK`, keyin `POSTLAR`
- `src/hisob.js`: balans hisobi
- `public/maqsad.js`: Maqsad bo'limi va oy yakuni rasmi
- `public/shartlar.html`: foydalanish shartlari va maxfiylik (uz, ru)
- `public/`: ilova; `tahlil.js` gapni tushunadi
- `npm test`: serverni soxta Telegram bilan sinaydi
