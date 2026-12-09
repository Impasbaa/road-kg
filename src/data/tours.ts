import type { LocalizedText } from './places';

/**
 * Tour packages sold by partner tour operators. Prices are illustrative for the demo.
 * The pricing is deliberate: one virtual museum pass costs VIRTUAL_PASS_USD, while a tour
 * that includes the same museum (plus more places, plus the real experience) costs only a few times more.
 */
export const VIRTUAL_PASS_USD = 100;
/** Discount on tours for travellers who earned the Explorer badge (explored 5 places online). */
export const EXPLORER_DISCOUNT = 0.1;

export interface Tour {
  id: string;
  days: number;
  priceUsd: number;
  placeIds: string[];
  name: LocalizedText;
  summary: LocalizedText;
  season: LocalizedText;
}

export const TOURS: Tour[] = [
  {
    id: 'nomad-weekend',
    days: 4,
    priceUsd: 390,
    placeIds: ['ala-too-square', 'historical-museum', 'ala-archa', 'son-kul'],
    name: { en: 'Nomad Taster', ky: 'Көчмөн жашоосу', ru: 'Вкус кочевья', tr: 'Göçebe Tadımı' },
    summary: {
      en: 'Bishkek and its history museum, a hike in Ala-Archa, then two nights in a yurt camp at Son-Kul.',
      ky: 'Бишкек жана тарых музейи, Ала-Арчада жөө жүрүш, андан кийин Соң-Көлдөгү боз үй лагеринде эки түн.',
      ru: 'Бишкек и исторический музей, поход в Ала-Арчу и две ночи в юртовом лагере на Сон-Куле.',
      tr: 'Bişkek ve tarih müzesi, Ala-Arça’da yürüyüş, ardından Son-Göl’de boz ev kampında iki gece.',
    },
    season: { en: 'June – September', ky: 'Июнь – сентябрь', ru: 'Июнь – сентябрь', tr: 'Haziran – Eylül' },
  },
  {
    id: 'issyk-kul-circle',
    days: 5,
    priceUsd: 490,
    placeIds: ['cholpon-ata-petroglyphs', 'rukh-ordo', 'issyk-kul', 'karakol', 'przhevalsky-museum', 'jeti-oguz', 'skazka'],
    name: { en: 'Issyk-Kul Circle', ky: 'Ысык-Көл айланасы', ru: 'Вокруг Иссык-Куля', tr: 'Isık-Göl Turu' },
    summary: {
      en: 'Around the lake: petroglyphs, Rukh Ordo, Karakol and the Przhevalsky museum, the red rocks of Jeti-Oguz and Skazka canyon.',
      ky: 'Көлдү айланып: петроглифтер, Рух Ордо, Каракол жана Пржевальский музейи, Жети-Өгүздүн кызыл аскалары жана Жомок капчыгайы.',
      ru: 'Вокруг озера: петроглифы, Рух Ордо, Каракол и музей Пржевальского, красные скалы Джеты-Огуза и каньон Сказка.',
      tr: 'Göl çevresinde: kaya resimleri, Ruh Ordo, Karakol ve Prjevalski müzesi, Jeti-Oguz’un kızıl kayaları ve Masal Kanyonu.',
    },
    season: { en: 'May – October', ky: 'Май – октябрь', ru: 'Май – октябрь', tr: 'Mayıs – Ekim' },
  },
  {
    id: 'silk-road',
    days: 8,
    priceUsd: 890,
    placeIds: ['ala-too-square', 'historical-museum', 'burana', 'son-kul', 'tash-rabat', 'sulaiman-too', 'sulaiman-cave-museum'],
    name: { en: 'Silk Road Classic', ky: 'Улуу Жибек жолу', ru: 'Классика Шёлкового пути', tr: 'Klasik İpek Yolu' },
    summary: {
      en: 'From Bishkek to Osh along the old caravan route: Burana, Son-Kul, the Tash Rabat caravanserai and the sacred Sulaiman-Too.',
      ky: 'Бишкектен Ошко байыркы кербен жолу менен: Бурана, Соң-Көл, Таш-Рабат кербен сарайы жана ыйык Сулайман-Тоо.',
      ru: 'Из Бишкека в Ош по старому караванному пути: Бурана, Сон-Куль, караван-сарай Таш-Рабат и священная Сулайман-Тоо.',
      tr: 'Bişkek’ten Oş’a eski kervan yolu boyunca: Burana, Son-Göl, Taş Rabat kervansarayı ve kutsal Süleyman Dağı.',
    },
    season: { en: 'June – September', ky: 'Июнь – сентябрь', ru: 'Июнь – сентябрь', tr: 'Haziran – Eylül' },
  },
  {
    id: 'fergana-forests',
    days: 5,
    priceUsd: 560,
    placeIds: ['sulaiman-too', 'sulaiman-cave-museum', 'sary-chelek'],
    name: { en: 'Fergana & Walnut Forests', ky: 'Фергана жана жаңгак токойлору', ru: 'Фергана и ореховые леса', tr: 'Fergana ve Ceviz Ormanları' },
    summary: {
      en: 'Ancient Osh and its cave museum, then the turquoise Sary-Chelek lake in the walnut forests of the south.',
      ky: 'Байыркы Ош жана анын үңкүр музейи, андан кийин түштүктүн жаңгак токойлорундагы көгүлтүр Сары-Челек.',
      ru: 'Древний Ош и пещерный музей, затем бирюзовое озеро Сары-Челек в ореховых лесах юга.',
      tr: 'Kadim Oş ve mağara müzesi, ardından güneyin ceviz ormanlarındaki turkuaz Sarı-Çelek Gölü.',
    },
    season: { en: 'May – October', ky: 'Май – октябрь', ru: 'Май – октябрь', tr: 'Mayıs – Ekim' },
  },
];

export const tourById = (id: string) => TOURS.find((t) => t.id === id);
export const toursWithPlace = (placeId: string) => TOURS.filter((t) => t.placeIds.includes(placeId));
