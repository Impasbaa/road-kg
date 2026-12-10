import type { TFunction } from 'i18next';
import { hasContact } from '../data/contact';
import { PLACES, placeById, seasonMonths, tl, type Place } from '../data/places';
import { EXPLORER_DISCOUNT, FRIEND_DISCOUNT, TOURS, VIRTUAL_PASS_USD, toursWithPlace, type Tour } from '../data/tours';
import { fmtUsd } from './money';
import { EXPLORER_GOAL } from './passport';

/**
 * Road's assistant, answering only from the site's own data (places, seasons, tours, rules).
 * No AI service and no key: it works offline and never makes up prices.
 * Later the same answer() can call an AI model through a small server that keeps the API key.
 */
export type AssistantAction =
  | { kind: 'place'; id: string; label: string }
  | { kind: 'tour'; id: string | null; label: string }
  | { kind: 'link'; url: string; label: string };

export interface AssistantReply {
  text: string;
  actions?: AssistantAction[];
}

/** lower case, no accents, Turkish ı → i, punctuation → spaces */
const norm = (s: string) =>
  ` ${s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()} `;

/** Names people type for each place, in the four site languages and common spellings */
const ALIASES: Record<string, string[]> = {
  'ala-too-square': ['ala too', 'alatoo', 'ала тоо'],
  'ala-archa': ['ala archa', 'ala arca', 'alaarcha', 'ала арч'],
  burana: ['burana', 'буран'],
  'issyk-kul': ['issyk', 'issik', 'isik gol', 'иссык', 'ысык'],
  'cholpon-ata-petroglyphs': ['cholpon', 'colpon', 'petroglyph', 'kaya resim', 'чолпон', 'петроглиф'],
  skazka: ['skazka', 'fairy tale', 'masal kanyon', 'сказк', 'жомок'],
  'jeti-oguz': ['jeti oguz', 'jeti', 'yedi okuz', 'seven bulls', 'джети', 'жети'],
  karakol: ['karakol', 'каракол'],
  'son-kul': ['son kul', 'son kol', 'son gol', 'сон кул', 'сонкул', 'соң көл'],
  'tash-rabat': ['tash rabat', 'tas rabat', 'таш рабат'],
  'sulaiman-too': ['sulaiman', 'suleyman', 'sulayman', 'сулайман', 'сулейман'],
  'sary-chelek': ['sary chelek', 'sari celek', 'sary celek', 'сары челек'],
  'historical-museum': ['historical museum', 'history museum', 'tarih muzesi', 'исторический музей', 'исторического музея', 'тарых музей'],
  'sulaiman-cave-museum': ['cave museum', 'magara muzesi', 'пещерный музей', 'үңкүр музей'],
  'przhevalsky-museum': ['przhevalsky', 'prjevalski', 'przewalski', 'пржевальск'],
  'rukh-ordo': ['rukh ordo', 'ruh ordo', 'рух ордо'],
};

type Intent = 'season' | 'tours' | 'stamp' | 'locked' | 'discount' | 'directions' | 'rules' | 'recommend' | 'contact' | 'greeting';

/** Keywords per intent. Words of 3 letters or fewer must match a whole word; longer ones match the start of a word. */
const KEYWORDS: Record<Intent, string[]> = {
  season: ['when', 'season', 'best time', 'month', 'weather', 'ne zaman', 'mevsim', 'hangi ay', 'hava', 'когда', 'сезон', 'месяц', 'погод', 'качан', 'мезгил'],
  tours: ['tour', 'trip', 'package', 'price', 'cost', 'how much', 'tur', 'turlar', 'turu', 'tura', 'paket', 'fiyat', 'ucret', 'kac para', 'тур', 'туры', 'туров', 'турлар', 'цена', 'стоим', 'сколько', 'баа', 'канча'],
  stamp: ['stamp', 'passport', 'check in', 'checkin', 'damga', 'pasaport', 'штамп', 'паспорт', 'мөөр'],
  locked: ['locked', 'unlock', 'museum', 'kilit', 'muze', 'virtual pass', 'sanal gecis', 'закрыт', 'музе', 'виртуальн', 'кулпу'],
  discount: ['discount', 'cheaper', 'explorer', 'invite', 'indirim', 'ucuz', 'kasif', 'davet', 'скидк', 'дешев', 'пригла', 'арзан', 'чакыр'],
  directions: ['how to get', 'how do i get', 'how can i get', 'get to', 'get there', 'direction', 'nasil gid', 'nasil ulas', 'yol tarifi', 'как добраться', 'доехать', 'добрат', 'кантип бар'],
  rules: ['trash', 'litter', 'rule', 'camp', 'fine', 'clean', 'cop', 'kural', 'kamp', 'ceza', 'temiz', 'мусор', 'правил', 'палат', 'штраф', 'уборк', 'таштанды', 'эреже', 'чатыр', 'айып', 'тазал'],
  recommend: ['recommend', 'suggest', 'where should', 'what to see', 'now', 'oner', 'nereye', 'ne gor', 'simdi', 'посовет', 'куда', 'что посмотр', 'сейчас', 'сунуш', 'кайда', 'азыр'],
  contact: ['contact', 'whatsapp', 'human', 'phone', 'iletisim', 'telefon', 'связ', 'контакт', 'телефон', 'байланыш'],
  greeting: ['hi', 'hello', 'hey', 'merhaba', 'selam', 'привет', 'здравств', 'салам'],
};

