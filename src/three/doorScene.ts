import * as THREE from 'three';
import { gsap } from 'gsap';

/**
 * DoorScene — the museum's front door, and the researcher who opens it.
 *
 * A cloudy atrium in real-world materials (polished concrete, plaster,
 * deep blue lacquered doors, copper hardware). A lone researcher stands
 * before the doors; when the visitor commits, he walks to the handle,
 * takes it in his hand, pushes the doors open and steps into the light.
 * The camera follows him over the threshold. Black ink dust drifts in
 * the daylight shaft — the only particles in the piece, kept sparse.
 *
 * Deliberately light-weight: ~45 meshes, one shadow-casting light,
 * one Points cloud, no post-processing.
 */

const COLORS = {
  plaster: 0xeaeef3,
  plasterSide: 0xdde4ec,
  floor: 0xd6dce4,
  copper: 0xb3562f,
  doorBlue: 0x1b3a7d,
  doorBlueDark: 0x142a5e,
  warmLight: 0xffe9bf,
  bg: 0xeff3f8,
  coat: 0x24365e,
  coatDark: 0x1b2a4a,
  trousers: 0x272e3e,
  skin: 0xd9a583,
  hair: 0x2e241c,
  scarf: 0xc14a24,
  dust: 0x101a2c,
};

export function box(
  w: number,
  h: number,
  d: number,
  color: number,
  opts: { roughness?: number; metalness?: number; x?: number; y?: number; z?: number } = {},
) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.85,
      metalness: opts.metalness ?? 0.0,
    }),
  );
  mesh.position.set(opts.x ?? 0, opts.y ?? 0, opts.z ?? 0);
  return mesh;
}

function limb(radius: number, length: number, color: number, roughness = 0.7) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * 0.86, length, 14),
    new THREE.MeshStandardMaterial({ color, roughness }),
  );
  mesh.position.y = -length / 2;
  return mesh;
}

/* ------------------------------------------------------------------ */
/* The researcher — a stylised figure with one articulated arm         */
/* ------------------------------------------------------------------ */

export class Researcher {
  readonly group = new THREE.Group();
  private shoulder = new THREE.Group();
  private elbow = new THREE.Group();
  private hipL = new THREE.Group();
  private hipR = new THREE.Group();
  private coat: THREE.Mesh;
  private head: THREE.Mesh;

