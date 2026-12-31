// Qarz haqidagi gapni tushunadi: kim, kimga, qancha, qachongacha.
// b: 'b' - sizga qarz (siz bergansiz), 'o' - sizning qarzingiz (siz olgansiz).
import Tahlil from '../public/tahlil.js';
const { tahlil, tozala, oddiylar, ruschami, dollarla } = Tahlil;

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
  raqam: /(?<![\p{L}\d'.,])(\d{1,2})[./](0[1-9]|1[0-2])(?:[./](\d{4}))?(?![.,/]?\d)(?!\s*(?:ming|min|mln|mil|mlrd|k(?!\p{L})|\$|dol|usd))[ -]?(gacha|ga|da)?(?!\p{L})/giu,
  chislo: re(`(\\d{1,2})[ -]*(?:sana|chislo)${QOSH}`),
  yaqin: re('(ertaga|indinga|indin)(?:gacha|cha)?'),
  ichida: re(`(${Object.keys(SON).sort((a, b) => b.length - a.length).join('|')}|\\d{1,3})[ -]*(kun|hafta|oy|yil)(?:dan\\s+(?:keyin|so'ng)|ga|gacha|da|\\s+ichida|\\s+muddatga)`),
  kelasi: re('(?:kelasi|keyingi)\\s+(hafta|oy|yil)(?:gacha|da)?'),
  hafta: re(`(${HAFTA.join('|')})(?:gacha|da|\\s+kuni(?:gacha)?)`),
  oxiri: re('(?:shu\\s+)?(oy|yil)(?:ning)?\\s+oxiri(?:gacha|da)'),
};
const RU_OY = ['янв(?:аря|арь)?', 'феврал[яь]', 'марта?', 'апрел[яь]', 'ма[яй]', 'июн[яь]', 'июл[яь]', 'августа?', 'сентябр[яь]', 'октябр[яь]', 'ноябр[яь]', 'декабр[яь]'];
const RU_HAFTA = ['воскресен', 'понедельник', 'вторник', 'сред', 'четверг', 'пятниц', 'суббот'];
const RU_SON = { один: 1, одну: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, десять: 10 };
const RR = {
  oy: re(`(?:(до|к)\\s+)?(\\d{1,2})(?:[ -]*(?:го|е))?\\s+(${RU_OY.join('|')})(?:\\s+(20[2-4]\\d)(?!\\s*(?:сум|тыс))(?:\\s*(?:года|г\\.?))?)?`),
  raqam: /(?<![\p{L}\d'.,])(?:(до|к)\s+)?(\d{1,2})[./](0[1-9]|1[0-2])(?:[./](\d{4}))?(?![.,/]?\d)(?!\s*(?:тыс|млн|миллион|млрд|к(?!\p{L})|\$|дол|бакс|usd))/giu,
  chislo: re('(?:(до|к)\\s+)?(\\d{1,2})(?:[ -]*го)?\\s+числ[ау]'),
  yaqin: re('(?:до\\s+)?(завтра|послезавтра)'),
  ichida: re(`(?:через|на)\\s+(?:(${Object.keys(RU_SON).join('|')}|\\d{1,3})\\s+)?(день|дня|дней|недел[юиь]|месяц(?:а|ев)?|года?|лет)`),
  hafta: re(`(?:до|ко?|во?)\\s+(${RU_HAFTA.join('|')})(?:ь[яюе]|[ауыюе])?`),
  oxiri: re('(?:до|к|в)\\s+конц[ауе]\\s+(месяца|года)'),
};
function sanalar(matn, bugun, ru) {
  const topildi = [], [by, bm] = bugun.split('-').map(Number);
  const ol = (r, f) => { matn = matn.replace(r, (...a) => { const x = f(a); if (!x) return a[0]; topildi.push(x); return ' '; }); };
  // yilsiz sana: "gacha" bo'lsa keyingisi, bo'lmasa bugunga eng yaqini
  const yilsiz = (m, k) => {
    const v = [by - 1, by, by + 1, by + 2].map(y => sana(y, m, k)).filter(Boolean);
    return v.length && { keyingi: v.find(d => d >= bugun), yaqin: v.reduce((a, d) => Math.abs(farq(d, bugun)) < Math.abs(farq(a, bugun)) ? d : a) };
  };
  const toliq = d => d && { keyingi: d, yaqin: d };
  const aniq = d => ({ keyingi: d, yaqin: d, gacha: true });
  const qosh = (n, b) => b === 'kun' ? qoshKun(bugun, n) : b === 'hafta' ? qoshKun(bugun, 7 * n) : qoshOy(bugun, b === 'yil' ? 12 * n : n);
  const hafta = i => { const n = (i - new Date(bugun + 'T00:00:00Z').getUTCDay() + 7) % 7; return aniq(qoshKun(bugun, n || 7)); };
  const oxir = oy => aniq(oy ? qoshKun(qoshOy(bugun.slice(0, 8) + '01', 1), -1) : `${by}-12-31`);
  const chislo = k => {
    const v = [-1, 0, 1, 2].map(i => sana(by + Math.floor((bm + i - 1) / 12), (bm + i + 11) % 12 + 1, k)).filter(Boolean);
    return v.length && { keyingi: v.find(d => d >= bugun), yaqin: v.reduce((p, d) => Math.abs(farq(d, bugun)) < Math.abs(farq(p, bugun)) ? d : p) };
  };
  if (ru) {
    ol(RR.oy, a => { const m = RU_OY.findIndex(o => new RegExp(`^${o}$`, 'i').test(a[3])) + 1, x = a[4] ? toliq(sana(+a[4], m, +a[2])) : yilsiz(m, +a[2]); return x && { ...x, gacha: !!a[1] }; });
    ol(RR.raqam, a => { const x = a[4] ? toliq(sana(+a[4], +a[3], +a[2])) : yilsiz(+a[3], +a[2]); return x && { ...x, gacha: !!a[1] }; });
    ol(RR.chislo, a => { const x = chislo(+a[2]); return x && { ...x, gacha: !!a[1] }; });
    ol(RR.oxiri, a => oxir(/^м/i.test(a[1])));
    ol(RR.ichida, a => aniq(qosh(a[1] ? RU_SON[a[1].toLowerCase()] || +a[1] : 1, /^д/i.test(a[2]) ? 'kun' : /^н/i.test(a[2]) ? 'hafta' : /^м/i.test(a[2]) ? 'oy' : 'yil')));
    ol(RR.yaqin, a => aniq(qoshKun(bugun, /^з/i.test(a[1]) ? 1 : 2)));
    ol(RR.hafta, a => hafta(RU_HAFTA.indexOf(a[1].toLowerCase())));
    return [matn, topildi];
  }
  ol(R.oy, a => { const m = OYLAR.findIndex(o => new RegExp(`^${o}$`, 'i').test(a[3])) + 1, x = a[1] ? toliq(sana(+a[1], m, +a[2])) : yilsiz(m, +a[2]); return x && { ...x, gacha: /gacha/i.test(a[4] + a[5]) }; });
  ol(R.raqam, a => { const x = a[3] ? toliq(sana(+a[3], +a[2], +a[1])) : yilsiz(+a[2], +a[1]); return x && { ...x, gacha: /gacha/i.test(a[4]) }; });
  ol(R.chislo, a => { const x = chislo(+a[1]); return x && { ...x, gacha: /gacha/i.test(a[2] + a[3]) }; });
  ol(R.oxiri, a => oxir(a[1].toLowerCase() === 'oy'));
  ol(R.ichida, a => aniq(qosh(SON[a[1].toLowerCase()] || +a[1], a[2].toLowerCase())));
  ol(R.kelasi, a => aniq(qosh(1, a[1].toLowerCase())));
  ol(R.yaqin, a => aniq(qoshKun(bugun, /^ertaga/i.test(a[1]) ? 1 : 2)));
  ol(R.hafta, a => hafta(HAFTA.indexOf(a[1].toLowerCase())));
  return [matn, topildi];
}
export function muddat(matn, bugun, ru) {
  const [qoldi, t] = sanalar(matn, bugun, ru), kelajak = ru ? /верн[её]т|верну(?!л)|отда(ст|м)/i.test(matn) : /qaytara(di|man)|(^|\s)bera(di|man)/i.test(matn);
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
function uzIsm(matn) {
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
// Ruscha: "у Анвара", "Олиму", "Малике" -> Анвар, Олим, Малика
const RU_TOXTA = new Set(('вчера сегодня позавчера завтра я мне меня мной мой моя мои моего мы нам нас он она они ему ей его ее им у в на за и до к ко от из для с со по под через деньги денег деньгами сум сумма ' +
  'дал дала дали дает взял взяла взяли обратно назад весь все всю всё полностью часть есть был была было еще уже нет должен должна должны срок сроком покажи показать список какие кому кто сколько половину немного частично это наличными').split(' '));
const ruToxta = t => RU_TOXTA.has(t) || /^(долг|одолж|одалж|занял|заним|займ|взайм|верн|возвр|отда|погас|переда|перев)/.test(t);
const RU_NOTOGRI = { отцу: 'Отец', отца: 'Отец', матери: 'Мать', сестре: 'Сестра', сестры: 'Сестра', дяде: 'Дядя', дяди: 'Дядя', тете: 'Тётя', тети: 'Тётя' };
const jonalish = t => /[ую]$/.test(t) || /[^аеиоуыэюя]е$/.test(t);
function boshKelishik(s, dan) {
  const t = s.toLowerCase().replaceAll('ё', 'е');
  if (Object.hasOwn(RU_NOTOGRI, t)) return RU_NOTOGRI[t];
  if (t.length < 4 && !/[ую]$/.test(t)) return s;
  const unli = /[аеиоуыэюя].$/.test(t);
  // birinchi mos kelgan qoida ishlaydi
  const qoida = dan ? [[/ии$/i, 'ия'], [/ьи$/i, 'ья'], [/(?<=[гкхжшчщ])и$/i, 'а'], [/(?<=[бвдзлмнпрст])и$/i, 'я'], [/ы$/i, 'а'], [/я$/i, unli ? 'й' : 'ь'], [/а$/i, '']]
    : [[/ии$/i, 'ия'], ...jonalish(t) ? [[/ье$/i, 'ья'], [/е$/i, 'а'], [/у$/i, ''], [/ю$/i, unli ? 'й' : 'ь']] : []];
  const q = qoida.find(([x]) => x.test(s));
  return q ? s.replace(...q) : s;
}
function ruIsm(matn) {
  const soz = [...matn.matchAll(/\p{L}+/gu)].map(x => [x[0], x[0].toLowerCase().replaceAll('ё', 'е')]);
  const yig = i => { const r = []; for (; i < soz.length && r.length < 2 && !ruToxta(soz[i][1]); i++) r.push(soz[i]); return r; };
  let i = soz.findIndex(([, t], j) => t === 'у' && soz[j + 1] && !ruToxta(soz[j + 1][1])), dan = i >= 0;
  i = dan ? i + 1 : soz.findIndex(([, t]) => !ruToxta(t));
  const r = i < 0 ? [] : yig(i), dat = !dan && r.length > 0 && jonalish(r[0][1]);
  const s = r.map(([x]) => dan || dat ? boshKelishik(x, dan) : x).join(' ').slice(0, 40);
  return { ism: s && s[0].toUpperCase() + s.slice(1), dan, dat, joy: i };
}
function ruYon(matn, ism) {
  const tok = oddiylarRu(matn), bor = (...w) => w.some(x => tok.includes(x)), bosh = (...w) => tok.findIndex(t => w.some(x => t.startsWith(x)));
  const q = b => ({ tur: 'qaytish', b }), y = (b, naqd) => ({ tur: 'yangi', b, naqd });
  const qarzga = tok.some((t, i) => t === 'долг' && tok[i - 1] === 'в') || bosh('взаймы') >= 0, mendan = tok.some((t, i) => t === 'меня' && tok[i - 1] === 'у');
  const oldin = i => ism.joy >= 0 && ism.joy < i;                     // ism fe'ldan oldin: "Олим вернул"
  const v = bosh('вернул', 'отдал', 'погасил', 'возвратил');
  if (v >= 0 && !qarzga) return bor('мне') ? q('b') : bor('я') || ism.dat || ism.ism && !oldin(v) ? q('o') : q('b');
  const oldi = bosh('взял', 'занял', 'одолжил'), berdi = bosh('дал', 'отдал', 'передал', 'перевел');
  if (oldi >= 0) {
    if (mendan) return y('b', true);
    if (bor('мне') || ism.dan) return y('o', true);
    if (ism.dat) return y('b', true);
    if (bor('я')) return y(tok[oldi].startsWith('одолжил') ? 'b' : 'o', true);
    return tok[oldi].startsWith('одолжил') ? null : y(oldin(oldi) ? 'b' : 'o', true);
  }
  if (berdi >= 0) return y(bor('мне') ? 'o' : 'b', true);
  if (bor('должен', 'должна', 'должны')) return bor('мне', 'нам') ? y('b', false) : bor('я', 'мы') || ism.dat ? y('o', false) : y('b', false);
  if (qarzga && (ism.dat || ism.dan)) return y(ism.dan ? 'o' : 'b', true);
  if (bor('мой')) return y('o', false);
  return null;
}
const oddiylarRu = m => m.toLowerCase().replaceAll('ё', 'е').match(/\p{L}+|\d+/gu) || [];
// Solishtirish uchun: lotin va kirill, kelishik qo'shimchalari farq qilmasin (Олиму = Олим = Olim)
const kalit = s => oddiylar(tozala(s)).map(t => /[а-яё]/i.test(s) ? t.replace(/[aeiouy]+$/, '') || t : t).join(' ');
const yumshoq = s => kalit(s).split(' ').map(t => t.replace(/[aeiouy]+$/, '') || t).join(' ');
/** Ochiq qarzlardan shu ismdagilarini topadi; ikki xil odam mos kelsa, 'kop'. */
function top(ochiq, ism) {
  const k = kalit(ism);
  let teng = ochiq.filter(q => kalit(q.ism) === k);
  if (!teng.length && /[а-яё]/i.test(ism + ochiq.map(q => q.ism).join(''))) teng = ochiq.filter(q => yumshoq(q.ism) === yumshoq(ism));
  if (teng.length || !k) return new Set(teng.map(q => kalit(q.ism))).size > 1 ? 'kop' : teng;
  const oxshash = ochiq.filter(q => { const a = kalit(q.ism); return a.startsWith(k + ' ') || k.startsWith(a + ' '); });
  return new Set(oxshash.map(q => kalit(q.ism))).size > 1 ? 'kop' : oxshash;
}

// --- kim kimga ---
function uzYon(tok) {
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
export function qarzTahlil(xom, bugun, ochiq, til) {
  xom = dollarla(xom);
  const ru = ruschami(xom, til), t = ru ? xom.replace(/\s+/g, ' ').trim() : tozala(xom), tl = ru ? oddiylarRu : oddiylar;
  const QARZMI = ru ? x => /^(долг|должен|должна|должны|одолж|занял|взаймы|займ)/.test(x) : x => /^(qarz|nasiya)/.test(x);
  const ismOl = ru ? m => ruIsm(m).ism : uzIsm, yon = ru ? m => ruYon(m, ruIsm(m)) : m => uzYon(oddiylar(m));
  const hammaTok = tl(t), aytilgan = hammaTok.some(QARZMI);
  if (!aytilgan && !hammaTok.some(x => (ru ? /^(верн|отдал|отдас|погасил)/ : /^(qaytar|toladi|uzdi)/).test(x))) return null;
  const v = muddat(t, bugun, ru), tok = tl(v.matn), n = tahlil(v.matn, ru ? 'ru' : 'uz');
  const d = kun => v.d || qoshKun(bugun, -kun);
  if (n.xato === 'summa_yoq') {
    const ism = ismOl(v.matn), y = yon(v.matn), mos = ism && top(ochiq, ism);
    if (!ism && !v.m && tok.some(QARZMI) && !y?.naqd && y?.tur !== 'qaytish') return { royxat: true };
    if (!aytilgan && !mos?.length) return null;
    if (tok.some(x => /^(yarmi|qismi|qisman|ozgina|ozroq|половин|част|немного)/.test(x))) return { xato: 'qancha' };
    if (y?.tur === 'qaytish') return ism ? { amallar: [{ ...y, ism, s: null, d: d(0), mos: top(ochiq.filter(q => q.b === y.b), ism) }] } : { xato: 'kim' };
    if (v.m && !v.kop && mos?.length) return mos === 'kop' ? { xato: 'kop', son: ism } : { amallar: [{ tur: 'muddat', ism, m: v.m, mos }] };
    return aytilgan ? { xato: y ? 'summa' : 'yon' } : null;
  }
  if (n.xato) return aytilgan ? { xato: n.xato, son: n.son } : null;
  if (v.kop) return { xato: 'sana' };
  const amallar = [];
  for (const y of n.yozuvlar) {
    const kop = n.yozuvlar.length > 1, gap = y.izoh, st = tl(gap), ism = ismOl(gap);
    const ozida = st.some(QARZMI);
    // bir nechta summali xabarda qarzga aloqasi yo'q bo'laklar oddiy yozuv bo'lib qoladi
    if (kop && !ozida && !(aytilgan && ism && /^boshqa/.test(y.kategoriya))) { amallar.push({ tur: 'oddiy', y }); continue; }
    const q = yon(gap) || kop && yon(ru ? `${gap} ${tok.filter(x => ruToxta(x) && x !== 'у').join(' ')}` : v.matn) || (ru ? null : /dan(\s|$)/i.test(y.izoh) ? { tur: 'yangi', b: 'o', naqd: true } : /(ga|ka|qa)(\s|$)/i.test(y.izoh) ? { tur: 'yangi', b: 'b', naqd: true } : null);
    if (!aytilgan) {
      const mos = q?.tur === 'qaytish' && ism && top(ochiq.filter(x => x.b === q.b), ism);
      if (!mos?.length) return null;
    }
    if (!q) return { xato: 'yon' };
    if (!ism) return { xato: 'kim' };
    amallar.push({ ...q, ism, s: y.summa, ...y.p && { p: y.p }, m: v.m, d: d(y.kun), y, ...(q.tur === 'qaytish' && { mos: top(ochiq.filter(x => x.b === q.b), ism) }) });
  }
  return amallar.every(a => a.tur === 'oddiy') ? null : { amallar };
}
