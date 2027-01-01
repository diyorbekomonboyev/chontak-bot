// Bosh sahifadagi yordamchilar: summa oynasi, birinchi tanishuv va pulni himoyalash (faqat Telegram ilovasida)
{
const $ = id => document.getElementById(id), MING = n => n * 1000, MLN = n => n * 1e6;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const guruhla = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
let hozir = null;
/** Tanga savol beradi: tugma yoki o'z summasi. ok(summa) xato matnini qaytarsa oyna yopilmaydi */
function summaSor(o) {
  hozir = o;
  $('sq').innerHTML = o.qadam ? [1, 2, 3].map(n => `<i class="${n <= o.qadam ? 'on' : ''}"></i>`).join('') : ''; $('sq').hidden = !o.qadam;
  $('st').textContent = o.sar; $('stanga').innerHTML = TANGA(o.kayf || 0); $('sxato').textContent = '';
  $('stan').innerHTML = (o.tanlov || o.summalar).map((x, i) => `<button type="button" data-i="${i}">${o.tanlov ? `<b aria-hidden="true">${x.b}</b>${esc(x.n)}` : guruhla(x)}</button>`).join(''); $('stan').className = o.tanlov ? 'narsa' : 'sonlar';
  $('sin').hidden = $('sok').hidden = !!o.tanlov; $('ssum').value = ''; $('sok').textContent = o.tugma || TR('Yozish'); $('sbek').textContent = o.bekor || TR('Yopish');
  if (!$('sd').open) $('sd').showModal();
  $('st').focus?.();
}
let band = false;
async function tugat(x) {
  if (band || !hozir) return;
  band = true; $('sd').classList.add('kut');
  const o = hozir; let xato;
  try { xato = await o.ok(x); } catch { xato = TR("Saqlanmadi. Qayta urinib ko'ring."); }
  band = false; $('sd').classList.remove('kut');
  if (xato) $('sxato').textContent = xato; else if (hozir === o) $('sd').close();
}
$('stan').onclick = e => { const b = e.target.closest('[data-i]'); if (b) tugat((hozir.tanlov || hozir.summalar)[+b.dataset.i]); };
$('ssum').oninput = () => { const q = $('ssum').value.replace(/\D/g, '').slice(0, 12); $('ssum').value = q ? guruhla(+q).replaceAll('\u00a0', ' ') : ''; $('sxato').textContent = ''; };
$('sf').onsubmit = e => {
  e.preventDefault(); if (hozir.tanlov) return;
  const s = +$('ssum').value.replace(/\D/g, '');
  if (!s) return $('sxato').textContent = TR('Summani yozing yoki tugmani bosing.');
  if (s < 1000) return $('sxato').textContent = `${TR("To'liq yozing, masalan")}: ${guruhla(s * 1000)}`;
  if (s > 1e11) return $('sxato').textContent = TR('Summa juda katta chiqdi, tekshirib qayta yozing.');
  tugat(s);
};
$('sbek').onclick = () => { if (band) return; const o = hozir; if (o.keyin) o.keyin(); else $('sd').close(); };
$('sd').onclose = () => { const o = hozir; hozir = null; o?.yopildi?.(); };
window.summaSor = summaSor;

// --- gaplar serverga oddiy matn bo'lib boradi, botdagi bilan bir xil ishlaydi ---
const gap = async (uz, ru) => { const { javob } = await window.qarzSorov({ id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), matn: TIL === 'ru' ? ru : uz }); return javob ? null : TR("Saqlanmadi. Qayta urinib ko'ring."); };
window.limitSor = (o = {}) => window.qarzSorov && summaSor({ sar: TR("Kuniga qancha sarflaysiz? Har kuni shu cho'ntakdan hisoblab boraman."), kayf: 1, summalar: [50, 100, 150, 200, 300, 500].map(MING), tugma: TR("Limit qo'yish"), ok: s => gap(`kunlik limit ${s} so'm`, `лимит на день ${s} сум`), ...o });

