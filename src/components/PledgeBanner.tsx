import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { acceptPledge, usePassport } from '../lib/passport';

const LATER_KEY = 'road.pledgeLater';

/**
 * The nature promise, shown like a cookie banner until it is accepted.
 * "Not now" hides it for this visit; outdoor stamps still ask for it in the check-in dialog.
 */
export function PledgeBanner() {
  const { t } = useTranslation();
  const pass = usePassport();
  const [ticked, setTicked] = useState(false);
  const [later, setLater] = useState(() => {
    try {
      return sessionStorage.getItem(LATER_KEY) === '1';
    } catch {
      return false;
    }
  });

  if (pass.pledgedAt || later) return null;

  const hide = () => {
    try {
      sessionStorage.setItem(LATER_KEY, '1');
    } catch {
      /* ignore */
    }
    setLater(true);
  };

  return (
    <section className="pledge-banner" aria-label={t('pledge.title')}>
      <strong className="pledge-banner__title">{t('pledge.title')}</strong>
      <p>{t('pledge.body')}</p>
      <p className="muted">{t('pledge.fines')}</p>
      <label className="pledge__check">
        <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} />
        {t('pledge.agree')}
      </label>
      <div className="pledge-banner__actions">
        <button className="btn btn--text" onClick={hide}>
          {t('pledge.later')}
        </button>
        <button className="btn btn--primary" onClick={acceptPledge} disabled={!ticked}>
          {t('pledge.accept')}
        </button>
      </div>
    </section>
  );
}
