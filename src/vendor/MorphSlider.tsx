'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { Renderer, Triangle, Program, Mesh, Texture } from 'ogl';
import { gsap } from 'gsap';

export type MorphTransition = 'melt' | 'ripple' | 'shear' | 'swirl';

export interface MorphItem {
  image: string;
  caption?: string;
}

export interface MorphSliderProps {
  items?: MorphItem[];
  startIndex?: number;
  transition?: MorphTransition;
  duration?: number;
  ease?: string;
  intensity?: number;
  scale?: number;
  aberration?: number;
  drift?: number;
  autoplay?: boolean;
  autoplayDelay?: number;
  loop?: boolean;
  radius?: number;
  overlayColor?: string;
  placeholderColor?: string;
  showCaptions?: boolean;
  showControls?: boolean;
  showIndicators?: boolean;
  onIndexChange?: (index: number) => void;
  onSelect?: (index: number) => void;
  className?: string;
  [key: string]: unknown;
}

interface EngineOptions {
  transition: MorphTransition;
  duration: number;
  ease: string;
  intensity: number;
  scale: number;
  aberration: number;
  drift: number;
  overlayColor: string;
  loop: boolean;
}

type GL = Renderer['gl'];

const TRANSITIONS: Record<MorphTransition, number> = { melt: 0, ripple: 1, shear: 2, swirl: 3 };

const vertexShader = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `
precision highp float;

uniform sampler2D tCurrent;
uniform sampler2D tNext;
uniform vec2 uResolution;
uniform vec2 uCurrentSize;
uniform vec2 uNextSize;
uniform float uProgress;
uniform float uDir;
uniform int uMode;
uniform float uIntensity;
uniform float uScale;
uniform float uAberration;
uniform float uDrift;
uniform float uTime;
uniform float uReduce;
uniform vec2 uPointer;
uniform vec3 uOverlay;

varying vec2 vUv;

const float PI = 3.14159265359;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

vec2 coverUV(vec2 uv, vec2 res, vec2 img) {
  float rA = res.x / max(res.y, 1.0);
  float iA = img.x / max(img.y, 1.0);
  vec2 s = vec2(1.0);
  float ratio = rA / max(iA, 0.0001);
  if (ratio > 1.0) {
    s.y = 1.0 / ratio;
  } else {
    s.x = ratio;
  }
  return clamp((uv - 0.5) * s + 0.5, vec2(0.001), vec2(0.999));
}

void main() {
  float p = clamp(uProgress, 0.0, 1.0);
  float env = sin(p * PI);
  float edgeMask =
    smoothstep(0.0, 0.09, vUv.x) *
    smoothstep(1.0, 0.91, vUv.x) *
    smoothstep(0.0, 0.09, vUv.y) *
    smoothstep(1.0, 0.91, vUv.y);

  vec2 uv = vUv;
  float driftAmp = uReduce < 0.5 ? uDrift : 0.0;
  uv += vec2(sin(uTime * 0.25 + uv.y * 3.5), cos(uTime * 0.22 + uv.x * 3.5)) * driftAmp * 0.004 * edgeMask;
  uv = (uv - 0.5) * (1.0 - driftAmp * 0.012 * (0.5 + 0.5 * sin(uTime * 0.35))) + 0.5;
  uv = (uv - 0.5) * (1.0 - 0.04 * env) + 0.5;

  vec2 uvC = uv;
  vec2 uvN = uv;
  float m = smoothstep(0.0, 1.0, p);

  if (uReduce < 0.5) {
    if (uMode == 3) {
      vec2 c = uv - 0.5;
      float r = length(c);
      float ang = env * uIntensity * 2.4 * max(0.0, 1.0 - r * 1.15);
      uvC = rot(ang) * c + 0.5;
      uvN = rot(-ang) * c + 0.5;
      m = smoothstep(0.0, 1.0, p);
    } else if (uMode == 1) {
      float d = distance(uv, uPointer);
      float ring = p * 1.6;
      float wave = sin((d - ring) * 28.0) * env;
      vec2 dir = normalize(uv - uPointer + 1e-4);
      vec2 disp = dir * wave * uIntensity * 0.16 * edgeMask;
      uvC = uv + disp;
      uvN = uv + disp * 0.65;
      m = 1.0 - smoothstep(ring - 0.04, ring + 0.04, d);
    } else if (uMode == 2) {
      float slices = 14.0;
      float row = floor(uv.y * slices);
      float rnd = hash11(row);
      vec2 disp = vec2((rnd - 0.5) * env * uIntensity * 0.32 * edgeMask, 0.0);
      uvC = uv + disp;
      uvN = uv + disp;
      float localX = uDir > 0.0 ? uv.x : 1.0 - uv.x;
      float th = mix(-0.22, 1.22, p) + (rnd - 0.5) * 0.22;
      m = 1.0 - smoothstep(th - 0.06, th + 0.06, localX);
    } else {
      float nn = fbm(uv * uScale + uTime * 0.028);
      float warp = fbm(uv * uScale * 1.65 - uTime * 0.022);
      vec2 g = (vec2(nn, warp) - 0.5) * edgeMask;
      uvC = uv + g * uIntensity * 0.3 * p;
      uvN = uv - g * uIntensity * 0.3 * (1.0 - p);
      float feather = 0.14;
      float threshold = mix(-feather - 0.02, 1.0 + feather + 0.02, p);
      m = smoothstep(nn - feather, nn + feather, threshold);
    }
  }

  vec2 sC = coverUV(uvC, uResolution, uCurrentSize);
  vec2 sN = coverUV(uvN, uResolution, uNextSize);

  float ca = uReduce < 0.5 ? uAberration * env * 0.014 * edgeMask : 0.0;

  vec3 colC = vec3(
    texture2D(tCurrent, clamp(sC + vec2(ca, 0.0), vec2(0.001), vec2(0.999))).r,
    texture2D(tCurrent, sC).g,
    texture2D(tCurrent, clamp(sC - vec2(ca, 0.0), vec2(0.001), vec2(0.999))).b
  );
  vec3 colN = vec3(
    texture2D(tNext, clamp(sN + vec2(ca, 0.0), vec2(0.001), vec2(0.999))).r,
    texture2D(tNext, sN).g,
    texture2D(tNext, clamp(sN - vec2(ca, 0.0), vec2(0.001), vec2(0.999))).b
  );

  vec3 col = mix(colC, colN, m);

  float vig = smoothstep(1.3, 0.3, length(vUv - 0.5));
  col = mix(col, uOverlay, (1.0 - vig) * 0.2);

  gl_FragColor = vec4(col, 1.0);
}
`;

