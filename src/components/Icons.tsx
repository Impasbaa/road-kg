import type { Category } from '../data/places';

const paths: Record<Category | 'lock', string> = {
  nature: 'M3 20 9.5 8l4 6.5L16.5 10 21 20Z',
  lake: 'M2 15c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0M2 19c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0M8 11l4-6 4 6',
  history: 'M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10l9-6 9 6Z',
  city: 'M3 20h18M5 20V9h5v11M10 20V4h6v16M16 20v-8h3v8',
  museum: 'M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10l9-6 9 6Z',
  culture: 'M12 3 4 8v1h16V8ZM5 9v9M19 9v9M3 20h18M9 13a3 3 0 0 1 6 0v5H9Z',
  lock: 'M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
};

export function Icon({ name, size = 18 }: { name: Category | 'lock'; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}
