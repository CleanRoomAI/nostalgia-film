import React, { useRef } from 'react';
import { Film, ImagePlus, RefreshCw, Sparkles } from 'lucide-react';
import { CapturedPhoto, InputSource } from '../types/film';

interface ShutterDeckProps {
  photos: CapturedPhoto[];
  onOpenDarkroom: () => void;
  onCapture: () => void;
  onImportImage: (file: File) => void;
  inputSource: InputSource;
  onFlipOrCycleScene: () => void;
}

export const ShutterDeck: React.FC<ShutterDeckProps> = ({
  photos,
  onOpenDarkroom,
  onCapture,
  onImportImage,
  inputSource,
  onFlipOrCycleScene,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const latestPhoto = photos[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportImage(file);
    }
    e.target.value = '';
  };

  return (
    <div className="shutter-deck">
      <button
        type="button"
        className="roll-slot-btn"
        onClick={onOpenDarkroom}
        aria-label="암실 필름 롤 열기"
        title="암실 필름 롤 보기"
      >
        {latestPhoto ? (
          <img src={latestPhoto.dataUrl} alt="최근 촬영 사진" />
        ) : (
          <div className="roll-empty-film">
            <Film size={16} />
            <span>36EXP</span>
          </div>
        )}
        <span className="roll-count-badge">{photos.length}</span>
      </button>

      <div className="shutter-outer">
        <button
          type="button"
          className="shutter-btn"
          onClick={onCapture}
          aria-label="셔터 촬영"
          title="촬영하기 (Space)"
        >
          <span className="shutter-core" />
        </button>
      </div>

      <div className="deck-right-actions">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
        <button
          type="button"
          className="round-hw-btn"
          onClick={() => fileInputRef.current?.click()}
          aria-label="사진 불러오기"
          title="갤러리 사진 불러와서 보정"
        >
          <ImagePlus size={17} />
        </button>
        <button
          type="button"
          className="round-hw-btn"
          onClick={onFlipOrCycleScene}
          aria-label={inputSource === 'camera' ? '전후면 카메라 전환' : '데모 장면 변경'}
          title={inputSource === 'camera' ? '카메라 전환' : '데모 장면 변경'}
        >
          {inputSource === 'camera' ? <RefreshCw size={17} /> : <Sparkles size={17} />}
        </button>
      </div>
    </div>
  );
};
