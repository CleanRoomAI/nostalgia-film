import React from 'react';
import { Volume2, VolumeX, Calendar } from 'lucide-react';
import { AspectRatioId, FilmStock, InputSource } from '../types/film';

interface TopDeckProps {
  frameCount: number;
  activeStock: FilmStock;
  aspectRatio: AspectRatioId;
  dateStampEnabled: boolean;
  onToggleDateStamp: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  inputSource: InputSource;
  onToggleInputSource: () => void;
}

export const TopDeck: React.FC<TopDeckProps> = ({
  frameCount,
  activeStock,
  aspectRatio,
  dateStampEnabled,
  onToggleDateStamp,
  soundEnabled,
  onToggleSound,
  inputSource,
  onToggleInputSource,
}) => {
  const expText = String((frameCount % 36) + 1).padStart(2, '0');

  return (
    <header className="top-deck">
      <div className="top-left-cluster">
        <div className="brand-plate">
          <div className="brand-top-row">
            <span className="brand-title" title="Nostalgia Film">
              N.F
            </span>
            <span className={`brand-led ${inputSource === 'camera' ? 'live' : ''}`} />
          </div>
          <span className="brand-sub">MODEL II</span>
        </div>

        <div
          className="mech-counter-dial"
          aria-label={`프레임 카운터 ${expText}`}
          title={`EXP ${expText}/36 · ${aspectRatio}`}
        >
          <span className="mech-counter-inner">{expText}</span>
        </div>
      </div>

      <div className="top-right-cluster">
        <div className="lcd-window" aria-label="카메라 필름 상태 창">
          <span>
            {activeStock.code} · {activeStock.iso}
          </span>
        </div>

        <div className="top-toggle-group">
          <button
            type="button"
            className={`chrome-pill-btn ${dateStampEnabled ? 'active' : ''}`}
            onClick={onToggleDateStamp}
            title="날짜 스탬프"
          >
            <Calendar size={10} />
            <span>DATE</span>
          </button>
          <button
            type="button"
            className={`chrome-pill-btn icon-only ${soundEnabled ? 'active' : ''}`}
            onClick={onToggleSound}
            aria-label="셔터 사운드"
            title="셔터 사운드"
          >
            {soundEnabled ? <Volume2 size={11} /> : <VolumeX size={11} />}
          </button>
          <button
            type="button"
            className={`chrome-pill-btn ${inputSource === 'camera' ? 'active' : ''}`}
            onClick={onToggleInputSource}
            title="카메라 / 데모 전환"
          >
            {inputSource === 'camera' ? 'CAM' : 'DEMO'}
          </button>
        </div>
      </div>
    </header>
  );
};
