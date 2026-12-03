import React, { useState } from 'react';
import { RotateCcw, Save, Trash2, X } from 'lucide-react';
import { FilmParams, FilmStock } from '../types/film';

interface FilmLabDrawerProps {
  activeStock: FilmStock;
  params: FilmParams;
  lightLeakStrength: number;
  onChangeParams: (next: FilmParams) => void;
  onChangeLightLeakStrength: (val: number) => void;
  onReset: () => void;
  onSaveRecipe: (name: string, accentColor: string) => void;
  onDeleteRecipe: (id: string) => void;
  onClose: () => void;
}

const ACCENT_SWATCHES = ['#d94e28', '#e8a848', '#16a34a', '#0284c7', '#9333ea', '#1d1b18'];

interface SliderDef {
  key: keyof Pick<
    FilmParams,
    | 'exposure'
    | 'contrast'
    | 'warmth'
    | 'tint'
    | 'saturation'
    | 'fade'
    | 'grain'
    | 'halation'
    | 'vignette'
  >;
  label: string;
  min: number;
  max: number;
  step: number;
}

const SLIDERS: SliderDef[] = [
  { key: 'exposure', label: '노출 (EV)', min: -2, max: 2, step: 0.05 },
  { key: 'contrast', label: '대비 (Contrast)', min: -0.4, max: 0.6, step: 0.02 },
  { key: 'warmth', label: '색온도 (Warmth)', min: -0.5, max: 0.5, step: 0.02 },
  { key: 'tint', label: '틴트 (Tint)', min: -0.3, max: 0.3, step: 0.02 },
  { key: 'saturation', label: '채도 (Sat)', min: 0, max: 1.8, step: 0.02 },
  { key: 'fade', label: '매트 페이드', min: 0, max: 0.25, step: 0.01 },
  { key: 'grain', label: '필름 입자', min: 0, max: 1, step: 0.02 },
  { key: 'halation', label: '할레이션', min: 0, max: 1, step: 0.02 },
  { key: 'vignette', label: '비네팅', min: 0, max: 1, step: 0.02 },
];

export const FilmLabDrawer: React.FC<FilmLabDrawerProps> = ({
  activeStock,
  params,
  lightLeakStrength,
  onChangeParams,
  onChangeLightLeakStrength,
  onReset,
  onSaveRecipe,
  onDeleteRecipe,
  onClose,
}) => {
  const [recipeName, setRecipeName] = useState('');
  const [accentColor, setAccentColor] = useState(ACCENT_SWATCHES[0]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = recipeName.trim();
    if (!trimmed) return;
    onSaveRecipe(trimmed, accentColor);
    setRecipeName('');
  };

  return (
    <div className="lab-drawer" role="dialog" aria-label="나만의 필름 레시피 연구실">
      <div className="lab-header">
        <span className="lab-title">FILM LAB · {activeStock.name}</span>
        <button type="button" className="hw-pill-btn" onClick={onClose} aria-label="닫기">
          <X size={13} />
          <span>닫기</span>
        </button>
      </div>

      <div className="lab-sliders">
        {SLIDERS.map((s) => {
          const val = params[s.key];
          return (
            <label key={s.key} className="slider-row">
              <div className="slider-head">
                <span>{s.label}</span>
                <span>{val.toFixed(2)}</span>
              </div>
              <input
                type="range"
                className="lab-range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={val}
                onChange={(e) =>
                  onChangeParams({
                    ...params,
                    [s.key]: parseFloat(e.target.value),
                  })
                }
              />
            </label>
          );
        })}

        <label className="slider-row">
          <div className="slider-head">
            <span>빛샘 강도</span>
            <span>{lightLeakStrength.toFixed(2)}</span>
          </div>
          <input
            type="range"
            className="lab-range"
            min={0}
            max={1}
            step={0.02}
            value={lightLeakStrength}
            onChange={(e) => onChangeLightLeakStrength(parseFloat(e.target.value))}
          />
        </label>
      </div>

      <div className="lab-footer">
        <form className="lab-save-form" onSubmit={handleSave}>
          <input
            type="text"
            className="lab-input"
            maxLength={18}
            placeholder="나만의 레시피 이름 (예: MY FILM)"
            value={recipeName}
            onChange={(e) => setRecipeName(e.target.value)}
          />
          <button
            type="submit"
            className="lab-action-btn primary"
            disabled={!recipeName.trim()}
          >
            <Save size={13} />
            <span>저장</span>
          </button>
        </form>

        <div className="lab-btn-row">
          <div className="color-swatches">
            {ACCENT_SWATCHES.map((hex) => (
              <button
                key={hex}
                type="button"
                className={`color-swatch ${accentColor === hex ? 'active' : ''}`}
                style={{ background: hex }}
                onClick={() => setAccentColor(hex)}
                aria-label={`색상 ${hex}`}
              />
            ))}
          </div>
          <div className="lab-btn-group">
            <button type="button" className="lab-action-btn" onClick={onReset}>
              <RotateCcw size={13} />
              <span>초기화</span>
            </button>
            {activeStock.isCustom && (
              <button
                type="button"
                className="lab-action-btn danger"
                onClick={() => onDeleteRecipe(activeStock.id)}
              >
                <Trash2 size={13} />
                <span>레시피 삭제</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
