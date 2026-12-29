import type { MovieTreatment, SeasonPackId } from '@/lib/schemas';
import { getSeasonPack } from '@/lib/season-packs';

const POSTER_WIDTH = 900;
const POSTER_HEIGHT = 1350;
const SAFE_MARGIN_X = 78;
const MAX_TEXT_WIDTH = POSTER_WIDTH - SAFE_MARGIN_X * 2;

interface PosterPalette {
  baseBg: string;
  fallbackGlowInner: string;
  fallbackGlowOuter: string;
  scrimRgb: string;
  gold: string;
  goldLight: string;
  goldStrokeOuter: string;
  goldStrokeInner: string;
  ribbonFill: string;
  inkPrimary: string;
  inkSecondary: string;
  defaultEyebrow: string;
  defaultPremiereRibbon: string;
}

const POSTER_PALETTES: Record<SeasonPackId, PosterPalette> = {
  christmas: {
    baseBg: '#18392B',
    fallbackGlowInner: '#2B5B46',
    fallbackGlowOuter: '#10261D',
    scrimRgb: '11, 27, 21',
    gold: '#C49A45',
    goldLight: '#E8C97E',
    goldStrokeOuter: 'rgba(196, 154, 69, 0.85)',
    goldStrokeInner: 'rgba(196, 154, 69, 0.42)',
    ribbonFill: '#8E1E2D',
    inkPrimary: '#FBF7EF',
    inkSecondary: '#EFE2C4',
    defaultEyebrow: 'TINSEL & TROPES ORIGINAL',
    defaultPremiereRibbon: 'PREMIERES DEC 24 • 8/7c',
  },
  'spring-wedding': {
    baseBg: '#1D3529',
    fallbackGlowInner: '#365C48',
    fallbackGlowOuter: '#14261D',
    scrimRgb: '18, 36, 27',
    gold: '#D8B878',
    goldLight: '#F2DDA8',
    goldStrokeOuter: 'rgba(216, 184, 120, 0.85)',
    goldStrokeInner: 'rgba(216, 184, 120, 0.42)',
    ribbonFill: '#A64B63',
    inkPrimary: '#FCF9F2',
    inkSecondary: '#F3E5D8',
    defaultEyebrow: 'AISLE & ALIBI ORIGINAL',
    defaultPremiereRibbon: 'PREMIERES JUNE 14 • 8/7c',
  },
  'autumn-harvest': {
    baseBg: '#2D1A12',
    fallbackGlowInner: '#543020',
    fallbackGlowOuter: '#1D100B',
    scrimRgb: '29, 16, 11',
    gold: '#D6A249',
    goldLight: '#F0C97D',
    goldStrokeOuter: 'rgba(214, 162, 73, 0.85)',
    goldStrokeInner: 'rgba(214, 162, 73, 0.42)',
    ribbonFill: '#9E3E22',
    inkPrimary: '#FCF7EE',
    inkSecondary: '#EFE0C6',
    defaultEyebrow: 'TINSEL & TROPES ORIGINAL',
    defaultPremiereRibbon: 'PREMIERES OCT 18 • 8/7c',
  },
  'summer-coastal': {
    baseBg: '#13283D',
    fallbackGlowInner: '#244A6E',
    fallbackGlowOuter: '#0C1A28',
    scrimRgb: '12, 26, 40',
    gold: '#DFC07C',
    goldLight: '#F3DC9F',
    goldStrokeOuter: 'rgba(223, 192, 124, 0.85)',
    goldStrokeInner: 'rgba(223, 192, 124, 0.42)',
    ribbonFill: '#B84A39',
    inkPrimary: '#FCF9F3',
    inkSecondary: '#E9E2D0',
    defaultEyebrow: 'TINSEL & TROPES ORIGINAL',
    defaultPremiereRibbon: 'PREMIERES JULY 12 • 8/7c',
  },
  'cozy-mystery': {
    baseBg: '#191E2F',
    fallbackGlowInner: '#2F3854',
    fallbackGlowOuter: '#111420',
    scrimRgb: '17, 20, 32',
    gold: '#CFA75A',
    goldLight: '#EAD094',
    goldStrokeOuter: 'rgba(207, 167, 90, 0.85)',
    goldStrokeInner: 'rgba(207, 167, 90, 0.42)',
    ribbonFill: '#7E263A',
    inkPrimary: '#FAF7F0',
    inkSecondary: '#E6DEC8',
    defaultEyebrow: 'TINSEL & TROPES ORIGINAL',
    defaultPremiereRibbon: 'PREMIERES NOV 8 • 8/7c',
  },
};

