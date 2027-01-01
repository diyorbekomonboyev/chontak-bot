if (window.claude) {
{
const { tahlil, KATEGORIYALAR: KAT, boshqa, asosiy, orgatilgan } = Tahlil;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const OY = 'Yanvar Fevral Mart Aprel May Iyun Iyul Avgust Sentabr Oktabr Noyabr Dekabr'.split(' ').map(TR);
const NB = '\u00a0';
const guruhla = n => String(n).replace(/\B(?=(\d{3})+$)/g, NB);
// p='usd' bo'lsa n sentda
const pul = (n, p) => (n < 0 ? '−' : '') + (p === 'usd' ? '$' + guruhla(Math.floor(Math.abs(n) / 100)) + (n % 100 ? '.' + ikki(Math.abs(n) % 100) : '') : guruhla(Math.abs(n)) + NB + TR("so'm"));
const ikki = n => String(n).padStart(2, '0');
const sanaYoz = d => `${d.getFullYear()}-${ikki(d.getMonth() + 1)}-${ikki(d.getDate())}`;
const kunOldin = n => { const d = new Date(); d.setDate(d.getDate() - n); return sanaYoz(d); };
const oySur = (o, n) => { const [y, m] = o.split('-').map(Number); return sanaYoz(new Date(y, m - 1 + n, 1)).slice(0, 7); };
const nomi = k => TR(Object.hasOwn(KAT, k) ? KAT[k][0] : 'Boshqa');
const MISOL = ['obed 35 ming', 'taksi 20 ming', 'oylik tushdi 6 mln', "non 8000, sut 14 ming"].map(TR);

// Rang kategoriyaga biriktirilgan (tartib o'zgarmasin); qolganlari doirada bitta kulrang bo'lak
const RANG = Object.fromEntries('transport ovqat bozor uy kiyim aloqa talim salomatlik'.split(' ').map((k, i) => [k, `var(--s${i + 1})`]));
// Belgining o'z rangi hamma kategoriyada bor; doirada esa asosiy 8 tasi
const TUS = { ...RANG, kongil: '#b25be0', goza: '#d9608f', sovga: '#e5533d', qarz: '#6b83ad', valyuta: '#b8891a', boshqa: '#7c8a93' };
const rang = (k, t) => t === 'kirim' ? '#0fa36b' : TUS[k] || TUS.boshqa;
const BELGI = {
  ovqat: 'M7 3v7a2.5 2.5 0 0 1-5 0V3M4.5 3v18M18 3c-3 1-4 5-4 9h4zM18 3v18',
  bozor: 'M2 4h3l2.5 11h11L21 7H6M9 20h.01M17 20h.01',
  transport: 'M4 16v-4l2-6h12l2 6v4zM4 12h16M7 16v3M17 16v3M7.5 14h.01M16.5 14h.01',
  uy: 'M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6',
  aloqa: 'M7 2h10v20H7zM11 18.5h2',
  salomatlik: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  kiyim: 'M8 3L2 7l3 4 2-1v11h10V10l2 1 3-4-6-4a4 4 0 0 1-8 0z',
  talim: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14',
  kongil: 'M3 7h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM14 7v12',
  goza: 'M8.5 8.5L20 20M8.5 15.5L20 4M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  sovga: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C9 8 7 6 8 4s4 0 4 4c0-4 3-6 4-4s-1 4-4 4',
  qarz: 'M4 8h15l-4-4M20 16H5l4 4',
  oylik: 'M3 8h18v12H3zM8 8V4h8v4M3 13h18',
  savdo: 'M3 17l6-6 4 4 8-9M15 6h6v6',
  boshqa_kirim: 'M12 4v16M4 12h16',
  valyuta: 'M12 3v18M16.5 7.5C16 5.800 14.200 5 12 5c-2.500 0-4.500 1.200-4.500 3.400 0 4.700 9.500 2.400 9.500 7.200 0 2.200-2.200 3.400-5 3.400-2.600 0-4.600-1-5-3',
  boshqa: 'M5 12h.01M12 12h.01M19 12h.01',
};
const belgiSvg = k => `<svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="${Object.hasOwn(BELGI, k) ? BELGI[k] : BELGI.boshqa}"/></svg>`;
let bolim = 'yozuv', valyuta = '';                          // valyuta: hisobotda qaysi pul ko'rinyapti
let oylar = {}, tayyor = false, oy = kunOldin(0).slice(0, 7), tanlangan = null, tahrirda = null, kol = null;

// --- saqlash: har oy bitta hujjat, {y: {id: yozuv}}; o'chirilgani o=true bo'lib qoladi ---
let navbat = Promise.resolve();
function saqla(o, qism) {
  const ish = navbat.then(async () => {
    const h = kol.doc('oy-' + o);
    try { await h.update({ y: qism }); }
    catch (e) {
      if (e?.code !== 'invalid_argument') throw e;
      const s = await h.get();
      if (s.exists || s.metadata.fromCache) throw e;
      await h.set({ y: qism });
    }
  });
  navbat = ish.catch(() => {});
  return ish;
}
function hammasi() {
  return Object.values(oylar).flatMap(y => Object.entries(y || {}))
    .filter(([, v]) => v && !v.o && Number.isFinite(v.s) && /^\d{4}-\d\d-\d\d$/.test(v.d)).map(([id, v]) => ({ id, ...v }));
}

// --- ko'rsatish ---
const jami = (y, t, p = '') => y.reduce((a, v) => a + (v.t === t && (v.p || '') === p ? v.s : 0), 0);
function chiz() {
  const h = hammasi(), y = h.filter(v => v.d.startsWith(oy));
  const bugun = kunOldin(0);
  $('oynomi').textContent = `${OY[+oy.slice(5) - 1]} ${oy.slice(0, 4)}`;
  $('key').disabled = oy >= bugun.slice(0, 7);
  if (!tayyor && !h.length) return;
  sanab($('balans'), (window.BOSHLANGICH || 0) + jami(h, 'kirim') - jami(h, 'chiqim'));
  chontakChiz(h); tezChiz(h); haftaChiz(h);
  if (tayyor) window.tanishuv?.(!h.length);
  // dollar so'mga qo'shilmaydi, alohida qatorda turadi
  const bu = (window.BOSHLANGICH_U || 0) + jami(h, 'kirim', 'usd') - jami(h, 'chiqim', 'usd');
  $('balansu').textContent = pul(bu, 'usd'); $('balansu').hidden = !bu && !h.some(v => v.p);
  const kurs = bu && window.KURS?.k;                         // taxminiy jami, faqat ma'lumot uchun
  $('jami').hidden = !kurs;
  if (kurs) $('jami').textContent = `≈ ${pul((window.BOSHLANGICH || 0) + jami(h, 'kirim') - jami(h, 'chiqim') + Math.round(bu * kurs / 100))} ${TR('hammasi')} ($1 = ${pul(Math.round(kurs))})`;
  for (const [id, t] of [['kir', 'kirim'], ['chi', 'chiqim']]) {
    const s = jami(y, t), u = jami(y, t, 'usd');
    $(id).textContent = pul(s); $(id + 'u').textContent = pul(u, 'usd'); $(id + 'u').hidden = !u;
  }
  $('bosh').hidden = y.length > 0; $('q').hidden = !y.length;
  const usdBor = y.some(v => v.p), somBor = y.some(v => !v.p);
  if (!usdBor) valyuta = ''; else if (!somBor) valyuta = 'usd';
  const yv = y.filter(v => (v.p || '') === valyuta);
  $('hisobot').innerHTML = (usdBor && somBor ? `<div class="fonlar val" role="group" aria-label="${TR('Valyuta')}">${[['', "So'm"], ['usd', 'Dollar']].map(([p, n]) => `<button type="button" data-val="${p}" aria-pressed="${p === valyuta}">${TR(n)}</button>`).join('')}</div>` : '') + hisobot(yv, jami(yv, 'kirim', valyuta), jami(yv, 'chiqim', valyuta));
  const q = $('q').value.trim().toLowerCase();
  const kor = y.filter(v => !q || (v.i + ' ' + nomi(v.k)).toLowerCase().includes(q));
  $('royxat').innerHTML = kunlar(kor) || (y.length ? '<p style="padding-top:16px">' + TR('Mos yozuv topilmadi.') + '</p>' : '');
}
/** Balans eski qiymatdan yangisiga sanab boradi */
const TINCH = matchMedia('(prefers-reduced-motion: reduce)').matches;
function sanab(el, n) {
  const a = el.n ?? 0, v = el.v = (el.v || 0) + 1; el.n = n;
  if (a === n || TINCH || document.hidden) { el.textContent = pul(n); return; }
  const t0 = performance.now(), f = t => {
    if (el.v !== v) return;
    const p = Math.min(1, Math.max(0, (t - t0) / 650));
    el.textContent = pul(p === 1 ? n : Math.round((a + (n - a) * (1 - (1 - p) ** 3)) / 1000) * 1000);
    if (p < 1) requestAnimationFrame(f);
  };
  f(t0); setTimeout(() => { if (el.v === v) el.textContent = pul(n); }, 900);
}
// --- bugungi cho'ntak: kunlik limitdan qolgani o'nta tangada ---
function chontakChiz(h) {
  const L = window.KUNLIK || 0, o = kunOldin(0), q = L - h.reduce((a, v) => a + (v.d === o && v.t === 'chiqim' && !v.p && !['qarz', 'valyuta'].includes(v.k) ? v.s : 0), 0), k = document.querySelector('#kartab .karta');
  k.classList.toggle('kunli', !!L); k.classList.toggle('osh', !!L && q < 0); $('bks').hidden = $('bkt').hidden = !L;
  $('bkn').textContent = TR(L ? q < 0 ? 'Bugungi limitdan oshdi' : "Bugun cho'ntakda qoldi" : "＋ Kunlik limit qo'yish");
  if (!L) return;
  sanab($('bks'), Math.abs(q));
  const n = q <= 0 ? 0 : Math.ceil(10 * q / L);
  $('bkt').innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? '' : 'b0'}"></i>`).join('');
}
$('bk').onclick = () => window.limitSor?.();
// --- tez yozish: odamning o'zi ko'p yozadigan to'rt narsa, joyi sakrab turmaydi ---
const TEZ = { transport: 'Taksi', bozor: 'Bozorlik' }, TEZ_SUMMA = { uy: [50, 100, 200, 300, 500, 1000], kiyim: [100, 200, 300, 500, 700, 1000], transport: [10, 15, 20, 30, 50, 100] };
function tezChiz(h) {
  const d = kunOldin(60), n = {}; for (const v of h) if (v.t === 'chiqim' && v.d >= d && !['qarz', 'valyuta', 'boshqa'].includes(v.k)) n[v.k] = (n[v.k] || 0) + 1;
  const kop = Object.keys(n).filter(k => n[k] >= 3).sort((a, b) => n[b] - n[a]).slice(0, 4), t = [...new Set([...kop, 'ovqat', 'transport', 'bozor', 'uy'])].slice(0, 4), tart = Object.keys(KAT);
  t.sort((a, b) => tart.indexOf(a) - tart.indexOf(b));
  $('tez').innerHTML = [...t, 'boshqa'].map(k => `<button type="button" data-tez="${k}" style="--c:${rang(k)}"><i>${belgiSvg(k)}</i><span>${esc(TEZ[k] ? TR(TEZ[k]) : nomi(k).split(/ va | и |, /)[0])}</span></button>`).join('');
}
$('tez').onclick = e => {
  const k = e.target.closest('[data-tez]')?.dataset.tez;
  if (!k) return;
  if (k === 'boshqa' || !window.summaSor) { $('matn').focus(); return xabar(TR('Nimaga va qancha ketganini yozing: kiyim 200 ming')); }
  if (!tayyor) return xabar(TR("Ma'lumotlar hali yuklanmadi, bir oz kutib qayta bosing."), true);
  // avval shu narsaga oxirgi yozgan summalari, yetmasa odatdagilari
  const eski = hammasi().filter(v => v.k === k && v.t === 'chiqim' && !v.p && v.s >= 1000).sort((a, b) => b.v - a.v).map(v => v.s), odat = (TEZ_SUMMA[k] || [20, 30, 50, 100, 150, 200]).map(x => x * 1000);
  const s = [...new Set([...[...new Set(eski)].slice(0, 3), ...odat])].slice(0, 6).sort((a, b) => a - b), nom = TEZ[k] ? TR(TEZ[k]) : nomi(k);
  window.summaSor({ sar: `${nom}: ${TR('qancha ketdi?')}`, kayf: 1, summalar: s, ok: async x => await qosh([{ tur: 'chiqim', summa: x, kategoriya: k, izoh: '', kun: 0 }]) ? null : TR("Saqlanmadi. Qayta urinib ko'ring.") });
};
// --- tanga gapi va oxirgi 7 kun (qarz va ayirboshlash sarf emas) ---
let gapN = 0, hkun = null;
const HAFTA = TIL === 'ru' ? ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] : ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
function gaplar(h, kunlik) {
  const o = kunOldin(0), y = h.filter(v => v.d.startsWith(o.slice(0, 7)) && v.d <= o && !v.p), c = y.filter(v => v.t === 'chiqim' && !['qarz', 'valyuta'].includes(v.k)), j = c.reduce((a, v) => a + v.s, 0), k = y.filter(v => v.t === 'kirim' && !['qarz', 'valyuta'].includes(v.k)).reduce((a, v) => a + v.s, 0), T = (s, x = {}) => TR(s).replace(/\{(\w)\}/g, (_, q) => x[q]);
  if (!h.length) return [[0, T('Assalomu alaykum! Men tangaman. Birinchi xarajatingizni pastga yozing.')]];
  const g = {}; for (const v of c) g[v.k] = (g[v.k] || 0) + v.s;
  const top = Object.entries(g).sort((a, b) => b[1] - a[1])[0], b = kunlik.at(-1).s;
  const L = window.KUNLIK;
  return [L && b > L ? [2, T('Bugungi limitdan {s} oshib ketdi.', { s: pul(b - L) })] : L && b > .8 * L ? [1, T("Bugungi cho'ntakda oz qoldi, ehtiyot bo'ling.")] : b ? [0, T('Bugun {s} sarfladingiz.', { s: pul(b) })] : [1, T('Bugun hali xarajat yozmadingiz. Esingizdan chiqmadimi?')],
    k && j > k ? [2, T("Ehtiyot bo'ling! Bu oy chiqim kirimdan {s} ko'p.", { s: pul(j - k) })] : k > j && j ? [0, T("Bu oy kirimdan {s} yoningizda qoldi. Zo'r!", { s: pul(k - j) })] : null,
    top && [1, T("Bu oy eng ko'p shunga ketdi: {k}, {s}.", { k: nomi(top[0]), s: pul(top[1]) })],
    j && +o.slice(8) > 1 ? [0, T("Bu oy kuniga o'rtacha {s} sarflayapsiz.", { s: pul(Math.round(j / +o.slice(8))) })] : null,
    L ? null : [0, T('Kunlik limit qo\'ying, har kuni o\'zim hisoblayman. Pastga yozing: kunlik limit 100 ming')]].filter(Boolean);
}
// Ketma-ket yozilgan kunlar: server sanaydi, bugungi birinchi yozuvni ilova o'zi qo'shadi
function ketmaChiz(h) {
  const k = window.KETMA; if (!k) return '';
  const kr = v => Math.floor((v + 5 * 3600e3) / 86400e3), b = k.b || h.some(v => kr(v.v) === kr(Date.now())), n = k.n + (b && !k.b ? 1 : 0);
  return n ? `<p class="hs ketma${b ? '' : ' kut'}"><span>🔥 ${TR(b ? 'Ketma-ket yozgan kunlar' : 'Bugun ham yozing, uzilmasin')}</span><b>${n} ${TR('kun')}</b></p>` : '';
}
function haftaChiz(h = hammasi()) {
  const k = Array.from({ length: 7 }, (_, i) => kunOldin(6 - i)).map(d => ({ d, s: h.reduce((a, v) => a + (v.d === d && v.t === 'chiqim' && !v.p && !['qarz', 'valyuta'].includes(v.k) ? v.s : 0), 0) }));
  const eng = Math.max(...k.map(x => x.s)), g = gaplar(h, k), [kayf, gap] = g[gapN % g.length], t = k.find(x => x.d === hkun), j = k.reduce((a, x) => a + x.s, 0);
  $('hafta').hidden = false;
  $('hafta').innerHTML = `<button type="button" id="gap" aria-label="${esc(gap)}">${TANGA(kayf)}<span>${esc(gap)}</span></button>` + ketmaChiz(h) + (eng ? `<p class="hs"><span>${t ? t.d === kunOldin(0) ? TR('Bugun') : t.d === kunOldin(1) ? TR('Kecha') : kunNomi(t.d) : TR('Oxirgi 7 kun')}</span><b>${pul(t ? t.s : j)}</b></p><div class="ust7">` +
    k.map(x => `<button type="button" data-kun="${x.d}" aria-pressed="${x.d === (hkun || kunOldin(0))}" aria-label="${kunNomi(x.d)}: ${pul(x.s)}"><i><u style="height:${Math.round(100 * x.s / eng)}%"></u></i>${HAFTA[new Date(x.d + 'T12:00').getDay()]}</button>`).join('') + '</div>' : '');
}
$('hafta').onclick = e => {
  const b = e.target.closest('[data-kun]');
  if (b) hkun = hkun === b.dataset.kun ? null : b.dataset.kun; else if (e.target.closest('#gap')) gapN++; else return;
  haftaChiz();
};
/** Oy yakuni rasmi uchun: sarflar ulushi. Qarz va ayirboshlash sarf emas */
window.oyMalumot = o => {
  const h = hammasi().filter(v => v.t === 'chiqim' && !['qarz', 'valyuta'].includes(v.k)), f = (x, p) => h.filter(v => v.d.startsWith(x) && (v.p || '') === p), y = f(o, '').length || !f(o, 'usd').length ? '' : 'usd', s = f(o, y), g = {}, j = r => r.reduce((a, v) => a + v.s, 0);
  for (const v of s) g[v.k] = (g[v.k] || 0) + v.s;
  return { tayyor, soni: s.length, jami: j(s), avval: j(f(oySur(o, -1), y)), nom: `${OY[+o.slice(5) - 1]} ${o.slice(0, 4)}`, kat: Object.entries(g).sort((a, b) => b[1] - a[1]).map(([k, s]) => ({ nom: nomi(k), s, rang: RANG[k]?.slice(4, -1) || '--qol' })), pul: n => pul(n, y), tugamagan: o >= kunOldin(0).slice(0, 7) };
};
window.hozirgiOy = () => oy;
const OY_RU = 'января февраля марта апреля мая июня июля августа сентября октября ноября декабря'.split(' ');
const kunNomi = d => TIL === 'ru' ? `${+d.slice(8)} ${OY_RU[+d.slice(5, 7) - 1]}` : `${+d.slice(8)}-${OY[+d.slice(5, 7) - 1].toLowerCase()}`;
function kunlar(y) {
  const bugun = kunOldin(0), kecha = kunOldin(1), g = {};
  for (const v of [...y].sort((a, b) => b.d.localeCompare(a.d) || b.v - a.v)) (g[v.d] ??= []).push(v);
  const kunJami = r => { const s = jami(r, 'chiqim'); return s && r.length > 1 ? `<span>−${pul(s)}</span>` : ''; };
  return Object.entries(g).map(([d, r]) => `<h3>${d === bugun ? TR('Bugun') : d === kecha ? TR('Kecha') : kunNomi(d)}${kunJami(r)}</h3><div class="guruh">` +
    r.map(v => `<button class="qator yoz" data-id="${esc(v.id)}" style="--c:${rang(v.k, v.t)}"><i>${belgiSvg(v.k)}</i><span>${esc(v.i || nomi(v.k))}</span><b class="${v.t === 'kirim' ? 'plus' : ''}">${v.t === 'kirim' ? '+' : '−'}${pul(v.s, v.p)}</b><small>${esc(nomi(v.k))}${window.OILA?.[v.a || 0] ? ' · ' + esc(OILA[v.a || 0]) : ''}</small></button>`).join('') + '</div>').join('');
}
const foiz = (s, j) => { const f = s / j * 100; return f < 1 ? TR('1% dan kam') : f > 99 && f < 100 ? '99%' : Math.round(f) + '%'; };
function hisobot(y, k, c) {
  if (!y.length) return `<div class="bosh"><p style="margin:0">${TR("Bu oyda yozuv yo'q. Yozuvlar bo'limida birinchi yozuvni qo'shing.")}</p></div>`;
  const g = {};
  for (const v of y) (g[v.t + ' ' + v.k] ??= { kod: v.t + ' ' + v.k, t: v.t, k: v.k, s: 0 }).s += v.s;
  if (tanlangan && !g[tanlangan]) tanlangan = null;
  const tan = tanlangan && g[tanlangan];
  const royxat = (t, sar, j) => {
    const r = Object.values(g).filter(v => v.t === t).sort((a, b) => b.s - a.s);
    return !r.length ? '' : `<h3>${sar}</h3><div class="guruh">` + r.map(v => `<button class="qator kat" data-k="${esc(v.kod)}" aria-pressed="${v === tan}" style="--c:${rang(v.k, t)}"><i>${belgiSvg(v.k)}</i><span>${esc(nomi(v.k))}</span><b>${pul(v.s, valyuta)}</b><small>${foiz(v.s, j)}</small><span class="ulush"><u style="width:${Math.max(2, 100 * v.s / j)}%"></u></span></button>`).join('') + '</div>';
  };
  let doira = '';
  if (c) {
    const R = 42, U = 2 * Math.PI * R, ch = Object.keys(RANG).map(x => g['chiqim ' + x]).filter(Boolean);
    const qolgan = Object.values(g).filter(v => v.t === 'chiqim' && !Object.hasOwn(RANG, v.k));
    const b = ch.map(v => ({ s: v.s, r: RANG[v.k], kod: v.kod, n: nomi(v.k), on: v === tan }));
    if (qolgan.length) b.push({ s: qolgan.reduce((a, v) => a + v.s, 0), r: qolgan.length === 1 ? rang(qolgan[0].k) : 'var(--qol)', kod: qolgan.length === 1 ? qolgan[0].kod : '', n: qolgan.map(v => nomi(v.k)).join(', '), on: qolgan.includes(tan) });
    let o = 0;
    const yoy = b.map(v => {
      const l = v.s / c * U, kor = b.length === 1 ? U : Math.max(l - 1, .6), m = `<circle cx="50" cy="50" r="${R}" class="${v.on ? 'on' : ''}" data-k="${esc(v.kod)}" style="stroke:${v.r}" stroke-dasharray="${kor} ${U}" stroke-dashoffset="${-o}"><title>${esc(v.n)}: ${pul(v.s, valyuta)}, ${foiz(v.s, c)}</title></circle>`;
      o += l; return m;
    }).join('');
    const x = tan && tan.t === 'chiqim' ? tan : null;
    doira = `<div class="doira ${x ? 'tan' : ''}"><svg viewBox="0 0 100 100" role="img" aria-label="${TR("Xarajatlar ulushi, pastdagi ro'yxatda raqamlari bor")}">${yoy}</svg><div class="orta">${x ? `${esc(nomi(x.k))}<b>${pul(x.s, valyuta)}</b>${foiz(x.s, c)}` : `${TR('Jami chiqim')}<b>${pul(c, valyuta)}</b>`}</div></div>`;
  }
  return doira + (window.rasmSorov && !tan && c ? `<button id="yakunt" class="keng">${TR('Oy rasmini yasash')}</button>` : '') + (tan ? `<h3>${esc(nomi(tan.k))}: ${TR('yozuvlari')}</h3><button id="hamma">${TR("Hammasini ko'rsatish")}</button>` + kunlar(y.filter(v => v.t + ' ' + v.k === tanlangan)) : '') +
    royxat('chiqim', TR('Nimaga ketdi'), c) + royxat('kirim', TR('Qayerdan keldi'), k);
}
let yangiT;
/** Bo'lim ochilganda bir marta jonlanadi, har yozuvda emas */
function jonlan() { const m = document.querySelector('main'); clearTimeout(yangiT); m.classList.remove('yangi'); void m.offsetWidth; m.classList.add('yangi'); yangiT = setTimeout(() => m.classList.remove('yangi'), 1000); }
function bolimga() {
  jonlan();
  bolim = location.hash === '#hisob' ? 'hisob' : 'yozuv';
  const h = bolim === 'hisob';
  $('hisobot').hidden = !h; $('yozuvlar').hidden = $('kartab').hidden = $('f').hidden = h;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + bolim ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.querySelector('main').scrollTop = 0;
}
addEventListener('hashchange', bolimga);
let yopish;
function xabar(matn, xato = false, tugmalar = []) {
  clearTimeout(yopish);
  if (matn && !xato && !/[…?]$/.test(matn)) yopish = setTimeout(() => xabar(''), 8000);
  const x = $('xabar');
  x.className = xato ? 'xato' : '';
  x.replaceChildren();
  if (!matn) return;
  const s = document.createElement('span'); s.textContent = matn; x.append(s);
  for (const [n, f] of tugmalar) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = f; x.append(b);
  }
}
const saqlanmadi = e => xabar(e?.code === 'quota_exceeded' ? TR("Saqlanmadi: joy to'lgan.") : TR("Saqlanmadi. Internetni tekshirib, qayta urinib ko'ring."), true);

