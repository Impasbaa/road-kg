import { useEffect, useRef, useState } from 'react';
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

  const shown = !pass.pledgedAt && !later;
  const ref = useRef<HTMLElement>(null);

  // While the bar is up, tell the page its height so the round buttons bottom-right sit above it
  useEffect(() => {
    const el = ref.current;
    if (!shown || !el) return;
    const body = document.body;
    const sync = () => body.style.setProperty('--pledge-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    sync();
    body.dataset.pledge = 'open';
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      ro.disconnect();
      delete body.dataset.pledge;
      body.style.removeProperty('--pledge-h');
    };
  }, [shown]);

  if (!shown) return null;

  const hide = () => {
    try {
      sessionStorage.setItem(LATER_KEY, '1');
    } catch {
      /* ignore */
    }
    setLater(true);
  };

  return (
    <section ref={ref} className="pledge-banner" aria-label={t('pledge.title')}>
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