  constructor() {
    // articulated legs + shoes under the coat hem
    for (const [sx, hip] of [[-1, this.hipL], [1, this.hipR]] as const) {
      hip.position.set(sx * 0.09, 0.55, 0);
      const leg = limb(0.055, 0.5, COLORS.trousers, 0.8);
      leg.position.y = -0.25;
      const shoe = box(0.1, 0.06, 0.24, 0x1a1f2c, { y: -0.52, z: -0.04, roughness: 0.5 });
      hip.add(leg, shoe);
      this.group.add(hip);
    }

    // long coat — the researcher's silhouette
    this.coat = new THREE.Mesh(
      new THREE.CylinderGeometry(0.155, 0.24, 0.94, 20),
      new THREE.MeshStandardMaterial({ color: COLORS.coat, roughness: 0.68 }),
    );
    this.coat.position.y = 0.99;
    this.coat.castShadow = true;

    // shoulders
    const shoulders = box(0.36, 0.13, 0.2, COLORS.coat, { y: 1.44, roughness: 0.68 });
    shoulders.castShadow = true;

    // head + hair
    this.head = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 24, 18),
      new THREE.MeshStandardMaterial({ color: COLORS.skin, roughness: 0.55 }),
    );
    this.head.position.y = 1.64;
    this.head.castShadow = true;
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.121, 24, 18),
      new THREE.MeshStandardMaterial({ color: COLORS.hair, roughness: 0.85 }),
    );
    hair.scale.set(1, 0.85, 1);
    hair.position.set(0, 1.685, 0.018);

    // the ember scarf — the one warm note on the figure
    const scarf = new THREE.Mesh(
      new THREE.TorusGeometry(0.085, 0.032, 12, 28),
      new THREE.MeshStandardMaterial({ color: COLORS.scarf, roughness: 0.75 }),
    );
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.51;
    const scarfTail = box(0.07, 0.2, 0.025, COLORS.scarf, { x: -0.05, y: 1.4, z: -0.17, roughness: 0.75 });

    // left arm at rest (his left = -x, he faces -z)
    const upperL = limb(0.048, 0.3, COLORS.coat);
    upperL.position.set(-0.215, 1.44, 0);
    upperL.rotation.z = 0.1;
    const foreL = limb(0.042, 0.26, COLORS.coatDark);
    foreL.position.set(-0.24, 1.13, -0.015);
    const handL = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 14, 12),
      new THREE.MeshStandardMaterial({ color: COLORS.skin, roughness: 0.55 }),
    );
    handL.position.set(-0.245, 0.85, -0.02);

    // right arm, articulated: shoulder → elbow → hand (the one that opens the door)
    this.shoulder.position.set(0.215, 1.44, 0);
    const upperR = limb(0.048, 0.3, COLORS.coat);
    upperR.castShadow = true;
    this.elbow.position.set(0, -0.3, 0);
    const foreR = limb(0.042, 0.26, COLORS.coatDark);
    const handR = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 14, 12),
      new THREE.MeshStandardMaterial({ color: COLORS.skin, roughness: 0.55 }),
    );
    handR.position.y = -0.3;
    this.elbow.add(foreR, handR);
    this.shoulder.add(upperR, this.elbow);
    this.shoulder.rotation.z = -0.08;

    this.group.add(this.coat, shoulders, this.head, hair, scarf, scarfTail, upperL, foreL, handL, this.shoulder);
  }

  /** Subtle idle: breath and a hint of weight shift. */
  idle(t: number) {
    this.group.position.y = Math.sin(t * 1.35) * 0.006;
    this.head.rotation.y = Math.sin(t * 0.42) * 0.14;
    this.coat.scale.y = 1 + Math.sin(t * 1.35) * 0.004;
  }

  /** Walking gait — `amount` 0 (standing) to 1 (full stride). */
  walk(t: number, amount: number) {
    const swing = Math.sin(t * 7.2) * 0.5 * amount;
    this.hipL.rotation.x = swing;
    this.hipR.rotation.x = -swing;
    this.group.position.y = Math.abs(Math.sin(t * 7.2)) * 0.03 * amount;
  }

  /** Reach the right hand toward the door handle. */
  reach(tl: gsap.core.Timeline, at: number) {
    tl.to(this.shoulder.rotation, { x: 1.32, z: 0.28, duration: 0.7, ease: 'power2.inOut' }, at);
    tl.to(this.elbow.rotation, { x: 0.38, duration: 0.7, ease: 'power2.inOut' }, at);
  }

  /** Push the door as it swings, then let the arm fall. */
  pushAndLower(tl: gsap.core.Timeline, at: number) {
    tl.to(this.shoulder.rotation, { x: 0.92, z: 0.1, duration: 0.8, ease: 'power2.inOut' }, at);
    tl.to(this.elbow.rotation, { x: 0.1, duration: 0.8, ease: 'power2.inOut' }, at);
    tl.to(this.shoulder.rotation, { x: 0.12, z: -0.08, duration: 0.85, ease: 'power2.inOut' }, at + 0.95);
    tl.to(this.elbow.rotation, { x: 0.04, duration: 0.85, ease: 'power2.inOut' }, at + 0.95);
  }
}

/* ------------------------------------------------------------------ */

