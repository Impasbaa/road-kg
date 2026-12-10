import type { PanoTheme } from '../lib/panorama';

/** Every user-facing text has one entry per language. Missing languages fall back to English. */
export type LangCode = 'en' | 'ky' | 'ru' | 'tr';
export type LocalizedText = { en: string } & Partial<Record<Exclude<LangCode, 'en'>, string>>;

export type Category = 'nature' | 'lake' | 'history' | 'city' | 'museum' | 'culture';

export interface CommonsPhoto {
  /** File name on Commons, with underscores, without the "File:" prefix */
  file: string;
  /** The two hash folders Commons stores the file under, e.g. 'b/bf' */
  hash: string;
  author: string;
  license: string;
}

/** CC BY-SA 4.0 spherical panoramas of Kyrgyzstan by Nikolai Bulykin, from Wikimedia Commons. */
const bulykin = (file: string, hash: string): CommonsPhoto => ({ file, hash, author: 'Nikolai Bulykin', license: 'CC BY-SA 4.0' });

export interface Place {
  id: string;
  /** open = explorable online; locked = 360° tour opens only after visiting in person */
  access: 'open' | 'locked';
  category: Category;
  lat: number;
  lng: number;
  /** Check-in radius in km (GPS) */
  radiusKm: number;
  region: LocalizedText;
  name: LocalizedText;
  description: LocalizedText;
  season: LocalizedText;
  /** Extra content revealed only after an on-site unlock */
  insider?: LocalizedText;
  /** Real equirectangular 360° photo (2:1), e.g. 'panos/burana.jpg' (file in public/panos/). Until one exists, a generated panorama is shown. */
  panoramaUrl?: string;
  /** Openly licensed 360° photo on Wikimedia Commons (loaded from Wikimedia, credited on screen). */
  commons?: CommonsPhoto;
  panoTheme: PanoTheme;
  /** Code printed in the on-site QR. Demo only: a real build verifies codes on the server. */
  unlockCode?: string;
}

const R = {
  chuy: { en: 'Chuy Region', ky: 'Чүй облусу', ru: 'Чуйская область', tr: 'Çüy Bölgesi' },
  bishkek: { en: 'Bishkek', ky: 'Бишкек', ru: 'Бишкек', tr: 'Bişkek' },
  issykKul: { en: 'Issyk-Kul Region', ky: 'Ысык-Көл облусу', ru: 'Иссык-Кульская область', tr: 'Isık-Göl Bölgesi' },
  naryn: { en: 'Naryn Region', ky: 'Нарын облусу', ru: 'Нарынская область', tr: 'Narın Bölgesi' },
  osh: { en: 'Osh', ky: 'Ош', ru: 'Ош', tr: 'Oş' },
  jalalAbad: { en: 'Jalal-Abad Region', ky: 'Жалал-Абад облусу', ru: 'Джалал-Абадская область', tr: 'Celalabad Bölgesi' },
} satisfies Record<string, LocalizedText>;

const SUMMER = { en: 'June – September', ky: 'Июнь – сентябрь', ru: 'Июнь – сентябрь', tr: 'Haziran – Eylül' };
const ALL_YEAR = { en: 'All year round', ky: 'Жыл бою', ru: 'Круглый год', tr: 'Yıl boyunca' };
const SPRING_AUTUMN = { en: 'May – October', ky: 'Май – октябрь', ru: 'Май – октябрь', tr: 'Mayıs – Ekim' };