// --- yozish ---
const XATO = { summa_yoq: 'Summani topa olmadim. Masalan: obed 35 ming', valyuta: "So'm va dollarni tushunaman. Masalan: telefon 100 dollar",
  katta: 'Summa juda katta chiqdi, tekshirib qayta yozing.' };
async function yoz(matn) {
  if (!matn.trim()) return;
  if (!tayyor) return xabar(TR("Ma'lumotlar hali yuklanmadi, bir oz kutib qayta bosing."), true);
  const n = tahlil(matn, TIL);
  if (n.xato === 'kichik') {
    const almash = b => () => yoz(matn.replace(new RegExp(`(^|\\D)${n.son}(?!\\d)`), `$1${n.son} ${b}`));
    return xabar(TR('Qaysi biri?'), false, [[`${n.son} ${TR('ming')}`, almash(TR('ming'))], [`${n.son} ${TR("so'm")}`, almash(TR("so'm"))]]);
  }
  if (n.xato) return xabar(TR(XATO[n.xato]), true);
  for (const y of n.yozuvlar) y.kategoriya = orgatilgan(y.izoh, y.tur, lugat) || y.kategoriya;
  await qosh(n.yozuvlar, matn);
}
async function qosh(yozuvlar, matn = '') {
  const n = { yozuvlar };
  const qism = {}, vaqt = Date.now();
  n.yozuvlar.forEach((y, i) => {
    const d = kunOldin(y.kun), id = vaqt.toString(36) + Math.random().toString(36).slice(2, 7) + i;
    (qism[d.slice(0, 7)] ??= {})[id] = { t: y.tur, s: y.summa, k: y.kategoriya, i: y.izoh, d, v: vaqt + i, o: false, p: y.p || '' };
  });
  if (matn) $('matn').value = '';
  xabar(TR('Saqlanmoqda…'));
  try { for (const o in qism) await saqla(o, qism[o]); }
  catch (e) { if (matn && !$('matn').value) $('matn').value = matn; saqlanmadi(e); return false; }
  oy = Object.keys(qism).sort().pop(); tanlangan = null; $('q').value = '';
  chiz();
  const b = n.yozuvlar[0];
  xabar(n.yozuvlar.length > 1 ? `${n.yozuvlar.length} ${TR('ta yozuv saqlandi')}` : `${TR('Saqlandi')}: ${b.tur === 'kirim' ? '+' : '−'}${pul(b.summa, b.p)}, ${nomi(b.kategoriya)}`,
    false, [[TR('Bekor qilish'), () => belgi(qism, true)]]);
  return true;
}
async function belgi(qism, o) {
  try {
    for (const m in qism) await saqla(m, Object.fromEntries(Object.keys(qism[m]).map(id => [id, { o }])));
    xabar(TR(o ? "O'chirildi" : 'Qaytarildi'), false, o ? [[TR('Qaytarish'), () => belgi(qism, false)]] : []);
  } catch (e) { saqlanmadi(e); }
}

