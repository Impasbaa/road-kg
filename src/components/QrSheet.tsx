import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useTranslation } from 'react-i18next';
import { PLACES, tl } from '../data/places';

/** Printable QR codes for the locked places (open at #/qr). Scanning one with a phone camera opens the site and unlocks the place. */
export function QrSheet() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const [codes, setCodes] = useState<Record<string, string>>({});
  const base = `${location.origin}${location.pathname}`;

  useEffect(() => {
    PLACES.filter((p) => p.unlockCode).forEach(async (p) => {
      const url = await QRCode.toDataURL(`${base}?unlock=${p.unlockCode}`, { width: 360, margin: 1 });
      setCodes((c) => ({ ...c, [p.id]: url }));
    });
  }, [base]);

  return (
    <div className="qrsheet">
      <header>
        <h1>{t('qr.title')}</h1>
        <p className="muted">{t('qr.hint')}</p>
        <a className="btn btn--ghost no-print" href="#/">
          ← {t('qr.back')}
        </a>
      </header>
      <div className="qrsheet__grid">
        {PLACES.filter((p) => p.unlockCode).map((p) => (
          <figure key={p.id}>
            {codes[p.id] && <img src={codes[p.id]} alt="" />}
            <figcaption>
              <strong>{tl(p.name, lang)}</strong>
              <code>{p.unlockCode}</code>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