export const PLACES: Place[] = [
  {
    id: 'ala-too-square',
    access: 'open',
    category: 'city',
    lat: 42.8765,
    lng: 74.6037,
    radiusKm: 0.5,
    region: R.bishkek,
    panoTheme: 'city',
    commons: bulykin('Бишкек,_площадь_Ала-Тоо,_сферопанорама_ночью.jpg', 'b/bf'),
    name: { en: 'Ala-Too Square', ky: 'Ала-Тоо аянты', ru: 'Площадь Ала-Тоо', tr: 'Ala-Too Meydanı' },
    description: {
      en: 'The heart of Bishkek, crowned by the monument to the epic hero Manas. Watch the changing of the honour guard at the national flag.',
      ky: 'Бишкектин жүрөгү, Манас баатырдын эстелиги турган аянт. Мамлекеттик желектин алдындагы ардактуу кароолдун алмашуусун көрүңүз.',
      ru: 'Сердце Бишкека с памятником эпическому герою Манасу. Здесь можно увидеть смену почётного караула у государственного флага.',
      tr: 'Bişkek’in kalbi; destan kahramanı Manas’ın anıtı burada. Bayrak önündeki şeref nöbeti değişimini izleyin.',
    },
    season: ALL_YEAR,
  },
  {
    id: 'ala-archa',
    access: 'open',
    category: 'nature',
    lat: 42.5636,
    lng: 74.4826,
    radiusKm: 5,
    region: R.chuy,
    panoTheme: 'mountain',
    commons: bulykin('Ала-Арча,_сферопанорама.jpg', 'b/ba'),
    name: { en: 'Ala-Archa National Park', ky: 'Ала-Арча улуттук паркы', ru: 'Национальный парк Ала-Арча', tr: 'Ala-Arça Milli Parkı' },
    description: {
      en: 'An alpine gorge about 40 km from Bishkek with juniper forests, waterfalls and glaciers of the Kyrgyz Range.',
      ky: 'Бишкектен болжол менен 40 км алыстыктагы арча токойлору, шаркыратмалары жана мөңгүлөрү бар тоо капчыгайы.',
      ru: 'Горное ущелье примерно в 40 км от Бишкека: арчовые леса, водопады и ледники Киргизского хребта.',
      tr: 'Bişkek’e yaklaşık 40 km uzaklıkta; ardıç ormanları, şelaleler ve Kırgız Dağları’nın buzulları.',
    },
    season: SPRING_AUTUMN,
  },
  {
    id: 'burana',
    access: 'open',
    category: 'history',
    lat: 42.7465,
    lng: 75.2506,
    radiusKm: 1,
    region: R.chuy,
    panoTheme: 'steppe',
    name: { en: 'Burana Tower', ky: 'Бурана мунарасы', ru: 'Башня Бурана', tr: 'Burana Kulesi' },
    description: {
      en: 'A medieval minaret, the last standing trace of the Silk Road city of Balasagun, surrounded by ancient stone balbal figures.',
      ky: 'Улуу Жибек жолундагы Баласагын шаарынан калган орто кылымдагы мунара. Айланасында байыркы таш балбалдар турат.',
      ru: 'Средневековый минарет — последний след города Баласагун на Великом шёлковом пути, окружённый древними каменными балбалами.',
      tr: 'İpek Yolu şehri Balasagun’dan ayakta kalan son iz olan ortaçağ minaresi; çevresinde eski taş balballar.',
    },
    season: SPRING_AUTUMN,
  },
  {
    id: 'issyk-kul',
    access: 'open',
    category: 'lake',
    lat: 42.48,
    lng: 77.25,
    radiusKm: 40,
    region: R.issykKul,
    panoTheme: 'lake',
    name: { en: 'Issyk-Kul Lake', ky: 'Ысык-Көл', ru: 'Озеро Иссык-Куль', tr: 'Isık-Göl' },
    description: {
      en: 'One of the largest mountain lakes in the world. Its name means “warm lake”, and it never freezes, even in winter.',
      ky: 'Дүйнөдөгү эң ири тоо көлдөрүнүн бири. Аты «жылуу көл» дегенди билдирет, кышында да тоңбойт.',
      ru: 'Одно из крупнейших горных озёр мира. Название означает «тёплое озеро» — оно не замерзает даже зимой.',
      tr: 'Dünyanın en büyük dağ göllerinden biri. Adı “sıcak göl” demektir; kışın bile donmaz.',
    },
    season: SUMMER,
  },
  {
    id: 'cholpon-ata-petroglyphs',
    access: 'open',
    category: 'history',
    lat: 42.666,
    lng: 77.054,
    radiusKm: 1,
    region: R.issykKul,
    panoTheme: 'steppe',
    name: { en: 'Cholpon-Ata Petroglyphs', ky: 'Чолпон-Ата петроглифтери', ru: 'Петроглифы Чолпон-Аты', tr: 'Çolpon-Ata Kaya Resimleri' },
    description: {
      en: 'An open-air museum of boulders carved with ibex, snow leopards and hunters, thousands of years old.',
      ky: 'Миңдеген жылдар мурун тоо текелер, илбирстер жана мергенчилер чегилген таштардын ачык асман алдындагы музейи.',
      ru: 'Музей под открытым небом: валуны с изображениями козлов, снежных барсов и охотников возрастом в тысячи лет.',
      tr: 'Dağ keçisi, kar leoparı ve avcı figürleri oyulmuş, binlerce yıllık kayalardan oluşan açık hava müzesi.',
    },
    season: SPRING_AUTUMN,
  },
  {
    id: 'skazka',
    access: 'open',
    category: 'nature',
    lat: 42.155,
    lng: 77.357,
    radiusKm: 2,
    region: R.issykKul,
    panoTheme: 'canyon',
    name: { en: 'Skazka (Fairy Tale) Canyon', ky: 'Жомок капчыгайы', ru: 'Каньон Сказка', tr: 'Masal Kanyonu (Skazka)' },
    description: {
      en: 'Red and orange sandstone shaped by wind into castles, dragons and walls, just above the southern shore of Issyk-Kul.',
      ky: 'Ысык-Көлдүн түштүк жээгиндеги шамал сепилге, ажыдаарга окшотуп чегип салган кызыл кумдук аскалар.',
      ru: 'Красный песчаник, которому ветер придал форму замков, драконов и стен, у южного берега Иссык-Куля.',
      tr: 'Isık-Göl’ün güney kıyısında, rüzgârın kale ve ejderha şekli verdiği kırmızı kumtaşı kayalar.',
    },
    season: SPRING_AUTUMN,
  },
  {
    id: 'jeti-oguz',
    access: 'open',
    category: 'nature',
    lat: 42.336,
    lng: 78.234,
    radiusKm: 3,
    region: R.issykKul,
    panoTheme: 'canyon',
    commons: bulykin('Джети-Огуз,_сферопанорама.jpg', '3/34'),
    name: { en: 'Jeti-Oguz Rocks', ky: 'Жети-Өгүз аскалары', ru: 'Скалы Джеты-Огуз', tr: 'Yedi Öküz Kayaları (Jeti-Oguz)' },
    description: {
      en: 'The “Seven Bulls” red cliffs and the Broken Heart rock, at the mouth of a green valley full of legends.',
      ky: '«Жети өгүз» кызыл аскалары жана «Сынган жүрөк» аскасы — уламыштарга бай жашыл өрөөндүн оозунда.',
      ru: 'Красные скалы «Семь быков» и скала «Разбитое сердце» у входа в зелёную долину, полную легенд.',
      tr: '“Yedi Öküz” kızıl kayalıkları ve “Kırık Kalp” kayası; efsanelerle dolu yeşil bir vadinin girişinde.',
    },
    season: SUMMER,
  },
  {
    id: 'karakol',
    access: 'open',
    category: 'culture',
    lat: 42.4907,
    lng: 78.3936,
    radiusKm: 2,
    region: R.issykKul,
    panoTheme: 'city',
    commons: bulykin('Каракол,_церковь_Троицы,_сферопанорама.jpg', '6/67'),
    name: { en: 'Karakol Old Town', ky: 'Каракол эски шаары', ru: 'Старый Каракол', tr: 'Karakol Eski Şehir' },
    description: {
      en: 'The wooden Dungan Mosque and Holy Trinity Cathedral, and the gateway to the best trekking valleys of the Tian Shan.',
      ky: 'Жыгачтан салынган Дуңган мечити менен Ыйык Троица собору. Теңир-Тоонун эң сонун тоо жолдоруна кирүүчү дарбаза.',
      ru: 'Деревянная Дунганская мечеть и Свято-Троицкий собор — и ворота к лучшим треккинговым долинам Тянь-Шаня.',
      tr: 'Ahşap Dungan Camii ve Kutsal Teslis Katedrali; Tanrı Dağları’nın en güzel yürüyüş vadilerinin kapısı.',
    },
    season: ALL_YEAR,
  },
  {
    id: 'son-kul',
    access: 'open',
    category: 'lake',
    lat: 41.83,
    lng: 75.13,
    radiusKm: 20,
    region: R.naryn,
    panoTheme: 'lake',
    name: { en: 'Son-Kul Lake', ky: 'Соң-Көл', ru: 'Озеро Сон-Куль', tr: 'Son-Göl' },
    description: {
      en: 'A high-altitude lake surrounded by summer pastures where nomad families still live in yurts with their horses.',
      ky: 'Бийик тоодогу көл. Жайлоолорунда көчмөн үй-бүлөлөр азыр да боз үйдө, жылкылары менен жашашат.',
      ru: 'Высокогорное озеро среди летних пастбищ, где кочевые семьи до сих пор живут в юртах со своими лошадьми.',
      tr: 'Yaz meralarıyla çevrili yüksek bir dağ gölü; göçebe aileler hâlâ atlarıyla birlikte boz evlerde yaşıyor.',
    },
    season: SUMMER,
  },
  {
    id: 'tash-rabat',
    access: 'open',
    category: 'history',
    lat: 40.823,
    lng: 75.288,
    radiusKm: 2,
    region: R.naryn,
    panoTheme: 'steppe',
    name: { en: 'Tash Rabat Caravanserai', ky: 'Таш-Рабат', ru: 'Караван-сарай Таш-Рабат', tr: 'Taş Rabat Kervansarayı' },
    description: {
      en: 'A stone caravanserai hidden in a mountain valley at about 3,200 m, where Silk Road traders once sheltered.',
      ky: 'Болжол менен 3200 м бийиктиктеги тоо өрөөнүндө жашырылган таш кербен сарай. Бир кезде Жибек жолунун соодагерлери ушул жерде түнөшкөн.',
      ru: 'Каменный караван-сарай в горной долине на высоте около 3200 м, где укрывались торговцы Шёлкового пути.',
      tr: 'Yaklaşık 3.200 m’de bir dağ vadisine saklanmış taş kervansaray; İpek Yolu tüccarlarının sığınağı.',
    },
    season: SUMMER,
  },
  {
    id: 'sulaiman-too',
    access: 'open',
    category: 'history',
    lat: 40.5305,
    lng: 72.7826,
    radiusKm: 1,
    region: R.osh,
    panoTheme: 'city',
    name: { en: 'Sulaiman-Too Sacred Mountain', ky: 'Сулайман-Тоо ыйык тоосу', ru: 'Священная гора Сулайман-Тоо', tr: 'Kutsal Süleyman Dağı' },
    description: {
      en: 'A UNESCO World Heritage mountain rising above Osh, one of the oldest cities in Central Asia, visited by pilgrims for centuries.',
      ky: 'Борбордук Азиянын эң байыркы шаарларынын бири Оштун үстүндө турган, ЮНЕСКОнун мурастар тизмесиндеги ыйык тоо.',
      ru: 'Гора из списка Всемирного наследия ЮНЕСКО над Ошем — одним из древнейших городов Центральной Азии.',
      tr: 'Orta Asya’nın en eski şehirlerinden Oş’un üzerinde yükselen, UNESCO Dünya Mirası kutsal dağ.',
    },
    season: SPRING_AUTUMN,
  },
  {
    id: 'sary-chelek',
    access: 'open',
    category: 'lake',
    lat: 41.865,
    lng: 71.95,
    radiusKm: 5,
    region: R.jalalAbad,
    panoTheme: 'lake',
    name: { en: 'Sary-Chelek Lake', ky: 'Сары-Челек көлү', ru: 'Озеро Сары-Челек', tr: 'Sarı-Çelek Gölü' },
    description: {
      en: 'A turquoise lake inside a UNESCO biosphere reserve, surrounded by forests of spruce, walnut and wild fruit trees.',
      ky: 'ЮНЕСКОнун биосфералык коругундагы көгүлтүр көл. Айланасы карагай, жаңгак жана жапайы жемиш токойлору.',
      ru: 'Бирюзовое озеро в биосферном заповеднике ЮНЕСКО среди лесов из ели, ореха и диких плодовых деревьев.',
      tr: 'UNESCO biyosfer rezervindeki turkuaz göl; ladin, ceviz ve yabani meyve ormanlarıyla çevrili.',
    },
    season: SUMMER,
  },

  // ---------- Locked: only unlock on site ----------
  {
    id: 'historical-museum',
    access: 'locked',
    category: 'museum',
    lat: 42.8781,
    lng: 74.6044,
    radiusKm: 0.3,
    region: R.bishkek,
    panoTheme: 'museum',
    unlockCode: 'ROAD-HISTMUS-4821',
    name: { en: 'National Historical Museum', ky: 'Улуттук тарых музейи', ru: 'Национальный исторический музей', tr: 'Ulusal Tarih Müzesi' },
    description: {
      en: 'Thousands of years of Kyrgyz history on Ala-Too Square: nomad gold, felt art and the story of the Manas epic.',
      ky: 'Ала-Тоо аянтындагы кыргыз тарыхынын миңдеген жылдары: көчмөндөрдүн алтыны, кийиз өнөрү жана «Манас» эпосунун тарыхы.',
      ru: 'Тысячелетия истории кыргызов на площади Ала-Тоо: золото кочевников, войлочное искусство и эпос «Манас».',
      tr: 'Ala-Too Meydanı’nda binlerce yıllık Kırgız tarihi: göçebe altını, keçe sanatı ve Manas destanı.',
    },
    insider: {
      en: 'Ask the guides about the felt shyrdak patterns: each motif, like the ram’s horn, carries a wish for the family who sleeps on it.',
      ky: 'Гиддерден шырдактын оюулары тууралуу сураңыз: ар бир оюу, мисалы кочкор мүйүз, үй-бүлөгө тилек билдирет.',
      ru: 'Спросите гидов об узорах шырдака: каждый мотив, например «рог барана», — пожелание семье, которая на нём спит.',
      tr: 'Rehberlere şırdak keçe desenlerini sorun: koçboynuzu gibi her motif, üzerinde uyuyan aileye bir dilektir.',
    },
    season: ALL_YEAR,
  },
  {
    id: 'sulaiman-cave-museum',
    access: 'locked',
    category: 'museum',
    lat: 40.5318,
    lng: 72.7842,
    radiusKm: 0.3,
    region: R.osh,
    panoTheme: 'cave',
    unlockCode: 'ROAD-CAVEMUS-7395',
    name: { en: 'Sulaiman-Too Cave Museum', ky: 'Сулайман-Тоо үңкүр музейи', ru: 'Пещерный музей Сулайман-Тоо', tr: 'Süleyman Dağı Mağara Müzesi' },
    description: {
      en: 'A museum built inside a natural cave of the sacred mountain, with archaeological finds from the ancient Fergana Valley.',
      ky: 'Ыйык тоонун табигый үңкүрүнүн ичинде курулган музей. Байыркы Фергана өрөөнүнүн археологиялык табылгалары.',
      ru: 'Музей внутри природной пещеры священной горы с археологическими находками древней Ферганской долины.',
      tr: 'Kutsal dağın doğal bir mağarasının içine kurulmuş müze; eski Fergana Vadisi’nden arkeolojik buluntular.',
    },
    insider: {
      en: 'Local legend says that sliding down the polished rock slope near the cave brings good health and fertility.',
      ky: 'Жергиликтүү уламыш боюнча, үңкүрдүн жанындагы жылмакай аскадан тайгаланып түшүү ден соолук жана перзент алып келет.',
      ru: 'По местной легенде, скатиться по отполированному камню у пещеры — к здоровью и рождению детей.',
      tr: 'Yerel efsaneye göre mağaranın yanındaki cilalı kayadan kaymak sağlık ve bereket getirir.',
    },
    season: ALL_YEAR,
  },
  {
    id: 'przhevalsky-museum',
    access: 'locked',
    category: 'museum',
    lat: 42.5175,
    lng: 78.3045,
    radiusKm: 0.5,
    region: R.issykKul,
    panoTheme: 'museum',
    unlockCode: 'ROAD-PRZMUS-1564',
    name: { en: 'Przhevalsky Memorial Museum', ky: 'Пржевальскийдин мемориалдык музейи', ru: 'Мемориальный музей Пржевальского', tr: 'Prjevalski Anıt Müzesi' },
    description: {
      en: 'The memorial and museum of the explorer Nikolai Przhevalsky, with maps and stories of 19th-century Central Asian expeditions.',
      ky: 'Саякатчы Николай Пржевальскийдин эстелиги жана музейи: XIX кылымдагы Борбордук Азия экспедицияларынын карталары жана окуялары.',
      ru: 'Мемориал и музей путешественника Николая Пржевальского: карты и истории экспедиций XIX века по Центральной Азии.',
      tr: 'Kâşif Nikolay Prjevalski’nin anıtı ve müzesi; 19. yüzyıl Orta Asya keşif gezilerinin haritaları ve hikâyeleri.',
    },
    insider: {
      en: 'The wild horse that bears his name, Przewalski’s horse, was described from a skull and hide he brought back from his travels.',
      ky: 'Анын атын алып жүргөн жапайы ат — Пржевальский аты — ал саякаттан алып келген баш сөөк жана тери боюнча сүрөттөлгөн.',
      ru: 'Дикую лошадь, названную его именем, описали по черепу и шкуре, которые он привёз из путешествия.',
      tr: 'Onun adını taşıyan yabani at, Prjevalski atı, seyahatlerinden getirdiği bir kafatası ve postan tanımlandı.',
    },
    season: ALL_YEAR,
  },
  {
    id: 'rukh-ordo',
    access: 'locked',
    category: 'culture',
    lat: 42.6475,
    lng: 77.0805,
    radiusKm: 0.5,
    region: R.issykKul,
    panoTheme: 'museum',
    unlockCode: 'ROAD-RUKHORDO-9037',
    name: { en: 'Rukh Ordo Cultural Centre', ky: 'Рух Ордо маданий борбору', ru: 'Культурный центр Рух Ордо', tr: 'Ruh Ordo Kültür Merkezi' },
    description: {
      en: 'A lakeside cultural centre named after writer Chingiz Aitmatov, with galleries, sculptures and chapels of five world religions.',
      ky: 'Жазуучу Чыңгыз Айтматовдун атындагы көл жээгиндеги маданий борбор: галереялар, скульптуралар жана беш диндин капеллалары.',
      ru: 'Культурный центр на берегу озера имени Чингиза Айтматова: галереи, скульптуры и часовни пяти мировых религий.',
      tr: 'Yazar Cengiz Aytmatov’un adını taşıyan göl kıyısında kültür merkezi; galeriler, heykeller ve beş dinin şapelleri.',
    },
    insider: {
      en: 'Find the sculpture of the White Ship: it is a tribute to Aitmatov’s novel about a boy who dreams of swimming to a ship on Issyk-Kul.',
      ky: '«Ак кеме» скульптурасын табыңыз: ал Ысык-Көлдөгү кемеге сүзүп жетүүнү кыялданган бала тууралуу Айтматовдун повестине арналган.',
      ru: 'Найдите скульптуру «Белый пароход» — дань повести Айтматова о мальчике, мечтавшем доплыть до корабля на Иссык-Куле.',
      tr: '“Beyaz Gemi” heykelini bulun: Isık-Göl’deki bir gemiye yüzmeyi hayal eden çocuğu anlatan Aytmatov romanına bir saygı.',
    },
    season: ALL_YEAR,
  },
];

export const placeById = (id: string) => PLACES.find((p) => p.id === id);
export const placeByCode = (code: string) =>
  PLACES.find((p) => p.unlockCode && p.unlockCode.toUpperCase() === code.trim().toUpperCase());

export function tl(text: LocalizedText | undefined, lang: string): string {
  if (!text) return '';
  const short = lang.slice(0, 2) as LangCode;
  return text[short] ?? text.en;
}

/** Outdoor places get the nature promise before their stamp (trash, trails, camping). */
export const isOutdoor = (p: Place) => p.category === 'nature' || p.category === 'lake' || p.category === 'history';

/** Months (0 = January) in each place's best season, for "where should I go now?" */
export function seasonMonths(p: Place): number[] {
  if (p.season === SUMMER) return [5, 6, 7, 8];
  if (p.season === SPRING_AUTUMN) return [4, 5, 6, 7, 8, 9];
  return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
}