export interface PosterExportOptions {
  premiereRibbon?: string;
  networkEyebrow?: string;
}

type PackWithOptionalUiCopy = ReturnType<typeof getSeasonPack> & {
  uiCopy?: {
    premiereRibbon?: string;
  };
};

function resolvePremiereRibbon(
  treatment: MovieTreatment,
  palette: PosterPalette,
  override?: string
): string {
  if (override?.trim()) return override.trim().toUpperCase();
  const pack = getSeasonPack(treatment.seasonPackId) as PackWithOptionalUiCopy;
  const packRibbon = pack?.uiCopy?.premiereRibbon?.trim();
  if (packRibbon && pack.id === treatment.seasonPackId) {
    return packRibbon.toUpperCase();
  }
  return palette.defaultPremiereRibbon;
}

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

function measureTrackedWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  trackingPx: number
): number {
  const chars = Array.from(text);
  if (chars.length === 0) return 0;
  let totalWidth = 0;
  for (const ch of chars) {
    totalWidth += ctx.measureText(ch).width;
  }
  return totalWidth + trackingPx * (chars.length - 1);
}

/**
 * Draws centered uppercase text with consistent letter-spacing across all browsers
 * (including Safari/iPadOS versions without native ctx.letterSpacing).
 * Automatically reduces tracking/font size if the string exceeds maxWidth so nothing clips.
 */
function drawTrackedTextCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  trackingPx: number,
  maxWidth: number = MAX_TEXT_WIDTH
): void {
  const chars = Array.from(text);
  if (chars.length === 0) return;

  let activeTracking = trackingPx;
  let totalWidth = measureTrackedWidth(ctx, text, activeTracking);

  // First tighten tracking if needed
  if (totalWidth > maxWidth && activeTracking > 0.6) {
    const rawGlyphWidth = measureTrackedWidth(ctx, text, 0);
    const availableForTracking = Math.max(0, maxWidth - rawGlyphWidth);
    activeTracking = Math.max(
      0.5,
      availableForTracking / Math.max(1, chars.length - 1)
    );
    totalWidth = measureTrackedWidth(ctx, text, activeTracking);
  }

  // If still wider than maxWidth, truncate cleanly with ellipsis
  let displayChars = chars;
  if (totalWidth > maxWidth) {
    let trimmed = text;
    while (
      trimmed.length > 1 &&
      measureTrackedWidth(ctx, `${trimmed}…`, activeTracking) > maxWidth
    ) {
      trimmed = trimmed.slice(0, -1).trimEnd();
    }
    displayChars = Array.from(`${trimmed}…`);
    totalWidth = measureTrackedWidth(
      ctx,
      displayChars.join(''),
      activeTracking
    );
  }

  const widths = displayChars.map((ch) => ctx.measureText(ch).width);
  let cursorX = centerX - totalWidth / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';

  for (let i = 0; i < displayChars.length; i++) {
    ctx.fillText(displayChars[i], cursorX, y);
    cursorX += widths[i] + activeTracking;
  }

  ctx.textAlign = prevAlign;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): { lines: string[]; truncated: boolean } {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return { lines: [], truncated: false };

  const lines: string[] = [];
  let current = words[0];
  let truncated = false;

  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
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
      truncated = true;
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[lines.length - 1] = `${last}…`;
    }
  }

  return { lines: lines.slice(0, maxLines), truncated };
}

