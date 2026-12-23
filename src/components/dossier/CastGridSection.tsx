'use client';

import type { CharacterProfile, FamilyCast, MovieTreatment } from '@/lib/schemas';
import { LockPinButton } from '../shared/LockPinButton';
import { SectionHeader } from '../shared/SectionHeader';

export interface CastGridSectionProps {
  treatment: MovieTreatment;
  familyCast?: FamilyCast;
  protagonistLocked: boolean;
  loveInterestLocked: boolean;
  onToggleProtagonistLock: () => void;
  onToggleLoveInterestLock: () => void;
}

function isFamilyCastMatch(
  character: CharacterProfile,
  familyCast?: FamilyCast
): boolean {
  if (!familyCast) return false;

  const roleOverrideMap: Record<CharacterProfile['role'], string | undefined> = {
    protagonist: familyCast.protagonistName,
    'love-interest': familyCast.loveInterestName,
    'big-city-fiance': familyCast.fianceName,
    'meddling-elder': familyCast.meddlingElderName,
    'matchmaking-companion': familyCast.petOrKidName,
  };

  const charNameNorm = character.name.trim().toLowerCase();
  if (!charNameNorm) return false;

  const directOverride = roleOverrideMap[character.role]?.trim().toLowerCase();
  if (
    directOverride &&
    (charNameNorm === directOverride ||
      charNameNorm.includes(directOverride) ||
      directOverride.includes(charNameNorm))
  ) {
    return true;
  }

  // Fallback check across all non-empty familyCast names
  const allOverrides = Object.values(familyCast)
    .map((v) => v?.trim().toLowerCase())
    .filter((v): v is string => Boolean(v && v.length > 0));

  return allOverrides.some(
    (override) =>
      charNameNorm === override ||
      charNameNorm.includes(override) ||
      override.includes(charNameNorm)
  );
}

export function CastGridSection({
  treatment,
  familyCast,
  protagonistLocked,
  loveInterestLocked,
  onToggleProtagonistLock,
  onToggleLoveInterestLock,
}: CastGridSectionProps) {
  return (
    <section className="dossier-section" aria-labelledby="cast-grid-heading">
      <SectionHeader
        id="cast-grid-heading"
        eyebrow="02 // THE ENSEMBLE"
        title="Cast of Characters"
      />

      <div className="cast-grid">
        {treatment.characters.map((character) => {
          const isProtagonist = character.role === 'protagonist';
          const isLoveInterest = character.role === 'love-interest';
          const isFiance = character.role === 'big-city-fiance';
          const isLocked =
            (isProtagonist && protagonistLocked) ||
            (isLoveInterest && loveInterestLocked);
          const isFamilyCast = isFamilyCastMatch(character, familyCast);

          const cardClasses = [
            'character-card',
            isFiance ? 'character-card--fiance' : '',
            isLocked ? 'character-card--locked' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <article className={cardClasses} key={`${character.role}-${character.name}`}>
              <div className="character-card-header">
                <div className="character-identity">
                  <span className="character-role">
                    {character.roleLabel} · {character.archetype}
                  </span>
                  <div className="character-name-row">
                    <h3 className="character-name">{character.name}</h3>
                    {isFiance && treatment.fianceVillainArc && (
                      <span className="villain-status-pill">
                        {treatment.fianceVillainArc.statusLabel}
                      </span>
                    )}
                    {isFamilyCast && (
                      <span className="family-cast-pill">FAMILY CAST</span>
                    )}
                  </div>
                </div>

                {isProtagonist && (
                  <LockPinButton
                    locked={protagonistLocked}
                    onToggle={onToggleProtagonistLock}
                    label={`Lock protagonist ${character.name}`}
                    variant="light"
                  />
                )}

                {isLoveInterest && (
                  <LockPinButton
                    locked={loveInterestLocked}
                    onToggle={onToggleLoveInterestLock}
                    label={`Lock love interest ${character.name}`}
                    variant="light"
                  />
                )}
              </div>

              <div className="character-flaw-block">
                <span className="character-attr-label">Fatal Flaw</span>
                <p className="character-flaw-text">{character.fatalFlaw}</p>
              </div>

              <details className="character-dossier-details">
                <summary className="character-dossier-summary">
                  Full Dossier (Wardrobe, Talent &amp; Anecdote)
                </summary>
                <div className="character-dossier-body">
                  <dl className="character-attrs">
                    <div className="character-attr-row">
                      <dt>Signature Wardrobe</dt>
                      <dd>{character.signatureWardrobe}</dd>
                    </div>
                    <div className="character-attr-row">
                      <dt>Secret Talent</dt>
                      <dd>{character.secretTalent}</dd>
                    </div>
                  </dl>
                  <p className="character-anecdote">
                    &ldquo;{character.quirkyAnecdote}&rdquo;
                  </p>
                </div>
              </details>
            </article>
          );
        })}
      </div>
    </section>
  );
}
