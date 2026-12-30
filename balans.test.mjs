import { balansTahlil as B } from './src/balans.js';
let x = 0;
for (const [m, k, w, til = 'uz'] of [
  ['2 mln', 1, 2e6], ['2 000 000', 1, 2e6], ['menda 2 mln bor', 1, 2e6], ['naqd 500 ming, kartada 2 mln', 1, 25e5], ["Ikki million besh yuz ming so'm.", 1, 25e5], ['0', 1, 0], ["yo'q", 1, 0], ['500', 1, 'k500'], ['35', 1, 'k35'],
  ['hozir 2 mln 300 ming pulim bor', 1, 23e5], ['балансим 2 млн', 0, null], ['balans 2 mln', 0, 2e6], ['Balans: 0', 0, 0], ['2 mln', 0, null], ['balans', 0, null], ['menda 2 mln bor', 0, null],
  ['obed 35 ming', 1, null], ['obed 35', 1, null], ['oylik tushdi 6 mln', 1, null], ['kartoshka 20 ming', 1, null], ['Olimga 500 ming qarz berdim', 1, null], ['salom', 1, null], ['naqd 500 ming, obed 35 ming', 1, null],
  ['2 млн', 1, 2e6, 'ru'], ['у меня 2 млн', 1, 2e6, 'ru'], ['наличные 500 тысяч, на карте 2 млн', 1, 25e5, 'ru'], ['два миллиона сум есть', 1, 2e6, 'ru'], ['баланс 3 млн', 0, 3e6, 'ru'], ['нет', 1, 0, 'ru'], ['картошка 20 тысяч', 1, null, 'ru'], ['обед 35 тысяч', 1, null, 'ru'],
]) { const r = B(m, til, !!k), g = r && (r.kichik ? 'k' + r.kichik : r.s); if (g !== w) { x++; console.log(m, g, w); } }
x ? process.exitCode = 1 : console.log("Balans gaplari: hammasi to'g'ri");
