// Dollar gaplari sinovi (summa sentda)
import Tahlil from './public/tahlil.js';
import { qarzTahlil } from './src/qarz.js';
import { balansTahlil } from './src/balans.js';
import { limitTahlil, takrorTahlil } from './src/reja.js';
let x = 0; const teng = (m, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { x++; console.log(m, '\n  chiqdi  ', JSON.stringify(a), '\n  kutilgan', JSON.stringify(b)); } };
const Y = (m, til) => { const n = Tahlil.tahlil(m, til); return n.xato || n.yozuvlar.map(y => [y.tur, y.summa, y.p || '', y.kategoriya, y.izoh]); };
for (const [m, w, til = 'uz'] of [
  ['telefon 100 dollar', [['chiqim', 10000, 'usd', 'aloqa', 'Telefon']]], ['telefon $100', [['chiqim', 10000, 'usd', 'aloqa', 'Telefon']]], ['telefon 100$', [['chiqim', 10000, 'usd', 'aloqa', 'Telefon']]],
  ['ijara 1,500 dollar', [['chiqim', 150000, 'usd', 'uy', 'Ijara']]], ['netflix $9.99', [['chiqim', 999, 'usd', 'aloqa', 'Netflix']]], ['oylik tushdi 1 ming 200 dollar', [['kirim', 120000, 'usd', 'oylik', 'Oylik tushdi']]],
  ['oylik keldi 500 AQSH dollari', [['kirim', 50000, 'usd', 'oylik', 'Oylik keldi']]], ['taksi ellik dollar', [['chiqim', 5000, 'usd', 'transport', 'Taksi']]], ['ijara yuz ellik dollar', [['chiqim', 15000, 'usd', 'uy', 'Ijara']]],
  ['obed 35 ming, telefon 100 dollar', [['chiqim', 35000, '', 'ovqat', 'Obed'], ['chiqim', 10000, 'usd', 'aloqa', 'Telefon']]], ['телефон 100 доллар', [['chiqim', 10000, 'usd', 'aloqa', 'Telefon']]],
  ['ijara 2 ta dollar', [['chiqim', 200, 'usd', 'uy', 'Ijara']]], ['100 dollarga telefon sotdim', [['kirim', 10000, 'usd', 'savdo', 'Telefon sotdim']]],
  ['obed 10 evro', 'valyuta'], ['dollar kursi 12600', 'valyuta'], ['obed 35 ming', [['chiqim', 35000, '', 'ovqat', 'Obed']]], ["obed 35 ming so'm", [['chiqim', 35000, '', 'ovqat', 'Obed']]], ['obed 35', 'kichik'], ["non o'n ming", [['chiqim', 10000, '', 'bozor', 'Non']]],
  ['обед 10 долларов', [['chiqim', 1000, 'usd', 'ovqat', 'Обед']], 'ru'], ['аренда 300 баксов', [['chiqim', 30000, 'usd', 'uy', 'Аренда']], 'ru'], ['зарплата пришла тысяча долларов', [['kirim', 100000, 'usd', 'oylik', 'Зарплата пришла']], 'ru'],
  ['аренда сто пятьдесят долларов США', [['chiqim', 15000, 'usd', 'uy', 'Аренда']], 'ru'], ['обед 10 евро', 'valyuta', 'ru'], ['обед 35 тысяч', [['chiqim', 35000, '', 'ovqat', 'Обед']], 'ru'],
]) teng(m, Y(m, til), w);
for (const [m, w, til = 'uz'] of [
  ["100 dollar sotdim 1 260 000 so'mga", ['sotildi', 10000, 1260000, 0]], ['100 dollar sotdim 12600 dan', ['sotildi', 10000, 1260000, 0]], ['kecha 100 dollar sotib oldim 1 mln 270 mingga', ['olindi', 10000, 1270000, 1]],
  ['$50 almashtirdim kursi 12 650', ['sotildi', 5000, 632500, 0]], ['1 260 000 ni 100 dollarga almashtirdim', ['olindi', 10000, 1260000, 0]], ['1 mln 270 mingga 100 dollar oldim', ['olindi', 10000, 1270000, 0]],
  ['100 dollar sotdim', 'som'], ['100 dollar sotdim 5 mln 500 ming ga', 'kurs'], ['100 dollar oldim', null], ['100 dollarga telefon sotdim', null], ['taksi 20 ming, 100 dollar sotdim', null], ['telefon sotdim 1 mln', null], ['100 dollar', null],
  ['продал 100 долларов за 1 260 000', ['sotildi', 10000, 1260000, 0], 'ru'], ['купил 100 долларов по 12600', ['olindi', 10000, 1260000, 0], 'ru'], ['обменял 1 260 000 на 100 долларов', ['olindi', 10000, 1260000, 0], 'ru'], ['обменял 200 долларов по курсу 12600', ['sotildi', 20000, 2520000, 0], 'ru'], ['купил телефон за 100 долларов', null, 'ru'],
]) { const a = Tahlil.ayirbosh(m, til); teng(m, a && (a.xato || [a.yon, a.u, a.s, a.kun]), w); }
for (const [m, k, w, til = 'uz'] of [['2 mln, 100 dollar', 1, { s: 2e6, u: 10000 }], ['2 mln 100 dollar', 1, { s: 2e6, u: 10000 }], ['naqd 500 ming va 300 dollar bor', 1, { s: 5e5, u: 30000 }], ['balans 500 dollar', 0, { u: 50000 }], ['balans 0 dollar', 0, { u: 0 }], ['$100', 1, { u: 10000 }],
  ['100 dollar', 0, null], ['telefon 100 dollar', 1, null], ['2 mln', 1, { s: 2e6 }], ['2 млн и 100 долларов', 1, { s: 2e6, u: 10000 }, 'ru']]) teng(m, balansTahlil(m, til, !!k), w);
