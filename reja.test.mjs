import { limitTahlil as L, takrorTahlil as T, oyKuni, keyingiOy } from './src/reja.js';
import { excel } from './src/excel.js';
import { writeFileSync } from 'fs';
let x = 0; const teng = (m, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) { x++; console.log(m, JSON.stringify(a), JSON.stringify(b)); } };
const l = (k, s) => ({ k, s });
for (const [m, w, til = 'uz'] of [
  ['ovqatga limit 1 mln', l('ovqat', 1e6)], ['limit ovqat 1 mln', l('ovqat', 1e6)], ['Oziq-ovqatga oyiga 2 mln limit', l('bozor', 2e6)], ['oylik limit 5 mln', l('jami', 5e6)], ['limit 5 mln', l('jami', 5e6)], ['/limit 5 mln', l('jami', 5e6)], ["Limit qo'y transportga 500 ming", l('transport', 5e5)],
  ['taksiga limit 300 ming', l('transport', 3e5)], ["ko'ngilocharga limit 400 ming", l('kongil', 4e5)], ["ta'limga limit 1 mln", l('talim', 1e6)], ['uyga limit 3 mln', l('uy', 3e6)], ['kiyimga limit 1 million', l('kiyim', 1e6)], ['zzz limit 1 mln', { xato: 'kat' }],
  ['kunlik limit 100 ming', l('kun', 1e5)], ['Kuniga 100 ming limit', l('kun', 1e5)], ["/limit kuniga 150 ming", l('kun', 15e4)], ["limit qo'y kunlik 1 mln", l('kun', 1e6)], ['kunlik limit 100', { xato: 'kichik', son: 100 }], ['kunlik limit', { kun: true }], ["kunlik limitni o'chir", { ochir: 'kun' }], ['ovqatga kunlik limit 50 ming', { xato: 'kunKat' }], ['кунлик лимит 100 минг', l('kun', 1e5)],
  ["Bugun qancha sarflasam bo'ladi?", { kun: true }], ['bugun qancha sarfladim', null], ['лимит на день 100 тысяч', l('kun', 1e5), 'ru'], ['дневной лимит 100 тысяч', l('kun', 1e5), 'ru'], ['сколько можно потратить сегодня?', { kun: true }, 'ru'], ['удали лимит на день', { ochir: 'kun' }, 'ru'],
  ['limit', { royxat: true }], ['limitlarim', { royxat: true }], ['ovqatga limit', { xato: 'summa' }], ['ovqatga limit 500', { xato: 'kichik', son: 500 }], ['ovqatga limit 50', { xato: 'kichik', son: 50 }], ["ovqat limitini o'chir", { ochir: 'ovqat' }], ["limitni o'chir", { ochir: 'jami' }], ['taksi limitini bekor qil', { ochir: 'transport' }], ['obed 35 ming', null],
  ['лимит на еду 1 млн', l('ovqat', 1e6), 'ru'], ['Лимит на продукты 2 миллиона', l('bozor', 2e6), 'ru'], ['общий лимит 5 млн', l('jami', 5e6), 'ru'], ['лимит на месяц 5 млн', l('jami', 5e6), 'ru'], ['лимит на такси 300 тысяч', l('transport', 3e5), 'ru'], ['удали лимит на еду', { ochir: 'ovqat' }, 'ru'], ['лимиты', { royxat: true }, 'ru'],
]) teng(m, L(m, til), w);
for (const [m, w, til = 'uz'] of [
  ['har oy 5-sanada ijara 2 mln', [5, 'chiqim', 2e6, 'uy', 'Ijara']], ['Har oyning 10-kuni internet 150 ming', [10, 'chiqim', 15e4, 'aloqa', 'Internet']], ['har oy internet 150 ming', [null, 'chiqim', 15e4, 'aloqa', 'Internet']], ['ijara har oy 1 sanada 2 mln 500 ming', [1, 'chiqim', 25e5, 'uy', 'Ijara']],
  ['har oy 25 chislo kredit 1 mln', [25, 'chiqim', 1e6, 'qarz', 'Kredit']], ['har oy 1-sanada oylik 6 mln', [1, 'kirim', 6e6, 'oylik', 'Oylik']], ['har oy 5-sanada ijara 2 mln.', [5, 'chiqim', 2e6, 'uy', 'Ijara']],
  ['каждый месяц 5 числа аренда 2 млн', [5, 'chiqim', 2e6, 'uy', 'Аренда'], 'ru'], ['ежемесячно 10-го интернет 150 тысяч', [10, 'chiqim', 15e4, 'aloqa', 'Интернет'], 'ru'], ['каждое 25 число кредит 1 млн', [25, 'chiqim', 1e6, 'qarz', 'Кредит'], 'ru'],
]) { const r = T(m, til); teng(m, r?.y ? [r.kun, r.y.tur, r.y.summa, r.y.kategoriya, r.y.izoh] : r, w); }
for (const [m, w] of [['har oy ijara', 'summa_yoq'], ['har oy 40-sanada ijara 2 mln', 'kun'], ['har oy internet 150 ming, ijara 2 mln', 'bitta']]) teng(m, T(m)?.xato, w);
for (const m of ['oylik tushdi 6 mln', 'obed 35 ming']) teng(m, T(m), null);
teng('fevral', oyKuni('2027-02', 31), '2027-02-28'); teng('dekabr', keyingiOy('2026-12'), '2027-01');
if (process.env.XLSX) writeFileSync(process.env.XLSX, Buffer.from(await excel([{ nom: 'Yozuvlar', eni: [12, 14, 30], qatorlar: [['Sana', 'Summa', 'Izoh'], ['2026-12-30', 35000, "Obed & <go'sht> \u0001😀"], ['2026-12-31', 5, '=1+1']] }, { nom: 'Долги', eni: [10], qatorlar: [['Имя'], ['Олим']] }]).arrayBuffer()));
x ? process.exitCode = 1 : console.log("Limit va takroriy to'lov gaplari: hammasi to'g'ri");
