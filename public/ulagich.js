// app.js kutadigan db/user ni Cho'ntak serveriga ulaydi.
{
const T = window.Telegram?.WebApp, bor = !!T?.initData;
window.CHONTAK_YOQ = "Kirib bo'lmadi. Ilovani yopib, Telegramdagi botdan qayta oching.";
let yozuvlar = {}, sozlama = {}, lugat = {}, tingla, xatoda;
async function sorov(yol, d) {
  let r;
  try {
    r = await fetch('/api/' + yol, { method: d ? 'POST' : 'GET', headers: { Authorization: 'tma ' + T.initData, 'Content-Type': 'application/json' }, body: d && JSON.stringify(d) });
  } catch { throw { code: 'unavailable' }; }
  if (r.ok) return r.json();
  throw { code: r.status === 401 ? 'revoked' : r.status === 409 ? 'quota_exceeded' : 'unavailable' };
}
function tarqat() {
  const h = { sozlama, lugat: { w: lugat } };
  for (const [id, y] of Object.entries(yozuvlar)) ((h['oy-' + y.d.slice(0, 7)] ??= { y: {} }).y)[id] = y;
  tingla?.({ docs: Object.entries(h).map(([id, d]) => ({ id, exists: true, data: () => d })), metadata: { fromCache: false } });
}
let yozilmoqda = 0;
async function yukla() {
  const n = yozilmoqda, d = await sorov('men');
  if (n !== yozilmoqda) return;                          // shu orada yozilgan bo'lsa, eski javobni tashlaymiz
  // til botda almashgan bo'lsa, ilova ham o'sha tilda qayta ochiladi
  if (d.til !== TIL && !yukla.til) { yukla.til = true; try { localStorage.til = d.til; if (localStorage.til === d.til) return location.reload(); } catch {} }
  yozuvlar = Object.fromEntries(d.yozuvlar.map(({ id, ...y }) => [id, { ...y, o: false }])); sozlama = d.sozlama; lugat = d.lugat;
  window.BOSHLANGICH = d.boshlangich; window.BOSHLANGICH_U = d.boshlangichU; window.KURS = d.kurs; window.KUNLIK = d.kunlik || 0; window.KETMA = d.ketma;
  window.QARZLAR = d.qarzlar; window.MAQSADLAR = d.maqsadlar; window.OILA = d.oila || {}; window.BOT = d.bot; dispatchEvent(new Event('qarzlar'));
  tarqat();
}
const hujjat = id => ({
  async update({ y }) {
    // yozuv boshqa oyga ko'chgan bo'lsa, eski oydagi "o'chir" belgisi unga tegishli emas
    const q = Object.fromEntries(Object.entries(y).filter(([k, v]) => !(v.o && !v.d && yozuvlar[k] && 'oy-' + yozuvlar[k].d.slice(0, 7) !== id)));
    if (!Object.keys(q).length) return;
    yozilmoqda++;
    await sorov('yozuv', q);
    yozilmoqda++;
    if (window.QARZLAR?.length || Object.keys(q).some(k => /^(tg|i|y)/.test(k))) setTimeout(() => yukla().catch(() => {}));   // to'lov o'zgargan bo'lsa, qarz qoldig'i ham o'zgaradi
    for (const k in q) if (q[k].d || yozuvlar[k]) yozuvlar[k] = { ...yozuvlar[k], ...q[k] };
    tarqat();
  },
  async set(d) {
    yozilmoqda++;
    if (id === 'lugat') { await sorov('lugat', d.w); lugat = d.w; } else { await sorov('sozlama', d); sozlama = d; }
    yozilmoqda++;
    tarqat();
  },
});
const db = { collection: () => ({ doc: hujjat, onSnapshot(f, x) { tingla = f; xatoda = x; qayta(); } }) };
function qayta() {
  yukla().catch(e => { if (e?.code === 'revoked') xatoda?.(e); else if (!Object.keys(yozuvlar).length) setTimeout(qayta, 4000); });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && tingla) qayta(); });
const u = T?.initDataUnsafe?.user || {};
const user = { id: async () => String(u.id), me: async () => ({ id: String(u.id), name: [u.first_name, u.last_name].filter(Boolean).join(' '), avatarUrl: /^https:\/\//.test(u.photo_url || '') ? u.photo_url : '' }) };
if (bor) {
  window.claude = { use: async n => n === 'db' ? db : user };
  window.tilSorov = async til => { await sorov('til', { til }); localStorage.til = til; location.reload(); };
  window.maqsadSorov = async d => { yozilmoqda++; try { return await sorov('maqsad', d); } finally { yozilmoqda++; await yukla().catch(() => {}); } };
  window.rasmSorov = async b => { const r = await fetch('/api/rasm', { method: 'POST', headers: { Authorization: 'tma ' + T.initData, 'Content-Type': 'image/jpeg' }, body: b }); if (!r.ok) throw Error(r.status); };
  window.qarzSorov = async d => { yozilmoqda++; try { return await sorov('qarz', d); } finally { yozilmoqda++; await yukla().catch(() => {}); } };
  T.ready(); T.expand();
  try { T.disableVerticalSwipes?.(); } catch {}
} else {
  // oddiy brauzerda: botni ulaydi va Telegramga yo'naltiradi
  document.body.innerHTML = `<main><div class="in"><section class="karta"><h1>Cho'ntak</h1><p id="g" style="margin:14px 0 18px">Kirim va chiqimingizni oddiy gap bilan yozib boring. Dastur Telegram ichida ishlaydi, parol kerak emas.</p><a id="ga" hidden style="display:inline-block;background:#fff;color:#0b1410;border-radius:14px;padding:13px 20px;font-weight:600;text-decoration:none;position:relative;z-index:1">Telegramda ochish</a></section></div></main>`;
  const g = document.getElementById('g');
  fetch('/sozla').then(r => r.json()).then(d => {
    if (d.bot) { const a = document.getElementById('ga'); a.href = 'https://t.me/' + encodeURIComponent(d.bot) + '?start=1'; a.hidden = false; }
    else g.textContent = d.xato === 'webhook' ? "Telegram botni ulashga ruxsat bermadi. Birozdan keyin sahifani yangilang." : "Bot tokeni yo'q yoki noto'g'ri. Cloudflare sozlamalarida BOT_TOKEN ni tekshiring.";
  }).catch(() => g.textContent = "Server bilan aloqa yo'q. Sahifani yangilang.");
}
}
