import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { POST } from '@/app/api/generate/route';
import { MovieTreatmentSchema } from '@/lib/schemas';

const ENV_KEYS = [
  'GOOGLE_GENERATIVE_AI_API_KEY',
  'OPENAI_API_KEY',
  'GEMINI_MODEL',
  'OPENAI_MODEL',
] as const;

describe('POST /api/generate route', () => {
  const savedEnv: Partial<Record<(typeof ENV_KEYS)[number], string>> = {};

  beforeEach(() => {
    for (const key of ENV_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of ENV_KEYS) {
      const prev = savedEnv[key];
      if (prev === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = prev;
      }
    }
  });

  it('returns a valid deterministic treatment when no AI API keys are configured', async () => {
    const request = new Request('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seed: 'API-TEST-2026',
        seasonPackId: 'christmas',
        satireLevel: 2,
        flannelDensity: 4,
        magicalRealism: 2,
        fianceAwfulness: 3,
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
    expect(response.headers.get('X-Generation-Mode')).toBe('deterministic');
    expect(response.headers.get('X-Treatment-Seed')).toBe('API-TEST-2026');
    expect(response.headers.get('X-Treatment-Id')).toBe('tr-api-test-2026');

    const json = (await response.json()) as { treatment: unknown };
    const parsed = MovieTreatmentSchema.safeParse(json.treatment);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.seed).toBe('API-TEST-2026');
      expect(parsed.data.generationMode).toBe('deterministic');
      expect(parsed.data.bingoCard).toHaveLength(9);
      expect(parsed.data.bingoCard[4].isFreeSpace).toBe(true);
    }
  });

  it('accepts an empty JSON object using schema defaults', async () => {
    const request = new Request('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);

    const json = (await response.json()) as { treatment: unknown };
    const parsed = MovieTreatmentSchema.safeParse(json.treatment);
    expect(parsed.success).toBe(true);
  });

  it('honors two-hander cast toggles and Family Cast overrides', async () => {
    const request = new Request('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seed: 'API-TWO-HANDER-01',
        hasFiance: false,
        hasMeddlingElder: false,
        companionType: 'none',
        familyCast: {
          protagonistName: 'Aunt Linda',
          loveInterestName: 'Uncle Gary',
        },
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);

    const json = (await response.json()) as { treatment: unknown };
    const parsed = MovieTreatmentSchema.safeParse(json.treatment);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.characters).toHaveLength(2);
      expect(parsed.data.fianceVillainArc).toBeUndefined();
      expect(parsed.data.characters[0].name).toBe('Aunt Linda');
      expect(parsed.data.characters[1].name).toBe('Uncle Gary');
    }
  });

  it('returns 400 on malformed JSON body', async () => {
    const request = new Request('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{not-valid-json',
    });

    const response = await POST(request);
    expect(response.status).toBe(400);

    const json = (await response.json()) as { error?: string };
    expect(json.error).toBeTruthy();
  });

  it('returns 400 with validation issues on invalid lever payload', async () => {
    const request = new Request('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        seasonPackId: 'nonexistent-pack',
        satireLevel: 99,
        flannelDensity: 0,
        companionType: 'velociraptor',
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);

    const json = (await response.json()) as {
      error?: string;
      issues?: unknown[];
    };
    expect(json.error).toBeTruthy();
    expect(Array.isArray(json.issues)).toBe(true);
    expect((json.issues ?? []).length).toBeGreaterThanOrEqual(1);
  });
});
