'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PanelLeftOpen, SlidersHorizontal, X } from 'lucide-react';
import type {
  LockedFields,
  MovieLevers,
  MovieTreatment,
} from '@/lib/schemas';
import { generateDeterministicTreatment } from '@/lib/engine/deterministic-engine';
import { getMatchedPoster } from '@/lib/posters';
import { DEFAULT_LEVERS, getSeasonPack } from '@/lib/season-packs';
import {
  compressImageFile,
  deletePitchFromVault,
  listSavedPitches,
  savePitchToVault,
  type SavedPitch,
} from '@/lib/vault';
import { HeaderMasthead } from './chrome/HeaderMasthead';
import { MobileActionBar } from './chrome/MobileActionBar';
import { SnowfallOverlay } from './chrome/SnowfallOverlay';
import { PitchDossier } from './dossier/PitchDossier';
import { WritersRoomMixer } from './mixer/WritersRoomMixer';
import { CouchModeOverlay } from './modals/CouchModeOverlay';
import { PosterLightboxModal } from './modals/PosterLightboxModal';
import { SavedVaultModal } from './modals/SavedVaultModal';
import { ShareModal } from './modals/ShareModal';
import { StudioExtrasModal } from './modals/StudioExtrasModal';
import { TableReadModal } from './modals/TableReadModal';

const WHIMSICAL_CTA_LABELS = [
  'Cue the Snowfall!',
  'Unleash the Flannel',
  'Pour the Cocoa & Pitch',
  'Summon the Gazebo',
  'Roll the Sleigh Bells',
  'Bake the Plot',
  'Cue the 78-Min Twist',
  'Greenlight This Miracle',
] as const;

export interface StudioWorkspaceProps {
  initialTreatment: MovieTreatment;
  initialLevers: MovieLevers;
}

