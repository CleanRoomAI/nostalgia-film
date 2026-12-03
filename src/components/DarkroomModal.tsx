import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  HardDrive,
  Layers,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { CapturedPhoto } from '../types/film';
import { getStorageReport, StorageReport } from '../storage/PhotoStore';

interface DarkroomModalProps {
  photos: CapturedPhoto[];
  onClose: () => void;
  onDeletePhoto: (id: string) => void;
  onStripOriginals: () => Promise<void>;
  onNotify?: (msg: string) => void;
}

export const DarkroomModal: React.FC<DarkroomModalProps> = ({
  photos,
  onClose,
  onDeletePhoto,
  onStripOriginals,
  onNotify,
}) => {
  const [selected, setSelected] = useState<CapturedPhoto | null>(null);
  const [compareMode, setCompareMode] = useState<'split' | 'film'>('split');
  const [splitPos, setSplitPos] = useState<number>(50);
  const [report, setReport] = useState<StorageReport | null>(null);
  const [exporting, setExporting] = useState(false);
  const [stripping, setStripping] = useState(false);

  useEffect(() => {
    let active = true;
    getStorageReport(photos).then((nextReport) => {
      if (active) setReport(nextReport);
    });
    return () => {
      active = false;
    };
  }, [photos]);

  const handleDownload = (photo: CapturedPhoto) => {
    const link = document.createElement('a');
    link.href = photo.dataUrl;
    link.download = `NF_${photo.stockCode}_${String(photo.frameNumber).padStart(2, '0')}.jpg`;
    link.click();
  };

  const handleExportAll = () => {
    if (photos.length === 0 || exporting) return;
    setExporting(true);
    photos.forEach((photo, idx) => {
      window.setTimeout(() => {
        handleDownload(photo);
        if (idx === photos.length - 1) {
          setExporting(false);
        }
      }, idx * 220);
    });
    onNotify?.(`필름 ${photos.length}장 내보내기를 시작했습니다.`);
  };

  const handleStrip = async () => {
    if (!report || report.originalCount === 0 || stripping) return;
    setStripping(true);
    try {
      await onStripOriginals();
      setSelected((prev) => (prev ? { ...prev, originalDataUrl: '' } : null));
      setCompareMode('film');
    } finally {
      setStripping(false);
    }
  };

  const handleDelete = (id: string) => {
    onDeletePhoto(id);
    setSelected(null);
    setCompareMode('split');
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
      d.getDate()
    ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
      d.getMinutes()
    ).padStart(2, '0')}`;
  };

  const totalMb = ((report?.totalBytes ?? 0) / (1024 * 1024)).toFixed(1);
  const originalCount = report?.originalCount ?? 0;
  const levelClass =
    report?.level === 'critical'
      ? 'is-critical'
      : report?.level === 'warn'
        ? 'is-warn'
        : '';

  const hasOriginal = Boolean(selected?.originalDataUrl);
  const isSplitActive = Boolean(selected && hasOriginal && compareMode === 'split');

  return (
    <div className="darkroom-overlay" role="dialog" aria-label="암실 필름 롤">
      <div className="darkroom-header">
        {selected ? (
          <button
            type="button"
            className="chrome-pill-btn"
            onClick={() => {
              setSelected(null);
              setCompareMode('split');
            }}
          >
            <ArrowLeft size={13} />
            <span>필름 롤 목록</span>
          </button>
        ) : (
          <span className="brand-title">DARKROOM · {photos.length} FRAMES</span>
        )}
        <button type="button" className="chrome-pill-btn" onClick={onClose}>
          <X size={13} />
          <span>닫기</span>
        </button>
      </div>

      {!selected && (
        <div className={`darkroom-storage-bar ${levelClass}`}>
          <div className="darkroom-storage-top">
            <span className="darkroom-storage-meta">
              <HardDrive size={12} />
              <span>
                저장 약 {totalMb} MB · {photos.length}장
                {originalCount > 0 ? ` (원본 ${originalCount}장 포함)` : ''}
              </span>
            </span>
            <div className="darkroom-storage-actions">
              <button
                type="button"
                className="darkroom-mini-btn"
                disabled={photos.length === 0 || exporting}
                onClick={handleExportAll}
              >
                <Download size={11} />
                <span>{exporting ? '내보내는 중...' : '전체 내보내기'}</span>
              </button>
              <button
                type="button"
                className="darkroom-mini-btn"
                disabled={originalCount === 0 || stripping}
                onClick={handleStrip}
              >
                <Layers size={11} />
                <span>{stripping ? '정리 중...' : '원본 정리'}</span>
              </button>
            </div>
          </div>
          <p className="darkroom-storage-note">
            {report?.level === 'critical'
              ? '저장 용량이 많이 찼습니다. iOS Safari에서 정리되기 전에 전체 내보내기와 원본 정리를 권장합니다.'
              : report?.level === 'warn'
                ? '필름이 쌓여 용량이 늘어나고 있습니다. 중요한 컷은 기기 사진첩에 저장해 두세요.'
                : 'iOS Safari는 용량 압박 시 임시 저장 데이터를 정리할 수 있어 중요한 컷은 기기 저장을 권장합니다.'}
          </p>
        </div>
      )}

      {selected ? (
        <div className="lightbox-body">
          <div className="lightbox-image-wrap">
            {isSplitActive ? (
              <div className="split-compare-stage">
                <img
                  className="split-base-img"
                  src={selected.dataUrl}
                  alt={`${selected.stockName} 촬영본`}
                />
                <img
                  className="split-overlay-img"
                  src={selected.originalDataUrl}
                  alt={`${selected.stockName} 원본`}
                  style={{ clipPath: `inset(0 ${100 - splitPos}% 0 0)` }}
                />
                <div className="split-divider-line" style={{ left: `${splitPos}%` }}>
                  <span className="split-handle-knob">◀ ▶</span>
                </div>
                <input
                  type="range"
                  className="split-range-input"
                  aria-label="Before/After 분할 비교 슬라이더"
                  min={0}
                  max={100}
                  value={splitPos}
                  onChange={(e) => setSplitPos(Number(e.target.value))}
                />
                <span className="compare-pill left">ORIGINAL</span>
                <span className="compare-pill right">{selected.stockCode} FILM</span>
              </div>
            ) : (
              <>
                <img src={selected.dataUrl} alt={`${selected.stockName} 촬영본`} />
                <span className="compare-pill right">{selected.stockCode} FILM</span>
              </>
            )}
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
              className={`lab-action-btn ${isSplitActive ? 'primary' : ''}`}
              disabled={!hasOriginal}
              onClick={() =>
                setCompareMode((prev) => (prev === 'split' ? 'film' : 'split'))
              }
            >
              <SlidersHorizontal size={14} />
              <span>
                {!hasOriginal
                  ? '원본 정리됨'
                  : isSplitActive
                    ? '필름 단독 보기'
                    : '분할 비교'}
              </span>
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
            color: 'var(--espresso-muted)',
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
                setCompareMode(photo.originalDataUrl ? 'split' : 'film');
                setSplitPos(50);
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
