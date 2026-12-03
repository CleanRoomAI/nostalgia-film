import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BUILTIN_FILM_STOCKS,
  deleteCustomStock,
  loadCustomStocks,
  saveCustomStock,
} from './data/filmStocks';
import {
  ASPECT_RATIOS,
  AspectRatioId,
  CapturedPhoto,
  FilmParams,
  FilmStock,
  InputSource,
  LightLeakMode,
} from './types/film';
import { FilmPipeline } from './engine/FilmPipeline';
import { DEMO_SCENES, DemoSceneRenderer } from './engine/DemoScenes';
import { shutterAudio } from './engine/ShutterAudio';
import { deletePhoto, getAllPhotos, savePhoto, stripAllOriginals } from './storage/PhotoStore';
import { TopDeck } from './components/TopDeck';
import { Viewfinder } from './components/Viewfinder';
import { FilmDial } from './components/FilmDial';
import { ControlStrip } from './components/ControlStrip';
import { ShutterDeck } from './components/ShutterDeck';
import { FilmLabDrawer } from './components/FilmLabDrawer';
import { DarkroomModal } from './components/DarkroomModal';

const LEAK_SEQUENCE: LightLeakMode[] = ['off', 'warm', 'prism', 'amber'];
const RATIO_SEQUENCE: AspectRatioId[] = ['3:2', '3:4', '4:3', '1:1', '16:9'];

function formatQuartzDate(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `'${yy} ${mm} ${dd}`;
}

