import * as THREE from 'three';

/**
 * ParticleScene — the living backdrop of the museum.
 * A single GPU point cloud that morphs between six "formations"
 * (nebula, time tunnel, helix, planet, torus, blossoming tree)
 * as the visitor scrolls through the museum.
 */

const FORMATION_COUNT = 6;

/* ------------------------------------------------------------------ */
/* Formation generators — each returns exactly n positions             */
/* ------------------------------------------------------------------ */

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function nebula(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const rand = rng(11);
  const arms = 3;
  const tilt = 0.98; // tilt the disc toward the viewer so it reads as a galaxy, not a band
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  for (let i = 0; i < n; i++) {
    const arm = i % arms;
    const r = Math.pow(rand(), 0.62) * 14;
    const theta = (arm / arms) * Math.PI * 2 + r * 0.42 + (rand() - 0.5) * 0.55;
    const x = Math.cos(theta) * r;
    const yFlat = (rand() - 0.5) * (3.4 - r * 0.16);
    const z = Math.sin(theta) * r * 0.72;
    out[i * 3] = x;
    out[i * 3 + 1] = yFlat * cosT - z * sinT;
    out[i * 3 + 2] = yFlat * sinT + z * cosT;
  }
  return out;
}

function tunnel(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const rand = rng(23);
  const rings = 34;
  for (let i = 0; i < n; i++) {
    const ring = i % rings;
    const z = -36 + ring * 1.55 + (rand() - 0.5) * 0.7; // stays clear of the camera plane
    const theta = rand() * Math.PI * 2;
    const radius = 8.4 + Math.sin(ring * 0.6) * 0.8 + (rand() - 0.5) * 0.4;
    out[i * 3] = Math.cos(theta) * radius;
    out[i * 3 + 1] = Math.sin(theta) * radius;
    out[i * 3 + 2] = z;
  }
  return out;
}

function helix(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const rand = rng(37);
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const strand = i % 3 === 2 ? 1 : 0; // two strands + rungs
    const angle = t * Math.PI * 9;
    const radius = 7.2 + (rand() - 0.5) * 0.6;
    if (strand === 0) {
      out[i * 3] = Math.cos(angle) * radius;
      out[i * 3 + 1] = (t - 0.5) * 26;
      out[i * 3 + 2] = Math.sin(angle) * radius;
    } else {
      // rungs between strands
      const inner = rand() * radius;
      out[i * 3] = Math.cos(angle) * inner;
      out[i * 3 + 1] = (t - 0.5) * 26;
      out[i * 3 + 2] = Math.sin(angle) * inner;
    }
  }
  return out;
}

function planet(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const rand = rng(53);
  const radius = 10.6;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    // fibonacci sphere with jitter
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    const j = 1 + (rand() - 0.5) * 0.06;
    out[i * 3] = Math.cos(theta) * r * radius * j;
    out[i * 3 + 1] = y * radius * j;
    out[i * 3 + 2] = Math.sin(theta) * r * radius * j;
  }
  return out;
}

function torus(n: number): Float32Array {
  const out = new Float32Array(n * 3);
  const rand = rng(71);
  const R = 8.8;
  const r = 3.1;
  for (let i = 0; i < n; i++) {
    const u = rand() * Math.PI * 2;
    const v = rand() * Math.PI * 2;
    const rr = r + (rand() - 0.5) * 0.5;
    out[i * 3] = (R + rr * Math.cos(v)) * Math.cos(u);
    out[i * 3 + 1] = rr * Math.sin(v);
    out[i * 3 + 2] = (R + rr * Math.cos(v)) * Math.sin(u);
  }
  return out;
}

