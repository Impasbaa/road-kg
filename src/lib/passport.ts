import { useSyncExternalStore } from 'react';
import { PLACES } from '../data/places';

/**
 * The traveller's digital passport. Kept in the browser for the hackathon;
 * the next step is to store it per user in a backend (e.g. Supabase) so it survives devices.
 */
export type StampMethod = 'qr' | 'gps' | 'code' | 'demo';
export interface Stamp {
  at: string;
  method: StampMethod;
}
export interface PassportState {
  viewed: string[];
  stamps: Record<string, Stamp>;
}

const KEY = 'road.passport.v1';
const empty: PassportState = { viewed: [], stamps: {} };

function load(): PassportState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty, ...JSON.parse(raw) };
  } catch {
    /* private mode or blocked storage: start empty */
  }
  return empty;
}

let state = load();
const listeners = new Set<() => void>();

function set(next: PassportState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function usePassport() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export function markViewed(id: string) {
  if (!state.viewed.includes(id)) set({ ...state, viewed: [...state.viewed, id] });
}

export function addStamp(id: string, method: StampMethod) {
  if (state.stamps[id]) return false;
  set({ ...state, stamps: { ...state.stamps, [id]: { at: new Date().toISOString(), method } } });
  return true;
}

export function resetPassport() {
  set(empty);
}

export interface Badge {
  id: 'explorer' | 'nomad' | 'silkroad' | 'lakes' | 'curator';
  earned: boolean;
  progress: [number, number];
}

const has = (s: PassportState, ids: string[]) => ids.filter((id) => s.stamps[id]).length;

export function badgesFor(s: PassportState): Badge[] {
  const museums = PLACES.filter((p) => p.access === 'locked').map((p) => p.id);
  const defs: [Badge['id'], number, number][] = [
    ['explorer', Math.min(s.viewed.length, 5), 5],
    ['nomad', Math.min(Object.keys(s.stamps).length, 3), 3],
    ['silkroad', has(s, ['burana', 'tash-rabat', 'sulaiman-too']), 3],
    ['lakes', has(s, ['issyk-kul', 'son-kul', 'sary-chelek']), 3],
    ['curator', has(s, museums), museums.length],
  ];
  return defs.map(([id, n, total]) => ({ id, earned: n >= total, progress: [n, total] }));
}
