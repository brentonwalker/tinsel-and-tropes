import { NextResponse } from 'next/server';

import { buildNanoBananaPosterPrompt } from '@/lib/posters';
import type { MovieTreatment } from '@/lib/schemas';

const GEMINI_IMAGE_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent';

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
  };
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
          'Add GOOGLE_GENERATIVE_AI_API_KEY in Vercel environment variables to unlock live Nano Banana poster generation.',
      },
      { status: 501 }
    );
  }

  let body: { treatment?: MovieTreatment };
  try {
    body = (await request.json()) as { treatment?: MovieTreatment };
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const treatment = body?.treatment;
  if (!treatment || typeof treatment.title !== 'string' || !treatment.title.trim()) {
    return NextResponse.json(
      { error: 'A valid movie treatment payload is required.' },
      { status: 400 }
    );
  }

  const prompt = buildNanoBananaPosterPrompt(treatment);

  try {
    const response = await fetch(GEMINI_IMAGE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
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

    const data = (await response.json()) as GeminiGenerateContentResponse;

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data.error?.message ||
            `Nano Banana poster request failed (${response.status}).`,
        },
        { status: 502 }
      );
    }

    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const imagePart = parts.find(
      (part) => part.inlineData?.data || part.inline_data?.data
    );
    const base64 =
      imagePart?.inlineData?.data ?? imagePart?.inline_data?.data;
    const mimeType =
      imagePart?.inlineData?.mimeType ??
      imagePart?.inline_data?.mime_type ??
      'image/png';

    if (!base64) {
      return NextResponse.json(
        { error: 'Nano Banana did not return an image payload.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      imageUrl: `data:${mimeType};base64,${base64}`,
    });
  } catch (error) {
    console.error('[api/poster] Nano Banana generation failed:', error);
    return NextResponse.json(
      { error: 'Could not reach Gemini Nano Banana image service.' },
      { status: 502 }
    );
  }
}
