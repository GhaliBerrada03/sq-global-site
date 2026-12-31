import * as THREE from "three";

/**
 * Hero diorama: a contemporary villa assembling itself on a floating plinth,
 * one service line after the other, so the scene reads as the company's offer:
 *
 *   3D plan → earthworks (excavator) → foundations → structure, two levels
 *   (scaffolding, workers, tower crane) → technical installations (HVAC,
 *   solar, plumbing, electrical risers, kitchen extraction) → interior fit-out
 *   and kitchen → swimming pool → gardens → furniture & styling → delivered.
 *
 * The villa is deliberately unlike the case-study villa further down the page
 * (build/villaScene.ts, a closed flat-roofed cube with a pergola): here a
 * glazed ground floor you can see into, a cantilevered wood-clad bedroom wing
 * and a roof terrace. When the shell is done the crane comes down and every
 * room is furnished. Primitives only (no models, no textures) so it stays
 * light. It builds once and stays on the finished villa (a button replays it);
 * visitors can drag to turn it.
 */

export type SiteStage =
  | "plan"
  | "earthworks"
  | "foundations"
  | "structure"
  | "technical"
  | "fitout"
  | "pool"
  | "garden"
  | "furnish"
  | "delivered";
export type SiteProgress = { stage: SiteStage; floor: number; ratio: number };

export type SiteScene = {
  setPointer: (x: number, y: number) => void;
  setDark: (dark: boolean) => void;
  /** Drag: turn the model (radians) and tilt the view (radians, clamped). */
  rotateBy: (radians: number, tilt?: number) => void;
  /** Buttons: a smooth turn of roughly this many radians. */
  nudge: (radians: number) => void;
  /** Buttons: zoom in (> 1) or out (< 1). */
  zoomBy: (factor: number) => void;
  /** Back to the default view. */
  resetView: () => void;
  /** Build the villa again from the bare plot. */
  replay: () => void;
  /** End of a drag: the model keeps a little momentum. */
  release: () => void;
  start: () => void;
  stop: () => void;
  resize: () => void;
  dispose: () => void;
};

type Mode = "rise" | "drop" | "pop" | "spread";
type Part = { obj: THREE.Object3D; from: number; to: number; mode: Mode; baseY: number; sign: number; out?: number };
/** Where a worker stands: x, z, walking axis (0 = x, 1 = z), walking amplitude, optional own height. */
type Spot = [number, number, 0 | 1, number, number?];

const BASE_Y = 0.4;
const H1 = 1.9; // ground floor height
const H2 = 1.7; // upper floor height
const SLAB = 0.2;
const UP_Y = BASE_Y + H1 + SLAB; // upper floor level
const ROOF_Y = UP_Y + H2 + 0.22; // top of the roof slab
const LEVEL_TOPS = [BASE_Y, UP_Y, ROOF_Y];

// Build timeline, in "progress" units.
const PLAN_END = 0.45;
const EARTH_START = 0.4;
const FOUND_START = 1.3;
const FLOOR_START = 1.9;
const LEVELS = 2;
const FLOOR_SPAN = 1.6;
const ROOF_START = FLOOR_START + LEVELS * FLOOR_SPAN;
const FITOUT_START = ROOF_START + 1;
const POOL_START = FITOUT_START + 1;
const GARDEN_START = POOL_START + 1.1;
/** Main line, printed on the site board. */
const SITE_PHONE = "06 61 21 14 20";
const FURNISH_START = GARDEN_START + 1;
const BUILD_END = FURNISH_START + 1.3;

const BUILD_SECONDS = 14;

