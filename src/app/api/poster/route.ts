import { NextResponse } from 'next/server';
import { z } from 'zod';

import { buildNanoBananaPosterPrompt } from '@/lib/posters';
import { MovieTreatmentSchema, type MovieTreatment } from '@/lib/schemas';

const GEMINI_IMAGE_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent';

const POSTER_REQUEST_TIMEOUT_MS = 25_000;
const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

const PosterRequestBodySchema = z.object({
  treatment: MovieTreatmentSchema,
});

interface GeminiImagePart {
  inlineData?: {
    mimeType?: string;
    data?: string;
  };
  inline_data?: {
    mime_type?: string;
    data?: string;
  };
}

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiImagePart[];
    };
  }>;
  error?: {
    message?: string;
    code?: number;
  };
}

function mapUpstreamErrorMessage(status: number): string {
  if (status === 401 || status === 403) {
    return 'Live poster generation credentials are invalid or unauthorized.';
  }
  if (status === 429) {
    return 'Live poster generation is temporarily rate-limited. Please try again in a moment.';
  }
  if (status >= 500) {
    return 'The Gemini image service is temporarily unavailable. Please try again shortly.';
  }
  return 'Could not generate custom poster artwork right now. You can still copy the prompt or upload a poster.';
}

export async function GET() {
  return NextResponse.json({
    liveGenerationEnabled: Boolean(
      process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()
    ),
  });
}

export async function POST(request: Request) {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          'Live poster generation is not configured on this deployment. Copy the poster prompt or upload your own artwork instead.',
      },
      { status: 501 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = PosterRequestBodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'A valid movie treatment payload is required to generate a poster.' },
      { status: 400 }
    );
  }

  const treatment: MovieTreatment = parsed.data.treatment;
  const prompt = buildNanoBananaPosterPrompt(treatment);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, POSTER_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(GEMINI_IMAGE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }],
          },
        ],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio: '2:3',
          },
        },
      }),
    });

    const data = (await response
      .json()
      .catch(() => null)) as GeminiGenerateContentResponse | null;

    if (!response.ok) {
      return NextResponse.json(
        { error: mapUpstreamErrorMessage(response.status) },
        { status: response.status === 429 ? 429 : 502 }
      );
    }

    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const imagePart = parts.find(
      (part) =>
        (typeof part.inlineData?.data === 'string' &&
          part.inlineData.data.length > 0) ||
        (typeof part.inline_data?.data === 'string' &&
          part.inline_data.data.length > 0)
    );
    const base64 =
      imagePart?.inlineData?.data ?? imagePart?.inline_data?.data;
    const rawMimeType =
      imagePart?.inlineData?.mimeType ??
      imagePart?.inline_data?.mime_type ??
      'image/png';
    const mimeType = ALLOWED_IMAGE_MIMES.has(rawMimeType)
      ? rawMimeType
      : 'image/png';

    if (!base64) {
      return NextResponse.json(
        { error: 'The image service did not return poster artwork. Please try again.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      imageUrl: `data:${mimeType};base64,${base64}`,
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error &&
      (error.name === 'AbortError' || error.name === 'TimeoutError');

    if (isTimeout) {
      return NextResponse.json(
        {
          error:
            'Poster generation timed out. Please try again or copy the prompt to generate externally.',
        },
        { status: 504 }
      );
    }

    console.error('[api/poster] Poster generation request failed.');
    return NextResponse.json(
      {
        error:
          'Could not reach the Gemini image service right now. Please try again shortly.',
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