export function App() {
  const [customStocks, setCustomStocks] = useState<FilmStock[]>(() => loadCustomStocks());
  const allStocks = useMemo(() => [...customStocks, ...BUILTIN_FILM_STOCKS], [customStocks]);

  const [selectedStockId, setSelectedStockId] = useState<string>(BUILTIN_FILM_STOCKS[0].id);
  const activeStock = useMemo(
    () => allStocks.find((s) => s.id === selectedStockId) ?? BUILTIN_FILM_STOCKS[0],
    [allStocks, selectedStockId]
  );

  const [params, setParams] = useState<FilmParams>(() => ({ ...activeStock.params }));
  const [lightLeakMode, setLightLeakMode] = useState<LightLeakMode>('off');
  const [lightLeakStrength, setLightLeakStrength] = useState<number>(0.75);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioId>('3:4');
  const [dateStampEnabled, setDateStampEnabled] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [zoom, setZoom] = useState<number>(1.0);

  const [inputSource, setInputSource] = useState<InputSource>('demo');
  const [demoSceneIndex, setDemoSceneIndex] = useState<number>(1);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const [labOpen, setLabOpen] = useState<boolean>(false);
  const [darkroomOpen, setDarkroomOpen] = useState<boolean>(false);
  const [shutterBlinking, setShutterBlinking] = useState<boolean>(false);
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pipelineRef = useRef<FilmPipeline | null>(null);
  const demoRendererRef = useRef<DemoSceneRenderer | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const importedImageRef = useRef<HTMLImageElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const id = window.setTimeout(() => setToastMsg(null), 2600);
    return () => window.clearTimeout(id);
  }, [toastMsg]);

  useEffect(() => {
    shutterAudio.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    getAllPhotos().then(setPhotos);
  }, []);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user') => {
      if (!navigator.mediaDevices?.getUserMedia) {
        showToast('이 브라우저에서는 카메라 API를 지원하지 않아 데모 모드로 유지됩니다.');
        setInputSource('demo');
        return;
      }
      stopCameraStream();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1920 },
            height: { ideal: 1440 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (!videoRef.current) {
          const vid = document.createElement('video');
          vid.playsInline = true;
          vid.muted = true;
          videoRef.current = vid;
        }
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setInputSource('camera');
      } catch {
        setInputSource('demo');
        showToast('카메라 권한이 없거나 연결된 카메라가 없어 데모 모드로 전환합니다.');
      }
    },
    [showToast, stopCameraStream]
  );

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Initialize WebGL pipeline + render loop
  const renderStateRef = useRef({
    params,
    aspectRatio,
    lightLeakMode,
    lightLeakStrength,
    inputSource,
    demoSceneIndex,
    facingMode,
    zoom,
  });

  renderStateRef.current = {
    params,
    aspectRatio,
    lightLeakMode,
    lightLeakStrength,
    inputSource,
    demoSceneIndex,
    facingMode,
    zoom,
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let pipeline: FilmPipeline;
    try {
      pipeline = new FilmPipeline(canvas);
      pipelineRef.current = pipeline;
    } catch {
      showToast('WebGL 초기화에 실패했습니다.');
      return;
    }

    if (!demoRendererRef.current) {
      demoRendererRef.current = new DemoSceneRenderer(960, 640);
    }

    let rafId = 0;
    const startTime = performance.now();
    let lastFrameMs = startTime;
    let emaFrameMs = 16.7;
    let ecoMode =
      typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) <= 2;
    let slowFrames = 0;
    let fastFrames = 0;

    const frame = (now: number) => {
      const dt = now - lastFrameMs;
      lastFrameMs = now;
      if (dt > 0 && dt < 250) {
        emaFrameMs = emaFrameMs * 0.85 + dt * 0.15;
      }

      const state = renderStateRef.current;
      if (state.params.halation > 0.01) {
        if (!ecoMode && emaFrameMs > 28) {
          slowFrames += 1;
          fastFrames = 0;
          if (slowFrames >= 24) {
            ecoMode = true;
            slowFrames = 0;
          }
        } else if (ecoMode && emaFrameMs < 18) {
          fastFrames += 1;
          slowFrames = 0;
          if (fastFrames >= 45) {
            ecoMode = false;
            fastFrames = 0;
          }
        } else {
          slowFrames = 0;
          fastFrames = 0;
        }
      } else {
        slowFrames = 0;
        fastFrames = 0;
      }

      const targetAspect = ASPECT_RATIOS[state.aspectRatio];
      const desiredW = ecoMode ? 540 : 720;
      const desiredH = Math.round(desiredW / targetAspect);
      if (canvas.width !== desiredW || canvas.height !== desiredH) {
        canvas.width = desiredW;
        canvas.height = desiredH;
      }

      const elapsed = (now - startTime) * 0.001;
      let texSource: TexImageSource | null = null;
      let srcW = 0;
      let srcH = 0;
      let mirror = false;

      if (
        state.inputSource === 'camera' &&
        videoRef.current &&
        videoRef.current.readyState >= 2 &&
        videoRef.current.videoWidth > 0
      ) {
        texSource = videoRef.current;
        srcW = videoRef.current.videoWidth;
        srcH = videoRef.current.videoHeight;
        mirror = state.facingMode === 'user';
      } else if (state.inputSource === 'photo' && importedImageRef.current) {
        texSource = importedImageRef.current;
        srcW = importedImageRef.current.naturalWidth;
        srcH = importedImageRef.current.naturalHeight;
      } else if (demoRendererRef.current) {
        demoRendererRef.current.draw(state.demoSceneIndex, elapsed);
        texSource = demoRendererRef.current.canvas;
        srcW = demoRendererRef.current.canvas.width;
        srcH = demoRendererRef.current.canvas.height;
      }

      if (texSource && srcW > 0 && srcH > 0) {
        pipeline.render(texSource, srcW, srcH, {
          params: state.params,
          targetAspect,
          lightLeakMode: state.lightLeakMode,
          lightLeakStrength: state.lightLeakStrength,
          mirror,
          zoom: state.zoom,
          time: elapsed,
          ecoMode,
        });
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      pipeline.dispose();
      pipelineRef.current = null;
    };
  }, [showToast]);

  const selectStock = useCallback((stock: FilmStock) => {
    shutterAudio.playDialClick();
    setSelectedStockId(stock.id);
    setParams({ ...stock.params });
  }, []);

  const handleCapture = useCallback(async () => {
    const pipeline = pipelineRef.current;
    if (!pipeline) return;

    let texSource: TexImageSource | null = null;
    let srcW = 0;
    let srcH = 0;
    let mirror = false;

    if (
      inputSource === 'camera' &&
      videoRef.current &&
      videoRef.current.readyState >= 2 &&
      videoRef.current.videoWidth > 0
    ) {
      texSource = videoRef.current;
      srcW = videoRef.current.videoWidth;
      srcH = videoRef.current.videoHeight;
      mirror = facingMode === 'user';
    } else if (inputSource === 'photo' && importedImageRef.current) {
      texSource = importedImageRef.current;
      srcW = importedImageRef.current.naturalWidth;
      srcH = importedImageRef.current.naturalHeight;
    } else if (demoRendererRef.current) {
      texSource = demoRendererRef.current.canvas;
      srcW = demoRendererRef.current.canvas.width;
      srcH = demoRendererRef.current.canvas.height;
    }

    if (!texSource || srcW === 0 || srcH === 0) return;

    shutterAudio.playShutter();
    setShutterBlinking(true);
    window.setTimeout(() => setShutterBlinking(false), 150);

    const dateText = dateStampEnabled ? formatQuartzDate() : null;
    const { dataUrl, originalDataUrl } = pipeline.captureHighRes(
      texSource,
      srcW,
      srcH,
      {
        params,
        targetAspect: ASPECT_RATIOS[aspectRatio],
        lightLeakMode,
        lightLeakStrength,
        mirror,
        zoom,
        time: performance.now() * 0.001,
        ecoMode: false,
      },
      dateText
    );

    const nextFrameNum = photos.length + 1;
    const photo: CapturedPhoto = {
      id: `shot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dataUrl,
      originalDataUrl,
      stockId: activeStock.id,
      stockName: activeStock.name,
      stockCode: activeStock.code,
      timestamp: Date.now(),
      frameNumber: nextFrameNum,
      aspectRatio,
      dateStamp: dateText,
    };

    try {
      await savePhoto(photo);
      setPhotos((prev) => [photo, ...prev]);
    } catch {
      showToast(
        '저장 공간이 부족해 저장에 실패했습니다. 암실에서 사진을 기기로 내보낸 뒤 원본을 정리해 주세요.'
      );
    }
  }, [
    activeStock,
    aspectRatio,
    dateStampEnabled,
    facingMode,
    inputSource,
    lightLeakMode,
    lightLeakStrength,
    params,
    photos.length,
    showToast,
    zoom,
  ]);

  const handleImportImage = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          importedImageRef.current = img;
          stopCameraStream();
          setInputSource('photo');
          showToast('사진을 불러왔습니다. 필름과 빛샘을 조합한 뒤 셔터를 눌러 저장하세요!');
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    },
    [showToast, stopCameraStream]
  );

  // Desktop keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (darkroomOpen) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleCapture();
      } else if (e.code === 'ArrowRight') {
        const idx = allStocks.findIndex((s) => s.id === activeStock.id);
        const next = allStocks[(idx + 1) % allStocks.length];
        selectStock(next);
      } else if (e.code === 'ArrowLeft') {
        const idx = allStocks.findIndex((s) => s.id === activeStock.id);
        const prev = allStocks[(idx - 1 + allStocks.length) % allStocks.length];
        selectStock(prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStock.id, allStocks, darkroomOpen, handleCapture, selectStock]);

  const isTweaked = useMemo(() => {
    const base = activeStock.params;
    return (
      Math.abs(params.exposure - base.exposure) > 0.01 ||
      Math.abs(params.contrast - base.contrast) > 0.01 ||
      Math.abs(params.warmth - base.warmth) > 0.01 ||
      Math.abs(params.tint - base.tint) > 0.01 ||
      Math.abs(params.saturation - base.saturation) > 0.01 ||
      Math.abs(params.fade - base.fade) > 0.01 ||
      Math.abs(params.grain - base.grain) > 0.01 ||
      Math.abs(params.halation - base.halation) > 0.01 ||
      Math.abs(params.vignette - base.vignette) > 0.01
    );
  }, [activeStock.params, params]);

  const handleSaveRecipe = (name: string, accentColor: string) => {
    const code = name
      .replace(/[^a-zA-Z0-9가-힣]/g, '')
      .slice(0, 4)
      .toUpperCase();
    const newStock: FilmStock = {
      id: `custom-${Date.now()}`,
      code: code || 'MY35',
      name: name.toUpperCase(),
      subtitle: '내가 만든 커스텀 필름 레시피',
      iso: activeStock.iso,
      accentColor,
      canisterBg: '#1c1d24',
      isCustom: true,
      params: { ...params },
    };
    const nextCustom = saveCustomStock(newStock);
    setCustomStocks(nextCustom);
    setSelectedStockId(newStock.id);
    shutterAudio.playDialClick();
    showToast(`'${newStock.name}' 레시피가 필름 다이얼에 저장되었습니다!`);
  };

  const handleDeleteRecipe = (id: string) => {
    const nextCustom = deleteCustomStock(id);
    setCustomStocks(nextCustom);
    setSelectedStockId(BUILTIN_FILM_STOCKS[0].id);
    setParams({ ...BUILTIN_FILM_STOCKS[0].params });
    showToast('커스텀 레시피를 삭제했습니다.');
  };

  const handleDeletePhoto = async (id: string) => {
    await deletePhoto(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleStripOriginals = useCallback(async () => {
    const { strippedCount, freedBytes } = await stripAllOriginals();
    if (strippedCount > 0) {
      setPhotos((prev) => prev.map((p) => ({ ...p, originalDataUrl: '' })));
      showToast(
        `비교용 원본 ${strippedCount}장을 정리해 약 ${(freedBytes / (1024 * 1024)).toFixed(1)} MB를 확보했습니다.`
      );
    }
  }, [showToast]);

  const dateText = dateStampEnabled ? formatQuartzDate() : null;

  return (
    <main className="camera-stage">
      <div className="camera-chassis">
        <TopDeck
          frameCount={photos.length}
          activeStock={activeStock}
          aspectRatio={aspectRatio}
          dateStampEnabled={dateStampEnabled}
          onToggleDateStamp={() => {
            shutterAudio.playDialClick();
            setDateStampEnabled((v) => !v);
          }}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((v) => !v)}
          inputSource={inputSource}
          onToggleInputSource={() => {
            shutterAudio.playDialClick();
            if (inputSource === 'camera') {
              stopCameraStream();
              setInputSource('demo');
            } else {
              startCamera(facingMode);
            }
          }}
        />

        <Viewfinder
          canvasRef={canvasRef}
          aspectRatio={aspectRatio}
          dateStampText={dateText}
          inputSource={inputSource}
          demoSceneIndex={demoSceneIndex}
          onCycleDemoScene={() => {
            shutterAudio.playDialClick();
            setDemoSceneIndex((i) => (i + 1) % DEMO_SCENES.length);
          }}
          onRequestCamera={() => startCamera(facingMode)}
          onExitPhotoMode={() => {
            importedImageRef.current = null;
            setInputSource('demo');
          }}
          shutterBlinking={shutterBlinking}
          onDropImageFile={handleImportImage}
        />

        <section className="bottom-deck">
          <ControlStrip
            exposure={params.exposure}
            onSetExposure={(ev) => {
              shutterAudio.playDialClick();
              setParams((p) => ({ ...p, exposure: ev }));
            }}
            onStepExposure={() => {
              shutterAudio.playDialClick();
              setParams((p) => {
                const next = Math.round((p.exposure + 0.5) * 2) / 2;
                return { ...p, exposure: next > 2.0 ? -2.0 : next };
              });
            }}
            zoom={zoom}
            onToggleZoom={() => {
              shutterAudio.playDialClick();
              setZoom((z) => (z > 1.2 ? 1.0 : 2.0));
            }}
            lightLeakMode={lightLeakMode}
            onCycleLightLeak={() => {
              shutterAudio.playDialClick();
              setLightLeakMode((prev) => {
                const idx = LEAK_SEQUENCE.indexOf(prev);
                return LEAK_SEQUENCE[(idx + 1) % LEAK_SEQUENCE.length];
              });
            }}
            aspectRatio={aspectRatio}
            onCycleAspectRatio={() => {
              shutterAudio.playDialClick();
              setAspectRatio((prev) => {
                const idx = RATIO_SEQUENCE.indexOf(prev);
                return RATIO_SEQUENCE[(idx + 1) % RATIO_SEQUENCE.length];
              });
            }}
            labOpen={labOpen}
            isTweaked={isTweaked}
            onToggleLab={() => {
              shutterAudio.playDialClick();
              setLabOpen((v) => !v);
            }}
          />

          <FilmDial
            stocks={allStocks}
            selectedId={activeStock.id}
            onSelect={selectStock}
          />

          <ShutterDeck
            photos={photos}
            onOpenDarkroom={() => setDarkroomOpen(true)}
            onCapture={handleCapture}
            onImportImage={handleImportImage}
            inputSource={inputSource}
            onFlipOrCycleScene={() => {
              shutterAudio.playDialClick();
              if (inputSource === 'camera') {
                const nextMode = facingMode === 'environment' ? 'user' : 'environment';
                setFacingMode(nextMode);
                startCamera(nextMode);
              } else {
                setInputSource('demo');
                setDemoSceneIndex((i) => (i + 1) % DEMO_SCENES.length);
              }
            }}
          />
        </section>

        {labOpen && (
          <FilmLabDrawer
            activeStock={activeStock}
            params={params}
            lightLeakStrength={lightLeakStrength}
            onChangeParams={setParams}
            onChangeLightLeakStrength={setLightLeakStrength}
            onReset={() => {
              shutterAudio.playDialClick();
              setParams({ ...activeStock.params });
              setLightLeakStrength(0.75);
            }}
            onSaveRecipe={handleSaveRecipe}
            onDeleteRecipe={handleDeleteRecipe}
            onClose={() => setLabOpen(false)}
          />
        )}

        {darkroomOpen && (
          <DarkroomModal
            photos={photos}
            onClose={() => setDarkroomOpen(false)}
            onDeletePhoto={handleDeletePhoto}
            onStripOriginals={handleStripOriginals}
            onNotify={showToast}
          />
        )}

        {toastMsg && <div className="toast-banner">{toastMsg}</div>}
      </div>
    </main>
  );
}

export default App;
