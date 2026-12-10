import { useTranslation } from 'react-i18next';
import { placeById, tl } from '../data/places';
import { EXPLORER_DISCOUNT, TOURS, tourById } from '../data/tours';
import { fmtUsd } from '../lib/money';
import { isExplorer, usePassport } from '../lib/passport';
import { Icon } from './Icons';
import { OperatorBlock, OperatorLine } from './Reviews';

interface Props {
  focusId: string | null;
  onFocus: (tourId: string | null) => void;
  onClose: () => void;
  onBook: (tourId: string) => void;
  onPickPlace: (placeId: string) => void;
}

export function ToursPanel({ focusId, onFocus, onClose, onBook, onPickPlace }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const pass = usePassport();
  const explorer = isExplorer(pass);
  const tour = focusId ? tourById(focusId) : undefined;
  const bookedRef = (id: string) => pass.bookings.find((b) => b.tourId === id)?.ref;

  return (
    <aside className="panel tours" aria-label={t('tours.title')}>
      <div className="tours__head">
        {tour ? (
          <button className="btn btn--text tours__back" onClick={() => onFocus(null)}>
            ← {t('tours.back')}
          </button>
        ) : (
          <div>
            <div className="eyebrow">{t('nav.tours')}</div>
            <h2 className="panel__title">{t('tours.title')}</h2>
            <p className="muted tours__sub">{t('tours.subtitle')}</p>
            <p className="tours__demo">{t('operators.demoNote')}</p>
          </div>
        )}
        <button className="icon-btn" onClick={onClose} aria-label={t('place.close')}>
          ✕
        </button>
      </div>

      <div className="panel__body">
        {!tour &&
          TOURS.map((x) => {
            const locked = x.placeIds.filter((id) => placeById(id)?.access === 'locked').length;
            return (
              <button key={x.id} className="tour-card" onClick={() => onFocus(x.id)}>
                <div className="tour-card__top">
                  <strong>{tl(x.name, lang)}</strong>
                  <span className="tour-card__price">{fmtUsd(x.priceUsd, lang)}</span>
                </div>
                <small className="muted">
                  {t('tours.days', { count: x.days })} · {t('tours.places', { count: x.placeIds.length })}
                </small>
                <OperatorLine tour={x} />
                {locked > 0 && (
                  <span className="tag tag--locked">
                    <Icon name="lock" size={12} /> {t('tours.museums', { count: locked })}
                  </span>
                )}
                {bookedRef(x.id) && <span className="tag tag--stamp">✓ {t('tours.booked')}</span>}
              </button>
            );
          })}

        {tour && (
          <>
            <h2 className="panel__title">{tl(tour.name, lang)}</h2>
            <OperatorLine tour={tour} />
            <p className="panel__desc">{tl(tour.summary, lang)}</p>
            <dl className="facts">
              <div>
                <dt>{t('tours.duration')}</dt>
                <dd>{t('tours.days', { count: tour.days })}</dd>
              </div>
              <div>
                <dt>{t('place.bestSeason')}</dt>
                <dd>{tl(tour.season, lang)}</dd>
              </div>
            </dl>

            <div>
              <div className="eyebrow">{t('tours.route')}</div>
              <ol className="route">
                {tour.placeIds.map((id) => {
                  const p = placeById(id);
                  if (!p) return null;
                  return (
                    <li key={id}>
                      <button onClick={() => onPickPlace(id)}>
                        <Icon name={p.access === 'locked' ? 'lock' : p.category} size={14} />
                        {tl(p.name, lang)}
                        {pass.stamps[id] && <span className="list__star">★</span>}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="tours__buy">
              <div>
                <div className="tour-card__price tour-card__price--big">
                  {explorer ? (
                    <>
                      <s>{fmtUsd(tour.priceUsd, lang)}</s> {fmtUsd(tour.priceUsd * (1 - EXPLORER_DISCOUNT), lang)}
                    </>
                  ) : (
                    fmtUsd(tour.priceUsd, lang)
                  )}
                </div>
                <small className="muted">{t('tours.perPerson')}</small>
              </div>
              {bookedRef(tour.id) ? (
                <span className="tag tag--stamp">
                  ✓ {t('tours.booked')} · {bookedRef(tour.id)}
                </span>
              ) : (
                <button className="btn btn--primary" onClick={() => onBook(tour.id)}>
                  {t('tours.book')}
                </button>
              )}
            </div>

            <OperatorBlock key={tour.id} tour={tour} />
          </>
        )}
      </div>
    </aside>
  );
}
