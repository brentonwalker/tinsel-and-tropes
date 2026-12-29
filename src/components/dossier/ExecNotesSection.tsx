'use client';

import type { MovieTreatment } from '@/lib/schemas';
import { SectionHeader } from '../shared/SectionHeader';
import { resolveSeasonUiCopy } from '../studio/seasonUiCopy';

export interface ExecNotesSectionProps {
  treatment: MovieTreatment;
}

export function ExecNotesSection({ treatment }: ExecNotesSectionProps) {
  const uiCopy = resolveSeasonUiCopy(treatment.seasonPackId);

  return (
    <section className="dossier-section" aria-labelledby="exec-notes-heading">
      <SectionHeader
        id="exec-notes-heading"
        eyebrow="05 // STUDIO COVERAGE"
        title="Network Executive Notes"
      />

      <article className="exec-notes-memo" aria-label="Network executive memo">
        <div className="memo-top-row">
          <div className="memo-headers">
            <div>
              <span className="memo-header-key">TO:</span>{' '}
              {uiCopy.execTeamLabel}
            </div>
            <div>
              <span className="memo-header-key">FROM:</span>{' '}
              {uiCopy.execSubtitle}
            </div>
            <div>
              <span className="memo-header-key">SUBJECT:</span>{' '}
              {treatment.title} ({treatment.networkBadge})
            </div>
          </div>

          <div className="memo-rubber-stamp">GREENLIT W/ NOTES</div>
        </div>

        <ol className="memo-notes-list">
          {treatment.execNotes.map((note, index) => (
            <li className="memo-note-item" key={index}>
              <span>{note}</span>
            </li>
          ))}
        </ol>
      </article>
    </section>
  );
}
