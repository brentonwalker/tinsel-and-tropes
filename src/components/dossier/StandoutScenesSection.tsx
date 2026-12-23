'use client';

import { useState } from 'react';
import type { MovieTreatment } from '@/lib/schemas';
import { SectionHeader } from '../shared/SectionHeader';

export interface StandoutScenesSectionProps {
  treatment: MovieTreatment;
}

const FALLBACK_LABELS = [
  'The Meet-Cute',
  'The Montage',
  'The Festival Climax',
];

export function StandoutScenesSection({
  treatment,
}: StandoutScenesSectionProps) {
  const [selection, setSelection] = useState<{
    treatmentId: string;
    index: number;
  }>({
    treatmentId: treatment.id,
    index: 0,
  });

  const activeIndex =
    selection.treatmentId === treatment.id
      ? Math.min(selection.index, Math.max(0, treatment.standoutScenes.length - 1))
      : 0;

  const activeScene = treatment.standoutScenes[activeIndex];

  return (
    <section
      className="dossier-section"
      aria-labelledby="standout-scenes-heading"
    >
      <SectionHeader
        id="standout-scenes-heading"
        eyebrow="03 // KEY SEQUENCES"
        title="Standout Scenes"
      />

      <div
        className="scene-pills"
        role="tablist"
        aria-label="Standout scene selector"
      >
        {treatment.standoutScenes.map((scene, index) => {
          const isActive = index === activeIndex;
          const label = scene.label || FALLBACK_LABELS[index] || `Scene ${index + 1}`;
          return (
            <button
              key={`${scene.label}-${index}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`scene-pill-btn${isActive ? ' scene-pill-btn--active' : ''}`}
              onClick={() =>
                setSelection({ treatmentId: treatment.id, index })
              }
            >
              <span className="scene-pill-num">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {activeScene && (
        <article
          className="scene-card scene-card--spotlight"
          key={`${treatment.id}-${activeScene.label}-${activeIndex}`}
          role="tabpanel"
        >
          <div className="scene-header">
            <span className="scene-number">
              SC. {String(activeIndex + 1).padStart(2, '0')}
            </span>
            <span className="scene-slugline">{activeScene.setting}</span>
          </div>

          <h3 className="scene-title">{activeScene.title}</h3>
          <p className="scene-desc">{activeScene.description}</p>

          <div className="scene-tags">
            <span className="scene-tag">{activeScene.label}</span>
            <span className="scene-tag">{activeScene.tropeTag}</span>
          </div>
        </article>
      )}
    </section>
  );
}

