import React from 'react';
import { AspectRatioId, LightLeakMode } from '../types/film';

interface ControlStripProps {
  exposure: number;
  onStepExposure: () => void;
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

export const ControlStrip: React.FC<ControlStripProps> = ({
  exposure,
  onStepExposure,
  lightLeakMode,
  onCycleLightLeak,
  aspectRatio,
  onCycleAspectRatio,
  labOpen,
  isTweaked,
  onToggleLab,
}) => {
  const evText = exposure > 0 ? `+${exposure.toFixed(1)}` : exposure.toFixed(1);

  return (
    <div className="control-strip">
      <button
        type="button"
        className={`dial-control ${Math.abs(exposure) > 0.05 ? 'highlighted' : ''}`}
        onClick={onStepExposure}
      >
        <span className="dial-label">EV</span>
        <span className="dial-value">{evText}</span>
      </button>

      <button
        type="button"
        className={`dial-control ${lightLeakMode !== 'off' ? 'highlighted' : ''}`}
        onClick={onCycleLightLeak}
      >
        <span className="dial-label">LEAK</span>
        <span className="dial-value">{LEAK_LABELS[lightLeakMode]}</span>
      </button>

      <button type="button" className="dial-control" onClick={onCycleAspectRatio}>
        <span className="dial-label">FRAME</span>
        <span className="dial-value">{aspectRatio}</span>
      </button>

      <button
        type="button"
        className={`dial-control ${labOpen || isTweaked ? 'highlighted' : ''}`}
        onClick={onToggleLab}
      >
        <span className="dial-label">RECIPE</span>
        <span className="dial-value">LAB</span>
      </button>
    </div>
  );
};
