'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { MovieLevers, MovieTreatment } from '@/lib/schemas';
import { compressImageFile } from '@/lib/vault';

export interface UseCustomPosterOptions {
  treatment: MovieTreatment;
  levers: MovieLevers;
  onStatus?: (message: string) => void;
  onError?: (message: string | null) => void;
}

export function useCustomPoster({
  treatment,
  levers,
  onStatus,
  onError,
}: UseCustomPosterOptions) {
  const [customPosterUrl, setCustomPosterUrl] = useState<string | null>(null);
  const [canGeneratePoster, setCanGeneratePoster] = useState(false);
  const [isGeneratingPoster, setIsGeneratingPoster] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const abortPosterGeneration = useCallback(() => {
    requestIdRef.current += 1;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGeneratingPoster(false);
  }, []);

  // Check once on mount whether live Nano Banana poster generation is configured
  useEffect(() => {
    let active = true;
    fetch('/api/poster')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            liveGenerationEnabled?: boolean;
            enabled?: boolean;
            available?: boolean;
            configured?: boolean;
          } | null
        ) => {
          if (!active || !data) return;
          if (
            data.liveGenerationEnabled ??
            data.enabled ??
            data.available ??
            data.configured
          ) {
            setCanGeneratePoster(true);
          }
        }
      )
      .catch(() => {
        // Optional feature; ignore network or missing-route errors
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, []);

  const handleAttachPosterFile = useCallback(
    async (file: File | Blob) => {
      onError?.(null);
      try {
        const compressedDataUrl = await compressImageFile(file);
        setCustomPosterUrl(compressedDataUrl);
        onStatus?.(`Attached custom poster artwork for ${treatment.title}`);
      } catch (err) {
        onError?.(
          err instanceof Error
            ? err.message
            : 'Could not read the selected poster image.'
        );
      }
    },
    [onError, onStatus, treatment.title]
  );

  // Global Cmd/Ctrl+V image paste handler so users can paste Gemini-generated posters directly
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void handleAttachPosterFile(file);
            return;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleAttachPosterFile]);

  const handleResetPoster = useCallback(() => {
    abortPosterGeneration();
    setCustomPosterUrl(null);
    onStatus?.(`Reset poster artwork for ${treatment.title}`);
  }, [abortPosterGeneration, onStatus, treatment.title]);

  const clearCustomPoster = useCallback(
    (nextUrl: string | null = null) => {
      abortPosterGeneration();
      setCustomPosterUrl(nextUrl);
    },
    [abortPosterGeneration]
  );

  const handleGeneratePoster = useCallback(async () => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsGeneratingPoster(true);
    onError?.(null);

    try {
      const res = await fetch('/api/poster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ treatment, levers }),
        signal: controller.signal,
      });

      const data = (await res.json().catch(() => null)) as {
        imageUrl?: string;
        dataUrl?: string;
        url?: string;
        src?: string;
        error?: string;
      } | null;

      if (requestId !== requestIdRef.current) return;

      if (!res.ok) {
        throw new Error(
          data?.error || 'Could not generate custom poster artwork.'
        );
      }

      const nextUrl =
        data?.imageUrl ?? data?.dataUrl ?? data?.url ?? data?.src;
      if (nextUrl) {
        setCustomPosterUrl(nextUrl);
        onStatus?.(`Generated custom poster for ${treatment.title}`);
      }
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      if (err instanceof Error && err.name === 'AbortError') return;
      onError?.(
        err instanceof Error
          ? err.message
          : 'Could not generate custom poster artwork.'
      );
    } finally {
      if (requestId === requestIdRef.current) {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsGeneratingPoster(false);
      }
    }
  }, [levers, onError, onStatus, treatment]);

  return {
    customPosterUrl,
    canGeneratePoster,
    isGeneratingPoster,
    handleAttachPosterFile,
    handleResetPoster,
    handleGeneratePoster,
    clearCustomPoster,
  };
}
