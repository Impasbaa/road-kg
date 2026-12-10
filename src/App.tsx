import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from './i18n';
import { PLACES, placeByCode, placeById, tl } from './data/places';
import { EXPLORER_DISCOUNT, FRIEND_DISCOUNT, tourById } from './data/tours';
import { EXPLORER_GOAL, acceptInvite, addStamp, canView, isExplorer, joinCleanup, markViewed, usePassport, type StampMethod } from './lib/passport';
import { initDemoMode, isDemoMode } from './lib/geo';
import { MapView } from './components/MapView';
import { PlacePanel } from './components/PlacePanel';
import { PanoramaViewer } from './components/PanoramaViewer';
import { UnlockModal } from './components/UnlockModal';
import { PledgeBanner } from './components/PledgeBanner';
import { FloatingHelp } from './components/FloatingHelp';
import { UnlockChoice } from './components/UnlockChoice';
import { Checkout, type CheckoutItem } from './components/Checkout';
import { ToursPanel } from './components/ToursPanel';
import { Passport } from './components/Passport';
import { QrSheet } from './components/QrSheet';
import { Icon } from './components/Icons';

type Filter = 'all' | 'open' | 'locked';
initDemoMode();

export default function App() {
  const [route, setRoute] = useState(location.hash);
  useEffect(() => {
    const on = () => setRoute(location.hash);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route === '#/qr' ? <QrSheet /> : <Explorer />;
}

function Explorer() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const pass = usePassport();
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [panoOpen, setPanoOpen] = useState(false);
  const [checkInOpen, setCheckInOpen] = useState(false);
  const [choiceOpen, setChoiceOpen] = useState(false);
  const [checkout, setCheckout] = useState<CheckoutItem | null>(null);
  const [toursOpen, setToursOpen] = useState(false);
  const [tourFocus, setTourFocus] = useState<string | null>(null);
  const [passportOpen, setPassportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  /** Explorer badge just earned; the celebration shows once the 360° view is closed */
  const [celebrate, setCelebrate] = useState(false);
  const demo = isDemoMode();

  const places = useMemo(() => PLACES.filter((p) => filter === 'all' || p.access === filter), [filter]);
  const selected = selectedId ? placeById(selectedId) : undefined;
  const focusedTour = toursOpen && tourFocus ? tourById(tourFocus) : undefined;
  const route = useMemo(
    () =>
      focusedTour
        ? focusedTour.placeIds.map((id) => placeById(id)).filter((p) => p !== undefined).map((p) => [p.lng, p.lat] as [number, number])
        : null,
    [focusedTour],
  );

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(null), 4200);
  }, []);

  const selectPlace = (id: string | null) => {
    setToursOpen(false);
    setSelectedId(id);
  };

  const openTours = (tourId: string | null) => {
    setChoiceOpen(false);
    setSelectedId(null);
    setTourFocus(tourId);
    setToursOpen(true);
  };

  const stamp = useCallback(
    (id: string, method: StampMethod) => {
      const p = placeById(id);
      if (!p) return;
      addStamp(id, method);
      setCheckInOpen(false);
      setChoiceOpen(false);
      setToursOpen(false);
      setSelectedId(id);
      showToast(t(p.access === 'locked' ? 'toast.unlocked' : 'toast.checkedIn', { name: tl(p.name, lang) }));
    },
    [lang, showToast, t],
  );

  // QR links:
  //  ?unlock=CODE  → venue QR at the entrance: the traveller is there, so the place unlocks with a stamp
  //  ?offer=ID     → promo QR on posters/ads abroad: show the "pay to see it or come to Kyrgyzstan" choice
  //  ?cleanup=CODE → shown by the organizer at the end of a clean-up day: Clean Trail badge
  //  ?ref=CODE     → a friend's invite link: extra discount on the first tour
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const ref = params.get('ref');
    const refResult = ref ? acceptInvite(ref) : null;
    const code = params.get('unlock');
    const offer = params.get('offer');
    const cleanup = params.get('cleanup');
    if (code) {
      const p = placeByCode(code);
      if (p) stamp(p.id, 'qr');
      else showToast(t('toast.unknownCode'));
    } else if (cleanup) {
      const result = joinCleanup(cleanup);
      showToast(t(`toast.cleanup_${result}`));
      if (result !== 'unknown') setPassportOpen(true);
    } else if (offer && placeById(offer)) {
      setSelectedId(offer);
      setChoiceOpen(true);
    } else if (refResult) {
      showToast(t(`invite.toast_${refResult}`, { pct: FRIEND_DISCOUNT * 100 }));
    }
    params.delete('unlock');
    params.delete('offer');
    params.delete('cleanup');
    params.delete('ref');
    const qs = params.toString();
    history.replaceState(null, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open360 = () => {
    if (!selected) return;
    if (markViewed(selected.id)) setCelebrate(true);
    setPanoOpen(true);
  };

  const finishCheckout = () => {
    const item = checkout;
    setCheckout(null);
    if (item?.kind === 'pass') {
      setChoiceOpen(false);
      setSelectedId(item.placeId);
      if (markViewed(item.placeId)) setCelebrate(true);
      setPanoOpen(true);
    }
  };

  const stampCount = Object.keys(pass.stamps).length;
  const explored = Math.min(pass.viewed.length, EXPLORER_GOAL);
  const explorer = isExplorer(pass);
  const explorerHint = explorer
    ? t('progress.doneHint', { pct: EXPLORER_DISCOUNT * 100 })
    : t('checkout.hintExplorer', { n: EXPLORER_GOAL - explored, pct: EXPLORER_DISCOUNT * 100 });

  return (
    <div className="app">
      <MapView places={places} selectedId={selectedId} stamped={pass.stamps} onSelect={selectPlace} route={route} />

      <header className="topbar">
        <div className="brand" onClick={() => selectPlace(null)} role="button" tabIndex={0}>
          <span className="brand__sun" aria-hidden />
          <span>
            <strong>{t('app.name')}</strong>
            <small>{t('app.tagline')}</small>
          </span>
        </div>

        <div className="seg seg--glass" role="tablist">
          {(['all', 'open', 'locked'] as Filter[]).map((f) => (
            <button key={f} role="tab" aria-selected={filter === f} className={`seg__btn ${filter === f ? 'is-on' : ''}`} onClick={() => setFilter(f)}>
              {f === 'locked' && <Icon name="lock" size={13} />} {t(`filters.${f}`)}
            </button>
          ))}
        </div>

        <div className="topbar__right">
          {demo && <span className="demo-pill">{t('app.demo')}</span>}
          <select className="lang" value={lang} onChange={(e) => i18n.changeLanguage(e.target.value)} aria-label={t('nav.language')}>
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
          <button className={`btn btn--glass ${toursOpen ? 'is-on' : ''}`} onClick={() => (toursOpen ? setToursOpen(false) : openTours(null))}>
            {t('nav.tours')}
            {pass.bookings.length > 0 && <span className="count">{pass.bookings.length}</span>}
          </button>
          <button
            className={`progress-pill ${explorer ? 'is-done' : ''}`}
            onClick={() => setPassportOpen(true)}
            title={explorerHint}
            aria-label={`${t('badges.explorer.name')} ${explored}/${EXPLORER_GOAL}. ${explorerHint}`}
          >
            <span className="progress-pill__label">
              👁{' '}
              <span className="progress-pill__long">
                {explorer ? t('progress.done', { pct: EXPLORER_DISCOUNT * 100 }) : t('progress.label', { n: explored, goal: EXPLORER_GOAL })}
              </span>
              <span className="progress-pill__short">{explorer ? `−${EXPLORER_DISCOUNT * 100}%` : `${explored}/${EXPLORER_GOAL}`}</span>
            </span>
            <span className="progress-pill__bar" aria-hidden>
              <i style={{ width: `${(explored / EXPLORER_GOAL) * 100}%` }} />
            </span>
          </button>
          <button className="btn btn--passport" onClick={() => setPassportOpen(true)} title={t('progress.stampsHint')}>
            ★ <span className="passport-label">{t('nav.passport')}</span> <span className="count">{stampCount}</span>
          </button>
        </div>
      </header>

      <nav className="list" aria-label={t('nav.places')}>
        {places.map((p) => {
          const s = pass.stamps[p.id];
          const open = canView(pass, p);
          return (
            <button key={p.id} className={`list__item ${selectedId === p.id ? 'is-on' : ''} ${p.access === 'locked' ? 'is-locked' : ''}`} onClick={() => selectPlace(p.id)}>
              <span className="list__icon">
                <Icon name={p.access === 'locked' && !open ? 'lock' : p.category} size={16} />
              </span>
              <span className="list__text">
                <strong>{tl(p.name, lang)}</strong>
                <small>{tl(p.region, lang)}</small>
              </span>
              {s ? (
                <span className="list__star" title={t('place.stamped')}>★</span>
              ) : pass.viewed.includes(p.id) ? (
                <span className="list__seen" title={t('place.exploredOnline')}>✓</span>
              ) : open && p.access === 'locked' ? (
                <span className="list__star">◎</span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {selected && !toursOpen && (
        <PlacePanel
          key={selected.id}
          place={selected}
          stamp={pass.stamps[selected.id]}
          explored={pass.viewed.includes(selected.id)}
          viewable={canView(pass, selected)}
          onClose={() => setSelectedId(null)}
          onOpen360={open360}
          onUnlockOptions={() => setChoiceOpen(true)}
          onCheckIn={() => setCheckInOpen(true)}
          onViewTour={(id) => openTours(id)}
        />
      )}

      {toursOpen && (
        <ToursPanel
          focusId={tourFocus}
          onFocus={setTourFocus}
          onClose={() => setToursOpen(false)}
          onBook={(tourId) => setCheckout({ kind: 'tour', tourId })}
          onPickPlace={(id) => selectPlace(id)}
        />
      )}

      {panoOpen && selected && <PanoramaViewer place={selected} onClose={() => setPanoOpen(false)} />}
      {choiceOpen && selected && (
        <UnlockChoice
          place={selected}
          onClose={() => setChoiceOpen(false)}
          onBuyPass={() => setCheckout({ kind: 'pass', placeId: selected.id })}
          onViewTour={(id) => openTours(id)}
          onScanHere={() => {
            setChoiceOpen(false);
            setCheckInOpen(true);
          }}
        />
      )}
      {checkout && <Checkout item={checkout} onClose={() => setCheckout(null)} onDone={finishCheckout} />}
      {checkInOpen && selected && <UnlockModal place={selected} onClose={() => setCheckInOpen(false)} onSuccess={stamp} />}
      {passportOpen && (
        <Passport
          onClose={() => setPassportOpen(false)}
          onPick={(id) => {
            setPassportOpen(false);
            setFilter('all');
            selectPlace(id);
          }}
          onPickTour={(id) => {
            setPassportOpen(false);
            openTours(id);
          }}
        />
      )}
      {celebrate && !panoOpen && (
        <div className="modal" role="dialog" aria-modal="true" onClick={() => setCelebrate(false)}>
          <div className="modal__card celebrate" onClick={(e) => e.stopPropagation()}>
            <div className="celebrate__badge" aria-hidden>
              ★
            </div>
            <h3>{t('celebrate.title')}</h3>
            <p className="muted">{t('celebrate.body', { n: EXPLORER_GOAL, pct: EXPLORER_DISCOUNT * 100 })}</p>
            <button
              className="btn btn--primary btn--block"
              onClick={() => {
                setCelebrate(false);
                openTours(null);
              }}
            >
              {t('celebrate.tours')}
            </button>
            <button className="btn btn--text" onClick={() => setCelebrate(false)}>
              {t('celebrate.later')}
            </button>
          </div>
        </div>
      )}
      <FloatingHelp shifted={Boolean(selected) || toursOpen} onPickPlace={selectPlace} onOpenTours={openTours} />
      <PledgeBanner />
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
