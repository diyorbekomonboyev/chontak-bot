// Oddiy gapdan (o'zbekcha yoki ruscha) summa, tur, kategoriya va sanani ajratadi.
const Tahlil = (() => {
const KIRIM = 'kirim', CHIQIM = 'chiqim', ENG_KICHIK = 100, ENG_KATTA = 1e11;
const KATEGORIYALAR = {"ovqat": ["Ovqat", "chiqim", "obed abed tushlik nonushta kechki ovqat taom osh palov somsa lagmon shashlik kabob kafe restoran oshxona choyxona choy kofe qahva lavash burger pitsa fastfud donar xotdog manti norin shorva mastava chuchvara qozonkabob tandir_gosht qovurma_gosht qovurdoq dimlama moshxorda mampar shavla dolma hasib gumma xonim_ovqat beshbarmoq kuksi sushi rolli steyk kotlet pyure salat sup borsh okroshka gamburger chizburger fri naggets doner shaurma sendvich tost blin omlet quymoq desert pirojki cheburek fastfood kfc evos maxway feedup les_ailes hotdog pizza lagman plov manty kabab turka_kofe latte kapuchino amerikano espresso kok_choy qora_choy pishiriq zavtrak ujin tamaddi mcdonalds makdonalds max_way feed_up bellissimo starbucks cappuccino americano hot_dog hot_-_dog fast_food fast_-_food cheeseburger hamburger yaponamama uzum_tezkor express_24"], "bozor": ["Oziq-ovqat", "chiqim", "bozor bozorlik non sut gosht tuxum yog guruch un! shakar meva sabzavot kartoshka piyoz pomidor bodring suv kola ichimlik shirinlik tort muzqaymoq qatiq pishloq kolbasa tovuq baliq market supermarket korzinka makro havas magazin dokon mahsulot olma banan nok uzum orik shaftoli gilos olcha olxori xurmo anjir behi anor limon apelsin mandarin kivi ananas mango qovun tarvuz qulupnay klubnika malina greyfrut avokado smorodina jiyda tut nektarin sabzi karam sholgom turp rediska lavlagi baqlajon qalampir bulgor_qalampiri sarimsoq chesnok kokat ukrop kashnich shivit petrushka qovoq qovoqcha kabachok gulkaram brokkoli ismaloq salat_bargi qoziqorin pamidor pomidur kartishka kartoshga bodiring makkajoxori frukt ovosh pepsi fanta sprayt sok sharbat kompot limonad ayron kvas gazli_suv mineral_suv energetik redbull moxito pivo vino aroq kakao kisel patir bulochka baton xleb pechenye konfet shokolad chips saqich zefir vafli marmelad xolva navvot qand asal! murabbo jem qurt kunjut moloko kefir qaymoq smetana tvorog suzma brinza margarin sariyog yogurt chaqaloq_ovqati sosiska qazi qiyma jigar! farsh myaso tuxim kurka bedana seld konserva tushonka makaron grechka loviya noxat nohut mosh perlovka bugdoy suli oson_un tuz ketchup mayonez sirka ziravor murch zira dafna_yaprogi tomat paxta_moyi osimlik_yogi yongoq bodom pista mayiz turshak semichka yeryongoq keshyu salfetka pampers poroshok kir_kukuni idish_yuvish tualet_qogozi paket sigaret coca! cola sprite 7_up red_bull flash! adrenaline lipton nestle snickers mars! twix bounty kitkat milka alpen_gold lays pringles cheetos doritos hydrolife borjomi nescafe jacobs maccoffee chortoq dinay montella nutella oreo orbit! dirol chupa_chups"], "transport": ["Transport", "chiqim", "taksi taxi yandex avtobus metro marshrutka benzin yoqilgi propan metan zapravka moyka mashina moshina poyezd samolyot bilet yol yolkira parkovka jarima balon indrive elektrichka mototsikl velosiped samokat shina akkumulyator moy_almashtirish avtoservis avtomoyka strahovka sugurta texosmotr yolovchi mytaxi uklon uber!"], "uy": ["Uy va kommunal", "chiqim", "ijara kvartira arenda svet elektr gaz kommunal issiq_suv musor chiqindi remont tamir mebel idish gilam parda lampochka lampa sovutgich muzlatgich televizor konditsioner choynak qozon tova piyola tarelka stol stul divan karavot yostiq korpa boyoq sement gisht domofon elektrik santexnik"], "aloqa": ["Aloqa va internet", "chiqim", "internet telefon wifi vayfay paynet beeline ucell uzmobile mobiuz sim trafik telegram_premium netflix youtube obuna noutbuk kompyuter planshet zaryadka zaryadnik naushnik quloqchin chexol tarif ussd humans! wi_fi wi_-_fi uztelecom spotify"], "salomatlik": ["Salomatlik", "chiqim", "dori dorixona apteka shifokor doktor vrach shifoxona kasalxona klinika analiz tish stomatolog ukol vitamin tabletka sirop malham bint shprits rentgen uzi mrt qon_analizi kozoynak linza massaj operatsiya"], "kiyim": ["Kiyim", "chiqim", "soat kiyim koylak shim futbolka kurtka oyoq_kiyim krossovka tufli etik paypoq kostyum palto shapka sumka sviter jinsi yubka kofta mayka trusi galstuk kamar shippak shlyopka bot romol qolqop sharf kepka dubulga pijama ayollar_kiyimi poyabzal soat_taqinchoq uzuk sirga"], "talim": ["Ta'lim", "chiqim", "kurs repetitor kontrakt kitob daftar ruchka maktab bogcha universitet oqish dars talim imtihon qalam portfel lugat kurslar ingliz_tili matematika ielts sertifikat kanselyariya qogoz xerox printer"], "kongil": ["Ko'ngilochar", "chiqim", "kino teatr konsert oyin sayohat dam_olish park futbol basseyn bilyard bouling karaoke muzey sirk attraksion playstation mehmonxona dacha"], "goza": ["Go'zallik va sport", "chiqim", "sartarosh sartaroshxona soch atir krem shampun kosmetika manikyur zal sportzal fitnes sovun tish_pastasi tish_chotkasi pomada dezodorant ustara britva pardoz lak duxi epilyatsiya"], "sovga": ["Sovg'a va oila", "chiqim", "sovga toy toyxona tugilgan_kun oyijon onam otam dadam oyim ukam singlim opam akam bolalar bola oyinchoq xayriya sadaqa ehson gul_buket guldasta gullar toyana aqiqa otaonam buvim bobom xotinim erim"], "qarz": ["Qarz", null, "qarz kredit nasiya rassrochka"], "oylik": ["Oylik va ish haqi", "kirim", "oylik maosh ish_haqi avans premiya bonus mukofot stipendiya pensiya nafaqa"], "savdo": ["Savdo va foyda", "kirim", "sotdim sotildi savdo foyda tushum"], "boshqa_kirim": ["Boshqa kirim", "kirim", ""], "valyuta": ["Valyuta ayirboshlash", null, ""], "boshqa": ["Boshqa", "chiqim", ""]};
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

// Dollar: "$100", "100 ta dollar", "AQSH dollari", "usd 100" -> bitta ko'rinishga
const DOLLAR = /^(?:\$|(?:dollar|dollor|dolar|usd)(?:ga|dan|da|ni|ning|lik|i|im|ini|iga|cha)?|доллар(?:а|ов|ы|ам)?|долар(?:а|ов)?|бакс(?:а|ов|ы)?)$/;
const dollarla = m => m.replace(/(?<!\p{L})(?:aqsh|aqş|ақш|америка|amerika)\s+(?=[dд][oо][lл])/giu, '').replace(/([dд][oо][lл]\p{L}*)\s+сша(?!\p{L})/giu, '$1')
  .replace(/(?<!\d\s*)(?:\$|(?<!\p{L})usd(?!\p{L}))\s*(\d{1,3}(?:[ .,]\d{3})+(?!\d)|\d+(?:[.,]\d+)?)/giu, '$1 $ ').replace(/(\d)\s*(?:ta|та|dona)\s+(?=[dд][oо][lл])/giu, '$1 ');
function tozala(m) {
  m = m.replace(/(^|[^\p{L}\p{N}_])([Ее])/gu, (_, a, e) => a + (e === 'Е' ? 'Йе' : 'йе'));
  m = [...m].map(h => {
    const k = h.toLowerCase(), l = KIRILL[k];
    return l === undefined ? h : h !== k ? l.slice(0, 1).toUpperCase() + l.slice(1) : l;
  }).join('');
  return m.replace(/[ʻʼ‘’`´]/g, "'").replace(/(\d) ?- ?(?=(?:ming|min|mln|million|milyon|mlrd|milliard|milyard)(?!\p{L}))/giu, '$1 ').replace(/[^\S\n]+/g, ' ').trim();
}
// --- til: UZ yoki RU. tahlil() boshida tanlanadi (hammasi sinxron, aralashmaydi) ---
const RU_KAT = {
  ovqat: 'обед* ужин* завтрак* еда еду еды поесть покушал* поел* перекус* кафе ресторан* столов* чайхан* плов* самс* лагман* шашлык* кебаб* суп* борщ* пицц* бургер* гамбургер* чизбургер* лаваш* донер* шаурм* хотдог* хот-дог* суши ролл* манты норин* кофе кофейн* капучино латте американо чай доставк* фастфуд* кфс макдональдс* старбакс* эвос* бистро',
  bozor: 'продукт* базар* рынок рынке рынка магазин* супермаркет* маркет* корзинк* макро хавас хлеб* лепешк* молок* кефир* сметан* творог* сыр* масл* яйц* яиц* мяс* фарш* говядин* баранин* куриц* курин* курочк* рыб* колбас* сосиск* рис риса гречк* мук* макарон* сахар* соль соли специ* овощ* фрукт* картош* картофел* лук лука морков* капуст* помидор* огур* перец перц* баклажан* чеснок* зелен* яблок* груш* банан* апельсин* мандарин* лимон* виноград* арбуз* дын* гранат* персик* абрикос* клубник* черешн* хурм* вода воды воду минералк* сок сока сока* кола колу колы кока-кол* кока_кола пепси фант* спрайт* лимонад* напит* пив* вино вина водк* сигарет* конфет* шоколад* печень* торт* морожен* чипс* сладост* орех* семечк* йогурт* сникерс* твикс* порош* памперс* подгузник* салфетк* пакет*',
  transport: 'такси яндекс* метро автобус* маршрут* трамва* бензин* заправ* топлив* газ_для_машины пропан* метан* машин* авто автомойк* мойк* парков* штраф* шин* аккумулятор* проезд* поезд* самолет* билет* дорог* каршеринг* самокат* техосмотр* страхов* убер*',
  uy: 'аренд* квартир* квартплат* свет света электричеств* газ газа коммунал* отоплен* мусор* ремонт* мебел* посуд* диван* кроват* стол стул* шкаф* ковер* ковр* холодильник* телевизор* кондиционер* стиральн* пылесос* лампочк* сантехник* электрик* дом дома',
  aloqa: 'интернет* телефон* связь связи вайфай* вай-фай* wifi билайн* юселл* ucell мобиуз* узмобайл* симк* сим-карт* тариф* подписк* нетфликс* ютуб* премиум* ноутбук* компьютер* планшет* зарядк* зарядник* наушник* чехол* чехл*',
  salomatlik: 'лекарств* аптек* врач* доктор* больниц* клиник* анализ* стоматолог* зуб* укол* витамин* таблетк* сироп* мазь мази бинт* рентген* узи мрт массаж* очки линз* операци*',
  kiyim: 'колготк* одежд* обув* рубашк* брюк* штан* джинс* футболк* куртк* пальт* шуб* плать* юбк* кофт* свитер* носк* носок* кроссов* туфл* ботин* сапог* шапк* сумк* шарф* перчатк* пижам* костюм* галстук* кольц* серьг* сережк*',
  talim: 'учеб* курс курсы курсов репетитор* контракт* книг* тетрад* ручк* школ* садик* детсад* детский_сад университет* институт* урок* экзамен* канцеляр* английск* принтер* распечат*',
  kongil: 'кино театр* концерт* игра игры игру игров* путешеств* отдых* парк парка парке футбол* бассейн* бильярд* боулинг* караоке музе* цирк* аттракцион* отел* гостиниц* дач*',
  goza: 'парикмах* барбер* стрижк* мыл* духи крем* шампун* косметик* маникюр* педикюр* спортзал* фитнес* тренажер* зубная_паста зубную_пасту зубная_щетка зубную_щетку дезодорант* помад* бритв* эпиляц*',
  sovga: 'подар* свадьб* той день_рождения маме мама мамы папе папа брат* сестр* дет* ребен* сын* доч* игруш* благотворит* милостын* садака цвет* букет*',
  qarz: 'долг* кредит* рассрочк* ипотек*',
  oylik: 'зарплат* зп аванс* преми* бонус* стипенди* пенси* пособи* оклад*',
  savdo: 'продал* продаж* выручк* прибыл*',
};
const RU_SON = { один: 1, одна: 1, одну: 1, два: 2, две: 2, три: 3, четыре: 4, пять: 5, шесть: 6, семь: 7, восемь: 8, девять: 9, десять: 10, одиннадцать: 11, двенадцать: 12, тринадцать: 13, четырнадцать: 14,
  пятнадцать: 15, шестнадцать: 16, семнадцать: 17, восемнадцать: 18, девятнадцать: 19, двадцать: 20, тридцать: 30, сорок: 40, пятьдесят: 50, шестьдесят: 60, семьдесят: 70, восемьдесят: 80, девяносто: 90,
  сто: 100, двести: 200, триста: 300, четыреста: 400, пятьсот: 500, шестьсот: 600, семьсот: 700, восемьсот: 800, девятьсот: 900, полтора: 1.5 };
const UZ = { tozala, son: SONLAR, birlik: BIRLIK, miqdor: MIQDOR, valyuta: VALYUTA, som: SOM, yakka: /^(ming|million)/, kirim: KIRIM_ANIQ, taxmin: KIRIM_TAXMIN, chiqim: CHIQIM_ANIQ, oldim: ['oldim'],
  bosh: /^(?:[\s,.:;+\-−–]|va\b)+|[\s,.:;\-−–]+$/gi, kecha: ['kecha', 'kechagi'], bugun: ['bugun', 'bugungi'], avval: q => AVVAL.test(q) };
const RU = { son: RU_SON,
  tozala: m => m.replace(/[ʻʼ‘’`´]/g, "'").replace(/пол-?\s?миллиона/gi, '500 тысяч').replace(/(\d) ?- ?(?=(?:тыс|млн|миллион|млрд|миллиард))/giu, '$1 ').replace(/[^\S\n]+/g, ' ').trim(),
  birlik: /^(?:(тысяч[аиу]?|тыс|т|к|k)|(миллион(?:а|ов)?|млн|лям(?:а|ов)?)|(миллиард(?:а|ов)?|млрд))$/,
  miqdor: /^(?:шт|штук[аиу]?|кг|кило|килограмм(?:а|ов)?|гр|грамм(?:а|ов)?|л|литр(?:а|ов)?|м|метр(?:а|ов)?|км|человека?|раза?|день|дня|дней|месяц(?:а|ев)?|года?|лет|час(?:а|ов)?|минут[аы]?|гб|мб|пар[аы]?|пач(?:ка|ки|ек)|короб(?:ка|ки|ок)|%)$/,
  valyuta: /^(?:\$|€|₽|usd|eur|доллар(?:а|ов)?|бакс(?:а|ов)?|евро|руб|рубл(?:ь|я|ей))$/, som: /^(?:сум(?:а|ов|ы)?|сўм|сом(?:а|ов)?)$/, yakka: /^(тысяч|миллион)/,
  kirim: 'доход приход пришл* поступил* получил* заработал* продал* вернул* дали подарили перевели'.split(' '), taxmin: 'зарплат* зп аванс* преми* бонус* стипенди* пенси* пособи*'.split(' '),
  chiqim: 'расход* потратил* потрачено заплатил* оплатил* купил* отдал* дал дала ушло ушла перевел перевела'.split(' '), oldim: ['взял', 'взяла', 'занял', 'заняла'],
  bosh: /^(?:[\s,.:;+\-−–]|(?:и|на|за)(?=\s))+|(?:[\s,.:;\-−–]|\s(?:и|на|за)(?=[\s,.]*$))+$/gi, kecha: ['вчера'], bugun: ['сегодня'], avval: q => /позавчера/i.test(q) };
let L = UZ;
/** Gap ruschami? O'zbekcha kirill (минг, ўқғҳ) o'zbekcha bo'lib qoladi. */
const ruschami = (m, til) => /[а-яё]/i.test(m) && !/[ўқғҳ]|(?<!\p{L})минг/iu.test(m) && (til === 'ru' || /[ыщ]|(?<!\p{L})(тыс|вчера|сегодня|завтра|купил|зарплат|долг|долж|верну|взял|потратил|заплатил)/iu.test(m));
const oddiy = s => s.toLowerCase().replaceAll("'", '').replaceAll('ё', 'е');
const tokenlar = m => [...m.matchAll(TOKEN)];
const oddiylar = m => tokenlar(m).map(t => oddiy(t[0]));
const mos = (t, k) => t.startsWith(k) && QOSH.test(t.slice(k.length));
function bor(tok, kalit, aynan) {
  if (kalit.endsWith('!')) { kalit = kalit.slice(0, -1); aynan = true; }
  const ozak = kalit.endsWith('*'), q = kalit.replaceAll('*', '').split('_'), n = q.length - 1;
  return tok.some((_, i) => i + n < tok.length && q.slice(0, n).every((x, j) => tok[i + j] === x) &&
    (tok[i + n] === q[n] || (ozak ? tok[i + n].startsWith(q[n]) : !aynan && L === UZ && mos(tok[i + n], q[n]))));
}
function birlik(t) {
  const m = L.birlik.exec(t || '');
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
    return j < tok.length && L.miqdor.test(tok[j]) ? null : [son(tok[i], 0), 0, j];
  }
  let jami = 0, j = i;
  for (; j < tok.length && (Object.hasOwn(L.son, tok[j]) || tok[j] === 'yuz' || tok[j] === 'yarim'); j++)
    jami = tok[j] === 'yuz' ? (jami || 1) * 100 : jami + (tok[j] === 'yarim' ? .5 : L.son[tok[j]]);
  const b = birlik(tok[j]);
  if (!b || b === 1e3 && ['k', 'min', 'к', 'т'].includes(tok[j])) return null;
  if (j === i && !L.yakka.test(tok[i])) return null;
  return [(jami || 1) * b, b, j + 1];
}
/** [summa, boshi, oxiri, aniqmi, valyuta]; dollar sentda qaytadi */
function summalar(tok) {
  const chiq = [], usd = j => DOLLAR.test(tok[j] || '');
  for (let i = 0; i < tok.length;) {
    let r = bolak(tok, i) || yalangoch(tok, i);
    if (!r) { i++; continue; }
    let [jami, bir, j] = r, aniq = bir > 0;
    while (bir && (r = bolak(tok, j))) {
      const [q, b, k] = r;
      if (usd(k) && jami >= 1e4) break;                       // "2 mln 100 dollar" - ikkita alohida summa
      if (b && b < bir) { jami += q; bir = b; j = k; }
      else if (!b && q >= 1 && q < 1000 && Number.isInteger(q)) { jami += q * Math.floor(bir / 1000); bir = 0; j = k; }
      else break;
    }
    const p = usd(j) ? 'usd' : '';
    if (p || j < tok.length && L.som.test(tok[j])) { aniq = true; j++; }
    chiq.push([Math.round(p ? jami * 100 : jami), i, j, aniq, p]);
    i = j;
  }
  return chiq;
}
/** "ellik dollar", "сто долларов": birliksiz so'z bilan aytilgan son faqat dollar oldida son hisoblanadi */
function yalangoch(tok, i) {
  let jami = 0, j = i;
  for (; j < tok.length && (Object.hasOwn(L.son, tok[j]) || tok[j] === 'yuz'); j++) jami = tok[j] === 'yuz' ? (jami || 1) * 100 : jami + L.son[tok[j]];
  return j > i && DOLLAR.test(tok[j] || '') ? [jami, 0, j] : null;
}
const boshqa = t => t === KIRIM ? 'boshqa_kirim' : 'boshqa';
function aniqla(m) {
  const tok = oddiylar(L.tozala(m));
  const top = turlar => {
    let eng = 0, kat = null;
    for (const [kod, [, tur, kal]] of Object.entries(KATEGORIYALAR)) if (turlar.includes(tur))
      for (const k of (L === RU ? RU_KAT[kod] || '' : kal).split(' ')) if (k.length > eng && bor(tok, k)) { eng = k.length; kat = kod; }
    return kat;
  };
  let kat = top([KIRIM, CHIQIM, null]), tur;
  const kt = kat && KATEGORIYALAR[kat][1];
  if (tok[0] === '+') tur = KIRIM;
  else if (['-', '−', '–'].includes(tok[0]) || L.chiqim.some(k => bor(tok, k, true))) tur = CHIQIM;
  else if (L.kirim.some(k => bor(tok, k, true))) tur = KIRIM;
  else if (kat === 'qarz') tur = L.oldim.some(x => tok.includes(x)) ? KIRIM : CHIQIM;
  else if (kt !== CHIQIM && L.taxmin.some(k => bor(tok, k))) tur = KIRIM;
  else tur = kt || CHIQIM;
  if (kt && kt !== tur) kat = top([tur, null]);
  return [tur, kat || boshqa(tur)];
}
function izoh(m) {
  m = m.replace(L.bosh, '');
  return (m.slice(0, 1).toUpperCase() + m.slice(1)).slice(0, 80);
}
function tahlil(matn, til) {
  L = ruschami(matn, til) ? RU : UZ;
  try { return ajrat(matn); } finally { L = UZ; }
}
function ajrat(matn) {
  matn = L.tozala(dollarla(matn)).replace(KARTA, ' ');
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
    const ham = summalar(tok);
    // evro, rubl yoki yonida summasi yo'q dollar
    if (tok.some((t, i) => (L.valyuta.test(t) || DOLLAR.test(t)) && !ham.some(h => h[4] && h[2] - 1 === i))) return xato('valyuta');
    const sum = ham.filter(s => s[3] || s[0] >= ENG_KICHIK);
    if (!sum.length) return xato('kichik', ham[0][0]);
    if (sum.some(s => s[0] > ENG_KATTA)) return xato('katta');
    if (sum.some(s => s[0] <= 0)) return xato('summa_yoq');
    const old = tok.slice(0, sum[0][1]).some(t => !'+-−–'.includes(t));
    sum.forEach(([summa, bo, ox, , p], n) => {
      let q;
      if (sum.length === 1) q = b.slice(0, bosh(bo)) + ' ' + b.slice(oxir(ox - 1));
      else if (old) {
        q = b.slice(n ? oxir(sum[n - 1][2] - 1) : 0, bosh(bo));
        if (n === sum.length - 1) q += ' ' + b.slice(oxir(ox - 1));
      } else q = (n ? '' : b.slice(0, bosh(bo))) + ' ' + b.slice(oxir(ox - 1), n + 1 < sum.length ? bosh(sum[n + 1][1]) : b.length);
      q = q.replace(/\s+/g, ' ').trim();
      const s = oddiylar(q);
      if (L.avval(q)) kun = 2;
      else if (L.kecha.some(x => s.includes(x))) kun = 1;
      else if (L.bugun.some(x => s.includes(x))) kun = 0;
      const [tur, kategoriya] = aniqla(q);
      yozuvlar.push({ tur, summa, kategoriya, izoh: izoh(q), kun, ...p && { p } });
    });
  }
  return { yozuvlar, xato: null, son: 0 };
}
// --- dollar ayirboshlash: "100 dollar sotdim 1 260 000 so'mga", "купил 100 долларов по 12600" ---
const AYIR = /^(sotdim|sotdik|almashtirdim|ayirboshladim|maydaladim|sotib|oldim|продал[аи]?|купил[аи]?|обменял[аи]?|поменял[аи]?|разменял[аи]?)$/, OLISH = /^(oldim|купил)/;
const AYIR_SOZ = /^(kurs(i|idan|ida|dan|da|ga)?|dan|ga|ni|bugun|bugungi|kecha|kechagi|uchun|va|har|biri|bittasi|men|som(ga|dan|ni)?|курс[уа]?|по|на|за|в|и|я|сегодня|вчера|сум(а|ов|ы)?)$/;
/** null - ayirboshlash emas; {xato: 'som'|'kurs'}; {yon: 'sotildi'|'olindi', u: sent, s: so'm, kun} */
function ayirbosh(matn, til) {
  L = ruschami(matn, til) ? RU : UZ;
  try {
    const tok = oddiylar(L.tozala(dollarla(matn)).replace(KARTA, ' ')), ham = summalar(tok), usd = ham.filter(h => h[4]), som = ham.filter(h => !h[4]);
    const qoldi = tok.filter((t, i) => /\p{L}|\d/u.test(t) && !ham.some(h => i >= h[1] && i < h[2])), fel = qoldi.filter(t => AYIR.test(t));
    if (usd.length !== 1 || som.length > 1 || !fel.length || !qoldi.every(t => AYIR.test(t) || AYIR_SOZ.test(t))) return null;
    const [u, bo, ox] = usd[0], almash = fel.some(t => /^(almash|ayir|обмен|помен)/.test(t));
    // "1 260 000 ni 100 dollarga almashtirdim" - dollar olingan
    const olindi = almash ? /ga$/.test(tok[ox - 1]) || tok[bo - 1] === 'на' : fel.some(t => OLISH.test(t));
    if (!som.length) return olindi && !fel.includes('sotib') && L === UZ && !almash ? null : { xato: 'som', yon: olindi ? 'olindi' : 'sotildi', u, kun: L.kecha.some(x => qoldi.includes(x)) ? 1 : 0 };
    const n = som[0][0], togri = k => k >= 8000 && k <= 25000, s = togri(n / (u / 100)) ? n : togri(n) ? Math.round(n * u / 100) : 0;
    if (!(u > 0 && s > 0) || s > ENG_KATTA) return { xato: 'kurs' };
    return { yon: olindi ? 'olindi' : 'sotildi', u, s, kun: L.kecha.some(x => qoldi.includes(x)) ? 1 : 0 };
  } finally { L = UZ; }
}
// --- kurs so'rovi: "kurs", "dollar necha so'm", "100 dollar necha so'm bo'ladi", "сколько сум 100 долларов" ---
const KS_SAVOL = /^(necha|nechi|nechchi|nechpul|qancha|qanchadan|qanchaga|сколько|сумах)$/, KS_KURS = /^(kurs(i|ini|lari)?|курс[ауы]?)$/;
const KS_SOZ = /^(som(da|ga|dan)?|pul|puli|boladi|bolyapti|boldi|turadi|turibdi|bugun|bugungi|hozir|hozirgi|markaziy|bank|qanaqa|qanday|bu|korsat|ayt|стоит|будет|это|сейчас|сегодня|сегодняшний|какой|покажи|в|к|на|цб|сум(а|ов|ы)?)$/;
/** null - kurs so'ralmagan; {} - kursning o'zi; {u: sent} yoki {s: so'm} - aylantirish */
function kursSorov(matn, til) {
  L = ruschami(matn, til) || /^\s*(курс|доллар|сколько)/i.test(matn) && !/[ўқғҳ]|(?<!\p{L})(минг|неч|канча)/iu.test(matn) ? RU : UZ;
  try {
    const tok = oddiylar(L.tozala(dollarla(matn)).replace(KARTA, ' ')), ham = summalar(tok), ichida = i => ham.some(h => i >= h[1] && i < h[2]);
    const qoldi = tok.filter((t, i) => /\p{L}|\d|\$/u.test(t) && !ichida(i)), dollar = qoldi.some(t => DOLLAR.test(t)), savol = qoldi.some(t => KS_SAVOL.test(t)), kurs = qoldi.some(t => KS_KURS.test(t));
    if (ham.length > 1 || !qoldi.every(t => KS_SAVOL.test(t) || KS_KURS.test(t) || KS_SOZ.test(t) || DOLLAR.test(t))) return null;
    if (!ham.length) return kurs || savol && dollar ? {} : null;
    const [n, , , , p] = ham[0];
    return !savol || n <= 0 || n > ENG_KATTA ? null : p ? { u: n } : dollar ? { s: n } : null;
  } finally { L = UZ; }
}
// Foydalanuvchi o'rgatgan so'zlar: {nok: 'bozor'}
const BOSH_SOZ = new Set('kecha kechagi bugun bugungi uchun oldim olindi va ga bilan ta kg kilo dona litr yana edi pul puli berdim toladim ketdi sarfladim xarajat chiqim kirim na za ot dlya vchera segodnya kupil kupila potratil potratila zaplatil zaplatila oplatil oplatila rasxod doxod'.split(' '));
const asosiy = m => oddiylar(tozala(m)).filter(t => /^\p{L}{2,}$/u.test(t) && !BOSH_SOZ.has(t));
function orgatilgan(m, tur, lugat) {
  for (const t of asosiy(m)) for (const k of Object.keys(lugat))
    if ((t === k || k.length > 2 && mos(t, k)) && KATEGORIYALAR[lugat[k]] && [tur, null].includes(KATEGORIYALAR[lugat[k]][1])) return lugat[k];
  return null;
}
return { tahlil, KATEGORIYALAR, boshqa, asosiy, orgatilgan, tozala, oddiylar, ruschami, dollarla, ayirbosh, kursSorov };
})();
if (typeof module !== 'undefined') module.exports = Tahlil;
