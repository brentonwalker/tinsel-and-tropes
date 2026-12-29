'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from 'react';
import { PanelLeftOpen, SlidersHorizontal } from 'lucide-react';
import type {
  MovieLevers,
  MovieTreatment,
  SeasonPackId,
} from '@/lib/schemas';
import { getMatchedPoster } from '@/lib/posters';
import { DEFAULT_LEVERS, getSeasonPack } from '@/lib/season-packs';
import type { AmbientEffect, SeasonPack } from '@/lib/season-packs/types';
import type { SavedPitch } from '@/lib/vault';
import {
  HeaderMasthead,
  type HeaderMastheadProps,
} from './chrome/HeaderMasthead';
import { MobileActionBar } from './chrome/MobileActionBar';
import {
  SnowfallOverlay,
  type SnowfallOverlayProps,
} from './chrome/SnowfallOverlay';
import { PitchDossier } from './dossier/PitchDossier';
import { WritersRoomMixer } from './mixer/WritersRoomMixer';
import {
  CouchModeOverlay,
  type CouchModeOverlayProps,
} from './modals/CouchModeOverlay';
import { PosterLightboxModal } from './modals/PosterLightboxModal';
import { SavedVaultModal } from './modals/SavedVaultModal';
import { ShareModal } from './modals/ShareModal';
import { StudioExtrasModal } from './modals/StudioExtrasModal';
import { TableReadModal } from './modals/TableReadModal';
import { MobileMixerDrawer } from './studio/MobileMixerDrawer';
import { resolveSeasonUiCopy } from './studio/seasonUiCopy';
import { useCustomPoster } from './studio/useCustomPoster';
import {
  EMPTY_LOCKS,
  usePitchGenerator,
  type LockState,
} from './studio/usePitchGenerator';
import { useShareUrl } from './studio/useShareUrl';
import { useStudioVault } from './studio/useStudioVault';

const StudioMasthead = HeaderMasthead as ComponentType<
  HeaderMastheadProps & { onSelectPack?: (packId: SeasonPackId) => void }
>;

const AmbientOverlay = SnowfallOverlay as ComponentType<
  SnowfallOverlayProps & { effect?: AmbientEffect }
>;

const StudioCouchMode = CouchModeOverlay as ComponentType<
  CouchModeOverlayProps & { activePack?: SeasonPack }
>;

export interface StudioWorkspaceProps {
  initialTreatment: MovieTreatment;
  initialLevers: MovieLevers;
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
  const [locks, setLocks] = useState<LockState>(EMPTY_LOCKS);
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

  const activePack = useMemo(
    () => getSeasonPack(levers.seasonPackId),
    [levers.seasonPackId]
  );

  const uiCopy = useMemo(() => resolveSeasonUiCopy(activePack), [activePack]);

  const handleGenerationSuccess = useCallback(() => {
    setMobileMixerOpen(false);
  }, []);

  const {
    treatment,
    isGenerating,
    errorMsg,
    setErrorMsg,
    ctaIndex,
    generatePitch,
    replaceTreatment,
  } = usePitchGenerator({
    initialTreatment,
    onSuccess: handleGenerationSuccess,
    onStatus: setLiveStatus,
  });

  const {
    customPosterUrl,
    canGeneratePoster,
    isGeneratingPoster,
    handleAttachPosterFile,
    handleResetPoster,
    handleGeneratePoster,
    clearCustomPoster,
  } = useCustomPoster({
    treatment,
    levers,
    onStatus: setLiveStatus,
    onError: setErrorMsg,
  });

  const {
    savedPitches,
    isCurrentSaved,
    isCurrentGreenlitSaved,
    handleSavePitch,
    handleGreenlightSave,
    handleDeleteSavedPitch,
  } = useStudioVault({
    treatment,
    levers,
    customPosterUrl,
    onStatus: setLiveStatus,
    onError: setErrorMsg,
  });

  const poster = useMemo(
    () => getMatchedPoster(levers, treatment),
    [levers, treatment]
  );

  const ctaLabel =
    uiCopy.ctaVariants[ctaIndex % uiCopy.ctaVariants.length] ??
    'Greenlight This Miracle';

  const shareUrl = useShareUrl(levers, treatment.seed);