function hexToRgbBytes(hex: string): [number, number, number] {
  let h = (hex || '#18181c').replace('#', '');
  if (h.length === 3) {
    h = h
      .split('')
      .map(c => c + c)
      .join('');
  }
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return [24, 24, 28];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hexToRgb(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgbBytes(hex);
  return [r / 255, g / 255, b / 255];
}

function makeFallbackTexture(gl: GL, hex: string): Texture {
  const size = 4;
  const [r, g, b] = hexToRgbBytes(hex);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    data[i * 4] = r;
    data[i * 4 + 1] = g;
    data[i * 4 + 2] = b;
    data[i * 4 + 3] = 255;
  }
  return new Texture(gl, {
    image: data,
    width: size,
    height: size,
    generateMipmaps: false,
    minFilter: gl.LINEAR,
    magFilter: gl.LINEAR,
    wrapS: gl.CLAMP_TO_EDGE,
    wrapT: gl.CLAMP_TO_EDGE
  });
}

function shouldSetCrossOrigin(src: string): boolean {
  const lower = src.toLowerCase();
  if (!lower.startsWith('http://') && !lower.startsWith('https://')) return false;
  try {
    return new URL(src, window.location.href).origin !== window.location.origin;
  } catch {
    return false;
  }
}

interface EngineConfig {
  items: MorphItem[];
  startIndex: number;
  reducedMotion: boolean;
  placeholderColor: string;
  getOptions: () => EngineOptions;
  onIndexChange: (index: number) => void;
  dprCap: number;
}

class MorphEngine {
  private container: HTMLElement;
  private items: MorphItem[];
  private getOptions: () => EngineOptions;
  private onIndexChange: (index: number) => void;
  private reducedMotion: boolean;
  private placeholderColor: string;

  private current: number;
  private nextTarget: number;
  private animating = false;
  private dragging = false;
  private dragDir = 0;
  private shownIndex: number;
  private tween: gsap.core.Tween | null = null;
  private destroyed = false;
  private contextLost = false;
  private hidden = false;