interface LockState {
  title: boolean;
  protagonist: boolean;
  loveInterest: boolean;
  crisis: boolean;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandomId(options: { id: string }[]): string {
  if (options.length === 0) return 'random';
  return options[Math.floor(Math.random() * options.length)].id;
}

export function StudioWorkspace({
  initialTreatment,
  initialLevers,
}: StudioWorkspaceProps) {
  const [levers, setLevers] = useState<MovieLevers>(initialLevers);
  const [treatment, setTreatment] = useState<MovieTreatment>(initialTreatment);
  const [locks, setLocks] = useState<LockState>({
    title: false,
    protagonist: false,
    loveInterest: false,
    crisis: false,
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState('');

  const [reducedMotion, setReducedMotion] = useState(false);
  const [snowfallEnabled, setSnowfallEnabled] = useState(false);

  const [couchOpen, setCouchOpen] = useState(false);
  const [tableReadOpen, setTableReadOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [extrasOpen, setExtrasOpen] = useState(false);
  const [posterLightboxOpen, setPosterLightboxOpen] = useState(false);
  const [mixerCollapsed, setMixerCollapsed] = useState(false);
  const [mobileMixerOpen, setMobileMixerOpen] = useState(false);

  const [savedPitches, setSavedPitches] = useState<SavedPitch[]>([]);
  const [ctaIndex, setCtaIndex] = useState(0);

  const [customPosterUrl, setCustomPosterUrl] = useState<string | null>(null);
  const [canGeneratePoster, setCanGeneratePoster] = useState(false);
  const [isGeneratingPoster, setIsGeneratingPoster] = useState(false);

  const mobileDrawerRef = useRef<HTMLDialogElement>(null);

  const activePack = useMemo(
    () => getSeasonPack(levers.seasonPackId),
    [levers.seasonPackId]
  );

  const poster = useMemo(
    () => getMatchedPoster(levers, treatment),
    [levers, treatment]
  );

  const ctaLabel = WHIMSICAL_CTA_LABELS[ctaIndex % WHIMSICAL_CTA_LABELS.length];

  // Load locally saved pitches from IndexedDB Vault on mount
  useEffect(() => {
    let active = true;
    listSavedPitches()
      .then((items) => {
        if (active) setSavedPitches(items);
      })
      .catch(() => {
        // IndexedDB may be unavailable in private/restricted contexts
      });
    return () => {
      active = false;
    };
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

  // Sync reduced-motion media query
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setSnowfallEnabled(false);
      }
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  // Native <dialog> lifecycle for Mobile Mixer Drawer (with Safari light-dismiss fallback)
  useEffect(() => {
    const dialog = mobileDrawerRef.current;
    if (!dialog) return;

    if (mobileMixerOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [mobileMixerOpen]);

  useEffect(() => {
    const dialog = mobileDrawerRef.current;
    if (!dialog) return;

    const handleClose = () => setMobileMixerOpen(false);
    dialog.addEventListener('close', handleClose);

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    const needsFallback =
      typeof HTMLDialogElement !== 'undefined' &&
      !('closedBy' in HTMLDialogElement.prototype);
    if (needsFallback) {
      dialog.addEventListener('pointerdown', handlePointerDown);
      dialog.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      if (needsFallback) {
        dialog.removeEventListener('pointerdown', handlePointerDown);
        dialog.removeEventListener('pointerup', handlePointerUp);
      }
    };
  }, []);

  const buildLockedFields = useCallback(
    (currentLocks: LockState, currentTreatment: MovieTreatment): LockedFields | undefined => {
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
    },
    []
  );

  const generatePitch = useCallback(
    async (nextLevers: MovieLevers, currentLocks: LockState) => {
      setIsGenerating(true);
      setErrorMsg(null);

      try {
        const lockedFields = buildLockedFields(currentLocks, treatment);
        const payload: MovieLevers = {
          ...nextLevers,
          seed: undefined,
          lockedFields,
        };

        let nextTreatment: MovieTreatment | undefined;
        try {
          const res = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            const data = (await res.json()) as { treatment?: MovieTreatment };
            nextTreatment = data.treatment;
          }
        } catch {
          // Network or sandbox restriction: fall through to local deterministic engine
        }

        if (!nextTreatment) {
          nextTreatment = generateDeterministicTreatment(payload);
        }

        setTreatment(nextTreatment);
        setCustomPosterUrl(null);
        setCtaIndex((prev) => (prev + 1) % WHIMSICAL_CTA_LABELS.length);
        setLiveStatus(`Greenlit new holiday pitch: ${nextTreatment.title}`);
        setMobileMixerOpen(false);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Could not generate a new pitch.'
        );
      } finally {
        setIsGenerating(false);
      }
    },
    [buildLockedFields, treatment]
  );

  const handleAttachPosterFile = useCallback(
    async (file: File | Blob) => {
      setErrorMsg(null);
      try {
        const compressedDataUrl = await compressImageFile(file);
        setCustomPosterUrl(compressedDataUrl);
        setLiveStatus(`Attached custom poster artwork for ${treatment.title}`);
      } catch (err) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'Could not read the selected poster image.'
        );
      }
    },
    [treatment.title]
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
    setCustomPosterUrl(null);
    setLiveStatus(`Reset poster artwork for ${treatment.title}`);
  }, [treatment.title]);

  const handleSavePitch = useCallback(async () => {
    setErrorMsg(null);
    try {
      const existing = savedPitches.find((item) => item.id === treatment.id) as
        | (SavedPitch & { greenlit?: boolean })
        | undefined;
      const entry: SavedPitch & { greenlit?: boolean } = {
        id: treatment.id,
        savedAt: Date.now(),
        treatment,
        levers,
        customPosterDataUrl: customPosterUrl,
        ...(existing?.greenlit ? { greenlit: true } : {}),
      };
      await savePitchToVault(entry);
      const updated = await listSavedPitches();
      setSavedPitches(updated);
      setLiveStatus(`Saved "${treatment.title}" to your local Vault`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not save this pitch to your local browser vault.'
      );
    }
  }, [customPosterUrl, levers, savedPitches, treatment]);

  const handleGreenlightSave = useCallback(async () => {
    setErrorMsg(null);
    try {
      const entry: SavedPitch & { greenlit?: boolean } = {
        id: treatment.id,
        savedAt: Date.now(),
        treatment,
        levers,
        customPosterDataUrl: customPosterUrl,
        greenlit: true,
      };
      await savePitchToVault(entry);
      const updated = await listSavedPitches();
      setSavedPitches(updated);
      setLiveStatus(`Greenlit and saved "${treatment.title}" to your local Vault`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not save this greenlit pitch to your local browser vault.'
      );
    }
  }, [customPosterUrl, levers, treatment]);

  const handleLoadSavedPitch = useCallback((pitch: SavedPitch) => {
    setLevers(pitch.levers);
    setTreatment(pitch.treatment);
    setCustomPosterUrl(pitch.customPosterDataUrl ?? null);
    setLocks({
      title: false,
      protagonist: false,
      loveInterest: false,
      crisis: false,
    });
    setVaultOpen(false);
    setLiveStatus(`Loaded "${pitch.treatment.title}" from Saved Vault`);
  }, []);

  const handleDeleteSavedPitch = useCallback(async (id: string) => {
    try {
      await deletePitchFromVault(id);
      setSavedPitches((prev) => prev.filter((item) => item.id !== id));
      setLiveStatus('Removed pitch from Saved Vault');
    } catch {
      setErrorMsg('Could not delete pitch from local Vault.');
    }
  }, []);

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
        (item) =>
          item.id === treatment.id &&
          Boolean((item as SavedPitch & { greenlit?: boolean }).greenlit)
      ),
    [savedPitches, treatment.id]
  );

