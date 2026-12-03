import React from 'react';
import { AspectRatioId, LightLeakMode } from '../types/film';

interface ControlStripProps {
  exposure: number;
  onSetExposure: (ev: number) => void;
  onStepExposure: () => void;
  zoom: number;
  onToggleZoom: () => void;
  lightLeakMode: LightLeakMode;
  onCycleLightLeak: () => void;
  aspectRatio: AspectRatioId;
  onCycleAspectRatio: () => void;
  labOpen: boolean;
  isTweaked: boolean;
  onToggleLab: () => void;
}

const LEAK_LABELS: Record<LightLeakMode, string> = {
  off: 'OFF',
  warm: 'WARM',
  prism: 'PRISM',
  amber: 'AMBER',
};

const EV_STEPS = [-2.0, -1.5, -1.0, -0.5, 0.0, 0.5, 1.0, 1.5, 2.0];

export const ControlStrip: React.FC<ControlStripProps> = ({
  exposure,
  onSetExposure,
  onStepExposure,
  zoom,
  onToggleZoom,
  lightLeakMode,
  onCycleLightLeak,
  aspectRatio,
  onCycleAspectRatio,
  labOpen,
  isTweaked,
  onToggleLab,
}) => {
  const clampedEv = Math.max(-2, Math.min(2, exposure));
  const needlePct = ((clampedEv + 2) / 4) * 100;
  const evText = clampedEv > 0 ? `+${clampedEv.toFixed(1)}` : clampedEv.toFixed(1);

  return (
    <div className="instrument-console">
      {/* Row 1: Horizontal Knurled EV Exposure Ruler (-2 to +2) */}
      <div className="ev-ruler-row">
        <span className="ev-ruler-title">EV</span>
        <div className="ev-ruler" role="group" aria-label="노출 보정 다이얼">
          <div className="ev-ticks">
            {EV_STEPS.map((step) => {
              const isMajor = Number.isInteger(step);
              const isZero = step === 0;
              const isActive = Math.abs(clampedEv - step) < 0.25;
              return (
                <button
                  key={step}
                  type="button"
                  className={`ev-tick-btn ${isMajor ? 'major' : 'minor'} ${isZero ? 'zero' : ''} ${
                    isActive ? 'active' : ''
                  }`}
                  onClick={() => onSetExposure(step)}
                  aria-label={`EV ${step > 0 ? `+${step}` : step}`}
                  title={`EV ${step > 0 ? `+${step.toFixed(1)}` : step.toFixed(1)}`}
                >
                  <span className="ev-tick-mark" />
                </button>
              );
            })}
          </div>
          <div className="ev-scale-nums">
            <span>-2</span>
            <span>-1</span>
            <span>0</span>
            <span>+1</span>
            <span>+2</span>
          </div>
          <div className="ev-needle" style={{ left: `${needlePct}%` }}>
            <span className="ev-needle-cap" />
          </div>
        </div>
        <button
          type="button"
          className="ev-readout-btn"
          onClick={onStepExposure}
          title="노출 +0.5EV 순환"
        >
          {evText}
        </button>
      </div>

      {/* Row 2: Asymmetric Camera Instrument Switches */}
      <div className="instrument-row">
        <button
          type="button"
          className={`inst-switch ${zoom > 1.2 ? 'active' : ''}`}
          onClick={onToggleZoom}
          title="렌즈 화각 전환"
        >
          <span>{zoom > 1.2 ? '70mm · 2x' : '35mm · 1x'}</span>
        </button>

        <button
          type="button"
          className="inst-switch"
          onClick={onCycleAspectRatio}
          title="프레임 비율 전환"
        >
          <span>FRAME {aspectRatio}</span>
        </button>

        <button
          type="button"
          className={`inst-switch ${lightLeakMode !== 'off' ? 'active' : ''}`}
          onClick={onCycleLightLeak}
          title="빛샘 효과 순환"
        >
          <span className={`inst-led ${lightLeakMode !== 'off' ? 'on' : ''}`} />
          <span>LEAK {LEAK_LABELS[lightLeakMode]}</span>
        </button>

        <button
          type="button"
          className={`inst-switch lab-dark ${labOpen || isTweaked ? 'active' : ''}`}
          onClick={onToggleLab}
          aria-label="RECIPE LAB"
        >
          <span className={`inst-led ${labOpen || isTweaked ? 'on' : 'warm'}`} />
          <span>RECIPE LAB</span>
        </button>
      </div>
    </div>
  );
};
