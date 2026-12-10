/**
 * Generates a stylised equirectangular (2:1) panorama on a canvas.
 * It is a placeholder so every place has a 360° view on day one:
 * replace it by setting `panoramaUrl` (e.g. 'panos/burana.jpg') or `commons` on a place.
 */
export type PanoTheme = 'lake' | 'mountain' | 'steppe' | 'city' | 'canyon' | 'museum' | 'cave';

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export function seedFrom(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

interface Palette {
  sky: [string, string];
  ridges: string[];
  snow: boolean[];
  ground: [string, string];
  water?: boolean;
  buildings?: boolean;
}

const PALETTES: Record<Exclude<PanoTheme, 'museum' | 'cave'>, Palette> = {
  lake: { sky: ['#2c6bd2', '#cfe3f7'], ridges: ['#9fb3cb', '#6f86a3', '#4e6782'], snow: [true, true, false], ground: ['#2f78b8', '#103a66'], water: true },
  mountain: { sky: ['#3473cf', '#d8e9f7'], ridges: ['#aab9cc', '#6c7f72', '#3f5a3c'], snow: [true, true, false], ground: ['#5d8a3f', '#2f4d22'] },
  steppe: { sky: ['#4a86d8', '#ece5cc'], ridges: ['#b7c2d2', '#9c9a80', '#8a8560'], snow: [true, false, false], ground: ['#bda463', '#7c6636'] },
  city: { sky: ['#4b88dd', '#dfeaf6'], ridges: ['#b9c8dc', '#8fa3bd'], snow: [true, false], ground: ['#8b8b88', '#4b4b4a'], buildings: true },
  canyon: { sky: ['#3d7dd6', '#f3dcc0'], ridges: ['#b9c5d6', '#c8603b', '#a8432a'], snow: [true, false, false], ground: ['#b5603e', '#6e3020'] },
};

export function makePanorama(theme: PanoTheme, seed: number, width = 4096): string {
  const W = width;
  const H = width / 2;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const r = rng(seed);
  if (theme === 'museum' || theme === 'cave') drawInterior(g, W, H, r, theme);
  else drawOutdoor(g, W, H, r, PALETTES[theme]);
  return c.toDataURL('image/jpeg', 0.85);
}

function drawOutdoor(g: CanvasRenderingContext2D, W: number, H: number, r: () => number, p: Palette) {
  const horizon = H / 2;

  // sky
  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#163d82');
  sky.addColorStop(0.45, p.sky[0]);
  sky.addColorStop(1, p.sky[1]);
  g.fillStyle = sky;
  g.fillRect(0, 0, W, horizon);

  // sun
  const sx = r() * W;
  const sy = H * (0.18 + r() * 0.12);
  const sun = g.createRadialGradient(sx, sy, 0, sx, sy, H * 0.22);
  sun.addColorStop(0, 'rgba(255,250,225,1)');
  sun.addColorStop(0.08, 'rgba(255,240,190,0.9)');
  sun.addColorStop(1, 'rgba(255,240,190,0)');
  g.fillStyle = sun;
  g.fillRect(0, 0, W, horizon);

  // clouds
  for (let i = 0; i < 14; i++) {
    const cx = r() * W;
    const cy = H * (0.12 + r() * 0.28);
    for (let j = 0; j < 7; j++) {
      const rx = H * (0.02 + r() * 0.05);
      const cg = g.createRadialGradient(cx + j * rx * 0.9, cy, 0, cx + j * rx * 0.9, cy, rx * 1.6);
      cg.addColorStop(0, 'rgba(255,255,255,0.35)');
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = cg;
      g.fillRect(cx + j * rx * 0.9 - rx * 2, cy - rx * 2, rx * 4, rx * 4);
    }
  }

  // ground
  const ground = g.createLinearGradient(0, horizon, 0, H);
  ground.addColorStop(0, p.ground[0]);
  ground.addColorStop(1, p.ground[1]);
  g.fillStyle = ground;
  g.fillRect(0, horizon, W, H - horizon);

  if (p.water) {
    for (let i = 0; i < 900; i++) {
      const y = horizon + Math.pow(r(), 1.8) * (H - horizon);
      const len = 8 + r() * 60 * ((y - horizon) / (H - horizon) + 0.2);
      g.fillStyle = `rgba(255,255,255,${0.08 + r() * 0.18})`;
      g.fillRect(r() * W, y, len, 1.5);
    }
  } else {
    for (let i = 0; i < 4000; i++) {
      const y = horizon + r() * (H - horizon);
      g.fillStyle = `rgba(0,0,0,${r() * 0.12})`;
      g.fillRect(r() * W, y, 2 + r() * 4, 2 + r() * 3);
    }
  }

  // mountain ridges, back to front; integer frequencies keep the seam invisible
  p.ridges.forEach((color, layer) => {
    const maxH = H * (0.2 - layer * 0.045);
    const base = horizon + layer * H * 0.012;
    const waves = Array.from({ length: 6 }, (_, k) => ({
      f: (k + 1) * (2 + Math.floor(r() * 3)),
      a: (r() * 0.5 + 0.2) / (k + 1),
      ph: r() * Math.PI * 2,
    }));
    const norm = waves.reduce((s, w) => s + w.a, 0);
    const height = (x: number) => {
      let v = 0;
      for (const w of waves) v += w.a * Math.sin((w.f * 2 * Math.PI * x) / W + w.ph);
      return (v / norm + 1) / 2;
    };
    g.beginPath();
    g.moveTo(0, base + 4);
    for (let x = 0; x <= W; x += 4) g.lineTo(x, base - maxH * (0.25 + 0.75 * height(x)));
    g.lineTo(W, base + 4);
    g.closePath();
    const top = base - maxH;
    const fill = g.createLinearGradient(0, top, 0, base);
    if (p.snow[layer]) {
      fill.addColorStop(0, '#ffffff');
      fill.addColorStop(0.32, '#eef3f8');
      fill.addColorStop(0.55, color);
    } else {
      fill.addColorStop(0, color);
    }
    fill.addColorStop(1, shade(color, -0.25));
    g.fillStyle = fill;
    g.fill();
  });

  if (p.buildings) {
    let x = 0;
    while (x < W) {
      const w = 40 + r() * 140;
      const h = H * (0.02 + r() * 0.08);
      const y = horizon + H * 0.03 - h;
      g.fillStyle = shade('#c9c2b4', -r() * 0.35);
      g.fillRect(x, y, w, h + H * 0.02);
      g.fillStyle = 'rgba(40,50,70,0.55)';
      for (let wy = y + 8; wy < y + h - 6; wy += 14)
        for (let wx = x + 6; wx < x + w - 8; wx += 14) if (r() > 0.3) g.fillRect(wx, wy, 6, 8);
      x += w + r() * 60;
    }
  }
}

function drawInterior(g: CanvasRenderingContext2D, W: number, H: number, r: () => number, theme: 'museum' | 'cave') {
  const horizon = H / 2;
  const cave = theme === 'cave';

  const wall = g.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, cave ? '#1b130e' : '#241a14');
  wall.addColorStop(0.35, cave ? '#4a3626' : '#6b4f3a');
  wall.addColorStop(0.6, cave ? '#3a2a1e' : '#5a4232');
  wall.addColorStop(0.62, cave ? '#5b4a3c' : '#7a5636');
  wall.addColorStop(1, cave ? '#2a2018' : '#3b2817');
  g.fillStyle = wall;
  g.fillRect(0, 0, W, H);

  if (cave) {
    for (let i = 0; i < 260; i++) {
      const x = r() * W;
      const y = r() * H;
      const rad = 20 + r() * 120;
      const b = g.createRadialGradient(x, y, 0, x, y, rad);
      b.addColorStop(0, `rgba(${r() > 0.5 ? '0,0,0' : '120,95,70'},${0.15 + r() * 0.2})`);
      b.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = b;
      g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
  } else {
    // floor boards
    g.strokeStyle = 'rgba(0,0,0,0.18)';
    for (let y = horizon + H * 0.12; y < H; y += 18) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
  }

  // exhibits: framed works / showcases with warm spotlights
  const count = cave ? 6 : 10;
  for (let i = 0; i < count; i++) {
    const cx = ((i + 0.5) / count) * W;
    const w = W / count * (cave ? 0.35 : 0.5);
    const h = H * (cave ? 0.14 : 0.2);
    const y = horizon - h * 0.75;
    const spot = g.createRadialGradient(cx, y - h * 0.4, 0, cx, y + h * 0.3, h * 1.6);
    spot.addColorStop(0, 'rgba(255,214,150,0.55)');
    spot.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = spot;
    g.fillRect(cx - h * 2, y - h * 1.5, h * 4, h * 3.5);

    g.fillStyle = '#c9a24a';
    g.fillRect(cx - w / 2 - 8, y - 8, w + 16, h + 16);
    const art = g.createLinearGradient(cx - w / 2, y, cx + w / 2, y + h);
    const hues = ['#9e2b25', '#d5372e', '#1f4e79', '#e8b43a', '#2d6a4f', '#6c3b2a'];
    art.addColorStop(0, hues[Math.floor(r() * hues.length)]);
    art.addColorStop(1, hues[Math.floor(r() * hues.length)]);
    g.fillStyle = art;
    g.fillRect(cx - w / 2, y, w, h);
    // ram's-horn style ornament hint
    g.strokeStyle = 'rgba(255,240,210,0.65)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(cx - w * 0.12, y + h / 2, h * 0.18, Math.PI * 0.2, Math.PI * 1.6);
    g.arc(cx + w * 0.12, y + h / 2, h * 0.18, Math.PI * 1.4, Math.PI * 0.8, true);
    g.stroke();
  }

  // ceiling lights
  for (let i = 0; i < 12; i++) {
    const x = r() * W;
    const y = H * 0.08 + r() * H * 0.1;
    const l = g.createRadialGradient(x, y, 0, x, y, 60);
    l.addColorStop(0, 'rgba(255,240,200,0.9)');
    l.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = l;
    g.fillRect(x - 60, y - 60, 120, 120);
  }
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + 255 * amt)));
  const rr = f((n >> 16) & 255);
  const gg = f((n >> 8) & 255);
  const bb = f(n & 255);
  return `rgb(${rr},${gg},${bb})`;
}

interface CommonsRef {
  file: string;
  hash: string;
}

/** Commons serves fixed thumbnail widths; 3840 for the viewer, 1280 for previews. CORS is open (*). */
export function commonsThumb(c: CommonsRef, width: number) {
  const size = width > 1280 ? 3840 : 1280;
  const name = encodeURIComponent(c.file);
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${c.hash}/${name}/${size}px-${name}`;
}

export function commonsPage(c: CommonsRef) {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(c.file)}`;
}

const cache = new Map<string, string>();
export function panoramaFor(place: { id: string; panoramaUrl?: string; commons?: CommonsRef; panoTheme: PanoTheme }, width = 4096) {
  if (place.panoramaUrl) {
    // site-relative paths must include the deploy base (/road-kg/ on GitHub Pages)
    return /^(https?:|data:)/.test(place.panoramaUrl) ? place.panoramaUrl : `${import.meta.env.BASE_URL}${place.panoramaUrl.replace(/^\//, '')}`;
  }
  if (place.commons) return commonsThumb(place.commons, width);
  const key = `${place.id}@${width}`;
  let url = cache.get(key);
  if (!url) {
    url = makePanorama(place.panoTheme, seedFrom(place.id), width);
    cache.set(key, url);
  }
  return url;
}
