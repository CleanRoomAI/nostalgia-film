import React, { useState } from 'react';
import { ArrowLeft, Download, Eye, Trash2, X } from 'lucide-react';
import { CapturedPhoto } from '../types/film';

interface DarkroomModalProps {
  photos: CapturedPhoto[];
  onClose: () => void;
  onDeletePhoto: (id: string) => void;
}

export const DarkroomModal: React.FC<DarkroomModalProps> = ({
  photos,
  onClose,
  onDeletePhoto,
}) => {
  const [selected, setSelected] = useState<CapturedPhoto | null>(null);
  const [showOriginal, setShowOriginal] = useState(false);

  const handleDownload = (photo: CapturedPhoto) => {
    const link = document.createElement('a');
    link.href = photo.dataUrl;
    link.download = `NF_${photo.stockCode}_${String(photo.frameNumber).padStart(2, '0')}.jpg`;
    link.click();
  };

  const handleDelete = (id: string) => {
    onDeletePhoto(id);
    setSelected(null);
    setShowOriginal(false);
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
      d.getDate()
    ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  };

  return (
    <div className="darkroom-overlay" role="dialog" aria-label="암실 필름 롤">
      <div className="darkroom-header">
        {selected ? (
          <button
            type="button"
            className="hw-pill-btn"
            onClick={() => {
              setSelected(null);
              setShowOriginal(false);
            }}
          >
            <ArrowLeft size={13} />
            <span>필름 롤 목록</span>
          </button>
        ) : (
          <span className="brand-title">DARKROOM · {photos.length} FRAMES</span>
        )}
        <button type="button" className="hw-pill-btn" onClick={onClose}>
          <X size={13} />
          <span>닫기</span>
        </button>
      </div>

      {selected ? (
        <div className="lightbox-body">
          <div className="lightbox-image-wrap">
            <img
              src={showOriginal ? selected.originalDataUrl : selected.dataUrl}
              alt={`${selected.stockName} 촬영본`}
            />
            <span className="compare-pill">
              {showOriginal ? 'ORIGINAL (원본)' : `${selected.stockCode} FILM`}
            </span>
          </div>

          <div className="lightbox-meta">
            <span>
              #{String(selected.frameNumber).padStart(2, '0')}A · {selected.stockName}
            </span>
            <span>{formatTime(selected.timestamp)}</span>
          </div>

          <div className="lightbox-actions">
            <button
              type="button"
              className={`lab-action-btn ${showOriginal ? 'primary' : ''}`}
              onClick={() => setShowOriginal((prev) => !prev)}
            >
              <Eye size={14} />
              <span>{showOriginal ? '필름 결과 보기' : '원본 비교'}</span>
            </button>

            <button
              type="button"
              className="lab-action-btn primary"
              onClick={() => handleDownload(selected)}
            >
              <Download size={14} />
              <span>고화질 저장</span>
            </button>

            <button
              type="button"
              className="lab-action-btn danger"
              onClick={() => handleDelete(selected.id)}
            >
              <Trash2 size={14} />
              <span>삭제</span>
            </button>
          </div>
        </div>
      ) : photos.length === 0 ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            color: 'var(--ivory-muted)',
            fontSize: 13,
          }}
        >
          <span>아직 촬영된 필름이 없습니다.</span>
          <span style={{ fontSize: 11 }}>셔터 버튼을 눌러 첫 번째 컷을 담아보세요.</span>
        </div>
      ) : (
        <div className="film-strip-grid">
          {photos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              className="film-frame-card"
              onClick={() => {
                setSelected(photo);
                setShowOriginal(false);
              }}
            >
              <div className="sprocket-row">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <span key={idx} className="sprocket-hole" />
                ))}
              </div>
              <div className="frame-thumb-box">
                <img src={photo.dataUrl} alt={`프레임 ${photo.frameNumber}`} />
              </div>
              <div className="frame-caption">
                <span>{String(photo.frameNumber).padStart(2, '0')}A</span>
                <span>{photo.stockCode}</span>
              </div>
              <div className="sprocket-row">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <span key={idx} className="sprocket-hole" />
                ))}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
