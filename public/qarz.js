// "Qarzlar" bo'limi (faqat Telegram ilovasida). Hisob-kitob serverda bo'ladi.
if (window.qarzSorov) {
const $ = id => document.getElementById(id), T = window.Telegram.WebApp;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const pul = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0' + TR("so'm");
const bugun = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
let vaqt;
function ayt(matn, xato) {
  clearTimeout(vaqt);
  const x = $('xabar'), s = document.createElement('span');
  s.textContent = matn; x.className = xato ? 'xato' : ''; x.replaceChildren(...matn ? [s] : []);
  if (matn && !xato) vaqt = setTimeout(() => ayt(''), 8000);
}
const shu = () => location.hash === '#qarz';
function chiz() {
  const r = window.QARZLAR;
  if (!r) return $('qarzlar').innerHTML = '<p style="padding-top:18px">' + TR('Yuklanmoqda…') + '</p>';
  const jami = b => r.reduce((a, q) => a + (q.b === b ? q.r : 0), 0), b = bugun();
  const qism = (y, sar) => {
    const x = r.filter(q => q.b === y);
    return !x.length ? '' : `<h3>${sar}</h3><div class="guruh">` + x.map(q => `<button class="qator" data-id="${esc(q.id)}" style="--c:${y === 'b' ? 'var(--m)' : 'var(--red)'}"><i><svg class="b" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21c0-5 3-7 8-7s8 2 8 7"/></svg></i><span>${esc(q.ism)}</span><b>${pul(q.r)}</b><small class="${q.m && q.m < b ? 'otgan' : ''}">${q.m ? `${q.m.split('-').reverse().join('.')}${q.m < b ? `, ${TR("muddati o'tgan")}` : q.m === b ? `, ${TR('bugun')}` : ''}` : TR('Muddatsiz')}${q.r < q.s ? `, ${TR('jami')} ${pul(q.s)}` : ''}</small></button>`).join('') + '</div>';
  };
  $('qarzlar').innerHTML = `<div class="qjami"><p>${TR('Sizga qaytarishadi')}<b>${pul(jami('b'))}</b></p><p>${TR('Siz qaytarasiz')}<b>${pul(jami('o'))}</b></p></div>` +
    (r.length ? qism('b', TR('Sizga qarz')) + qism('o', TR('Sizning qarzingiz')) : `<div class="bosh" style="margin-top:16px"><p style="margin:0">${TR("Ochiq qarz yo'q. Pastga shunday yozing: Olimga 500 ming qarz berdim, 15-yanvargacha")}</p></div>`);
}
function bolim() {
  const q = shu();
  $('qarzlar').hidden = !q; document.querySelector('.oy').hidden = q;
  $('matn').placeholder = TR(q ? 'Olimga 500 ming qarz berdim' : 'obed 35 ming');
  if (!q) return;
  $('kartab').hidden = $('yozuvlar').hidden = $('hisobot').hidden = true; $('f').hidden = false;
  document.querySelectorAll('nav a').forEach(a => a.hash === '#qarz' ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  chiz();
}
async function amal(d) {
  try {
    const { javob } = await window.qarzSorov(d);
    if (javob) ayt(javob.map(x => x.replace(/\n+/g, ', ')).join('. '));
    return { javob };
  } catch { ayt(TR("Saqlanmadi. Internetni tekshirib, qayta urinib ko'ring."), true); return { xato: true }; }
}
$('qarzlar').onclick = e => {
  const id = e.target.closest('[data-id]')?.dataset.id, q = id && window.QARZLAR.find(x => x.id === id);
  if (!q) return;
  T.showPopup({ title: q.ism, message: `${TR(q.b === 'b' ? 'Sizga qarz' : 'Sizning qarzingiz')}: ${pul(q.r)}`, buttons: [
    { id: 'yop', type: 'default', text: TR(q.b === 'b' ? 'Hammasi qaytdi' : "Hammasini to'ladim") }, { id: 'ochir', type: 'destructive', text: TR("Qarzni o'chirish") }, { type: 'cancel' }] },
  async b => { if ((b === 'yop' || b === 'ochir') && !(await amal({ amal: b, id })).xato && b === 'ochir') ayt(TR("Qarz o'chirildi")); });
};
// Qarz haqidagi gapni server tushunadi; qolganini app.js o'zi yozadi
let otkaz = false, band = false;
document.addEventListener('submit', async e => {
  if (e.target !== $('f') || otkaz) return;
  const matn = $('matn').value.trim();
  if (!shu() && !/qarz|nasiya|qaytar|[қк]арз|насия|[қк]айтар|^\/?balans|^баланс|limit|лимит|har\s+oy|[ҳх]ар\s+ой|кажд(ый|ое|ого)|ежемесячно|дол[гж]|одолж|занял|взаймы|верн[уеё]/i.test(matn)) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (!matn || band) return;
  band = true; ayt(TR('Saqlanmoqda…'));
  const { javob, xato } = await amal({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), matn });
  band = false;
  if (xato) return;
  if (javob) { if ($('matn').value.trim() === matn && javob.some(x => /^(🤝|✅|🟢|🔴|🎯|🔁)/u.test(x))) $('matn').value = ''; return; }
  otkaz = true; $('f').requestSubmit(); otkaz = false;
}, true);
addEventListener('hashchange', bolim);
addEventListener('qarzlar', () => { if (shu()) chiz(); });
bolim();
}
