import { useTranslation } from 'react-i18next';
import { tl, type Place } from '../data/places';
import { toursWithPlace } from '../data/tours';
import { mapSearchUrl, partnersFor, searchKinds } from '../data/nearby';
import { panoramaFor } from '../lib/panorama';
import type { Stamp } from '../lib/passport';
import { Icon } from './Icons';

interface Props {
  place: Place;
  stamp?: Stamp;
  /** the traveller opened this place's 360° view online */
  explored: boolean;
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

export function PlacePanel({ place, stamp, explored, viewable, onClose, onOpen360, onUnlockOptions, onCheckIn, onViewTour }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const locked = place.access === 'locked';
  const virtualOnly = locked && viewable && !stamp;
  const tours = toursWithPlace(place.id);
  // 2GIS covers Kyrgyz cities in detail (popular locally); Google Maps as the familiar fallback for foreigners
  const twoGis = `https://2gis.kg/directions/points/%7C${place.lng}%2C${place.lat}`;
  const google = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;

  return (
    <aside className="panel" aria-label={tl(place.name, lang)}>
      <div className={`panel__hero ${viewable ? '' : 'panel__hero--locked'}`}>
        <img src={panoramaFor(place, 1024)} alt="" />
        {place.commons && viewable && (
          <span className="panel__credit">{t('place.photoBy', { author: place.commons.author, license: place.commons.license })}</span>
        )}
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
          {explored && <span className="tag tag--explored">✓ {t('place.exploredOnline')}</span>}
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
        {viewable && !explored && <p className="panel__hint">👁 {t('place.exploreHint')}</p>}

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
        </div>

        <div className="directions">
          <span className="eyebrow">{t('place.directions')}</span>
          <a className="btn btn--ghost btn--sm btn--2gis" href={twoGis} target="_blank" rel="noreferrer">
            2GIS ↗
          </a>
          <a className="btn btn--ghost btn--sm" href={google} target="_blank" rel="noreferrer">
            Google Maps ↗
          </a>
        </div>

        <div className="nearby">
          <div className="eyebrow">{t('nearby.title')}</div>
          {partnersFor(place.id).map((x) => (
            <div key={x.kind} className="nearby__card">
              <div className="nearby__top">
                <strong>{tl(x.name, lang)}</strong>
                <span className="tag tag--featured">{t('nearby.featured')}</span>
                <span className="tag tag--sample">{t('operators.sample')}</span>
              </div>
              <p>{tl(x.note, lang)}</p>
              <small className="muted">{t('nearby.direct')}</small>
            </div>
          ))}
          <div className="chips">
            {searchKinds(place).map((k) => (
              <a key={k} className="chip" href={mapSearchUrl(place, k)} target="_blank" rel="noreferrer">
                {t(`nearby.kind.${k}`)} ↗
              </a>
            ))}
          </div>
          <small className="muted">{t('nearby.hint')}</small>
        </div>
      </div>
    </aside>
  );
}
