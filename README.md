# Cho'ntak

Kirim va chiqimni oddiy gapdan ("obed 35 ming") yozib boradigan Telegram bot va Mini App.
Odam botni ochishi bilan ro'yxatdan o'tadi. Har kim faqat o'z yozuvlarini ko'radi.

## Ishga tushirish

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/diyorbekomonboyev/chontak-bot)

1. Telegramda @BotFather ga `/newbot` yozib, bot oching va tokenni oling.
2. Deploy tugmasini bosing, Cloudflare'ga kiring va `BOT_TOKEN` maydoniga tokenni yozing.
3. Tayyor bo'lgach, chiqqan `...workers.dev` havolasini bir marta oching. Bot o'zi ulanadi.

Token hech qachon repozitoriyga yozilmaydi.

## Tuzilishi

- `src/index.js`: server (bot, API, D1 baza)
- `public/`: ilova; `tahlil.js` gapni tushunadi
- `npm test`: serverni soxta Telegram bilan sinaydi