  private renderer: Renderer;
  private gl: GL;
  private canvas: HTMLCanvasElement;
  private geometry: Triangle;
  private program: Program;
  private mesh: Mesh;
  private textures: Texture[];
  private sizes: [number, number][];
  private pendingImages: HTMLImageElement[] = [];
  private resizeObserver: ResizeObserver;
  private raf = 0;
  private boundLoop: (t: number) => void;
  private boundContextLost: (e: Event) => void;
  private boundContextRestored: () => void;
  private boundVisibility: () => void;

  constructor(container: HTMLElement, config: EngineConfig) {
    this.container = container;
    this.items = config.items;
    this.getOptions = config.getOptions;
    this.onIndexChange = config.onIndexChange;
    this.reducedMotion = config.reducedMotion;
    this.placeholderColor = config.placeholderColor;
    const safeStart = this.wrap(config.startIndex);
    this.current = safeStart;
    this.nextTarget = safeStart;
    this.shownIndex = safeStart;

    this.renderer = new Renderer({
      alpha: false,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, config.dprCap)
    });
    this.gl = this.renderer.gl;
    const [pr, pg, pb] = hexToRgb(this.placeholderColor);
    this.gl.clearColor(pr, pg, pb, 1);

    this.canvas = this.gl.canvas as HTMLCanvasElement;
    this.canvas.className = 'block h-full w-full';
    container.appendChild(this.canvas);

    this.geometry = new Triangle(this.gl);

    this.textures = this.items.map(() => makeFallbackTexture(this.gl, this.placeholderColor));
    this.sizes = this.items.map(() => [16, 9] as [number, number]);

