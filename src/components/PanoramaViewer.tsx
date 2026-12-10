import { useEffect, useRef } from 'react';
import { Cache, Viewer } from '@photo-sphere-viewer/core';
import '@photo-sphere-viewer/core/index.css';

// The viewer's shared cache can hold a load that a quickly closed viewer aborted (React dev mode mounts twice),
// leaving the next viewer stuck on "Loading". Panoramas are cached by our own code, so turn it off.
Cache.enabled = false;
import { useTranslation } from 'react-i18next';
import { tl, type Place } from '../data/places';
import { commonsPage, panoramaFor } from '../lib/panorama';

export function PanoramaViewer({ place, onClose }: { place: Place; onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current!;
    let viewer: Viewer | null = null;
    let raf = 0;
    let spinning = true;
    const stop = () => (spinning = false);
    // Create on the next tick: React dev mode mounts effects twice, and a viewer destroyed
    // while its panorama is still loading leaves the next one stuck on "Loading".
    const timer = window.setTimeout(() => {
      const el = document.createElement('div');
      el.style.cssText = 'position:absolute;inset:0';
      host.appendChild(el);
      const v = new Viewer({
        container: el,
        panorama: panoramaFor(place),
        caption: tl(place.name, lang),
        navbar: ['zoom', 'move', 'caption', 'fullscreen'],
        defaultZoomLvl: 20,
        mousewheelCtrlKey: false,
      });
      viewer = v;
      // gentle auto-rotation until the user grabs the view
      const spin = () => {
        if (spinning) v.rotate({ yaw: v.getPosition().yaw + 0.0012, pitch: v.getPosition().pitch });
        raf = requestAnimationFrame(spin);
      };
      v.addEventListener('ready', () => (raf = requestAnimationFrame(spin)), { once: true });
    });
    host.addEventListener('pointerdown', stop);
    host.addEventListener('wheel', stop);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      host.removeEventListener('pointerdown', stop);
      host.removeEventListener('wheel', stop);
      viewer?.destroy();
      host.replaceChildren();
    };
  }, [place, lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="pano" role="dialog" aria-modal="true" aria-label={tl(place.name, lang)}>
      <div ref={ref} className="pano__viewer" />
      <div className="pano__top">
        <div>
          <div className="eyebrow">{tl(place.region, lang)}</div>
          <h2 className="pano__title">{tl(place.name, lang)}</h2>
        </div>
        <button className="btn btn--ghost" onClick={onClose}>
          {t('place.close')} ✕
        </button>
      </div>
      {place.commons ? (
        <a className="pano__note pano__credit" href={commonsPage(place.commons)} target="_blank" rel="noreferrer">
          {t('place.photoBy', { author: place.commons.author, license: place.commons.license })} · Wikimedia Commons ↗
        </a>
      ) : (
        !place.panoramaUrl && <div className="pano__note">Preview panorama · replace with a real 360° photo</div>
      )}
    </div>
  );
}