function tree(n: number): Float32Array {
  const rand = rng(97);
  const segments: Array<{ a: THREE.Vector3; b: THREE.Vector3; w: number }> = [];
  const tips: THREE.Vector3[] = [];

  const branch = (origin: THREE.Vector3, dir: THREE.Vector3, len: number, depth: number) => {
    const end = origin.clone().addScaledVector(dir, len);
    segments.push({ a: origin.clone(), b: end.clone(), w: depth + 1 });
    if (depth <= 1) {
      tips.push(end);
    }
    if (depth <= 0) {
      return;
    }
    const children = depth === 3 ? 3 : 2;
    for (let c = 0; c < children; c++) {
      const spread = 0.55 + rand() * 0.45;
      const axis = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
      const nd = dir.clone().applyAxisAngle(axis, spread).normalize();
      nd.y = Math.abs(nd.y) * 0.85 + 0.25; // always reach upward
      nd.normalize();
      branch(end, nd, len * (0.62 + rand() * 0.14), depth - 1);
    }
  };

  branch(new THREE.Vector3(0, -13, 0), new THREE.Vector3(0, 1, 0), 7.2, 3);

  const out = new Float32Array(n * 3);
  const branchCount = Math.floor(n * 0.6);
  for (let i = 0; i < n; i++) {
    if (i < branchCount) {
      const seg = segments[Math.floor(rand() * segments.length)];
      const t = rand();
      out[i * 3] = seg.a.x + (seg.b.x - seg.a.x) * t + (rand() - 0.5) * 0.34;
      out[i * 3 + 1] = seg.a.y + (seg.b.y - seg.a.y) * t + (rand() - 0.5) * 0.34;
      out[i * 3 + 2] = seg.a.z + (seg.b.z - seg.a.z) * t + (rand() - 0.5) * 0.34;
    } else {
      // blossom cloud around the tips
      const tip = tips[Math.floor(rand() * tips.length)];
      const spread = 2.5;
      out[i * 3] = tip.x + (rand() - 0.5) * spread * 2.2;
      out[i * 3 + 1] = tip.y + (rand() - 0.5) * spread * 1.5;
      out[i * 3 + 2] = tip.z + (rand() - 0.5) * spread * 2.2;
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Shaders                                                             */
/* ------------------------------------------------------------------ */

const vertexShader = /* glsl */ `
  uniform float uMorph;
  uniform float uTime;
  uniform float uScale;
  uniform float uStill;

  attribute vec3 aP1;
  attribute vec3 aP2;
  attribute vec3 aP3;
  attribute vec3 aP4;
  attribute vec3 aP5;
  attribute vec3 aSeed;

  varying float vAlpha;
  varying float vMix;

  void main() {
    float m = clamp(uMorph, 0.0, ${FORMATION_COUNT - 1}.0);
    float f = fract(m);
    f = f * f * (3.0 - 2.0 * f);

    vec3 from = position;
    vec3 to = position;
    if (m < 1.0) { from = position; to = aP1; }
    else if (m < 2.0) { from = aP1; to = aP2; }
    else if (m < 3.0) { from = aP2; to = aP3; }
    else if (m < 4.0) { from = aP3; to = aP4; }
    else { from = aP4; to = aP5; }

    vec3 p = mix(from, to, f);

    float life = 1.0 - uStill;
    float t = uTime * 0.35;
    p.x += sin(t + aSeed.x * 6.2831) * 0.22 * life;
    p.y += cos(t * 0.8 + aSeed.y * 6.2831) * 0.22 * life;
    p.z += sin(t * 0.6 + aSeed.z * 6.2831) * 0.22 * life;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = 1.2 + aSeed.z * 2.6;
    gl_PointSize = min(size * uScale * (26.0 / -mv.z), 22.0);

    float tw = 0.62 + 0.38 * sin(uTime * (0.8 + aSeed.y * 1.6) + aSeed.x * 6.2831);
    vAlpha = mix(1.0, tw, life);
    vMix = aSeed.x;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vMix;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float glow = smoothstep(0.5, 0.0, d);
    float core = smoothstep(0.16, 0.0, d);
    vec3 color = mix(uColorA, uColorB, vMix * vMix);
    color += core * 0.32;
    float alpha = (glow * 0.55 + core * 0.75) * vAlpha * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color, alpha);
  }
`;

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

const FORMATION_COLORS: Array<[THREE.Color, THREE.Color]> = [
  [new THREE.Color('#f5c16c'), new THREE.Color('#67e8f9')], // nebula — gold/cyan
  [new THREE.Color('#67e8f9'), new THREE.Color('#a78bfa')], // tunnel — cyan/violet
  [new THREE.Color('#34d399'), new THREE.Color('#67e8f9')], // helix — emerald/cyan
  [new THREE.Color('#a78bfa'), new THREE.Color('#67e8f9')], // planet — violet/cyan
  [new THREE.Color('#fb7185'), new THREE.Color('#f5c16c')], // torus — rose/gold
  [new THREE.Color('#bef264'), new THREE.Color('#f5c16c')], // tree — lime/gold
];

export interface ParticleSceneOptions {
  reducedMotion?: boolean;
}

export class ParticleScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private points: THREE.Points;
  private material: THREE.ShaderMaterial;
  private group = new THREE.Group();
  private rafId = 0;
  private timer = new THREE.Timer();
  private morph = 0;
  private morphTarget = 0;
  private pointer = { x: 0, y: 0 };
  private pointerSmoothed = { x: 0, y: 0 };
  private reducedMotion: boolean;
  private disposed = false;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, opts: ParticleSceneOptions = {}) {
    this.canvas = canvas;
    this.reducedMotion = opts.reducedMotion ?? false;

    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 5200 : 11000;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 1.8));

    this.camera = new THREE.PerspectiveCamera(52, 1, 0.1, 200);
    this.camera.position.set(0, 0, 26);

    const formations = [nebula(count), tunnel(count), helix(count), planet(count), torus(count), tree(count)];
    const seeds = new Float32Array(count * 3);
    const rand = rng(7);
    for (let i = 0; i < count * 3; i++) seeds[i] = rand();

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(formations[0], 3));
    geometry.setAttribute('aP1', new THREE.BufferAttribute(formations[1], 3));
    geometry.setAttribute('aP2', new THREE.BufferAttribute(formations[2], 3));
    geometry.setAttribute('aP3', new THREE.BufferAttribute(formations[3], 3));
    geometry.setAttribute('aP4', new THREE.BufferAttribute(formations[4], 3));
    geometry.setAttribute('aP5', new THREE.BufferAttribute(formations[5], 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 3));

    this.material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMorph: { value: 0 },
        uTime: { value: 0 },
        uScale: { value: 1 },
        uStill: { value: this.reducedMotion ? 1 : 0 },
        uColorA: { value: FORMATION_COLORS[0][0].clone() },
        uColorB: { value: FORMATION_COLORS[0][1].clone() },
        uOpacity: { value: 0.68 },
      },
    });

    this.points = new THREE.Points(geometry, this.material);
    this.group.add(this.points);
    this.scene.add(this.group);

    this.resize();
    this.updateColors(0);
    this.renderFrame();

    if (!this.reducedMotion) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (timestamp?: number) => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.tick);
    this.timer.update(timestamp);

    // ease morph toward its target for buttery transitions
    this.morph += (this.morphTarget - this.morph) * 0.08;
    if (Math.abs(this.morphTarget - this.morph) < 0.001) this.morph = this.morphTarget;

    this.pointerSmoothed.x += (this.pointer.x - this.pointerSmoothed.x) * 0.04;
    this.pointerSmoothed.y += (this.pointer.y - this.pointerSmoothed.y) * 0.04;

    const elapsed = this.timer.getElapsed();
    this.material.uniforms.uTime.value = elapsed;
    this.material.uniforms.uMorph.value = this.morph;
    this.updateColors(this.morph);

    this.group.rotation.y = elapsed * 0.03 + this.pointerSmoothed.x * 0.35;
    this.group.rotation.x = this.pointerSmoothed.y * 0.22;

    this.renderFrame();
  };

  private updateColors(m: number) {
    const seg = Math.min(FORMATION_COUNT - 1, Math.floor(m));
    const next = Math.min(FORMATION_COUNT - 1, seg + 1);
    let f = m - seg;
    f = f * f * (3 - 2 * f);
    const [a0, b0] = FORMATION_COLORS[seg];
    const [a1, b1] = FORMATION_COLORS[next];
    (this.material.uniforms.uColorA.value as THREE.Color).lerpColors(a0, a1, f);
    (this.material.uniforms.uColorB.value as THREE.Color).lerpColors(b0, b1, f);
  }

  private renderFrame() {
    this.renderer.render(this.scene, this.camera);
  }

  /** v in [0, 1] — page scroll progress mapped across all formations */
  setProgress(v: number) {
    this.morphTarget = THREE.MathUtils.clamp(v, 0, 1) * (FORMATION_COUNT - 1);
    this.applyReducedFrame();
  }

  /**
   * Anchor-based morphing: `anchors` are the document scroll positions (px) of
   * the six museum sections; the formation always matches the section on screen.
   */
  private anchors: number[] = [];

  setAnchors(anchorsPx: number[]) {
    if (anchorsPx.length !== FORMATION_COUNT) return;
    this.anchors = [...anchorsPx].sort((a, b) => a - b);
  }

  setScrollY(y: number) {
    if (this.anchors.length !== FORMATION_COUNT) return;
    let morph = 0;
    if (y >= this.anchors[FORMATION_COUNT - 1]) {
      morph = FORMATION_COUNT - 1;
    } else {
      for (let i = 0; i < FORMATION_COUNT - 1; i++) {
        const a = this.anchors[i];
        const b = this.anchors[i + 1];
        if (y >= a && y < b) {
          morph = i + (b > a ? (y - a) / (b - a) : 0);
          break;
        }
      }
    }
    this.morphTarget = morph;
    this.applyReducedFrame();
  }

  private applyReducedFrame() {
    if (this.reducedMotion) {
      this.morph = this.morphTarget;
      this.material.uniforms.uMorph.value = this.morph;
      this.updateColors(this.morph);
      this.renderFrame();
    }
  }

  setPointer(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;
  }

  setReducedMotion(reduced: boolean) {
    this.reducedMotion = reduced;
    this.material.uniforms.uStill.value = reduced ? 1 : 0;
    if (reduced) {
      cancelAnimationFrame(this.rafId);
      this.morph = this.morphTarget;
      this.material.uniforms.uMorph.value = this.morph;
      this.updateColors(this.morph);
      this.renderFrame();
    } else if (!this.disposed) {
      cancelAnimationFrame(this.rafId);
      this.timer.reset();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.material.uniforms.uScale.value = this.renderer.getPixelRatio() * (h / 800 + 0.6);
    if (this.reducedMotion) this.renderFrame();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.points.geometry.dispose();
    this.material.dispose();
    this.timer.dispose();
    this.renderer.dispose();
  }
}
