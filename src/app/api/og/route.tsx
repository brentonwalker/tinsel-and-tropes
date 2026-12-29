import { ImageResponse } from 'next/og';
import type { NextRequest } from 'next/server';
import { generateDeterministicTreatment } from '@/lib/engine/deterministic-engine';
import { SeasonPackIdSchema, type SeasonPackId } from '@/lib/schemas';
import { decodeShareParams } from '@/lib/share-url';

export const alt = 'Tinsel & Tropes — Movie Poster Preview';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

interface OgSeasonPalette {
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  ribbonBg: string;
  gold: string;
  goldLight: string;
  inkPrimary: string;
  inkMuted: string;
  borderOuter: string;
  borderInner: string;
  eyebrow: string;
  premiereRibbon: string;
  seasonTag: string;
}

const OG_PALETTES: Record<SeasonPackId, OgSeasonPalette> = {
  christmas: {
    bgStart: '#0D241B',
    bgMid: '#18392B',
    bgEnd: '#0A1A13',
    ribbonBg: '#8E1E2D',
    gold: '#C49A45',
    goldLight: '#E8C97E',
    inkPrimary: '#FBF7EF',
    inkMuted: '#EFE2C4',
    borderOuter: 'rgba(196, 154, 69, 0.85)',
    borderInner: 'rgba(196, 154, 69, 0.38)',
    eyebrow: 'TINSEL & TROPES ORIGINAL',
    premiereRibbon: 'PREMIERES DEC 24 • 8/7c',
    seasonTag: 'HOLIDAY PITCH STUDIO',
  },
  'spring-wedding': {
    bgStart: '#1D3529',
    bgMid: '#2B4C3B',
    bgEnd: '#15281F',
    ribbonBg: '#A64B63',
    gold: '#D8B878',
    goldLight: '#F2DDA8',
    inkPrimary: '#FCF9F2',
    inkMuted: '#F3E5D8',
    borderOuter: 'rgba(216, 184, 120, 0.85)',
    borderInner: 'rgba(216, 184, 120, 0.38)',
    eyebrow: 'AISLE & ALIBI ORIGINAL',
    premiereRibbon: 'PREMIERES JUNE 14 • 8/7c',
    seasonTag: 'SPRING WEDDING STUDIO',
  },
  'autumn-harvest': {
    bgStart: '#2A1811',
    bgMid: '#452517',
    bgEnd: '#1D100B',
    ribbonBg: '#9E3E22',
    gold: '#D6A249',
    goldLight: '#F0C97D',
    inkPrimary: '#FCF7EE',
    inkMuted: '#EFE0C6',
    borderOuter: 'rgba(214, 162, 73, 0.85)',
    borderInner: 'rgba(214, 162, 73, 0.38)',
    eyebrow: 'TINSEL & TROPES ORIGINAL',
    premiereRibbon: 'PREMIERES OCT 18 • 8/7c',
    seasonTag: 'AUTUMN HARVEST STUDIO',
  },
  'summer-coastal': {
    bgStart: '#112538',
    bgMid: '#1C3D5A',
    bgEnd: '#0C1A28',
    ribbonBg: '#B84A39',
    gold: '#DFC07C',
    goldLight: '#F3DC9F',
    inkPrimary: '#FCF9F3',
    inkMuted: '#E9E2D0',
    borderOuter: 'rgba(223, 192, 124, 0.85)',
    borderInner: 'rgba(223, 192, 124, 0.38)',
    eyebrow: 'TINSEL & TROPES ORIGINAL',
    premiereRibbon: 'PREMIERES JULY 12 • 8/7c',
    seasonTag: 'COASTAL ROMANCE STUDIO',
  },
  'cozy-mystery': {
    bgStart: '#171C2B',
    bgMid: '#262E46',
    bgEnd: '#111420',
    ribbonBg: '#7E263A',
    gold: '#CFA75A',
    goldLight: '#EAD094',
    inkPrimary: '#FAF7F0',
    inkMuted: '#E6DEC8',
    borderOuter: 'rgba(207, 167, 90, 0.85)',
    borderInner: 'rgba(207, 167, 90, 0.38)',
    eyebrow: 'TINSEL & TROPES ORIGINAL',
    premiereRibbon: 'PREMIERES NOV 8 • 8/7c',
    seasonTag: 'COZY MYSTERY STUDIO',
  },
};

