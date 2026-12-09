import { useTranslation } from 'react-i18next';
import { tl, type Place } from '../data/places';
import { toursWithPlace } from '../data/tours';
import { panoramaFor } from '../lib/panorama';
import type { Stamp } from '../lib/passport';
import { Icon } from './Icons';

interface Props {
  place: Place;
  stamp?: Stamp;
  /** true when the 360° view is available (open place, stamp or virtual pass) */
  viewable: boolean;
  onClose: () => void;
  onOpen360: () => void;
  /** locked place: show the pay-or-visit choice */
  onUnlockOptions: () => void;
  /** on site: QR / GPS check-in */
  onCheckIn: () => void;
  onViewTour: (tourId: string) => void;
}

export function PlacePanel({ place, stamp, viewable, onClose, onOpen360, onUnlockOptions, onCheckIn, onViewTour }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const locked = place.access === 'locked';
  const virtualOnly = locked && viewable && !stamp;
  const tours = toursWithPlace(place.id);
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;

  return (
    <aside className="panel" aria-label={tl(place.name, lang)}>
      <div className={`panel__hero ${viewable ? '' : 'panel__hero--locked'}`}>
        <img src={panoramaFor(place, 1024)} alt="" />
        {viewable ? (
          <button className="panel__play" onClick={onOpen360}>
            <span className="panel__play360">360°</span>
            {t('place.enter360')}
          </button>
        ) : (
          <div className="panel__lock">
            <Icon name="lock" size={34} />
            <span>{t('place.lockedTitle')}</span>
          </div>
        )}
        <button className="panel__close" onClick={onClose} aria-label={t('place.close')}>
          ✕
        </button>
      </div>

      <div className="panel__body">
        <div className="panel__tags">
          <span className={`tag tag--${place.access}`}>
            <Icon name={locked ? 'lock' : place.category} size={13} />
            {t(`categories.${place.category}`)}
          </span>
          {stamp && <span className="tag tag--stamp">★ {t('place.stamped')}</span>}
          {virtualOnly && <span className="tag tag--virtual">◎ {t('place.virtualTag')}</span>}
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

        {locked && !viewable && <p className="panel__lockedText">{t('place.lockedBody')}</p>}
        {virtualOnly && <p className="panel__lockedText">{t('place.virtualNote')}</p>}

        {place.insider && stamp && (
          <div className="insider">
            <div className="eyebrow">{t('place.insider')}</div>
            <p>{tl(place.insider, lang)}</p>
          </div>
        )}

        {tours.length > 0 && (
          <div>
            <div className="eyebrow">{t('place.inTours')}</div>
            <div className="chips">
              {tours.map((x) => (
                <button key={x.id} className="chip" onClick={() => onViewTour(x.id)}>
                  {tl(x.name, lang)} →
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="panel__actions">
          {locked && !viewable && (
            <button className="btn btn--primary" onClick={onUnlockOptions}>
              {t('place.unlockOptions')}
            </button>
          )}
          {!stamp && (
            <button className={`btn ${locked && !viewable ? 'btn--ghost' : 'btn--primary'}`} onClick={onCheckIn}>
              {locked ? t('place.scanHere') : t('place.checkin')}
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
