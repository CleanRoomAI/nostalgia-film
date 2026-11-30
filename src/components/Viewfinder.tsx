import React, { useState } from 'react';
import { Camera, Sparkles, ArrowLeft } from 'lucide-react';
import { ASPECT_RATIOS, AspectRatioId, InputSource } from '../types/film';
import { DEMO_SCENES } from '../engine/DemoScenes';

interface ViewfinderProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  aspectRatio: AspectRatioId;
  dateStampText: string | null;
  zoom: number;
  onToggleZoom: () => void;
  inputSource: InputSource;
  demoSceneIndex: number;
  onCycleDemoScene: () => void;
  onRequestCamera: () => void;
  onExitPhotoMode: () => void;
  shutterBlinking: boolean;
  onDropImageFile: (file: File) => void;
}

export const Viewfinder: React.FC<ViewfinderProps> = ({
  canvasRef,
  aspectRatio,
  dateStampText,
  zoom,
  onToggleZoom,
  inputSource,
  demoSceneIndex,
  onCycleDemoScene,
  onRequestCamera,
  onExitPhotoMode,
  shutterBlinking,
  onDropImageFile,
}) => {
  const [focusPos, setFocusPos] = useState<{ x: number; y: number; key: number } | null>(null);
  const ratioValue = ASPECT_RATIOS[aspectRatio];
  const currentDemo = DEMO_SCENES[demoSceneIndex % DEMO_SCENES.length];

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setFocusPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      key: Date.now(),
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onDropImageFile(file);
    }
  };

  return (
    <section
      className="viewfinder-bay"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div
        className="viewfinder-housing"
        style={
          ratioValue < 1
            ? {
                aspectRatio: String(ratioValue),
                height: '100%',
                width: 'auto',
                maxWidth: '100%',
              }
            : {
                aspectRatio: String(ratioValue),
                width: '100%',
                height: 'auto',
                maxHeight: '100%',
              }
        }
        onPointerDown={handlePointerDown}
      >
        <canvas ref={canvasRef} className="viewfinder-canvas" />

        <div className="viewfinder-reticle">
          <span className="vf-corner vf-tl" />
          <span className="vf-corner vf-tr" />
          <span className="vf-corner vf-bl" />
          <span className="vf-corner vf-br" />
          <span className="vf-center-cross" />
        </div>

        {focusPos && (
          <span
            key={focusPos.key}
            className="vf-focus-ring"
            style={{ left: focusPos.x, top: focusPos.y }}
          />
        )}

        <div className="vf-top-hud">
          {inputSource === 'demo' && (
            <>
              <button
                type="button"
                className="vf-badge-btn"
                onClick={onCycleDemoScene}
                title="데모 장면 변경"
              >
                <Sparkles size={12} />
                <span>DEMO: {currentDemo.label}</span>
              </button>
              <button
                type="button"
                className="vf-badge-btn accent"
                onClick={onRequestCamera}
              >
                <Camera size={12} />
                <span>실시간 카메라 켜기</span>
              </button>
            </>
          )}

          {inputSource === 'photo' && (
            <button
              type="button"
              className="vf-badge-btn accent"
              onClick={onExitPhotoMode}
            >
              <ArrowLeft size={12} />
              <span>사진 보정 중 · 돌아가기</span>
            </button>
          )}
        </div>

        <button
          type="button"
          className="vf-focal-btn"
          onClick={onToggleZoom}
          title="렌즈 화각 전환"
        >
          {zoom > 1.2 ? '70mm · 2x' : '35mm · 1x'}
        </button>

        {dateStampText && <div className="vf-date-preview">{dateStampText}</div>}

        {shutterBlinking && <div className="shutter-curtain" />}
      </div>
    </section>
  );
};
