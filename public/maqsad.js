// "Maqsadlar" bo'limi va oy yakuni rasmi (faqat Telegram ilovasida)
if (window.maqsadSorov) {
const $ = id => document.getElementById(id), T = window.Telegram.WebApp;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const guruhla = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const pul = (n, p) => p === 'usd' ? '$' + guruhla(Math.floor(n / 100)) + (n % 100 ? '.' + String(n % 100).padStart(2, '0') : '') : guruhla(n) + '\u00a0' + TR("so'm");
const bugun = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const nomi = g => g.nom || TR("Jamg'arma"), shu = () => location.hash === '#maqsad';
// server bilan bir xil hisob (src/maqsad.js, oyiga)
function oyiga(g) {
  const k = g.m && Math.round((Date.parse(g.m) - Date.parse(bugun())) / 86400e3), y = g.p ? 100 : 1000;
  return !k || k <= 0 || g.y >= g.s ? 0 : Math.min(g.s - g.y, Math.ceil((g.s - g.y) / Math.max(1, Math.round(k / 30.44)) / y) * y);
}
function chiz() {
  const r = window.MAQSADLAR;
  if (!r) return $('maqsadlar').innerHTML = `<p style="padding-top:18px">${TR('Yuklanmoqda…')}</p>`;
  $('maqsadlar').innerHTML = r.length ? r.map((g, n) => {
    const f = Math.min(100, Math.floor(100 * g.y / g.s)), o = oyiga(g);
    return `<button class="maq" data-id="${esc(g.id)}" style="--c:var(--s${[1, 5, 3, 7, 2, 6, 4, 8][n % 8]})"><span class="bir"><span class="tl"><svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM16.500 12a4.500 4.500 0 1 1-9 0 4.500 4.500 0 0 1 9 0zM12 12h.01"/></svg></span><b>${esc(nomi(g))}</b><b>${f}%</b></span><span class="yol"><i style="width:${f}%"></i></span><span class="ust"><span>${pul(g.y, g.p)}</span><small>${pul(g.s, g.p)}</small></span><small>${g.y >= g.s ? TR("Yig'ib bo'ldingiz!") : `${TR('Qoldi')}: ${pul(g.s - g.y, g.p)}`}${o ? `. ${TR('Oyiga')} ${pul(o, g.p)}, ${TR('muddat')} ${g.m.split('-').reverse().join('.')}` : ''}</small></button>`;
  }).join('') : `<div class="bosh" style="margin-top:16px"><p style="margin:0">${TR("Hali maqsad yo'q. Pastga shunday yozing: telefon uchun 5 mln yig'moqchiman")}</p></div>`;
}
function bolim() {
  const q = shu();
  $('maqsadlar').hidden = !q;
  if (!q) return;
  document.querySelector('.oy').hidden = true;
  $('kartab').hidden = $('yozuvlar').hidden = $('hisobot').hidden = $('qarzlar').hidden = true; $('f').hidden = false;
  $('matn').placeholder = TR("telefon uchun 5 mln yig'moqchiman");
  document.querySelectorAll('nav a').forEach(a => a.hash === '#maqsad' ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  chiz();
}
let hozir;
$('maqsadlar').onclick = e => {
  hozir = window.MAQSADLAR.find(g => g.id === e.target.closest('[data-id]')?.dataset.id);
  if (!hozir) return;
  $('mt').textContent = nomi(hozir); $('mhol').textContent = `${pul(hozir.y, hozir.p)} / ${pul(hozir.s, hozir.p)}`;
  $('msn').textContent = TR(hozir.p ? 'Summa, dollar' : "Summa, so'm"); $('msumma').inputMode = hozir.p ? 'decimal' : 'numeric'; $('msumma').value = ''; $('mxato').textContent = ''; $('mol').hidden = !hozir.y; $('md').showModal();
};
let band = false;
async function yubor(d) {
  if (band) return;
  band = true;
  try { const { javob } = await window.maqsadSorov({ id: hozir.id, ...d }); $('md').close(); window.ayt(javob ? javob.join('. ').replace(/[▓░]+ /g, '').replace(/\n+/g, ', ') : TR("Maqsad o'chirildi")); }
  catch { $('mxato').textContent = TR("Saqlanmadi. Qayta urinib ko'ring."); }
  band = false;
}
function summa(yon) {
  const x = $('msumma').value.trim(), s = (hozir.p ? /^\d[\d\s]*([.,]\d{1,2})?$/ : /^\d[\d\s]*$/).test(x) ? Math.round(+x.replace(/\s/g, '').replace(',', '.') * (hozir.p ? 100 : 1)) : 0;
  if (!(s > 0 && s <= 1e11)) return $('mxato').textContent = TR("Summani faqat raqam bilan yozing, masalan 35000.");
  yubor({ s: yon * s, yid: Date.now().toString(36) + Math.random().toString(36).slice(2, 7) });
}
$('mf').onsubmit = e => { e.preventDefault(); summa(1); };
$('mol').onclick = () => summa(-1);
$('myop').onclick = () => $('md').close();
$('mochir').onclick = () => T.showConfirm(TR("Maqsad o'chirilsinmi? Balansingiz o'zgarmaydi."), ha => ha && yubor({ amal: 'ochir' }));
addEventListener('hashchange', bolim);
addEventListener('qarzlar', () => { if (shu()) chiz(); });
bolim();

// --- oy yakuni rasmi: telefonning o'zida chiziladi, summalar faqat odam xohlasa ko'rinadi ---
const RANG = { '--s1': '#338ced', '--s2': '#e76624', '--s3': '#00a888', '--s4': '#d28e05', '--s5': '#e24d8b', '--s6': '#0aac23', '--s7': '#9887ef', '--s8': '#eb6263', '--qol': '#73847b' };
let yoy = null, ochiq = false;
function rasm() {
  const d = window.oyMalumot(yoy), c = $('yc'), x = c.getContext('2d'), W = c.width = 1080, H = c.height = 1350, F = 'Inter, system-ui, sans-serif', S = '"Space Grotesk", Inter, sans-serif';
  const yoz = (t, X, Y, o, r, q = 'left', eng = W) => { x.fillStyle = r; x.textAlign = q; let [v, f] = o, n = v; do { x.font = f.replace('$', n + 'px'); n -= 2; } while (x.measureText(t).width > eng && n > 20); x.fillText(t, X, Y); };
  const g = x.createRadialGradient(W, 0, 0, W, 0, 1500); g.addColorStop(0, '#128a59'); g.addColorStop(.45, '#0b6a45'); g.addColorStop(1, '#063322'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  yoz(TR('Mening oyim'), 80, 130, [40, `500 $ ${F}`], '#8fecc0'); yoz(d.nom, 80, 222, [84, `500 $ ${S}`], '#fff', 'left', 920);
  if (d.avval && !d.tugamagan) { const n = Math.round(100 * (d.jami - d.avval) / d.avval), t = n ? `${TR("O'tgan oydan")} ${Math.abs(n)}% ${TR(n > 0 ? "ko'p" : 'kam')}` : TR("O'tgan oy bilan bir xil"); yoz(t, 80, 290, [38, `500 $ ${F}`], n < 0 ? '#8fecc0' : '#ffe08a', 'left', 920); }
  const kat = d.kat.slice(0, 5), qol = d.kat.slice(5).reduce((a, k) => a + k.s, 0), b = [...kat, ...qol ? [{ nom: TR('Qolganlari'), s: qol, rang: '--qol' }] : []];
  // bir xil rangli bo'laklar yonma-yon turib qolmasin
  let bir = false; for (const k of b) if (k.rang === '--qol') { if (bir) k.r = '#a9b8b0'; bir = true; }
  let a = -Math.PI / 2; const cx = W / 2, cy = 560, R = 190, oraliq = b.length > 1 ? .025 : 0;
  x.lineWidth = 74; for (const k of b) { const l = 2 * Math.PI * k.s / d.jami; x.strokeStyle = k.r || RANG[k.rang]; x.beginPath(); x.arc(cx, cy, R, a + oraliq / 2, a + Math.max(l - oraliq / 2, .012)); x.stroke(); a += l; }
  if (ochiq) { yoz(TR('Jami chiqim'), cx, cy - 22, [32, `500 $ ${F}`], '#cfe6da', 'center'); yoz(d.pul(d.jami), cx, cy + 34, [48, `500 $ ${S}`], '#fff', 'center', 280); }
  else { yoz(String(d.soni), cx, cy + 14, [92, `500 $ ${S}`], '#fff', 'center', 280); yoz(TR('ta xarajat'), cx, cy + 62, [32, `500 $ ${F}`], '#cfe6da', 'center'); }
  b.forEach((k, i) => {
    const Y = 868 + i * 66, f = 100 * k.s / d.jami, t = (f < 1 ? '<1' : Math.round(f)) + '%' + (ochiq ? `  ${d.pul(k.s)}` : '');
    x.fillStyle = k.r || RANG[k.rang]; x.beginPath(); x.arc(98, Y - 13, 17, 0, 7); x.fill();
    yoz(t, 1000, Y, [40, `600 $ ${F}`], '#fff', 'right'); const w = x.measureText(t).width; yoz(k.nom, 140, Y, [40, `500 $ ${F}`], '#fff', 'left', 840 - w);
  });
  x.fillStyle = '#ffffff24'; x.fillRect(80, 1246, 920, 2); yoz("Cho'ntak AI", 80, 1310, [42, `600 $ ${F}`], '#fff'); if (window.BOT) yoz('@' + window.BOT, 1000, 1310, [36, `500 $ ${F}`], '#8fecc0', 'right', 600);
}
window.yakunOch = async o => {
  yoy = o; ochiq = false; $('yxato').textContent = ''; $('ysum').checked = false; $('yyub').disabled = false; $('yd').dataset.oy = o;
  await Promise.all(['500 40px Inter', '600 40px Inter', '500 40px "Space Grotesk"'].map(f => document.fonts.load(f, "Aʻ'я").catch(() => {})));
  rasm(); if (!$('yd').open) $('yd').showModal();
};
$('ysum').onchange = () => { ochiq = $('ysum').checked; rasm(); };
$('yyop').onclick = () => $('yd').close();
$('yyub').onclick = async () => {
  $('yyub').disabled = true; $('yxato').textContent = TR('Yuborilmoqda…');
  try { await window.rasmSorov(await new Promise((h, x) => $('yc').toBlob(b => b ? h(b) : x(Error('rasm')), 'image/jpeg', .9))); $('yd').close(); window.ayt(TR("Rasm botga yuborildi. Uni do'stlaringizga ulashing.")); T.showPopup?.({ message: TR("Rasm botga yuborildi. Uni do'stlaringizga ulashing."), buttons: [{ type: 'ok' }] }); }
  catch { $('yxato').textContent = TR("Rasm yuborilmadi. Internetni tekshirib, qayta urinib ko'ring."); $('yyub').disabled = false; }
};
// botdagi "Chiroyli rasm" tugmasi: ?yakun=2026-12
const soralgan = new URLSearchParams(location.search).get('yakun');
if (/^\d{4}-(0\d|1[0-2])$/.test(soralgan || '')) {
  const f = () => { const d = window.oyMalumot?.(soralgan); if (!d?.tayyor) return setTimeout(f, 150); history.replaceState(null, '', location.pathname + location.hash); if (d.soni) window.yakunOch(soralgan); else window.ayt(TR("Bu oyda xarajat yo'q, rasm qiladigan narsa ham yo'q.")); };
  f();
}
}
