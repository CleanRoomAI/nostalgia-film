import { FilmParams, LightLeakMode } from '../types/film';

export interface RenderOptions {
  params: FilmParams;
  targetAspect: number;
  lightLeakMode: LightLeakMode;
  lightLeakStrength: number;
  mirror: boolean;
  zoom: number;
  time: number;
  ecoMode?: boolean;
}

const VERTEX_SHADER_SRC = `
attribute vec2 a_position;
varying vec2 v_uv;

void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision mediump float;

varying vec2 v_uv;

uniform sampler2D u_texture;
uniform float u_sourceAspect;
uniform float u_targetAspect;
uniform float u_mirror;
uniform float u_zoom;
uniform float u_time;

uniform float u_exposure;
uniform float u_contrast;
uniform float u_saturation;
uniform float u_warmth;
uniform float u_tint;
uniform float u_fade;
uniform float u_grain;
uniform float u_halation;
uniform float u_vignette;
uniform float u_chromaticAberration;
uniform vec3 u_shadowTint;
uniform vec3 u_highlightTint;
uniform float u_monochrome;
uniform vec3 u_bwWeights;

uniform float u_lightLeakMode;
uniform float u_lightLeakStrength;
uniform float u_ecoMode;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 computeSampleUV(vec2 uv) {
  vec2 centered = uv - 0.5;
  if (u_mirror > 0.5) {
    centered.x = -centered.x;
  }
  centered /= max(u_zoom, 1.0);

  if (u_sourceAspect > u_targetAspect) {
    float scale = u_targetAspect / u_sourceAspect;
    centered.x *= scale;
  } else {
    float scale = u_sourceAspect / u_targetAspect;
    centered.y *= scale;
  }

  return clamp(centered + 0.5, 0.0, 1.0);
}

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

vec3 sampleWithCA(vec2 baseUV, vec2 rawUV) {
  vec2 fromCenter = rawUV - 0.5;
  float distSq = dot(fromCenter, fromCenter);
  float caAmt = u_chromaticAberration * 0.0085 * distSq;
  vec2 offset = normalize(fromCenter + vec2(0.0001)) * caAmt;

  float r = texture2D(u_texture, clamp(baseUV + offset, 0.0, 1.0)).r;
  float g = texture2D(u_texture, baseUV).g;
  float b = texture2D(u_texture, clamp(baseUV - offset, 0.0, 1.0)).b;
  return vec3(r, g, b);
}

vec3 computeHalation(vec2 baseUV) {
  if (u_halation <= 0.01) return vec3(0.0);

  vec3 bloom = vec3(0.0);
  float totalWeight = 0.0;

  if (u_ecoMode > 0.5) {
    // Eco preview: 4 directions across 1 radius (4 texture taps) for steady mobile 60fps
    for (int i = 0; i < 4; i++) {
      float angle = float(i) * 1.57079633;
      vec2 dir = vec2(cos(angle), sin(angle));
      vec2 uv1 = clamp(baseUV + dir * 0.013, 0.0, 1.0);
      vec3 c1 = texture2D(u_texture, uv1).rgb;
      float h1 = smoothstep(0.74, 1.0, luma(c1));
      bloom += c1 * h1;
      totalWeight += 1.0;
    }
  } else {
    // Full quality: 8 directions across 2 radii (16 texture taps)
    for (int i = 0; i < 8; i++) {
      float angle = float(i) * 0.78539816;
      vec2 dir = vec2(cos(angle), sin(angle));

      vec2 uv1 = clamp(baseUV + dir * 0.008, 0.0, 1.0);
      vec2 uv2 = clamp(baseUV + dir * 0.021, 0.0, 1.0);

      vec3 c1 = texture2D(u_texture, uv1).rgb;
      vec3 c2 = texture2D(u_texture, uv2).rgb;

      float h1 = smoothstep(0.74, 1.0, luma(c1));
      float h2 = smoothstep(0.74, 1.0, luma(c2));

      bloom += c1 * h1 * 0.65 + c2 * h2 * 0.35;
      totalWeight += 1.0;
    }
  }

  bloom /= max(totalWeight, 1.0);
  float intensity = luma(bloom);
  return vec3(1.0, 0.24, 0.07) * intensity * u_halation * 1.15;
}

vec3 computeLightLeak(vec2 uv) {
  if (u_lightLeakMode < 0.5 || u_lightLeakStrength <= 0.01) {
    return vec3(0.0);
  }

  vec3 leak = vec3(0.0);

  if (u_lightLeakMode < 1.5) {
    // 1: WARM - soft warm orange/crimson left-edge burn
    float edge = smoothstep(0.45, 0.0, uv.x);
    float band = exp(-pow((uv.y - 0.55) * 2.2, 2.0));
    float topFlare = exp(-length((uv - vec2(0.12, 0.85)) * vec2(2.4, 3.0)));
    leak = vec3(1.0, 0.36, 0.08) * (edge * band * 0.85) + vec3(1.0, 0.62, 0.18) * topFlare * 0.65;
  } else if (u_lightLeakMode < 2.5) {
    // 2: PRISM - rainbow prism streak on right edge
    float streak = smoothstep(0.55, 1.0, uv.x) * exp(-pow((uv.x - 0.91) * 5.0, 2.0));
    float wave = uv.y * 1.4 + sin(uv.x * 6.0) * 0.1;
    vec3 rainbow = vec3(
      0.5 + 0.5 * sin(wave * 4.5 + 0.0),
      0.5 + 0.5 * sin(wave * 4.5 + 2.1),
      0.5 + 0.5 * sin(wave * 4.5 + 4.2)
    );
    float core = exp(-length((uv - vec2(0.92, 0.52)) * vec2(4.2, 1.5)));
    leak = rainbow * streak * 0.9 + vec3(1.0, 0.72, 0.45) * core * 0.45;
  } else {
    // 3: AMBER - vintage top-left & bottom-right amber-rose corner leaks
    float tl = exp(-length((uv - vec2(0.05, 0.94)) * vec2(2.1, 2.2)));
    float br = exp(-length((uv - vec2(0.95, 0.08)) * vec2(2.5, 2.4)));
    leak = vec3(1.0, 0.54, 0.12) * tl * 0.9 + vec3(0.95, 0.25, 0.32) * br * 0.72;
  }

  return leak * u_lightLeakStrength * 0.78;
}

void main() {
  vec2 sampleUV = computeSampleUV(v_uv);
  vec3 color = sampleWithCA(sampleUV, v_uv);

  // Halation bloom before tonal compression
  vec3 halation = computeHalation(sampleUV);
  color += halation;

  // Exposure
  color *= pow(2.0, u_exposure);

  // White balance (warmth + green/magenta tint)
  color.r += u_warmth * 0.14;
  color.b -= u_warmth * 0.14;
  color.g += u_tint * 0.12;
  color.r -= u_tint * 0.04;
  color.b -= u_tint * 0.04;
  color = clamp(color, 0.0, 1.4);

  // Highlight shoulder roll-off
  color = color / (1.0 + max(color - 0.85, 0.0) * 0.45);
  color = clamp(color, 0.0, 1.0);

  // Analog film S-curve contrast
  float cAmt = 1.0 + u_contrast * 1.4;
  vec3 sCurve = color * color * (3.0 - 2.0 * color);
  color = mix(color, sCurve, clamp(u_contrast * 1.45, -0.35, 1.0));
  color = clamp((color - 0.5) * mix(1.0, cAmt, 0.35) + 0.5, 0.0, 1.0);

  // Matte black fade lift
  color = mix(vec3(u_fade * 0.82), vec3(1.0 - u_fade * 0.06), color);

  // Split toning (shadows vs highlights)
  float lum = luma(color);
  float shadowMask = 1.0 - smoothstep(0.05, 0.52, lum);
  float highMask = smoothstep(0.45, 0.95, lum);
  color += u_shadowTint * shadowMask + u_highlightTint * highMask;
  color = clamp(color, 0.0, 1.0);

  // Monochrome or Saturation
  if (u_monochrome > 0.5) {
    float bw = dot(color, u_bwWeights);
    color = vec3(bw) + u_highlightTint * highMask * 0.65;
  } else {
    float g = luma(color);
    color = mix(vec3(g), color, u_saturation);
  }
  color = clamp(color, 0.0, 1.0);

  // Organic film grain (strongest in shadows/midtones)
  if (u_grain > 0.005) {
    float n1 = hash12(v_uv * 920.0 + fract(u_time * 17.3) * 113.0);
    float n2 = hash12(v_uv * 460.0 + fract(u_time * 7.1) * 71.0);
    float noise = ((n1 * 0.65 + n2 * 0.35) - 0.5) * 2.0;
    float grainMask = 1.0 - smoothstep(0.65, 1.0, luma(color)) * 0.55;
    color += noise * u_grain * 0.11 * grainMask;
    color = clamp(color, 0.0, 1.0);
  }

  // Optical vignette
  if (u_vignette > 0.005) {
    float dist = distance(v_uv, vec2(0.5));
    float vig = smoothstep(0.28, 0.86, dist);
    color *= 1.0 - vig * u_vignette * 0.72;
  }

  // Procedural Light Leak (screen-like blend)
  vec3 leak = computeLightLeak(v_uv);
  color = 1.0 - (1.0 - color) * (1.0 - clamp(leak, 0.0, 1.0));

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL shader creation failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

function leakModeToFloat(mode: LightLeakMode): number {
  switch (mode) {
    case 'warm':
      return 1;
    case 'prism':
      return 2;
    case 'amber':
      return 3;
    default:
      return 0;
  }
}

export class FilmPipeline {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private texture: WebGLTexture;
  private buffer: WebGLBuffer;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private disposed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const contextAttrs: WebGLContextAttributes = {
      preserveDrawingBuffer: true,
      premultipliedAlpha: false,
      antialias: false,
    };
    const gl =
      (canvas.getContext('webgl', contextAttrs) as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl', contextAttrs) as WebGLRenderingContext | null);

    if (!gl) {
      throw new Error('WebGL을 사용할 수 없는 환경입니다.');
    }
    this.gl = gl;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    const program = gl.createProgram();
    if (!program) throw new Error('WebGL program creation failed');
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(program) || 'Program link failed';
      throw new Error(info);
    }

    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.program = program;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    if (!buffer) throw new Error('Buffer creation failed');
    this.buffer = buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const texture = gl.createTexture();
    if (!texture) throw new Error('Texture creation failed');
    this.texture = texture;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uniformNames = [
      'u_texture',
      'u_sourceAspect',
      'u_targetAspect',
      'u_mirror',
      'u_zoom',
      'u_time',
      'u_exposure',
      'u_contrast',
      'u_saturation',
      'u_warmth',
      'u_tint',
      'u_fade',
      'u_grain',
      'u_halation',
      'u_vignette',
      'u_chromaticAberration',
      'u_shadowTint',
      'u_highlightTint',
      'u_monochrome',
      'u_bwWeights',
      'u_lightLeakMode',
      'u_lightLeakStrength',
      'u_ecoMode',
    ];
    for (const name of uniformNames) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }
  }

  public render(
    source: TexImageSource,
    sourceW: number,
    sourceH: number,
    options: RenderOptions
  ): void {
    if (this.disposed || sourceW <= 0 || sourceH <= 0) return;

    const gl = this.gl;
    gl.useProgram(this.program);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    const { params } = options;
    const bw = params.bwWeights ?? [0.33, 0.5, 0.17];

    gl.uniform1i(this.uniforms.u_texture, 0);
    gl.uniform1f(this.uniforms.u_sourceAspect, sourceW / sourceH);
    gl.uniform1f(this.uniforms.u_targetAspect, options.targetAspect);
    gl.uniform1f(this.uniforms.u_mirror, options.mirror ? 1 : 0);
    gl.uniform1f(this.uniforms.u_zoom, options.zoom);
    gl.uniform1f(this.uniforms.u_time, options.time);

    gl.uniform1f(this.uniforms.u_exposure, params.exposure);
    gl.uniform1f(this.uniforms.u_contrast, params.contrast);
    gl.uniform1f(this.uniforms.u_saturation, params.saturation);
    gl.uniform1f(this.uniforms.u_warmth, params.warmth);
    gl.uniform1f(this.uniforms.u_tint, params.tint);
    gl.uniform1f(this.uniforms.u_fade, params.fade);
    gl.uniform1f(this.uniforms.u_grain, params.grain);
    gl.uniform1f(this.uniforms.u_halation, params.halation);
    gl.uniform1f(this.uniforms.u_vignette, params.vignette);
    gl.uniform1f(this.uniforms.u_chromaticAberration, params.chromaticAberration);
    gl.uniform3fv(this.uniforms.u_shadowTint, params.shadowTint);
    gl.uniform3fv(this.uniforms.u_highlightTint, params.highlightTint);
    gl.uniform1f(this.uniforms.u_monochrome, params.monochrome ? 1 : 0);
    gl.uniform3fv(this.uniforms.u_bwWeights, bw);

    gl.uniform1f(this.uniforms.u_lightLeakMode, leakModeToFloat(options.lightLeakMode));
    gl.uniform1f(this.uniforms.u_lightLeakStrength, options.lightLeakStrength);
    gl.uniform1f(this.uniforms.u_ecoMode, options.ecoMode ? 1 : 0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  public captureHighRes(
    source: TexImageSource,
    sourceW: number,
    sourceH: number,
    options: RenderOptions,
    dateStampText: string | null
  ): { dataUrl: string; originalDataUrl: string } {
    const maxEdge = 1600;
    let outW = maxEdge;
    let outH = Math.round(maxEdge / options.targetAspect);
    if (options.targetAspect < 1) {
      outH = maxEdge;
      outW = Math.round(maxEdge * options.targetAspect);
    }

    // Create temporary high-res offscreen WebGL canvas for crisp export
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = outW;
    exportCanvas.height = outH;
    const tempPipeline = new FilmPipeline(exportCanvas);

    // 1. Processed film frame (always full 16-tap halation quality)
    tempPipeline.render(source, sourceW, sourceH, { ...options, ecoMode: false });
    const compCanvas = document.createElement('canvas');
    compCanvas.width = outW;
    compCanvas.height = outH;
    const ctx = compCanvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(exportCanvas, 0, 0, outW, outH);
      if (dateStampText) {
        drawQuartzDateStamp(ctx, outW, outH, dateStampText);
      }
    }
    const dataUrl = compCanvas.toDataURL('image/jpeg', 0.92);

    // 2. Unedited original crop (for Before/After comparison)
    const neutralParams: FilmParams = {
      exposure: 0,
      contrast: 0,
      saturation: 1,
      warmth: 0,
      tint: 0,
      fade: 0,
      grain: 0,
      halation: 0,
      vignette: 0,
      chromaticAberration: 0,
      shadowTint: [0, 0, 0],
      highlightTint: [0, 0, 0],
      monochrome: false,
    };
    tempPipeline.render(source, sourceW, sourceH, {
      ...options,
      params: neutralParams,
      lightLeakMode: 'off',
      lightLeakStrength: 0,
    });
    const originalDataUrl = exportCanvas.toDataURL('image/jpeg', 0.88);

    tempPipeline.dispose();
    return { dataUrl, originalDataUrl };
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.gl.deleteTexture(this.texture);
    this.gl.deleteBuffer(this.buffer);
    this.gl.deleteProgram(this.program);
  }
}

function drawQuartzDateStamp(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string
): void {
  const fontSize = Math.max(22, Math.round(Math.min(width, height) * 0.036));
  const padX = Math.round(width * 0.045);
  const padY = Math.round(height * 0.048);

  ctx.save();
  ctx.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';

  // Quartz LED soft glow
  ctx.shadowColor = 'rgba(255, 72, 0, 0.85)';
  ctx.shadowBlur = Math.round(fontSize * 0.45);
  ctx.fillStyle = 'rgba(255, 118, 28, 0.92)';
  ctx.fillText(text, width - padX, height - padY);

  // Crisp hot inner core
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255, 200, 120, 0.72)';
  ctx.fillText(text, width - padX, height - padY);
  ctx.restore();
}
