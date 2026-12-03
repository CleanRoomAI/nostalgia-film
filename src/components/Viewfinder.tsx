import React, { useState } from 'react';
import { Camera, ChevronDown, ArrowLeft } from 'lucide-react';
import { ASPECT_RATIOS, AspectRatioId, InputSource } from '../types/film';
import { DEMO_SCENES } from '../engine/DemoScenes';

interface ViewfinderProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  aspectRatio: AspectRatioId;
  dateStampText: string | null;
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
      {/* External Optical Bezel Bar — keeps photographic viewfinder completely unobstructed */}
      <div className="vf-bezel-bar">
        {inputSource === 'demo' && (
          <>
            <button
              type="button"
              className="vf-bezel-scene"
              onClick={onCycleDemoScene}
              title="데모 장면 변경"
            >
              <span className="vf-scene-dot" />
              <span>DEMO: {currentDemo.label}</span>
              <ChevronDown size={13} />
            </button>
            <button
              type="button"
              className="vf-bezel-cam-btn"
              onClick={onRequestCamera}
            >
              <Camera size={12} />
              <span>실시간 카메라 켜기</span>
            </button>
          </>
        )}

        {inputSource === 'photo' && (
          <>
            <span className="vf-bezel-status">GALLERY PHOTO · 보정 모드</span>
            <button
              type="button"
              className="vf-bezel-cam-btn"
              onClick={onExitPhotoMode}
            >
              <ArrowLeft size={12} />
              <span>데모로 돌아가기</span>
            </button>
          </>
        )}

        {inputSource === 'camera' && (
          <>
            <span className="vf-bezel-status live">
              <span className="vf-scene-dot live" />
              LIVE OPTICAL FINDER
            </span>
            <span className="vf-bezel-sub">터치해 초점 링 확인</span>
          </>
        )}
      </div>

      <div className="viewfinder-stage">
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
            <span className="vf-rf-patch" />
          </div>

          {focusPos && (
            <span
              key={focusPos.key}
              className="vf-focus-ring"
              style={{ left: focusPos.x, top: focusPos.y }}
            />
          )}

          {dateStampText && <div className="vf-date-preview">{dateStampText}</div>}

          {shutterBlinking && <div className="shutter-curtain" />}
        </div>
      </div>
    </section>
  );
};