export class DoorScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private doorLeft = new THREE.Group();
  private doorRight = new THREE.Group();
  private handleRight: THREE.Mesh | null = null;
  private researcher = new Researcher();
  private dust: THREE.Points;
  private dustBase: Float32Array;
  private dustPhase: Float32Array;
  private innerLight: THREE.PointLight;
  private innerGlow: THREE.Mesh;
  private rafId = 0;
  private timer = new THREE.Timer();
  private openTimeline: gsap.core.Timeline | null = null;
  private pointer = { x: 0, y: 0 };
  private eased = { x: 0, y: 0 };
  private reducedMotion: boolean;
  private opening = false;
  private disposed = false;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, opts: { reducedMotion?: boolean } = {}) {
    this.canvas = canvas;
    this.reducedMotion = opts.reducedMotion ?? false;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene.background = new THREE.Color(COLORS.bg);
    this.scene.fog = new THREE.Fog(COLORS.bg, 14, 34);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    this.camera.position.set(0, 1.85, 11.6);
    this.camera.lookAt(0, 2.35, 0);

    this.buildAtrium();

    // the researcher, waiting a few steps before the doors
    this.researcher.group.position.set(0.42, 0, 3.35);
    this.scene.add(this.researcher.group);

    // light that floods in from the museum — off until the doors open
    this.innerLight = new THREE.PointLight(COLORS.warmLight, 0, 26, 1.8);
    this.innerLight.position.set(0, 2.6, -2.4);
    this.scene.add(this.innerLight);

    // glowing interior seen through the gap
    this.innerGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 5.4),
      new THREE.MeshBasicMaterial({ color: 0xfff4dd }),
    );
    this.innerGlow.position.set(0, 2.55, -2.8);
    this.scene.add(this.innerGlow);

    // black ink dust drifting in the daylight shaft
    const COUNT = 240;
    this.dustBase = new Float32Array(COUNT * 3);
    this.dustPhase = new Float32Array(COUNT);
    const positions = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const x = (Math.random() - 0.5) * 5.2;
      const y = 0.1 + Math.random() * 4.6;
      const z = -2.4 + Math.random() * 5.2;
      this.dustBase.set([x, y, z], i * 3);
      this.dustPhase[i] = Math.random() * Math.PI * 2;
      positions.set([x, y, z], i * 3);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.dust = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({
        color: COLORS.dust,
        size: 0.022,
        transparent: true,
        opacity: 0.32,
        sizeAttenuation: true,
        depthWrite: false,
      }),
    );
    this.scene.add(this.dust);

    this.resize();
    this.renderFrame();
    if (!this.reducedMotion) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  /* ---------------------------------------------------------------- */

  private buildAtrium() {
    // floor — polished concrete, cool daylight reflection
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 40),
      new THREE.MeshStandardMaterial({ color: COLORS.floor, roughness: 0.28, metalness: 0.06 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // main wall with a doorway (3.6w × 4.3h opening)
    const wall = new THREE.Group();
    const W = 26;
    const H = 7.5;
    const openW = 3.6;
    const openH = 4.3;
    const sideW = (W - openW) / 2;
    const left = box(sideW, H, 0.4, COLORS.plaster, { x: -(openW / 2 + sideW / 2), y: H / 2 });
    const right = box(sideW, H, 0.4, COLORS.plaster, { x: openW / 2 + sideW / 2, y: H / 2 });
    const lintel = box(openW, H - openH, 0.4, COLORS.plaster, { y: openH + (H - openH) / 2 });
    for (const m of [left, right, lintel]) {
      m.receiveShadow = true;
      m.castShadow = true;
      wall.add(m);
    }
    this.scene.add(wall);

    // side walls receding into shadow
    const sideL = box(0.4, H, 30, COLORS.plasterSide, { x: -W / 2, y: H / 2, z: 8 });
    const sideR = box(0.4, H, 30, COLORS.plasterSide, { x: W / 2, y: H / 2, z: 8 });
    sideL.receiveShadow = sideR.receiveShadow = true;
    this.scene.add(sideL, sideR);

    // copper door frame
    const trim = 0.12;
    const frameTop = box(openW + trim * 2, trim, 0.5, COLORS.copper, { y: openH + trim / 2, metalness: 0.85, roughness: 0.32 });
    const frameL = box(trim, openH, 0.5, COLORS.copper, { x: -(openW / 2 + trim / 2), y: openH / 2, metalness: 0.85, roughness: 0.32 });
    const frameR = box(trim, openH, 0.5, COLORS.copper, { x: openW / 2 + trim / 2, y: openH / 2, metalness: 0.85, roughness: 0.32 });
    this.scene.add(frameTop, frameL, frameR);

    // pediment + copper medallion
    const pediment = box(openW + 1.4, 0.34, 0.6, COLORS.plasterSide, { y: openH + 0.62, z: 0.05 });
    pediment.castShadow = true;
    const medallion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.07, 48),
      new THREE.MeshStandardMaterial({ color: COLORS.copper, metalness: 0.9, roughness: 0.28 }),
    );
    medallion.rotation.x = Math.PI / 2;
    medallion.position.set(0, openH + 1.35, 0.22);
    this.scene.add(pediment, medallion);

    // the two blue doors, hinged at the sides
    const doorW = openW / 2 - 0.03;
    const doorH = openH - 0.05;
    const makeDoor = (side: 1 | -1) => {
      const hinge = new THREE.Group();
      hinge.position.set((side * openW) / 2, 0, 0.12);

      const panel = box(doorW, doorH, 0.07, COLORS.doorBlue, {
        x: -side * doorW * 0.5,
        y: doorH / 2 + 0.02,
        roughness: 0.34,
        metalness: 0.1,
      });
      panel.castShadow = true;

      // copper inlays + mid rail
      const inlay1 = box(0.035, doorH - 0.5, 0.02, COLORS.copper, { x: -side * doorW * 0.28, y: doorH / 2 + 0.02, z: 0.05, metalness: 0.85, roughness: 0.3 });
      const inlay2 = box(0.035, doorH - 0.5, 0.02, COLORS.copper, { x: -side * doorW * 0.72, y: doorH / 2 + 0.02, z: 0.05, metalness: 0.85, roughness: 0.3 });
      const rail = box(doorW - 0.24, 0.05, 0.02, COLORS.copper, { x: -side * doorW * 0.5, y: doorH * 0.62, z: 0.05, metalness: 0.85, roughness: 0.3 });

      // round copper handle near the center gap
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.02, 16, 40),
        new THREE.MeshStandardMaterial({ color: COLORS.copper, metalness: 0.9, roughness: 0.25 }),
      );
      handle.position.set(-side * (doorW - 0.22), 1.62, 0.1);
      if (side === 1) this.handleRight = handle;

      hinge.add(panel, inlay1, inlay2, rail, handle);
      return hinge;
    };
    this.doorLeft = makeDoor(-1);
    this.doorRight = makeDoor(1);
    this.scene.add(this.doorLeft, this.doorRight);

    // a quiet bench and two plinths — real museum furniture
    const bench = box(2.6, 0.12, 0.7, 0x5a6b85, { x: -4.6, y: 0.52, z: 5.2, roughness: 0.55 });
    const benchLegL = box(0.1, 0.46, 0.6, 0x44516a, { x: -5.6, y: 0.23, z: 5.2 });
    const benchLegR = box(0.1, 0.46, 0.6, 0x44516a, { x: -3.6, y: 0.23, z: 5.2 });
    bench.castShadow = true;
    this.scene.add(bench, benchLegL, benchLegR);

    for (const sx of [-1, 1]) {
      const plinth = box(0.7, 1.15, 0.7, COLORS.plasterSide, { x: sx * 4.4, y: 0.575, z: 2.2 });
      plinth.castShadow = plinth.receiveShadow = true;
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.26, 0.36, 24),
        new THREE.MeshStandardMaterial({ color: 0xb3562f, roughness: 0.7 }),
      );
      pot.position.set(sx * 4.4, 1.33, 2.2);
      pot.castShadow = true;
      const plant = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.34, 1),
        new THREE.MeshStandardMaterial({ color: 0x4a7a54, roughness: 0.9 }),
      );
      plant.position.set(sx * 4.4, 1.78, 2.2);
      plant.castShadow = true;
      this.scene.add(plinth, pot, plant);
    }

    // lighting: soft sky + cool sun from the entrance side
    const hemi = new THREE.HemisphereLight(0xf4f8ff, 0xc3ccd8, 0.95);
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
    sun.position.set(5, 9, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -9;
    sun.shadow.camera.right = 9;
    sun.shadow.camera.top = 10;
    sun.shadow.camera.bottom = -2;
    sun.shadow.camera.far = 40;
    sun.shadow.bias = -0.0004;
    this.scene.add(hemi, sun);
  }

  /* ---------------------------------------------------------------- */

  private tick = (timestamp?: number) => {
    if (this.disposed || this.reducedMotion) return;
    this.timer.update(timestamp);
    const t = this.timer.getElapsed();

    this.eased.x += (this.pointer.x - this.eased.x) * 0.045;
    this.eased.y += (this.pointer.y - this.eased.y) * 0.045;

    if (!this.opening) {
      this.camera.position.x = this.eased.x * 0.55;
      this.camera.position.y = 1.85 + Math.sin(t * 0.55) * 0.03 - this.eased.y * 0.2;
      this.camera.lookAt(0, 2.35, 0);
      this.researcher.idle(t);
    }

    // ink dust — slow drift, one draw call, 240 points
    const pos = this.dust.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < this.dustPhase.length; i++) {
      const p = this.dustPhase[i];
      arr[i * 3] = this.dustBase[i * 3] + Math.sin(t * 0.24 + p) * 0.22;
      arr[i * 3 + 1] = this.dustBase[i * 3 + 1] + Math.sin(t * 0.4 + p * 1.7) * 0.16;
      arr[i * 3 + 2] = this.dustBase[i * 3 + 2] + Math.cos(t * 0.18 + p) * 0.18;
    }
    pos.needsUpdate = true;

    this.renderFrame();
    this.rafId = requestAnimationFrame(this.tick);
  };

  private renderFrame() {
    this.renderer.render(this.scene, this.camera);
  }

  setPointer(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;
  }

  setReducedMotion(reduced: boolean) {
    if (this.disposed || this.reducedMotion === reduced) return;
    this.reducedMotion = reduced;
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;

    if (reduced) {
      // Terminer immédiatement une ouverture en cours évite un écran bloqué.
      this.openTimeline?.progress(1);
      if (!this.disposed) this.renderFrame();
    } else if (!this.opening) {
      this.timer.reset();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  /**
   * The researcher walks to the doors, takes the handle, pushes them open
   * and steps through; the camera follows him over the threshold.
   * `onProgress(0..1)` lets the caller fade to white; `onDone` fires once through.
   */
  open(onProgress: (v: number) => void, onDone: () => void) {
    if (this.opening || this.disposed) return;
    this.opening = true;

    if (this.reducedMotion) {
      onProgress(1);
      onDone();
      return;
    }
    if (!this.rafId) this.rafId = requestAnimationFrame(this.tick);

    const cam = this.camera;
    const figure = this.researcher.group;

    this.openTimeline = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onUpdate: () => {
        if (this.disposed) return;
        cam.lookAt(0, 2.0, -2);
        onProgress(THREE.MathUtils.clamp((cam.position.z - 1.6) / 3.2, 0, 1));
      },
      onComplete: () => {
        if (!this.disposed) onDone();
      },
    });

    const tl = this.openTimeline;

    // 1 — he walks to the doors
    tl.to(figure.position, { z: 1.35, duration: 1.05, ease: 'power1.inOut' }, 0);
    tl.to(figure.rotation, { x: -0.05, duration: 1.05 }, 0);
    tl.to(cam.position, { z: 8.2, duration: 1.6 }, 0);

    // 2 — his hand finds the copper handle
    this.researcher.reach(tl, 0.9);
    if (this.handleRight) {
      tl.to(this.handleRight.rotation, { z: 0.55, duration: 0.16, yoyo: true, repeat: 1 }, 1.62);
    }

    // 3 — the push: the doors swing, the light floods in
    tl.to(this.doorLeft.rotation, { y: 1.58, duration: 2.1 }, 1.75);
    tl.to(this.doorRight.rotation, { y: -1.58, duration: 2.1 }, 1.75);
    tl.to(this.innerLight, { intensity: 60, duration: 2.3 }, 1.8);
    tl.to(figure.position, { z: 0.55, duration: 0.9 }, 1.8);
    this.researcher.pushAndLower(tl, 1.85);

    // 4 — he steps through; the camera follows over the threshold
    tl.to(figure.position, { z: -2.6, duration: 1.5, ease: 'power1.in' }, 2.85);
    tl.to(figure.rotation, { x: 0, duration: 0.6 }, 2.85);
    tl.to(cam.position, { y: 1.78, duration: 2.4 }, 1.5);
    tl.to(cam.position, { z: -3.4, duration: 2.1, ease: 'power2.in' }, 2.15);
    tl.to(this.scene.fog, { far: 60, duration: 1.4 }, 2.3);
  }

  resize() {
    if (this.disposed) return;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(h, 1);
    this.camera.updateProjectionMatrix();
    if (this.reducedMotion) this.renderFrame();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.openTimeline?.kill();
    this.openTimeline = null;
    this.timer.dispose();
    this.dust.geometry.dispose();
    (this.dust.material as THREE.Material).dispose();
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const m = obj.material;
        for (const mat of Array.isArray(m) ? m : [m]) mat.dispose();
      }
    });
    this.renderer.dispose();
  }
}
