import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
import { CLEANUPS } from '../data/cleanups';
import { PLACES, placeById, tl } from '../data/places';

/**
 * Printable QR codes (open at #/qr). Two kinds:
 *  - promo QR (?offer=ID): for posters, brochures and ads abroad → "pay to see it online, or come to Kyrgyzstan"
 *  - venue QR (?unlock=CODE): at the entrance of the place → unlocks it with a passport stamp
 *  - clean-up QR (?cleanup=CODE): shown by the organizer at the end of a clean-up day → Clean Trail badge
 */
export function QrSheet() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const [codes, setCodes] = useState<Record<string, string>>({});
  const base = `${location.origin}${location.pathname}`;
  const locked = PLACES.filter((p) => p.unlockCode);

  useEffect(() => {
    locked.forEach(async (p) => {
      const venue = await QRCode.toDataURL(`${base}?unlock=${p.unlockCode}`, { width: 360, margin: 1 });
      const promo = await QRCode.toDataURL(`${base}?offer=${p.id}`, { width: 360, margin: 1, color: { dark: '#9e2b25' } });
      setCodes((c) => ({ ...c, [`venue-${p.id}`]: venue, [`promo-${p.id}`]: promo }));
    });
    CLEANUPS.forEach(async (e) => {
      const url = await QRCode.toDataURL(`${base}?cleanup=${e.code}`, { width: 360, margin: 1, color: { dark: '#1f6b45' } });
      setCodes((c) => ({ ...c, [`cleanup-${e.code}`]: url }));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base]);

  const section = (kind: 'promo' | 'venue') => (
    <section className="qrsheet__section">
      <h2>{t(`qr.${kind}Title`)}</h2>
      <p className="muted">{t(`qr.${kind}Hint`)}</p>
      <div className="qrsheet__grid">
        {locked.map((p) => (
          <figure key={p.id} className={`qr--${kind}`}>
            {codes[`${kind}-${p.id}`] && <img src={codes[`${kind}-${p.id}`]} alt="" />}
            <figcaption>
              <strong>{tl(p.name, lang)}</strong>
              <code>{kind === 'venue' ? p.unlockCode : `?offer=${p.id}`}</code>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );

  return (
    <div className="qrsheet">
      <header>
        <h1>{t('qr.title')}</h1>
        <p className="muted">{t('qr.hint')}</p>
        <a className="btn btn--ghost no-print" href="#/">
          ← {t('qr.back')}
        </a>
      </header>
      {section('promo')}
      {section('venue')}
      <section className="qrsheet__section">
        <h2>{t('qr.cleanupTitle')}</h2>
        <p className="muted">{t('qr.cleanupHint')}</p>
        <div className="qrsheet__grid">
          {CLEANUPS.map((e) => (
            <figure key={e.code} className="qr--cleanup">
              {codes[`cleanup-${e.code}`] && <img src={codes[`cleanup-${e.code}`]} alt="" />}
              <figcaption>
                <strong>{tl(placeById(e.placeId)?.name, lang)}</strong>
                <span className="muted">{tl(e.when, lang)}</span>
                <code>{e.code}</code>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