const PALETTE = {
  light: {
    plinth: 0xe7ddcc, plinthSide: 0xd6c8b0, grid: 0x9c8a6c, gridOpacity: 0.35,
    concrete: 0xb9b3a8, plaster: 0xf5f0e7, glass: 0x7f9cb3, edges: 0x1f1f1f, edgeOpacity: 0.22,
    crane: 0x651c24, lattice: 0x651c24, hemi: 1.15, sun: 2.3,
    plan: 0x651c24, pit: 0x9c8263, earth: 0xae8b60, water: 0x45b3c4, waterGlow: 0.06,
    tile: 0x9ed4dc, grass: 0x8aa463, leaf: 0x5f8045, wood: 0xa57a52, scaffold: 0x6f6250, scaffoldOpacity: 0.75,
    floor: 0xe6dccb, fabric: 0xf1ece3, lamp: 1.4, roomLight: 5,
  },
  dark: {
    plinth: 0x171717, plinthSide: 0x101010, grid: 0xd4b787, gridOpacity: 0.16,
    concrete: 0x8f8a81, plaster: 0xd8d0c2, glass: 0x34506b, edges: 0xd4b787, edgeOpacity: 0.2,
    crane: 0x8f2c38, lattice: 0xd4b787, hemi: 0.75, sun: 1.8,
    plan: 0xd4b787, pit: 0x2b221a, earth: 0x5c4532, water: 0x1f7486, waterGlow: 0.5,
    tile: 0x2d6470, grass: 0x3a5230, leaf: 0x46653a, wood: 0x7a5638, scaffold: 0xd4b787, scaffoldOpacity: 0.45,
    floor: 0x9b9081, fabric: 0xcfc6b6, lamp: 1.8, roomLight: 9,
  },
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function createSiteScene(
  canvas: HTMLCanvasElement,
  options: { dark: boolean; still: boolean; onProgress?: (progress: SiteProgress) => void; onReady?: () => void },
): SiteScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const target = new THREE.Vector3(1.3, 2.7, 0);
  const look = new THREE.Vector3();
  const screenRight = new THREE.Vector3();

  const hemi = new THREE.HemisphereLight(0xf4f1ea, 0x7a6a55, 1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2);
  sun.position.set(-10, 20, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 12, bottom: -8 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const mat = (extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...extra });
  const m = {
    plinth: mat({ roughness: 1 }),
    plinthSide: mat({ roughness: 1 }),
    concrete: mat(),
    plaster: mat({ roughness: 0.9 }),
    glass: mat({ roughness: 0.18, metalness: 0.15 }),
    clearGlass: mat({ color: 0xc4d6e2, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false }),
    crane: mat({ roughness: 0.55 }),
    steel: mat({ color: 0x2b2b2b, roughness: 0.5, metalness: 0.4 }),
    equipment: mat({ color: 0xcfcac1, roughness: 0.6 }),
    solar: mat({ color: 0x1d2a3a, roughness: 0.3, metalness: 0.5 }),
    accent: mat({ color: 0x651c24, roughness: 0.7 }),
    gold: mat({ color: 0xd4b787, roughness: 0.6 }),
    load: mat({ color: 0x9a7b55, roughness: 0.8 }),
    machine: mat({ color: 0xe2a72e, roughness: 0.5 }),
    pit: mat({ roughness: 1 }),
    earth: mat({ roughness: 1, flatShading: true }),
    water: mat({ roughness: 0.08, metalness: 0.1, emissive: new THREE.Color(0x5fe0f0), transparent: true, opacity: 0.92 }),
    tile: mat({ roughness: 0.4 }),
    grass: mat({ roughness: 1 }),
    leaf: mat({ roughness: 0.9, flatShading: true }),
    wood: mat({ roughness: 0.8 }),
    trunk: mat({ color: 0x7b5a3c, roughness: 0.9 }),
    inox: mat({ color: 0xc9ccd0, roughness: 0.3, metalness: 0.75 }),
    floor: mat({ roughness: 0.6 }),
    fabric: mat({ roughness: 1 }),
    lamp: mat({ color: 0xfff3df, emissive: new THREE.Color(0xffd49a), emissiveIntensity: 0 }),
    pipeWater: mat({ color: 0x3f6fa8, roughness: 0.5 }),
    pipeGas: mat({ color: 0xd9a21b, roughness: 0.5 }),
    vest: mat({ color: 0xf07f1f, roughness: 0.7 }),
    skin: mat({ color: 0xc59570, roughness: 0.8 }),
    hat: mat({ color: 0xf6f1e6, roughness: 0.4 }),
  };
  const edgeMat = new THREE.LineBasicMaterial({ transparent: true });
  const latticeMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.9 });
  const gridMat = new THREE.LineBasicMaterial({ transparent: true });
  const planMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.9 });
  const scaffoldMat = new THREE.LineBasicMaterial({ transparent: true });
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff4d3a });
  const sparkMat = new THREE.PointsMaterial({ color: 0xffb347, size: 0.09, transparent: true, depthWrite: false });
  const disposables: { dispose: () => void }[] = [
    ...Object.values(m), edgeMat, latticeMat, gridMat, planMat, scaffoldMat, beaconMat, sparkMat,
  ];

  const parts: Part[] = [];
  const world = new THREE.Group();
  scene.add(world);

  // ---- Geometry helpers ----
  function box(
    w: number, h: number, d: number, material: THREE.Material,
    x: number, y: number, z: number, edges = true,
  ) {
    const geometry = new THREE.BoxGeometry(w, h, d);
    geometry.translate(0, h / 2, 0);
    disposables.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = material !== m.clearGlass;
    mesh.receiveShadow = true;
    if (edges) {
      const edgeGeometry = new THREE.EdgesGeometry(geometry);
      disposables.push(edgeGeometry);
      mesh.add(new THREE.LineSegments(edgeGeometry, edgeMat));
    }
    return mesh;
  }
  function solid(geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) {
    disposables.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
  /** A beam that starts at its pivot and runs along +x (excavator arm). */
  function bar(length: number, thick: number, material: THREE.Material) {
    const geometry = new THREE.BoxGeometry(length, thick, thick);
    geometry.translate(length / 2, 0, 0);
    return solid(geometry, material);
  }
  function lines(points: number[], material: THREE.LineBasicMaterial) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    disposables.push(geometry);
    return new THREE.LineSegments(geometry, material);
  }
  const rect = (x0: number, z0: number, x1: number, z1: number, y: number) => [
    x0, y, z0, x1, y, z0, x1, y, z0, x1, y, z1, x1, y, z1, x0, y, z1, x0, y, z1, x0, y, z0,
  ];
  function add(obj: THREE.Object3D, from: number, to: number, mode: Mode, out?: number) {
    world.add(obj);
    parts.push({ obj, from, to, mode, baseY: obj.position.y, sign: obj.scale.x, out });
    return obj;
  }
  function group(x: number, y: number, z: number, ...children: THREE.Object3D[]) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    children.forEach((child) => g.add(child));
    return g;
  }
  function palm(x: number, z: number, height: number) {
    const g = group(x, 0, z);
    const trunkGeometry = new THREE.CylinderGeometry(0.08, 0.13, height, 6);
    trunkGeometry.translate(0, height / 2, 0);
    g.add(solid(trunkGeometry, m.trunk));
    const leafGeometry = new THREE.BoxGeometry(1.2, 0.03, 0.28);
    leafGeometry.translate(0.6, 0, 0);
    disposables.push(leafGeometry);
    for (let k = 0; k < 7; k++) {
      const leaf = new THREE.Mesh(leafGeometry, m.leaf);
      leaf.castShadow = true;
      leaf.position.y = height;
      leaf.rotation.set(0, (k * Math.PI * 2) / 7, -0.42);
      g.add(leaf);
    }
    return g;
  }
  function shrub(x: number, y: number, z: number, radius: number) {
    const geometry = new THREE.IcosahedronGeometry(radius, 0);
    geometry.translate(0, radius * 0.75, 0);
    return solid(geometry, m.leaf, x, y, z);
  }
  function cylinder(radius: number, height: number, material: THREE.Material, x: number, y: number, z: number, segments = 14) {
    const geometry = new THREE.CylinderGeometry(radius, radius, height, segments);
    geometry.translate(0, height / 2, 0);
    return solid(geometry, material, x, y, z);
  }
  /** A chair (seat + back) facing +z when rotated 0. */
  function chair(x: number, y: number, z: number, rotation: number, material: THREE.Material = m.wood) {
    const c = group(x, y, z, box(0.24, 0.26, 0.24, material, 0, 0, 0, false), box(0.24, 0.3, 0.04, material, 0, 0.26, -0.1, false));
    c.rotation.y = rotation;
    return c;
  }
  function lounger(x: number, y: number, z: number, rotation = 0) {
    const back = box(0.5, 0.05, 0.55, m.plaster, 0, 0.12, -0.6, false);
    back.rotation.x = 0.75;
    const l = group(x, y, z, box(0.5, 0.12, 1.1, m.plaster, 0, 0, 0.1, false), back);
    l.rotation.y = rotation;
    return l;
  }

  // ---- Villa footprint ----
  // Living (glazed): x -3.8…1.6, z -2.6…2.2 · Kitchen: x 1.6…4.6, z -2.6…1.0 (covered patio in front)
  // Upper bedroom wing (cantilevered over the kitchen and patio): x -1.0…4.6, z -2.6…1.2
  // Roof terrace on the ground-floor slab: x -4.0…-1.0
  const LX0 = -3.8, LX1 = 1.6, KX1 = 4.6, Z0 = -2.6, LZ1 = 2.2, KZ1 = 1.0, UX0 = -1.0, UZ1 = 1.2;

  // ---- Plinth: the floating site, always there ----
  world.add(box(13, 0.5, 11, m.plinthSide, 0.5, -0.5, 0, false));
  world.add(box(13.1, 0.02, 11.1, m.plinth, 0.5, -0.02, 0, false));
  const grid = new THREE.GridHelper(11, 22);
  grid.material = gridMat;
  grid.position.set(0.5, 0.005, 0);
  world.add(grid);
  disposables.push(grid.geometry);

  // ---- 1. 3D plan: the whole project drawn on the ground first ----
  const planY = 0.02;
  const planLines = [
    ...rect(-4.1, -3.0, 4.9, 2.6, planY),
    ...rect(LX0, Z0, LX1, LZ1, planY),
    ...rect(LX1, Z0, KX1, KZ1, planY),
    ...rect(UX0, Z0, KX1, UZ1, planY),
  ];
  add(lines(planLines, planMat), 0, PLAN_END, "spread", FOUND_START);
  add(lines([...rect(0.6, 3.55, 5.0, 5.05, planY), ...rect(-2.2, 3.2, 5.4, 5.4, planY)], planMat), 0.1, PLAN_END + 0.1, "spread", POOL_START);

  // ---- 2. Earthworks: the pit, the spoil heap and an excavator ----
  add(box(9.4, 0.03, 6.0, m.pit, 0.4, 0, -0.2, false), EARTH_START + 0.2, FOUND_START - 0.1, "spread", FLOOR_START);
  const heapGeometry = new THREE.ConeGeometry(1.1, 0.95, 9);
  heapGeometry.translate(0, 0.475, 0);
  add(solid(heapGeometry, m.earth, -4.9, 0, -3.9), EARTH_START + 0.3, FOUND_START, "pop", FOUND_START + 0.4);

  const excavator = group(-5.2, 0, 0.6, box(1.7, 0.36, 1.2, m.steel, 0, 0, 0, false));
  const turret = group(0, 0.36, 0, box(1.3, 0.6, 1.0, m.machine, -0.15, 0, 0), box(0.5, 0.45, 0.45, m.glass, 0.1, 0.6, 0.25, false));
  excavator.add(turret);
  const boom = group(0.45, 0.45, -0.15, bar(1.8, 0.16, m.machine));
  turret.add(boom);
  const stick = group(1.8, 0, 0, bar(1.3, 0.12, m.machine), box(0.35, 0.3, 0.45, m.steel, 1.3, -0.15, 0, false));
  boom.add(stick);
  add(excavator, EARTH_START, EARTH_START + 0.25, "pop", FOUND_START + 0.2);

  // ---- 3. Foundations ----
  add(box(9.0, 0.4, 5.6, m.concrete, 0.4, 0, -0.2), FOUND_START, FLOOR_START, "rise");

  // ---- 4. Structure: two levels, columns → walls → slab → glazing, with scaffolding ----
  function scaffold(y: number, height: number, x0: number, x1: number, z0: number, z1: number) {
    const zs = [z0, z0 + (z1 - z0) / 3, z0 + (2 * (z1 - z0)) / 3, z1];
    const points: number[] = [];
    for (const x of [x0, x1]) {
      for (const z of zs) points.push(x, 0, z, x, height, z);
      points.push(x, height, z0, x, height, z1);
    }
    points.push(x1, height * 0.5, z0, x1, height * 0.5, z1);
    for (const z of zs) points.push(x0, height, z, x1, height, z);
    for (let i = 0; i < 3; i++) {
      const [za, zb] = i % 2 ? [zs[i + 1], zs[i]] : [zs[i], zs[i + 1]];
      points.push(x1, 0, za, x1, height, zb);
    }
    return group(0, y, 0, lines(points, scaffoldMat), box(Math.abs(x1 - x0) + 0.1, 0.05, z1 - z0 + 0.2, m.load, (x0 + x1) / 2, 0, (z0 + z1) / 2, false));
  }
  const SX0 = KX1 + 0.42, SX1 = KX1 + 0.9;
  const scaffoldX = (SX0 + SX1) / 2;

  // Level 1: glazed living room + kitchen.
  {
    const b = FLOOR_START;
    const y = BASE_Y;
    [[LX0 + 0.13, Z0 + 0.13], [LX0 + 0.13, LZ1 - 0.13], [UX0, LZ1 - 0.13], [LX1, LZ1 - 0.13], [LX1, Z0 + 0.13], [KX1 - 0.13, Z0 + 0.13], [KX1 - 0.13, KZ1 - 0.13]]
      .forEach(([x, z], i) => add(box(0.26, H1, 0.26, m.concrete, x, y, z), b + i * 0.03, b + 0.4 + i * 0.03, "rise"));
    // Solid walls: back and left of the living room, back of the kitchen.
    add(box(LX1 - LX0, H1, 0.14, m.plaster, (LX0 + LX1) / 2, y, Z0 + 0.07), b + 0.3, b + 0.7, "rise");
    add(box(0.14, H1, LZ1 - Z0, m.plaster, LX0 + 0.07, y, (Z0 + LZ1) / 2), b + 0.35, b + 0.75, "rise");
    add(box(KX1 - LX1, H1, 0.14, m.plaster, (LX1 + KX1) / 2, y, Z0 + 0.07), b + 0.4, b + 0.8, "rise");
    // Ground-floor slab (also the roof terrace and the upper floor's base).
    add(box(9.0, SLAB, 5.2, m.concrete, 0.4, y + H1, -0.2), b + 0.65, b + 1.0, "drop");
    // Floor-to-ceiling glazing: you see straight into the rooms.
    add(box(LX1 - LX0 - 0.2, H1 - 0.04, 0.05, m.clearGlass, (LX0 + LX1) / 2, y, LZ1 - 0.06), b + 0.95, b + 1.3, "rise");
    add(box(0.05, H1 - 0.04, LZ1 - KZ1, m.clearGlass, LX1, y, (KZ1 + LZ1) / 2), b + 1.0, b + 1.35, "rise");
    add(box(KX1 - LX1 - 0.1, H1 - 0.04, 0.05, m.clearGlass, (LX1 + KX1) / 2, y, KZ1 - 0.06), b + 1.0, b + 1.35, "rise");
    add(box(0.05, H1 - 0.04, KZ1 - Z0 - 0.2, m.clearGlass, KX1 - 0.06, y, (Z0 + KZ1) / 2), b + 1.05, b + 1.4, "rise");
    add(scaffold(y, H1 + SLAB, SX0, SX1, Z0 - 0.2, UZ1 + 0.2), b - 0.1, b + 0.3, "rise", ROOF_START + 0.1);
  }

  // Level 2: cantilevered bedroom wing, wood-clad side, glass front; roof terrace railing.
  {
    const b = FLOOR_START + FLOOR_SPAN;
    const y = UP_Y;
    [[UX0 + 0.13, Z0 + 0.13], [UX0 + 0.13, UZ1 - 0.13], [KX1 - 0.13, Z0 + 0.13], [KX1 - 0.13, UZ1 - 0.13]]
      .forEach(([x, z], i) => add(box(0.24, H2, 0.24, m.concrete, x, y, z), b + i * 0.04, b + 0.4 + i * 0.04, "rise"));
    add(box(KX1 - UX0, H2, 0.14, m.plaster, (UX0 + KX1) / 2, y, Z0 + 0.07), b + 0.3, b + 0.7, "rise");
    add(box(0.14, H2, UZ1 - Z0, m.plaster, UX0 + 0.07, y, (Z0 + UZ1) / 2), b + 0.35, b + 0.75, "rise");
    add(box(0.16, H2, UZ1 - Z0, m.wood, KX1 - 0.08, y, (Z0 + UZ1) / 2), b + 0.4, b + 0.8, "rise");
    add(box(0.1, H2, 2.2, m.plaster, 2.6, y, Z0 + 1.1), b + 0.45, b + 0.85, "rise");
    add(box(KX1 - UX0 + 0.4, 0.22, UZ1 - Z0 + 0.4, m.concrete, (UX0 + KX1) / 2, y + H2, (Z0 + UZ1) / 2), b + 0.65, b + 1.0, "drop");
    add(box(KX1 - UX0 - 0.3, H2 - 0.04, 0.05, m.clearGlass, (UX0 + KX1) / 2, y, UZ1 - 0.06), b + 0.95, b + 1.3, "rise");
    // Roof terrace: glass railing.
    add(box(UX0 + 4.0, 0.5, 0.04, m.clearGlass, (UX0 - 4.0) / 2, y, 2.35), b + 1.0, b + 1.3, "rise");
    add(box(0.04, 0.5, 5.1, m.clearGlass, -3.98, y, -0.2), b + 1.05, b + 1.35, "rise");
    add(scaffold(y, H2 + 0.22, SX0, SX1, Z0 - 0.2, UZ1 + 0.2), b - 0.1, b + 0.3, "rise", ROOF_START);
  }

  // Back and side facades, so the house is finished all the way round.
  {
    const wb = FLOOR_START + 1.0;
    const back = Z0 - 0.02;
    add(box(2.0, 0.8, 0.05, m.glass, -2.4, BASE_Y + 0.8, back), wb, wb + 0.3, "rise");
    add(box(0.9, 1.5, 0.05, m.glass, 0.4, BASE_Y + 0.2, back), wb + 0.05, wb + 0.35, "rise");
    add(box(0.8, 1.5, 0.05, m.wood, -0.75, BASE_Y, back), wb + 0.1, wb + 0.4, "rise");
    add(box(2.2, 0.5, 0.05, m.glass, 3.1, BASE_Y + 1.1, back), wb + 0.1, wb + 0.4, "rise");
    add(box(0.05, 1.4, 1.2, m.glass, LX0 - 0.02, BASE_Y + 0.25, -0.4), wb + 0.15, wb + 0.45, "rise");
    const ub = FLOOR_START + FLOOR_SPAN + 1.0;
    add(box(2.2, 0.55, 0.05, m.glass, 0.8, UP_Y + 0.95, back), ub, ub + 0.3, "rise");
    add(box(1.2, 0.45, 0.05, m.glass, 3.6, UP_Y + 1.05, back), ub + 0.05, ub + 0.35, "rise");
    add(box(0.05, 1.2, 1.4, m.glass, UX0 - 0.02, UP_Y + 0.3, -1.0), ub + 0.1, ub + 0.4, "rise");
  }

  // ---- 5. Technical installations: roof plant, solar, risers, kitchen extraction ----
  const r = ROOF_START;
  const roofCx = (UX0 + KX1) / 2, roofCz = (Z0 + UZ1) / 2;
  add(box(KX1 - UX0 + 0.4, 0.3, 0.1, m.plaster, roofCx, ROOF_Y, UZ1 + 0.15), r, r + 0.3, "rise");
  add(box(KX1 - UX0 + 0.4, 0.3, 0.1, m.plaster, roofCx, ROOF_Y, Z0 - 0.15), r, r + 0.3, "rise");
  add(box(0.1, 0.3, UZ1 - Z0 + 0.4, m.plaster, KX1 + 0.15, ROOF_Y, roofCz), r + 0.05, r + 0.35, "rise");
  add(box(0.1, 0.3, UZ1 - Z0 + 0.4, m.plaster, UX0 - 0.15, ROOF_Y, roofCz), r + 0.05, r + 0.35, "rise");
  [[-0.3, -2.0], [0.6, -2.0]].forEach(([x, z], k) => {
    add(box(0.7, 0.45, 0.5, m.equipment, x, ROOF_Y, z), r + 0.3 + k * 0.06, r + 0.6 + k * 0.06, "pop");
  });
  add(cylinder(0.32, 0.7, m.equipment, -0.3, ROOF_Y, 0.5, 16), r + 0.4, r + 0.65, "pop");
  for (let k = 0; k < 3; k++) {
    const panel = box(0.85, 0.05, 0.8, m.solar, 1.5 + k * 1.0, ROOF_Y + 0.12, 0.1);
    panel.rotation.x = 0.3;
    add(panel, r + 0.5 + k * 0.07, r + 0.8 + k * 0.07, "pop");
  }
  // AC condensers against the back wall.
  [2.1, 2.9].forEach((x, k) => add(box(0.65, 0.55, 0.32, m.equipment, x, 0, Z0 - 0.3), r + 0.6 + k * 0.06, r + 0.85 + k * 0.06, "pop"));
  // Kitchen extraction through the roof.
  add(box(0.32, 0.8, 0.32, m.inox, 3.9, ROOF_Y, -1.9), r + 0.55, r + 0.85, "rise");
  add(box(0.55, 0.1, 0.55, m.inox, 3.9, ROOF_Y + 0.8, -1.9, false), r + 0.85, r + 0.95, "pop");
  // Risers down the back corner: water, gas, electrical.
  [m.pipeWater, m.pipeGas, m.steel].forEach((material, k) => {
    add(cylinder(0.06, ROOF_Y + 0.3 - BASE_Y, material, KX1 + 0.12, BASE_Y, Z0 + 0.1 + k * 0.2, 8), r + 0.35 + k * 0.08, r + 0.85 + k * 0.08, "rise");
  });

  // ---- 6. Interior fit-out & kitchen: floors, ceiling lights, kitchen units ----
  const F = FITOUT_START;
  add(box(LX1 - LX0 - 0.3, 0.03, LZ1 - Z0 - 0.3, m.floor, (LX0 + LX1) / 2, BASE_Y, (Z0 + LZ1) / 2, false), F, F + 0.25, "spread");
  add(box(KX1 - LX1 - 0.2, 0.03, KZ1 - Z0 - 0.3, m.floor, (LX1 + KX1) / 2, BASE_Y, (Z0 + KZ1) / 2, false), F + 0.05, F + 0.3, "spread");
  add(box(KX1 - UX0 - 0.3, 0.03, UZ1 - Z0 - 0.3, m.floor, roofCx, UP_Y, roofCz, false), F + 0.1, F + 0.35, "spread");
  for (const [w, d, x, y, z] of [
    [LX1 - LX0 - 0.6, LZ1 - Z0 - 0.8, (LX0 + LX1) / 2, BASE_Y + H1 - 0.04, (Z0 + LZ1) / 2],
    [KX1 - LX1 - 0.5, KZ1 - Z0 - 0.5, (LX1 + KX1) / 2, BASE_Y + H1 - 0.04, (Z0 + KZ1) / 2],
    [KX1 - UX0 - 0.6, UZ1 - Z0 - 0.6, roofCx, UP_Y + H2 - 0.04, roofCz],
  ]) {
    const lamp = box(w, 0.03, d, m.lamp, x, y, z, false);
    lamp.castShadow = false;
    add(lamp, F + 0.15, F + 0.4, "spread");
  }
  add(box(KX1 - LX1 - 0.3, 0.5, 0.55, m.inox, (LX1 + KX1) / 2, BASE_Y, Z0 + 0.42), F + 0.2, F + 0.45, "rise");
  add(box(KX1 - LX1 - 0.3, 0.3, 0.45, m.wood, (LX1 + KX1) / 2, BASE_Y + 1.2, Z0 + 0.37), F + 0.3, F + 0.55, "drop");
  add(box(0.6, 1.6, 0.6, m.inox, KX1 - 0.5, BASE_Y, -0.9), F + 0.3, F + 0.6, "rise");
  add(box(1.5, 0.5, 0.6, m.plaster, 2.9, BASE_Y, -0.6), F + 0.35, F + 0.6, "rise");
  add(box(1.6, 0.04, 0.7, m.inox, 2.9, BASE_Y + 0.5, -0.6, false), F + 0.45, F + 0.65, "spread");
  // Front terrace deck.
  add(box(9.0, 0.44, 0.8, m.wood, 0.4, 0, 2.8, false), F + 0.5, F + 0.7, "spread");

  // Warm room lights once the fit-out starts, so the interiors read through the glass.
  const roomLights = [
    new THREE.PointLight(0xffd8a8, 0, 7, 1.6),
    new THREE.PointLight(0xffd8a8, 0, 6, 1.6),
    new THREE.PointLight(0xffd8a8, 0, 6, 1.6),
  ];
  roomLights[0].position.set(-1.2, BASE_Y + 1.5, 0.2);
  roomLights[1].position.set(3.1, BASE_Y + 1.5, -0.8);
  roomLights[2].position.set(1.8, UP_Y + 1.3, -0.6);
  roomLights.forEach((light) => world.add(light));

  // ---- 7. Swimming pool: dig, shell, deck, then the water fills it ----
  const P = POOL_START;
  add(box(4.4, 0.04, 1.5, m.tile, 2.8, 0, 4.3, false), P, P + 0.2, "spread");
  const deckH = 0.3;
  add(box(2.8, deckH, 2.2, m.plaster, -0.8, 0, 4.3, false), P + 0.15, P + 0.4, "rise");
  add(box(0.4, deckH, 2.2, m.plaster, 5.2, 0, 4.3, false), P + 0.2, P + 0.45, "rise");
  add(box(4.4, deckH, 0.35, m.plaster, 2.8, 0, 5.225, false), P + 0.2, P + 0.45, "rise");
  add(box(4.4, deckH, 0.35, m.plaster, 2.8, 0, 3.375, false), P + 0.25, P + 0.5, "rise");
  add(box(2.4, 0.04, 1.9, m.wood, -0.8, deckH, 4.3, false), P + 0.45, P + 0.65, "spread");
  add(box(4.4, 0.24, 1.5, m.water, 2.8, 0.02, 4.3, false), P + 0.5, P + 0.9, "rise");

  // ---- 8. Gardens: lawn, palms, shrubs ----
  const G = GARDEN_START;
  add(box(1.9, 0.06, 8.6, m.grass, -5.1, 0, 0.9, false), G, G + 0.3, "spread");
  [[-4.6, 4.2, 2.6], [6.1, 1.8, 2.3], [-5.1, -1.6, 2.0]].forEach(([x, z, h], k) => {
    add(palm(x, z, h), G + 0.25 + k * 0.1, G + 0.6 + k * 0.1, "pop");
  });
  // Back garden: lawn, olive tree, herb planters.
  add(box(9.4, 0.06, 2.0, m.grass, 0.2, 0, -4.35, false), G + 0.1, G + 0.4, "spread");
  const olive = group(-2.0, 0, -4.3, cylinder(0.1, 1.1, m.trunk, 0, 0, 0, 6));
  [[0, 1.4, 0, 0.75], [0.45, 1.25, 0.2, 0.5], [-0.4, 1.3, -0.15, 0.5]].forEach(([x, y, z, rr]) => {
    const crown = solid(new THREE.IcosahedronGeometry(rr, 0), m.leaf, x, y, z);
    crown.scale.y = 0.7;
    olive.add(crown);
  });
  add(olive, G + 0.3, G + 0.65, "pop");
  add(group(2.6, 0, -4.5, box(2.4, 0.3, 0.5, m.plaster, 0, 0, 0), shrub(-0.7, 0.3, 0, 0.2), shrub(0, 0.3, 0, 0.22), shrub(0.7, 0.3, 0, 0.2)), G + 0.4, G + 0.7, "pop");
  [[-3.0, 4.8, 0.45], [-5.4, 2.0, 0.4], [-5.4, -3.6, 0.35], [6.3, 4.6, 0.42], [6.4, -0.9, 0.38], [-5.3, 4.9, 0.36]].forEach(([x, z, s], k) => {
    add(shrub(x, 0, z, s), G + 0.3 + k * 0.06, G + 0.55 + k * 0.06, "pop");
  });

  // ---- Screens and the logo painting: two small canvas textures (no image files for the TVs). ----
  function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (ctx) draw(ctx);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    disposables.push(texture);
    return { texture, ctx };
  }
  const screenTex = canvasTexture(256, 144, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 256, 144);
    g.addColorStop(0, "#0f2236");
    g.addColorStop(0.55, "#1e4d63");
    g.addColorStop(1, "#c98a4b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 144);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(150, 0);
    ctx.lineTo(60, 144);
    ctx.lineTo(0, 144);
    ctx.fill();
  }).texture;
  const screenMat = new THREE.MeshStandardMaterial({ map: screenTex, emissiveMap: screenTex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.1 });
  disposables.push(screenMat);
  /** A lit TV picture, facing +x (rotated for the side walls). */
  function tvScreen(w: number, h: number, x: number, y: number, z: number) {
    const screen = solid(new THREE.PlaneGeometry(w, h), screenMat, x, y, z);
    screen.rotation.y = Math.PI / 2;
    screen.castShadow = false;
    return screen;
  }
  // Painting: the company mark on an ivory canvas, drawn once the logo file has loaded.
  const logo = canvasTexture(512, 218, (ctx) => {
    ctx.fillStyle = "#f4ede1";
    ctx.fillRect(0, 0, 512, 218);
  });
  const logoMat = new THREE.MeshStandardMaterial({ map: logo.texture, roughness: 0.85 });
  disposables.push(logoMat);
  // Site board: the contractor's sign every real site has, logo + phone, facing the street.
  const BURGUNDY = "#651c24";
  const board = canvasTexture(512, 320, (ctx) => {
    ctx.fillStyle = "#f4ede1";
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = BURGUNDY;
    ctx.fillRect(0, 236, 512, 84);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 17px system-ui, sans-serif";
    ctx.fillText("CONSTRUCTION  ·  AMÉNAGEMENT  ·  ÉQUIPEMENT", 256, 204);
    ctx.fillStyle = "#f4ede1";
    ctx.font = "700 40px system-ui, sans-serif";
    ctx.fillText(SITE_PHONE, 256, 279);
  });
  const boardMat = new THREE.MeshStandardMaterial({ map: board.texture, roughness: 0.8 });
  disposables.push(boardMat);
  {
    const img = new Image();
    img.onload = () => {
      if (logo.ctx) {
        const w = 400, h = (w * img.height) / img.width;
        logo.ctx.drawImage(img, (512 - w) / 2, (218 - h) / 2, w, h);
        logo.texture.needsUpdate = true;
      }
      if (board.ctx) {
        const w = 400, h = (w * img.height) / img.width;
        board.ctx.drawImage(img, (512 - w) / 2, 96 - h / 2, w, h);
        board.texture.needsUpdate = true;
      }
      requestFrame();
    };
    img.src = "/images/logo-mark-dark.png";
  }
  {
    // Front-right corner of the plot, turned to face the starting camera. Up from the first second.
    const sign = group(5.75, 0, 2.45,
      box(0.07, 1.55, 0.07, m.steel, -0.6, 0, -0.03, false),
      box(0.07, 1.55, 0.07, m.steel, 0.6, 0, -0.03, false),
      box(1.36, 0.87, 0.04, m.steel, 0, 0.68, 0, false),
      solid(new THREE.PlaneGeometry(1.3, 0.8125), boardMat, 0, 0.68 + 0.435, 0.022),
    );
    sign.rotation.y = 0.62;
    add(sign, 0.05, 0.35, "pop");
  }

  // ---- 9. Furniture & styling: every room is furnished once the house is finished ----
  const U = FURNISH_START;
  const furnish = (obj: THREE.Object3D, k: number) => add(obj, U + k * 0.06, U + 0.25 + k * 0.06, "pop");
  const fy = BASE_Y + 0.03;
  // Living room: rug, L-shaped sofa with cushions, coffee table, floor lamp, plant.
  furnish(box(2.6, 0.02, 2.0, m.accent, -2.3, fy, -1.0, false), 0);
  furnish(group(-2.4, fy, -2.0,
    box(2.4, 0.32, 0.8, m.fabric, 0, 0, 0, false),
    box(2.4, 0.34, 0.2, m.fabric, 0, 0.32, -0.3, false),
    box(0.8, 0.32, 1.5, m.fabric, -0.8, 0, 1.15, false),
    box(0.4, 0.26, 0.12, m.gold, -0.4, 0.32, -0.12, false),
    box(0.4, 0.26, 0.12, m.gold, 0.5, 0.32, -0.12, false),
  ), 1);
  furnish(box(1.0, 0.22, 0.6, m.wood, -2.1, fy, -0.8), 2);
  furnish(group(-0.9, fy, -2.2, cylinder(0.03, 1.3, m.steel, 0, 0, 0, 6), cylinder(0.16, 0.2, m.gold, 0, 1.3, 0)), 3);
  furnish(group(1.25, fy, -2.15, cylinder(0.18, 0.35, m.plaster, 0, 0, 0), shrub(0, 0.35, 0, 0.32)), 4);
  // TV wall: low media console and a wall-mounted screen on the left wall, facing into the room.
  furnish(group(LX0 + 0.34, fy, 1.15,
    box(0.4, 0.34, 1.7, m.wood, 0, 0, 0),
    box(0.06, 0.78, 1.36, m.steel, -0.17, 0.62, 0, false),
    tvScreen(1.26, 0.68, -0.135, 1.01, 0),
  ), 4);
  // Dining: table and six chairs, pendant.
  furnish(group(-0.4, fy, 0.9, box(1.6, 0.06, 0.8, m.wood, 0, 0.5, 0), box(0.2, 0.5, 0.5, m.steel, -0.55, 0, 0, false), box(0.2, 0.5, 0.5, m.steel, 0.55, 0, 0, false)), 5);
  [-0.55, 0, 0.55].forEach((dx, k) => {
    furnish(chair(-0.4 + dx, fy, 0.35, 0), 6 + k);
    furnish(chair(-0.4 + dx, fy, 1.45, Math.PI), 6 + k);
  });
  furnish(group(-0.4, BASE_Y + H1 - 0.6, 0.9, cylinder(0.01, 0.55, m.steel, 0, 0.05, 0, 4), cylinder(0.2, 0.08, m.gold, 0, 0, 0)), 9);
  // Kitchen: bar stools at the island.
  [2.4, 2.9, 3.4].forEach((x, k) => furnish(group(x, fy, -0.05, cylinder(0.03, 0.55, m.steel, 0, 0, 0, 6), cylinder(0.15, 0.06, m.accent, 0, 0.55, 0)), 10 + k));
  // Upstairs: master bedroom (x -1.0…2.6) and a bathroom/dressing (x 2.6…4.6).
  const uy = UP_Y + 0.03;
  furnish(box(2.6, 0.02, 2.4, m.gold, 0.8, uy, -1.1, false), 12);
  furnish(group(0.8, uy, -1.5,
    box(1.6, 0.3, 2.0, m.fabric, 0, 0, 0, false),
    box(1.9, 0.8, 0.1, m.wood, 0, 0, -1.05, false),
    box(1.62, 0.06, 0.65, m.accent, 0, 0.3, 0.55, false),
    box(0.55, 0.14, 0.32, m.plaster, -0.4, 0.3, -0.75, false),
    box(0.55, 0.14, 0.32, m.plaster, 0.4, 0.3, -0.75, false),
  ), 13);
  for (const x of [-0.35, 1.95]) {
    furnish(group(x, uy, -2.25, box(0.42, 0.4, 0.38, m.wood, 0, 0, 0), cylinder(0.05, 0.25, m.steel, 0, 0.4, 0, 6), cylinder(0.13, 0.16, m.gold, 0, 0.62, 0)), 14);
  }
  // Hung low, just above the headboard, so it shows under the roof slab from the default view.
  furnish(group(0.8, uy + 0.84, Z0 + 0.18,
    box(1.2, 0.56, 0.04, m.gold, 0, 0, 0, false),
    solid(new THREE.PlaneGeometry(1.1, 0.46), logoMat, 0, 0.28, 0.022),
  ), 15);
  // Bedroom TV on the left wall, the armchair turned towards it.
  furnish(group(UX0 + 0.17, uy + 0.75, 0.45,
    box(0.05, 0.62, 1.04, m.steel, 0, 0, 0, false),
    tvScreen(0.94, 0.54, 0.03, 0.31, 0),
  ), 16);
  furnish(box(1.4, 0.3, 0.42, m.accent, 0.8, uy, -0.2), 16);
  {
    const armchair = group(0.3, uy, 0.62, box(0.65, 0.3, 0.65, m.gold, 0, 0, 0, false), box(0.65, 0.42, 0.14, m.gold, 0, 0.3, -0.26, false), box(0.14, 0.2, 0.65, m.gold, -0.26, 0.3, 0, false));
    armchair.rotation.y = -Math.PI / 2;
    furnish(armchair, 17);
  }
  furnish(group(-0.65, uy, -0.6, cylinder(0.16, 0.32, m.plaster, 0, 0, 0), shrub(0, 0.32, 0, 0.26)), 18);
  // Desk against the partition, with a chair and a lamp.
  furnish(group(2.2, uy, 0.35, box(0.55, 0.05, 1.1, m.wood, 0, 0.7, 0), box(0.5, 0.7, 0.05, m.steel, 0, 0, -0.5, false), box(0.5, 0.7, 0.05, m.steel, 0, 0, 0.5, false), cylinder(0.08, 0.3, m.gold, 0.05, 0.75, -0.35, 8)), 19);
  furnish(chair(1.7, uy, 0.35, Math.PI / 2, m.accent), 20);
  // Curtains at both ends of the glass front.
  for (const x of [-0.75, 2.35, 2.85, 4.35]) furnish(box(0.3, H2 - 0.15, 0.06, m.fabric, x, uy, UZ1 - 0.2, false), 21);
  // Bathroom & dressing: freestanding bath, vanity with mirror, wardrobe, towel stool.
  furnish(group(3.65, uy, -1.85, box(0.75, 0.42, 1.25, m.plaster, 0, 0, 0), box(0.6, 0.02, 1.05, m.tile, 0, 0.36, 0, false)), 22);
  furnish(group(4.3, uy, -0.25, box(0.42, 0.7, 1.0, m.wood, 0, 0, 0), box(0.44, 0.04, 1.02, m.inox, 0, 0.7, 0, false), box(0.04, 0.6, 0.8, m.glass, 0.2, 0.95, 0, false)), 23);
  furnish(box(1.6, 1.45, 0.5, m.wood, 3.6, uy, 0.75), 24);
  furnish(cylinder(0.16, 0.38, m.accent, 3.0, uy, -0.6, 10), 25);
  furnish(group(2.95, uy, -2.2, cylinder(0.14, 0.3, m.plaster, 0, 0, 0), shrub(0, 0.3, 0, 0.22)), 25);
  // Roof terrace: loungers, side table, planters.
  furnish(lounger(-3.1, UP_Y + 0.04, 0.2), 18);
  furnish(lounger(-2.2, UP_Y + 0.04, 0.2), 19);
  furnish(cylinder(0.2, 0.35, m.wood, -2.65, UP_Y, -0.9), 20);
  furnish(group(-3.6, UP_Y, -2.3, box(0.5, 0.4, 0.5, m.plaster, 0, 0, 0, false), shrub(0, 0.4, 0, 0.32)), 21);
  furnish(group(-1.4, UP_Y, 2.0, box(0.5, 0.4, 0.5, m.plaster, 0, 0, 0, false), shrub(0, 0.4, 0, 0.3)), 22);
  // Front terrace: outdoor dining with a parasol.
  furnish(group(2.9, 0.44, 2.8, cylinder(0.035, 0.42, m.steel, 0, 0, 0, 6), cylinder(0.32, 0.04, m.plaster, 0, 0.42, 0)), 23);
  furnish(chair(2.35, 0.44, 2.8, Math.PI / 2), 24);
  furnish(chair(3.45, 0.44, 2.8, -Math.PI / 2), 24);
  // Back: garden bench and wall lights by the back door.
  furnish(group(0.6, 0.06, -3.7, box(1.3, 0.08, 0.4, m.wood, 0, 0.36, 0, false), box(0.08, 0.36, 0.36, m.steel, -0.55, 0, 0, false), box(0.08, 0.36, 0.36, m.steel, 0.55, 0, 0, false)), 26);
  for (const x of [-1.3, -0.2]) furnish(box(0.12, 0.2, 0.1, m.gold, x, BASE_Y + 1.25, Z0 - 0.08, false), 26);
  // Pool deck: loungers and a parasol.
  furnish(lounger(-1.5, deckH + 0.04, 4.55), 25);
  furnish(lounger(-0.6, deckH + 0.04, 4.55), 26);
  const canopy = new THREE.ConeGeometry(0.8, 0.35, 8);
  canopy.translate(0, 1.5, 0);
  furnish(group(-1.05, deckH + 0.04, 3.6, box(0.05, 1.5, 0.05, m.steel, 0, 0, 0, false), solid(canopy, m.accent)), 27);

  // ---- Tower crane: works the structure, then comes down before the finishing works ----
  const craneX = 6.2;
  const craneZ = -3.9;
  const mastH = 6.9;
  const craneRig = group(craneX, 0, craneZ, box(1.3, 0.45, 1.3, m.concrete, 0, 0, 0));
  world.add(craneRig);
  const mast = group(0, 0.45, 0);
  craneRig.add(mast);
  const s = 0.32;
  const corners = [[-s, -s], [s, -s], [s, s], [-s, s]];
  for (const [x, z] of corners) mast.add(box(0.07, mastH, 0.07, m.crane, x, 0, z, false));
  const lattice: number[] = [];
  for (let yy = 0; yy < mastH; yy += 0.9) {
    for (let c = 0; c < 4; c++) {
      const [ax, az] = corners[c];
      const [bx, bz] = corners[(c + 1) % 4];
      lattice.push(ax, yy, az, bx, yy, bz, ax, yy, az, bx, Math.min(mastH, yy + 0.9), bz);
    }
  }
  mast.add(lines(lattice, latticeMat));

  const slew = group(0, 0.45 + mastH, 0);
  craneRig.add(slew);
  slew.add(box(0.9, 0.7, 0.8, m.crane, 0.2, 0, 0.75));
  slew.add(box(9, 0.3, 0.4, m.crane, 4.5, 0.7, 0));
  slew.add(box(3.6, 0.28, 0.4, m.crane, -1.8, 0.7, 0));
  slew.add(box(1.0, 0.85, 0.65, m.concrete, -3.0, 0.1, 0));
  slew.add(box(0.12, 1.3, 0.12, m.crane, 0, 1.0, 0, false));
  slew.add(lines([0, 2.3, 0, 8.8, 1.0, 0, 0, 2.3, 0, -3.4, 1.0, 0], latticeMat));
  // Warning lights at the jib tip and the mast head.
  const beaconGeometry = new THREE.SphereGeometry(0.11, 10, 8);
  disposables.push(beaconGeometry);
  const beacons = [new THREE.Mesh(beaconGeometry, beaconMat), new THREE.Mesh(beaconGeometry, beaconMat)];
  beacons[0].position.set(8.9, 1.12, 0);
  beacons[1].position.set(0, 2.42, 0);
  beacons.forEach((beacon) => slew.add(beacon));

  const trolley = new THREE.Group();
  slew.add(trolley);
  trolley.add(box(0.5, 0.18, 0.5, m.steel, 0, 0.52, 0, false));
  const cableGeometry = new THREE.BoxGeometry(0.03, 1, 0.03);
  cableGeometry.translate(0, -0.5, 0);
  const cable = solid(cableGeometry, m.steel, 0, 0.55, 0);
  trolley.add(cable);
  const hook = new THREE.Group();
  trolley.add(hook);
  hook.add(box(0.3, 0.3, 0.3, m.crane, 0, -0.3, 0, false));
  hook.add(box(1.4, 0.2, 0.5, m.load, 0, -0.7, 0));

  // Aim the jib at the house, then sway around that heading.
  const heading = Math.atan2(craneZ, -craneX);
  const reach = Math.hypot(craneX, craneZ) - 0.6;
  const CRANE_DOWN = FITOUT_START + 0.2;

  // ---- Workers (hard hats, hi-vis vests) and welding sparks ----
  const legsGeometry = new THREE.BoxGeometry(0.22, 0.34, 0.14);
  legsGeometry.translate(0, 0.17, 0);
  const bodyGeometry = new THREE.CylinderGeometry(0.12, 0.14, 0.4, 8);
  bodyGeometry.translate(0, 0.54, 0);
  const headGeometry = new THREE.SphereGeometry(0.1, 10, 8);
  headGeometry.translate(0, 0.84, 0);
  const hatGeometry = new THREE.SphereGeometry(0.125, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  hatGeometry.translate(0, 0.87, 0);
  disposables.push(legsGeometry, bodyGeometry, headGeometry, hatGeometry);
  const workers = [0, 1, 2].map(() => {
    const worker = new THREE.Group();
    for (const [geometry, material] of [
      [legsGeometry, m.steel], [bodyGeometry, m.vest], [headGeometry, m.skin], [hatGeometry, m.hat],
    ] as const) {
      const piece = new THREE.Mesh(geometry, material);
      piece.castShadow = true;
      worker.add(piece);
    }
    worker.scale.setScalar(0);
    worker.visible = false;
    world.add(worker);
    return worker;
  });

  const SPARKS = 18;
  const sparkPositions = new Float32Array(SPARKS * 3);
  const sparkGeometry = new THREE.BufferGeometry();
  sparkGeometry.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
  disposables.push(sparkGeometry);
  const sparks = new THREE.Points(sparkGeometry, sparkMat);
  sparks.visible = false;
  world.add(sparks);

  function workerPlan(p: number): { y: number; spots: Spot[] } | null {
    if (p < 0.12 || p >= BUILD_END - 0.1) return null;
    if (p < EARTH_START + 0.1) return { y: 0, spots: [[-3.9, 3.4, 0, 0.8], [5.2, -0.6, 1, 1.0], [1.0, 3.3, 0, 1.4]] };
    if (p < FOUND_START) return { y: 0, spots: [[-4.6, 2.9, 0, 0.5], [5.3, 1.6, 1, 0.8], [1.5, 3.6, 0, 1.2]] };
    if (p < FLOOR_START) return { y: BASE_Y, spots: [[3.4, 1.8, 0, 0.6], [-2.0, 1.8, 0, 1.0], [0.8, -2.2, 0, 1.2]] };
    if (p < ROOF_START) {
      const f = Math.min(LEVELS - 1, Math.floor((p - FLOOR_START) / FLOOR_SPAN));
      return { y: LEVEL_TOPS[f] + 0.05, spots: [[scaffoldX, 0.2, 1, 1.0], [scaffoldX, -1.9, 1, 0.5], [1.0, 3.7, 0, 1.6, 0]] };
    }
    if (p < FITOUT_START) return { y: ROOF_Y, spots: [[1.0, -0.9, 0, 1.0], [-0.5, -0.4, 1, 0.4], [3.4, -1.0, 0, 0.5]] };
    if (p < POOL_START) return { y: BASE_Y, spots: [[-1.6, 0.8, 0, 1.0], [3.1, 0.3, 0, 0.6], [1.0, 2.8, 0, 1.2, 0.44]] };
    if (p < GARDEN_START) return { y: deckH, spots: [[-1.4, 3.5, 0, 0.6], [5.2, 4.3, 1, 0.7], [-0.2, 5.15, 0, 0.5]] };
    if (p < FURNISH_START) return { y: 0.06, spots: [[-5.1, 3.0, 1, 1.2], [-5.1, -0.8, 1, 1.0], [6.0, 3.9, 1, 0.8, 0]] };
    return { y: BASE_Y, spots: [[-0.9, 1.6, 0, 0.8], [2.6, 0.5, 0, 0.9, UP_Y], [-2.6, 1.6, 1, 0.5, UP_Y]] };
  }

  function animateWorkers(t: number, p: number) {
    const plan = workerPlan(p);
    workers.forEach((worker, k) => {
      const spot = plan?.spots[k];
      if (!plan || !spot) {
        worker.scale.setScalar(Math.max(0, worker.scale.x - 0.08));
        worker.visible = worker.scale.x > 0.01;
        return;
      }
      const [x, z, axis, amp, ownY] = spot;
      const phase = (options.still ? 0 : t * 0.7) + k * 2.1;
      const offset = Math.sin(phase) * amp;
      const y = (ownY ?? plan.y) + (options.still ? 0 : Math.abs(Math.sin(t * 7 + k)) * 0.025);
      const tx = axis === 0 ? x + offset : x;
      const tz = axis === 0 ? z : z + offset;
      // A new task elsewhere: the worker pops up there rather than flying through walls.
      if (Math.hypot(tx - worker.position.x, y - worker.position.y, tz - worker.position.z) > 1.2) worker.scale.setScalar(0);
      worker.position.set(tx, y, tz);
      const forward = Math.cos(phase) >= 0;
      worker.rotation.y = axis === 0 ? (forward ? Math.PI / 2 : -Math.PI / 2) : forward ? 0 : Math.PI;
      worker.scale.setScalar(Math.min(1, worker.scale.x + 0.08));
      worker.visible = true;
    });

    // Welding at the facade while the structure goes up.
    const welder = workers[0];
    const welding = !options.still && p >= FLOOR_START && p < ROOF_START && welder.visible && Math.sin(t * 2.6) > 0.3;
    sparks.visible = welding;
    if (welding) {
      const ox = welder.position.x - 0.4;
      const oy = welder.position.y + 0.6;
      const oz = welder.position.z;
      for (let i = 0; i < SPARKS; i++) {
        sparkPositions[i * 3] = ox + (Math.random() - 0.6) * 0.3;
        sparkPositions[i * 3 + 1] = oy - Math.random() * 0.35;
        sparkPositions[i * 3 + 2] = oz + (Math.random() - 0.5) * 0.35;
      }
      sparkGeometry.attributes.position.needsUpdate = true;
    }
  }

  // ---- Theme ----
  let dark = options.dark;
  let palette = dark ? PALETTE.dark : PALETTE.light;
  function applyTheme() {
    const p = (palette = dark ? PALETTE.dark : PALETTE.light);
    m.plinth.color.setHex(p.plinth);
    m.plinthSide.color.setHex(p.plinthSide);
    m.concrete.color.setHex(p.concrete);
    m.plaster.color.setHex(p.plaster);
    m.glass.color.setHex(p.glass);
    m.crane.color.setHex(p.crane);
    m.pit.color.setHex(p.pit);
    m.earth.color.setHex(p.earth);
    m.water.color.setHex(p.water);
    m.tile.color.setHex(p.tile);
    m.grass.color.setHex(p.grass);
    m.leaf.color.setHex(p.leaf);
    m.wood.color.setHex(p.wood);
    m.floor.color.setHex(p.floor);
    m.fabric.color.setHex(p.fabric);
    edgeMat.color.setHex(p.edges);
    edgeMat.opacity = p.edgeOpacity;
    latticeMat.color.setHex(p.lattice);
    planMat.color.setHex(p.plan);
    scaffoldMat.color.setHex(p.scaffold);
    scaffoldMat.opacity = p.scaffoldOpacity;
    gridMat.color.setHex(p.grid);
    gridMat.opacity = p.gridOpacity;
    hemi.intensity = p.hemi;
    sun.intensity = p.sun;
  }
  applyTheme();

  // ---- Animation ----
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let yaw = 0;
  let yawVelocity = 0;
  let dragging = false;
  let tilt = 0;
  let zoom = 1;
  let zoomTarget = 1;
  let resetting = false;
  /** Extra framing once the villa is finished: the camera eases in so the house holds its own next to the headline. */
  let showcase = 0;
  let width = 1;
  let height = 1;
  let raf = 0;
  let running = false;
  let compiled = false;
  let elapsed = options.still ? BUILD_SECONDS : 0;
  let last = 0;
  let craneTop = BASE_Y;
  let lastReport = "";

  function progressAt(t: number) {
    if (options.still) return BUILD_END;
    // Builds once, then stays on the finished villa (the replay button starts it again).
    return BUILD_END * Math.min(1, t / BUILD_SECONDS);
  }

  function stageAt(p: number): SiteStage {
    if (p < EARTH_START + 0.1) return "plan";
    if (p < FOUND_START) return "earthworks";
    if (p < FLOOR_START) return "foundations";
    if (p < ROOF_START) return "structure";
    if (p < FITOUT_START) return "technical";
    if (p < POOL_START) return "fitout";
    if (p < GARDEN_START) return "pool";
    if (p < FURNISH_START) return "garden";
    if (p < BUILD_END - 0.02) return "furnish";
    return "delivered";
  }

  function apply(p: number) {
    for (const part of parts) {
      let t = smooth(part.from, part.to, p);
      if (part.out !== undefined) t *= 1 - smooth(part.out, part.out + 0.3, p);
      part.obj.visible = t > 0.001;
      if (!part.obj.visible) continue;
      if (part.mode === "rise") part.obj.scale.set(part.sign, t, 1);
      else if (part.mode === "drop") {
        part.obj.position.y = part.baseY + (1 - t) * 2.6;
        part.obj.scale.setScalar(0.94 + 0.06 * t);
      } else if (part.mode === "pop") part.obj.scale.setScalar(t);
      else part.obj.scale.set(t, 1, t);
    }
    // The crane telescopes down once the shell is done.
    const crane = 1 - smooth(CRANE_DOWN, CRANE_DOWN + 0.5, p);
    craneRig.visible = crane > 0.01;
    craneRig.scale.set(1, crane, 1);

    const floorsDone = Math.min(LEVELS, Math.max(0, Math.floor((p - FLOOR_START) / FLOOR_SPAN) + 1));
    const lightsOn = smooth(FITOUT_START + 0.15, FITOUT_START + 0.6, p);
    m.lamp.emissiveIntensity = palette.lamp * lightsOn;
    roomLights.forEach((light) => (light.intensity = palette.roomLight * lightsOn));

    const stage = stageAt(p);
    const report = `${stage}:${floorsDone}`;
    if (report !== lastReport) {
      lastReport = report;
      options.onProgress?.({ stage, floor: floorsDone, ratio: p / BUILD_END });
    } else if (options.onProgress && stage !== "delivered") {
      options.onProgress({ stage, floor: floorsDone, ratio: p / BUILD_END });
    }
    return floorsDone;
  }

  function animateMachines(t: number, p: number, floorsDone: number) {
    // Crane: follows the top level, jib swings, load goes up and down.
    if (craneRig.visible) {
      craneTop += (LEVEL_TOPS[floorsDone] - craneTop) * 0.05;
      slew.rotation.y = heading + Math.sin(t * 0.32) * 0.38;
      trolley.position.x = reach + Math.sin(t * 0.5) * 1.4;
      const hookY = Math.min(mastH - 1.2, craneTop + 1.2 + (Math.sin(t * 0.8) + 1) * 0.6);
      const length = 0.45 + mastH - hookY;
      cable.scale.y = length;
      hook.position.y = 0.55 - length;
      const blink = !options.still && t * 1.3 - Math.floor(t * 1.3) < 0.35;
      beacons.forEach((beacon) => (beacon.visible = blink));
    }

    // Excavator: dig in the pit, swing to the heap, dump, swing back.
    if (excavator.visible) {
      const cycle = options.still ? 0 : t * 0.9;
      turret.rotation.y = 0.8 - 0.8 * Math.cos(cycle);
      boom.rotation.z = 0.5 + 0.25 * Math.sin(cycle * 2);
      stick.rotation.z = -1.4 + 0.4 * Math.sin(cycle * 2 + 1);
    }

    // The pool water catches the light.
    m.water.emissiveIntensity = palette.waterGlow * (0.85 + (options.still ? 0 : 0.15 * Math.sin(t * 1.8)));
    animateWorkers(t, p);
  }

  function placeCamera(t: number) {
    const aspect = width / height;
    // Wide hero canvas: room for crane and plinth. Square phone canvas: closer, so the house reads.
    const base = aspect < 1.2 ? 29.5 : Math.max(29.5, 7.7 / (Math.tan((15 * Math.PI) / 180) * aspect));
    const radius = base / (zoom * (1 + (aspect >= 0.85 ? 0.22 : 0.06) * showcase));
    const angle = 0.62 + yaw + (options.still ? 0 : Math.sin(t * 0.07) * 0.3) + pointer.x * 0.14;
    // On the phone canvas (which starts under the floating navbar) aim higher so the crane clears it.
    // Finished: the crane is gone, so the frame can sit lower and centre on the house.
    look.copy(target).setY(target.y + (aspect < 1.2 ? 1.0 : 0) - 0.35 * showcase);
    // …and slide a touch to the right on screen, away from the headline (wide layout only).
    if (aspect >= 0.85) look.addScaledVector(screenRight.set(Math.cos(angle), 0, -Math.sin(angle)), -0.9 * showcase);
    const elevation = Math.min(1.25, Math.max(0.05, 0.34 + tilt));
    const flat = radius / Math.sqrt(1 + elevation * elevation);
    camera.position.set(
      look.x + Math.sin(angle) * flat,
      look.y + flat * elevation - pointer.y * 1.6,
      look.z + Math.cos(angle) * flat,
    );
    camera.lookAt(look);
  }

  function render() {
    if (!compiled) return;
    const p = progressAt(elapsed);
    const wanted = p >= BUILD_END ? 1 : 0;
    showcase = options.still ? wanted : showcase + (wanted - showcase) * 0.035;
    const floorsDone = apply(p);
    animateMachines(elapsed, p, floorsDone);
    placeCamera(elapsed);
    renderer.render(scene, camera);
  }

  function tick(now: number) {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!options.still) elapsed += dt;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;
    if (resetting) {
      const home = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
      yaw += (home - yaw) * 0.1;
      tilt += (0 - tilt) * 0.1;
      if (Math.abs(home - yaw) < 0.002 && Math.abs(tilt) < 0.002) resetting = false;
    } else if (!dragging && !options.still) {
      yaw += yawVelocity;
      yawVelocity *= 0.93;
    }
    zoom += (zoomTarget - zoom) * 0.12;
    render();
    if (running && !options.still) raf = window.requestAnimationFrame(tick);
  }

  /** Reduced motion: no loop, but still redraw after a drag or pointer move. */
  function requestFrame() {
    if (running && !raf) raf = window.requestAnimationFrame(tick);
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  }

  renderer.compileAsync(scene, camera).then(() => {
    compiled = true;
    render();
    options.onReady?.();
  });
  resize();

  return {
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
      if (options.still) requestFrame();
    },
    setDark(value) {
      dark = value;
      applyTheme();
      render();
    },
    rotateBy(radians, tiltBy = 0) {
      dragging = true;
      resetting = false;
      yaw += radians;
      yawVelocity = radians;
      tilt = Math.min(0.9, Math.max(-0.28, tilt + tiltBy));
      if (options.still) requestFrame();
    },
    nudge(radians) {
      resetting = false;
      if (options.still) yaw += radians;
      else yawVelocity += radians * 0.07;
      requestFrame();
    },
    zoomBy(factor) {
      zoomTarget = Math.min(1.8, Math.max(0.75, zoomTarget * factor));
      if (options.still) zoom = zoomTarget;
      requestFrame();
    },
    replay() {
      if (options.still) return;
      elapsed = 0;
      lastReport = "";
      requestFrame();
    },
    resetView() {
      yawVelocity = 0;
      zoomTarget = 1;
      if (options.still) {
        yaw = 0;
        tilt = 0;
        zoom = 1;
      } else resetting = true;
      requestFrame();
    },
    release() {
      dragging = false;
      if (options.still) yawVelocity = 0;
    },
    start() {
      if (running) return;
      running = true;
      last = 0;
      raf = window.requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    },
    resize,
    dispose() {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
