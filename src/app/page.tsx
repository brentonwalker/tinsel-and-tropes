import { Suspense } from 'react';
import { StudioWorkspace } from '@/components/StudioWorkspace';
import { generateDeterministicTreatment } from '@/lib/engine/deterministic-engine';
import { MovieLeversSchema, type MovieLevers } from '@/lib/schemas';
import { DEFAULT_LEVERS } from '@/lib/season-packs';

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseIntClamped(
  raw: string | undefined,
  min: number,
  max: number,
  fallback: number
): number {
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

const FLAGSHIP_LEVERS: MovieLevers = {
  ...DEFAULT_LEVERS,
  seed: 'TINSEL-2026',
};
const FLAGSHIP_TREATMENT = generateDeterministicTreatment(FLAGSHIP_LEVERS);

async function DynamicStudioLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;

  const hasAnyParam = Object.keys(params).length > 0;
  if (!hasAnyParam) {
    return (
      <StudioWorkspace
        initialTreatment={FLAGSHIP_TREATMENT}
        initialLevers={FLAGSHIP_LEVERS}
      />
    );
  }

  const familyCast = {
    protagonistName: firstParam(params.fp),
    loveInterestName: firstParam(params.fl),
    meddlingElderName: firstParam(params.fe),
    petOrKidName: firstParam(params.fk),
    fianceName: firstParam(params.ff),
  };

  const hasFamilyCast = Object.values(familyCast).some(
    (v) => typeof v === 'string' && v.trim().length > 0
  );

  const parsed = MovieLeversSchema.safeParse({
    ...DEFAULT_LEVERS,
    protagonistArchetype:
      firstParam(params.p) ?? DEFAULT_LEVERS.protagonistArchetype,
    loveInterestArchetype:
      firstParam(params.l) ?? DEFAULT_LEVERS.loveInterestArchetype,
    crisis: firstParam(params.c) ?? DEFAULT_LEVERS.crisis,
    satireLevel: parseIntClamped(
      firstParam(params.s),
      1,
      3,
      DEFAULT_LEVERS.satireLevel
    ),
    flannelDensity: parseIntClamped(
      firstParam(params.f),
      1,
      5,
      DEFAULT_LEVERS.flannelDensity
    ),
    magicalRealism: parseIntClamped(
      firstParam(params.m),
      1,
      3,
      DEFAULT_LEVERS.magicalRealism
    ),
    fianceAwfulness: parseIntClamped(
      firstParam(params.a),
      1,
      5,
      DEFAULT_LEVERS.fianceAwfulness
    ),
    familyCast: hasFamilyCast ? familyCast : undefined,
    seed: firstParam(params.seed) ?? 'TINSEL-2026',
  });

  const initialLevers: MovieLevers = parsed.success
    ? parsed.data
    : FLAGSHIP_LEVERS;
  const initialTreatment = generateDeterministicTreatment(initialLevers);

  return (
    <StudioWorkspace
      initialTreatment={initialTreatment}
      initialLevers={initialLevers}
    />
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense
      fallback={
        <StudioWorkspace
          initialTreatment={FLAGSHIP_TREATMENT}
          initialLevers={FLAGSHIP_LEVERS}
        />
      }
    >
      <DynamicStudioLoader searchParams={searchParams} />
    </Suspense>
  );
}