    const opts = this.getOptions();
    this.program = new Program(this.gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        tCurrent: { value: this.textures[this.current] },
        tNext: { value: this.textures[this.current] },
        uResolution: { value: [1, 1] },
        uCurrentSize: { value: this.sizes[this.current] },
        uNextSize: { value: this.sizes[this.current] },
        uProgress: { value: 0 },
        uDir: { value: 1 },
        uMode: { value: TRANSITIONS[opts.transition] ?? 0 },
        uIntensity: { value: opts.intensity },
        uScale: { value: opts.scale },
        uAberration: { value: opts.aberration },
        uDrift: { value: opts.drift },
        uTime: { value: 0 },
        uReduce: { value: this.reducedMotion ? 1 : 0 },
        uPointer: { value: [0.5, 0.5] },
        uOverlay: { value: hexToRgb(opts.overlayColor) }
      }
    });

    this.mesh = new Mesh(this.gl, { geometry: this.geometry, program: this.program });

    this.boundContextLost = this.onContextLost.bind(this);
    this.boundContextRestored = this.onContextRestored.bind(this);
    this.boundVisibility = this.onVisibilityChange.bind(this);
    this.canvas.addEventListener('webglcontextlost', this.boundContextLost, false);
    this.canvas.addEventListener('webglcontextrestored', this.boundContextRestored, false);
    document.addEventListener('visibilitychange', this.boundVisibility);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.loadTextures();

    this.boundLoop = this.loop.bind(this);
    this.hidden = document.hidden;
    if (!this.hidden) {
      this.raf = requestAnimationFrame(this.boundLoop);
    }
  }

  private clearPendingImages(): void {
    this.pendingImages.forEach(img => {
      img.onload = null;
      img.onerror = null;
    });
    this.pendingImages = [];
  }

  private loadTextures(): void {
    this.clearPendingImages();
    this.items.forEach((item, index) => {
      const img = new Image();
      if (shouldSetCrossOrigin(item.image)) {
        img.crossOrigin = 'anonymous';
      }
      img.decoding = 'async';
      img.onload = () => {
        if (this.destroyed || this.contextLost) return;
        const oldTexture = this.textures[index];
        const texture = new Texture(this.gl, {
          image: img,
          generateMipmaps: false,
          minFilter: this.gl.LINEAR,
          magFilter: this.gl.LINEAR,
          wrapS: this.gl.CLAMP_TO_EDGE,
          wrapT: this.gl.CLAMP_TO_EDGE
        });
        this.textures[index] = texture;
        this.sizes[index] = [img.naturalWidth || 1, img.naturalHeight || 1];
        if (oldTexture && oldTexture.texture) {
          this.gl.deleteTexture(oldTexture.texture);
        }
        if (index === this.current) {
          this.program.uniforms.tCurrent.value = texture;
          this.program.uniforms.uCurrentSize.value = this.sizes[index];
        }
        if (index === this.nextTarget) {
          this.program.uniforms.tNext.value = texture;
          this.program.uniforms.uNextSize.value = this.sizes[index];
        }
        this.renderOnce();
      };
      img.onerror = () => undefined;
      img.src = item.image;
      this.pendingImages.push(img);
    });
  }

  private renderOnce(): void {
    if (this.destroyed || this.contextLost) return;
    this.renderer.render({ scene: this.mesh });
  }

  private resize(): void {
    if (this.destroyed || this.contextLost) return;
    const rect = this.container.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    this.renderer.setSize(w, h);
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.program.uniforms.uResolution.value = [this.gl.canvas.width, this.gl.canvas.height];
    this.renderOnce();
  }

  private syncOptions(): void {
    const opts = this.getOptions();
    this.program.uniforms.uMode.value = TRANSITIONS[opts.transition] ?? 0;
    this.program.uniforms.uIntensity.value = opts.intensity;
    this.program.uniforms.uScale.value = opts.scale;
    this.program.uniforms.uAberration.value = opts.aberration;
    this.program.uniforms.uDrift.value = opts.drift;
    this.program.uniforms.uOverlay.value = hexToRgb(opts.overlayColor);
  }

  private loop(t: number): void {
    if (this.destroyed || this.contextLost || this.hidden) {
      this.raf = 0;
      return;
    }
    this.program.uniforms.uTime.value = t * 0.001;
    if (!this.dragging && !this.animating) this.syncOptions();
    this.renderer.render({ scene: this.mesh });
    this.raf = requestAnimationFrame(this.boundLoop);
  }

  private wrap(i: number): number {
    const n = this.items.length;
    if (n === 0) return 0;
    return ((i % n) + n) % n;
  }

  private prepareTarget(target: number, dir: number): number {
    const safeTarget = this.wrap(target);
    this.nextTarget = safeTarget;
    this.program.uniforms.tCurrent.value = this.textures[this.current];
    this.program.uniforms.uCurrentSize.value = this.sizes[this.current];
    this.program.uniforms.tNext.value = this.textures[safeTarget];
    this.program.uniforms.uNextSize.value = this.sizes[safeTarget];
    this.program.uniforms.uDir.value = dir;
    return safeTarget;
  }

  private animateTo(target: number, dir: number): void {
    if (this.destroyed || this.animating || this.dragging || this.items.length < 2) return;
    const opts = this.getOptions();
    this.syncOptions();
    const safeTarget = this.prepareTarget(target, dir);
    if (safeTarget === this.current) return;
    this.animating = true;
    this.announce(safeTarget);
    const duration = this.reducedMotion ? Math.min(opts.duration, 0.35) : opts.duration;
    this.tween = gsap.fromTo(
      this.program.uniforms.uProgress,
      { value: 0 },
      {
        value: 1,
        duration,
        ease: opts.ease,
        onComplete: () => this.commit(safeTarget)
      }
    );
  }

  goTo(dir: number): void {
    if (this.items.length < 2) return;
    const opts = this.getOptions();
    const raw = this.current + dir;
    if (!opts.loop && (raw < 0 || raw > this.items.length - 1)) return;
    this.animateTo(raw, dir >= 0 ? 1 : -1);
  }

  goToIndex(targetIndex: number): void {
    if (this.items.length < 2) return;
    const safeTarget = this.wrap(targetIndex);
    if (safeTarget === this.current) return;
    const n = this.items.length;
    const forward = (safeTarget - this.current + n) % n;
    const backward = (this.current - safeTarget + n) % n;
    const dir = forward <= backward ? 1 : -1;
    this.animateTo(safeTarget, dir);
  }

  private announce(index: number): void {
    if (index === this.shownIndex) return;
    this.shownIndex = index;
    this.onIndexChange(index);
  }

  private commit(target: number): void {
    this.current = target;
    this.nextTarget = target;
    this.program.uniforms.tCurrent.value = this.textures[target];
    this.program.uniforms.uCurrentSize.value = this.sizes[target];
    this.program.uniforms.tNext.value = this.textures[target];
    this.program.uniforms.uNextSize.value = this.sizes[target];
    this.program.uniforms.uProgress.value = 0;
    this.animating = false;
    this.tween = null;
    this.announce(target);
    this.renderOnce();
  }

  next(): void {
    this.goTo(1);
  }

  prev(): void {
    this.goTo(-1);
  }

  setPointer(x: number, y: number): void {
    this.program.uniforms.uPointer.value = [x, y];
  }

  beginDrag(): boolean {
    if (this.destroyed || this.animating || this.items.length < 2) return false;
    this.dragging = true;
    this.dragDir = 0;
    this.syncOptions();
    return true;
  }

  drag(ndx: number): void {
    if (!this.dragging) return;
    const opts = this.getOptions();
    const dir = ndx < 0 ? 1 : -1;
    if (!opts.loop) {
      const raw = this.current + dir;
      if (raw < 0 || raw > this.items.length - 1) {
        this.program.uniforms.uProgress.value = 0;
        return;
      }
    }
    if (dir !== this.dragDir) {
      this.dragDir = dir;
      this.prepareTarget(this.current + dir, dir);
    }
    const progress = Math.min(Math.abs(ndx) * 1.15, 1);
    this.program.uniforms.uProgress.value = progress;
    this.announce(progress > 0.5 ? this.wrap(this.current + dir) : this.current);
  }

  endDrag(): void {
    if (!this.dragging) return;
    this.dragging = false;
    const p = this.program.uniforms.uProgress.value as number;
    if (this.dragDir === 0) return;
    const dir = this.dragDir;
    this.dragDir = 0;
    const target = this.wrap(this.current + dir);
    const base = this.reducedMotion ? 0.25 : 0.45;
    this.animating = true;
    if (p > 0.35) {
      const duration = Math.max(0.18, base * (1 - p));
      this.announce(target);
      this.tween = gsap.to(this.program.uniforms.uProgress, {
        value: 1,
        duration,
        ease: 'power2.out',
        onComplete: () => this.commit(target)
      });
    } else {
      const duration = Math.max(0.14, base * Math.max(p, 0.25));
      this.announce(this.current);
      this.tween = gsap.to(this.program.uniforms.uProgress, {
        value: 0,
        duration,
        ease: 'power2.out',
        onComplete: () => {
          this.nextTarget = this.current;
          this.animating = false;
          this.tween = null;
        }
      });
    }
  }

  private onVisibilityChange(): void {
    this.hidden = document.hidden;
    if (this.hidden) {
      if (this.raf) {
        cancelAnimationFrame(this.raf);
        this.raf = 0;
      }
    } else if (!this.destroyed && !this.contextLost && !this.raf) {
      this.raf = requestAnimationFrame(this.boundLoop);
    }
  }

  private onContextLost(e: Event): void {
    e.preventDefault();
    this.contextLost = true;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    if (this.tween) {
      this.tween.kill();
      this.tween = null;
    }
    this.animating = false;
    this.dragging = false;
  }

  private onContextRestored(): void {
    if (this.destroyed) return;
    this.contextLost = false;
    this.textures = this.items.map(() => makeFallbackTexture(this.gl, this.placeholderColor));
    this.program.uniforms.tCurrent.value = this.textures[this.current];
    this.program.uniforms.tNext.value = this.textures[this.current];
    this.program.uniforms.uProgress.value = 0;
    this.resize();
    this.loadTextures();
    if (!this.hidden && !this.raf) {
      this.raf = requestAnimationFrame(this.boundLoop);
    }
  }

  destroy(): void {
    this.destroyed = true;
    this.clearPendingImages();
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
    if (this.tween) {
      this.tween.kill();
      this.tween = null;
    }
    this.resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', this.boundVisibility);
    this.canvas.removeEventListener('webglcontextlost', this.boundContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.boundContextRestored);
    if (!this.contextLost) {
      this.textures.forEach(tex => {
        if (tex && tex.texture) this.gl.deleteTexture(tex.texture);
      });
      if (this.program && this.program.program) this.gl.deleteProgram(this.program.program);
      const ext = this.gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    }
    if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
  }
}

