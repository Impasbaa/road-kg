import type { LocalizedText } from './places';

/**
 * Clean-up days. The organizer shows a QR (?cleanup=CODE) at the end of the day;
 * volunteers who scan it earn the Clean Trail badge.
 * Demo only: a real build would create events on the server and check each code there.
 */
export interface Cleanup {
  code: string;
  placeId: string;
  when: LocalizedText;
}

export const CLEANUPS: Cleanup[] = [
  {
    code: 'CLEAN-ALAARCHA',
    placeId: 'ala-archa',
    when: { en: 'Spring clean-up, May', ky: 'Жазгы тазалоо, май', ru: 'Весенняя уборка, май', tr: 'Bahar temizliği, Mayıs' },
  },
  {
    code: 'CLEAN-ISSYKKUL',
    placeId: 'issyk-kul',
    when: { en: 'Beach clean-up, September', ky: 'Жээкти тазалоо, сентябрь', ru: 'Уборка пляжа, сентябрь', tr: 'Sahil temizliği, Eylül' },
  },
];

export const cleanupByCode = (code: string) =>
  CLEANUPS.find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
