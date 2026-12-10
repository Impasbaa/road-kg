import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PLACES, tl } from '../data/places';
import { tourById } from '../data/tours';
import { fmtUsd } from '../lib/money';
import { badgesFor, joinCleanup, resetPassport, usePassport } from '../lib/passport';
import { isDoubleStampTime } from '../lib/campaign';
import { Icon } from './Icons';
import { InviteBox, ShareCard } from './ShareCard';

interface Props {
  onClose: () => void;
  onPick: (id: string) => void;
  onPickTour: (id: string) => void;
}

export function Passport({ onClose, onPick, onPickTour }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const pass = usePassport();
  const count = Object.keys(pass.stamps).length;
  const badges = badgesFor(pass);
  const dateFmt = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' });
  const [cleanupCode, setCleanupCode] = useState('');
  const [cleanupMsg, setCleanupMsg] = useState<string | null>(null);
  const doubleNow = isDoubleStampTime();

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal__card passport" onClick={(e) => e.stopPropagation()}>
        <div className="passport__cover">
          <div>
            <div className="eyebrow">{t('app.tagline')}</div>
            <h3>{t('passport.title')}</h3>
            <p>{t('passport.subtitle')}</p>
          </div>
          <div className="passport__sun" aria-hidden />
          <button className="icon-btn" onClick={onClose} aria-label={t('place.close')}>
            ✕
          </button>
        </div>

        <div className="passport__stats">
          <strong>{t('passport.stamps', { count, total: PLACES.length })}</strong>
          <span className="muted">{t('passport.viewed', { count: pass.viewed.length })}</span>
        </div>
        <p className={`campaign ${doubleNow ? 'is-on' : ''}`}>
          <strong>×2</strong> {t(doubleNow ? 'campaign.active' : 'campaign.info', { months: t('campaign.months') })}
        </p>

        <div className="stamps">
          {PLACES.map((p) => {
            const s = pass.stamps[p.id];
            const virtual = !s && pass.virtualPasses.includes(p.id);
            return (
              <button key={p.id} className={`stamp ${s ? 'is-on' : ''} ${virtual ? 'is-virtual' : ''}`} onClick={() => onPick(p.id)} title={tl(p.name, lang)}>
                <span className="stamp__ring">
                  <Icon name={p.access === 'locked' && !s && !virtual ? 'lock' : p.category} size={22} />
                </span>
                <span className="stamp__name">{tl(p.name, lang)}</span>
                {s && (
                  <span className="stamp__date">
                    {dateFmt.format(new Date(s.at))} · {t(`passport.method_${s.method}`)}
                    {s.double && ' · ×2'}
                  </span>
                )}
                {virtual && <span className="stamp__date">{t('passport.seenOnline')}</span>}
              </button>
            );
          })}
        </div>
        {count === 0 && <p className="muted center">{t('passport.empty')}</p>}

        <h4 className="passport__h">{t('passport.trips')}</h4>
        {pass.bookings.length === 0 ? (
          <p className="muted">{t('passport.noTrips')}</p>
        ) : (
          <div className="trips">
            {pass.bookings.map((b) => {
              const tour = tourById(b.tourId);
              if (!tour) return null;
              const done = tour.placeIds.filter((id) => pass.stamps[id]).length;
              return (
                <button key={b.ref} className="trip" onClick={() => onPickTour(tour.id)}>
                  <span>
                    <strong>{tl(tour.name, lang)}</strong>
                    <small className="muted">
                      {b.ref} · {fmtUsd(b.paidUsd, lang)}
                    </small>
                  </span>
                  <span className="trip__progress">{t('passport.tripProgress', { done, total: tour.placeIds.length })}</span>
                </button>
              );
            })}
          </div>
        )}

        <h4 className="passport__h">{t('passport.badges')}</h4>
        <div className="badges">
          {badges.map((b) => (
            <div key={b.id} className={`badge ${b.earned ? 'is-on' : ''}`}>
              <strong>{t(`badges.${b.id}.name`)}</strong>
              <span>{t(`badges.${b.id}.desc`)}</span>
              <div className="badge__bar">
                <i style={{ width: `${(b.progress[0] / b.progress[1]) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>

        <h4 className="passport__h">{t('passport.cleanupTitle')}</h4>
        <p className="cleanup-hint">{t('passport.cleanupHint')}</p>
        <p className="cleanup-hint cleanup-hint--demo">{t('passport.cleanupDemo', { code: 'CLEAN-ALAARCHA' })}</p>
        <form
          className="code-form cleanup-form"
          onSubmit={(e) => {
            e.preventDefault();
            const result = joinCleanup(cleanupCode);
            setCleanupMsg(t(`toast.cleanup_${result}`));
            if (result !== 'unknown') setCleanupCode('');
          }}
        >
          <input
            value={cleanupCode}
            onChange={(e) => setCleanupCode(e.target.value)}
            placeholder={t('passport.cleanupCode')}
            aria-label={t('passport.cleanupCode')}
            autoCapitalize="characters"
          />
          <button className="btn" type="submit" disabled={!cleanupCode.trim()}>
            {t('passport.cleanupAdd')}
          </button>
        </form>
        {cleanupMsg && <p className="modal__msg">{cleanupMsg}</p>}

        <h4 className="passport__h">{t('share.title')}</h4>
        <ShareCard />

        <h4 className="passport__h">{t('invite.title')}</h4>
        <InviteBox />

        <button className="btn btn--text" onClick={resetPassport}>
          {t('passport.reset')}
        </button>
      </div>
    </div>
  );
}
