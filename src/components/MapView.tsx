import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { StyleSpecification } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre finds its worker relative to its own file, which Vite's bundling moves; point it at the worker explicitly.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
maplibregl.setWorkerUrl(workerUrl);
import { createRoot, type Root } from 'react-dom/client';
import { useTranslation } from 'react-i18next';
import { tl, type Place } from '../data/places';
import { Icon } from './Icons';

const OVERVIEW = { center: [74.9, 41.35] as [number, number], zoom: 6.1, pitch: 35, bearing: 0 };

const style: StyleSpecification = {
  version: 8,
  projection: { type: 'globe' },
  sources: {
    satellite: {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 18,
      attribution: 'Imagery © Esri, Maxar, Earthstar Geographics',
    },
    labels: {
      type: 'raster',
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 18,
    },
    terrain: {
      type: 'raster-dem',
      tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
      encoding: 'terrarium',
      tileSize: 256,
      maxzoom: 13,
      attribution: 'Terrain: Mapzen / AWS Open Data',
    },
  },
  layers: [
    { id: 'satellite', type: 'raster', source: 'satellite' },
    { id: 'labels', type: 'raster', source: 'labels', paint: { 'raster-opacity': 0.85 } },
  ],
  terrain: { source: 'terrain', exaggeration: 1.5 },
  sky: {
    'sky-color': '#0b1a3a',
    'horizon-color': '#8fb8ff',
    'fog-color': '#d6e6ff',
    'sky-horizon-blend': 0.6,
    'horizon-fog-blend': 0.6,
    'fog-ground-blend': 0.4,
    'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 8, 0],
  },
};

interface Props {
  places: Place[];
  selectedId: string | null;
  stamped: Record<string, unknown>;
  onSelect: (id: string) => void;
  /** Tour route to draw, as [lng, lat] points in visiting order */
  route?: [number, number][] | null;
}

const sidePadding = () =>
  window.innerWidth > 900 ? { top: 120, bottom: 60, left: 300, right: 420 } : { top: 140, bottom: 340, left: 40, right: 40 };

function applyRoute(m: maplibregl.Map, coords: [number, number][] | null | undefined) {
  const data = {
    type: 'FeatureCollection' as const,
    features:
      coords && coords.length > 1
        ? [{ type: 'Feature' as const, properties: {}, geometry: { type: 'LineString' as const, coordinates: coords } }]
        : [],
  };
  const src = m.getSource('route') as unknown as { setData(d: unknown): void } | undefined;
  if (src) return src.setData(data);
  m.addSource('route', { type: 'geojson', data });
  m.addLayer({ id: 'route-glow', type: 'line', source: 'route', paint: { 'line-color': '#e8b43a', 'line-width': 12, 'line-opacity': 0.25, 'line-blur': 6 } });
  m.addLayer({
    id: 'route-line',
    type: 'line',
    source: 'route',
    layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': '#e8b43a', 'line-width': 3.5, 'line-dasharray': [2, 1.5] },
  });
}

export function MapView({ places, selectedId, stamped, onSelect, route }: Props) {
  const { i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef(new Map<string, { marker: maplibregl.Marker; root: Root; el: HTMLElement }>());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const routeRef = useRef(route);
  routeRef.current = route;
  // a place can already be selected before the map loads (promo QR link): the intro flight goes there instead
  const flyToSelectedRef = useRef<() => boolean>(() => false);

  useEffect(() => {
    const m = new maplibregl.Map({
      container: container.current!,
      style,
      center: OVERVIEW.center,
      zoom: 1.4,
      maxPitch: 80,
      attributionControl: { compact: true },
    });
    m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    m.once('load', () => {
      applyRoute(m, routeRef.current);
      setTimeout(() => flyToSelectedRef.current() || m.flyTo({ ...OVERVIEW, duration: 5000, essential: true }), 500);
    });
    map.current = m;
    const store = markers.current;
    return () => {
      store.forEach(({ root }) => setTimeout(() => root.unmount()));
      store.clear();
      m.remove();
      map.current = null;
    };
  }, []);

  // create / refresh markers
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    const store = markers.current;
    const ids = new Set(places.map((p) => p.id));
    store.forEach((v, id) => {
      if (!ids.has(id)) {
        v.marker.remove();
        setTimeout(() => v.root.unmount());
        store.delete(id);
      }
    });
    for (const p of places) {
      let entry = store.get(p.id);
      if (!entry) {
        const el = document.createElement('div');
        const root = createRoot(el);
        const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lng, p.lat]).addTo(m);
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          onSelectRef.current(p.id);
        });
        entry = { marker, root, el };
        store.set(p.id, entry);
      }
      const isStamped = Boolean(stamped[p.id]);
      // toggle (not overwrite) classes: MapLibre positions the marker through its own classes on this element
      entry.el.classList.add('pin');
      entry.el.classList.toggle('pin--locked', p.access === 'locked');
      entry.el.classList.toggle('pin--stamped', isStamped);
      entry.el.classList.toggle('pin--active', selectedId === p.id);
      entry.el.style.zIndex = selectedId === p.id ? '3' : '';
      entry.root.render(
        <button className="pin__btn" aria-label={tl(p.name, lang)}>
          <span className="pin__icon">
            <Icon name={p.access === 'locked' && !isStamped ? 'lock' : p.category} size={16} />
          </span>
          <span className="pin__label">{tl(p.name, lang)}</span>
        </button>,
      );
    }
  }, [places, selectedId, stamped, lang]);

  // camera follows selection
  flyToSelectedRef.current = () => {
    const m = map.current;
    const p = places.find((x) => x.id === selectedId);
    if (!m || !p) return false;
    m.flyTo({
      center: [p.lng, p.lat],
      zoom: p.radiusKm > 10 ? 9.5 : 13,
      pitch: 65,
      bearing: (p.lat * 100) % 60 - 30,
      duration: 3200,
      essential: true,
      padding: { right: window.innerWidth > 900 ? 380 : 0, bottom: window.innerWidth > 900 ? 0 : 260, top: 0, left: 0 },
    });
    return true;
  };
  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if (flyToSelectedRef.current()) {
      // flying to the selected place
    } else if (m.loaded()) {
      m.flyTo({ ...OVERVIEW, duration: 2500, essential: true, padding: { top: 0, right: 0, bottom: 0, left: 0 } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  // tour route: draw it and frame the whole trip (declared after the selection effect so it wins)
  useEffect(() => {
    const m = map.current;
    if (!m || !m.isStyleLoaded()) return; // the load handler draws it
    applyRoute(m, route);
    if (route && route.length > 1) {
      const bounds = route.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(route[0], route[0]));
      // camera padding from earlier flights persists on the map and would skew the framing
      m.stop();
      m.setPadding({ top: 0, right: 0, bottom: 0, left: 0 });
      m.fitBounds(bounds, { padding: sidePadding(), pitch: 50, bearing: 0, duration: 2600, maxZoom: 9 });
    }
  }, [route]);

  return <div ref={container} className="map" />;
}
