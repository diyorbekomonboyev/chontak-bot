// Maqsad uchun yig'ish ("telefon uchun 5 mln yig'moqchiman") va kurs xabari ("dollar 12 500 bo'lsa ayt").
import Tahlil from '../public/tahlil.js';
import { muddat, farq } from './qarz.js';
import { M, kun } from './til.js';
const { tahlil, tozala, ruschami } = Tahlil;
const toza = s => s.replace(/[ʻʼ‘’`´]/g, "'").replace(/\s+/g, ' ').trim();
const B = '(?<!\\p{L})', O = "(?![\\p{L}'])", re = s => new RegExp(B + '(?:' + s + ')' + O, 'giu');
const UZ = {
  royxat: /^\/?maqsad(im|lar|larim)?[?.!]*$/i,
  yangi: re("yig'(?:moqchi(?:man|miz|edim)?|aman|amiz|ay|aylik|yapman|yapmiz|ishim kerak|ishimiz kerak)|jamg'ar(?:moqchi(?:man|miz)?|aman|amiz|ay|yapman|ishim kerak)|yangi maqsad|maqsad(?:im)?"),
  qosh: re("yig'dim|yig'dik|jamg'ardim|jamg'ardik|jamg'armaga|qo'ydim|qo'ydik|qo'yaman|qo'shdim|qo'shdik|qo'shaman|qo'sh|ajratdim|ajratdik|tashladim|tashladik|maqsadi(?:m)?ga|maqsadlar(?:im)?ga"),
  aniq: re("yig'dim|yig'dik|jamg'ardim|jamg'ardik|jamg'armaga|maqsadi(?:m)?ga"),
  soz: re("uchun|deb|pul|puli|pulni|men|biz|yana|kerak|olishga|olish|sotib|xohlayman|bugun"),
};
const RU = {
  royxat: /^(\/maqsad|мои цели|цели|цель)[?.!]*$/i,
  yangi: re('(?:хочу |нужно |надо |буду )?(?:накопить|копить|скопить|собрать)|накоплю|коплю|копим|новая цель|моя цель|цель'),
  qosh: re('отложила?|отложили|добавила?|добавили|накопила?|накопили|положила?|положили|в копилку'),
  aniq: re('отложила?|отложили|накопила?|накопили|в копилку'),
  soz: re('на|для|деньги|я|мы|ещё|еще|хочу|покупку|сегодня|копилку|цель'),
};
const soz = s => s.toLowerCase().replaceAll("'", '').match(/\p{L}{3,}/gu) || [];
const oxshash = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n >= 3 && n >= Math.min(a.length, b.length) - 1; };
const mosmi = (nom, s) => { const a = soz(nom); return a.length && a.some(x => s.some(y => oxshash(x, y))); };
/** null | {royxat} | {xato, son} | {tur:'yangi', nom, s, p, m} | {tur:'qosh', g: [maqsadlar], s, p}. ochiq - hozirgi maqsadlar */
export function maqsadTahlil(xom, bugun, ochiq, til) {
  const ru = ruschami(xom, til), L = ru ? RU : UZ, t = ru ? toza(xom) : toza(tozala(toza(xom))), bor = r => t.search(r) >= 0;
  if (UZ.royxat.test(t) || RU.royxat.test(t)) return { royxat: true };
  const yangi = bor(L.yangi), qosh = bor(L.qosh);
  if (!yangi && !(qosh && (ochiq.length || bor(L.aniq)))) return null;
  const x = muddat(t.replace(/^\/maqsad/, ' '), bugun, ru);
  const q = x.matn.replace(L.yangi, ' ').replace(L.qosh, ' '), n = tahlil(q, til), y = n.yozuvlar?.[0];
  const qoldi = q.replace(L.soz, ' ');
  if (yangi) {
    if (n.xato) return n.xato === 'kichik' ? { xato: 'kichik', son: n.son } : { xato: 'summa' };
    if (n.yozuvlar.length > 1) return { xato: 'bitta' };
    let nom = nomi(qoldi, ru);
    return { tur: 'yangi', nom, s: y.summa, p: y.p || '', m: x.m || (x.d > bugun ? x.d : null) };
  }
  const s = soz(qoldi), g = ochiq.filter(o => mosmi(o.nom, s));
  if (!g.length && !bor(L.aniq)) return null;                  // oddiy gap: "gazga 50 ming qo'ydim"
  if (!ochiq.length) return /jamg'ar|копилк/i.test(t) ? { xato: 'yoq' } : null;
  if (n.xato) return n.xato === 'kichik' ? { xato: 'kichik', son: n.son } : { xato: 'qancha' };
  if (n.yozuvlar.length > 1) return null;
  return { tur: 'qosh', g: g.length ? g : ochiq, s: y.summa, p: y.p || '' };
}
// Summani olib tashlab, qolganidan qisqa nom yasaydi: "telefonga 5 mln" -> "Telefon"
const SUMMA = /\$?\s*\d[\d\s.,]*\s*(?:ming|min|mln|million|milliard|mlrd|тыс\p{L}*|млн|миллион\p{L}*|млрд|k(?!\p{L})|к(?!\p{L}))?\s*(?:so'm\p{L}*|сум\p{L}*|dollar\p{L}*|доллар\p{L}*|\$|usd)?/giu;
const SON_SOZ = re("bir|ikki|uch|to'rt|besh|olti|yetti|sakkiz|to'qqiz|o'n|yigirma|o'ttiz|qirq|ellik|oltmish|yetmish|sakson|to'qson|yuz|ming|million|mln|yarim|so'm|dollar|один|два|три|четыре|пять|шесть|семь|восемь|девять|десять|двадцать|тридцать|сорок|пятьдесят|сто|тысяч[аи]?|миллион(?:а|ов)?|сум(?:ов|а)?|доллар(?:ов|а)?");
function nomi(q, ru) {
  let s = q.replace(SUMMA, ' ').replace(SON_SOZ, ' ').replace(/[^\p{L}\d' -]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!ru) s = s.replace(/(\p{L}{3,})(?:ga|ka|qa)$/iu, '$1');
  s = s.slice(0, 40).trim();
  return s && s[0].toUpperCase() + s.slice(1);
}

const AYT = /(?<!\p{L})(ayt|aytgin|ayting|xabar|bildir|ogohlantir|eslat|скажи|скажите|сообщи|предупреди|напомни|напиши|дай знать)/iu;
const SHART = /(?<!\p{L})(bo'lsa|bolsa|bo'lganda|oshsa|osh(ib)? ketsa|chiqsa|yetsa|ko'tarilsa|qimmatla\p{L}*|tushsa|arzonla\p{L}*|pasaysa|будет|станет|выше|ниже|упад[её]т|опустится|поднимется|вырастет|дойд[её]т|достигнет)/iu;
/** null | {xato:'son'} | {s: so'm, y: 1 | -1 | 0}; y=0 - yo'nalishini hozirgi kursdan bilamiz */
export function kursXabarTahlil(xom, til) {
  const t = ruschami(xom, til) ? toza(xom) : toza(tozala(toza(xom)));
  if (!/dollar|kurs|\$|доллар|курс/i.test(t) || !AYT.test(t) || !SHART.test(t) || /qarz|долг/i.test(t)) return null;
  const son = [...t.matchAll(/(\d{1,2}(?:[.,]\d{1,3})?)\s*(?:ming|тыс\p{L}*)(?:\s*(\d{1,3})(?!\d))?|(\d{1,2}[ .,]?\d{3})(?:[.,]\d+)?(?!\d)/giu)].map(a => a[3] ? +a[3].replace(/\D/g, '') : Math.round(+a[1].replace(',', '.') * 1000) + +(a[2] || 0)).find(n => n >= 5000 && n <= 50000);
  if (!son) return { xato: 'son' };
  return { s: son, y: /oshsa|ketsa|chiqsa|ko'tarilsa|qimmat|выше|поднимется|вырастет/i.test(t) ? 1 : /tushsa|arzon|pasay|ниже|упад|опустится/i.test(t) ? -1 : 0 };
}

// --- baza --- Yig'ilgan pul balansdan ayrilmaydi: u hali odamning o'z puli, faqat alohida belgilanadi.
export const ENG_KOP_MAQSAD = 30;
const sanaYoz = d => d.split('-').reverse().join('.');
export const maqsadlar = async (env, odam, id) => (await env.DB.prepare(`SELECT g.*, COALESCE((SELECT SUM(q.s) FROM mqosh q WHERE q.odam=g.odam AND q.g=g.id AND q.o=0), 0) y FROM maqsad g WHERE g.odam=?1 AND ${id ? 'g.id=?2' : 'g.o=0'} ORDER BY g.v`).bind(...id ? [odam, id] : [odam]).all()).results;
/** Muddatgacha oyiga qancha qo'yish kerak; muddat yo'q, o'tgan yoki yig'ilgan bo'lsa 0 */
export function oyiga(g, b = kun()) {
  if (!g.m || g.m <= b || g.y >= g.s) return 0;
  const oy = Math.max(1, Math.round(farq(g.m, b) / 30.44)), yax = g.p ? 100 : 1000;
  return Math.min(g.s - g.y, Math.ceil((g.s - g.y) / oy / yax) * yax);
}
export const gNom = (m, g) => g.nom || m.maqsad.nomsiz;
export function maqsadQator(m, g) {
  const n = Math.floor(10 * Math.min(g.y, g.s) / g.s), x = m.maqsad, o = oyiga(g);
  return `🎯 ${gNom(m, g)}: ${m.pul(g.y, g.p)} / ${m.pul(g.s, g.p)}\n${'▓'.repeat(n)}${'░'.repeat(10 - n)} ${g.y >= g.s ? x.toldi : `${Math.floor(100 * g.y / g.s)}%, ${x.qoldi(m.pul(g.s - g.y, g.p))}`}` +
    (g.m && g.y < g.s ? `\n${x.muddat(sanaYoz(g.m))}${o ? `, ${x.oyiga(m.pul(o, g.p))}` : g.m <= kun() ? ` ⚠️` : ''}` : '');
}
export const maqsadTugma = (m, g) => ({ inline_keyboard: g.o ? [[{ text: m.t.qaytar, callback_data: 'gr:' + g.id }]] : [[{ text: m.maqsad.qosh, callback_data: 'gq:' + g.id }, { text: m.maqsad.ol, callback_data: 'gz:' + g.id }], [{ text: m.t.muddat, callback_data: 'gm:' + g.id }, { text: g.y >= g.s ? m.maqsad.yop : m.t.ochir, callback_data: 'go:' + g.id }]] });
export const maqsadRoyxat = (m, r) => !r.length ? { text: m.maqsad.yoq } : { text: `${m.maqsad.sar}\n\n${r.map(g => maqsadQator(m, g)).join('\n\n')}\n\n${m.maqsad.izoh}`, tugma: { inline_keyboard: r.map(g => [{ text: gNom(m, g), callback_data: 'gk:' + g.id }]) } };
const SUMMALAR = { '': [5e4, 1e5, 2e5, 5e5, 1e6, 2e6], usd: [1000, 2000, 5000, 1e4, 2e4, 5e4] };
export const summaTugma = (m, g, yon) => ({ inline_keyboard: [...[0, 3].map(i => SUMMALAR[g.p].slice(i, i + 3).map(s => ({ text: (yon < 0 ? '−' : '+') + m.pul(s, g.p), callback_data: `gq:${g.id}:${yon * s}` }))), [{ text: '← ' + m.t.orqaga, callback_data: 'gb:' + g.id }]] });
export const muddatTugma = (m, g) => ({ inline_keyboard: [m.maqsad.muddatlar.map(([text, n]) => ({ text, callback_data: `gm:${g.id}:${n}` })), [{ text: '← ' + m.t.orqaga, callback_data: 'gb:' + g.id }]] });
/** Pul qo'shadi (s<0 - oladi, yig'ilganidan ko'p emas). null - o'zgarmadi */
export async function maqsadQosh(m, env, odam, g, s, id, vaqt) {
  s = Math.max(s, -g.y);
  if (!s || g.y + s > 1e11) return null;
  const { meta } = await env.DB.prepare('INSERT OR IGNORE INTO mqosh(odam,id,g,s,v) VALUES(?,?,?,?,?)').bind(odam, id, g.id, s, vaqt).run();
  if (!meta.changes) return null;
  const y = { ...g, y: g.y + s };
  return { text: `${s > 0 ? '✅ +' : '✅ −'}${m.pul(Math.abs(s), g.p)}\n\n${maqsadQator(m, y)}${y.y >= y.s && g.y < g.s ? '\n\n' + m.maqsad.tabrik : ''}`, tugma: { inline_keyboard: [[{ text: m.t.bekor, callback_data: 'gu:' + id }, { text: gNom(m, g), callback_data: 'gk:' + g.id }]] } };
}
/** Maqsad haqidagi gap: javob, false (takror xabar) yoki null */
export async function maqsadGap(m, env, odam, matn, id, vaqt) {
  const ochiq = await maqsadlar(env, odam), n = maqsadTahlil(matn, kun(), ochiq, m.kod), x = m.maqsad;
  if (!n) return null;
  if (n.royxat) return maqsadRoyxat(m, ochiq);
  if (n.xato) return { text: n.xato === 'kichik' ? m.balansKichik(n.son) : x[n.xato] };
  if (n.tur === 'qosh') {
    const bir = n.g.filter(g => g.p === n.p);
    if (!bir.length) return { text: x.boshqaPul(gNom(m, n.g[0]), n.g[0].p) };
    if (bir.length > 1) return { text: x.qaysi, tugma: { inline_keyboard: bir.map(g => [{ text: gNom(m, g), callback_data: `gq:${g.id}:${n.s}` }]) } };
    return await maqsadQosh(m, env, odam, bir[0], n.s, id, vaqt) || false;
  }
  if (ochiq.length >= ENG_KOP_MAQSAD) return { text: m.tolgan };
  if (n.s > 1e11) return { text: m.xato.katta };
  const g = { id, nom: n.nom, s: n.s, p: n.p, m: n.m, y: 0 };
  if (!(await env.DB.prepare('INSERT OR IGNORE INTO maqsad(odam,id,nom,s,p,m,v) VALUES(?,?,?,?,?,?,?)').bind(odam, id, g.nom, g.s, g.p, g.m, vaqt).run()).meta.changes) return false;
  return { text: `${x.qoyildi}\n\n${maqsadQator(m, g)}\n\n${g.m ? '' : x.muddatSor + '\n'}${x.misol(g)}`, tugma: g.m ? maqsadTugma(m, g) : muddatTugma(m, g) };
}
