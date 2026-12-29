'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { MovieLevers, MovieTreatment } from '@/lib/schemas';
import {
  deletePitchFromVault,
  listSavedPitches,
  savePitchToVault,
  type SavedPitch,
} from '@/lib/vault';

export interface UseStudioVaultOptions {
  treatment: MovieTreatment;
  levers: MovieLevers;
  customPosterUrl: string | null;
  onStatus?: (message: string) => void;
  onError?: (message: string | null) => void;
}

export function useStudioVault({
  treatment,
  levers,
  customPosterUrl,
  onStatus,
  onError,
}: UseStudioVaultOptions) {
  const [savedPitches, setSavedPitches] = useState<SavedPitch[]>([]);

  useEffect(() => {
    let active = true;
    listSavedPitches()
      .then((items) => {
        if (active) setSavedPitches(items);
      })
      .catch(() => {
        // Vault gracefully degrades if storage is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSavePitch = useCallback(async () => {
    onError?.(null);
    try {
      const existing = savedPitches.find((item) => item.id === treatment.id);
      const entry: SavedPitch = {
        id: treatment.id,
        savedAt: Date.now(),
        seasonPackId: treatment.seasonPackId ?? levers.seasonPackId,
        treatment,
        levers,
        customPosterDataUrl: customPosterUrl,
        ...(existing?.greenlit ? { greenlit: true } : {}),
      };
      await savePitchToVault(entry);
      const updated = await listSavedPitches();
      setSavedPitches(updated);
      onStatus?.(`Saved "${treatment.title}" to your local Vault`);
    } catch (err) {
      onError?.(
        err instanceof Error
          ? err.message
          : 'Could not save this pitch to your local browser vault.'
      );
    }
  }, [customPosterUrl, levers, onError, onStatus, savedPitches, treatment]);

  const handleGreenlightSave = useCallback(async () => {
    onError?.(null);
    try {
      const entry: SavedPitch = {
        id: treatment.id,
        savedAt: Date.now(),
        seasonPackId: treatment.seasonPackId ?? levers.seasonPackId,
        treatment,
        levers,
        customPosterDataUrl: customPosterUrl,
        greenlit: true,
      };
      await savePitchToVault(entry);
      const updated = await listSavedPitches();
      setSavedPitches(updated);
      onStatus?.(`Greenlit and saved "${treatment.title}" to your local Vault`);
    } catch (err) {
      onError?.(
        err instanceof Error
          ? err.message
          : 'Could not save this greenlit pitch to your local browser vault.'
      );
    }
  }, [customPosterUrl, levers, onError, onStatus, treatment]);

  const handleDeleteSavedPitch = useCallback(
    async (id: string) => {
      try {
        await deletePitchFromVault(id);
        setSavedPitches((prev) => prev.filter((item) => item.id !== id));
        onStatus?.('Removed pitch from Saved Vault');
      } catch {
        onError?.('Could not delete pitch from local Vault.');
      }
    },
    [onError, onStatus]
  );

  const isCurrentSaved = useMemo(
    () =>
      savedPitches.some(
        (item) =>
          item.id === treatment.id &&
          (item.customPosterDataUrl ?? null) === (customPosterUrl ?? null)
      ),
    [customPosterUrl, savedPitches, treatment.id]
  );

  const isCurrentGreenlitSaved = useMemo(
    () =>
      savedPitches.some(
        (item) => item.id === treatment.id && Boolean(item.greenlit)
      ),
    [savedPitches, treatment.id]
  );

  return {
    savedPitches,
    isCurrentSaved,
    isCurrentGreenlitSaved,
    handleSavePitch,
    handleGreenlightSave,
    handleDeleteSavedPitch,
  };
}
