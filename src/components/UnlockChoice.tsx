import { useTranslation } from 'react-i18next';
import { tl, type Place } from '../data/places';
import { EXPLORER_DISCOUNT, VIRTUAL_PASS_USD, toursWithPlace } from '../data/tours';
import { fmtUsd } from '../lib/money';
import { EXPLORER_GOAL, isExplorer, usePassport } from '../lib/passport';
import { Icon } from './Icons';

interface Props {
  place: Place;
  onClose: () => void;
  onBuyPass: () => void;
  onViewTour: (tourId: string) => void;
  onScanHere: () => void;
}

/**
 * The game moment: see a locked place from home for a high price, or come to Kyrgyzstan.
 * The prices are set so that coming in person is clearly the better deal.
 */
export function UnlockChoice({ place, onClose, onBuyPass, onViewTour, onScanHere }: Props) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const pass = usePassport();
  const tours = toursWithPlace(place.id).sort((a, b) => a.priceUsd - b.priceUsd);
  const cheapest = tours[0];
  const explorer = isExplorer(pass);

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal__card choice" onClick={(e) => e.stopPropagation()}>
        <div className="modal__head">
          <div>
            <div className="eyebrow">{t('place.lockedTitle')}</div>
            <h3>{t('choice.title', { name: tl(place.name, lang) })}</h3>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label={t('place.close')}>
            ✕
          </button>
        </div>

        <div className="choice__grid">
          <section className="offer">
            <div className="offer__head">
              <span className="offer__icon">
                <Icon name="lock" size={18} />
              </span>
              <h4>{t('choice.virtualTitle')}</h4>
            </div>
            <div className="offer__price">{fmtUsd(VIRTUAL_PASS_USD, lang)}</div>
            <ul className="offer__list">
              <li className="yes">{t('choice.virtual1')}</li>
              <li className="no">{t('choice.virtual2')}</li>
              <li className="no">{t('choice.virtual3')}</li>
            </ul>
            <button className="btn btn--ghost btn--block" onClick={onBuyPass}>
              {t('choice.buyPass')}
            </button>
          </section>

          <section className="offer offer--best">
            <span className="offer__ribbon">{t('choice.bestValue')}</span>
            <div className="offer__head">
              <span className="offer__icon offer__icon--gold">★</span>
              <h4>{t('choice.visitTitle')}</h4>
            </div>
            {cheapest && <div className="offer__price">{t('choice.from', { price: fmtUsd(cheapest.priceUsd, lang) })}</div>}
            <ul className="offer__list">
              <li className="yes">{t('choice.visit1')}</li>
              <li className="yes">{t('choice.visit2')}</li>
              <li className={explorer ? 'yes' : 'tip'}>
                {explorer ? t('choice.visit3', { pct: EXPLORER_DISCOUNT * 100 }) : t('checkout.hintExplorer', { n: EXPLORER_GOAL - pass.viewed.length, pct: EXPLORER_DISCOUNT * 100 })}
              </li>
            </ul>
            <div className="offer__tours">
              {tours.map((tour) => {
                const passes = tour.placeIds.length;
                return (
                  <button key={tour.id} className="tour-row" onClick={() => onViewTour(tour.id)}>
                    <span>
                      <strong>{tl(tour.name, lang)}</strong>
                      <small>
                        {t('tours.days', { count: tour.days })} · {t('tours.places', { count: passes })}
                      </small>
                    </span>
                    <span className="tour-row__price">{fmtUsd(tour.priceUsd, lang)} →</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <button className="choice__here" onClick={onScanHere}>
          📍 {t('choice.alreadyHere')}
        </button>
      </div>
    </div>
  );
}
