// Qarz haqidagi gapni tushunadi: kim, kimga, qancha, qachongacha.
// b: 'b' - sizga qarz (siz bergansiz), 'o' - sizning qarzingiz (siz olgansiz).
import Tahlil from '../public/tahlil.js';
const { tahlil, tozala, oddiylar } = Tahlil;

export const qoshKun = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 86400e3).toISOString().slice(0, 10);
export const farq = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400e3);
function qoshOy(d, n) {
  const [y, m, k] = d.split('-').map(Number), oxir = new Date(Date.UTC(y, m - 1 + n + 1, 0));
  oxir.setUTCDate(Math.min(k, oxir.getUTCDate()));
  return oxir.toISOString().slice(0, 10);
}
const sana = (y, m, k) => {
  const d = new Date(Date.UTC(y, m - 1, k));
  return d.getUTCMonth() === m - 1 && d.getUTCDate() === k ? d.toISOString().slice(0, 10) : null;
};

// --- muddat ---
const OYLAR = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sent[iy]?abr', 'okt[y]?abr', 'noyabr', 'dekabr'];
const HAFTA = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
const SON = { bir: 1, bitta: 1, ikki: 2, uch: 3, "to'rt": 4, besh: 5, olti: 6, yetti: 7, "o'n": 10, "o'n besh": 15, yigirma: 20 };
const re = s => new RegExp(`(?<![\\p{L}\\d'.,])${s}(?![\\p{L}\\d'])`, 'giu');
const QOSH = "(gacha|ga|dagi|da)?((?:\\s+kuni)?(?:gacha|da)?)";
const R = {
  oy: re(`(?:(\\d{4})[ -]*yil(?:ning|da)?\\s+)?(\\d{1,2})[ -]*(?:chi\\s+)?(${OYLAR.join('|')})${QOSH}`),
  raqam: /(?<![\p{L}\d'.,])(\d{1,2})[./](0[1-9]|1[0-2])(?:[./](\d{4}))?(?![.,/]?\d)(?!\s*(?:ming|min|mln|mil|mlrd|k(?!\p{L})))[ -]?(gacha|ga|da)?(?!\p{L})/giu,
  chislo: re(`(\\d{1,2})[ -]*(?:sana|chislo)${QOSH}`),
  yaqin: re('(ertaga|indinga|indin)(?:gacha|cha)?'),
  ichida: re(`(${Object.keys(SON).sort((a, b) => b.length - a.length).join('|')}|\\d{1,3})[ -]*(kun|hafta|oy|yil)(?:dan\\s+(?:keyin|so'ng)|ga|gacha|da|\\s+ichida|\\s+muddatga)`),
  kelasi: re('(?:kelasi|keyingi)\\s+(hafta|oy|yil)(?:gacha|da)?'),
  hafta: re(`(${HAFTA.join('|')})(?:gacha|da|\\s+kuni(?:gacha)?)`),
  oxiri: re('(?:shu\\s+)?(oy|yil)(?:ning)?\\s+oxiri(?:gacha|da)'),
};
function sanalar(matn, bugun) {
  const topildi = [], [by, bm] = bugun.split('-').map(Number);
  const ol = (r, f) => { matn = matn.replace(r, (...a) => { const x = f(a); if (!x) return a[0]; topildi.push(x); return ' '; }); };
  // yilsiz sana: "gacha" bo'lsa keyingisi, bo'lmasa bugunga eng yaqini
  const yilsiz = (m, k) => {
    const v = [by - 1, by, by + 1, by + 2].map(y => sana(y, m, k)).filter(Boolean);
    return v.length && { keyingi: v.find(d => d >= bugun), yaqin: v.reduce((a, d) => Math.abs(farq(d, bugun)) < Math.abs(farq(a, bugun)) ? d : a) };
  };
  const toliq = d => d && { keyingi: d, yaqin: d };
  ol(R.oy, a => { const m = OYLAR.findIndex(o => new RegExp(`^${o}$`, 'i').test(a[3])) + 1, x = a[1] ? toliq(sana(+a[1], m, +a[2])) : yilsiz(m, +a[2]); return x && { ...x, gacha: /gacha/i.test(a[4] + a[5]) }; });
  ol(R.raqam, a => { const x = a[3] ? toliq(sana(+a[3], +a[2], +a[1])) : yilsiz(+a[2], +a[1]); return x && { ...x, gacha: /gacha/i.test(a[4]) }; });
  ol(R.chislo, a => {
    const v = [-1, 0, 1, 2].map(i => sana(by, bm + i, +a[1]) || (bm + i < 1 ? sana(by - 1, 12, +a[1]) : bm + i > 12 ? sana(by + 1, bm + i - 12, +a[1]) : null)).filter(Boolean);
    return v.length && { keyingi: v.find(d => d >= bugun), yaqin: v.reduce((p, d) => Math.abs(farq(d, bugun)) < Math.abs(farq(p, bugun)) ? d : p), gacha: /gacha/i.test(a[2] + a[3]) };
  });
  const aniq = d => ({ keyingi: d, yaqin: d, gacha: true });
  const qosh = (n, b) => b === 'kun' ? qoshKun(bugun, n) : b === 'hafta' ? qoshKun(bugun, 7 * n) : qoshOy(bugun, b === 'yil' ? 12 * n : n);
  ol(R.oxiri, a => aniq(a[1].toLowerCase() === 'oy' ? qoshKun(qoshOy(bugun.slice(0, 8) + '01', 1), -1) : `${by}-12-31`));
  ol(R.ichida, a => aniq(qosh(SON[a[1].toLowerCase()] || +a[1], a[2].toLowerCase())));
  ol(R.kelasi, a => aniq(qosh(1, a[1].toLowerCase())));
  ol(R.yaqin, a => aniq(qoshKun(bugun, /^ertaga/i.test(a[1]) ? 1 : 2)));
  ol(R.hafta, a => { const n = (HAFTA.indexOf(a[1].toLowerCase()) - new Date(bugun + 'T00:00:00Z').getUTCDay() + 7) % 7; return aniq(qoshKun(bugun, n || 7)); });
  return [matn, topildi];
}
function muddat(matn, bugun) {
  const [qoldi, t] = sanalar(matn, bugun), kelajak = /qaytara(di|man)|(^|\s)bera(di|man)/i.test(matn);
  let m = [], d = [];
  for (const x of t) {
    if (x.gacha || kelajak && t.length === 1) m.push(x.keyingi);
    else (x.yaqin >= bugun ? m : d).push(x.yaqin);
  }
  return { matn: qoldi, m: m[0] || null, d: d[0] || null, kop: m.length > 1 || d.length > 1 };
}

// --- ism ---
const TOXTA = new Set(("kecha kechagi bugun bugungi men menga mendan menda meni mening u unga undan biz bizga bizdan pul puli pulni pulini pulimni som uchun va ham edi ekan bor yana keyin oldin ichida gacha " +
  "berdim berdi berdik bergandim bergandi berganman bergan beruvdim berishdi beradi beraman berib oldim oldi oldik olgandim olgandi olganman olgan olibman olib olishdi " +
  "toladim toladi tolab uzdim uzdi yopdim yopdi hammasini hammasi hamma toliq butunlay kredit nasiya bilan deb kerak boldi boldim turibdi muddat muddati muddatga uning jami summa kirim chiqim chi ga da dan shu bu oy oyda hali korsat korsatgin royxat royxati royxatini").split(' '));
const toxta = t => TOXTA.has(t) || /^(qarz|nasiya|qayta)/.test(t);
function ismOl(matn) {
  const soz = [...matn.matchAll(/\p{L}+(?:'\p{L}*)*/gu)].map(x => [x[0], x[0].toLowerCase().replaceAll("'", '')]);
  const kes = s => s.replace(/^(.{3,}?)(ning|dan|ga|(?<=k)ka|(?<=q)qa)$/i, '$1');
  const yig = i => { const r = []; for (; i >= 0 && r.length < 3 && !toxta(soz[i][1]); i--) r.unshift(soz[i][0]); return r; };
  let r = [], i = soz.findIndex(([s, t]) => !toxta(t) && kes(s) !== s);
  if (i >= 0) { r = yig(i); r.push(kes(r.pop())); }
  else {
    i = soz.findIndex(([, t]) => !toxta(t));
    if (i >= 0) for (; i < soz.length && r.length < 3 && !toxta(soz[i][1]); i++) r.push(soz[i][0]);
  }
  const s = r.join(' ').slice(0, 40).trim();
  return s && s[0].toUpperCase() + s.slice(1);
}
const kalit = s => oddiylar(tozala(s)).join(' ');
/** Ochiq qarzlardan shu ismdagilarini topadi; ikki xil odam mos kelsa, 'kop'. */
function top(ochiq, ism) {
  const k = kalit(ism), teng = ochiq.filter(q => kalit(q.ism) === k);
  if (teng.length || !k) return teng;
  const oxshash = ochiq.filter(q => { const a = kalit(q.ism); return a.startsWith(k + ' ') || k.startsWith(a + ' '); });
  return new Set(oxshash.map(q => kalit(q.ism))).size > 1 ? 'kop' : oxshash;
}

// --- kim kimga ---
const QARZMI = t => /^(qarz|nasiya)/.test(t);
function yon(tok) {
  const bor = (...w) => w.some(x => tok.includes(x)), qaytarib = bor('qaytarib', 'tolab');
  const egali = tok.some(t => /^(qarz|nasiya)(lar)?(i|im|ing|imiz)?ni$/.test(t));
  const berdim = bor('berdim', 'berdik', 'bergandim', 'berganman', 'beruvdim'), berdi = bor('berdi', 'bergandi', 'bergan', 'berishdi');
  const oldim = bor('oldim', 'oldik', 'olgandim', 'olganman', 'olibman'), oldi = bor('oldi', 'olgandi', 'olgan', 'olishdi');
  const q = b => ({ tur: 'qaytish', b }), y = (b, naqd) => ({ tur: 'yangi', b, naqd });
  if (bor('qaytardim', 'qaytardik', 'toladim', 'uzdim', 'yopdim') || (qaytarib || egali) && berdim) return q('o');
  if (bor('qaytardi', 'qaytarishdi', 'toladi', 'uzdi', 'yopdi') || (qaytarib || egali) && berdi) return q('b');
  if (egali && oldim || bor('qaytarib') && oldim) return q('b');
  if (egali && oldi) return q('o');
  const nasiya = bor('qarzga', 'nasiyaga');                       // tovar qarzga olingan: naqd pul kirmagan
  if (berdim) return y('b', !nasiya);
  if (oldim) return y('o', !nasiya);
  if (oldi) return y('b', !nasiya);
  if (berdi) return y('o', !nasiya);
  if (tok.some(t => /^(qarz(dor)?(man|miz)|qarzim|qarzimiz)$/.test(t))) return y('o', false);
  if (bor('menga', 'menda', 'mendan', 'qarzdor', 'qarzi')) return y('b', false);
  if (bor('men')) return y('o', false);
  return null;
}

/**
 * null - qarz haqida emas. {royxat} - ro'yxat so'ralgan. {xato, son} - tushunarsiz.
 * {amallar: [{tur: 'yangi'|'qaytish'|'muddat', b, ism, s, m, d, naqd, mos} | {tur: 'oddiy', y}]}
 */
export function qarzTahlil(xom, bugun, ochiq) {
  const t = tozala(xom), hammaTok = oddiylar(t), aytilgan = hammaTok.some(QARZMI);
  if (!aytilgan && !hammaTok.some(x => /^(qaytar|toladi|uzdi)/.test(x))) return null;
  const v = muddat(t, bugun), tok = oddiylar(v.matn), n = tahlil(v.matn);
  const d = kun => v.d || qoshKun(bugun, -kun);
  if (n.xato === 'summa_yoq') {
    const ism = ismOl(v.matn), y = yon(tok), mos = ism && top(ochiq, ism);
    if (!ism && !v.m && tok.some(QARZMI) && !y?.naqd && y?.tur !== 'qaytish') return { royxat: true };
    if (!aytilgan && !mos?.length) return null;
    if (tok.some(x => /^(yarmi|qismi|qisman|ozgina|ozroq)/.test(x))) return { xato: 'qancha' };
    if (y?.tur === 'qaytish') return ism ? { amallar: [{ ...y, ism, s: null, d: d(0), mos: top(ochiq.filter(q => q.b === y.b), ism) }] } : { xato: 'kim' };
    if (v.m && !v.kop && mos?.length) return mos === 'kop' ? { xato: 'kop', son: ism } : { amallar: [{ tur: 'muddat', ism, m: v.m, mos }] };
    return aytilgan ? { xato: y ? 'summa' : 'yon' } : null;
  }
  if (n.xato) return aytilgan ? { xato: n.xato, son: n.son } : null;
  if (v.kop) return { xato: 'sana' };
  const amallar = [];
  for (const y of n.yozuvlar) {
    const st = oddiylar(y.izoh), ism = ismOl(y.izoh), kop = n.yozuvlar.length > 1;
    const ozida = st.some(QARZMI);
    // bir nechta summali xabarda qarzga aloqasi yo'q bo'laklar oddiy yozuv bo'lib qoladi
    if (kop && !ozida && !(aytilgan && ism && /^boshqa/.test(y.kategoriya))) { amallar.push({ tur: 'oddiy', y }); continue; }
    const q = yon(st) || kop && yon(tok) || (/dan(\s|$)/i.test(y.izoh) ? { tur: 'yangi', b: 'o', naqd: true } : /(ga|ka|qa)(\s|$)/i.test(y.izoh) ? { tur: 'yangi', b: 'b', naqd: true } : null);
    if (!aytilgan) {
      const mos = q?.tur === 'qaytish' && ism && top(ochiq.filter(x => x.b === q.b), ism);
      if (!mos?.length) return null;
    }
    if (!q) return { xato: 'yon' };
    if (!ism) return { xato: 'kim' };
    amallar.push({ ...q, ism, s: y.summa, m: v.m, d: d(y.kun), y, ...(q.tur === 'qaytish' && { mos: top(ochiq.filter(x => x.b === q.b), ism) }) });
  }
  return amallar.every(a => a.tur === 'oddiy') ? null : { amallar };
}
