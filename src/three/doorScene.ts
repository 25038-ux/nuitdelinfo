import * as THREE from 'three';
import { gsap } from 'gsap';

/**
 * DoorScene — the museum's front door.
 * A sunlit atrium in real-world materials (travertine floor, plaster walls,
 * brass, deep green lacquered doors). The visitor is the researcher:
 * opening the doors floods the hall with warm light and the camera glides in.
 *
 * Deliberately light-weight: ~20 meshes, one shadow-casting light, no
 * particles, no post-processing.
 */

const COLORS = {
  plaster: 0xefe8d9,
  plasterSide: 0xe6ddc9,
  floor: 0xdcd4bf,
  brass: 0xa8813c,
  doorGreen: 0x1d4a38,
  doorGreenDark: 0x163a2c,
  warmLight: 0xffe9bf,
  bg: 0xf3eee1,
};

function box(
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

export class DoorScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private doorLeft = new THREE.Group();
  private doorRight = new THREE.Group();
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
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene.background = new THREE.Color(COLORS.bg);
    this.scene.fog = new THREE.Fog(COLORS.bg, 14, 34);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    this.camera.position.set(0, 1.7, 9.2);
    this.camera.lookAt(0, 2.1, 0);

    this.buildAtrium();

    // Light that floods in from the museum — off until the doors open
    this.innerLight = new THREE.PointLight(COLORS.warmLight, 0, 26, 1.8);
    this.innerLight.position.set(0, 2.6, -2.4);
    this.scene.add(this.innerLight);

    // Glowing interior seen through the gap
    this.innerGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 5.4),
      new THREE.MeshBasicMaterial({ color: 0xfff3d6 }),
    );
    this.innerGlow.position.set(0, 2.55, -2.8);
    this.scene.add(this.innerGlow);

    this.resize();
    this.renderFrame();
    if (!this.reducedMotion) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  /* ---------------------------------------------------------------- */

  private buildAtrium() {
    // Floor — travertine
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 40),
      new THREE.MeshStandardMaterial({ color: COLORS.floor, roughness: 0.32, metalness: 0.06 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Main wall with a doorway (3.6w × 4.3h opening)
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

    // Side walls receding into shadow
    const sideL = box(0.4, H, 30, COLORS.plasterSide, { x: -W / 2, y: H / 2, z: 8 });
    const sideR = box(0.4, H, 30, COLORS.plasterSide, { x: W / 2, y: H / 2, z: 8 });
    sideL.receiveShadow = sideR.receiveShadow = true;
    this.scene.add(sideL, sideR);

    // Brass door frame
    const trim = 0.12;
    const frameTop = box(openW + trim * 2, trim, 0.5, COLORS.brass, { y: openH + trim / 2, metalness: 0.85, roughness: 0.32 });
    const frameL = box(trim, openH, 0.5, COLORS.brass, { x: -(openW / 2 + trim / 2), y: openH / 2, metalness: 0.85, roughness: 0.32 });
    const frameR = box(trim, openH, 0.5, COLORS.brass, { x: openW / 2 + trim / 2, y: openH / 2, metalness: 0.85, roughness: 0.32 });
    this.scene.add(frameTop, frameL, frameR);

    // Pediment + brass medallion
    const pediment = box(openW + 1.4, 0.34, 0.6, COLORS.plasterSide, { y: openH + 0.62, z: 0.05 });
    pediment.castShadow = true;
    const medallion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.07, 48),
      new THREE.MeshStandardMaterial({ color: COLORS.brass, metalness: 0.9, roughness: 0.28 }),
    );
    medallion.rotation.x = Math.PI / 2;
    medallion.position.set(0, openH + 1.35, 0.22);
    this.scene.add(pediment, medallion);

    // The two doors, hinged at the sides
    const doorW = openW / 2 - 0.03;
    const doorH = openH - 0.05;
    const makeDoor = (side: 1 | -1) => {
      const hinge = new THREE.Group();
      hinge.position.set((side * openW) / 2, 0, 0.12);

      const panel = box(doorW, doorH, 0.07, COLORS.doorGreen, {
        x: -side * doorW * 0.5,
        y: doorH / 2 + 0.02,
        roughness: 0.38,
        metalness: 0.08,
      });
      panel.castShadow = true;

      // brass inlays + mid rail
      const inlay1 = box(0.035, doorH - 0.5, 0.02, COLORS.brass, { x: -side * doorW * 0.28, y: doorH / 2 + 0.02, z: 0.05, metalness: 0.85, roughness: 0.3 });
      const inlay2 = box(0.035, doorH - 0.5, 0.02, COLORS.brass, { x: -side * doorW * 0.72, y: doorH / 2 + 0.02, z: 0.05, metalness: 0.85, roughness: 0.3 });
      const rail = box(doorW - 0.24, 0.05, 0.02, COLORS.brass, { x: -side * doorW * 0.5, y: doorH * 0.62, z: 0.05, metalness: 0.85, roughness: 0.3 });

      // round brass handle near the center gap
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.085, 0.02, 16, 40),
        new THREE.MeshStandardMaterial({ color: COLORS.brass, metalness: 0.9, roughness: 0.25 }),
      );
      handle.position.set(-side * (doorW - 0.22), 1.62, 0.1);

      hinge.add(panel, inlay1, inlay2, rail, handle);
      return hinge;
    };
    this.doorLeft = makeDoor(-1);
    this.doorRight = makeDoor(1);
    this.scene.add(this.doorLeft, this.doorRight);

    // A quiet bench and two plinths — real museum furniture
    const bench = box(2.6, 0.12, 0.7, 0x8a6b48, { x: -4.6, y: 0.52, z: 5.2, roughness: 0.55 });
    const benchLegL = box(0.1, 0.46, 0.6, 0x6d5439, { x: -5.6, y: 0.23, z: 5.2 });
    const benchLegR = box(0.1, 0.46, 0.6, 0x6d5439, { x: -3.6, y: 0.23, z: 5.2 });
    bench.castShadow = true;
    this.scene.add(bench, benchLegL, benchLegR);

    for (const sx of [-1, 1]) {
      const plinth = box(0.7, 1.15, 0.7, COLORS.plasterSide, { x: sx * 4.4, y: 0.575, z: 2.2 });
      plinth.castShadow = plinth.receiveShadow = true;
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.26, 0.36, 24),
        new THREE.MeshStandardMaterial({ color: 0xb06a45, roughness: 0.7 }),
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

    // Lighting: soft sky + warm sun from the entrance side
    const hemi = new THREE.HemisphereLight(0xfffaf0, 0xcfc3a8, 0.95);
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
      this.camera.position.y = 1.7 + Math.sin(t * 0.55) * 0.03 - this.eased.y * 0.2;
      this.camera.lookAt(0, 2.1, 0);
    }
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
   * Open the doors and glide inside. `onProgress(0..1)` lets the caller fade
   * to white at the threshold; `onDone` fires once the camera is through.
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

    this.openTimeline
      .to(this.doorLeft.rotation, { y: 1.62, duration: 2.1 }, 0)
      .to(this.doorRight.rotation, { y: -1.62, duration: 2.1 }, 0)
      .to(this.innerLight, { intensity: 60, duration: 2.3 }, 0.25)
      .to(cam.position, { z: 5.4, duration: 1.6 }, 0.35)
      .to(cam.position, { y: 1.78, duration: 2.4 }, 0.35)
      .to(cam.position, { z: -3.4, duration: 1.9, ease: 'power2.in' }, 1.75)
      .to(this.scene.fog, { far: 60, duration: 1.4 }, 1.9);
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
