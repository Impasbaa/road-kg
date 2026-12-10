import { useSyncExternalStore } from 'react';
import { cleanupByCode } from '../data/cleanups';
import { isDoubleStampTime } from './campaign';
import { PLACES } from '../data/places';

/**
 * The traveller's digital passport. Kept in the browser for the hackathon;
 * the next step is to store it per user in a backend (e.g. Supabase) so it survives devices.
 */
export type StampMethod = 'qr' | 'gps' | 'code' | 'demo';
export interface Stamp {
  at: string;
  method: StampMethod;
  /** Collected in a calm-season month: counts twice for the Nomad badge */
  double?: boolean;
}
export interface Booking {
  tourId: string;
  at: string;
  ref: string;
  paidUsd: number;
  /** Invite code of the friend who brought this traveller (a server would credit them) */
  invitedBy?: string;
}
/** A traveller's own review of a tour, allowed only after booking it on Road and collecting a stamp on its route */
export interface Review {
  stars: number;
  text: string;
  at: string;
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
  /** When the traveller accepted the nature promise (rules + fines). Needed once before outdoor stamps. */
  pledgedAt?: string;
  /** This traveller's own code for inviting friends (?ref=CODE) */
  inviteCode?: string;
  /** Code of the friend whose link brought this traveller here */
  referredBy?: string;
  /** Stamp-verified tour reviews, by tour id */
  reviews: Record<string, Review>;
}

const KEY = 'road.passport.v1';
const empty: PassportState = { viewed: [], stamps: {}, virtualPasses: [], bookings: [], cleanups: [], reviews: {} };

const INVITE_RE = /^ROAD-[A-Z0-9]{5}$/;
function newInviteCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'ROAD-';
  for (let i = 0; i < 5; i++) code += abc[Math.floor(Math.random() * abc.length)];
  return code;
}

function load(): PassportState {
  let s = empty;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) s = { ...empty, ...JSON.parse(raw) };
  } catch {
    /* private mode or blocked storage: start empty */
  }
  if (s.inviteCode) return s;
  s = { ...s, inviteCode: newInviteCode() };
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
  return s;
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
  const stamp: Stamp = { at: new Date().toISOString(), method, ...(isDoubleStampTime() ? { double: true } : {}) };
  set({ ...state, stamps: { ...state.stamps, [id]: stamp } });
  return true;
}

export function addVirtualPass(id: string) {
  if (!state.virtualPasses.includes(id)) set({ ...state, virtualPasses: [...state.virtualPasses, id] });
}

export function addBooking(tourId: string, paidUsd: number): Booking {
  const ref = `RD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const first = state.bookings.length === 0;
  const booking: Booking = { tourId, at: new Date().toISOString(), ref, paidUsd, ...(first && state.referredBy ? { invitedBy: state.referredBy } : {}) };
  set({ ...state, bookings: [...state.bookings, booking] });
  return booking;
}

/** The nature promise, accepted once like a cookie banner and kept in the passport. */
/**
 * Who may review a tour: only travellers who booked it on Road AND were really there
 * (a stamp at one of its places). A server would check the same before publishing.
 */
export function reviewRights(s: PassportState, tour: { id: string; placeIds: string[] }) {
  const booked = s.bookings.some((b) => b.tourId === tour.id);
  const stamped = tour.placeIds.some((id) => s.stamps[id]);
  return { booked, stamped, ok: booked && stamped };
}

export function addReview(tourId: string, stars: number, text: string) {
  const review: Review = { stars: Math.max(1, Math.min(5, Math.round(stars))), text: text.trim().slice(0, 500), at: new Date().toISOString() };
  set({ ...state, reviews: { ...state.reviews, [tourId]: review } });
}

export function acceptPledge() {
  if (!state.pledgedAt) set({ ...state, pledgedAt: new Date().toISOString() });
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
  set({ ...empty, inviteCode: state.inviteCode });
}

/** A friend's invite link (?ref=CODE). The friend's discount applies to the first tour only. */
export function acceptInvite(raw: string): 'ok' | 'own' | 'already' | 'late' | 'unknown' {
  const code = raw.trim().toUpperCase();
  if (!INVITE_RE.test(code)) return 'unknown';
  if (code === state.inviteCode) return 'own';
  if (state.referredBy) return 'already';
  if (state.bookings.length > 0) return 'late';
  set({ ...state, referredBy: code });
  return 'ok';
}

/** The link a traveller sends to friends */
export const inviteUrl = (code = '') => `${location.origin}${location.pathname}?ref=${code}`;

export const hasFriendDiscount = (s: PassportState) => Boolean(s.referredBy) && s.bookings.length === 0;

export interface Badge {
  id: 'explorer' | 'nomad' | 'silkroad' | 'lakes' | 'curator' | 'cleantrail';
  earned: boolean;
  progress: [number, number];
}

/** Stamps count once, calm-season stamps twice */
export const stampPoints = (s: PassportState) => Object.values(s.stamps).reduce((n, st) => n + (st.double ? 2 : 1), 0);

const has = (s: PassportState, ids: string[]) => ids.filter((id) => s.stamps[id]).length;

export function badgesFor(s: PassportState): Badge[] {
  const museums = PLACES.filter((p) => p.access === 'locked').map((p) => p.id);
  const defs: [Badge['id'], number, number][] = [
    ['explorer', Math.min(s.viewed.length, EXPLORER_GOAL), EXPLORER_GOAL],
    ['nomad', Math.min(stampPoints(s), 3), 3],
    ['silkroad', has(s, ['burana', 'tash-rabat', 'sulaiman-too']), 3],
    ['lakes', has(s, ['issyk-kul', 'son-kul', 'sary-chelek']), 3],
    ['curator', has(s, museums), museums.length],
    ['cleantrail', Math.min(s.cleanups.length, 1), 1],
  ];
  return defs.map(([id, n, total]) => ({ id, earned: n >= total, progress: [n, total] }));
}