function clampText(raw: string | null | undefined, maxLen: number): string {
  if (!raw) return '';
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;

  const rawSeason = sp.get('season') ?? sp.get('sp') ?? sp.get('pack');
  const seasonParsed = SeasonPackIdSchema.safeParse(rawSeason);

  const directTitle = clampText(sp.get('title'), 96);
  const directTagline = clampText(sp.get('tagline'), 140);
  const directLead = clampText(sp.get('lead'), 48);
  const directMatch = clampText(sp.get('match'), 48);
  const directTown = clampText(sp.get('town'), 64);
  const directBadge = clampText(sp.get('badge'), 64);
  const directRibbon = clampText(sp.get('ribbon'), 48);

  let seasonId: SeasonPackId = seasonParsed.success
    ? seasonParsed.data
    : 'christmas';
  let title = directTitle;
  let tagline = directTagline;
  let lead = directLead;
  let match = directMatch;
  let town = directTown;
  let badge = directBadge;

  // If no direct title was provided, hydrate from share params (or flagship default)
  if (!title) {
    const { levers } = decodeShareParams(sp);
    const treatment = generateDeterministicTreatment(levers);
    seasonId = seasonParsed.success ? seasonParsed.data : treatment.seasonPackId;
    title = clampText(treatment.title, 96);
    tagline = tagline || clampText(treatment.tagline, 140);
    town = town || clampText(treatment.townName, 64);
    badge = badge || clampText(treatment.networkBadge, 64);
    const leadChar = treatment.characters.find((c) => c.role === 'protagonist');
    const matchChar = treatment.characters.find(
      (c) => c.role === 'love-interest'
    );
    lead = lead || clampText(leadChar?.name, 48);
    match = match || clampText(matchChar?.name, 48);
  }

  const palette = OG_PALETTES[seasonId] ?? OG_PALETTES.christmas;
  const ribbonText = directRibbon || palette.premiereRibbon;
  const eyebrowText = (badge || palette.eyebrow).toUpperCase();

  const titleFontSize =
    title.length > 52 ? 42 : title.length > 34 ? 50 : title.length > 22 ? 58 : 66;

  const billingText =
    lead && match
      ? `STARRING ${lead.toUpperCase()}  &  ${match.toUpperCase()}`
      : lead
        ? `STARRING ${lead.toUpperCase()}`
        : '';

  const formattedTagline = tagline
    ? `“${tagline.replace(/^[“"]|[”"]$/g, '')}”`
    : '';

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundImage: `linear-gradient(145deg, ${palette.bgStart} 0%, ${palette.bgMid} 52%, ${palette.bgEnd} 100%)`,
          padding: '28px',
          fontFamily: 'Georgia, serif',
          color: palette.inkPrimary,
          position: 'relative',
        }}
      >
        {/* Outer brushed-gold filigree border */}
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            border: `2px solid ${palette.borderOuter}`,
            padding: '10px',
            position: 'relative',
          }}
        >
          {/* Inner hairline border */}
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: `1px solid ${palette.borderInner}`,
              padding: '34px 64px 32px',
            }}
          >
            {/* Top Network Header */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  fontSize: '18px',
                  fontFamily: 'sans-serif',
                  fontWeight: 700,
                  letterSpacing: '5px',
                  color: palette.goldLight,
                }}
              >
                {eyebrowText}
              </div>
              <div
                style={{
                  width: '220px',
                  height: '2px',
                  backgroundColor: palette.gold,
                  opacity: 0.7,
                  marginTop: '14px',
                }}
              />
            </div>

            {/* Center Movie Title, Tagline & Billing */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                maxWidth: '980px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  textAlign: 'center',
                  justifyContent: 'center',
                  fontSize: `${titleFontSize}px`,
                  fontWeight: 700,
                  lineHeight: 1.12,
                  color: palette.inkPrimary,
                  textShadow: '0 4px 18px rgba(0, 0, 0, 0.55)',
                }}
              >
                {title}
              </div>

              {formattedTagline ? (
                <div
                  style={{
                    display: 'flex',
                    textAlign: 'center',
                    justifyContent: 'center',
                    fontSize: '25px',
                    fontStyle: 'italic',
                    lineHeight: 1.35,
                    color: palette.inkMuted,
                    marginTop: '18px',
                    maxWidth: '860px',
                  }}
                >
                  {formattedTagline}
                </div>
              ) : null}

              {billingText || town ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    marginTop: '24px',
                  }}
                >
                  {billingText ? (
                    <div
                      style={{
                        display: 'flex',
                        fontSize: '17px',
                        fontFamily: 'sans-serif',
                        fontWeight: 700,
                        letterSpacing: '3px',
                        color: palette.goldLight,
                      }}
                    >
                      {billingText}
                    </div>
                  ) : null}
                  {town ? (
                    <div
                      style={{
                        display: 'flex',
                        fontSize: '15px',
                        fontFamily: 'sans-serif',
                        letterSpacing: '2.5px',
                        color: palette.inkMuted,
                        opacity: 0.88,
                        marginTop: '8px',
                      }}
                    >
                      {`SET IN ${town.toUpperCase()}`}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Bottom Premiere Ribbon & Brand Footer */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: palette.ribbonBg,
                  border: `1.5px solid ${palette.gold}`,
                  padding: '10px 36px',
                  fontSize: '17px',
                  fontFamily: 'sans-serif',
                  fontWeight: 700,
                  letterSpacing: '3.5px',
                  color: palette.inkPrimary,
                  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.35)',
                }}
              >
                {ribbonText}
              </div>

              <div
                style={{
                  display: 'flex',
                  fontSize: '13px',
                  fontFamily: 'sans-serif',
                  letterSpacing: '3px',
                  color: palette.gold,
                  marginTop: '14px',
                  opacity: 0.9,
                }}
              >
                {`TINSEL & TROPES  •  ${palette.seasonTag}`}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