// --- tuzatish oynasi ---
function katlar(tur, tanla) {
  $('ekat').innerHTML = Object.entries(KAT).filter(([, v]) => !v[1] || v[1] === tur).map(([k, v]) => `<option value="${k}">${esc(TR(v[0]))}</option>`).join('');
  $('ekat').value = tanla;
  if (!$('ekat').value) $('ekat').value = boshqa(tur);
}
function och(v, q) {
  tahrirda = v; q ??= { s: v.p ? String(v.s / 100) : guruhla(v.s).replaceAll(NB, ' '), i: v.i, t: v.t, k: v.k, d: v.d };
  $('esumma').value = q.s; $('eizoh').value = q.i; $('etur').value = q.t; katlar(q.t, q.k); $('esana').value = q.d;
  $('esn').textContent = TR(v.p ? 'Summa, dollar' : "Summa, so'm"); $('esumma').inputMode = v.p ? 'decimal' : 'numeric';
  $('exato').textContent = '';
  if (!$('d').open) $('d').showModal();
}
$('etur').onchange = () => katlar($('etur').value, $('ekat').value);
$('yop').onclick = () => $('d').close();
$('d').onclose = () => tahrirda = null;
$('ochir').onclick = () => { const v = tahrirda; $('d').close(); belgi({ [v.d.slice(0, 7)]: { [v.id]: 1 } }, true); };
$('ef').onsubmit = async e => {
  e.preventDefault();
  const v = tahrirda, x = $('esumma').value.trim(), s = v.p ? /^\d[\d\s]*([.,]\d{1,2})?$/.test(x) ? Math.round(+x.replace(/\s/g, '').replace(',', '.') * 100) : 0 : /^\d[\d\s]*$/.test(x) ? +x.replace(/\s/g, '') : 0, d = $('esana').value;
  if (!(s > 0 && s <= 1e11)) return $('exato').textContent = TR("Summani faqat raqam bilan yozing, masalan 35000.");
  if (!d) return $('exato').textContent = TR('Sanani tanlang.');
  const yangi = { t: $('etur').value, s, k: $('ekat').value, i: $('eizoh').value.trim(), d, v: v.v, o: false, p: v.p || '' };
  try {
    await saqla(d.slice(0, 7), { [v.id]: yangi });
    if (d.slice(0, 7) !== v.d.slice(0, 7)) await saqla(v.d.slice(0, 7), { [v.id]: { o: true } });
    $('d').close();
    const soz = yangi.k !== v.k && yangi.k !== boshqa(yangi.t) ? asosiy(yangi.i) : [];
    if (soz.length !== 1) return xabar(TR('Tuzatildi'));
    const y = { ...lugat, [soz[0]]: yangi.k };          // bitta so'zli izohdan o'rganamiz
    const ish = navbat.then(() => kol.doc('lugat').set({ w: y }));
    navbat = ish.catch(() => {});
    await ish.then(() => { lugat = y; xabar(`${TR('Eslab qoldim')}: "${yangi.i}" ${TR('endi')} ${nomi(yangi.k)}`); }, () => xabar(TR("Tuzatildi, lekin so'zni eslab qololmadim."), true));
  } catch (e) { $('exato').textContent = TR("Saqlanmadi. Qayta urinib ko'ring."); }
};

