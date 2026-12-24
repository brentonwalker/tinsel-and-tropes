'use client';

import { useId, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { FamilyCast } from '@/lib/schemas';

export interface FamilyCastPanelProps {
  familyCast: FamilyCast;
  onChange: (next: FamilyCast) => void;
  hasFiance?: boolean;
  hasMeddlingElder?: boolean;
  companionType?: 'random' | 'dog' | 'kid' | 'none';
}

interface CastField {
  key: keyof FamilyCast;
  suffix: string;
  label: string;
  placeholder: string;
}

const CAST_FIELDS: CastField[] = [
  {
    key: 'protagonistName',
    suffix: 'protagonist',
    label: 'Protagonist',
    placeholder: 'e.g. Aunt Sarah',
  },
  {
    key: 'loveInterestName',
    suffix: 'love-interest',
    label: 'Love Interest',
    placeholder: 'e.g. Uncle Dave',
  },
  {
    key: 'meddlingElderName',
    suffix: 'meddling-elder',
    label: 'Meddling Elder',
    placeholder: 'e.g. Grandma Dot',
  },
  {
    key: 'petOrKidName',
    suffix: 'pet-or-kid',
    label: 'Pet or Precocious Kid',
    placeholder: 'e.g. Barnaby the Beagle',
  },
  {
    key: 'fianceName',
    suffix: 'fiance',
    label: 'Doomed Big-City Fiancé',
    placeholder: 'e.g. Chad from Finance',
  },
];

export function FamilyCastPanel({
  familyCast,
  onChange,
  hasFiance = true,
  hasMeddlingElder = true,
  companionType = 'random',
}: FamilyCastPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const idPrefix = useId();
  const panelId = `${idPrefix}-family-cast-fields`;

  const visibleFields = CAST_FIELDS.filter((field) => {
    if (field.key === 'fianceName' && hasFiance === false) return false;
    if (field.key === 'meddlingElderName' && hasMeddlingElder === false) {
      return false;
    }
    if (field.key === 'petOrKidName' && companionType === 'none') return false;
    return true;
  });

  const filledCount = visibleFields.filter((field) => {
    const val = familyCast[field.key];
    return typeof val === 'string' && val.trim().length > 0;
  }).length;

  const handleFieldChange = (key: keyof FamilyCast, rawValue: string) => {
    const next: FamilyCast = {
      ...familyCast,
      [key]: rawValue.length === 0 ? undefined : rawValue,
    };
    onChange(next);
  };

  const handleClear = () => {
    onChange({});
  };

  return (
    <div className="family-cast-panel">
      <div className="family-cast-header">
        <button
          type="button"
          className="family-cast-trigger"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((prev) => !prev)}
        >
          <ChevronRight className="family-cast-chevron" aria-hidden="true" />
          <span>Cast Your Family</span>
          {filledCount > 0 ? (
            <span className="family-cast-badge">{filledCount} cast</span>
          ) : (
            <span className="family-cast-optional">Optional</span>
          )}
        </button>

        {filledCount > 0 && (
          <button
            type="button"
            className="family-cast-clear"
            onClick={handleClear}
          >
            Clear
          </button>
        )}
      </div>

      {isOpen && (
        <div id={panelId} className="family-cast-body">
          {visibleFields.map((field) => {
            const inputId = `${idPrefix}-${field.suffix}`;
            return (
              <div key={field.key} className="family-input-group">
                <label htmlFor={inputId} className="family-input-label">
                  {field.label}
                </label>
                <input
                  id={inputId}
                  type="text"
                  className="family-input"
                  maxLength={60}
                  placeholder={field.placeholder}
                  value={familyCast[field.key] ?? ''}
                  onChange={(e) => handleFieldChange(field.key, e.target.value)}
                />
              </div>
            );
          })}

          <p className="family-cast-helper">
            Leave any role blank to auto-cast from the studio roster.
          </p>
        </div>
      )}
    </div>
  );
}
