import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useTranslation } from 'react-i18next';
import { isOutdoor, placeByCode, tl, type Place } from '../data/places';
import { codeFromScan, currentPosition, distanceKm, isDemoMode } from '../lib/geo';
import { acceptPledge, usePassport, type StampMethod } from '../lib/passport';

type Tab = 'scan' | 'code' | 'gps';

interface Props {
  place: Place;
  onClose: () => void;
  onSuccess: (placeId: string, method: StampMethod) => void;
}

export function UnlockModal({ place, onClose, onSuccess }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const locked = place.access === 'locked';
  const tabs: Tab[] = locked ? ['scan', 'code'] : ['gps'];
  const [tab, setTab] = useState<Tab>(tabs[0]);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  /** Outdoor places: the stamp needs the nature promise (accepted once, kept in the passport) */
  const outdoor = !locked && isOutdoor(place);
  const pledged = Boolean(usePassport().pledgedAt);
  const needsPledge = outdoor && !pledged;
  const [ticked, setTicked] = useState(false);
  const demo = isDemoMode();

  const tryCode = (raw: string, method: StampMethod) => {
    const match = placeByCode(codeFromScan(raw));
    if (match) onSuccess(match.id, method);
    else setMsg(t('unlock.wrongCode'));
  };
  const tryCodeRef = useRef(tryCode);
  tryCodeRef.current = tryCode;

  // QR scanner lifecycle
  useEffect(() => {
    if (tab !== 'scan') return;
    const qr = new Html5Qrcode('qr-reader', { verbose: false } as never);
    let done = false;
    qr.start(
      { facingMode: 'environment' },
      { fps: 10, qrbox: 220 },
      (text) => {
        if (done) return;
        done = true;
        tryCodeRef.current(text, 'qr');
      },
      () => {},
    ).catch(() => setMsg(t('unlock.cameraError')));
    return () => {
      done = true;
      if (qr.isScanning) qr.stop().then(() => qr.clear()).catch(() => {});
    };
  }, [tab, t]);

  const checkGps = async () => {
    if (needsPledge) acceptPledge();
    setBusy(true);
    setMsg(t('unlock.locating'));
    try {
      if (demo) return onSuccess(place.id, 'demo');
      const pos = await currentPosition();
      const km = distanceKm(pos.coords.latitude, pos.coords.longitude, place.lat, place.lng);
      if (km <= place.radiusKm) onSuccess(place.id, 'gps');
      else setMsg(t('unlock.tooFar', { km: km.toFixed(1), radius: place.radiusKm }));
    } catch {
      setMsg(t('unlock.gpsError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal__card" onClick={(e) => e.stopPropagation()}>
        <div className="modal__head">
          <div>
            <div className="eyebrow">{t('unlock.title')}</div>
            <h3>{tl(place.name, lang)}</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label={t('place.close')}>
            ✕
          </button>
        </div>

        {tabs.length > 1 && (
          <div className="seg">
            {tabs.map((x) => (
              <button
                key={x}
                className={`seg__btn ${tab === x ? 'is-on' : ''}`}
                onClick={() => {
                  setMsg(null);
                  setTab(x);
                }}
              >
                {t(`unlock.${x}`)}
              </button>
            ))}
          </div>
        )}

        {tab === 'scan' && (
          <>
            <p className="muted">{t('unlock.scanHint')}</p>
            <div id="qr-reader" className="qr-reader" />
          </>
        )}

        {tab === 'code' && (
          <form
            className="code-form"
            onSubmit={(e) => {
              e.preventDefault();
              tryCode(code, demo ? 'demo' : 'code');
            }}
          >
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder={t('unlock.codePlaceholder')}
              autoFocus
              autoCapitalize="characters"
            />
            <button className="btn btn--primary" type="submit">
              {t('unlock.submit')}
            </button>
          </form>
        )}

        {tab === 'gps' && (
          <>
            <p className="muted">{t('unlock.gpsHint')}</p>
            {needsPledge && (
              <div className="pledge">
                <strong>{t('unlock.pledgeTitle')}</strong>
                <ul>
                  <li>{t('unlock.rule1')}</li>
                  <li>{t('unlock.rule2')}</li>
                  <li>{t('unlock.rule3')}</li>
                </ul>
                <p className="muted pledge__fines">{t('pledge.fines')}</p>
                <label className="pledge__check">
                  <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} />
                  {t('pledge.agree')}
                </label>
              </div>
            )}
            {outdoor && pledged && <p className="pledge__done">✓ {t('pledge.done')}</p>}
            <button className="btn btn--primary btn--block" onClick={checkGps} disabled={busy || (needsPledge && !ticked)}>
              {t('unlock.check')}
            </button>
          </>
        )}

        {msg && <p className="modal__msg">{msg}</p>}
        {demo && <p className="modal__demo">{t('unlock.demoNote')}</p>}
      </div>
    </div>
  );
}
