// "Hozir qancha pulingiz bor?" degan savolga javobni tushunadi: "2 mln", "naqd 500 ming, kartada 2 mln", "у меня 3 млн".
import Tahlil from '../public/tahlil.js';
const SOZ = new RegExp('^(?:' + [
  'balans(?:im|imda)?|naqd|naqt|kart(?:a|am|amda|ada|alarda)|plastik(?:da|imda)?|bor|menda|men|hozir|hozircha|pul(?:im|lar|larim)?|chontagimda|uyda|yonimda|bank(?:da)?|hisobimda|jami|hammasi|taxminan|qoldi|qolgan|va|bilan|faqat|som',
  'баланс|нал|налич(?:ные|ными|кой|ка|ных)|карт(?:а|е|у|ах|ой)|есть|у|меня|сейчас|деньги|денег|примерно|всего|итого|банке|осталось|кошельке|руках|дома|на|и|в|около|сум|по|а|ещ[её]',
].join('|') + ')$');
const YOQ = /^(?:0|nol|yo'?q|pulim yo'?q|hech narsa|hech qancha|ноль|нет|нету|ничего|нет денег|денег нет)$/;
const sozlar = s => s.toLowerCase().replaceAll("'", '').match(/\p{L}+/gu) || [];
/** kutilyapti - savol berilgan. null: balans haqida emas; {s} yoki {kichik} */
export function balansTahlil(xom, til, kutilyapti) {
  const t = xom.replace(/[ʻʼ‘’`´]/g, "'").replace(/[\s.!]+$/, '').trim();
  const boshi = /^\/?(?:balans(?:im)?|баланс)(?!\p{L})[\s:=–-]*/iu, aytilgan = boshi.test(t), q = t.replace(boshi, '');
  if (!kutilyapti && !aytilgan || !q) return null;
  if (YOQ.test(q.toLowerCase())) return { s: 0 };
  const n = Tahlil.tahlil(q, til);
  if (n.xato === 'kichik') return sozlar(q).every(x => SOZ.test(x)) ? { kichik: n.son } : null;
  if (n.xato || !n.yozuvlar.every(y => sozlar(y.izoh).every(x => SOZ.test(x)))) return null;
  const s = n.yozuvlar.reduce((a, y) => a + y.summa, 0);
  if (s < 1000 && !/so'?m|сум/i.test(q)) return { kichik: s };
  return s <= 1e12 ? { s } : null;
}
