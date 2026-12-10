import type { LocalizedText } from './places';

/**
 * Tour operators. For the demo these are SAMPLE companies with made-up names, shown with a "sample" tag,
 * and their reviews are sample reviews. Real operators are added only after an agreement with them.
 *
 * Trust rule: on Road only travellers who booked the tour here AND collected a stamp on its route
 * can review it (see reviewRights in lib/passport.ts), so every real review comes from someone who was there.
 */
export interface SampleReview {
  stars: number;
  author: string;
  tourId: string;
  text: LocalizedText;
}

export interface Operator {
  id: string;
  name: string;
  /** true while this is a made-up company for the demo */
  sample: boolean;
  since: number;
  base: LocalizedText;
  languages: string;
  about: LocalizedText;
  reviews: SampleReview[];
}

export const OPERATORS: Operator[] = [
  {
    id: 'jolchu',
    name: 'Jolchu Travel',
    sample: true,
    since: 2016,
    base: { en: 'Bishkek', ky: 'Бишкек', ru: 'Бишкек', tr: 'Bişkek' },
    languages: 'EN · RU · KY · TR',
    about: {
      en: 'Culture and history routes with licensed guides; small groups of up to 12.',
      ky: 'Лицензиясы бар гиддер менен маданият жана тарых маршруттары; 12 кишиге чейинки чакан топтор.',
      ru: 'Маршруты по культуре и истории с лицензированными гидами; небольшие группы до 12 человек.',
      tr: 'Lisanslı rehberlerle kültür ve tarih rotaları; en fazla 12 kişilik küçük gruplar.',
    },
    reviews: [
      {
        stars: 5,
        author: 'Elif · İstanbul',
        tourId: 'silk-road',
        text: {
          en: 'Tash-Rabat at sunrise was the highlight. The guide knew every story.',
          ky: 'Таң атканда Таш-Рабат эң сонун болду. Гид ар бир тарыхты билчү.',
          ru: 'Таш-Рабат на рассвете — лучшее за поездку. Гид знал каждую историю.',
          tr: 'Gün doğarken Taş-Rabat turun en güzel anıydı. Rehber her hikâyeyi biliyordu.',
        },
      },
      {
        stars: 4,
        author: 'Lukas · Berlin',
        tourId: 'nomad-weekend',
        text: {
          en: 'Great yurt camp at Son-Kul. The drive is long, bring snacks.',
          ky: 'Соң-Көлдөгү боз үй лагери сонун. Жол узак, жегенге алып алыңыз.',
          ru: 'Отличный юртовый лагерь на Сон-Куле. Дорога долгая, возьмите перекус.',
          tr: 'Son-Göl’deki boz ev kampı harika. Yol uzun, yanınıza atıştırmalık alın.',
        },
      },
      {
        stars: 5,
        author: 'Aigerim · Almaty',
        tourId: 'nomad-weekend',
        text: {
          en: 'Everything on time, honest prices, no hidden fees.',
          ky: 'Баары өз убагында, баасы ачык, жашыруун төлөм жок.',
          ru: 'Всё вовремя, честные цены, без скрытых платежей.',
          tr: 'Her şey zamanında, fiyatlar dürüst, gizli ücret yok.',
        },
      },
    ],
  },
  {
    id: 'kerege',
    name: 'Kerege Tours',
    sample: true,
    since: 2019,
    base: { en: 'Karakol', ky: 'Каракол', ru: 'Каракол', tr: 'Karakol' },
    languages: 'EN · RU · KY',
    about: {
      en: 'Issyk-Kul specialists. Nights in family guesthouses, so the money stays in the villages.',
      ky: 'Ысык-Көл боюнча адистер. Түнөө үй-бүлөлүк конок үйлөрүндө, акча айылда калат.',
      ru: 'Специалисты по Иссык-Кулю. Ночёвки в семейных гостевых домах, деньги остаются в сёлах.',
      tr: 'Isık-Göl uzmanları. Geceler aile pansiyonlarında, para köyde kalıyor.',
    },
    reviews: [
      {
        stars: 5,
        author: 'Marta · Kraków',
        tourId: 'issyk-kul-circle',
        text: {
          en: 'The guesthouse family in Jeti-Oguz cooked the best plov of the trip.',
          ky: 'Жети-Өгүздөгү конок үйдүн үй-бүлөсү сапардагы эң даамдуу паловду жасады.',
          ru: 'Семья в гостевом доме в Джети-Огузе приготовила лучший плов за поездку.',
          tr: 'Jeti-Oğuz’daki pansiyon ailesi gezinin en güzel pilavını yaptı.',
        },
      },
      {
        stars: 3,
        author: 'Daniyar · Bishkek',
        tourId: 'issyk-kul-circle',
        text: {
          en: 'Good route, but the bus was late on day two.',
          ky: 'Маршрут жакшы, бирок экинчи күнү автобус кечикти.',
          ru: 'Хороший маршрут, но на второй день автобус опоздал.',
          tr: 'Rota güzel ama ikinci gün otobüs geç kaldı.',
        },
      },
    ],
  },
  {
    id: 'burkut',
    name: 'Bürküt Trek',
    sample: true,
    since: 2014,
    base: { en: 'Osh', ky: 'Ош', ru: 'Ош', tr: 'Oş' },
    languages: 'EN · RU · KY · TR',
    about: {
      en: 'Southern Kyrgyzstan on foot: walnut forests, Sary-Chelek and Sulaiman-Too.',
      ky: 'Түштүк Кыргызстан жөө: жаңгак токойлору, Сары-Челек жана Сулайман-Тоо.',
      ru: 'Юг Кыргызстана пешком: ореховые леса, Сары-Челек и Сулайман-Тоо.',
      tr: 'Yürüyerek Güney Kırgızistan: ceviz ormanları, Sarı-Çelek ve Süleyman-Too.',
    },
    reviews: [
      {
        stars: 5,
        author: 'Kemal · Ankara',
        tourId: 'fergana-forests',
        text: {
          en: 'Sary-Chelek is unreal. They took all our trash back down, as promised.',
          ky: 'Сары-Челек укмуш. Убада кылгандай, бардык таштандыны ылдый алып түшүштү.',
          ru: 'Сары-Челек нереальный. Как и обещали, весь мусор унесли с собой.',
          tr: 'Sarı-Çelek inanılmaz. Söz verdikleri gibi bütün çöpü geri götürdüler.',
        },
      },
      {
        stars: 4,
        author: 'Sophie · Lyon',
        tourId: 'fergana-forests',
        text: {
          en: 'Lovely guides. Hikes are harder than the description says.',
          ky: 'Гиддер жакшы. Жөө жүрүштөр сыпаттамада айтылгандан оорураак.',
          ru: 'Прекрасные гиды. Походы сложнее, чем написано в описании.',
          tr: 'Rehberler çok iyi. Yürüyüşler açıklamada yazandan zor.',
        },
      },
    ],
  },
];

export const operatorById = (id: string) => OPERATORS.find((o) => o.id === id);
