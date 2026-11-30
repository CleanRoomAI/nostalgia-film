export type LightLeakMode = 'off' | 'warm' | 'prism' | 'amber';

export type AspectRatioId = '3:2' | '3:4' | '4:3' | '1:1' | '16:9';

export type InputSource = 'camera' | 'photo' | 'demo';

export interface FilmParams {
  exposure: number; // -2.0 .. 2.0
  contrast: number; // -0.5 .. 0.6
  saturation: number; // 0 .. 1.8
  warmth: number; // -0.5 .. 0.5
  tint: number; // -0.4 .. 0.4
  fade: number; // 0 .. 0.25
  grain: number; // 0 .. 1.0
  halation: number; // 0 .. 1.0
  vignette: number; // 0 .. 1.0
  chromaticAberration: number; // 0 .. 1.0
  shadowTint: [number, number, number]; // -0.15 .. 0.15
  highlightTint: [number, number, number]; // -0.15 .. 0.15
  monochrome: boolean;
  bwWeights?: [number, number, number];
}

export interface FilmStock {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  iso: number;
  accentColor: string;
  canisterBg: string;
  isCustom?: boolean;
  params: FilmParams;
}

export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  originalDataUrl: string;
  stockId: string;
  stockName: string;
  stockCode: string;
  timestamp: number;
  frameNumber: number;
  aspectRatio: AspectRatioId;
  dateStamp: string | null;
}

export const ASPECT_RATIOS: Record<AspectRatioId, number> = {
  '3:2': 3 / 2,
  '3:4': 3 / 4,
  '4:3': 4 / 3,
  '1:1': 1,
  '16:9': 16 / 9,
};
