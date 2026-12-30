// tahlil.py ning JavaScript nusxasi: oddiy gapdan summa, tur, kategoriya va sanani ajratadi.
const Tahlil = (() => {
const KIRIM = 'kirim', CHIQIM = 'chiqim', ENG_KICHIK = 100, ENG_KATTA = 1e11;
const KATEGORIYALAR = {"ovqat": ["Ovqat", "chiqim", "obed abed tushlik nonushta kechki ovqat taom osh palov somsa lagmon shashlik kabob kafe restoran oshxona choyxona choy kofe qahva lavash burger pitsa fastfud donar xotdog manti norin shorva mastava chuchvara qozonkabob tandir_gosht qovurma_gosht qovurdoq dimlama moshxorda mampar shavla dolma hasib gumma xonim_ovqat beshbarmoq kuksi sushi rolli steyk kotlet pyure salat sup borsh okroshka gamburger chizburger fri naggets doner shaurma sendvich tost blin omlet quymoq desert pirojki cheburek fastfood kfc evos maxway feedup les_ailes hotdog pizza lagman plov manty kabab turka_kofe latte kapuchino amerikano espresso kok_choy qora_choy pishiriq zavtrak ujin tamaddi mcdonalds makdonalds max_way feed_up bellissimo starbucks cappuccino americano hot_dog hot_-_dog fast_food fast_-_food cheeseburger hamburger yaponamama uzum_tezkor express_24"], "bozor": ["Oziq-ovqat", "chiqim", "bozor bozorlik non sut gosht tuxum yog guruch un! shakar meva sabzavot kartoshka piyoz pomidor bodring suv kola ichimlik shirinlik tort muzqaymoq qatiq pishloq kolbasa tovuq baliq market supermarket korzinka makro havas magazin dokon mahsulot olma banan nok uzum orik shaftoli gilos olcha olxori xurmo anjir behi anor limon apelsin mandarin kivi ananas mango qovun tarvuz qulupnay klubnika malina greyfrut avokado smorodina jiyda tut nektarin sabzi karam sholgom turp rediska lavlagi baqlajon qalampir bulgor_qalampiri sarimsoq chesnok kokat ukrop kashnich shivit petrushka qovoq qovoqcha kabachok gulkaram brokkoli ismaloq salat_bargi qoziqorin pamidor pomidur kartishka kartoshga bodiring makkajoxori frukt ovosh pepsi fanta sprayt sok sharbat kompot limonad ayron kvas gazli_suv mineral_suv energetik redbull moxito pivo vino aroq kakao kisel patir bulochka baton xleb pechenye konfet shokolad chips saqich zefir vafli marmelad xolva navvot qand asal! murabbo jem qurt kunjut moloko kefir qaymoq smetana tvorog suzma brinza margarin sariyog yogurt chaqaloq_ovqati sosiska qazi qiyma jigar! farsh myaso tuxim kurka bedana seld konserva tushonka makaron grechka loviya noxat nohut mosh perlovka bugdoy suli oson_un tuz ketchup mayonez sirka ziravor murch zira dafna_yaprogi tomat paxta_moyi osimlik_yogi yongoq bodom pista mayiz turshak semichka yeryongoq keshyu salfetka pampers poroshok kir_kukuni idish_yuvish tualet_qogozi paket sigaret coca! cola sprite 7_up red_bull flash! adrenaline lipton nestle snickers mars! twix bounty kitkat milka alpen_gold lays pringles cheetos doritos hydrolife borjomi nescafe jacobs maccoffee chortoq dinay montella nutella oreo orbit! dirol chupa_chups"], "transport": ["Transport", "chiqim", "taksi taxi yandex avtobus metro marshrutka benzin yoqilgi propan metan zapravka moyka mashina moshina poyezd samolyot bilet yol yolkira parkovka jarima balon indrive elektrichka mototsikl velosiped samokat shina akkumulyator moy_almashtirish avtoservis avtomoyka strahovka sugurta texosmotr yolovchi mytaxi uklon uber!"], "uy": ["Uy va kommunal", "chiqim", "ijara kvartira arenda svet elektr gaz kommunal issiq_suv musor chiqindi remont tamir mebel idish gilam parda lampochka lampa sovutgich muzlatgich televizor konditsioner choynak qozon tova piyola tarelka stol stul divan karavot yostiq korpa boyoq sement gisht domofon elektrik santexnik"], "aloqa": ["Aloqa va internet", "chiqim", "internet telefon wifi vayfay paynet beeline ucell uzmobile mobiuz sim trafik telegram_premium netflix youtube obuna noutbuk kompyuter planshet zaryadka zaryadnik naushnik quloqchin chexol tarif ussd humans! wi_fi wi_-_fi uztelecom spotify"], "salomatlik": ["Salomatlik", "chiqim", "dori dorixona apteka shifokor doktor vrach shifoxona kasalxona klinika analiz tish stomatolog ukol vitamin tabletka sirop malham bint shprits rentgen uzi mrt qon_analizi kozoynak linza massaj operatsiya"], "kiyim": ["Kiyim", "chiqim", "kiyim koylak shim futbolka kurtka oyoq_kiyim krossovka tufli etik paypoq kostyum palto shapka sumka sviter jinsi yubka kofta mayka trusi galstuk kamar shippak shlyopka bot romol qolqop sharf kepka dubulga pijama ayollar_kiyimi poyabzal soat_taqinchoq uzuk sirga"], "talim": ["Ta'lim", "chiqim", "kurs repetitor kontrakt kitob daftar ruchka maktab bogcha universitet oqish dars talim imtihon qalam portfel lugat kurslar ingliz_tili matematika ielts sertifikat kanselyariya qogoz xerox printer"], "kongil": ["Ko'ngilochar", "chiqim", "kino teatr konsert oyin sayohat dam_olish park futbol basseyn bilyard bouling karaoke muzey sirk attraksion playstation mehmonxona dacha"], "goza": ["Go'zallik va sport", "chiqim", "sartarosh sartaroshxona soch atir krem shampun kosmetika manikyur zal sportzal fitnes sovun tish_pastasi tish_chotkasi pomada dezodorant ustara britva pardoz lak duxi epilyatsiya"], "sovga": ["Sovg'a va oila", "chiqim", "sovga toy toyxona tugilgan_kun oyijon onam otam dadam oyim ukam singlim opam akam bolalar bola oyinchoq xayriya sadaqa ehson gul_buket guldasta gullar toyana aqiqa otaonam buvim bobom xotinim erim"], "qarz": ["Qarz", null, "qarz kredit nasiya rassrochka"], "oylik": ["Oylik va ish haqi", "kirim", "oylik maosh ish_haqi avans premiya bonus mukofot stipendiya pensiya nafaqa"], "savdo": ["Savdo va foyda", "kirim", "sotdim sotildi savdo foyda tushum"], "boshqa_kirim": ["Boshqa kirim", "kirim", ""], "boshqa": ["Boshqa", "chiqim", ""]};
const KIRIM_ANIQ = ["berdi", "kirim", "daromad", "tushdi", "tushum", "sotdim", "sotildi", "foyda", "qaytardi", "qaytarishdi", "berishdi", "topdim", "ishladim"], KIRIM_TAXMIN = ["oylik", "maosh", "ish_haqi", "avans", "premiya", "bonus", "mukofot", "stipendiya", "pensiya", "nafaqa", "keldi", "savdo"], CHIQIM_ANIQ = ["chiqim", "xarajat", "sarfladim", "toladim", "berdim", "ketdi", "qaytardim", "yubordim", "tolov"];
const QOSH = /^(lar)?(im|ing|i|si|imiz|ingiz)?(ga|ka|qa|ni|dan|da|ning|cha)?(gi|lik)?$/;
const KIRILL = {"а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "x", "ц": "s", "ч": "ch", "ш": "sh", "щ": "sh", "ъ": "'", "ы": "i", "ь": "", "э": "e", "ю": "yu", "я": "ya", "ё": "yo", "ж": "j", "ў": "o'", "қ": "q", "ғ": "g'", "ҳ": "h"};
const SONLAR = {"bir": 1, "ikki": 2, "uch": 3, "tort": 4, "besh": 5, "olti": 6, "yetti": 7, "sakkiz": 8, "toqqiz": 9, "on": 10, "yigirma": 20, "ottiz": 30, "qirq": 40, "ellik": 50, "oltmish": 60, "yetmish": 70, "sakson": 80, "toqson": 90};
const BIRLIK = /^(?:(ming|min|tis|tisyach|k)|(mln|million|milyon|mlyon|millyon)|(mlrd|milliard|milyard))(?:ga|dan|ni|lik|cha|ta)?$/;
const MIQDOR = /^(?:ta|dona|kg|kilo|kilogramm|gr|gramm|l|litr|metr|m|km|kishi|odam|marta|kun|oy|yil|soat|minut|daqiqa|gb|mb|xil|juft|quti|pachka|%)(?:ga|ni|dan|lik|si|i|da|cha)?$/;
const VALYUTA = /^(?:\$|€|₽|(?:dollar|usd|evro|yevro|euro|eur|rubl|rub)(?:ga|dan|ni|lik|i)?)$/;
const SOM = /^(?:som|sum|uzs)(?:ga|dan|ni|lik|i)?$/;
const AVVAL = /\b(?:avvalgi|o'?tgan|ilgarigi)\s+kuni?\b/i;
const TOKEN = /\d{1,3}(?:[ .,]\d{3})+(?!\d)|\d+(?:[.,]\d+)?|\p{L}+(?:'\p{L}*)*|\S/gu;
const KARTA = /\b\d{4}(?: ?\d{4}){3}\b|\+?\b998[ \-()]*\d{2}(?:[ \-()]*\d){7}\b/g;

function tozala(m) {
  m = m.replace(/(^|[^\p{L}\p{N}_])([Ее])/gu, (_, a, e) => a + (e === 'Е' ? 'Йе' : 'йе'));
  m = [...m].map(h => {
    const k = h.toLowerCase(), l = KIRILL[k];
    return l === undefined ? h : h !== k ? l.slice(0, 1).toUpperCase() + l.slice(1) : l;
  }).join('');
  return m.replace(/[ʻʼ‘’`´]/g, "'").replace(/(\d) ?- ?(?=(?:ming|min|mln|million|milyon|mlrd|milliard|milyard)(?!\p{L}))/giu, '$1 ').replace(/[^\S\n]+/g, ' ').trim();
}
const oddiy = s => s.toLowerCase().replaceAll("'", '');
const tokenlar = m => [...m.matchAll(TOKEN)];
const oddiylar = m => tokenlar(m).map(t => oddiy(t[0]));
const mos = (t, k) => t.startsWith(k) && QOSH.test(t.slice(k.length));
function bor(tok, kalit, aynan) {
  if (kalit.endsWith('!')) { kalit = kalit.slice(0, -1); aynan = true; }
  const q = kalit.split('_'), n = q.length - 1;
  return tok.some((_, i) => i + n < tok.length && q.slice(0, n).every((x, j) => tok[i + j] === x) &&
    (tok[i + n] === q[n] || !aynan && mos(tok[i + n], q[n])));
}
function birlik(t) {
  const m = BIRLIK.exec(t || '');
  return !m ? 0 : m[1] ? 1e3 : m[2] ? 1e6 : 1e9;
}
function son(t, b) {
  const g = /^\d{1,3}((?:[ .,]\d{3})+)$/.exec(t);
  return g && !(b >= 1e6 && /^[.,]\d{3}$/.test(g[1])) ? +t.replace(/\D/g, '') : +t.replaceAll(' ', '').replace(',', '.');
}
function bolak(tok, i) {
  if (i >= tok.length) return null;
  if (/^\d/.test(tok[i])) {
    let j = i + 1, y = 0;
    if (tok[j] === 'yarim' && birlik(tok[j + 1])) { j++; y = .5; }
    const b = birlik(tok[j]);
    if (b) return [(son(tok[i], b) + y) * b, b, j + 1];
    return j < tok.length && MIQDOR.test(tok[j]) ? null : [son(tok[i], 0), 0, j];
  }
  let jami = 0, j = i;
  for (; j < tok.length && (Object.hasOwn(SONLAR, tok[j]) || tok[j] === 'yuz' || tok[j] === 'yarim'); j++)
    jami = tok[j] === 'yuz' ? (jami || 1) * 100 : jami + (tok[j] === 'yarim' ? .5 : SONLAR[tok[j]]);
  const b = birlik(tok[j]);
  if (!b || b === 1e3 && ['k', 'min'].includes(tok[j])) return null;
  if (j === i && !/^(ming|million)/.test(tok[i])) return null;
  return [(jami || 1) * b, b, j + 1];
}
function summalar(tok) {
  const chiq = [];
  for (let i = 0; i < tok.length;) {
    let r = bolak(tok, i);
    if (!r) { i++; continue; }
    let [jami, bir, j] = r, aniq = bir > 0;
    while (bir && (r = bolak(tok, j))) {
      const [q, b, k] = r;
      if (b && b < bir) { jami += q; bir = b; j = k; }
      else if (!b && q >= 1 && q < 1000 && Number.isInteger(q)) { jami += q * Math.floor(bir / 1000); bir = 0; j = k; }
      else break;
    }
    if (j < tok.length && SOM.test(tok[j])) { aniq = true; j++; }
    chiq.push([Math.round(jami), i, j, aniq]);
    i = j;
  }
  return chiq;
}
const boshqa = t => t === KIRIM ? 'boshqa_kirim' : 'boshqa';
function aniqla(m) {
  const tok = oddiylar(tozala(m));
  const top = turlar => {
    let eng = 0, kat = null;
    for (const [kod, [, tur, kal]] of Object.entries(KATEGORIYALAR)) if (turlar.includes(tur))
      for (const k of kal.split(' ')) if (k.length > eng && bor(tok, k)) { eng = k.length; kat = kod; }
    return kat;
  };
  let kat = top([KIRIM, CHIQIM, null]), tur;
  const kt = kat && KATEGORIYALAR[kat][1];
  if (tok[0] === '+') tur = KIRIM;
  else if (['-', '−', '–'].includes(tok[0]) || CHIQIM_ANIQ.some(k => bor(tok, k, true))) tur = CHIQIM;
  else if (KIRIM_ANIQ.some(k => bor(tok, k, true))) tur = KIRIM;
  else if (kat === 'qarz') tur = tok.includes('oldim') ? KIRIM : CHIQIM;
  else if (kt !== CHIQIM && KIRIM_TAXMIN.some(k => bor(tok, k))) tur = KIRIM;
  else tur = kt || CHIQIM;
  if (kt && kt !== tur) kat = top([tur, null]);
  return [tur, kat || boshqa(tur)];
}
function izoh(m) {
  m = m.replace(/^(?:[\s,.:;+\-−–]|va\b)+|[\s,.:;\-−–]+$/gi, '');
  return (m.slice(0, 1).toUpperCase() + m.slice(1)).slice(0, 80);
}
function tahlil(matn) {
  matn = tozala(matn).replace(KARTA, ' ');
  const xato = (x, s = 0) => ({ yozuvlar: [], xato: x, son: s });
  const guruh = []; let kutgan = [];
  for (const b of matn.split(/[\n;]+|,(?!\d)|(?<!\d),/).map(x => x.trim()).filter(Boolean)) {
    kutgan.push(b);
    if (summalar(oddiylar(b)).length) { guruh.push(kutgan.join(', ')); kutgan = []; }
  }
  if (!guruh.length) return xato('summa_yoq');
  if (kutgan.length) guruh.push([guruh.pop(), ...kutgan].join(', '));
  const yozuvlar = []; let kun = 0;
  for (const b of guruh) {
    const joy = tokenlar(b), tok = joy.map(t => oddiy(t[0]));
    const bosh = i => joy[i].index, oxir = i => joy[i].index + joy[i][0].length;
    if (tok.some(t => VALYUTA.test(t))) return xato('valyuta');
    const ham = summalar(tok), sum = ham.filter(s => s[3] || s[0] >= ENG_KICHIK);
    if (!sum.length) return xato('kichik', ham[0][0]);
    if (sum.some(s => s[0] > ENG_KATTA)) return xato('katta');
    if (sum.some(s => s[0] <= 0)) return xato('summa_yoq');
    const old = tok.slice(0, sum[0][1]).some(t => !'+-−–'.includes(t));
    sum.forEach(([summa, bo, ox], n) => {
      let q;
      if (sum.length === 1) q = b.slice(0, bosh(bo)) + ' ' + b.slice(oxir(ox - 1));
      else if (old) {
        q = b.slice(n ? oxir(sum[n - 1][2] - 1) : 0, bosh(bo));
        if (n === sum.length - 1) q += ' ' + b.slice(oxir(ox - 1));
      } else q = (n ? '' : b.slice(0, bosh(bo))) + ' ' + b.slice(oxir(ox - 1), n + 1 < sum.length ? bosh(sum[n + 1][1]) : b.length);
      q = q.replace(/\s+/g, ' ').trim();
      const s = oddiylar(q);
      if (AVVAL.test(q)) kun = 2;
      else if (s.includes('kecha') || s.includes('kechagi')) kun = 1;
      else if (s.includes('bugun') || s.includes('bugungi')) kun = 0;
      const [tur, kategoriya] = aniqla(q);
      yozuvlar.push({ tur, summa, kategoriya, izoh: izoh(q), kun });
    });
  }
  return { yozuvlar, xato: null, son: 0 };
}
// Foydalanuvchi o'rgatgan so'zlar: {nok: 'bozor'}
const BOSH_SOZ = new Set('kecha kechagi bugun bugungi uchun oldim olindi va ga bilan ta kg kilo dona litr yana edi pul puli berdim toladim ketdi sarfladim xarajat chiqim kirim'.split(' '));
const asosiy = m => oddiylar(tozala(m)).filter(t => /^\p{L}{2,}$/u.test(t) && !BOSH_SOZ.has(t));
function orgatilgan(m, tur, lugat) {
  for (const t of asosiy(m)) for (const k of Object.keys(lugat))
    if ((t === k || k.length > 2 && mos(t, k)) && KATEGORIYALAR[lugat[k]] && [tur, null].includes(KATEGORIYALAR[lugat[k]][1])) return lugat[k];
  return null;
}
return { tahlil, KATEGORIYALAR, boshqa, asosiy, orgatilgan, tozala, oddiylar };
})();
if (typeof module !== 'undefined') module.exports = Tahlil;