function fitTextBlock(
  ctx: CanvasRenderingContext2D,
  text: string,
  candidateSizes: number[],
  fontBuilder: (size: number) => string,
  maxWidth: number,
  maxLines: number
): { fontSize: number; lines: string[] } {
  for (const size of candidateSizes) {
    ctx.font = fontBuilder(size);
    const { lines, truncated } = wrapTextLines(ctx, text, maxWidth, maxLines);
    const widest = Math.max(
      0,
      ...lines.map((line) => ctx.measureText(line).width)
    );
    if (!truncated && widest <= maxWidth) {
      return { fontSize: size, lines };
    }
  }

  const fallbackSize = candidateSizes[candidateSizes.length - 1];
  ctx.font = fontBuilder(fallbackSize);
  const { lines } = wrapTextLines(ctx, text, maxWidth, maxLines);
  return { fontSize: fallbackSize, lines };
}

function drawGoldFiligreeFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: PosterPalette
): void {
  const outerInset = 28;
  const innerInset = 39;

  ctx.save();

  // Outer gold border
  ctx.strokeStyle = palette.goldStrokeOuter;
  ctx.lineWidth = 2;
  ctx.strokeRect(
    outerInset,
    outerInset,
    width - outerInset * 2,
    height - outerInset * 2
  );

  // Inner hairline border
  ctx.strokeStyle = palette.goldStrokeInner;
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

  ctx.strokeStyle = palette.gold;
  ctx.fillStyle = palette.goldLight;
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
  centerY: number,
  ribbonText: string,
  palette: PosterPalette
): void {
  ctx.save();
  ctx.font = '700 17px system-ui, -apple-system, "Segoe UI", sans-serif';
  const measuredLabelWidth = measureTrackedWidth(ctx, ribbonText, 3.0);
  const ribbonWidth = Math.min(
    POSTER_WIDTH - 140,
    Math.max(430, Math.ceil(measuredLabelWidth + 112))
  );
  const ribbonHeight = 46;
  const notch = 16;
  const left = centerX - ribbonWidth / 2;
  const right = centerX + ribbonWidth / 2;
  const top = centerY - ribbonHeight / 2;
  const bottom = centerY + ribbonHeight / 2;

  // Soft shadow behind ribbon
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;

  // Swallowtail seasonal premiere ribbon shape
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(right, top);
  ctx.lineTo(right - notch, centerY);
  ctx.lineTo(right, bottom);
  ctx.lineTo(left, bottom);
  ctx.lineTo(left + notch, centerY);
  ctx.closePath();

  ctx.fillStyle = palette.ribbonFill;
  ctx.fill();

  // Clear shadow before gold outline
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = palette.goldStrokeOuter;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Ribbon label
  ctx.fillStyle = palette.inkPrimary;
  ctx.textBaseline = 'middle';
  drawTrackedTextCentered(
    ctx,
    ribbonText,
    centerX,
    centerY + 1,
    3.0,
    ribbonWidth - notch * 2 - 28
  );

  ctx.restore();
}

