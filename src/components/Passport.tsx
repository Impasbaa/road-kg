import { useTranslation } from 'react-i18next';
import { PLACES, tl } from '../data/places';
import { badgesFor, resetPassport, usePassport } from '../lib/passport';
import { Icon } from './Icons';

export function Passport({ onClose, onPick }: { onClose: () => void; onPick: (id: string) => void }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const pass = usePassport();
  const count = Object.keys(pass.stamps).length;
  const badges = badgesFor(pass);
  const dateFmt = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric' });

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

        <div className="stamps">
          {PLACES.map((p) => {
            const s = pass.stamps[p.id];
            return (
              <button key={p.id} className={`stamp ${s ? 'is-on' : ''}`} onClick={() => onPick(p.id)} title={tl(p.name, lang)}>
                <span className="stamp__ring">
                  <Icon name={p.access === 'locked' && !s ? 'lock' : p.category} size={22} />
                </span>
                <span className="stamp__name">{tl(p.name, lang)}</span>
                {s && (
                  <span className="stamp__date">
                    {dateFmt.format(new Date(s.at))} · {t(`passport.method_${s.method}`)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {count === 0 && <p className="muted center">{t('passport.empty')}</p>}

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

        <button className="btn btn--text" onClick={resetPassport}>
          {t('passport.reset')}
        </button>
      </div>
    </div>
  );
}
