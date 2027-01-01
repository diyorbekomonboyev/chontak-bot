// Dollar kursi: avval Markaziy bank, u javob bermasa ochiq zaxira manba. So'rovda foydalanuvchi haqida hech narsa ketmaydi.
import { kun } from './til.js';
const YANGI = 3 * 3600e3, ESKI = 7 * 86400e3, QAYTA = 10 * 60e3;
const togri = k => Number.isFinite(k) && k >= 5000 && k <= 50000;
const ol = async url => { const r = await fetch(url, { signal: AbortSignal.timeout(3000) }); if (!r.ok) throw Error('kurs ' + r.status); return r.json(); };
async function yukla(env) {
  try {
    const [x] = await ol(env.KURS_API || 'https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/'), k = +x.Rate / (+x.Nominal || 1);
    if (x.Ccy === 'USD' && togri(k) && /^\d\d\.\d\d\.\d{4}$/.test(x.Date)) return { k, f: +x.Diff || 0, d: x.Date.split('.').reverse().join('-'), mb: 1 };
  } catch (e) { console.log('kurs MB', e.message); }
  try {
    const x = await ol(env.KURS_API2 || 'https://latest.currency-api.pages.dev/v1/currencies/usd.min.json'), k = +x.usd?.uzs;
    if (togri(k)) return { k, f: 0, d: /^\d{4}-\d\d-\d\d$/.test(x.date) ? x.date : kun(), mb: 0 };
  } catch (e) { console.log('kurs zaxira', e.message); }
  return null;
}
let urinish = 0;
/** {k: kurs, f: o'zgarish, d: sana, mb: Markaziy bankdanmi} yoki null. fon berilsa javobni kuttirmaydi, orqada yangilaydi */
export async function kursOl(env, fon) {
  const q = await env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='kurs'").first(), bor = q && JSON.parse(q.qiymat), yosh = bor ? Date.now() - bor.v : Infinity;
  const eski = yosh < ESKI ? bor : null;
  if (yosh < YANGI || Date.now() - urinish < QAYTA) return eski;
  urinish = Date.now();
  const ish = yukla(env).then(async y => {
    if (!y) return eski;
    urinish = 0;
    await env.DB.prepare("INSERT INTO tizim VALUES('kurs', ?) ON CONFLICT(kalit) DO UPDATE SET qiymat=excluded.qiymat").bind(JSON.stringify({ ...y, v: Date.now() })).run();
    return y;
  });
  if (fon) { fon(ish.catch(e => console.log('kurs', e.message))); return eski; }
  return ish;
}
export const somda = (u, k) => Math.round(u * k.k / 100);      // u - sent
export function kursMatn(m, k, s = {}) {
  const f = Math.round(k.f * 100) / 100, x = m.kurs;
  const hisob = s.u ? `${m.pul(s.u, 'usd')} ≈ ${m.pul(somda(s.u, k))}\n\n` : s.s ? `${m.pul(s.s)} ≈ ${m.pul(Math.round(s.s / k.k * 100), 'usd')}\n\n` : '';
  return `💱 ${hisob}${x.bir} = ${m.pul(Math.round(k.k))}${f ? ` (${f > 0 ? '▲' : '▼'} ${Math.abs(f)})` : ''}\n${k.mb ? x.mb : x.zaxira}, ${k.d.split('-').reverse().join('.')}\n\n${x.farq}`;
}

/** Yevro va rubl: kunlik xabar uchun, topilmasa xabar ularsiz ketadi. Kuniga bir marta olinadi */
export async function boshqaKurs(env, d) {
  const q = await env.DB.prepare("SELECT qiymat FROM tizim WHERE kalit='kurs2'").first(), bor = q && JSON.parse(q.qiymat);
  if (bor?.d === d) return bor.r;
  const asos = env.KURS_API || 'https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/';
  const r = (await Promise.all(['EUR', 'RUB'].map(async c => {
    for (let i = 0; i < 3; i++) try { const [x] = await ol(asos.replace('/USD/', `/${c}/`)), k = +x.Rate / (+x.Nominal || 1); return x.Ccy === c && k > 0 ? { c, k, f: +x.Diff || 0 } : null; } catch (e) { console.log('kurs', c, e.message); }
    return null;
  }))).filter(Boolean);
  if (r.length === 2) await env.DB.prepare("INSERT INTO tizim VALUES('kurs2', ?) ON CONFLICT(kalit) DO UPDATE SET qiymat=excluded.qiymat").bind(JSON.stringify({ d, r })).run();
  return r;
}
/** Bir kunda 0,5 foizdan ko'p o'zgarsa - keskin */
export function tongMatn(m, k, boshqa, u) {
  const t = m.tong, y = (f, mayda) => Math.abs(f) >= 1 ? mayda ? Math.round(Math.abs(f) * 10) / 10 : Math.round(Math.abs(f)) : Math.round(Math.abs(f) * 100) / 100, foiz = 100 * k.f / (k.k - k.f);
  const ozg = (f, mayda) => y(f) ? ` ${f > 0 ? '▲' : '▼'} ${String(y(f, mayda)).replace('.', ',')}` : '';
  return `${k.d < kun() ? t.oxirgi : t.salom}, ${k.d.split('-').reverse().join('.')}\n\n${Math.abs(foiz) >= .5 ? t.keskin(m.pul(y(k.f)), k.f, Math.abs(foiz).toFixed(1).replace('.', ',')) + '\n\n' : ''}💵 ${m.kurs.bir} = ${m.pul(Math.round(k.k))}${ozg(k.f)}` +
    boshqa.map(x => `\n${t[x.c]} = ${x.k < 1000 ? String(Math.round(x.k * 10) / 10).replace('.', ',') + ' ' + t.som : m.pul(Math.round(x.k))}${ozg(x.f, x.k < 1000)}`).join('') +
    (u > 0 ? `\n\n👛 ${t.sizda(m.pul(u, 'usd'), m.pul(somda(u, k)))}` : '') + `\n\n${m.kurs.mb}. ${m.kurs.farq}`;
}
