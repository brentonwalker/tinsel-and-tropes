import type { MovieTreatment } from '@/lib/schemas';

const POSTER_WIDTH = 900;
const POSTER_HEIGHT = 1350;

const COLOR_PINE_BASE = '#18392B';
const COLOR_GOLD = '#C49A45';
const COLOR_GOLD_LIGHT = '#E8C97E';
const COLOR_CRANBERRY = '#8E1E2D';
const COLOR_CREAM = '#FBF7EF';
const COLOR_PARCHMENT = '#EFE2C4';

function slugifyTitle(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return slug || 'tinsel-and-tropes';
}

function loadPosterImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load poster image: ${src}`));
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number
): void {
  const naturalWidth = img.naturalWidth || img.width || canvasWidth;
  const naturalHeight = img.naturalHeight || img.height || canvasHeight;

  const imgRatio = naturalWidth / naturalHeight;
  const canvasRatio = canvasWidth / canvasHeight;

  let sx = 0;
  let sy = 0;
  let sw = naturalWidth;
  let sh = naturalHeight;

  if (imgRatio > canvasRatio) {
    // Source is wider than 2:3 -> crop horizontally
    sw = naturalHeight * canvasRatio;
    sx = (naturalWidth - sw) / 2;
  } else {
    // Source is taller than 2:3 -> crop vertically (bias slightly upward to preserve sky/faces)
    sh = naturalWidth / canvasRatio;
    sy = (naturalHeight - sh) * 0.35;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvasWidth, canvasHeight);
}

/**
 * Draws centered uppercase text with consistent letter-spacing across all browsers
 * (including Safari/iPadOS versions without native ctx.letterSpacing).
 */
function drawTrackedTextCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  trackingPx: number
): void {
  const chars = Array.from(text);
  if (chars.length === 0) return;

  let totalWidth = 0;
  const widths = chars.map((ch) => {
    const w = ctx.measureText(ch).width;
    totalWidth += w;
    return w;
  });
  totalWidth += trackingPx * (chars.length - 1);

  let cursorX = centerX - totalWidth / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';

  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + trackingPx;
  }

  ctx.textAlign = prevAlign;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        // Pack remaining words onto the final allowed line
        const rest = words.slice(i).join(' ');
        current = rest;
        break;
      }
    }
  }
  lines.push(current);

  // Trim final line with ellipsis if it still overflows
  if (lines.length > 0) {
    let last = lines[lines.length - 1];
    if (ctx.measureText(last).width > maxWidth) {
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[lines.length - 1] = `${last}…`;
    }
  }

  return lines.slice(0, maxLines);
}

function drawGoldFiligreeFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const outerInset = 28;
  const innerInset = 39;

  ctx.save();

  // Outer gold border
  ctx.strokeStyle = 'rgba(196, 154, 69, 0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(
    outerInset,
    outerInset,
    width - outerInset * 2,
    height - outerInset * 2
  );

  // Inner hairline border
  ctx.strokeStyle = 'rgba(196, 154, 69, 0.42)';
  ctx.lineWidth = 1;
  ctx.strokeRect(
    innerInset,
    innerInset,
    width - innerInset * 2,
    height - innerInset * 2
  );

  // Decorative corner filigree accents & diamond pips
  const corners: Array<[number, number, number, number]> = [
    [outerInset, outerInset, 1, 1],
    [width - outerInset, outerInset, -1, 1],
    [outerInset, height - outerInset, 1, -1],
    [width - outerInset, height - outerInset, -1, -1],
  ];

  ctx.strokeStyle = COLOR_GOLD;
  ctx.fillStyle = COLOR_GOLD_LIGHT;
  ctx.lineWidth = 2.5;

  for (const [cx, cy, dx, dy] of corners) {
    // Crisp L-bracket
    ctx.beginPath();
    ctx.moveTo(cx + dx * 4, cy + dy * 34);
    ctx.lineTo(cx + dx * 4, cy + dy * 4);
    ctx.lineTo(cx + dx * 34, cy + dy * 4);
    ctx.stroke();

    // Small diamond accent tucked at the inner corner
    const px = cx + dx * 16;
    const py = cy + dy * 16;
    ctx.beginPath();
    ctx.moveTo(px, py - 4);
    ctx.lineTo(px + 4, py);
    ctx.lineTo(px, py + 4);
    ctx.lineTo(px - 4, py);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawPremiereRibbon(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number
): void {
  const ribbonWidth = 440;
  const ribbonHeight = 46;
  const notch = 16;
  const left = centerX - ribbonWidth / 2;
  const right = centerX + ribbonWidth / 2;
  const top = centerY - ribbonHeight / 2;
  const bottom = centerY + ribbonHeight / 2;

  ctx.save();

  // Soft shadow behind ribbon
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;

  // Swallowtail holiday ribbon shape
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(right, top);
  ctx.lineTo(right - notch, centerY);
  ctx.lineTo(right, bottom);
  ctx.lineTo(left, bottom);
  ctx.lineTo(left + notch, centerY);
  ctx.closePath();

  ctx.fillStyle = COLOR_CRANBERRY;
  ctx.fill();

  // Clear shadow before gold outline
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(196, 154, 69, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Ribbon label
  ctx.fillStyle = COLOR_CREAM;
  ctx.font = '700 17px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedTextCentered(
    ctx,
    'PREMIERES DEC 24 • 8/7c',
    centerX,
    centerY + 1,
    3.2
  );

  ctx.restore();
}

function triggerDownload(url: string, filename: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

/**
 * Composites a full 900×1350 (2:3) holiday movie poster PNG in the browser—
 * complete with cover-cropped artwork, twilight vignette scrim, brushed-gold
 * filigree frame, title, italic tagline, and cranberry premiere ribbon—and
 * triggers an immediate PNG file download.
 */
export async function downloadCompositePosterPng(
  treatment: MovieTreatment,
  imageSrc: string
): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('downloadCompositePosterPng can only be called in the browser.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for poster export.');
  }

  // 1. Deep pine base
  ctx.fillStyle = COLOR_PINE_BASE;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  // 2. Cover-cropped artwork (gracefully falls back to pine gradient if image fails)
  if (imageSrc) {
    try {
      const img = await loadPosterImage(imageSrc);
      drawCoverImage(ctx, img, POSTER_WIDTH, POSTER_HEIGHT);
    } catch {
      const fallbackGlow = ctx.createRadialGradient(
        POSTER_WIDTH * 0.5,
        POSTER_HEIGHT * 0.42,
        40,
        POSTER_WIDTH * 0.5,
        POSTER_HEIGHT * 0.45,
        POSTER_WIDTH * 0.75
      );
      fallbackGlow.addColorStop(0, '#2B5B46');
      fallbackGlow.addColorStop(1, '#10261D');
      ctx.fillStyle = fallbackGlow;
      ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
    }
  }

  // 3. Smooth dark twilight top & bottom gradient scrims
  const topScrim = ctx.createLinearGradient(0, 0, 0, POSTER_HEIGHT * 0.32);
  topScrim.addColorStop(0, 'rgba(11, 27, 21, 0.84)');
  topScrim.addColorStop(0.55, 'rgba(11, 27, 21, 0.38)');
  topScrim.addColorStop(1, 'rgba(11, 27, 21, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT * 0.34);

  const bottomScrim = ctx.createLinearGradient(
    0,
    POSTER_HEIGHT * 0.5,
    0,
    POSTER_HEIGHT
  );
  bottomScrim.addColorStop(0, 'rgba(11, 27, 21, 0)');
  bottomScrim.addColorStop(0.38, 'rgba(11, 27, 21, 0.58)');
  bottomScrim.addColorStop(0.75, 'rgba(11, 27, 21, 0.88)');
  bottomScrim.addColorStop(1, 'rgba(11, 27, 21, 0.96)');
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(0, POSTER_HEIGHT * 0.48, POSTER_WIDTH, POSTER_HEIGHT * 0.52);

  // 4. Brushed-gold inner filigree frame
  drawGoldFiligreeFrame(ctx, POSTER_WIDTH, POSTER_HEIGHT);

  const centerX = POSTER_WIDTH / 2;

  // 5. Top network header: TINSEL & TROPES ORIGINAL
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = COLOR_GOLD_LIGHT;
  ctx.font = '700 18px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedTextCentered(ctx, 'TINSEL & TROPES ORIGINAL', centerX, 92, 5.2);

  // Subtle gold divider line beneath header
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(196, 154, 69, 0.65)';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(centerX - 110, 118);
  ctx.lineTo(centerX + 110, 118);
  ctx.stroke();
  ctx.restore();

  // 6. Bottom typography block: Title + Italic Tagline + Cranberry Ribbon
  const ribbonCenterY = POSTER_HEIGHT - 108;

  // Measure tagline first so we can anchor title cleanly above it
  const taglineText = treatment.tagline?.trim()
    ? `“${treatment.tagline.trim().replace(/^[“"]|[”"]$/g, '')}”`
    : '';
  ctx.font = 'italic 26px Georgia, "Times New Roman", serif';
  const taglineLines = taglineText
    ? wrapTextLines(ctx, taglineText, 720, 3)
    : [];
  const taglineLineHeight = 36;
  const taglineBlockHeight = taglineLines.length * taglineLineHeight;

  // Pick responsive title font size based on title length
  const titleText = treatment.title?.trim() || 'A Tinsel & Tropes Original';
  let titleFontSize = 68;
  if (titleText.length > 36) titleFontSize = 52;
  else if (titleText.length > 24) titleFontSize = 60;

  ctx.font = `700 ${titleFontSize}px Georgia, "Times New Roman", serif`;
  const titleLines = wrapTextLines(ctx, titleText, 750, 3);
  const titleLineHeight = Math.round(titleFontSize * 1.14);
  const titleBlockHeight = titleLines.length * titleLineHeight;

  const ribbonTopY = ribbonCenterY - 23;
  const gapAboveRibbon = 34;
  const gapBetweenTitleAndTagline = taglineLines.length > 0 ? 22 : 0;

  const taglineStartY = ribbonTopY - gapAboveRibbon - taglineBlockHeight + taglineLineHeight * 0.75;
  const titleStartY =
    ribbonTopY -
    gapAboveRibbon -
    taglineBlockHeight -
    gapBetweenTitleAndTagline -
    titleBlockHeight +
    titleLineHeight * 0.78;

  // Render Movie Title
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLOR_CREAM;
  ctx.font = `700 ${titleFontSize}px Georgia, "Times New Roman", serif`;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;

  titleLines.forEach((line, idx) => {
    ctx.fillText(line, centerX, titleStartY + idx * titleLineHeight);
  });

  // Render Italic Tagline
  if (taglineLines.length > 0) {
    ctx.fillStyle = COLOR_PARCHMENT;
    ctx.font = 'italic 26px Georgia, "Times New Roman", serif';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 2;

    taglineLines.forEach((line, idx) => {
      ctx.fillText(line, centerX, taglineStartY + idx * taglineLineHeight);
    });
  }
  ctx.restore();

  // 7. Cranberry Premiere Ribbon
  drawPremiereRibbon(ctx, centerX, ribbonCenterY);

  // 8. Export PNG and trigger download
  const filename = `${slugifyTitle(titleText)}-poster.png`;

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((result) => resolve(result), 'image/png')
  );

  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    try {
      triggerDownload(objectUrl, filename);
    } finally {
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    }
  } else {
    const dataUrl = canvas.toDataURL('image/png');
    triggerDownload(dataUrl, filename);
  }
}
