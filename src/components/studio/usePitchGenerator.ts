'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { generateDeterministicTreatment } from '@/lib/engine/deterministic-engine';
import {
  MovieTreatmentSchema,
  type LockedFields,
  type MovieLevers,
  type MovieTreatment,
} from '@/lib/schemas';
import { getSeasonPack } from '@/lib/season-packs';

export interface LockState {
  title: boolean;
  protagonist: boolean;
  loveInterest: boolean;
  crisis: boolean;
}

export const EMPTY_LOCKS: LockState = {
  title: false,
  protagonist: false,
  loveInterest: false,
  crisis: false,
};

const GENERATE_TIMEOUT_MS = 12_000;

function buildLockedFields(
  currentLocks: LockState,
  currentTreatment: MovieTreatment
): LockedFields | undefined {
  const locked: LockedFields = {};
  if (currentLocks.title) {
    locked.title = currentTreatment.title;
  }
  if (currentLocks.protagonist) {
    const protagonist = currentTreatment.characters.find(
      (c) => c.role === 'protagonist'
    );
    if (protagonist) locked.protagonist = protagonist;
  }
  if (currentLocks.loveInterest) {
    const loveInterest = currentTreatment.characters.find(
      (c) => c.role === 'love-interest'
    );
    if (loveInterest) locked.loveInterest = loveInterest;
  }
  return Object.keys(locked).length > 0 ? locked : undefined;
}

export interface UsePitchGeneratorOptions {
  initialTreatment: MovieTreatment;
  onSuccess?: (treatment: MovieTreatment) => void;
  onStatus?: (message: string) => void;
}

export function usePitchGenerator({
  initialTreatment,
  onSuccess,
  onStatus,
}: UsePitchGeneratorOptions) {
  const [treatment, setTreatment] = useState<MovieTreatment>(initialTreatment);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [ctaIndex, setCtaIndex] = useState(0);

  const treatmentRef = useRef<MovieTreatment>(initialTreatment);
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    treatmentRef.current = treatment;
  }, [treatment]);

  const abortInFlight = useCallback(() => {
    requestIdRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
  }, []);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, []);

  const replaceTreatment = useCallback(
    (nextTreatment: MovieTreatment) => {
      abortInFlight();
      treatmentRef.current = nextTreatment;
      setTreatment(nextTreatment);
      setErrorMsg(null);
    },
    [abortInFlight]
  );

  const generatePitch = useCallback(
    async (nextLevers: MovieLevers, currentLocks: LockState) => {
      // Invalidate and cancel any previous in-flight request
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;

      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsGenerating(true);
      setErrorMsg(null);

      // Only apply locks if staying within the same Season Pack
      const baseTreatment = treatmentRef.current;
      const samePack = baseTreatment.seasonPackId === nextLevers.seasonPackId;
      const lockedFields = samePack
        ? buildLockedFields(currentLocks, baseTreatment)
        : undefined;

      const payload: MovieLevers = {
        ...nextLevers,
        seed: undefined,
        lockedFields,
      };

      let timedOut = false;
      const timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, GENERATE_TIMEOUT_MS);

      try {
        let nextTreatment: MovieTreatment | undefined;

        try {
          const res = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal,
          });

          if (res.ok) {
            const rawJson: unknown = await res.json().catch(() => null);
            const candidate =
              rawJson &&
              typeof rawJson === 'object' &&
              'treatment' in rawJson
                ? (rawJson as { treatment?: unknown }).treatment
                : undefined;

            const parsed = MovieTreatmentSchema.safeParse(candidate);
            if (
              parsed.success &&
              parsed.data.seasonPackId === nextLevers.seasonPackId
            ) {
              nextTreatment = parsed.data;
            }
          }
        } catch {
          // If aborted by a newer request (not timeout), bail immediately
          if (requestId !== requestIdRef.current && !timedOut) {
            return;
          }
          // Network error, timeout, or invalid JSON: fall through to local deterministic engine
        } finally {
          clearTimeout(timeoutId);
        }

        // Guard against stale responses after rapid rerolls or Season Pack switches
        if (requestId !== requestIdRef.current) {
          return;
        }

        if (!nextTreatment) {
          nextTreatment = generateDeterministicTreatment(payload);
        }

        treatmentRef.current = nextTreatment;
        setTreatment(nextTreatment);
        setCtaIndex((prev) => prev + 1);

        const pack = getSeasonPack(nextTreatment.seasonPackId);
        onSuccess?.(nextTreatment);
        onStatus?.(`Greenlit new ${pack.name} pitch: ${nextTreatment.title}`);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }
        setErrorMsg(
          err instanceof Error ? err.message : 'Could not generate a new pitch.'
        );
      } finally {
        clearTimeout(timeoutId);
        if (requestId === requestIdRef.current) {
          if (abortControllerRef.current === controller) {
            abortControllerRef.current = null;
          }
          setIsGenerating(false);
        }
      }
    },
    [onStatus, onSuccess]
  );

  return {
    treatment,
    isGenerating,
    errorMsg,
    setErrorMsg,
    ctaIndex,
    generatePitch,
    replaceTreatment,
    abortInFlight,
  };
}
