'use client';

import { AlertTriangle } from 'lucide-react';
import type { MovieTreatment } from '@/lib/schemas';
import { SectionHeader } from '../shared/SectionHeader';

export interface BeatSheetSectionProps {
  treatment: MovieTreatment;
}

function splitBeats(text: string): string[] {
  const sentences = text
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return sentences.length > 0 ? sentences : [text];
}

export function BeatSheetSection({ treatment }: BeatSheetSectionProps) {
  const acts = [
    {
      numeral: 'ACT I',
      runtime: '00:00 – 24:00',
      subtitle: 'Reluctant Arrival & Meet-Cute',
      beats: splitBeats(treatment.acts.act1),
    },
    {
      numeral: 'ACT II',
      runtime: '24:00 – 68:00',
      subtitle: 'Festival Prep & Flannel Conversion',
      beats: splitBeats(treatment.acts.act2),
    },
    {
      numeral: 'ACT III',
      runtime: '80:00 – 84:00',
      subtitle: 'Grand Gesture & Snowfall Kiss',
      beats: splitBeats(treatment.acts.act3),
    },
  ];

  const misunderstandingSentences = splitBeats(
    treatment.acts.misunderstanding78Min
  );
  const misunderstandingLead = misunderstandingSentences[0];
  const misunderstandingRest = misunderstandingSentences.slice(1).join(' ');

  return (
    <section className="dossier-section" aria-labelledby="beat-sheet-heading">
      <SectionHeader
        id="beat-sheet-heading"
        eyebrow="01 // STORY STRUCTURE"
        title="3-Act Beat Sheet"
      />

      <div className="beat-sheet-grid">
        {acts.map((act) => (
          <article className="act-card" key={act.numeral}>
            <div className="act-card-header">
              <span className="act-numeral">{act.numeral}</span>
              <span className="act-runtime">{act.runtime}</span>
            </div>
            <h3 className="act-subtitle">{act.subtitle}</h3>
            <ul className="act-beats-list">
              {act.beats.map((beat, idx) => (
                <li className="act-beat-item" key={idx}>
                  {beat}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <aside
        className="misunderstanding-callout"
        aria-label="Minute 78:00 — The Mandatory Misunderstanding"
      >
        <div className="misunderstanding-header">
          <span className="misunderstanding-stamp">
            <AlertTriangle size={13} aria-hidden="true" />
            MINUTE 78:00 — THE MANDATORY MISUNDERSTANDING
          </span>
        </div>
        <p className="misunderstanding-lead">{misunderstandingLead}</p>
        {misunderstandingRest && (
          <p className="misunderstanding-body">{misunderstandingRest}</p>
        )}
      </aside>
    </section>
  );
}
