'use client';

import { useState } from 'react';
import { LayoutList } from 'lucide-react';
import type { PosterAsset } from '@/lib/posters';
import type { FamilyCast, MovieTreatment } from '@/lib/schemas';
import { BeatSheetSection } from './BeatSheetSection';
import { CastGridSection } from './CastGridSection';
import { ColdReadSection } from './ColdReadSection';
import { ExecNotesSection } from './ExecNotesSection';
import { PosterHeroCard } from './PosterHeroCard';
import { StandoutScenesSection } from './StandoutScenesSection';
import { TropeBingoSection } from './TropeBingoSection';

type DossierChapter = 'story' | 'cast' | 'scenes' | 'exec';

const CHAPTER_TABS: { id: DossierChapter; label: string }[] = [
  { id: 'story', label: 'Story Arc' },
  { id: 'cast', label: 'The Cast' },
  { id: 'scenes', label: 'Scenes & Script' },
  { id: 'exec', label: 'Exec Notes & Bingo' },
];

export interface PitchDossierProps {
  treatment: MovieTreatment;
  satireLevel: number;
  familyCast?: FamilyCast;
  titleLocked: boolean;
  protagonistLocked: boolean;
  loveInterestLocked: boolean;
  onToggleTitleLock: () => void;
  onToggleProtagonistLock: () => void;
  onToggleLoveInterestLock: () => void;
  onOpenCouchMode: () => void;
  onOpenTableRead: () => void;
  onOpenShare: () => void;
  poster?: PosterAsset;
  customPosterUrl?: string | null;
  canGeneratePoster?: boolean;
  isGeneratingPoster?: boolean;
  onGeneratePoster?: () => void;
  isSaved?: boolean;
  onSavePitch?: () => void;
  onUploadPoster?: (file: File) => void;
  onResetPoster?: () => void;
}

export function PitchDossier({
  treatment,
  satireLevel,
  familyCast,
  titleLocked,
  protagonistLocked,
  loveInterestLocked,
  onToggleTitleLock,
  onToggleProtagonistLock,
  onToggleLoveInterestLock,
  onOpenCouchMode,
  onOpenTableRead,
  onOpenShare,
  poster,
  customPosterUrl,
  canGeneratePoster,
  isGeneratingPoster,
  onGeneratePoster,
  isSaved,
  onSavePitch,
  onUploadPoster,
  onResetPoster,
}: PitchDossierProps) {
  const [activeChapter, setActiveChapter] = useState<DossierChapter>('story');
  const [fullView, setFullView] = useState(false);

  const showStory = fullView || activeChapter === 'story';
  const showCast = fullView || activeChapter === 'cast';
  const showScenes = fullView || activeChapter === 'scenes';
  const showExec = fullView || activeChapter === 'exec';

  return (
    <main className="pitch-dossier dossier-settle" key={treatment.id}>
      <PosterHeroCard
        treatment={treatment}
        satireLevel={satireLevel}
        titleLocked={titleLocked}
        onToggleTitleLock={onToggleTitleLock}
        onOpenCouchMode={onOpenCouchMode}
        onOpenTableRead={onOpenTableRead}
        onOpenShare={onOpenShare}
        poster={poster}
        customPosterUrl={customPosterUrl}
        canGeneratePoster={canGeneratePoster}
        isGeneratingPoster={isGeneratingPoster}
        onGeneratePoster={onGeneratePoster}
        isSaved={isSaved}
        onSavePitch={onSavePitch}
        onUploadPoster={onUploadPoster}
        onResetPoster={onResetPoster}
      />

      <nav className="dossier-tabs" aria-label="Pitch dossier chapters">
        <div
          className="dossier-tabs-list"
          role="tablist"
          aria-label="Dossier chapters"
        >
          {CHAPTER_TABS.map((tab) => {
            const isSelected = !fullView && activeChapter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`dossier-tab-btn${isSelected ? ' dossier-tab-btn--active' : ''}`}
                onClick={() => {
                  setFullView(false);
                  setActiveChapter(tab.id);
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`dossier-fullview-btn${fullView ? ' dossier-fullview-btn--active' : ''}`}
          aria-pressed={fullView}
          onClick={() => setFullView((prev) => !prev)}
        >
          <LayoutList size={14} aria-hidden="true" />
          <span>{fullView ? 'All Sections' : 'Full View'}</span>
        </button>
      </nav>

      {showStory && <BeatSheetSection treatment={treatment} />}

      {showCast && (
        <CastGridSection
          treatment={treatment}
          familyCast={familyCast}
          protagonistLocked={protagonistLocked}
          loveInterestLocked={loveInterestLocked}
          onToggleProtagonistLock={onToggleProtagonistLock}
          onToggleLoveInterestLock={onToggleLoveInterestLock}
        />
      )}

      {showScenes && (
        <>
          <StandoutScenesSection treatment={treatment} />
          <ColdReadSection
            treatment={treatment}
            onOpenTableRead={onOpenTableRead}
          />
        </>
      )}

      {showExec && (
        <>
          <ExecNotesSection treatment={treatment} />
          <TropeBingoSection treatment={treatment} />
        </>
      )}
    </main>
  );
}

