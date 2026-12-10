/**
 * Draws the passport as a 1080×1920 image (Instagram/TikTok story size).
 * Text is passed in already translated; nothing here talks to a server.
 * Key text stays between y≈250 and y≈1670, clear of the story app's own buttons.
 */
export interface StoryCardInput {
  tagline: string;
  title: string;
  count: number;
  total: number;
  stampsLabel: string;
  places: { name: string; stamped: boolean; double?: boolean }[];
  badges: string[];
  noBadges: string;
  inviteLine: string;
  url: string;
}

const W = 1080;
const H = 1920;
const GOLD = '#e8b43a';
const MUTED = '#9aa7bb';
const DISPLAY = 'Unbounded, Inter, sans-serif';
const BODY = 'Inter, system-ui, sans-serif';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width <= maxWidth || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) last = last.slice(0, -1);
    kept[maxLines - 1] = `${last}…`;
    return kept;
  }
  return lines;
}

export async function renderStoryCard(input: StoryCardInput): Promise<Blob> {
  try {
    await Promise.all([document.fonts.load(`700 72px Unbounded`), document.fonts.load(`500 30px Inter`), document.fonts.load(`700 30px Inter`)]);
  } catch {
    /* fall back to system fonts */
  }
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas unavailable');

  // night sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#0b1220');
  sky.addColorStop(1, '#1b2846');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // the sun from the flag, top right
  ctx.save();
  ctx.translate(900, 190);
  ctx.fillStyle = 'rgba(232,180,58,.18)';
  for (let i = 0; i < 40; i++) {
    ctx.rotate((Math.PI * 2) / 40);
    ctx.beginPath();
    ctx.moveTo(-6, 70);
    ctx.lineTo(6, 70);
    ctx.lineTo(0, 150);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(232,180,58,.35)';
  ctx.fill();
  ctx.restore();

  // mountains along the bottom
  ctx.fillStyle = '#16213a';
  ctx.beginPath();
  ctx.moveTo(0, H);
  [[0, 1720], [170, 1600], [300, 1690], [470, 1540], [640, 1700], [800, 1580], [960, 1680], [1080, 1620], [1080, H]].forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.08)';
  ctx.beginPath();
  ctx.moveTo(430, 1580);
  ctx.lineTo(470, 1540);
  ctx.lineTo(515, 1585);
  ctx.lineTo(490, 1575);
  ctx.lineTo(470, 1590);
  ctx.fill();

  const left = 90;
  ctx.textBaseline = 'alphabetic';

  // brand
  ctx.fillStyle = GOLD;
  ctx.font = `700 64px ${DISPLAY}`;
  ctx.fillText('ROAD', left, 300);
  ctx.fillStyle = MUTED;
  ctx.font = `500 32px ${BODY}`;
  ctx.fillText(input.tagline, left, 350);

  // title + count
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 54px ${DISPLAY}`;
  wrap(ctx, input.title, W - left * 2, 2).forEach((l, i) => ctx.fillText(l, left, 470 + i * 66));
  ctx.fillStyle = GOLD;
  ctx.font = `700 150px ${DISPLAY}`;
  const countText = `${input.count}`;
  ctx.fillText(countText, left, 680);
  const cw = ctx.measureText(countText).width;
  ctx.fillStyle = MUTED;
  ctx.font = `700 56px ${DISPLAY}`;
  ctx.fillText(`/ ${input.total}`, left + cw + 20, 680);
  ctx.font = `500 34px ${BODY}`;
  ctx.fillText(input.stampsLabel, left, 735);

  // stamp grid: 4 columns
  const cols = 4;
  const colW = (W - left * 2) / cols;
  const top = 800;
  const rowH = 168;
  input.places.slice(0, 16).forEach((p, i) => {
    const cx = left + colW * (i % cols) + colW / 2;
    const cy = top + rowH * Math.floor(i / cols) + 48;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    if (p.stamped) {
      ctx.fillStyle = GOLD;
      ctx.fill();
      ctx.fillStyle = '#1a1406';
      ctx.font = `700 44px ${BODY}`;
      ctx.textAlign = 'center';
      ctx.fillText(p.double ? '×2' : '✓', cx, cy + 15);
    } else {
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = 'rgba(255,255,255,.28)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = p.stamped ? '#ffffff' : 'rgba(255,255,255,.45)';
    ctx.font = `${p.stamped ? 700 : 500} 22px ${BODY}`;
    wrap(ctx, p.name, colW - 16, 2).forEach((l, j) => ctx.fillText(l, cx, cy + 82 + j * 26));
    ctx.textAlign = 'left';
  });

  // badges
  ctx.font = `700 34px ${BODY}`;
  if (input.badges.length) {
    ctx.fillStyle = GOLD;
    wrap(ctx, input.badges.map((b) => `★ ${b}`).join('   '), W - left * 2, 2).forEach((l, i) => ctx.fillText(l, left, 1530 + i * 44));
  } else {
    ctx.fillStyle = MUTED;
    ctx.fillText(input.noBadges, left, 1530);
  }

  // invite + link
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 30px ${BODY}`;
  wrap(ctx, input.inviteLine, W - left * 2, 2).forEach((l, i) => ctx.fillText(l, left, 1598 + i * 38));
  ctx.fillStyle = GOLD;
  ctx.font = `700 30px ${BODY}`;
  ctx.fillText(input.url, left, 1668);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no image'))), 'image/png'));
}
