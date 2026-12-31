import { maqsadTahlil as T, kursXabarTahlil as K } from './src/maqsad.js';
let x = 0; const teng = (m, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { x++; console.log(m, JSON.stringify(a), JSON.stringify(b)); } };
const B = '2026-12-31', G = [{ id: 'a', nom: 'Telefon' }, { id: 'b', nom: 'Mashina' }], R = [{ id: 'a', nom: 'Телефон' }];
const y = (nom, s, p = '', m = null) => ({ tur: 'yangi', nom, s, p, m }), q = (g, s, p = '') => [g, s, p];
for (const [m, w, til = 'uz'] of [
  ["telefon uchun 5 mln yig'moqchiman", y('Telefon', 5e6)], ["Telefonga 5 mln yig‘moqchiman.", y('Telefon', 5e6)], ["yangi telefon uchun 5 million so'm yig'aman", y('Yangi telefon', 5e6)], ["mashinaga 10 000 dollar yig'moqchiman, 1-iyungacha", y('Mashina', 1e6, 'usd', '2027-06-01')],
  ["maqsad telefon 5 mln", y('Telefon', 5e6)], ['/maqsad telefon 5 mln', y('Telefon', 5e6)], ["Maqsad: to'y 50 mln", y("To'y", 5e7)], ["5 mln yig'moqchiman", y('', 5e6)], ["6 oyda ta'mirga 20 mln yig'ishim kerak", y("Ta'mir", 2e7, '', '2027-06-30')], ["телефон учун 5 млн йиғмоқчиман", y('Telefon', 5e6)],
  ["telefon uchun yig'moqchiman", { xato: 'summa' }], ["maqsad", { royxat: true }], ['maqsadlarim', { royxat: true }], ['/maqsad', { royxat: true }], ['цели', { royxat: true }, 'ru'],
  ['хочу накопить 5 млн на телефон', y('Телефон', 5e6), 'ru'], ['коплю на машину 10000 долларов до 1 июня', y('Машину', 1e6, 'usd', '2027-06-01'), 'ru'], ['цель отпуск 15 млн', y('Отпуск', 15e6), 'ru'],
]) teng(m, T(m, B, [], til), w);
for (const [m, w, g = G, til = 'uz'] of [["telefonga 200 ming qo'ydim", q('a', 2e5)], ["mashina uchun 100 dollar yig'dim", q('b', 1e4, 'usd')], ["telefon maqsadiga 300 ming", q('a', 3e5)], ["200 ming yig'dim", q('ab', 2e5)], ["jamg'armaga 200 ming", q('ab', 2e5)],
  ['отложил 200 тысяч на телефон', q('a', 2e5), R, 'ru'], ['отложила 100 тысяч', q('a', 1e5), R, 'ru']]) { const r = T(m, B, g, til); teng(m, r?.g ? [r.g.map(o => o.id).join(''), r.s, r.p] : r, w); }
for (const [m, g = G, til = 'uz'] of [["gazga 50 ming qo'ydim"], ['obed 35 ming'], ['telefon 100 ming'], ["axlat yig'imi 20 ming"], ["mebel yig'ish 200 ming"], ["mebel yig'dim 200 ming", []], ["telefonga 50 ming qo'ydim", []], ['положил на телефон 50 тысяч', [], 'ru'], ['обед 35 тысяч', R, 'ru'], ['Olimga 500 ming qarz berdim'], ["oylik tushdi 6 mln"]]) teng(m, T(m, B, g, til), null);
teng('yoq', T("jamg'armaga 200 ming", B, []), { xato: 'yoq' }); teng('qancha', T("telefonga pul yig'dim", B, G), { xato: 'qancha' });
for (const [m, w, til = 'uz'] of [["dollar 12 500 bo'lsa ayt", { s: 12500, y: 0 }], ["Dollar 12,5 ming bo'lsa, ayt.", { s: 12500, y: 0 }], ["kurs 13 mingdan oshsa xabar ber", { s: 13000, y: 1 }], ["1 dollar 12000 ga tushsa ayting", { s: 12000, y: -1 }], ["dollar 12 ming 500 bo'lsa ayt", { s: 12500, y: 0 }], ["доллар 12500 бўлса айт", { s: 12500, y: 0 }],
  ["dollar qimmatlasa ayt", { xato: 'son' }], ["dollar 100 bo'lsa ayt", { xato: 'son' }], ['скажи когда доллар будет 12500', { s: 12500, y: 0 }, 'ru'], ['сообщи если курс упадёт ниже 12 000', { s: 12000, y: -1 }, 'ru'], ['dollar kursi', null], ['telefon 100 dollar', null], ["Olim 100 dollar qarz bo'lsa eslat", null], ['aytgandek obed 35 ming', null]]) teng(m, K(m, til), w);
x ? process.exitCode = 1 : console.log("Maqsad va kurs xabari gaplari: hammasi to'g'ri");
