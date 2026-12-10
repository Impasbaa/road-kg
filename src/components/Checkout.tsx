import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { placeById, tl } from '../data/places';
import { EXPLORER_DISCOUNT, FRIEND_DISCOUNT, VIRTUAL_PASS_USD, tourById } from '../data/tours';
import { fmtUsd } from '../lib/money';
import { EXPLORER_GOAL, addBooking, addVirtualPass, hasFriendDiscount, isExplorer, usePassport, type Booking } from '../lib/passport';

export type CheckoutItem = { kind: 'pass'; placeId: string } | { kind: 'tour'; tourId: string };

/**
 * Demo checkout. No card details are collected and nothing is charged.
 * In production this step hands off to a payment provider's own hosted page.
 */
export function Checkout({ item, onClose, onDone }: { item: CheckoutItem; onClose: () => void; onDone: () => void }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const pass = usePassport();
  const [stage, setStage] = useState<'review' | 'paying' | 'done'>('review');
  const [booking, setBooking] = useState<Booking | null>(null);

  const place = item.kind === 'pass' ? placeById(item.placeId) : undefined;
  const tour = item.kind === 'tour' ? tourById(item.tourId) : undefined;
  const subtotal = item.kind === 'pass' ? VIRTUAL_PASS_USD : (tour?.priceUsd ?? 0);
  const discount = item.kind === 'tour' && isExplorer(pass) ? Math.round(subtotal * EXPLORER_DISCOUNT) : 0;
  const friendDiscount = item.kind === 'tour' && hasFriendDiscount(pass) ? Math.round(subtotal * FRIEND_DISCOUNT) : 0;
  const total = subtotal - discount - friendDiscount;
  const label = place ? t('checkout.pass', { name: tl(place.name, lang) }) : tour ? t('checkout.tour', { name: tl(tour.name, lang) }) : '';

  const pay = () => {
    setStage('paying');
    window.setTimeout(() => {
      if (item.kind === 'pass') addVirtualPass(item.placeId);
      else setBooking(addBooking(item.tourId, total));
      setStage('done');
    }, 1400);
  };

  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={stage === 'paying' ? undefined : onClose}>
      <div className="modal__card checkout" onClick={(e) => e.stopPropagation()}>
        {stage !== 'done' ? (
          <>
            <div className="modal__head">
              <div>
                <div className="eyebrow">{t('checkout.title')}</div>
                <h3>{label}</h3>
              </div>
              <button className="icon-btn" onClick={onClose} disabled={stage === 'paying'} aria-label={t('place.close')}>
                ✕
              </button>
            </div>

            {tour && (
              <p className="muted checkout__meta">
                {t('tours.days', { count: tour.days })} · {t('tours.places', { count: tour.placeIds.length })} · {tl(tour.season, lang)}
              </p>
            )}

            <dl className="bill">
              <div>
                <dt>{t('checkout.subtotal')}</dt>
                <dd>{fmtUsd(subtotal, lang)}</dd>
              </div>
              {discount > 0 && (
                <div className="bill__discount">
                  <dt>{t('checkout.discount', { pct: EXPLORER_DISCOUNT * 100 })}</dt>
                  <dd>−{fmtUsd(discount, lang)}</dd>
                </div>
              )}
              {friendDiscount > 0 && (
                <div className="bill__discount">
                  <dt>{t('invite.discount', { pct: FRIEND_DISCOUNT * 100 })}</dt>
                  <dd>−{fmtUsd(friendDiscount, lang)}</dd>
                </div>
              )}
              <div className="bill__total">
                <dt>{t('checkout.total')}</dt>
                <dd>{fmtUsd(total, lang)}</dd>
              </div>
            </dl>

            {item.kind === 'tour' && !isExplorer(pass) && (
              <p className="checkout__tip">{t('checkout.hintExplorer', { n: EXPLORER_GOAL - pass.viewed.length, pct: EXPLORER_DISCOUNT * 100 })}</p>
            )}

            <button className="btn btn--primary btn--block" onClick={pay} disabled={stage === 'paying'}>
              {stage === 'paying' ? t('checkout.processing') : t('checkout.pay', { total: fmtUsd(total, lang) })}
            </button>
            <p className="checkout__demo">{t('checkout.demo')}</p>
          </>
        ) : (
          <div className="checkout__done">
            <div className="checkout__check" aria-hidden>
              ✓
            </div>
            <h3>{item.kind === 'pass' ? t('checkout.successPass') : t('checkout.successTour')}</h3>
            {booking && (
              <>
                <p className="checkout__ref">{t('checkout.ref', { ref: booking.ref })}</p>
                <p className="muted">{t('checkout.successTourHint')}</p>
              </>
            )}
            <button className="btn btn--primary btn--block" onClick={onDone}>
              {item.kind === 'pass' ? t('place.enter360') : t('checkout.close')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
