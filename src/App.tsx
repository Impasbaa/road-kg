import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from './i18n';
import { PLACES, placeByCode, placeById, tl } from './data/places';
import { addStamp, markViewed, usePassport, type StampMethod } from './lib/passport';
import { initDemoMode, isDemoMode } from './lib/geo';
import { MapView } from './components/MapView';
import { PlacePanel } from './components/PlacePanel';
import { PanoramaViewer } from './components/PanoramaViewer';
import { UnlockModal } from './components/UnlockModal';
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
  const [unlockOpen, setUnlockOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const demo = isDemoMode();

  const places = useMemo(() => PLACES.filter((p) => filter === 'all' || p.access === filter), [filter]);
  const selected = selectedId ? placeById(selectedId) : undefined;

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(null), 4200);
  }, []);

  const stamp = useCallback(
    (id: string, method: StampMethod) => {
      const p = placeById(id);
      if (!p) return;
      addStamp(id, method);
      setUnlockOpen(false);
      setSelectedId(id);
      showToast(t(p.access === 'locked' ? 'toast.unlocked' : 'toast.checkedIn', { name: tl(p.name, lang) }));
    },
    [lang, showToast, t],
  );

  // Phone camera scanned a venue QR → site opened with ?unlock=CODE
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get('unlock');
    if (!code) return;
    const p = placeByCode(code);
    if (p) stamp(p.id, 'qr');
    else showToast(t('toast.unknownCode'));
    params.delete('unlock');
    const qs = params.toString();
    history.replaceState(null, '', `${location.pathname}${qs ? `?${qs}` : ''}${location.hash}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open360 = () => {
    if (!selected) return;
    markViewed(selected.id);
    setPanoOpen(true);
  };

  const stampCount = Object.keys(pass.stamps).length;

  return (
    <div className="app">
      <MapView places={places} selectedId={selectedId} stamped={pass.stamps} onSelect={setSelectedId} />

      <header className="topbar">
        <div className="brand" onClick={() => setSelectedId(null)} role="button" tabIndex={0}>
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
          <button className="btn btn--passport" onClick={() => setPassportOpen(true)}>
            {t('nav.passport')} <span className="count">{stampCount}</span>
          </button>
        </div>
      </header>

      <nav className="list" aria-label={t('nav.places')}>
        {places.map((p) => {
          const s = pass.stamps[p.id];
          return (
            <button key={p.id} className={`list__item ${selectedId === p.id ? 'is-on' : ''} ${p.access === 'locked' ? 'is-locked' : ''}`} onClick={() => setSelectedId(p.id)}>
              <span className="list__icon">
                <Icon name={p.access === 'locked' && !s ? 'lock' : p.category} size={16} />
              </span>
              <span className="list__text">
                <strong>{tl(p.name, lang)}</strong>
                <small>{tl(p.region, lang)}</small>
              </span>
              {s && <span className="list__star">★</span>}
            </button>
          );
        })}
      </nav>

      {selected && (
        <PlacePanel
          key={selected.id}
          place={selected}
          stamp={pass.stamps[selected.id]}
          onClose={() => setSelectedId(null)}
          onOpen360={open360}
          onUnlock={() => setUnlockOpen(true)}
        />
      )}

      {panoOpen && selected && <PanoramaViewer place={selected} onClose={() => setPanoOpen(false)} />}
      {unlockOpen && selected && <UnlockModal place={selected} onClose={() => setUnlockOpen(false)} onSuccess={stamp} />}
      {passportOpen && (
        <Passport
          onClose={() => setPassportOpen(false)}
          onPick={(id) => {
            setPassportOpen(false);
            setFilter('all');
            setSelectedId(id);
          }}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
