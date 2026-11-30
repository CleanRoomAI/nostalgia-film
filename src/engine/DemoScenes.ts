export interface DemoSceneInfo {
  id: string;
  label: string;
  subtitle: string;
}

export const DEMO_SCENES: DemoSceneInfo[] = [
  { id: 'neon-alley', label: 'NEON ALLEY', subtitle: '비 오는 밤 네온 골목 (800T 추천)' },
  { id: 'sunset-coast', label: 'SUNSET COAST', subtitle: '골든아워 해변과 빈티지 밴 (PORTRA 추천)' },
  { id: 'forest-mist', label: 'FOREST MIST', subtitle: '아침 햇살이 드는 숲속 (SUPERIA 추천)' },
];

export class DemoSceneRenderer {
  public readonly canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(width = 960, height = 640) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = width;
    this.canvas.height = height;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;
  }

  public draw(sceneIndex: number, timeSeconds: number): void {
    const idx = ((sceneIndex % DEMO_SCENES.length) + DEMO_SCENES.length) % DEMO_SCENES.length;
    if (idx === 0) {
      this.drawNeonAlley(timeSeconds);
    } else if (idx === 1) {
      this.drawSunsetCoast(timeSeconds);
    } else {
      this.drawForestMist(timeSeconds);
    }
  }

  private drawNeonAlley(t: number): void {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    // Deep dusk sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    sky.addColorStop(0, '#070b18');
    sky.addColorStop(0.55, '#131d36');
    sky.addColorStop(1, '#23203b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Subtle atmospheric haze
    const haze = ctx.createRadialGradient(w * 0.5, h * 0.52, 20, w * 0.5, h * 0.52, w * 0.55);
    haze.addColorStop(0, 'rgba(255, 110, 72, 0.22)');
    haze.addColorStop(0.5, 'rgba(34, 211, 238, 0.12)');
    haze.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, 0, w, h);

    // Alley buildings left & right
    ctx.fillStyle = '#0c101b';
    ctx.fillRect(0, 0, w * 0.27, h * 0.68);
    ctx.fillRect(w * 0.72, 0, w * 0.28, h * 0.68);
    ctx.fillStyle = '#121828';
    ctx.fillRect(w * 0.24, h * 0.08, w * 0.14, h * 0.6);
    ctx.fillRect(w * 0.62, h * 0.12, w * 0.13, h * 0.56);

    // Distant city tower silhouettes
    ctx.fillStyle = '#0e1322';
    ctx.fillRect(w * 0.39, h * 0.22, w * 0.09, h * 0.44);
    ctx.fillRect(w * 0.5, h * 0.17, w * 0.1, h * 0.49);

    // Warm apartment windows
    const winPositions = [
      [0.41, 0.28], [0.44, 0.28], [0.41, 0.35],
      [0.52, 0.23], [0.55, 0.29], [0.52, 0.36],
      [0.08, 0.22], [0.15, 0.31], [0.8, 0.25], [0.86, 0.34],
    ];
    for (const [wx, wy] of winPositions) {
      ctx.fillStyle = 'rgba(255, 210, 130, 0.75)';
      ctx.fillRect(w * wx, h * wy, w * 0.022, h * 0.032);
    }

    // Glowing Neon Signs (high luminance triggers halation!)
    const pulse = 0.88 + 0.12 * Math.sin(t * 2.4);
    this.drawGlowBox(w * 0.13, h * 0.24, w * 0.13, h * 0.18, `rgba(255, 58, 74, ${pulse})`, '#ffd4d8', 'FILM');
    this.drawGlowBox(w * 0.73, h * 0.21, w * 0.15, h * 0.12, 'rgba(34, 211, 238, 0.95)', '#e0faff', 'OPEN');
    this.drawGlowBox(w * 0.65, h * 0.39, w * 0.12, h * 0.08, 'rgba(251, 191, 36, 0.95)', '#fff7d6', '35MM');

    // Bright streetlamps
    const lamps = [
      [w * 0.33, h * 0.44],
      [w * 0.61, h * 0.47],
      [w * 0.48, h * 0.52],
    ];
    for (const [lx, ly] of lamps) {
      const glow = ctx.createRadialGradient(lx, ly, 3, lx, ly, 75);
      glow.addColorStop(0, 'rgba(255, 248, 225, 1)');
      glow.addColorStop(0.2, 'rgba(255, 190, 95, 0.7)');
      glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, 75, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lx, ly, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wet street pavement
    const road = ctx.createLinearGradient(0, h * 0.62, 0, h);
    road.addColorStop(0, '#161b2e');
    road.addColorStop(1, '#080b12');
    ctx.fillStyle = road;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    // Neon reflections on wet asphalt
    for (let i = 0; i < 14; i++) {
      const ry = h * 0.65 + i * (h * 0.024);
      const sway = Math.sin(t * 1.8 + i * 0.9) * 8;
      ctx.fillStyle = `rgba(255, 65, 82, ${0.26 - i * 0.015})`;
      ctx.fillRect(w * 0.14 + sway, ry, w * 0.14, 5);
      ctx.fillStyle = `rgba(34, 211, 238, ${0.24 - i * 0.014})`;
      ctx.fillRect(w * 0.7 - sway, ry, w * 0.16, 5);
      ctx.fillStyle = `rgba(255, 215, 120, ${0.22 - i * 0.012})`;
      ctx.fillRect(w * 0.45 + sway * 0.5, ry, w * 0.07, 4);
    }

    // Silhouette pedestrian with umbrella
    ctx.fillStyle = '#07090f';
    ctx.beginPath();
    ctx.arc(w * 0.49, h * 0.6, w * 0.048, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(w * 0.478, h * 0.6, w * 0.024, h * 0.14);
  }

  private drawGlowBox(
    x: number,
    y: number,
    w: number,
    h: number,
    glowColor: string,
    coreColor: string,
    label: string
  ): void {
    const { ctx } = this;
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 32;
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = 'rgba(10, 12, 20, 0.65)';
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);

    ctx.fillStyle = coreColor;
    ctx.font = `700 ${Math.round(h * 0.42)}px "Space Grotesk", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2);
    ctx.restore();
  }

  private drawSunsetCoast(t: number): void {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    // Golden-hour sky
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
    sky.addColorStop(0, '#2b4570');
    sky.addColorStop(0.45, '#b66d5e');
    sky.addColorStop(0.78, '#f0a35e');
    sky.addColorStop(1, '#ffd98e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h * 0.62);

    // Sun disc + warm bloom
    const sunX = w * 0.62;
    const sunY = h * 0.46 + Math.sin(t * 0.4) * 4;
    const sunHalo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 190);
    sunHalo.addColorStop(0, 'rgba(255, 252, 232, 1)');
    sunHalo.addColorStop(0.22, 'rgba(255, 214, 120, 0.85)');
    sunHalo.addColorStop(0.6, 'rgba(244, 114, 62, 0.28)');
    sunHalo.addColorStop(1, 'rgba(244, 114, 62, 0)');
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 190, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fffef2';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 36, 0, Math.PI * 2);
    ctx.fill();

    // Soft layered clouds
    const drift = Math.sin(t * 0.25) * 18;
    ctx.fillStyle = 'rgba(255, 224, 196, 0.34)';
    this.drawCloud(w * 0.24 + drift, h * 0.24, 140, 26);
    this.drawCloud(w * 0.72 - drift * 0.7, h * 0.19, 120, 22);

    // Ocean band
    const sea = ctx.createLinearGradient(0, h * 0.6, 0, h * 0.78);
    sea.addColorStop(0, '#3c6278');
    sea.addColorStop(1, '#1d394a');
    ctx.fillStyle = sea;
    ctx.fillRect(0, h * 0.6, w, h * 0.18);

    // Sparkling sun reflection on ocean
    for (let i = 0; i < 12; i++) {
      const y = h * 0.61 + i * 9;
      const shimmer = Math.sin(t * 2.5 + i) * 10;
      ctx.fillStyle = `rgba(255, 232, 175, ${0.7 - i * 0.045})`;
      ctx.fillRect(sunX - 42 + shimmer, y, 84 - i * 4, 3.5);
    }

    // Warm sandy beach
    const sand = ctx.createLinearGradient(0, h * 0.76, 0, h);
    sand.addColorStop(0, '#c89b6d');
    sand.addColorStop(1, '#78563a');
    ctx.fillStyle = sand;
    ctx.fillRect(0, h * 0.76, w, h * 0.24);

    // Vintage camper van on left shore
    ctx.save();
    const vx = w * 0.16;
    const vy = h * 0.62;
    ctx.fillStyle = '#e7dfd3';
    ctx.beginPath();
    ctx.roundRect(vx, vy, 210, 62, [22, 18, 6, 6]);
    ctx.fill();
    ctx.fillStyle = '#d96b3b';
    ctx.beginPath();
    ctx.roundRect(vx, vy + 52, 210, 56, [4, 4, 10, 10]);
    ctx.fill();
    // Windows
    ctx.fillStyle = '#203242';
    ctx.fillRect(vx + 20, vy + 14, 48, 30);
    ctx.fillRect(vx + 78, vy + 14, 48, 30);
    ctx.fillRect(vx + 136, vy + 14, 52, 30);
    // Wheels
    ctx.fillStyle = '#18191c';
    ctx.beginPath();
    ctx.arc(vx + 46, vy + 108, 22, 0, Math.PI * 2);
    ctx.arc(vx + 162, vy + 108, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d4d4d8';
    ctx.beginPath();
    ctx.arc(vx + 46, vy + 108, 9, 0, Math.PI * 2);
    ctx.arc(vx + 162, vy + 108, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Palm / grass silhouettes on right
    ctx.fillStyle = '#1d1610';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(w * (0.82 + i * 0.03), h);
      ctx.quadraticCurveTo(w * (0.8 + i * 0.035), h * 0.76, w * (0.76 + i * 0.045), h * 0.66);
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#241a12';
      ctx.stroke();
    }
  }

  private drawCloud(cx: number, cy: number, rx: number, ry: number): void {
    const { ctx } = this;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - rx * 0.45, cy + 6, rx * 0.55, ry * 0.7, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + rx * 0.4, cy + 5, rx * 0.5, ry * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawForestMist(t: number): void {
    const { ctx, canvas } = this;
    const w = canvas.width;
    const h = canvas.height;

    // Misty morning canopy
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#9fc7b4');
    bg.addColorStop(0.42, '#47725e');
    bg.addColorStop(1, '#15271f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Volumetric sunbeams
    const beamSway = Math.sin(t * 0.5) * 14;
    for (let i = 0; i < 4; i++) {
      const bx = w * (0.25 + i * 0.16) + beamSway;
      const beam = ctx.createLinearGradient(bx, 0, bx + 110, h * 0.88);
      beam.addColorStop(0, 'rgba(255, 250, 224, 0.45)');
      beam.addColorStop(0.6, 'rgba(225, 245, 220, 0.12)');
      beam.addColorStop(1, 'rgba(225, 245, 220, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(bx - 35, 0);
      ctx.lineTo(bx + 35, 0);
      ctx.lineTo(bx + 170, h);
      ctx.lineTo(bx + 40, h);
      ctx.closePath();
      ctx.fill();
    }

    // Bright sky break top-center
    const sunBreak = ctx.createRadialGradient(w * 0.48, h * 0.16, 10, w * 0.48, h * 0.16, 150);
    sunBreak.addColorStop(0, 'rgba(255, 255, 246, 0.95)');
    sunBreak.addColorStop(0.45, 'rgba(232, 245, 220, 0.35)');
    sunBreak.addColorStop(1, 'rgba(232, 245, 220, 0)');
    ctx.fillStyle = sunBreak;
    ctx.fillRect(0, 0, w, h * 0.5);

    // Layered pine silhouettes
    const layers = [
      { y: h * 0.56, color: '#29493b', count: 14, scale: 0.7 },
      { y: h * 0.68, color: '#1b352a', count: 10, scale: 1.0 },
      { y: h * 0.84, color: '#0f2019', count: 7, scale: 1.3 },
    ];
    for (const layer of layers) {
      ctx.fillStyle = layer.color;
      for (let i = 0; i < layer.count; i++) {
        const tx = (w / (layer.count - 1)) * i + (i % 2 === 0 ? 12 : -14);
        const th = 220 * layer.scale;
        const tw = 74 * layer.scale;
        ctx.beginPath();
        ctx.moveTo(tx, layer.y - th);
        ctx.lineTo(tx - tw, layer.y + 40);
        ctx.lineTo(tx + tw, layer.y + 40);
        ctx.closePath();
        ctx.fill();
      }
      // Mist band between layers
      const mist = ctx.createLinearGradient(0, layer.y - 30, 0, layer.y + 60);
      mist.addColorStop(0, 'rgba(218, 236, 226, 0)');
      mist.addColorStop(0.5, 'rgba(218, 236, 226, 0.22)');
      mist.addColorStop(1, 'rgba(218, 236, 226, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, layer.y - 30, w, 90);
    }
  }
}
