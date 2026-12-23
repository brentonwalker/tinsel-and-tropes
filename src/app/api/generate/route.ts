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
  type MovieTreatment,
} from '@/lib/schemas';
import { getSeasonPack } from '@/lib/season-packs';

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
  fallback: BingoSquare[]
): BingoSquare[] {
  const source =
    candidate && candidate.length === 9 ? candidate : fallback;

  return source.slice(0, 9).map((square, index) => ({
    id: `bingo-${index}`,
    text: square.text.trim() || fallback[index]?.text || 'Holiday Miracle',
    isFreeSpace: index === 4,
  }));
}

/**
 * Merges AI-generated creative payload with server-owned metadata and
 * strictly enforces any lockedFields so Lock & Reroll has zero drift.
 */
function finalizeAiTreatment(
  payload: AiTreatmentPayload,
  bible: StoryBible
): MovieTreatment {
  const locked = bible.levers.lockedFields;
  const characters = [...payload.characters];

  if (locked?.protagonist) {
    characters[0] = { ...locked.protagonist, role: 'protagonist' };
  }
  if (locked?.loveInterest) {
    characters[1] = { ...locked.loveInterest, role: 'love-interest' };
  }

  return {
    ...payload,
    id: `tr-${bible.seed.toLowerCase()}`,
    seasonPackId: bible.pack.id,
    seed: bible.seed,
    generationMode: 'ai',
    rating: 'TV-G',
    title: locked?.title?.trim() ? locked.title.trim() : payload.title,
    characters,
    bingoCard: normalizeBingoCard(payload.bingoCard, bible.bingoCard),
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
