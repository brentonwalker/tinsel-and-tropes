'use client';

import { BookOpen } from 'lucide-react';
import type { MovieTreatment } from '@/lib/schemas';
import { SectionHeader } from '../shared/SectionHeader';

export interface ColdReadSectionProps {
  treatment: MovieTreatment;
  onOpenTableRead: () => void;
}

function extractCueName(roleString: string): string {
  const cleaned = roleString.split(/\s*[—–\-:(]\s*/)[0]?.trim();
  return (cleaned || roleString).toUpperCase();
}

export function ColdReadSection({
  treatment,
  onOpenTableRead,
}: ColdReadSectionProps) {
  const script = treatment.coldReadScript;
  const previewLines = script.lines.slice(0, 5);
  const cueA = extractCueName(script.roleA);
  const cueB = extractCueName(script.roleB);

  return (
    <section className="dossier-section" aria-labelledby="cold-read-heading">
      <SectionHeader
        id="cold-read-heading"
        eyebrow="04 // LIVE TABLE READ"
        title="Cold Read Script Snippet"
      />

      <div className="cold-read-card">
        <div className="script-page">
          <p className="script-slugline">{script.sceneTitle}</p>
          <p className="script-action">{script.setting}</p>

          {previewLines.map((line, index) => (
            <div className="script-dialogue-block" key={index}>
              <span className="script-cue">
                {line.speaker === 'A' ? cueA : cueB}
              </span>
              {line.direction && (
                <span className="script-parenthetical">
                  ({line.direction})
                </span>
              )}
              <p className="script-dialogue">{line.text}</p>
            </div>
          ))}
        </div>

        <div className="cold-read-footer">
          <span className="cold-read-helper">
            Showing {previewLines.length} of {script.lines.length} lines — grab
            a co-star for the full table read.
          </span>
          <button
            type="button"
            className="btn-table-read"
            onClick={onOpenTableRead}
          >
            <BookOpen size={16} aria-hidden="true" />
            Launch Table Read Mode
          </button>
        </div>
      </div>
    </section>
  );
}