// --- profil: ism, rasm, fon ("sozlama" hujjati, faqat egasi ko'radi) ---
let lugat = {}, sozlama = {}, hisob = null, yangiRasm;                    // yangiRasm: undefined - tegilmagan, '' - olib tashlangan
const rasmMi = r => typeof r === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(r);
const fonQoy = f => { document.documentElement.classList.toggle('oq', f === 'oq'); try { localStorage.fon = f; } catch {} };
const rangQoy = r => { const e = document.documentElement; if (r && r !== 'yashil') e.dataset.rang = r; else delete e.dataset.rang; try { localStorage.rang = r || ''; } catch {} $('manzara').innerHTML = MANZARA(r); tepaRang(); };
// Telegram oynasining tepasi ham shu rangda bo'lsin
function tepaRang() { const T = window.Telegram?.WebApp, q = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(); try { T?.setHeaderColor?.(q('--bg')); T?.setBackgroundColor?.(q('--bg')); T?.setBottomBarColor?.(q('--sirt').replace(/^#fff$/, '#ffffff')); } catch {} }
try { fonQoy(localStorage.fon); rangQoy(localStorage.rang); } catch {}
function yuzQoy(el, rasm) {
  const src = rasmMi(rasm) ? rasm : hisob?.id ? hisob.avatarUrl : '';
  if (src) { const i = new Image(); i.alt = ''; i.src = src; el.replaceChildren(i); }
  else el.innerHTML = '<svg class="b" viewBox="0 0 24 24" style="width:55%;height:55%"><path d="M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21c0-5 3-7 8-7s8 2 8 7"/></svg>';
}
function profil() {
  const ism = String(sozlama.ism || hisob?.name || '').slice(0, 40);
  $('ism').textContent = ism || "Cho'ntak";
  $('tag').textContent = ism ? "Cho'ntak" : TR("Ism va rasm qo'yish");
  yuzQoy($('men').querySelector('.yuz'), sozlama.rasm);
  if (sozlama.fon) { fonQoy(sozlama.fon); rangQoy(sozlama.rang); }
}
const pdYuz = () => { yuzQoy($('pd').querySelector('.yuz'), yangiRasm ?? sozlama.rasm); $('rasmo').hidden = !(yangiRasm ?? sozlama.rasm); };
const korBelgi = () => { const oq = hozirFon() === 'oq', r = document.documentElement.dataset.rang || 'yashil'; document.querySelectorAll('[data-fon]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.fon === 'oq') === oq)); document.querySelectorAll('#ranglar button').forEach(b => b.setAttribute('aria-pressed', b.dataset.rang === r)); };
function profilOch(d) {
  $('pism').value = d?.ism ?? (sozlama.ism || hisob?.name || ''); yangiRasm = d?.rasm; $('pxato').textContent = '';
  pdYuz(); if (!$('pd').open) $('pd').showModal();
}
const hozirFon = () => document.documentElement.classList.contains('oq') ? 'oq' : 'toq';
$('men').onclick = () => profilOch();
$('pyop').onclick = () => $('pd').close();
// Rang va fon bosilgan zahoti qo'llanadi va saqlanadi
const korinishOch = () => { $('rxato').textContent = ''; korBelgi(); $('rd').showModal(); };
$('rangt').onclick = korinishOch;
$('rango').onclick = () => { $('pd').close(); korinishOch(); };
$('ryop').onclick = () => $('rd').close();
$('rd').onclick = e => {
  const b = e.target.closest('[data-rang],[data-fon]');
  if (!b || b === document.documentElement || !$('rd').contains(b)) return;
  if (b.dataset.fon) fonQoy(b.dataset.fon); else rangQoy(b.dataset.rang);
  tepaRang(); korBelgi();
  if (!tayyor) return;
  const y = { ism: sozlama.ism || '', rasm: sozlama.rasm || '', fon: hozirFon(), rang: document.documentElement.dataset.rang || 'yashil' };
  const ish = navbat.then(() => { sozlama = y; return kol.doc('sozlama').set(y); });
  navbat = ish.catch(() => {});
  ish.then(() => $('rxato').textContent = '', () => $('rxato').textContent = TR("Saqlanmadi. Qayta urinib ko'ring."));
};
document.querySelectorAll('[data-til]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.til === TIL); b.onclick = async () => {
  if (b.dataset.til === TIL) return;
  try { await window.tilSorov(b.dataset.til); } catch { $('pxato').textContent = TR("Saqlanmadi. Qayta urinib ko'ring."); }
}; });
$('rasmt').onclick = () => $('rasmf').click();
$('rasmo').onclick = () => { yangiRasm = ''; pdYuz(); };
$('rasmf').onchange = async () => {
  const f = $('rasmf').files[0]; $('rasmf').value = '';
  if (!f) return;
  const u = URL.createObjectURL(f);
  try {
    const i = new Image(); i.src = u; await i.decode();
    const c = document.createElement('canvas'), t = Math.min(i.naturalWidth, i.naturalHeight); c.width = c.height = 224;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 224, 224);
    x.drawImage(i, (i.naturalWidth - t) / 2, (i.naturalHeight - t) / 2, t, t, 0, 0, 224, 224);
    yangiRasm = c.toDataURL('image/jpeg', .85); $('pxato').textContent = ''; pdYuz();
  } catch { $('pxato').textContent = TR('Bu rasm ochilmadi. JPG yoki PNG rasm tanlang.'); }
  URL.revokeObjectURL(u);
};
$('pf').onsubmit = e => {
  e.preventDefault();
  if (!tayyor) return $('pxato').textContent = TR("Ma'lumotlar hali yuklanmadi, bir oz kutib qayta bosing.");
  const ism = $('pism').value.trim(), y = { ism: ism === hisob?.name ? '' : ism, rasm: yangiRasm ?? sozlama.rasm ?? '', fon: hozirFon(), rang: document.documentElement.dataset.rang || 'yashil' };
  const ish = navbat.then(() => kol.doc('sozlama').set(y));
  navbat = ish.catch(() => {});
  ish.then(() => { sozlama = y; profil(); $('pd').close(); xabar(TR('Profil saqlandi')); }, () => $('pxato').textContent = TR("Saqlanmadi. Qayta urinib ko'ring."));
};

// --- bosishlar ---
$('f').onsubmit = e => { e.preventDefault(); yoz($('matn').value); };
$('old').onclick = () => { oy = oySur(oy, -1); tanlangan = null; chiz(); };
$('key').onclick = () => { oy = oySur(oy, 1); tanlangan = null; chiz(); };
$('q').oninput = chiz;
const ochYozuv = e => { const b = e.target.closest('.yoz'), v = b && hammasi().find(v => v.id === b.dataset.id); if (v) och(v); };
$('royxat').onclick = ochYozuv;
$('hisobot').onclick = e => {
  const b = e.target.closest('[data-k]');
  if (e.target.id === 'yakunt') return window.yakunOch(oy);
  if (e.target.dataset.val !== undefined) { valyuta = e.target.dataset.val; tanlangan = null; }
  else if (e.target.id === 'hamma') tanlangan = null;
  else if (b?.dataset.k) tanlangan = tanlangan === b.dataset.k ? null : b.dataset.k;
  else return ochYozuv(e);
  chiz(); document.querySelector('main').scrollTop = 0;
};
$('misol').innerHTML = MISOL.map(m => `<button type="button">${esc(m)}</button>`).join('');
$('misol').onclick = e => { if (e.target.tagName === 'BUTTON') { $('matn').value = e.target.textContent; $('matn').focus(); } };

// --- yangi versiya chiqqanda yozilayotgan matn yo'qolmasin ---
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ matn: $('matn').value, oy, p: $('pd').open && { ism: $('pism').value, rasm: yangiRasm }, e: tahrirda && { v: tahrirda, q: { s: $('esumma').value, i: $('eizoh').value, t: $('etur').value, k: $('ekat').value, d: $('esana').value } } }));
const tikla = d => { if (d?.matn) $('matn').value = d.matn; if (d?.oy) oy = d.oy; if (d?.e) och(d.e.v, d.e.q); if (d?.p) profilOch(d.p); chiz(); };
bolimga(); profil();
hot?.ready ? hot.ready(tikla) : tikla(hot?.data);

