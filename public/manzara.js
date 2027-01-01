// Balans kartasidagi milliy manzaralar. Ranglari tanlangan mavzudan olinadi (.m1 - devor, .m2 - orqa qator, .m3 - peshtoq ichi, .m4 - koshin)
{
const Y = 112;                                   // yer chizig'i, pastida kirim-chiqim kataklari turadi
const n = v => +v.toFixed(1);
const t4 = (x, y, w, h) => `<rect class="m1" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"/>`;
const ravoq = (x, b, w, h, c) => `<path class="${c}" d="M${n(x - w / 2)} ${b}V${n(b - h * .55)}Q${n(x - w / 2)} ${n(b - h * .82)} ${x} ${n(b - h)}Q${n(x + w / 2)} ${n(b - h * .82)} ${n(x + w / 2)} ${n(b - h * .55)}V${b}Z"/>`;
// gumbaz: bo'yin, qovurg'ali qubba, oltin uch
const gumbaz = (x, b, w, h) => { const q = w / 2, y = b - h * .3, u = h * .7, d = k => `M${n(x + q * .8 * k)} ${n(y)}C${n(x + q * 1.25 * k)} ${n(y - u * .45)} ${n(x + q * .7 * k)} ${n(y - u * .78)} ${x} ${n(y - u)}`;
  return t4(x - q * .74, y, q * 1.48, h * .3) + `<path class="m4" d="${d(-1)}C${n(x + q * .7)} ${n(y - u * .78)} ${n(x + q * 1.25)} ${n(y - u * .45)} ${n(x + q * .8)} ${n(y)}Z"/>` + `<path class="mq" d="${[-.62, -.3, 0, .3, .62].map(d).join('')}"/>` + `<path class="mo" d="M${x} ${n(y - u)}v-7"/><circle class="mz" cx="${x}" cy="${n(y - u - 4)}" r="1.5"/>`; };
// minora: tepaga torayadi, belbog'lari va qafasasi bor
const minora = (x, b, w, h, q = 4) => { const a = w / 2, k = w * .33, e = y => n(a + (k - a) * y); let s = `<path class="m1" d="M${n(x - a)} ${b}L${n(x - k)} ${n(b - h)}H${n(x + k)}L${n(x + a)} ${b}Z"/>`;
  for (let i = 1; i <= q; i++) { const y = i / (q + 1); s += `<path class="mb" d="M${n(x - e(y))} ${n(b - h * y)}H${n(x + e(y))}"/>`; }
  return s + `<path class="m1" d="M${n(x - k)} ${n(b - h)}L${n(x - a * 1.05)} ${n(b - h - 4)}V${n(b - h - 9)}H${n(x + a * 1.05)}V${n(b - h - 4)}L${n(x + k)} ${n(b - h)}Z"/><path class="mb" d="M${n(x - a)} ${n(b - h - 6)}H${n(x + a)}"/>`; };
// peshtoq: baland devor, katta ravoq, koshin hoshiya
const peshtoq = (x, b, w, h) => t4(x - w / 2, b - h, w, h) + `<rect class="mh" x="${n(x - w / 2 + 3)}" y="${n(b - h + 3)}" width="${n(w - 6)}" height="${n(h)}"/>` + ravoq(x, b, w * .6, h * .8, 'm3') + ravoq(x, b, w * .24, h * .34, 'mz');
const qanot = (x, b, w, h, s) => t4(x, b - h, w, h) + Array.from({ length: s }, (_, i) => ravoq(n(x + w * (i + .5) / s), b, w / s * .56, h * .74, 'm3')).join('');
const kungura = (x, b, w, h) => { let d = `M${x} ${b}V${b - h}`; for (let i = 0; i < w / 8; i++) d += 'h4v-4h4v4'; return `<path class="m1" d="${d}V${b}Z"/>`; };
const SAHNA = {
  // Ulug'bek, Tillakori, Sherdor
  registon: qanot(118, Y, 124, 32, 7) + gumbaz(146, Y - 30, 36, 44) + peshtoq(184, Y, 42, 60)
    + qanot(22, Y, 80, 36, 4) + peshtoq(62, Y, 50, 76) + minora(18, Y, 13, 84) + minora(107, Y, 13, 84)
    + qanot(258, Y, 80, 36, 4) + gumbaz(276, Y - 34, 25, 40) + gumbaz(326, Y - 34, 25, 40) + peshtoq(301, Y, 50, 76) + minora(253, Y, 13, 84) + minora(348, Y, 13, 84),
  // Kalta minor va Islomxo'ja minorasi
  xiva: kungura(0, Y, 360, 26) + qanot(150, Y, 92, 38, 5) + peshtoq(196, Y, 46, 62) + minora(84, Y, 62, 66, 6) + gumbaz(262, Y - 24, 36, 46) + minora(312, Y, 24, 112, 9) + minora(22, Y, 11, 50, 3),
  // Minorai Kalon va Mir Arab
  buxoro: qanot(112, Y, 222, 36, 11) + gumbaz(164, Y - 34, 42, 58) + gumbaz(282, Y - 34, 42, 58) + peshtoq(223, Y, 54, 74) + minora(64, Y, 29, 106, 9) + kungura(0, Y, 44, 30) + t4(334, Y - 44, 26, 44),
  // Go'ri Amir
  amir: qanot(40, Y, 280, 28, 13) + gumbaz(180, Y - 24, 84, 92) + peshtoq(180, Y, 56, 50) + minora(108, Y, 15, 92) + minora(252, Y, 15, 92) + kungura(0, Y, 40, 20) + kungura(320, Y, 40, 20),
};
const JOY = { yashil: 'registon', feruza: 'registon', moviy: 'xiva', anor: 'xiva', binafsha: 'buxoro', olov: 'buxoro', atlas: 'amir', pushti: 'amir', tun: 'registon' };
// sakkiz qirrali yulduzlar (girih)
const GIRIH = '<defs><pattern id="girih" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M9 9h18v18H9zM18 5.300L30.700 18 18 30.700 5.300 18zM0 18h5.300M30.700 18H36M18 0v5.300M18 30.700V36" fill="none" stroke="#fff" stroke-width=".9"/></pattern></defs><rect y="-252" width="360" height="364" fill="url(#girih)" opacity=".09"/>';
window.MANZARA = r => `<svg viewBox="0 0 360 200" aria-hidden="true">${GIRIH}<path class="moy" d="M240 -72a15 15 0 1 0 9 26a12.500 12.500 0 0 1 -9 -26z"/><path class="moy" d="M258 -66h.01M266 -56h.01M257 -50h.01" stroke="#ffe9b8" stroke-width="2.600" stroke-linecap="round"/>${SAHNA[JOY[r] || 'registon']}<rect class="m1" y="${Y - .5}" width="360" height="90"/></svg>`;
}
