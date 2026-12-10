import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { tl } from '../data/places';
import { operatorById, type Operator } from '../data/operators';
import { toursByOperator, type Tour } from '../data/tours';
import { addReview, reviewRights, usePassport, type PassportState } from '../lib/passport';

/** Average of the operator's sample reviews plus this traveller's own stamp-verified ones */
export function operatorRating(op: Operator, s: PassportState) {
  const own = toursByOperator(op.id)
    .map((x) => s.reviews[x.id])
    .filter(Boolean);
  const stars = [...op.reviews.map((r) => r.stars), ...own.map((r) => r.stars)];
  const avg = stars.length ? stars.reduce((a, b) => a + b, 0) / stars.length : 0;
  return { avg, count: stars.length };
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const full = Math.round(value);
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value.toFixed(1)} / 5`}>
      {'★★★★★'.slice(0, full)}
      <span className="stars__off">{'★★★★★'.slice(full)}</span>
    </span>
  );
}

/** One line for tour cards: operator name and rating */
export function OperatorLine({ tour }: { tour: Tour }) {
  const { t } = useTranslation();
  const pass = usePassport();
  const op = operatorById(tour.operatorId);
  if (!op) return null;
  const r = operatorRating(op, pass);
  return (
    <small className="op-line">
      {op.name}
      {op.sample && <span className="tag tag--sample">{t('operators.sample')}</span>}
      <Stars value={r.avg} size={12} /> {r.avg.toFixed(1)} ({r.count})
    </small>
  );
}

/** Tour detail: who runs it, where you sleep, reviews, and the stamp-verified review form */
export function OperatorBlock({ tour }: { tour: Tour }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const pass = usePassport();
  const op = operatorById(tour.operatorId);
  const [stars, setStars] = useState(5);
  const [text, setText] = useState('');
  if (!op) return null;
  const r = operatorRating(op, pass);
  const rights = reviewRights(pass, tour);
  const mine = pass.reviews[tour.id];
  const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(lang);

  return (
    <div className="op">
      <div className="eyebrow">{t('operators.runBy')}</div>
      <div className="op__card">
        <div className="op__top">
          <strong>{op.name}</strong>
          {op.sample && <span className="tag tag--sample">{t('operators.sample')}</span>}
        </div>
        <div className="op__score">
          <Stars value={r.avg} size={16} /> <strong>{r.avg.toFixed(1)}</strong>
          <span className="muted">· {t('operators.reviews', { count: r.count })}</span>
        </div>
        <small className="muted">
          {tl(op.base, lang)} · {t('operators.since', { year: op.since })} · {op.languages}
        </small>
        <p>{tl(op.about, lang)}</p>
      </div>

      <div className="op__stay">
        <div className="eyebrow">{t('operators.stay')}</div>
        <p>{tl(tour.stay, lang)}</p>
        <small className="muted">{t('operators.stayNote')}</small>
      </div>

      <div className="eyebrow">{t('operators.reviewsTitle')}</div>
      <p className="op__rule">✓ {t('operators.rule')}</p>

      <ul className="reviews">
        {mine && (
          <li className="review review--mine">
            <div className="review__top">
              <Stars value={mine.stars} />
              <span className="tag tag--stamp">✓ {t('operators.verified')}</span>
            </div>
            {mine.text && <p>{mine.text}</p>}
            <small className="muted">
              {t('operators.you')} · {fmtDate(mine.at)}
            </small>
          </li>
        )}
        {op.reviews.map((rv, i) => (
          <li key={i} className="review">
            <div className="review__top">
              <Stars value={rv.stars} />
              {op.sample && <span className="tag tag--sample">{t('operators.sampleReview')}</span>}
            </div>
            <p>{tl(rv.text, lang)}</p>
            <small className="muted">{rv.author}</small>
          </li>
        ))}
      </ul>

      {!mine &&
        (rights.ok ? (
          <form
            className="review-form"
            onSubmit={(e) => {
              e.preventDefault();
              addReview(tour.id, stars, text);
            }}
          >
            <strong>{t('operators.write')}</strong>
            <div className="review-form__stars" role="radiogroup" aria-label={t('operators.yourStars')}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={stars === n}
                  aria-label={`${n}`}
                  className={n <= stars ? 'is-on' : ''}
                  onClick={() => setStars(n)}
                >
                  ★
                </button>
              ))}
            </div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} rows={3} placeholder={t('operators.placeholder')} />
            <button className="btn btn--primary" type="submit">
              {t('operators.submit')}
            </button>
          </form>
        ) : (
          <div className="review-gate">
            <strong>{t('operators.gateTitle')}</strong>
            <span className={rights.booked ? 'is-done' : ''}>
              {rights.booked ? '✓' : '○'} {t('operators.gateBooked')}
            </span>
            <span className={rights.stamped ? 'is-done' : ''}>
              {rights.stamped ? '✓' : '○'} {t('operators.gateStamped')}
            </span>
          </div>
        ))}
    </div>
  );
}