for (const [m, w, til = 'uz'] of [['kurs', {}], ['dollar kursi', {}], ['Dollar kursi qancha?', {}], ["bugun dollar necha so'm", {}], ["100 dollar necha so'm bo'ladi?", { u: 10000 }], ["$250 qancha so'm", { u: 25000 }], ["1 mln so'm necha dollar", { s: 1e6 }], ['bir dollar necha pul', { u: 100 }], ['доллар неча сўм', {}],
  ['kurs 100 ming', null], ['kurs 100 dollar', null], ['ingliz tili kursi 300 ming', null], ['100 dollar', null], ['Olim qancha qarz', null], ['obed 35 ming', null], ['qancha', null], ['qancha pulim bor', null],
  ['курс', {}, 'ru'], ['курс доллара', {}, 'ru'], ['сколько сум 100 долларов', { u: 10000 }, 'ru'], ['100 долларов в сумах', { u: 10000 }, 'ru'], ['сколько стоит доллар?', {}, 'ru'], ['курсы 300 тысяч', null, 'ru']]) teng(m, Tahlil.kursSorov(m, til), w);
const O = [{ id: '1', b: 'b', ism: 'Olim', p: 'usd' }], q = (m, til = 'uz') => qarzTahlil(m, '2026-12-30', O, til)?.amallar?.map(a => [a.tur, a.b, a.ism, a.s, a.p || '', a.m || null]);
for (const [m, w, til] of [['Olimga 100 dollar qarz berdim, 15-yanvargacha', ['yangi', 'b', 'Olim', 10000, 'usd', '2027-01-15']], ['Anvardan $500 qarz oldim', ['yangi', 'o', 'Anvar', 50000, 'usd', null]], ['Olim 50 dollar qaytardi', ['qaytish', 'b', 'Olim', 5000, 'usd', null]], ['Olimga 10.05 dollar qarz berdim', ['yangi', 'b', 'Olim', 1005, 'usd', null]],
  ['Olim menga 200 dollar qarzdor', ['yangi', 'b', 'Olim', 20000, 'usd', null]], ['Olimga 500 ming qarz berdim', ['yangi', 'b', 'Olim', 5e5, '', null]], ['дал Олиму в долг 100 долларов до 15 января', ['yangi', 'b', 'Олим', 10000, 'usd', '2027-01-15'], 'ru'], ['взял в долг у Анвара $300', ['yangi', 'o', 'Анвар', 30000, 'usd', null], 'ru']]) teng(m, q(m, til), [w]);
teng('limit', limitTahlil('ovqatga limit 100 dollar', 'uz'), { xato: 'dollar' });
const t = takrorTahlil('har oy 5-sanada ijara 300 dollar', 'uz'); teng('takror', [t.kun, t.y.summa, t.y.p, t.y.izoh], [5, 30000, 'usd', 'Ijara']);
x ? process.exitCode = 1 : console.log("Dollar gaplari: hammasi to'g'ri");
