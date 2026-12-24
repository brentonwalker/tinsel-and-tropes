'use client';

import { useId } from 'react';
import { Dices, PanelLeftClose, Sparkles } from 'lucide-react';
import type { MovieLevers } from '@/lib/schemas';
import type { SeasonPack } from '@/lib/season-packs/types';
import { getTropeSliderNuance } from '@/lib/trope-nuance';
import { FamilyCastPanel } from './FamilyCastPanel';
import { LeverSelect } from './LeverSelect';
import { SatireDial } from './SatireDial';
import { TropeSlider } from './TropeSlider';

export interface WritersRoomMixerProps {
  pack: SeasonPack;
  levers: MovieLevers;
  locks: {
    title: boolean;
    protagonist: boolean;
    loveInterest: boolean;
    crisis: boolean;
  };
  isGenerating: boolean;
  ctaLabel?: string;
  onUpdateLevers: (patch: Partial<MovieLevers>) => void;
  onToggleLock: (key: 'protagonist' | 'loveInterest' | 'crisis') => void;
  onResetAll: () => void;
  onGreenlight: () => void;
  onSpin: () => void;
  onCollapse?: () => void;
}

export function WritersRoomMixer({
  pack,
  levers,
  locks,
  isGenerating,
  ctaLabel = 'Cue the Snowfall!',
  onUpdateLevers,
  onToggleLock,
  onResetAll,
  onGreenlight,
  onSpin,
  onCollapse,
}: WritersRoomMixerProps) {
  const idPrefix = useId();
  const sliderNuance = getTropeSliderNuance(levers);
  const satireLevel = (
    levers.satireLevel === 1 ||
    levers.satireLevel === 2 ||
    levers.satireLevel === 3
      ? levers.satireLevel
      : 2
  ) as 1 | 2 | 3;

  const protagonistGender = levers.protagonistGender ?? 'female';
  const loveInterestGender = levers.loveInterestGender ?? 'male';
  const hasFiance = levers.hasFiance ?? true;
  const hasMeddlingElder = levers.hasMeddlingElder ?? true;
  const companionType = levers.companionType ?? 'random';

  const leadGenderOptions: ReadonlyArray<{
    value: 'female' | 'male' | 'random';
    label: string;
  }> = [
    { value: 'female', label: 'She' },
    { value: 'male', label: 'He' },
    { value: 'random', label: 'Any' },
  ];

  const matchGenderOptions: ReadonlyArray<{
    value: 'male' | 'female' | 'random';
    label: string;
  }> = [
    { value: 'male', label: 'He' },
    { value: 'female', label: 'She' },
    { value: 'random', label: 'Any' },
  ];

  const companionOptions: ReadonlyArray<{
    value: 'random' | 'dog' | 'kid' | 'none';
    label: string;
  }> = [
    { value: 'random', label: 'Any' },
    { value: 'dog', label: 'Dog' },
    { value: 'kid', label: 'Kid' },
    { value: 'none', label: 'None' },
  ];

  return (
    <section className="mixer-card" aria-label="Writers' Room Mixer">
      <div className="mixer-header">
        <span className="mixer-title">Writers&apos; Room Mixer</span>
        <div className="mixer-header-actions">
          <button
            type="button"
            className="mixer-reset-btn"
            onClick={onResetAll}
          >
            Reset All
          </button>
          {onCollapse && (
            <button
              type="button"
              className="mixer-collapse-btn"
              onClick={onCollapse}
              aria-label="Collapse Writers' Room"
              title="Collapse Writers' Room"
            >
              <PanelLeftClose size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="mixer-body">
        <div className="mixer-section">
          <span className="mixer-section-label">Core Story Levers</span>

          <LeverSelect
            id={`${idPrefix}-protagonist`}
            label="Protagonist"
            value={levers.protagonistArchetype}
            options={pack.levers.protagonistArchetypes}
            locked={locks.protagonist}
            onChange={(val) => onUpdateLevers({ protagonistArchetype: val })}
            onToggleLock={() => onToggleLock('protagonist')}
          />

          <LeverSelect
            id={`${idPrefix}-love-interest`}
            label="Love Interest"
            value={levers.loveInterestArchetype}
            options={pack.levers.loveInterestArchetypes}
            locked={locks.loveInterest}
            onChange={(val) => onUpdateLevers({ loveInterestArchetype: val })}
            onToggleLock={() => onToggleLock('loveInterest')}
          />

          <LeverSelect
            id={`${idPrefix}-crisis`}
            label="Small-Town Crisis"
            value={levers.crisis}
            options={pack.levers.crises}
            locked={locks.crisis}
            onChange={(val) => onUpdateLevers({ crisis: val })}
            onToggleLock={() => onToggleLock('crisis')}
          />
        </div>

        <div className="mixer-section mixer-section--variables">
          <span className="mixer-section-label">Cast &amp; Story Variables</span>

          <div className="gender-pills-row">
            <div className="gender-pill-group">
              <span className="mini-control-label">Lead</span>
              <div
                className="mini-segmented mini-segmented--3"
                role="radiogroup"
                aria-label="Lead gender"
              >
                {leadGenderOptions.map((opt) => {
                  const active = protagonistGender === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`mini-segmented-btn${active ? ' mini-segmented-btn--active' : ''}`}
                      onClick={() =>
                        onUpdateLevers({ protagonistGender: opt.value })
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="gender-pill-group">
              <span className="mini-control-label">Match</span>
              <div
                className="mini-segmented mini-segmented--3"
                role="radiogroup"
                aria-label="Love interest gender"
              >
                {matchGenderOptions.map((opt) => {
                  const active = loveInterestGender === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`mini-segmented-btn${active ? ' mini-segmented-btn--active' : ''}`}
                      onClick={() =>
                        onUpdateLevers({ loveInterestGender: opt.value })
                      }
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="ingredients-chips-row">
            <button
              type="button"
              className={`ingredient-chip${hasFiance ? ' ingredient-chip--active' : ''}`}
              aria-pressed={hasFiance}
              onClick={() => onUpdateLevers({ hasFiance: !hasFiance })}
            >
              <span className="ingredient-chip-dot" aria-hidden="true" />
              <span>Big-City Fiancé</span>
            </button>

            <button
              type="button"
              className={`ingredient-chip${hasMeddlingElder ? ' ingredient-chip--active' : ''}`}
              aria-pressed={hasMeddlingElder}
              onClick={() =>
                onUpdateLevers({ hasMeddlingElder: !hasMeddlingElder })
              }
            >
              <span className="ingredient-chip-dot" aria-hidden="true" />
              <span>Meddling Elder</span>
            </button>
          </div>

          <div className="companion-row">
            <span className="mini-control-label">Companion</span>
            <div
              className="mini-segmented mini-segmented--4"
              role="radiogroup"
              aria-label="Companion type"
            >
              {companionOptions.map((opt) => {
                const active = companionType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`mini-segmented-btn${
                      active
                        ? opt.value === 'none'
                          ? ' mini-segmented-btn--muted-active'
                          : ' mini-segmented-btn--active'
                        : ''
                    }`}
                    onClick={() => onUpdateLevers({ companionType: opt.value })}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mixer-section">
          <span className="mixer-section-label">Satire Dial</span>
          <SatireDial
            value={satireLevel}
            onChange={(val) => onUpdateLevers({ satireLevel: val })}
          />
        </div>

        <div className="mixer-section">
          <span className="mixer-section-label">Trope Intensity</span>
          <div className="sliders-stack">
            <TropeSlider
              id={`${idPrefix}-flannel`}
              label={sliderNuance.flannel.label}
              value={levers.flannelDensity}
              min={1}
              max={5}
              valueLabel={sliderNuance.flannel.valueLabel}
              leftLabel={sliderNuance.flannel.leftLabel}
              rightLabel={sliderNuance.flannel.rightLabel}
              effectHint={sliderNuance.flannel.effectHint}
              onChange={(val) => onUpdateLevers({ flannelDensity: val })}
            />

            <TropeSlider
              id={`${idPrefix}-magic`}
              label={sliderNuance.magic.label}
              value={levers.magicalRealism}
              min={1}
              max={3}
              valueLabel={sliderNuance.magic.valueLabel}
              leftLabel={sliderNuance.magic.leftLabel}
              rightLabel={sliderNuance.magic.rightLabel}
              effectHint={sliderNuance.magic.effectHint}
              onChange={(val) => onUpdateLevers({ magicalRealism: val })}
            />

            {hasFiance && (
              <TropeSlider
                id={`${idPrefix}-fiance`}
                label={sliderNuance.fiance.label}
                value={levers.fianceAwfulness}
                min={1}
                max={5}
                valueLabel={sliderNuance.fiance.valueLabel}
                leftLabel={sliderNuance.fiance.leftLabel}
                rightLabel={sliderNuance.fiance.rightLabel}
                effectHint={sliderNuance.fiance.effectHint}
                onChange={(val) => onUpdateLevers({ fianceAwfulness: val })}
              />
            )}
          </div>
        </div>

        <FamilyCastPanel
          familyCast={levers.familyCast ?? {}}
          hasFiance={hasFiance}
          hasMeddlingElder={hasMeddlingElder}
          companionType={companionType}
          onChange={(next) => onUpdateLevers({ familyCast: next })}
        />
      </div>

      <div className="mixer-footer">
        <button
          type="button"
          className="btn-greenlight"
          onClick={onGreenlight}
          disabled={isGenerating}
        >
          <Sparkles size={17} aria-hidden="true" />
          <span>{isGenerating ? 'Greenlighting...' : ctaLabel}</span>
        </button>

        <button
          type="button"
          className="btn-spin"
          onClick={onSpin}
          disabled={isGenerating}
        >
          <Dices
            size={16}
            aria-hidden="true"
            className={isGenerating ? 'spin-icon-active' : undefined}
          />
          <span>Spin the Tropes</span>
        </button>
      </div>
    </section>
  );
}
