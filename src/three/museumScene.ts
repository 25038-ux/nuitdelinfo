import * as THREE from 'three';
import { Researcher, box } from './doorScene';

/**
 * MuseumScene — the whole museum as one continuous 3D space.
 *
 * Past the blue doors: a grand hall, then three wings on one axis —
 * the Aile des Souvenirs (2006–2025), the Rotonde du Présent (2026,
 * ember) and the Aile des Horizons (2026–2046) — ending under the
 * sunrise oculus. The researcher walks ahead of the camera and leads
 * the visit; the camera rides a Catmull-Rom rail driven by scroll.
 * Every era is a physical space; every milestone a real object on a
 * pedestal. One hemisphere light, no shadow maps, one dust cloud:
 * the whole scene stays under ~120 draw calls.
 */

const PALETTE = {
  bg: 0xeff3f8,
  plaster: 0xe9edf3,
  pilaster: 0xd9e0ea,
  copper: 0xb3562f,
  blueInk: 0x16294f,
  blue: 0x1f4fd8,
  steel: 0x8fa3bd,
  gold: 0xd9a441,
  ember: 0xd14a1f,
  pedestal: 0xf4f7fb,
  skylight: 0xfdfefe,
};

/** wall / floor per wing — one sky, three hours */
const WING_STYLE = [
  { wall: 0xe6e9ee, floor: 0xa9b2bf }, // souvenirs — morning grey
  { wall: 0xf3f6fa, floor: 0xb8c1cd }, // présent — full daylight
  { wall: 0xdfe8f4, floor: 0x9dafc9 }, // horizons — sky blue
];

const HALL = { z0: 2, z1: -13 };
const WING1 = { z0: -13, z1: -38 };
const ROTONDE = { z0: -38, z1: -50 };
const WING3 = { z0: -50, z1: -78 };
const FINALE_Z = -84;

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