  // Reliably sync <html data-season="..."> on initial load, pack switch, and vault load
  useEffect(() => {
    document.documentElement.dataset.season = levers.seasonPackId;
  }, [levers.seasonPackId]);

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

  const handleSelectSeasonPack = useCallback(
    (nextPackId: SeasonPackId) => {
      if (nextPackId === levers.seasonPackId) return;
      const targetPack = getSeasonPack(nextPackId);
      if (!targetPack.available) return;

      const nextLevers: MovieLevers = {
        ...levers,
        seasonPackId: nextPackId,
        protagonistArchetype: 'random',
        loveInterestArchetype: 'random',
        crisis: 'random',
        seed: undefined,
        lockedFields: undefined,
      };

      setLevers(nextLevers);
      setLocks(EMPTY_LOCKS);
      clearCustomPoster(null);
      void generatePitch(nextLevers, EMPTY_LOCKS);
    },
    [clearCustomPoster, generatePitch, levers]
  );

  const handleLoadSavedPitch = useCallback(
    (pitch: SavedPitch) => {
      const seasonPackId =
        pitch.seasonPackId ??
        pitch.treatment.seasonPackId ??
        pitch.levers.seasonPackId ??
        'christmas';
      const normalizedLevers: MovieLevers = {
        ...pitch.levers,
        seasonPackId,
      };
      const normalizedTreatment: MovieTreatment = {
        ...pitch.treatment,
        seasonPackId,
      };

      setLevers(normalizedLevers);
      replaceTreatment(normalizedTreatment);
      clearCustomPoster(pitch.customPosterDataUrl ?? null);
      setLocks(EMPTY_LOCKS);
      setVaultOpen(false);
      setLiveStatus(`Loaded "${normalizedTreatment.title}" from Saved Vault`);
    },
    [clearCustomPoster, replaceTreatment]
  );

  const handleUpdateLevers = useCallback((patch: Partial<MovieLevers>) => {
    setLevers((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleLock = useCallback((key: keyof LockState) => {
    setLocks((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleResetAll = useCallback(() => {
    setLevers({
      ...DEFAULT_LEVERS,
      seasonPackId: levers.seasonPackId,
    });
    setLocks(EMPTY_LOCKS);
  }, [levers.seasonPackId]);

  const handleGreenlight = useCallback(() => {
    clearCustomPoster(null);
    void generatePitch(levers, locks);
  }, [clearCustomPoster, generatePitch, levers, locks]);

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
    clearCustomPoster(null);
    void generatePitch(spunLevers, locks);
  }, [activePack.levers, clearCustomPoster, generatePitch, levers, locks]);

  const activeBadgeCount = useMemo(() => {
    const lockCount = Object.values(locks).filter(Boolean).length;
    const familyCount = Object.values(levers.familyCast ?? {}).filter(
      (v) => typeof v === 'string' && v.trim().length > 0
    ).length;
    return lockCount + familyCount;
  }, [levers.familyCast, locks]);

  return (
    <div className="studio-shell">
      <AmbientOverlay
        enabled={snowfallEnabled && !reducedMotion}
        effect={activePack.ambientEffect}
      />

      <StudioMasthead
        activePack={activePack}
        snowfallEnabled={snowfallEnabled}
        reducedMotion={reducedMotion}
        savedCount={savedPitches.length}
        onToggleSnowfall={() => setSnowfallEnabled((v) => !v)}
        onOpenExtras={() => setExtrasOpen(true)}
        onOpenVault={() => setVaultOpen(true)}
        onOpenCouchMode={() => setCouchOpen(true)}
        onSelectPack={handleSelectSeasonPack}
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
            <span
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>Customize Levers &amp; Cast Family</span>
            </span>
            <span
              style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}
            >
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
            onGeneratePoster={() => void handleGeneratePoster()}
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
      <MobileMixerDrawer
        open={mobileMixerOpen}
        onClose={() => setMobileMixerOpen(false)}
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

      {/* Native <dialog> Modals */}
      <StudioCouchMode
        open={couchOpen}
        onClose={() => setCouchOpen(false)}
        treatment={treatment}
        levers={levers}
        activePack={activePack}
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
