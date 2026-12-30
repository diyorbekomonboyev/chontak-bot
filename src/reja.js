// Oylik limit ("ovqatga limit 1 mln") va takroriy to'lov ("har oy 5-sanada ijara 2 mln") gaplarini tushunadi.
import Tahlil from '../public/tahlil.js';
const toza = s => s.replace(/[ʻʼ‘’`´]/g, "'").replace(/\s+/g, ' ').trim();
const sozlar = s => s.toLowerCase().replaceAll("'", '').replaceAll('ё', 'е').match(/\p{L}+/gu) || [];

// Kategoriya nomi bilan aytilsa (lug'atdagi so'zlardan oldin tekshiriladi)
const NOM = [['bozor', /^(oziq|продукт)/], ['ovqat', /^(ovqat|еда|еду|еды|питани)/], ['transport', /^(transport|транспорт)/], ['uy', /^(uy|uyga|kommunal\p{L}*|дом|коммунал\p{L}*)$/u], ['aloqa', /^(aloqa|internet|связь|связи|интернет)/],
  ['salomatlik', /^(salomat|sogliq|здоров)/], ['kiyim', /^(kiyim|одежд)/], ['talim', /^(talim|oqish|учеб)/], ['kongil', /^(kongil|развлеч)/], ['goza', /^(gozal|sport|красот|спорт)/], ['sovga', /^(sovga|oila|подар|семь)/], ['boshqa', /^(boshqa|друго|прочее)/]];
const JAMI = /^(oylik|oyiga|oyga|oy|bir|bu|shu|jami|umumiy|hamma|hammasiga|xarajat|xarajatlar|xarajatga|chiqim|chiqimga|uchun|qoy|qoying|menga|месяц|месячный|общий|всего|на|в|за|расход|расходы|все|поставь|установи|мне)$/;
/** null | {royxat} | {xato:'kat'|'summa'|'kichik', son} | {ochir:k} | {k, s}; k='jami' - hamma chiqimga */
export function limitTahlil(xom, til) {
  const t = toza(xom), LIMIT = /(?<!\p{L})(?:limit|лимит)\p{L}*/giu;
  if (!t.match(LIMIT)) return null;
  const q = t.replace(LIMIT, ' ').replace(/^[\s:/]+/, '').trim(), soz = sozlar(q);
  if (!soz.length && !/\d/.test(q)) return { royxat: true };
  let k = NOM.find(([, r]) => soz.some(x => r.test(x)))?.[0];
  const n = Tahlil.tahlil(q, til);
  if (soz.some(x => /^(ochir|olib|bekor|kerakmas|удал|убер|убр|отмен)/.test(x))) return { ochir: k || lugatdan(q, til) || 'jami' };
  if (n.xato === 'kichik') return { xato: 'kichik', son: n.son };
  if (n.xato || n.yozuvlar.length !== 1) return { xato: 'summa' };
  const y = n.yozuvlar[0];
  if (y.p) return { xato: 'dollar' };                         // limit faqat so'mda
  if (y.summa < 1000) return { xato: 'kichik', son: y.summa };
  if (!k && sozlar(y.izoh).every(x => JAMI.test(x))) k = 'jami';
  k ||= y.tur === 'chiqim' && !['boshqa', 'qarz'].includes(y.kategoriya) && y.kategoriya;
  return k ? { k, s: y.summa } : { xato: 'kat' };
}
const lugatdan = (q, til) => { const y = Tahlil.tahlil(q + (til === 'ru' ? ' 5 тысяч' : ' 5 ming'), til).yozuvlar[0]; return y && !['boshqa', 'boshqa_kirim', 'oylik', 'savdo', 'qarz'].includes(y.kategoriya) && y.kategoriya; };

const HAR_OY = /(?<!\p{L})(?:har\s+oy(?:ning|da|i)?|[ҳх]ар\s+ой(?:нинг|да)?|каждый\s+месяц|каждого\s+месяца|ежемесячно|каждое(?=\s+\d))(?!\p{L})/iu;
const KUN = /(?<![\p{L}\d.,])(\d{1,2})\s*-?\s*(?:го\s+)?(?:sana(?:si)?(?:da|ga)?|kun(?:i|ida)?|chislo(?:da|si|sida)?|сана(?:си)?(?:да)?|куни|числ[ао]|го)(?!\p{L})/iu;
/** null | {xato} | {kun: 1-31 | null, y: yozuv} */
export function takrorTahlil(xom, til) {
  const t = toza(xom);
  if (!HAR_OY.test(t)) return null;
  const a = t.match(KUN), kun = a ? +a[1] : null;
  if (a && !(kun >= 1 && kun <= 31)) return { xato: 'kun' };
  const n = Tahlil.tahlil(t.replace(HAR_OY, ' ').replace(KUN, ' ').replace(/\s+/g, ' ').trim(), til);
  if (n.xato) return { xato: n.xato, son: n.son };
  if (n.yozuvlar.length !== 1) return { xato: 'bitta' };
  return { kun, y: n.yozuvlar[0] };
}
/** oy ('2027-02') ichidagi to'lov kuni; 31 - qisqa oyda oxirgi kun */
export const oyKuni = (oy, k) => { const [y, m] = oy.split('-').map(Number), oxir = new Date(Date.UTC(y, m, 0)).getUTCDate(); return `${oy}-${String(Math.min(k, oxir)).padStart(2, '0')}`; };
export const keyingiOy = oy => { const [y, m] = oy.split('-').map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`; };