function std(color: number, roughness = 0.7, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export class MuseumScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private rail: THREE.CatmullRomCurve3;
  private researcher = new Researcher();
  // buildDust() initialises all three fields before any runtime method runs.
  private dust!: THREE.Points;
  private dustBase!: Float32Array;
  private dustPhase!: Float32Array;
  private target = 0;
  private progress = 0;
  private lastFigP = 0;
  private pointer = { x: 0, y: 0 };
  private eased = { x: 0, y: 0 };
  private rafId = 0;
  private timer = new THREE.Timer();
  private reducedMotion: boolean;
  private disposed = false;
  private canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement, opts: { reducedMotion?: boolean } = {}) {
    this.canvas = canvas;
    this.reducedMotion = opts.reducedMotion ?? false;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene.background = new THREE.Color(PALETTE.bg);
    this.scene.fog = new THREE.Fog(PALETTE.bg, 16, 52);

    this.camera = new THREE.PerspectiveCamera(46, 1, 0.1, 120);

    this.buildHall();
    this.buildWing(WING1, WING_STYLE[0], 5);
    this.buildRotonde();
    this.buildWing(WING3, WING_STYLE[2], 5);
    this.buildFinale();
    this.buildExhibits();
    this.buildDust();

    // the camera rail — one slow dolly through the whole museum
    this.rail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.75, 3.5),
      new THREE.Vector3(0, 1.78, -4),
      new THREE.Vector3(1.5, 1.8, -10),
      new THREE.Vector3(-1.7, 1.8, -15.5),
      new THREE.Vector3(1.7, 1.8, -21.5),
      new THREE.Vector3(-1.7, 1.8, -27.5),
      new THREE.Vector3(1.5, 1.8, -33.5),
      new THREE.Vector3(0, 1.9, -38.5),
      new THREE.Vector3(2.4, 2.0, -44),
      new THREE.Vector3(0, 1.9, -49.5),
      new THREE.Vector3(1.7, 1.85, -55.5),
      new THREE.Vector3(-1.7, 1.85, -61.5),
      new THREE.Vector3(1.7, 1.85, -67.5),
      new THREE.Vector3(0, 1.9, -74),
      new THREE.Vector3(0, 2.05, -82),
    ]);

    // the researcher waits in the hall, ready to lead
    this.researcher.group.position.set(0.45, 0, -2.5);
    this.scene.add(this.researcher.group);

    // lighting — skylight ambience + one cool sun, no shadow maps
    const hemi = new THREE.HemisphereLight(0xf6faff, 0xbfc9d8, 1.05);
    const sun = new THREE.DirectionalLight(0xfff2dc, 1.6);
    sun.position.set(6, 12, 6);
    const warm = new THREE.PointLight(0xffd9a0, 30, 40, 1.6);
    warm.position.set(0, 4, FINALE_Z - 4);
    this.scene.add(hemi, sun, warm);

    this.setProgress(0);
    this.resize();
    this.renderFrame();
    if (!this.reducedMotion) this.rafId = requestAnimationFrame(this.tick);
  }

  /* ---------------- architecture ---------------- */

  private buildHall() {
    const len = HALL.z0 - HALL.z1;
    const zc = (HALL.z0 + HALL.z1) / 2;
    // bright stone floor
    this.scene.add(box(11, 0.2, len + 4, 0xc3ccd8, { y: -0.1, z: zc, roughness: 0.3, metalness: 0.05 }));
    // high plaster walls + pilasters
    for (const sx of [-1, 1]) {
      this.scene.add(box(0.3, 6, len, PALETTE.plaster, { x: sx * 5.4, y: 3, z: zc }));
      for (let z = HALL.z1 + 2; z < HALL.z0 - 1; z += 3.4) {
        this.scene.add(box(0.18, 6, 0.6, PALETTE.pilaster, { x: sx * 5.2, y: 3, z }));
      }
    }
    // verrière skylight strips
    this.scene.add(
      mesh(
        new THREE.BoxGeometry(1.6, 0.06, len),
        new THREE.MeshBasicMaterial({ color: PALETTE.skylight }),
        -1.2, 6, zc,
      ),
      mesh(new THREE.BoxGeometry(1.6, 0.06, len), new THREE.MeshBasicMaterial({ color: PALETTE.skylight }), 1.2, 6, zc),
    );
    // a bench and two plants — the hall breathes
    this.scene.add(box(2.6, 0.12, 0.7, 0x5a6b85, { x: -3.4, y: 0.52, z: -6, roughness: 0.55 }));
    this.scene.add(box(0.1, 0.46, 0.6, 0x44516a, { x: -4.2, y: 0.23, z: -6 }));
    this.scene.add(box(0.1, 0.46, 0.6, 0x44516a, { x: -2.6, y: 0.23, z: -6 }));
    for (const sx of [-1, 1]) {
      this.scene.add(box(0.7, 1.1, 0.7, PALETTE.pilaster, { x: sx * 3.6, y: 0.55, z: -3 }));
      this.scene.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.36, 20), std(PALETTE.copper, 0.7), sx * 3.6, 1.28, -3));
      this.scene.add(mesh(new THREE.IcosahedronGeometry(0.34, 1), std(0x4a7a54, 0.9), sx * 3.6, 1.72, -3));
    }
  }

  private buildWing(w: { z0: number; z1: number }, style: { wall: number; floor: number }, height: number) {
    const len = w.z0 - w.z1;
    const zc = (w.z0 + w.z1) / 2;
    this.scene.add(box(11, 0.2, len + 1.2, style.floor, { y: -0.1, z: zc, roughness: 0.42 }));
    for (const sx of [-1, 1]) {
      this.scene.add(box(0.3, height, len, style.wall, { x: sx * 5.4, y: height / 2, z: zc }));
      for (let z = w.z1 + 2.5; z < w.z0 - 1; z += 5) {
        this.scene.add(box(0.16, height, 0.55, PALETTE.pilaster, { x: sx * 5.2, y: height / 2, z }));
      }
    }
    this.scene.add(
      mesh(new THREE.BoxGeometry(1.5, 0.06, len), new THREE.MeshBasicMaterial({ color: PALETTE.skylight }), 0, height, zc),
    );
    // portal at the wing entrance — blue-ink arch frame
    this.scene.add(box(0.55, 4.6, 0.55, PALETTE.blueInk, { x: -2.15, y: 2.3, z: w.z0 + 0.2, roughness: 0.5 }));
    this.scene.add(box(0.55, 4.6, 0.55, PALETTE.blueInk, { x: 2.15, y: 2.3, z: w.z0 + 0.2, roughness: 0.5 }));
    this.scene.add(box(4.85, 0.55, 0.55, PALETTE.blueInk, { y: 4.85, z: w.z0 + 0.2, roughness: 0.5 }));
  }

  private buildRotonde() {
    const zc = (ROTONDE.z0 + ROTONDE.z1) / 2;
    const r = 7;
    // circular floor
    this.scene.add(mesh(new THREE.CylinderGeometry(r, r, 0.2, 48), std(WING_STYLE[1].floor, 0.38), 0, -0.1, zc));
    // ring of columns
    const colMat = std(WING_STYLE[1].wall, 0.8);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      // leave the axis open — entrance and exit
      if (Math.abs(Math.sin(a)) < 0.28) continue;
      this.scene.add(mesh(new THREE.CylinderGeometry(0.28, 0.32, 5.4, 16), colMat, Math.cos(a) * r, 2.7, zc + Math.sin(a) * r));
    }
    // ember ring in the floor — the present moment, marked once
    this.scene.add(
      mesh(
        new THREE.TorusGeometry(2.1, 0.045, 10, 64),
        std(PALETTE.ember, 0.5, 0.4),
        0, 0.02, zc,
      ),
    );
    this.scene.children[this.scene.children.length - 1].rotation.x = Math.PI / 2;
  }

  private buildFinale() {
    // the sunrise oculus — a warm disc of morning over the last room
    this.scene.add(box(11, 0.2, 14, 0xcfd9e6, { y: -0.1, z: FINALE_Z - 3, roughness: 0.35 }));
    for (const sx of [-1, 1]) {
      this.scene.add(box(0.3, 6, 14, 0xe4ebf5, { x: sx * 5.4, y: 3, z: FINALE_Z - 3 }));
    }
    this.scene.add(box(11.4, 6, 0.3, 0xe4ebf5, { y: 3, z: FINALE_Z - 10 }));
    const sunDisc = mesh(
      new THREE.CircleGeometry(2.6, 48),
      new THREE.MeshBasicMaterial({ color: 0xffe3b3 }),
      0, 3.4, FINALE_Z - 9.8,
    );
    this.scene.add(sunDisc);
    const ring = mesh(new THREE.TorusGeometry(2.7, 0.07, 12, 64), std(PALETTE.copper, 0.35, 0.85), 0, 3.4, FINALE_Z - 9.75);
    this.scene.add(ring);
  }

  /* ---------------- exhibits ---------------- */

  private pedestal(x: number, z: number) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.add(box(0.78, 1.02, 0.78, PALETTE.pedestal, { y: 0.51, roughness: 0.6 }));
    g.add(box(0.86, 0.06, 0.86, PALETTE.pilaster, { y: 1.05, roughness: 0.6 }));
    // grounding shadow disc
    const disc = mesh(
      new THREE.CircleGeometry(0.72, 28),
      new THREE.MeshBasicMaterial({ color: 0x1a2438, transparent: true, opacity: 0.16 }),
      0, 0.012, 0,
    );
    disc.rotation.x = -Math.PI / 2;
    g.add(disc);
    this.scene.add(g);
    return g;
  }

  private buildExhibits() {
    /* — Aile des Souvenirs — */
    // 2008 · the LHC ring
    const lhc = this.pedestal(-2.8, -17);
    const ring = mesh(new THREE.TorusGeometry(0.42, 0.09, 14, 48), std(PALETTE.steel, 0.3, 0.85), 0, 1.65, 0);
    ring.rotation.x = 0.5;
    const beam = mesh(new THREE.TorusGeometry(0.42, 0.02, 8, 48), new THREE.MeshBasicMaterial({ color: 0x9fc4ff }), 0, 1.65, 0);
    beam.rotation.x = 0.5;
    lhc.add(ring, beam);

    // 2012 · CRISPR — a DNA helix
    const dna = this.pedestal(2.8, -23);
    const matA = std(PALETTE.blue, 0.45);
    const matB = std(0x7fa8e8, 0.45);
    for (let i = 0; i < 12; i++) {
      const a = i * 0.55;
      dna.add(mesh(new THREE.SphereGeometry(0.055, 10, 8), matA, Math.cos(a) * 0.26, 1.2 + i * 0.09, Math.sin(a) * 0.26));
      dna.add(mesh(new THREE.SphereGeometry(0.055, 10, 8), matB, Math.cos(a + Math.PI) * 0.26, 1.2 + i * 0.09, Math.sin(a + Math.PI) * 0.26));
      if (i % 3 === 0) {
        const rung = mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 6), std(0xb9c9e2, 0.5), 0, 1.2 + i * 0.09, 0);
        rung.rotation.z = Math.PI / 2;
        rung.rotation.y = -a;
        dna.add(rung);
      }
    }

    // 2021 · the Webb mirrors
    const webb = this.pedestal(2.8, -35);
    const gold = std(PALETTE.gold, 0.32, 0.55);
    const hexOffsets: [number, number][] = [[0, 0.34], [-0.3, 0.17], [0.3, 0.17], [-0.3, -0.17], [0.3, -0.17], [0, -0.34]];
    const mirror = new THREE.Group();
    for (const [hx, hy] of hexOffsets) {
      mirror.add(mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 6), gold, hx, hy, 0));
    }
    mirror.rotation.x = -0.5;
    mirror.position.y = 1.7;
    webb.add(mirror, box(0.06, 0.65, 0.06, PALETTE.steel, { y: 1.35, roughness: 0.4, metalness: 0.7 }));

    // 2020 · the mRNA vial under glass
    const vial = this.pedestal(-2.8, -29);
    vial.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 18), new THREE.MeshStandardMaterial({ color: 0xcfe0f2, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.55 }), 0, 1.28, 0));
    vial.add(mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.07, 18), std(PALETTE.copper, 0.35, 0.85), 0, 1.45, 0));
    vial.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 18), new THREE.MeshBasicMaterial({ color: 0x9fc4ff }), 0, 1.2, 0));

    /* — Rotonde du Présent — */
    // 2026 · the night's terminal, still warm — the ember heart of the museum
    const term = this.pedestal(0, -44);
    term.add(box(0.34, 0.5, 0.3, PALETTE.blueInk, { y: 1.3, roughness: 0.5 }));
    const screen = mesh(
      new THREE.PlaneGeometry(0.9, 0.55),
      new THREE.MeshBasicMaterial({ color: PALETTE.ember }),
      0, 1.85, 0,
    );
    screen.rotation.x = -0.12;
    term.add(screen);
    term.add(box(1.0, 0.06, 0.4, PALETTE.blueInk, { y: 1.52, z: 0.1, roughness: 0.5 }));

    /* — Aile des Horizons — */
    // 2032 · the fusion core
    const fus = this.pedestal(-2.8, -56);
    const torus = mesh(new THREE.TorusGeometry(0.4, 0.13, 14, 40), std(0x3a4763, 0.35, 0.8), 0, 1.65, 0);
    torus.rotation.x = Math.PI / 2.4;
    fus.add(torus, mesh(new THREE.SphereGeometry(0.2, 20, 16), new THREE.MeshBasicMaterial({ color: 0xffa25c }), 0, 1.65, 0));

    // 2034 · the coral that came back
    const coral = this.pedestal(2.8, -62);
    coral.add(box(0.5, 0.16, 0.5, 0x8b93a5, { y: 1.16, roughness: 0.8 }));
    const pink = std(0xd96a70, 0.6);
    const branches: [number, number, number, number][] = [[0, 0.3, 0.3, 0], [-0.14, 0.24, -0.35, 0.3], [0.15, 0.26, 0.4, -0.25], [0.05, 0.2, 0.1, 0.5], [-0.06, 0.22, -0.15, -0.45]];
    for (const [bx, h, rz, rx] of branches) {
      const b = mesh(new THREE.CylinderGeometry(0.03, 0.045, h, 8), pink, bx, 1.24 + h / 2, 0);
      b.rotation.set(rx, 0, rz);
      coral.add(b);
      coral.add(mesh(new THREE.SphereGeometry(0.045, 10, 8), std(0xe88a90, 0.6), bx + rz * -h * 0.8, 1.26 + h, rx * h * 0.4));
    }

    // 2036 · the moon village
    const moon = this.pedestal(-2.8, -68);
    moon.add(mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.08, 28), std(0x9aa3b5, 0.85), 0, 1.12, 0));
    const dome = mesh(new THREE.SphereGeometry(0.3, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xe8eef7, roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.85 }), -0.1, 1.16, 0);
    moon.add(dome);
    moon.add(mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.3, 10), std(0xc3ccd8, 0.5), 0.22, 1.3, 0.14));
    moon.add(mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), 0.22, 1.48, 0.14));

    // 2041 · the sponge city
    const city = this.pedestal(2.8, -74);
    const towers: [number, number, number][] = [[-0.2, 0.5, -0.15], [0.12, 0.72, 0], [0.28, 0.38, 0.2], [-0.05, 0.3, 0.25], [0.0, 0.62, -0.3]];
    for (const [tx, th, tz] of towers) {
      city.add(box(0.16, th, 0.16, 0xdde5ef, { x: tx, y: 1.08 + th / 2, z: tz, roughness: 0.6 }));
      city.add(box(0.17, 0.03, 0.17, 0x4a7a54, { x: tx, y: 1.09 + th, z: tz, roughness: 0.8 }));
    }
  }

  /* ---------------- dust ---------------- */

  private buildDust() {
    const COUNT = 380;
    this.dustBase = new Float32Array(COUNT * 3);
    this.dustPhase = new Float32Array(COUNT);
    const positions = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const x = (Math.random() - 0.5) * 8;
      const y = 0.2 + Math.random() * 4.4;
      const z = 2 - Math.random() * 86;
      this.dustBase.set([x, y, z], i * 3);
      this.dustPhase[i] = Math.random() * Math.PI * 2;
      positions.set([x, y, z], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.dust = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0x101a2c, size: 0.025, transparent: true, opacity: 0.3, sizeAttenuation: true, depthWrite: false }),
    );
    this.scene.add(this.dust);
  }

  /* ---------------- runtime ---------------- */

  /** Scroll-driven visit: p in [0,1] maps to the whole rail. */
  setProgress(p: number) {
    this.target = THREE.MathUtils.clamp(p, 0, 1);
    if (this.reducedMotion) {
      this.progress = this.target;
      this.place();
      this.renderFrame();
    }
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
      this.progress = this.target;
      this.place();
      this.renderFrame();
    } else {
      this.timer.reset();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private place() {
    const p = THREE.MathUtils.clamp(this.progress, 0, 1);
    const pos = this.rail.getPointAt(p);
    const ahead = this.rail.getPointAt(Math.min(1, p + 0.03));
    this.camera.position.set(pos.x + this.eased.x * 0.18, pos.y - this.eased.y * 0.1, pos.z);
    this.camera.lookAt(ahead.x, ahead.y - 0.12, ahead.z);

    // the researcher leads, a few metres ahead on the right side —
    // and steps politely aside under the sunrise at the end of the visit
    const figP = Math.min(0.995, p * 1.01 + 0.045);
    const fp = this.rail.getPointAt(figP);
    const aside = THREE.MathUtils.smoothstep(p, 0.9, 0.985);
    this.researcher.group.position.x = fp.x + 0.42 + aside * 1.3;
    this.researcher.group.position.z = fp.z - aside * 0.6;
    return figP;
  }

  private tick = (timestamp?: number) => {
    if (this.disposed || this.reducedMotion) return;
    this.timer.update(timestamp);
    const t = this.timer.getElapsed();

    // buttery easing toward the scroll target — the smoothness budget lives here
    this.progress += (this.target - this.progress) * 0.075;
    this.eased.x += (this.pointer.x - this.eased.x) * 0.05;
    this.eased.y += (this.pointer.y - this.eased.y) * 0.05;

    const figP = this.place();

    // walk when moving, breathe when standing
    const moving = Math.min(1, Math.abs(figP - this.lastFigP) * 900);
    this.lastFigP = figP;
    if (moving > 0.02) this.researcher.walk(t, moving);
    else this.researcher.idle(t);

    // ink dust drift
    const posAttr = this.dust.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    for (let i = 0; i < this.dustPhase.length; i++) {
      const ph = this.dustPhase[i];
      arr[i * 3] = this.dustBase[i * 3] + Math.sin(t * 0.22 + ph) * 0.25;
      arr[i * 3 + 1] = this.dustBase[i * 3 + 1] + Math.sin(t * 0.36 + ph * 1.7) * 0.18;
    }
    posAttr.needsUpdate = true;

    this.renderFrame();
    this.rafId = requestAnimationFrame(this.tick);
  };

  private renderFrame() {
    this.renderer.render(this.scene, this.camera);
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
