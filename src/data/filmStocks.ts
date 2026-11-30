import { FilmStock } from '../types/film';

export const BUILTIN_FILM_STOCKS: FilmStock[] = [
  {
    id: 'portra-400',
    code: 'P400',
    name: 'KODAK PORTRA 400',
    subtitle: '부드러운 스킨톤 · 크리미한 색감',
    iso: 400,
    accentColor: '#e8a848',
    canisterBg: '#272017',
    params: {
      exposure: 0.1,
      contrast: 0.08,
      saturation: 1.05,
      warmth: 0.14,
      tint: 0.04,
      fade: 0.05,
      grain: 0.24,
      halation: 0.12,
      vignette: 0.22,
      chromaticAberration: 0.12,
      shadowTint: [0.02, 0.015, -0.01],
      highlightTint: [0.05, 0.025, -0.02],
      monochrome: false,
    },
  },
  {
    id: 'gold-200',
    code: 'G200',
    name: 'KODAK GOLD 200',
    subtitle: '노스탤지어 황금빛 · 따뜻한 햇살',
    iso: 200,
    accentColor: '#f5c518',
    canisterBg: '#292312',
    params: {
      exposure: 0.12,
      contrast: 0.16,
      saturation: 1.18,
      warmth: 0.24,
      tint: 0.02,
      fade: 0.03,
      grain: 0.28,
      halation: 0.15,
      vignette: 0.28,
      chromaticAberration: 0.15,
      shadowTint: [0.025, 0.01, -0.025],
      highlightTint: [0.08, 0.045, -0.04],
      monochrome: false,
    },
  },
  {
    id: 'superia-400',
    code: 'S400',
    name: 'FUJI SUPERIA 400',
    subtitle: '청량한 에메랄드 섀도우 · 일본 필름',
    iso: 400,
    accentColor: '#22c55e',
    canisterBg: '#12241a',
    params: {
      exposure: 0.05,
      contrast: 0.18,
      saturation: 1.12,
      warmth: -0.08,
      tint: -0.09,
      fade: 0.04,
      grain: 0.3,
      halation: 0.1,
      vignette: 0.25,
      chromaticAberration: 0.18,
      shadowTint: [-0.03, 0.045, 0.035],
      highlightTint: [0.03, -0.01, 0.025],
      monochrome: false,
    },
  },
  {
    id: 'cinestill-800t',
    code: '800T',
    name: 'CINESTILL 800T',
    subtitle: '강렬한 붉은 할레이션 · 시네마틱 야경',
    iso: 800,
    accentColor: '#ef4444',
    canisterBg: '#261416',
    params: {
      exposure: 0.05,
      contrast: 0.22,
      saturation: 1.14,
      warmth: -0.24,
      tint: -0.02,
      fade: 0.02,
      grain: 0.36,
      halation: 0.85,
      vignette: 0.36,
      chromaticAberration: 0.24,
      shadowTint: [-0.045, 0.015, 0.06],
      highlightTint: [0.055, -0.01, -0.035],
      monochrome: false,
    },
  },
  {
    id: 'provia-100f',
    code: 'RDP3',
    name: 'FUJI PROVIA 100F',
    subtitle: '슬라이드 필름 · 깊은 블랙과 선명함',
    iso: 100,
    accentColor: '#38bdf8',
    canisterBg: '#12202b',
    params: {
      exposure: 0.0,
      contrast: 0.32,
      saturation: 1.26,
      warmth: -0.04,
      tint: 0.01,
      fade: 0.0,
      grain: 0.14,
      halation: 0.06,
      vignette: 0.26,
      chromaticAberration: 0.08,
      shadowTint: [-0.02, 0.0, 0.035],
      highlightTint: [0.02, 0.02, 0.03],
      monochrome: false,
    },
  },
  {
    id: 'hp5-400',
    code: 'HP5',
    name: 'ILFORD HP5 PLUS',
    subtitle: '클래식 흑백 · 묵직한 은염 입자',
    iso: 400,
    accentColor: '#d4d4d8',
    canisterBg: '#202124',
    params: {
      exposure: 0.05,
      contrast: 0.34,
      saturation: 0.0,
      warmth: 0.0,
      tint: 0.0,
      fade: 0.05,
      grain: 0.52,
      halation: 0.08,
      vignette: 0.38,
      chromaticAberration: 0.05,
      shadowTint: [0.0, 0.0, 0.0],
      highlightTint: [0.02, 0.015, 0.0],
      monochrome: true,
      bwWeights: [0.33, 0.5, 0.17],
    },
  },
  {
    id: 'lomo-92',
    code: 'LO92',
    name: 'LOMO CHROME 92',
    subtitle: '매트 페이드 · 빈티지 크로스 프로세스',
    iso: 400,
    accentColor: '#f97316',
    canisterBg: '#291b12',
    params: {
      exposure: 0.08,
      contrast: 0.12,
      saturation: 0.96,
      warmth: 0.12,
      tint: -0.1,
      fade: 0.14,
      grain: 0.45,
      halation: 0.3,
      vignette: 0.56,
      chromaticAberration: 0.48,
      shadowTint: [-0.015, 0.04, 0.01],
      highlightTint: [0.075, 0.035, -0.045],
      monochrome: false,
    },
  },
  {
    id: 'ektar-100',
    code: 'EK100',
    name: 'KODAK EKTAR 100',
    subtitle: '초고선명 · 강렬한 레드와 블루',
    iso: 100,
    accentColor: '#dc2626',
    canisterBg: '#2a1515',
    params: {
      exposure: 0.04,
      contrast: 0.26,
      saturation: 1.42,
      warmth: 0.08,
      tint: 0.03,
      fade: 0.01,
      grain: 0.12,
      halation: 0.14,
      vignette: 0.24,
      chromaticAberration: 0.08,
      shadowTint: [0.01, -0.01, 0.025],
      highlightTint: [0.045, 0.01, -0.02],
      monochrome: false,
    },
  },
];

const CUSTOM_STOCKS_KEY = 'kino35_custom_stocks_v1';

export function loadCustomStocks(): FilmStock[] {
  try {
    const raw = localStorage.getItem(CUSTOM_STOCKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomStock(stock: FilmStock): FilmStock[] {
  const existing = loadCustomStocks().filter((item) => item.id !== stock.id);
  const next = [{ ...stock, isCustom: true }, ...existing];
  try {
    localStorage.setItem(CUSTOM_STOCKS_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function deleteCustomStock(id: string): FilmStock[] {
  const next = loadCustomStocks().filter((item) => item.id !== id);
  try {
    localStorage.setItem(CUSTOM_STOCKS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