const has = (q: string, kw: string) => {
  const k = norm(kw).trim();
  return k.length <= 3 ? q.includes(` ${k} `) : q.includes(` ${k}`);
};

function findPlace(q: string): Place | undefined {
  let best: { id: string; len: number } | undefined;
  for (const [id, names] of Object.entries(ALIASES)) {
    for (const n of names) {
      const k = norm(n).trim();
      if (q.includes(` ${k}`) && (!best || k.length > best.len)) best = { id, len: k.length };
    }
  }
  return best ? placeById(best.id) : undefined;
}

export function answer(question: string, t: TFunction, lang: string, now = new Date()): AssistantReply {
  const q = norm(question);
  const intents = (Object.keys(KEYWORDS) as Intent[]).filter((i) => KEYWORDS[i].some((kw) => has(q, kw)));
  const is = (i: Intent) => intents.includes(i);
  const place = findPlace(q);
  const price = fmtUsd(VIRTUAL_PASS_USD, lang);
  const tourLine = (x: Tour) => `${tl(x.name, lang)} (${t('tours.days', { count: x.days })}, ${fmtUsd(x.priceUsd, lang)})`;
  const openPlace = (p: Place): AssistantAction => ({ kind: 'place', id: p.id, label: `${tl(p.name, lang)} →` });
  const openTour = (x: Tour): AssistantAction => ({ kind: 'tour', id: x.id, label: `${tl(x.name, lang)} →` });
  const calm = t('assistant.a.calm', { months: t('campaign.months') });

  if (place) {
    const name = tl(place.name, lang);
    const tours = toursWithPlace(place.id);
    if (is('season') || is('recommend')) {
      const inSeason = seasonMonths(place).includes(now.getMonth());
      const text = [
        t('assistant.a.placeSeason', { name, season: tl(place.season, lang) }),
        t(inSeason ? 'assistant.a.inSeason' : 'assistant.a.offSeason'),
        // the ×2 tip only where May and October are really open (not high pastures under snow)
        seasonMonths(place).includes(4) && seasonMonths(place).includes(9) ? calm : '',
      ].join(' ');
      return { text: text.trim(), actions: [openPlace(place)] };
    }
    if (is('directions')) {
      return {
        text: t('assistant.a.directions', { name, region: tl(place.region, lang) }),
        actions: [
          { kind: 'link', url: `https://2gis.kg/directions/points/%7C${place.lng}%2C${place.lat}`, label: '2GIS ↗' },
          { kind: 'link', url: `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`, label: 'Google Maps ↗' },
        ],
      };
    }
    if (is('tours')) {
      const text = tours.length
        ? t('assistant.a.placeTours', { name, list: tours.map(tourLine).join('; ') })
        : t('assistant.a.placeNoTours', { name });
      return { text, actions: [...tours.map(openTour), openPlace(place)] };
    }
    const parts = [
      `${name} · ${tl(place.region, lang)}. ${tl(place.description, lang)}`,
      t('assistant.a.placeSeason', { name, season: tl(place.season, lang) }),
      place.access === 'locked' ? t('assistant.a.lockedPlace', { price }) : '',
    ];
    return { text: parts.filter(Boolean).join(' '), actions: [openPlace(place), ...tours.slice(0, 2).map(openTour)] };
  }

  if (is('rules')) return { text: t('assistant.a.rules') };
  if (is('locked')) {
    const locked = PLACES.filter((p) => p.access === 'locked');
    return {
      text: t('assistant.a.locked', { count: locked.length, list: locked.map((p) => tl(p.name, lang)).join(', '), price }),
      actions: locked.slice(0, 2).map(openPlace),
    };
  }
  if (is('stamp')) return { text: `${t('assistant.a.stamp')} ${calm}` };
  if (is('discount')) {
    return { text: t('assistant.a.discount', { goal: EXPLORER_GOAL, explorer: EXPLORER_DISCOUNT * 100, friend: FRIEND_DISCOUNT * 100 }) };
  }
  if (is('tours')) {
    return {
      text: t('assistant.a.tours', { count: TOURS.length, list: TOURS.map(tourLine).join('; '), pct: EXPLORER_DISCOUNT * 100 }),
      actions: [{ kind: 'tour', id: null, label: `${t('nav.tours')} →` }],
    };
  }
  if (is('season') || is('recommend')) {
    const month = now.getMonth();
    const fits = PLACES.filter((p) => seasonMonths(p).includes(month));
    const outdoorInSeason = fits.some((p) => p.access === 'open' && seasonMonths(p).length < 12);
    const text = [
      t('assistant.a.recommend', { list: fits.slice(0, 6).map((p) => tl(p.name, lang)).join(', ') }),
      outdoorInSeason ? '' : t('assistant.a.natureLater'),
    ].join(' ');
    return { text: text.trim(), actions: fits.slice(0, 3).map(openPlace) };
  }
  if (is('directions')) return { text: t('assistant.a.askPlace') };
  if (is('contact')) return { text: t(hasContact() ? 'assistant.a.contact' : 'assistant.a.contactSoon') };
  if (is('greeting')) return { text: t('assistant.a.greeting') };
  return { text: t('assistant.a.fallback') };
}
