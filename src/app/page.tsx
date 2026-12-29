import type { Metadata } from 'next';
import { Suspense } from 'react';
import { StudioWorkspace } from '@/components/StudioWorkspace';
import { generateDeterministicTreatment } from '@/lib/engine/deterministic-engine';
import {
  FLAGSHIP_LEVERS,
  buildOgImageUrl,
  decodeShareParams,
} from '@/lib/share-url';

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://tinsel-and-tropes.vercel.app';

const FLAGSHIP_TREATMENT = generateDeterministicTreatment(FLAGSHIP_LEVERS);

export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const params = await searchParams;
  const { levers, hasParams } = decodeShareParams(params);
  const treatment = hasParams
    ? generateDeterministicTreatment(levers)
    : FLAGSHIP_TREATMENT;

  const ogImageUrl = buildOgImageUrl(treatment, { origin: SITE_URL });
  const pageTitle = hasParams
    ? `${treatment.title} — Tinsel & Tropes`
    : 'Tinsel & Tropes — The Holiday Pitch Studio';
  const description = hasParams
    ? `${treatment.tagline} ${treatment.logline}`
    : 'Dial the flannel density, cast your family, and greenlight a complete cozy-prestige movie treatment—complete with 3-act beat sheet, 78-minute misunderstanding, cold read script, and living-room Couch Mode.';

  return {
    title: pageTitle,
    description,
    openGraph: {
      title: pageTitle,
      description,
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${treatment.title} — ${treatment.tagline}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description,
      images: [ogImageUrl],
    },
  };
}

async function DynamicStudioLoader({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const { levers, hasParams } = decodeShareParams(params);

  if (!hasParams) {
    return (
      <StudioWorkspace
        initialTreatment={FLAGSHIP_TREATMENT}
        initialLevers={FLAGSHIP_LEVERS}
      />
    );
  }

  const initialTreatment = generateDeterministicTreatment(levers);

  return (
    <StudioWorkspace
      initialTreatment={initialTreatment}
      initialLevers={levers}
    />
  );
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="studio-shell"
          aria-busy="true"
          aria-label="Loading Tinsel & Tropes Studio"
        />
      }
    >
      <DynamicStudioLoader searchParams={searchParams} />
    </Suspense>
  );
}
