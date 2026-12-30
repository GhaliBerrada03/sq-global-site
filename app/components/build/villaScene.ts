import * as THREE from "three";

/**
 * Procedural three.js villa that assembles itself as `progress` goes from
 * 0 (bare plot) to 10 (delivered villa, lights on) — one unit per stage of
 * the featured project in data/site.ts JOURNEY. No external models or
 * textures: everything is built from boxes and cylinders, so it stays light.
 */

export type VillaScene = {
  /** Stage position, 0 → 10 (fractions allowed — the scene scrubs smoothly). */
  setProgress: (stage: number) => void;
  /** Pointer position in -1…1 for a subtle camera parallax. */
  setPointer: (x: number, y: number) => void;
  start: () => void;
  stop: () => void;
  resize: () => void;
  dispose: () => void;
};

type Mode = "rise" | "drop" | "pop" | "spread";
type Part = { obj: THREE.Object3D; from: number; to: number; mode: Mode; baseY: number; until?: number };

const COLORS = {
  earth: 0x4f4a42,
  sand: 0xcdb791,
  concrete: 0x9e9990,
  plaster: 0xf3ebdd,
  navy: 0x162743,
  burgundy: 0x651c24,
  glass: 0x1b2a40,
  water: 0x3aa6bd,
  stone: 0xe4d6bf,
  grass: 0x7c9858,
  hedge: 0x58753f,
  trunk: 0x8a6a49,
  leaf: 0x4d7a3a,
  wood: 0x8f6040,
  warm: 0xffc98a,
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function createVillaScene(canvas: HTMLCanvasElement): VillaScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  // 1.5× is visually indistinguishable here and saves ~45% of the fill cost on retina screens.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0a0a, 42, 80);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
  const target = new THREE.Vector3(0, 2.4, 1.5);

  // ---- Lights ----
  const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x6b5a45, 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.4);
  sun.position.set(-14, 22, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -22;
  sun.shadow.camera.right = 22;
  sun.shadow.camera.top = 22;
  sun.shadow.camera.bottom = -22;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const interiorGlow = new THREE.PointLight(COLORS.warm, 0, 26, 1.6);
  interiorGlow.position.set(-1, 3, 4.5);
  scene.add(interiorGlow);

  // ---- Materials (shared so stage colour changes are one assignment) ----
  const mat = (color: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...extra });
  const materials = {
    ground: mat(COLORS.earth, { roughness: 1 }),
    plot: mat(COLORS.sand, { roughness: 1 }),
    concrete: mat(COLORS.concrete),
    walls: mat(COLORS.concrete),
    slab: mat(COLORS.concrete),
    glass: mat(0x0f1a2b, { roughness: 0.1, metalness: 0.75, emissive: new THREE.Color(COLORS.warm), emissiveIntensity: 0 }),
    frame: mat(COLORS.navy, { roughness: 0.5 }),
    water: mat(COLORS.water, { roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.88 }),
    poolShell: mat(0xbfc6c4, { roughness: 0.9 }),
    stone: mat(COLORS.stone, { roughness: 0.95 }),
    grass: mat(COLORS.grass, { roughness: 1 }),
    hedge: mat(COLORS.hedge, { roughness: 1 }),
    trunk: mat(COLORS.trunk, { roughness: 1 }),
    leaf: mat(COLORS.leaf, { roughness: 0.9 }),
    wood: mat(COLORS.wood, { roughness: 0.8 }),
    stake: mat(COLORS.burgundy, { roughness: 0.6 }),
  };
  const edgeMaterial = new THREE.LineBasicMaterial({ color: COLORS.navy, transparent: true, opacity: 0.32 });
  // Blueprint ghost of the finished villa, visible on the bare plot and fading as the real thing rises.
  const ghostMaterial = new THREE.LineBasicMaterial({ color: 0xd4b787, transparent: true, opacity: 0.6, depthWrite: false, fog: false });
  const ghostSources: THREE.Mesh[] = [];
  const concreteColor = new THREE.Color(COLORS.concrete);
  const plasterColor = new THREE.Color(COLORS.plaster);

  const disposables: { dispose: () => void }[] = [...Object.values(materials), edgeMaterial, ghostMaterial];
  const parts: Part[] = [];
  const world = new THREE.Group();
  scene.add(world);

  /** Box whose origin sits at the centre of its base, so scale.y "rises" from the ground. */
  function box(
    w: number, h: number, d: number,
    material: THREE.Material,
    x: number, y: number, z: number,
    options: { edges?: boolean; shadow?: boolean } = {},
  ) {
    const geometry = new THREE.BoxGeometry(w, h, d);
    geometry.translate(0, h / 2, 0);
    disposables.push(geometry);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = options.shadow !== false;
    mesh.receiveShadow = true;
    if (options.edges !== false) {
      const edges = new THREE.EdgesGeometry(geometry);
      disposables.push(edges);
      mesh.add(new THREE.LineSegments(edges, edgeMaterial));
      mesh.userData.edges = edges;
      ghostSources.push(mesh);
    }
    return mesh;
  }

  /** `until`: stage after which the part is taken away again (site stakes, survey strings). */
  function add(obj: THREE.Object3D, from: number, to: number, mode: Mode, until?: number) {
    world.add(obj);
    parts.push({ obj, from, to, mode, baseY: obj.position.y, until });
    return obj;
  }

  // ---- Stage 0 · site preparation ----
  const ground = new THREE.Mesh(new THREE.CircleGeometry(48, 64), materials.ground);
  disposables.push(ground.geometry);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);
  add(box(24, 0.04, 20, materials.plot, 0, 0, 2.5, { edges: false, shadow: false }), -0.6, 0.4, "spread");
  for (const [x, z] of [[-12, -7.5], [12, -7.5], [-12, 12.5], [12, 12.5], [0, -7.5], [0, 12.5]]) {
    add(box(0.18, 1.3, 0.18, materials.stake, x, 0, z, { edges: false }), 0, 0.7, "rise", 7.4);
  }
  for (const [w, d, x, z] of [[24, 0.05, 0, -7.5], [24, 0.05, 0, 12.5], [0.05, 20, -12, 2.5], [0.05, 20, 12, 2.5]]) {
    add(box(w, 0.05, d, materials.stake, x, 1.1, z, { edges: false, shadow: false }), 0.3, 0.9, "spread", 7.0);
  }

  // ---- Stage 1 · foundations ----
  add(box(16.5, 0.45, 10.5, materials.concrete, -0.5, 0, -1), 0.6, 1.4, "rise");
  for (const [x, z] of [[-8, -5.6], [7, -5.6], [-8, 3.6], [7, 3.6], [-0.5, -5.6], [-0.5, 3.6]]) {
    add(box(0.6, 0.6, 0.6, materials.concrete, x, 0, z), 0.9, 1.5, "rise");
  }

  // ---- Stage 2 · ground floor walls ----
  add(box(9.5, 3.3, 8.5, materials.walls, -3, 0.45, -1), 1.5, 2.5, "rise");
  add(box(5.5, 3.3, 6.5, materials.walls, 4.4, 0.45, -2), 1.8, 2.7, "rise");

  // ---- Stage 3 · structural frame + first floor slab ----
  for (const x of [-7.4, -3.2, 1.0]) {
    add(box(0.35, 3.3, 0.35, materials.slab, x, 0.45, 4.2), 2.6, 3.2, "rise");
  }
  add(box(15.8, 0.4, 10.2, materials.slab, -0.6, 3.75, -0.4), 3.0, 3.6, "drop");
  add(box(8.4, 3.0, 7.2, materials.walls, -2.6, 4.15, -1.8), 3.3, 4.0, "rise");

  // ---- Stage 4 · roof + canopy ----
  add(box(9.6, 0.38, 8.4, materials.slab, -2.6, 7.15, -1.6), 4.0, 4.6, "drop");
  add(box(10.2, 0.6, 0.25, materials.slab, -2.6, 7.15, 2.6), 4.3, 4.8, "rise");
  // Roof-terrace pergola: posts on the first-floor slab, slats on top.
  for (const [x, z] of [[2.3, 4.3], [6.9, 4.3], [2.3, 0.6], [6.9, 0.6]]) {
    add(box(0.2, 2.3, 0.2, materials.wood, x, 4.15, z), 4.2, 4.6, "rise");
  }
  for (let i = 0; i < 7; i++) {
    add(box(0.18, 0.2, 4.2, materials.wood, 2.35 + i * 0.75, 6.45, 2.45), 4.4 + i * 0.05, 4.9 + i * 0.05, "drop");
  }

  // ---- Stage 5 · pool shell ----
  const poolX = 1.5;
  const poolZ = 8.4;
  add(box(11, 0.05, 4.4, materials.poolShell, poolX, 0, poolZ, { edges: false }), 4.9, 5.3, "spread");
  add(box(11.6, 0.55, 0.3, materials.poolShell, poolX, 0, poolZ - 2.35), 5.0, 5.6, "rise");
  add(box(11.6, 0.55, 0.3, materials.poolShell, poolX, 0, poolZ + 2.35), 5.0, 5.6, "rise");
  add(box(0.3, 0.55, 4.4, materials.poolShell, poolX - 5.65, 0, poolZ), 5.1, 5.7, "rise");
  add(box(0.3, 0.55, 4.4, materials.poolShell, poolX + 5.65, 0, poolZ), 5.1, 5.7, "rise");

  // ---- Stage 6 · terraces, windows, plaster ----
  add(box(18, 0.22, 3.2, materials.stone, -0.5, 0, 4.9), 5.6, 6.3, "spread");
  add(box(3.6, 0.22, 6.2, materials.stone, -7.2, 0, 8.6), 5.7, 6.4, "spread");
  add(box(12.4, 0.6, 0.45, materials.stone, poolX, 0, poolZ - 2.55, { edges: false }), 5.9, 6.4, "rise");
  add(box(12.4, 0.6, 0.45, materials.stone, poolX, 0, poolZ + 2.55, { edges: false }), 5.9, 6.4, "rise");
  const windows: [number, number, number, number, number][] = [
    // w, h, x, y, z  (front faces)
    [3.6, 2.5, -5.6, 0.7, 3.27],
    [2.6, 2.5, -1.4, 0.7, 3.27],
    [2.2, 2.0, 4.4, 0.9, 1.27],
    [5.2, 2.2, -3.4, 4.5, 1.82],
    [1.6, 2.2, 0.3, 4.5, 1.82],
  ];
  windows.forEach(([w, h, x, y, z], i) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    const frame = box(w + 0.24, h + 0.24, 0.12, materials.frame, 0, -0.12, 0, { edges: false });
    const pane = box(w, h, 0.14, materials.glass, 0, 0, 0.02, { edges: false });
    group.add(frame, pane);
    add(group, 6.0 + i * 0.08, 6.6 + i * 0.08, "pop");
  });

  // ---- Stage 7 · pool filled ----
  add(box(10.9, 0.42, 4.3, materials.water, poolX, 0.05, poolZ, { edges: false, shadow: false }), 6.6, 7.6, "rise");

  // ---- Stage 8 · landscaping ----
  add(box(7, 0.08, 7.5, materials.grass, 9, 0, 5.5, { edges: false, shadow: false }), 7.6, 8.2, "spread");
  add(box(6.5, 0.08, 5, materials.grass, -8.5, 0, -8, { edges: false, shadow: false }), 7.7, 8.3, "spread");
  add(box(0.8, 0.9, 13, materials.hedge, -11.2, 0, 3, { edges: false }), 7.8, 8.4, "rise");
  add(box(9, 0.9, 0.8, materials.hedge, 7.5, 0, -6.6, { edges: false }), 7.9, 8.5, "rise");

  function palm(x: number, z: number, height: number, lean: number) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    const trunkGeometry = new THREE.CylinderGeometry(0.16, 0.26, height, 7);
    trunkGeometry.translate(0, height / 2, 0);
    disposables.push(trunkGeometry);
    const trunk = new THREE.Mesh(trunkGeometry, materials.trunk);
    trunk.rotation.z = lean;
    trunk.castShadow = true;
    group.add(trunk);
    const crown = new THREE.Group();
    crown.position.set(-Math.sin(lean) * height, Math.cos(lean) * height, 0);
    const frondGeometry = new THREE.ConeGeometry(0.35, 2.6, 4);
    frondGeometry.translate(0, 1.3, 0);
    disposables.push(frondGeometry);
    for (let i = 0; i < 8; i++) {
      const frond = new THREE.Mesh(frondGeometry, materials.leaf);
      frond.rotation.set(Math.PI / 2.4, (i / 8) * Math.PI * 2, 0, "YXZ");
      frond.castShadow = true;
      crown.add(frond);
    }
    group.add(crown);
    return group;
  }
  add(palm(9.2, 3.4, 6.2, 0.08), 8.0, 8.7, "pop");
  add(palm(10.6, 6.8, 5.2, -0.12), 8.1, 8.8, "pop");
  add(palm(-9.4, 11.6, 5.8, 0.1), 8.2, 8.9, "pop");
  for (const [x, z, r] of [[7.2, 8.8, 0.9], [-9.6, -6.5, 1.1], [-7.2, -8.6, 0.8], [11, 0.2, 0.7]]) {
    const geometry = new THREE.IcosahedronGeometry(r, 1);
    geometry.translate(0, r, 0);
    disposables.push(geometry);
    const shrub = new THREE.Mesh(geometry, materials.hedge);
    shrub.position.set(x, 0, z);
    shrub.castShadow = true;
    add(shrub, 8.2, 8.9, "pop");
  }

  // ---- Blueprint ghost (built from every architectural box at its finished pose) ----
  const ghost = new THREE.Group();
  world.updateMatrixWorld(true);
  for (const source of ghostSources) {
    const lines = new THREE.LineSegments(source.userData.edges as THREE.EdgesGeometry, ghostMaterial);
    lines.applyMatrix4(source.matrixWorld);
    lines.renderOrder = 2;
    ghost.add(lines);
  }
  scene.add(ghost);

  // ---- Animation state ----
  let targetStage = 0;
  let stage = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let raf = 0;
  let running = false;
  let width = 0;
  let height = 0;

  function applyStage(s: number) {
    for (const part of parts) {
      const removal = part.until === undefined ? 1 : 1 - smooth(part.until, part.until + 0.5, s);
      const t = smooth(part.from, part.to, s) * removal;
      const visible = t > 0.001;
      part.obj.visible = visible;
      if (!visible) continue;
      switch (part.mode) {
        case "rise":
          part.obj.scale.set(1, t, 1);
          break;
        case "drop":
          part.obj.position.y = part.baseY + (1 - t) * 3.5;
          part.obj.scale.setScalar(0.92 + 0.08 * t);
          break;
        case "pop":
          part.obj.scale.setScalar(t);
          break;
        case "spread":
          part.obj.scale.set(t, 1, t);
          break;
      }
    }
    materials.walls.color.copy(concreteColor).lerp(plasterColor, smooth(5.6, 6.6, s));
    materials.slab.color.copy(concreteColor).lerp(plasterColor, smooth(5.8, 6.8, s));
    const ghostAlpha = 0.6 * (1 - smooth(4.5, 7.5, s));
    ghostMaterial.opacity = ghostAlpha;
    ghost.visible = ghostAlpha > 0.01;
    const evening = smooth(9.2, 10, s);
    materials.glass.emissiveIntensity = evening * 0.22;
    interiorGlow.intensity = evening * 26;
    sun.intensity = 2.4 - evening * 0.9;
    sun.color.setHex(0xfff1dc).lerp(new THREE.Color(0xffb27a), evening);
    hemi.intensity = 1.1 - evening * 0.35;
  }

  function placeCamera(s: number) {
    const aspect = width / Math.max(1, height);
    const narrow = aspect < 0.8 ? 1.95 : aspect < 1 ? 1.6 : aspect < 1.3 ? 1.2 : 1;
    const pullBack = smooth(8.6, 9.8, s);
    const angle = -0.75 + s * 0.085 + pointer.x * 0.12;
    const radius = (36 - s * 0.8 + pullBack * 7) * narrow;
    const elevation = 15.5 - s * 0.45 + pullBack * 2.5 - pointer.y * 1.6;
    camera.position.set(Math.sin(angle) * radius, elevation, Math.cos(angle) * radius);
    camera.lookAt(target);
  }

  // Shaders compile asynchronously (KHR_parallel_shader_compile) instead of in one
  // long blocking task on the first frame, which used to freeze scrolling ~1 s.
  let compiled = false;
  function render() {
    if (!compiled) return;
    applyStage(stage);
    placeCamera(stage);
    renderer.render(scene, camera);
  }

  function tick() {
    raf = 0;
    stage += (targetStage - stage) * 0.12;
    if (Math.abs(targetStage - stage) < 0.0005) stage = targetStage;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    render();
    const settled = stage === targetStage && Math.abs(pointer.tx - pointer.x) < 0.001 && Math.abs(pointer.ty - pointer.y) < 0.001;
    // Only keep the loop alive while something is still moving.
    if (running && !settled) raf = window.requestAnimationFrame(tick);
  }

  function wake() {
    if (running && !raf) raf = window.requestAnimationFrame(tick);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Leave the upper band of the canvas for the section heading.
    const shift = width / height > 1 ? -0.13 : -0.04;
    camera.setViewOffset(width, height, 0, height * shift, width, height);
    camera.updateProjectionMatrix();
    render();
  }

  // Every part is still visible at this point, so all programs get compiled up front.
  if (!compiled) {
    renderer.compileAsync(scene, camera).then(() => {
      compiled = true;
      render();
    });
  }
  resize();

  return {
    setProgress(s) {
      targetStage = Math.min(10, Math.max(0, s));
      wake();
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
      wake();
    },
    start() {
      running = true;
      wake();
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
