'use client';

import { AlertTriangle } from 'lucide-react';
import type { MovieTreatment } from '@/lib/schemas';
import { SectionHeader } from '../shared/SectionHeader';
import { resolveSeasonUiCopy } from '../studio/seasonUiCopy';

export interface BeatSheetSectionProps {
  treatment: MovieTreatment;
}

function splitBeats(text: string): string[] {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return [];

  const beats: string[] = [];
  let current = '';
  let inDoubleQuote = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (ch === '"' || ch === '“' || ch === '”') {
      inDoubleQuote = ch === '“' ? true : ch === '”' ? false : !inDoubleQuote;
    }
    current += ch;

    const nextRest = cleaned.slice(i + 1).trimStart();
    const nextStartsSentence =
      nextRest.length === 0 || /^[A-Z“"‘'0-9]/.test(nextRest);

    const endsSentenceOutsideQuote =
      !inDoubleQuote &&
      (ch === '.' || ch === '!' || ch === '?') &&
      (i + 1 === cleaned.length || /\s/.test(cleaned[i + 1])) &&
      nextStartsSentence;

    const endsSentenceAtClosingQuote =
      !inDoubleQuote &&
      (ch === '"' || ch === '”') &&
      current.length >= 2 &&
      /[.!?]/.test(current[current.length - 2]) &&
      (i + 1 === cleaned.length || /\s/.test(cleaned[i + 1])) &&
      nextStartsSentence;

    if (endsSentenceOutsideQuote || endsSentenceAtClosingQuote) {
      beats.push(current.trim());
      current = '';
    }
  }

  if (current.trim()) {
    beats.push(current.trim());
  }

  return beats.length > 0 ? beats : [cleaned];
}

interface ParsedMisunderstanding {
  overheardQuote: string | null;
  innocentTruth: string | null;
  fallbackLead: string;
  fallbackRest: string;
}

function parseMisunderstanding(text: string): ParsedMisunderstanding {
  const sentences = splitBeats(text);
  const quoteMatch = text.match(/["“]([^"”]{6,})["”]/);

  if (!quoteMatch) {
    return {
      overheardQuote: null,
      innocentTruth: null,
      fallbackLead: sentences[0] ?? text,
      fallbackRest: sentences.slice(1).join(' '),
    };
  }

  const overheardQuote = quoteMatch[1].trim().replace(/,\s*$/, '');
  const quoteIdx = sentences.findIndex((s) => s.includes(quoteMatch[0]));
  const afterSentences =
    quoteIdx >= 0 ? sentences.slice(quoteIdx + 1).join(' ').trim() : '';

  return {
    overheardQuote,
    innocentTruth: afterSentences || null,
    fallbackLead: sentences[0] ?? text,
    fallbackRest: sentences.slice(1).join(' '),
  };
}

export function BeatSheetSection({ treatment }: BeatSheetSectionProps) {
  const uiCopy = resolveSeasonUiCopy(treatment.seasonPackId);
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
      subtitle: uiCopy.act2Subtitle,
      beats: splitBeats(treatment.acts.act2),
    },
    {
      numeral: 'ACT III',
      runtime: '80:00 – 84:00',
      subtitle: uiCopy.act3Subtitle,
      beats: splitBeats(treatment.acts.act3),
    },
  ];

  const misunderstanding = parseMisunderstanding(
    treatment.acts.misunderstanding78Min
  );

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

      {treatment.fianceVillainArc && (
        <aside
          className="villain-arc-strip"
          aria-label="The Fiancé Dealbreaker"
        >
          <div className="villain-arc-header">
            <span className="villain-arc-title">The Fiancé Dealbreaker</span>
            <span className="villain-status-pill">
              {treatment.fianceVillainArc.statusLabel}
            </span>
          </div>

          <div className="villain-arc-grid">
            <div className="villain-arc-beat">
              <span className="villain-arc-step">01 · THE DEALBREAKER</span>
              <p className="villain-arc-text">
                {treatment.fianceVillainArc.theCrime}
              </p>
            </div>

            <div className="villain-arc-beat">
              <span className="villain-arc-step">02 · EXPOSED</span>
              <p className="villain-arc-text">
                {treatment.fianceVillainArc.caughtRedHanded}
              </p>
            </div>

            <div className="villain-arc-beat">
              <span className="villain-arc-step">03 · GOOD RIDDANCE</span>
              <p className="villain-arc-text">
                {treatment.fianceVillainArc.karmicExit}
              </p>
            </div>
          </div>
        </aside>
      )}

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

        {misunderstanding.overheardQuote ? (
          <>
            <blockquote className="misunderstanding-quote">
              &ldquo;{misunderstanding.overheardQuote}&rdquo;
            </blockquote>
            <p className="misunderstanding-truth">
              <span className="misunderstanding-truth-label">The Truth:</span>{' '}
              {misunderstanding.innocentTruth ?? misunderstanding.fallbackLead}
            </p>
          </>
        ) : (
          <>
            <p className="misunderstanding-lead">
              {misunderstanding.fallbackLead}
            </p>
            {misunderstanding.fallbackRest && (
              <p className="misunderstanding-body">
                {misunderstanding.fallbackRest}
              </p>
            )}
          </>
        )}
      </aside>
    </section>
  );
}
