export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function currentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('unsupported'));
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15000 });
  });
}

/** Pull the unlock code out of a scanned QR: either a link with ?unlock=CODE or the bare code. */
export function codeFromScan(text: string) {
  try {
    const u = new URL(text);
    return u.searchParams.get('unlock') ?? text;
  } catch {
    return text;
  }
}

/** Demo mode skips distance checks so the jury can try unlocking from the stage. Turn on with ?demo=1. */
const DEMO_KEY = 'road.demo';
export function initDemoMode() {
  const p = new URLSearchParams(location.search).get('demo');
  try {
    if (p === '1') localStorage.setItem(DEMO_KEY, '1');
    if (p === '0') localStorage.removeItem(DEMO_KEY);
  } catch {
    /* ignore */
  }
}
export function isDemoMode() {
  try {
    return localStorage.getItem(DEMO_KEY) === '1';
  } catch {
    return false;
  }
}
