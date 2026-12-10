import type { LocalizedText, Place } from './places';

/**
 * Where to sleep and eat near a place. The hybrid model:
 *  - inside a tour package the operator picks the accommodation (Tour.stay);
 *  - for independent travellers Road links to real listings on the map (real places, real reviews),
 *    and partner businesses can pay to be "featured" here. Booking happens directly with the business
 *    (WhatsApp / phone), so the money goes straight to the family that runs it.
 *
 * The featured partners below are SAMPLES for the demo (no real business names), shown with a "sample" tag.
 */
export type StayKind = 'guesthouse' | 'yurt' | 'cafe' | 'hotel';

export interface Partner {
  placeId: string;
  kind: StayKind;
  name: LocalizedText;
  note: LocalizedText;
}

export const SAMPLE_PARTNERS: Partner[] = [
  {
    placeId: 'son-kul',
    kind: 'yurt',
    name: { en: 'Family yurt camp', ky: 'Үй-бүлөлүк боз үй лагери', ru: 'Семейный юртовый лагерь', tr: 'Aile boz ev kampı' },
    note: {
      en: 'Run by a herding family in summer: kymyz, horse rides, dinner by the stove.',
      ky: 'Жайында малчы үй-бүлө башкарат: кымыз, ат минүү, меш жанында кечки тамак.',
      ru: 'Летом держит семья чабанов: кумыс, конные прогулки, ужин у печки.',
      tr: 'Yazın çoban bir aile işletiyor: kımız, at gezisi, soba başında akşam yemeği.',
    },
  },
  {
    placeId: 'issyk-kul',
    kind: 'guesthouse',
    name: { en: 'Lakeside guesthouse', ky: 'Көл жээгиндеги конок үй', ru: 'Гостевой дом у озера', tr: 'Göl kenarında pansiyon' },
    note: {
      en: 'Six rooms in a family home, breakfast from their own garden.',
      ky: 'Үй-бүлөлүк үйдө алты бөлмө, эртең мененки тамак өз бакчасынан.',
      ru: 'Шесть комнат в семейном доме, завтрак со своего огорода.',
      tr: 'Aile evinde altı oda, kahvaltı kendi bahçelerinden.',
    },
  },
  {
    placeId: 'karakol',
    kind: 'cafe',
    name: { en: 'Ashlyam-fu café', ky: 'Ашлямфу ашканасы', ru: 'Кафе с ашлям-фу', tr: 'Aşlamfu kafesi' },
    note: {
      en: 'Karakol’s cold noodle dish, made the Dungan way by a local family.',
      ky: 'Каракол ашлямфусу, жергиликтүү үй-бүлө дунган ыкмасы менен жасайт.',
      ru: 'Каракольский ашлям-фу по-дунгански от местной семьи.',
      tr: 'Karakol’un soğuk erişte yemeği, yerel bir aile Dungan usulü yapıyor.',
    },
  },
  {
    placeId: 'jeti-oguz',
    kind: 'guesthouse',
    name: { en: 'Valley guesthouse', ky: 'Өрөөндөгү конок үй', ru: 'Гостевой дом в ущелье', tr: 'Vadide pansiyon' },
    note: {
      en: 'At the mouth of the valley, a short walk from the red rocks.',
      ky: 'Өрөөндүн оозунда, кызыл аскаларга жөө жакын.',
      ru: 'У входа в ущелье, недалеко пешком до красных скал.',
      tr: 'Vadinin girişinde, kırmızı kayalara yürüme mesafesinde.',
    },
  },
  {
    placeId: 'sary-chelek',
    kind: 'guesthouse',
    name: { en: 'Village guesthouse', ky: 'Айылдагы конок үй', ru: 'Сельский гостевой дом', tr: 'Köy pansiyonu' },
    note: {
      en: 'In the village at the reserve gate; the hosts can arrange a local guide.',
      ky: 'Коругтун дарбазасындагы айылда; үй ээлери жергиликтүү гид таап берет.',
      ru: 'В селе у входа в заповедник; хозяева помогут найти местного гида.',
      tr: 'Koruma alanının girişindeki köyde; ev sahipleri yerel rehber bulabiliyor.',
    },
  },
];

export const partnersFor = (placeId: string) => SAMPLE_PARTNERS.filter((p) => p.placeId === placeId);

const OUTDOOR = new Set(['nature', 'lake']);

/** Kinds worth searching around a place: hotels in the city, guesthouses elsewhere, yurt camps in the mountains */
export function searchKinds(p: Place): StayKind[] {
  if (p.category === 'city' || p.id === 'historical-museum') return ['hotel', 'cafe'];
  return OUTDOOR.has(p.category) ? ['guesthouse', 'yurt', 'cafe'] : ['guesthouse', 'cafe'];
}

const QUERY: Record<StayKind, string> = { guesthouse: 'guest house', yurt: 'yurt camp', cafe: 'cafe', hotel: 'hotel' };

/**
 * The town or area each place is in, for map searches. Google Maps (the phone app especially) ignores a
 * map position in the link and searches around the user instead, so the area has to be in the query itself.
 */
const AREA: Record<string, string> = {
  'ala-too-square': 'Bishkek',
  'historical-museum': 'Bishkek',
  'ala-archa': 'Ala Archa National Park',
  burana: 'Tokmok',
  'issyk-kul': 'Cholpon-Ata',
  'cholpon-ata-petroglyphs': 'Cholpon-Ata',
  'rukh-ordo': 'Cholpon-Ata',
  skazka: 'Tosor',
  'jeti-oguz': 'Jeti-Oguz',
  karakol: 'Karakol',
  'przhevalsky-museum': 'Karakol',
  'son-kul': 'Son-Kul lake',
  'tash-rabat': 'Tash Rabat',
  'sulaiman-too': 'Osh',
  'sulaiman-cave-museum': 'Osh',
  'sary-chelek': 'Sary-Chelek',
};

/** Real listings with real reviews near the place, on Google Maps (official Maps URLs format, works in the app too) */
export const mapSearchUrl = (p: Place, kind: StayKind) => {
  const where = AREA[p.id] ? `${AREA[p.id]}, Kyrgyzstan` : `${p.lat},${p.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${QUERY[kind]} near ${where}`)}`;
};