// --- bazaga ulanish ---
(async () => {
  const YOQ = TR(window.CHONTAK_YOQ) || "Bu oynada yozuvlarni saqlab bo'lmaydi. Sahifani Claude hisobingizga kirgan holda oching.";
  const sekin = setTimeout(() => xabar(TR("Ma'lumotlar hali yuklanmadi. Internetni tekshiring."), true), 10000);
  const tugadi = m => { clearTimeout(sekin); tayyor = false; xabar(m, true); };
  try {
    const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]);
    const id = await user?.id();
    hisob = await user?.me() ?? null; profil();
    if (!db || !id) return tugadi(YOQ);
    kol = db.collection('data/users/' + id);
    kol.onSnapshot(s => {
      oylar = Object.fromEntries(s.docs.filter(d => d.id.startsWith('oy-')).map(d => [d.id, d.data()?.y]));
      lugat = s.docs.find(d => d.id === 'lugat')?.data()?.w || {};
      const soz = s.docs.find(d => d.id === 'sozlama')?.data() || {};
      if (JSON.stringify(soz) !== JSON.stringify(sozlama)) { sozlama = soz; if (!$('pd').open) profil(); }
      if (!s.metadata.fromCache && !tayyor) { tayyor = true; clearTimeout(sekin); if ($('xabar').className) xabar(''); }
      chiz();
    }, () => tugadi(TR("Ma'lumotlar bazasi bilan aloqa uzildi. Sahifani qayta oching.")));
  } catch { tugadi(YOQ); }
})();
}
}
