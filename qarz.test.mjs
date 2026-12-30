// Qarz gaplarini sinaydi (bugun: 2026-12-30, chorshanba)
import assert from 'assert';
import { qarzTahlil } from './src/qarz.js';
const B = '2026-12-30', OCH = [{ id: '1', b: 'b', ism: 'Olim' }, { id: '2', b: 'o', ism: 'Anvar aka' }, { id: '3', b: 'b', ism: 'Sardor aka' }, { id: '4', b: 'b', ism: 'Sardor kichik' }];
const k = a => a.tur === 'oddiy' ? ['oddiy', a.y.summa, a.y.kategoriya] : a.tur === 'muddat' ? ['muddat', a.mos[0].id, a.m] :
  [a.tur, a.b, a.ism, a.s, ...(a.tur === 'yangi' ? [a.m, a.naqd] : [a.mos === 'kop' ? 'kop' : a.mos.map(x => x.id).join()])];
const Y = (b, ism, s, m = null, naqd = true) => [['yangi', b, ism, s, m, naqd]], Q = (b, ism, s, id) => [['qaytish', b, ism, s, id]];
const T = [
  ["Olimga 500 ming qarz berdim", Y('b', 'Olim', 5e5)],
  ["Olimga 500 ming qarz berdim, 15-yanvargacha", Y('b', 'Olim', 5e5, '2027-01-15')],
  ["Олимга 500 минг қарз бердим 15 январгача", Y('b', 'Olim', 5e5, '2027-01-15')],
  ["Anvar akadan 1 mln 200 ming qarz oldim, 20.01.2027 gacha", Y('o', 'Anvar aka', 12e5, '2027-01-20')],
  ["Otabekka 200 ming qarz berdim bir haftaga", Y('b', 'Otabek', 2e5, '2027-01-06')],
  ["Olim mendan 300 ming qarz oldi, ertaga qaytaradi", Y('b', 'Olim', 3e5, '2026-12-31')],
  ["Malika menga 100 ming qarz berdi", Y('o', 'Malika', 1e5)],
  ["Olim menga 500 ming qarzdor", Y('b', 'Olim', 5e5, null, false)],
  ["Men Olimga 500 ming qarzman", Y('o', 'Olim', 5e5, null, false)],
  ["Akamdan 2 mln qarzim bor", Y('o', 'Akam', 2e6, null, false)],
  ["Do'kondan qarzga non oldim 20 ming", Y('o', "Do'kon", 2e4, null, false)],
  ["Olimga 500 ming qarz", Y('b', 'Olim', 5e5)], ["Olimdan 500 ming qarz", Y('o', 'Olim', 5e5)],
  ["Jumaga 50 ming qarz berdim", Y('b', 'Juma', 5e4)], ["Olimga 50 ming qarz berdim jumagacha", Y('b', 'Olim', 5e4, '2027-01-01')],
  ["Olimga 50 ming qarz berdim, oy oxirigacha", Y('b', 'Olim', 5e4, '2026-12-31')],
  ["Olimga 50 ming qarz berdim 3 kundan keyin qaytaradi", Y('b', 'Olim', 5e4, '2027-01-02')],
  ["Olimga 50 ming qarz berdim 5-sanagacha", Y('b', 'Olim', 5e4, '2027-01-05')],
  ["Olimga 1.05 mln qarz berdim", Y('b', 'Olim', 105e4)], ["Olgaga 90 ming qarz berdim", Y('b', 'Olga', 9e4)],
  ["Olimga 31.12 gacha 70 ming qarz berdim", Y('b', 'Olim', 7e4, '2026-12-31')],
  ["5-dekabrda Olimga 500 ming qarz berdim, 15-yanvargacha", Y('b', 'Olim', 5e5, '2027-01-15')],
  ["Olimga 500 ming, Anvarga 200 ming qarz berdim", [...Y('b', 'Olim', 5e5), ...Y('b', 'Anvar', 2e5)]],
  ["obed 35 ming, Olimga 500 ming qarz berdim", [['oddiy', 35000, 'ovqat'], ...Y('b', 'Olim', 5e5)]],
  ["Olim 200 ming qaytardi", Q('b', 'Olim', 2e5, '1')], ["Olim qarzini qaytardi", Q('b', 'Olim', null, '1')], ["Olim 200 ming qarzini berdi", Q('b', 'Olim', 2e5, '1')],
  ["Anvar akaga 100 ming qarzimni qaytardim", Q('o', 'Anvar aka', 1e5, '2')], ["Anvarga qarzimni to'ladim", Q('o', 'Anvar', null, '2')],
  ["Olimdan qarzimni oldim 100 ming", Q('b', 'Olim', 1e5, '1')], ["Sardor 10 ming qarzini qaytardi", Q('b', 'Sardor', 1e4, 'kop')],
  ["Vali 10 ming qarzini qaytardi", Q('b', 'Vali', 1e4, '')], ["Olim 20-yanvarda qaytaradi", [['muddat', '1', '2027-01-20']]],
];
for (const [m, r] of T) { let x; try { x = qarzTahlil(m, B, OCH); assert.deepEqual(x?.amallar?.map(k), r); } catch (e) { console.log('XATO', m, JSON.stringify(x), 'kutilgan', JSON.stringify(r)); process.exitCode = 1; } }
for (const m of ["obed 35 ming", "do'konga 200 ming qaytardi", "kredit 1 mln to'ladim", "Vali 200 ming qaytardi", "telefon puli to'ladim 50 ming", "Olimga 50 ming berdim"]) if (qarzTahlil(m, B, OCH)) { console.log('ORTIQCHA', m, JSON.stringify(qarzTahlil(m, B, OCH))); process.exitCode = 1; }
for (const [m, x] of [["qarz oldim 1 mln", 'kim'], ["Olim 500 ming qarz", 'yon'], ["Olimga qarz berdim", 'summa'], ["Olim qarzining yarmini qaytardi", 'qancha'], ["Olimga 35 qarz berdim", 'kichik'], ["Olimga 100 dollar qarz berdim", 'valyuta'],
  ["Olimga 5 ming qarz berdim 3-yanvargacha, Anvarga 6 ming 9-yanvargacha", 'sana']]) { const r = qarzTahlil(m, B, OCH); if (r?.xato !== x) { console.log('XATO', m, JSON.stringify(r)); process.exitCode = 1; } }
for (const m of ['qarzlar', 'qarzlarim', 'Qarzlarimni ko\'rsat']) if (!qarzTahlil(m, B, OCH)?.royxat) { console.log('ROYXAT', m, JSON.stringify(qarzTahlil(m, B, OCH))); process.exitCode = 1; }
assert.equal(qarzTahlil(T[21][0], B, OCH).amallar[0].d, '2026-12-05');
if (!process.exitCode) console.log("Qarz gaplari: hammasi to'g'ri");