export default function MorphSlider({
  items = [],
  startIndex = 0,
  transition = 'melt',
  duration = 1.05,
  ease = 'power2.inOut',
  intensity = 0.5,
  scale = 2.4,
  aberration = 0.3,
  drift = 0.3,
  autoplay = false,
  autoplayDelay = 4.5,
  loop = true,
  radius = 12,
  overlayColor = '#1e1e1e',
  placeholderColor = '#1e1e1e',
  showCaptions = true,
  showControls = true,
  showIndicators = true,
  onIndexChange,
  onSelect,
  className = '',
  ...props
}: MorphSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<MorphEngine | null>(null);
  const itemsRef = useRef<MorphItem[]>(items);
  itemsRef.current = items;
  const onIndexChangeRef = useRef(onIndexChange);
  onIndexChangeRef.current = onIndexChange;
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const safeInitial = items.length > 0 ? ((startIndex % items.length) + items.length) % items.length : 0;
  const [index, setIndex] = useState(safeInitial);
  const indexRef = useRef(safeInitial);
  indexRef.current = index;
  const [hovering, setHovering] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  const itemsKey = items.map(item => `${item.image}::${item.caption ?? ''}`).join('|');

  const optsRef = useRef<EngineOptions>({
    transition,
    duration,
    ease,
    intensity,
    scale,
    aberration,
    drift,
    overlayColor,
    loop
  });
  optsRef.current = { transition, duration, ease, intensity, scale, aberration, drift, overlayColor, loop };

  const emitIndex = useCallback((nextIndex: number) => {
    indexRef.current = nextIndex;
    setIndex(nextIndex);
    onIndexChangeRef.current?.(nextIndex);
  }, []);

  useEffect(() => {
    const currentItems = itemsRef.current;
    if (!containerRef.current || currentItems.length === 0) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const initial = ((startIndex % currentItems.length) + currentItems.length) % currentItems.length;

    let engine: MorphEngine | null = null;
    try {
      engine = new MorphEngine(containerRef.current, {
        items: currentItems,
        startIndex: initial,
        reducedMotion,
        placeholderColor,
        dprCap: 2,
        getOptions: () => optsRef.current,
        onIndexChange: emitIndex
      });
      engineRef.current = engine;
      setFallbackMode(false);
      emitIndex(initial);
    } catch {
      setFallbackMode(true);
      emitIndex(initial);
    }

    return () => {
      if (engine) engine.destroy();
      engineRef.current = null;
    };
  }, [itemsKey, startIndex, placeholderColor, emitIndex]);

  const handleNext = useCallback(() => {
    if (fallbackMode) {
      const len = itemsRef.current.length;
      if (len < 2) return;
      emitIndex((indexRef.current + 1) % len);
      return;
    }
    engineRef.current?.next();
  }, [fallbackMode, emitIndex]);

  const handlePrev = useCallback(() => {
    if (fallbackMode) {
      const len = itemsRef.current.length;
      if (len < 2) return;
      emitIndex((indexRef.current - 1 + len) % len);
      return;
    }
    engineRef.current?.prev();
  }, [fallbackMode, emitIndex]);

  const handleDot = useCallback(
    (target: number) => {
      if (target === indexRef.current) return;
      if (fallbackMode) {
        emitIndex(target);
        return;
      }
      engineRef.current?.goToIndex(target);
    },
    [fallbackMode, emitIndex]
  );

  useEffect(() => {
    if (!autoplay || hovering || items.length < 2) return undefined;
    const delayMs = autoplayDelay > 50 ? autoplayDelay : autoplayDelay * 1000;
    const id = window.setTimeout(() => handleNext(), Math.max(delayMs, 1200));
    return () => window.clearTimeout(id);
  }, [autoplay, autoplayDelay, hovering, index, items.length, handleNext]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || fallbackMode) return undefined;
    let startX = 0;
    let startY = 0;
    let width = 1;
    let active = false;
    let moved = false;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const rect = el.getBoundingClientRect();
      width = rect.width || 1;
      startX = e.clientX;
      startY = e.clientY;
      moved = false;
      const px = (e.clientX - rect.left) / width;
      const py = (e.clientY - rect.top) / (rect.height || 1);
      engineRef.current?.setPointer(px, 1 - py);
      active = engineRef.current?.beginDrag() ?? false;
      if (active && el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          undefined;
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!active) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
      }
      if (moved) {
        engineRef.current?.drag(dx / width);
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!active) return;
      active = false;
      if (el.releasePointerCapture) {
        try {
          el.releasePointerCapture(e.pointerId);
        } catch {
          undefined;
        }
      }
      engineRef.current?.endDrag();
      if (!moved && e.type === 'pointerup') {
        onSelectRef.current?.(indexRef.current);
      }
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);

    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }, [fallbackMode]);

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if ((e.key === 'Enter' || e.key === ' ') && onSelectRef.current) {
        e.preventDefault();
        onSelectRef.current(indexRef.current);
      }
    },
    [handleNext, handlePrev]
  );

  if (items.length === 0) {
    return null;
  }

  const hasCaptions = items.some(item => item.caption);
  const activeItem = items[index] ?? items[0];

  return (
    <div
      className={`relative h-full w-full select-none overflow-hidden bg-[var(--bg-canvas-deep)] ${className}`.trim()}
      style={
        {
          borderRadius: `${radius}px`,
          '--ms-swap': `${(duration * 0.6).toFixed(3)}s`,
          '--ms-dot': `${(duration * 0.4).toFixed(3)}s`,
          touchAction: 'pan-y'
        } as CSSProperties
      }
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      {...props}
    >
      <div
        ref={containerRef}
        className={`absolute inset-0 outline-none focus-visible:shadow-[inset_0_0_0_2px_rgba(255,255,255,0.8)] ${
          onSelect ? 'cursor-pointer active:cursor-grabbing' : 'cursor-grab active:cursor-grabbing'
        }`}
        role="group"
        aria-roledescription="carousel"
        aria-label="Interactive project transition deck"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onClick={fallbackMode && onSelect ? () => onSelect(indexRef.current) : undefined}
      >
        {fallbackMode && activeItem ? (
          <img
            src={activeItem.image}
            alt={activeItem.caption ?? ''}
            draggable={false}
            className="block h-full w-full object-cover"
          />
        ) : null}
      </div>

      {showCaptions && hasCaptions && (
        <div
          className="pointer-events-none absolute bottom-4 left-4 right-24 z-[2] grid sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-[65%]"
          aria-live="polite"
        >
          {items.map((item, i) =>
            item.caption ? (
              <span
                key={i}
                aria-hidden={i === index ? undefined : true}
                className={`pointer-events-none inline-block truncate rounded-lg border border-white/20 bg-[rgba(18,18,20,0.72)] px-3.5 py-2 text-[13px] font-medium tracking-[-0.01em] text-[#f2f2f0] shadow-sm backdrop-blur-md [grid-area:1/1] [justify-self:start] [transition:opacity_var(--ms-swap)_cubic-bezier(0.16,1,0.3,1),transform_var(--ms-swap)_cubic-bezier(0.16,1,0.3,1),filter_var(--ms-swap)_cubic-bezier(0.16,1,0.3,1)] sm:text-[14px] ${
                  i === index
                    ? 'opacity-100 [filter:blur(0)] [transform:translateY(0)]'
                    : 'opacity-0 [filter:blur(4px)] [transform:translateY(8px)]'
                }`}
              >
                {item.caption}
              </span>
            ) : null
          )}
        </div>
      )}

      {showControls && items.length > 1 && (
        <div className="pointer-events-none absolute left-0 right-0 top-1/2 z-[3] flex -translate-y-1/2 justify-between px-3 sm:px-4">
          <button
            type="button"
            className="pointer-events-auto inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[rgba(18,18,20,0.68)] text-[#f2f2f0] shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-[rgba(18,18,20,0.88)] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Previous slide"
            onClick={handlePrev}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="pointer-events-auto inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[rgba(18,18,20,0.68)] text-[#f2f2f0] shadow-sm backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-[rgba(18,18,20,0.88)] active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            aria-label="Next slide"
            onClick={handleNext}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M9 5l7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      )}

      {showIndicators && items.length > 1 && (
        <div
          className="absolute bottom-4 right-4 z-[3] flex items-center gap-1.5 rounded-full border border-white/20 bg-[rgba(18,18,20,0.68)] px-2.5 py-2 backdrop-blur-md sm:bottom-5 sm:right-5"
          role="tablist"
          aria-label="Slides"
        >
          {items.map((_item, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Go to slide ${i + 1}`}
              className={`h-2 cursor-pointer rounded-full [transition:width_var(--ms-dot)_cubic-bezier(0.16,1,0.3,1),background-color_var(--ms-dot)_ease] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                i === index ? 'w-5 bg-[#f2f2f0]' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
              onClick={() => handleDot(i)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
