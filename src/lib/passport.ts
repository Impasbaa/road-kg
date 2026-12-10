import { useSyncExternalStore } from 'react';
import { cleanupByCode } from '../data/cleanups';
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
export interface Booking {
  tourId: string;
  at: string;
  ref: string;
  paidUsd: number;
}
export interface PassportState {
  viewed: string[];
  /** Earned only by being there (QR on site or GPS). Unlocks the insider story. */
  stamps: Record<string, Stamp>;
  /** Paid remote access to a locked place's 360° view. No stamp, no insider story. */
  virtualPasses: string[];
  bookings: Booking[];
  /** Clean-up days joined (event codes). Earns the Clean Trail badge. */
  cleanups: string[];
}

const KEY = 'road.passport.v1';
const empty: PassportState = { viewed: [], stamps: {}, virtualPasses: [], bookings: [], cleanups: [] };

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

export const EXPLORER_GOAL = 5;

/** Records an online 360° visit. Returns true when this visit just earned the Explorer badge. */
export function markViewed(id: string) {
  if (state.viewed.includes(id)) return false;
  set({ ...state, viewed: [...state.viewed, id] });
  return state.viewed.length === EXPLORER_GOAL;
}

export function addStamp(id: string, method: StampMethod) {
  if (state.stamps[id]) return false;
  set({ ...state, stamps: { ...state.stamps, [id]: { at: new Date().toISOString(), method } } });
  return true;
}

export function addVirtualPass(id: string) {
  if (!state.virtualPasses.includes(id)) set({ ...state, virtualPasses: [...state.virtualPasses, id] });
}

export function addBooking(tourId: string, paidUsd: number): Booking {
  const ref = `RD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const booking = { tourId, at: new Date().toISOString(), ref, paidUsd };
  set({ ...state, bookings: [...state.bookings, booking] });
  return booking;
}

/** Records a clean-up day from the organizer's code. */
export function joinCleanup(raw: string): 'joined' | 'again' | 'unknown' {
  const event = cleanupByCode(raw);
  if (!event) return 'unknown';
  if (state.cleanups.includes(event.code)) return 'again';
  set({ ...state, cleanups: [...state.cleanups, event.code] });
  return 'joined';
}

/** Can this place's 360° view be opened? Open places always; locked ones after a stamp or a virtual pass. */
export function canView(s: PassportState, place: { id: string; access: string }) {
  return place.access === 'open' || Boolean(s.stamps[place.id]) || s.virtualPasses.includes(place.id);
}

export function isExplorer(s: PassportState) {
  return s.viewed.length >= EXPLORER_GOAL;
}

export function resetPassport() {
  set(empty);
}

export interface Badge {
  id: 'explorer' | 'nomad' | 'silkroad' | 'lakes' | 'curator' | 'cleantrail';
  earned: boolean;
  progress: [number, number];
}

const has = (s: PassportState, ids: string[]) => ids.filter((id) => s.stamps[id]).length;

export function badgesFor(s: PassportState): Badge[] {
  const museums = PLACES.filter((p) => p.access === 'locked').map((p) => p.id);
  const defs: [Badge['id'], number, number][] = [
    ['explorer', Math.min(s.viewed.length, EXPLORER_GOAL), EXPLORER_GOAL],
    ['nomad', Math.min(Object.keys(s.stamps).length, 3), 3],
    ['silkroad', has(s, ['burana', 'tash-rabat', 'sulaiman-too']), 3],
    ['lakes', has(s, ['issyk-kul', 'son-kul', 'sary-chelek']), 3],
    ['curator', has(s, museums), museums.length],
    ['cleantrail', Math.min(s.cleanups.length, 1), 1],
  ];
  return defs.map(([id, n, total]) => ({ id, earned: n >= total, progress: [n, total] }));
}