  const handleGeneratePoster = useCallback(async () => {
    setIsGeneratingPoster(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/poster', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ treatment, levers }),
      });
      if (!res.ok) {
        throw new Error('Could not generate custom poster artwork.');
      }
      const data = (await res.json()) as {
        imageUrl?: string;
        dataUrl?: string;
        url?: string;
        src?: string;
      };
      const nextUrl = data.imageUrl ?? data.dataUrl ?? data.url ?? data.src;
      if (nextUrl) {
        setCustomPosterUrl(nextUrl);
        setLiveStatus(`Generated custom poster for ${treatment.title}`);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not generate custom poster artwork.'
      );
    } finally {
      setIsGeneratingPoster(false);
    }
  }, [levers, treatment]);

  const handleUpdateLevers = useCallback((patch: Partial<MovieLevers>) => {
    setLevers((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleLock = useCallback(
    (key: 'title' | 'protagonist' | 'loveInterest' | 'crisis') => {
      setLocks((prev) => ({ ...prev, [key]: !prev[key] }));
    },
    []
  );

  const handleResetAll = useCallback(() => {
    setLevers({ ...DEFAULT_LEVERS });
    setLocks({
      title: false,
      protagonist: false,
      loveInterest: false,
      crisis: false,
    });
  }, []);

  const handleGreenlight = useCallback(() => {
    void generatePitch(levers, locks);
  }, [generatePitch, levers, locks]);

  const handleSpin = useCallback(() => {
    const genderChoices = ['female', 'male', 'random'] as const;
    const companionChoices = ['dog', 'kid', 'none', 'random'] as const;

    const spunLevers: MovieLevers = {
      ...levers,
      protagonistArchetype: locks.protagonist
        ? levers.protagonistArchetype
        : pickRandomId(activePack.levers.protagonistArchetypes),
      loveInterestArchetype: locks.loveInterest
        ? levers.loveInterestArchetype
        : pickRandomId(activePack.levers.loveInterestArchetypes),
      crisis: locks.crisis
        ? levers.crisis
        : pickRandomId(activePack.levers.crises),
      protagonistGender: locks.protagonist
        ? levers.protagonistGender
        : genderChoices[Math.floor(Math.random() * genderChoices.length)],
      loveInterestGender: locks.loveInterest
        ? levers.loveInterestGender
        : genderChoices[Math.floor(Math.random() * genderChoices.length)],
      hasFiance: Math.random() < 0.65,
      hasMeddlingElder: Math.random() < 0.8,
      companionType:
        companionChoices[Math.floor(Math.random() * companionChoices.length)],
      satireLevel: randomInt(1, 3),
      flannelDensity: randomInt(1, 5),
      magicalRealism: randomInt(1, 3),
      fianceAwfulness: randomInt(1, 5),
    };
    setLevers(spunLevers);
    void generatePitch(spunLevers, locks);
  }, [activePack.levers, generatePitch, levers, locks]);

  const shareUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set('seed', treatment.seed);
    params.set('p', levers.protagonistArchetype);
    params.set('l', levers.loveInterestArchetype);
    params.set('c', levers.crisis);
    params.set('pg', levers.protagonistGender ?? 'female');
    params.set('lg', levers.loveInterestGender ?? 'male');
    params.set('hf', levers.hasFiance === false ? '0' : '1');
    params.set('he', levers.hasMeddlingElder === false ? '0' : '1');
    params.set('ct', levers.companionType ?? 'random');
    params.set('s', String(levers.satireLevel));
    params.set('f', String(levers.flannelDensity));
    params.set('m', String(levers.magicalRealism));
    params.set('a', String(levers.fianceAwfulness));
    if (levers.familyCast?.protagonistName) {
      params.set('fp', levers.familyCast.protagonistName);
    }
    if (levers.familyCast?.loveInterestName) {
      params.set('fl', levers.familyCast.loveInterestName);
    }
    if (levers.familyCast?.meddlingElderName) {
      params.set('fe', levers.familyCast.meddlingElderName);
    }
    if (levers.familyCast?.petOrKidName) {
      params.set('fk', levers.familyCast.petOrKidName);
    }
    if (levers.familyCast?.fianceName) {
      params.set('ff', levers.familyCast.fianceName);
    }
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    }
    return `/?${params.toString()}`;
  }, [levers, treatment.seed]);

  const activeBadgeCount = useMemo(() => {
    const lockCount = Object.values(locks).filter(Boolean).length;
    const familyCount = Object.values(levers.familyCast ?? {}).filter(
      (v) => typeof v === 'string' && v.trim().length > 0
    ).length;
    return lockCount + familyCount;
  }, [levers.familyCast, locks]);

  return (
    <div className="studio-shell">
      <SnowfallOverlay enabled={snowfallEnabled && !reducedMotion} />

      <HeaderMasthead
        activePack={activePack}
        snowfallEnabled={snowfallEnabled}
        reducedMotion={reducedMotion}
        savedCount={savedPitches.length}
        onToggleSnowfall={() => setSnowfallEnabled((v) => !v)}
        onOpenExtras={() => setExtrasOpen(true)}
        onOpenVault={() => setVaultOpen(true)}
        onOpenCouchMode={() => setCouchOpen(true)}
      />

      <div className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </div>

      <div
        className={`studio-workspace${mixerCollapsed ? ' studio-workspace--collapsed' : ''}`}
      >
        {/* Desktop Sticky Writers' Room Mixer */}
        {!mixerCollapsed && (
          <aside className="mixer-rail" aria-label="Writers' Room Controls">
            <WritersRoomMixer
              pack={activePack}
              levers={levers}
              locks={locks}
              isGenerating={isGenerating}
              ctaLabel={ctaLabel}
              onUpdateLevers={handleUpdateLevers}
              onToggleLock={handleToggleLock}
              onResetAll={handleResetAll}
              onGreenlight={handleGreenlight}
              onSpin={handleSpin}
              onCollapse={() => setMixerCollapsed(true)}
            />
          </aside>
        )}

        {/* Main Studio Pitch Dossier */}
        <div className="dossier-column">
          {mixerCollapsed && (
            <div className="expand-mixer-bar">
              <button
                type="button"
                className="expand-mixer-btn"
                onClick={() => setMixerCollapsed(false)}
              >
                <PanelLeftOpen size={15} aria-hidden="true" />
                <span>Show Writers&apos; Room</span>
              </button>
            </div>
          )}

          <button
            type="button"
            className="mobile-customize-strip"
            onClick={() => setMobileMixerOpen(true)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>Customize Levers &amp; Cast Family</span>
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
              {activeBadgeCount > 0 ? `${activeBadgeCount} active` : 'Open'}
            </span>
          </button>

          {errorMsg && (
            <div
              role="alert"
              style={{
                padding: '12px 16px',
                marginBottom: '16px',
                background: 'var(--bg-blush)',
                border: '1px solid var(--accent-secondary)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--accent-secondary)',
                fontSize: '0.875rem',
              }}
            >
              {errorMsg}
            </div>
          )}

          <PitchDossier
            treatment={treatment}
            satireLevel={levers.satireLevel}
            familyCast={levers.familyCast}
            titleLocked={locks.title}
            protagonistLocked={locks.protagonist}
            loveInterestLocked={locks.loveInterest}
            onToggleTitleLock={() => handleToggleLock('title')}
            onToggleProtagonistLock={() => handleToggleLock('protagonist')}
            onToggleLoveInterestLock={() => handleToggleLock('loveInterest')}
            onOpenCouchMode={() => setCouchOpen(true)}
            onOpenTableRead={() => setTableReadOpen(true)}
            onOpenShare={() => setShareOpen(true)}
            onExpandPoster={() => setPosterLightboxOpen(true)}
            poster={poster}
            customPosterUrl={customPosterUrl}
            canGeneratePoster={canGeneratePoster}
            isGeneratingPoster={isGeneratingPoster}
            onGeneratePoster={handleGeneratePoster}
            isSaved={isCurrentSaved}
            onSavePitch={() => void handleSavePitch()}
            onUploadPoster={(file) => void handleAttachPosterFile(file)}
            onResetPoster={handleResetPoster}
          />
        </div>
      </div>

      <footer className="studio-footer">
        <span>
          Tinsel &amp; Tropes · {activePack.name} · Seed{' '}
          <code>{treatment.seed}</code> · Mode:{' '}
          <code>{treatment.generationMode}</code>
        </span>
      </footer>

      {/* Mobile Floating Action Bar */}
      <MobileActionBar
        onOpenMixer={() => setMobileMixerOpen(true)}
        onSpin={handleSpin}
        onOpenCouchMode={() => setCouchOpen(true)}
        isGenerating={isGenerating}
        activeBadgeCount={activeBadgeCount}
      />

      {/* Mobile Mixer Bottom Sheet Drawer (Native <dialog>) */}
      <dialog
        ref={mobileDrawerRef}
        className="studio-dialog mixer-drawer-dialog"
        aria-labelledby="mobile-mixer-title"
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-eyebrow">WRITERS&apos; ROOM</span>
            <h2 id="mobile-mixer-title" className="modal-title">
              Dial Your Holiday Formula
            </h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={() => setMobileMixerOpen(false)}
            aria-label="Close Writers' Room Mixer"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div style={{ overflowY: 'auto', flex: 1 }}>
          <WritersRoomMixer
            pack={activePack}
            levers={levers}
            locks={locks}
            isGenerating={isGenerating}
            ctaLabel={ctaLabel}
            onUpdateLevers={handleUpdateLevers}
            onToggleLock={handleToggleLock}
            onResetAll={handleResetAll}
            onGreenlight={handleGreenlight}
            onSpin={handleSpin}
          />
        </div>
      </dialog>

      {/* Native <dialog> Modals */}
      <CouchModeOverlay
        open={couchOpen}
        onClose={() => setCouchOpen(false)}
        treatment={treatment}
        levers={levers}
        familyCast={levers.familyCast}
        poster={poster}
        customPosterUrl={customPosterUrl}
        onExpandPoster={() => setPosterLightboxOpen(true)}
        isLightboxOpen={posterLightboxOpen}
        onGreenlightSave={() => void handleGreenlightSave()}
        isGreenlitSaved={isCurrentGreenlitSaved}
        onSpinNext={handleSpin}
        isGenerating={isGenerating}
      />

      <StudioExtrasModal
        open={extrasOpen}
        onClose={() => setExtrasOpen(false)}
        treatment={treatment}
      />

      <PosterLightboxModal
        open={posterLightboxOpen}
        onClose={() => setPosterLightboxOpen(false)}
        treatment={treatment}
        poster={poster}
        customPosterUrl={customPosterUrl}
        onUploadPoster={(file) => void handleAttachPosterFile(file)}
      />

      <TableReadModal
        open={tableReadOpen}
        onClose={() => setTableReadOpen(false)}
        script={treatment.coldReadScript}
        movieTitle={treatment.title}
      />

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        treatment={treatment}
        shareUrl={shareUrl}
      />

      <SavedVaultModal
        open={vaultOpen}
        onClose={() => setVaultOpen(false)}
        pitches={savedPitches}
        onLoad={handleLoadSavedPitch}
        onDelete={(id) => void handleDeleteSavedPitch(id)}
      />
    </div>
  );
}