function buildBillingLines(treatment: MovieTreatment): {
  primary: string;
  secondary: string;
} {
  const lead = treatment.characters.find((c) => c.role === 'protagonist');
  const match = treatment.characters.find((c) => c.role === 'love-interest');
  const elder = treatment.characters.find((c) => c.role === 'meddling-elder');
  const companion = treatment.characters.find(
    (c) => c.role === 'matchmaking-companion'
  );

  const primary =
    lead?.name && match?.name
      ? `STARRING ${lead.name.toUpperCase()}  &  ${match.name.toUpperCase()}`
      : lead?.name
        ? `STARRING ${lead.name.toUpperCase()}`
        : '';

  const secondaryParts: string[] = [];
  if (elder?.name) {
    secondaryParts.push(`WITH ${elder.name.toUpperCase()}`);
  } else if (companion?.name) {
    secondaryParts.push(`AND ${companion.name.toUpperCase()}`);
  }
  if (treatment.townName?.trim()) {
    secondaryParts.push(treatment.townName.trim().toUpperCase());
  }

  return {
    primary,
    secondary: secondaryParts.join('  •  '),
  };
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
 * Composites a full 900×1350 (2:3) movie poster PNG in the browser—
 * complete with cover-cropped artwork, season-pack palette & vignette scrims,
 * brushed-gold filigree frame, theatrical cast billing, wrapped title & tagline,
 * and pack-driven premiere ribbon—and triggers an immediate PNG file download.
 */
export async function downloadCompositePosterPng(
  treatment: MovieTreatment,
  imageSrc: string,
  options?: PosterExportOptions
): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error(
      'downloadCompositePosterPng can only be called in the browser.'
    );
  }

  const canvas = document.createElement('canvas');
  canvas.width = POSTER_WIDTH;
  canvas.height = POSTER_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error(
      'Could not initialize 2D canvas context for poster export.'
    );
  }

  const palette =
    POSTER_PALETTES[treatment.seasonPackId] ?? POSTER_PALETTES.christmas;
  const premiereRibbon = resolvePremiereRibbon(
    treatment,
    palette,
    options?.premiereRibbon
  );
  const networkEyebrow = (
    options?.networkEyebrow?.trim() ||
    treatment.networkBadge?.trim() ||
    palette.defaultEyebrow
  ).toUpperCase();

  // 1. Season base fill
  ctx.fillStyle = palette.baseBg;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);

  // 2. Cover-cropped artwork (gracefully falls back to seasonal radial glow if image fails)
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
      fallbackGlow.addColorStop(0, palette.fallbackGlowInner);
      fallbackGlow.addColorStop(1, palette.fallbackGlowOuter);
      ctx.fillStyle = fallbackGlow;
      ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT);
    }
  }

  const centerX = POSTER_WIDTH / 2;

  // Measure bottom typography block first so the bottom scrim scales smoothly behind it
  const ribbonCenterY = POSTER_HEIGHT - 106;
  const ribbonTopY = ribbonCenterY - 23;

  const billing = buildBillingLines(treatment);
  const taglineText = treatment.tagline?.trim()
    ? `“${treatment.tagline.trim().replace(/^[“"]|[”"]$/g, '')}”`
    : '';
  const fittedTagline = taglineText
    ? fitTextBlock(
        ctx,
        taglineText,
        [26, 23, 20],
        (size) => `italic ${size}px Georgia, "Times New Roman", serif`,
        MAX_TEXT_WIDTH - 36,
        3
      )
    : { fontSize: 26, lines: [] };
  const taglineLineHeight = Math.round(fittedTagline.fontSize * 1.38);
  const taglineBlockHeight = fittedTagline.lines.length * taglineLineHeight;

  const titleText = treatment.title?.trim() || 'A Tinsel & Tropes Original';
  const fittedTitle = fitTextBlock(
    ctx,
    titleText,
    [68, 60, 52, 46, 40],
    (size) => `700 ${size}px Georgia, "Times New Roman", serif`,
    MAX_TEXT_WIDTH,
    3
  );
  const titleLineHeight = Math.round(fittedTitle.fontSize * 1.14);
  const titleBlockHeight = fittedTitle.lines.length * titleLineHeight;

  const secondaryCreditHeight = billing.secondary ? 30 : 0;
  const gapAboveRibbon = 28;
  const gapBetweenTaglineAndCredit =
    billing.secondary && fittedTagline.lines.length > 0 ? 18 : 0;
  const gapBetweenTitleAndTagline = fittedTagline.lines.length > 0 ? 22 : 0;

  const secondaryCreditY = ribbonTopY - gapAboveRibbon - 4;
  const taglineBottomAnchor =
    ribbonTopY -
    gapAboveRibbon -
    secondaryCreditHeight -
    gapBetweenTaglineAndCredit;
  const taglineStartY =
    taglineBottomAnchor - taglineBlockHeight + taglineLineHeight * 0.76;
  const titleTopY =
    taglineBottomAnchor -
    taglineBlockHeight -
    gapBetweenTitleAndTagline -
    titleBlockHeight;
  const titleStartY = titleTopY + titleLineHeight * 0.78;

  // 3. Smooth twilight/botanical top & bottom gradient scrims
  const topScrim = ctx.createLinearGradient(0, 0, 0, POSTER_HEIGHT * 0.3);
  topScrim.addColorStop(0, `rgba(${palette.scrimRgb}, 0.88)`);
  topScrim.addColorStop(0.58, `rgba(${palette.scrimRgb}, 0.44)`);
  topScrim.addColorStop(1, `rgba(${palette.scrimRgb}, 0)`);
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, POSTER_WIDTH, POSTER_HEIGHT * 0.32);

  const scrimStartY = Math.max(
    POSTER_HEIGHT * 0.36,
    Math.min(POSTER_HEIGHT * 0.5, titleTopY - 150)
  );
  const bottomScrim = ctx.createLinearGradient(
    0,
    scrimStartY,
    0,
    POSTER_HEIGHT
  );
  bottomScrim.addColorStop(0, `rgba(${palette.scrimRgb}, 0)`);
  bottomScrim.addColorStop(0.32, `rgba(${palette.scrimRgb}, 0.58)`);
  bottomScrim.addColorStop(0.7, `rgba(${palette.scrimRgb}, 0.9)`);
  bottomScrim.addColorStop(1, `rgba(${palette.scrimRgb}, 0.97)`);
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(0, scrimStartY, POSTER_WIDTH, POSTER_HEIGHT - scrimStartY);

  // 4. Brushed-gold inner filigree frame
  drawGoldFiligreeFrame(ctx, POSTER_WIDTH, POSTER_HEIGHT, palette);

  // 5. Top network header + Theatrical Star Billing
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = palette.goldLight;
  ctx.font = '700 17px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';
  drawTrackedTextCentered(
    ctx,
    networkEyebrow,
    centerX,
    84,
    4.6,
    MAX_TEXT_WIDTH - 24
  );

  // Subtle gold divider line beneath header
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = palette.goldStrokeOuter;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(centerX - 115, 108);
  ctx.lineTo(centerX + 115, 108);
  ctx.stroke();

  if (billing.primary) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = palette.inkPrimary;
    ctx.font = '600 18px system-ui, -apple-system, "Segoe UI", sans-serif';
    drawTrackedTextCentered(
      ctx,
      billing.primary,
      centerX,
      138,
      3.2,
      MAX_TEXT_WIDTH - 16
    );
  }
  ctx.restore();

  // 6. Bottom typography block: Title + Italic Tagline + Supporting Credit
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = palette.inkPrimary;
  ctx.font = `700 ${fittedTitle.fontSize}px Georgia, "Times New Roman", serif`;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 4;

  fittedTitle.lines.forEach((line, idx) => {
    ctx.fillText(line, centerX, titleStartY + idx * titleLineHeight);
  });

  if (fittedTagline.lines.length > 0) {
    ctx.fillStyle = palette.inkSecondary;
    ctx.font = `italic ${fittedTagline.fontSize}px Georgia, "Times New Roman", serif`;
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 2;

    fittedTagline.lines.forEach((line, idx) => {
      ctx.fillText(line, centerX, taglineStartY + idx * taglineLineHeight);
    });
  }

  if (billing.secondary) {
    ctx.fillStyle = palette.goldLight;
    ctx.font = '600 14px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    drawTrackedTextCentered(
      ctx,
      billing.secondary,
      centerX,
      secondaryCreditY,
      2.6,
      MAX_TEXT_WIDTH - 24
    );
  }
  ctx.restore();

  // 7. Pack-Driven Premiere Ribbon
  drawPremiereRibbon(ctx, centerX, ribbonCenterY, premiereRibbon, palette);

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
