import { useTranslation } from 'react-i18next';
import { tl, type Place } from '../data/places';
import { panoramaFor } from '../lib/panorama';
import type { Stamp } from '../lib/passport';
import { Icon } from './Icons';

interface Props {
  place: Place;
  stamp?: Stamp;
  onClose: () => void;
  onOpen360: () => void;
  onUnlock: () => void;
}

export function PlacePanel({ place, stamp, onClose, onOpen360, onUnlock }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const locked = place.access === 'locked' && !stamp;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;

  return (
    <aside className="panel" aria-label={tl(place.name, lang)}>
      <div className={`panel__hero ${locked ? 'panel__hero--locked' : ''}`}>
        <img src={panoramaFor(place, 1024)} alt="" />
        {locked ? (
          <div className="panel__lock">
            <Icon name="lock" size={34} />
            <span>{t('place.lockedTitle')}</span>
          </div>
        ) : (
          <button className="panel__play" onClick={onOpen360}>
            <span className="panel__play360">360°</span>
            {t('place.enter360')}
          </button>
        )}
        <button className="panel__close" onClick={onClose} aria-label={t('place.close')}>
          ✕
        </button>
      </div>

      <div className="panel__body">
        <div className="panel__tags">
          <span className={`tag tag--${place.access}`}>
            <Icon name={place.access === 'locked' ? 'lock' : place.category} size={13} />
            {t(`categories.${place.category}`)}
          </span>
          {stamp && <span className="tag tag--stamp">★ {t('place.stamped')}</span>}
        </div>
        <h2 className="panel__title">{tl(place.name, lang)}</h2>
        <p className="panel__desc">{tl(place.description, lang)}</p>

        <dl className="facts">
          <div>
            <dt>{t('place.region')}</dt>
            <dd>{tl(place.region, lang)}</dd>
          </div>
          <div>
            <dt>{t('place.bestSeason')}</dt>
            <dd>{tl(place.season, lang)}</dd>
          </div>
        </dl>

        {locked && <p className="panel__lockedText">{t('place.lockedBody')}</p>}

        {place.insider && stamp && (
          <div className="insider">
            <div className="eyebrow">{t('place.insider')}</div>
            <p>{tl(place.insider, lang)}</p>
          </div>
        )}

        <div className="panel__actions">
          {!stamp && (
            <button className="btn btn--primary" onClick={onUnlock}>
              {place.access === 'locked' ? t('place.unlock') : t('place.checkin')}
            </button>
          )}
          <a className="btn btn--ghost" href={directions} target="_blank" rel="noreferrer">
            {t('place.directions')} ↗
          </a>
        </div>
      </div>
    </aside>
  );
}
