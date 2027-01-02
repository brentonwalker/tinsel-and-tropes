import { google } from '@ai-sdk/google';
import { openai } from '@ai-sdk/openai';
import { generateText, Output } from 'ai';
import { NextResponse } from 'next/server';

import { assembleDeterministicTreatment } from '@/lib/engine/deterministic-engine';
import { buildTreatmentPrompts } from '@/lib/engine/prompt-builder';
import { buildStoryBible, type StoryBible } from '@/lib/engine/seed-engine';
import {
  AiTreatmentPayloadSchema,
  MovieLeversSchema,
  type AiTreatmentPayload,
  type BingoSquare,
  type CharacterProfile,
  type MovieTreatment,
} from '@/lib/schemas';
import { getSeasonPack } from '@/lib/season-packs';

const AI_GENERATION_TIMEOUT_MS = 25_000;

function selectLanguageModel() {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
    return google(process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash');
  }
  if (process.env.OPENAI_API_KEY?.trim()) {
    return openai(process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini');
  }
  return null;
}

/**
 * Guarantees a 9-square (3x3) Bingo card with center index 4 marked as Free Space.
 */
function normalizeBingoCard(
  candidate: BingoSquare[] | undefined,
  fallback: BingoSquare[],
  fallbackFreeSpace: string
): BingoSquare[] {
  const source =
    candidate && candidate.length === 9 ? candidate : fallback;

  return source.slice(0, 9).map((square, index) => ({
    id: `bingo-${index}`,
    text:
      square.text.trim() ||
      fallback[index]?.text ||
      (index === 4 ? fallbackFreeSpace : 'Seasonal Miracle'),
    isFreeSpace: index === 4,
  }));
}

/**
 * Reconciles AI-generated characters against the StoryBible's exact active ensemble:
 * - Guarantees exact count and canonical role order (no hallucinated omitted roles)
 * - Strictly enforces lockedFields (protagonist/loveInterest) verbatim
 * - Strictly enforces familyCast custom names
 */
function normalizeCharacters(
  aiCharacters: CharacterProfile[],
  bible: StoryBible
): CharacterProfile[] {
  const locked = bible.levers.lockedFields;
  const family = bible.levers.familyCast;

  return bible.characters.map((canonChar, idx) => {
    if (canonChar.role === 'protagonist' && locked?.protagonist) {
      return { ...locked.protagonist, role: 'protagonist' };
    }
    if (canonChar.role === 'love-interest' && locked?.loveInterest) {
      return { ...locked.loveInterest, role: 'love-interest' };
    }

    const matched =
      aiCharacters.find((c) => c.role === canonChar.role) ??
      aiCharacters[idx] ??
      canonChar;

    let forcedName = matched.name?.trim() || canonChar.name;
    if (canonChar.role === 'protagonist' && family?.protagonistName) {
      forcedName = family.protagonistName;
    } else if (canonChar.role === 'love-interest' && family?.loveInterestName) {
      forcedName = family.loveInterestName;
    } else if (canonChar.role === 'big-city-fiance' && family?.fianceName) {
      forcedName = family.fianceName;
    } else if (
      canonChar.role === 'meddling-elder' &&
      family?.meddlingElderName
    ) {
      forcedName = family.meddlingElderName;
    } else if (
      canonChar.role === 'matchmaking-companion' &&
      family?.petOrKidName
    ) {
      forcedName = family.petOrKidName;
    }

    return {
      ...canonChar,
      ...matched,
      name: forcedName,
      role: canonChar.role,
    };
  });
}

/**
 * Merges AI-generated creative payload with server-owned metadata and
 * strictly enforces lockedFields, familyCast, character roles, and single-lead rules.
 */
function finalizeAiTreatment(
  payload: AiTreatmentPayload,
  bible: StoryBible
): MovieTreatment {
  const locked = bible.levers.lockedFields;
  const characters = normalizeCharacters(payload.characters, bible);

  // Never allow a ghost fianceVillainArc when the protagonist is single
  const fianceVillainArc = bible.fiance
    ? payload.fianceVillainArc
    : undefined;

  return {
    ...payload,
    id: `tr-${bible.seed.toLowerCase()}`,
    seasonPackId: bible.pack.id,
    seed: bible.seed,
    generationMode: 'ai',
    rating: 'TV-G',
    networkBadge: payload.networkBadge?.trim() || bible.networkBadge,
    title: locked?.title?.trim() ? locked.title.trim() : payload.title,
    fianceVillainArc,
    characters,
    bingoCard: normalizeBingoCard(
      payload.bingoCard,
      bible.bingoCard,
      bible.pack.seedTables.freeSpaceLabel
    ),
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body' },
      { status: 400 }
    );
  }

  const parsed = MovieLeversSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Invalid movie levers payload',
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const levers = parsed.data;
  const pack = getSeasonPack(levers.seasonPackId);
  const bible = buildStoryBible(pack, levers);
  const model = selectLanguageModel();

  if (model) {
    try {
      const { system, prompt } = buildTreatmentPrompts(bible);
      const result = await generateText({
        model,
        system,
        prompt,
        abortSignal: AbortSignal.timeout(AI_GENERATION_TIMEOUT_MS),
        output: Output.object({
          schema: AiTreatmentPayloadSchema,
        }),
      });

      const treatment = finalizeAiTreatment(result.output, bible);

      return NextResponse.json(
        { treatment },
        {
          status: 200,
          headers: {
            'X-Generation-Mode': treatment.generationMode,
            'X-Treatment-Seed': treatment.seed,
            'X-Treatment-Id': treatment.id,
          },
        }
      );
    } catch (error) {
      console.warn(
        '[Tinsel & Tropes] AI generation failed; falling back to deterministic engine:',
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  const treatment = assembleDeterministicTreatment(bible);

  return NextResponse.json(
    { treatment },
    {
      status: 200,
      headers: {
        'X-Generation-Mode': treatment.generationMode,
        'X-Treatment-Seed': treatment.seed,
        'X-Treatment-Id': treatment.id,
      },
    }
  );
}