// --- tanishuv: uchta qisqa savol, istalganini tashlab ketsa bo'ladi ---
const MAQSAD = [['📱', 'Telefon', 'телефон', [3, 5, 10, 15]], ['🚗', 'Mashina', 'машина', [50, 100, 150, 200]], ['💍', "To'y", 'свадьба', [30, 50, 100, 150]], ['🏠', 'Uy', 'дом', [100, 200, 400, 600]], ['🎓', "O'qish", 'учёба', [5, 10, 15, 25]], ['🕋', 'Umra', 'умра', [15, 20, 25, 40]]];
let boshlandi = false;
const belgila = () => { try { localStorage.tanish = 1; } catch {} };
function tugadi() {
  belgila(); hozir = null; $('sd').close();
  $('tez').classList.add('chaqir'); setTimeout(() => $('tez').classList.remove('chaqir'), 6000);
  document.querySelector('main').scrollTop = 0; window.ayt?.(TR("Tayyor! Endi bugungi xarajatingizni bosing 👆"));
}
const keyin = TR("O'tkazib yuborish");
const q3 = () => summaSor({ qadam: 3, kayf: 0, sar: TR("Bu yil nimaga pul yig'amiz?"), tanlov: MAQSAD.map(x => ({ b: x[0], n: TR(x[1]), x })), bekor: keyin, keyin: tugadi, yopildi: belgila, ok: async t => { q3s(t.x); } });
const q3s = ([, n, ru, s]) => summaSor({ qadam: 3, kayf: 1, sar: `${TR(n)}: ${TR("qancha yig'amiz?")}`, summalar: s.map(MLN), tugma: TR("Maqsad qo'yish"), bekor: keyin, keyin: tugadi, yopildi: belgila, ok: async v => { const x = await gap(`${n.toLowerCase()} uchun ${v} so'm yig'moqchiman`, `цель ${ru} ${v} сум`); if (x) return x; tugadi(); } });
const q2 = () => window.limitSor({ qadam: 2, bekor: keyin, keyin: q3, yopildi: belgila, ok: async s => { const x = await gap(`kunlik limit ${s} so'm`, `лимит на день ${s} сум`); if (x) return x; q3(); } });
const q1 = () => summaSor({ qadam: 1, kayf: 0, sar: TR("Assalomu alaykum! Hozir qancha pulingiz bor? Taxminan bo'lsa ham bo'ladi."), summalar: [MING(200), MING(500), MLN(1), MLN(2), MLN(5), MLN(10)], tugma: TR('Davom etish'), bekor: keyin, keyin: q2, yopildi: belgila, ok: async s => { const x = await gap(`balans ${s} so'm`, `баланс ${s} сум`); if (x) return x; q2(); } });
window.tanishuv = bosh => {
  let eski; try { eski = localStorage.tanish; } catch {}
  if (boshlandi || eski || !bosh || !window.qarzSorov || window.KUNLIK || window.QARZLAR?.length || window.MAQSADLAR?.length || document.querySelector('dialog[open]') || /yakun=/.test(location.search)) return;
  boshlandi = true; window.BOSHLANGICH || window.BOSHLANGICH_U ? q2() : q1();
};

// --- pulni himoyalash ---
const F = Firib.M[TIL] || Firib.M.uz;
$('xt').textContent = F.sar;
$('xich').innerHTML = `<details><summary>${esc(F.ketdi)}</summary><p>${esc(F.tez)}</p><ol>${F.qadam.map(q => `<li>${esc(q)}</li>`).join('')}</ol><a class="asos qong" href="tel:102">${esc(F.qong)}</a></details>
<label>${esc(F.tekshir)}<textarea id="xm" rows="4" maxlength="4000" placeholder="${esc(F.joy)}"></textarea></label><p class="may">${esc(F.maxfiy)}</p><div id="xj" role="status"></div>`;
$('xtek').textContent = F.tugma;
$('qalqon').onclick = () => { $('xm').value = ''; $('xj').innerHTML = ''; $('xich').querySelector('details').open = false; $('xd').showModal(); };
$('xtek').onclick = () => {
  const t = $('xm').value.trim(), j = t && Firib.javob(TIL, t);
  $('xj').innerHTML = !t ? `<p>${esc(F.bosh)}</p>` : `<b>${esc(j.bosh)}</b>${j.royxat.length ? `<ul>${j.royxat.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}<p>${esc(j.oxir)}</p>`;
  $('xj').scrollIntoView({ block: 'nearest' });
};
$('xyop').onclick = () => $('xd').close();
}
