# Cho'ntak

Kirim va chiqimni oddiy gapdan ("obed 35 ming") yozib boradigan Telegram bot va Mini App.
Odam botni ochishi bilan ro'yxatdan o'tadi. Har kim faqat o'z yozuvlarini ko'radi.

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
- `src/egasi.js`: egasi uchun statistika (faqat sonlar), do'st taklifi, savol-javob
- `public/shartlar.html`: foydalanish shartlari va maxfiylik (uz, ru)
- `public/`: ilova; `tahlil.js` gapni tushunadi
- `npm test`: serverni soxta Telegram bilan sinaydi
