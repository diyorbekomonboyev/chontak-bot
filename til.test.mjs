// Ruscha gaplar sinovi
import Tahlil from './public/tahlil.js';
import { qarzTahlil } from './src/qarz.js';
const T = [
  ['обед 35 тысяч', 'chiqim', 35000, 'ovqat', 'Обед'], ['такси 20 тыс сум', 'chiqim', 20000, 'transport', 'Такси'], ['вчера продукты 1 млн 200 тысяч', 'chiqim', 12e5, 'bozor', 'Вчера продукты', 1],
  ['зарплата пришла 6 млн', 'kirim', 6e6, 'oylik', 'Зарплата пришла'], ['получил зарплату 6 миллионов', 'kirim', 6e6, 'oylik', 'Получил зарплату'], ['купил рубашку за 250 000', 'chiqim', 250000, 'kiyim', 'Купил рубашку'],
  ['груши 15к', 'chiqim', 15000, 'bozor', 'Груши'], ['заплатил за интернет двести тысяч', 'chiqim', 2e5, 'aloqa', 'Заплатил за интернет'], ['Кока-Кола 15 тысяч.', 'chiqim', 15000, 'bozor', 'Кока-Кола'],
  ['полтора миллиона аренда', 'chiqim', 15e5, 'uy', 'Аренда'], ['зубная паста 30 тысяч', 'chiqim', 30000, 'goza', 'Зубная паста'], ['позавчера аптека 80 тысяч', 'chiqim', 80000, 'salomatlik', 'Позавчера аптека', 2],
  ['подарок маме 300 тысяч', 'chiqim', 3e5, 'sovga', 'Подарок маме'], ['продал телефон 2 млн', 'kirim', 2e6, 'savdo', 'Продал телефон'], ['3 кг мяса 330 тысяч', 'chiqim', 33e4, 'bozor', '3 кг мяса'],
  ['на такси 20 тысяч', 'chiqim', 20000, 'transport', 'Такси'], ['ёлка 90 тысяч', 'chiqim', 90000, 'boshqa', 'Ёлка'], ['пол миллиона ремонт', 'chiqim', 5e5, 'uy', 'Ремонт'], ['кредит 1 млн', 'chiqim', 1e6, 'qarz', 'Кредит'],
  // o'zbekcha buzilmasin
  ['обед 35 минг', 'chiqim', 35000, 'ovqat', 'Obed'], ['кеча бозорлик 200 минг', 'chiqim', 2e5, 'bozor', 'Kecha bozorlik', 1], ['obed 35 ming', 'chiqim', 35000, 'ovqat', 'Obed'], ['taksi 20 ming', 'chiqim', 20000, 'transport', 'Taksi'],
];
let x = 0; const xato = (...a) => { x++; console.log(...a); };
for (const [m, ...k] of T) { const y = Tahlil.tahlil(m, 'ru').yozuvlar[0] || {}, r = [y.tur, y.summa, y.kategoriya, y.izoh, y.kun]; k[4] ??= 0; if (JSON.stringify(r) !== JSON.stringify(k)) xato(m, r, k); }
const kop = Tahlil.tahlil('обед 35 тысяч и такси 20 тысяч, хлеб 8000', 'ru').yozuvlar.map(y => [y.summa, y.kategoriya, y.izoh]);
if (JSON.stringify(kop) !== '[[35000,"ovqat","Обед"],[20000,"transport","Такси"],[8000,"bozor","Хлеб"]]') xato(kop);
for (const [m, k] of [['обед 35', 'kichik'], ['обед 10 долларов', 'valyuta'], ['привет', 'summa_yoq']]) if (Tahlil.tahlil(m, 'ru').xato !== k) xato(m, Tahlil.tahlil(m, 'ru'));
if (Tahlil.tahlil('обед 35 тысяч').yozuvlar[0].izoh !== 'Обед') xato('til tanlanmagan');
const O = [{ id: '1', b: 'b', ism: 'Олим' }, { id: '2', b: 'o', ism: 'Анвар' }, { id: '3', b: 'b', ism: 'Malika' }], B = '2026-12-30';
const Y = (b, ism, s, m = null, naqd = true) => ['yangi', b, ism, s, m, naqd], Q = (b, ism, s, id) => ['qaytish', b, ism, s, id];
const k = a => a.tur === 'oddiy' ? ['oddiy', a.y.summa, a.y.kategoriya] : a.tur === 'muddat' ? ['muddat', a.mos[0].id, a.m] : [a.tur, a.b, a.ism, a.s, ...(a.tur === 'yangi' ? [a.m, a.naqd] : [a.mos === 'kop' ? 'kop' : a.mos.map(x => x.id).join()])];
for (const [m, ...w] of [
  ['дал Олиму в долг 500 тысяч до 15 января', Y('b', 'Олим', 5e5, '2027-01-15')], ['Дал в долг Малике 200 тысяч на неделю', Y('b', 'Малика', 2e5, '2027-01-06')], ['одолжил Сергею 300 тысяч', Y('b', 'Сергей', 3e5)],
  ['взял в долг у Анвара 1 млн до 20.01.2027', Y('o', 'Анвар', 1e6, '2027-01-20')], ['занял у Марии 100 тысяч', Y('o', 'Мария', 1e5)], ['занял у Азизы 100 тысяч до конца месяца', Y('o', 'Азиза', 1e5, '2026-12-31')],
  ['Олим занял у меня 400 тысяч', Y('b', 'Олим', 4e5)], ['Малика взяла в долг 70 тысяч', Y('b', 'Малика', 7e4)], ['Дилшод дал мне в долг 90 тысяч, верну через 2 недели', Y('o', 'Дилшод', 9e4, '2027-01-13')],
  ['Олим должен мне 500 тысяч', Y('b', 'Олим', 5e5, null, false)], ['я должен Анвару 500 тысяч', Y('o', 'Анвар', 5e5, null, false)], ['Дал брату в долг 1.05 млн до пятницы', Y('b', 'Брат', 105e4, '2027-01-01')],
  ['5 декабря дал Олиму в долг 10 тысяч', Y('b', 'Олим', 1e4)], ['обед 35 тысяч, дал Олиму в долг 500 тысяч', ['oddiy', 35000, 'ovqat'], Y('b', 'Олим', 5e5)], ['дал в долг Олиму 500 тысяч, Анвару 200 тысяч', Y('b', 'Олим', 5e5), Y('b', 'Анвар', 2e5)],
  ['Олим вернул 200 тысяч', Q('b', 'Олим', 2e5, '1')], ['Олим вернул долг', Q('b', 'Олим', null, '1')], ['вернул Анвару 100 тысяч', Q('o', 'Анвар', 1e5, '2')], ['я вернул долг Анвару', Q('o', 'Анвар', null, '2')], ['Малика вернула мне 5 тысяч', Q('b', 'Малика', 5e3, '3')],
  ['Олим вернёт 20 января', ['muddat', '1', '2027-01-20']],
]) { const r = qarzTahlil(m, B, O, 'ru'), g = JSON.stringify(r?.amallar?.map(k)); if (g !== JSON.stringify(w)) xato(m, g || JSON.stringify(r), JSON.stringify(w)); }
for (const m of ['обед 35 тысяч', 'вернул товар 200 тысяч', 'Вали вернул 200 тысяч', 'кредит 1 млн', 'дал сыну 50 тысяч']) if (qarzTahlil(m, B, O, 'ru')) xato('ORTIQCHA', m, JSON.stringify(qarzTahlil(m, B, O, 'ru')));
for (const [m, w] of [['взял в долг 1 млн', 'kim'], ['дал Олиму в долг', 'summa'], ['долг Олим 500 тысяч', 'yon'], ['Олим вернул половину долга', 'qancha']]) if (qarzTahlil(m, B, O, 'ru')?.xato !== w) xato(m, JSON.stringify(qarzTahlil(m, B, O, 'ru')));
for (const m of ['долги', 'мои долги', 'покажи долги']) if (!qarzTahlil(m, B, O, 'ru')?.royxat) xato(m, JSON.stringify(qarzTahlil(m, B, O, 'ru')));
x ? process.exitCode = 1 : console.log("Ruscha gaplar: hammasi to'g'ri");
