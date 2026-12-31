/**
 * Flat 2D drawing of the empty plot, shown while three.js loads.
 *
 * It projects the plinth, its grid and the plan outline with the exact camera
 * siteScene.ts uses for its first frame (same fov, target, distance and angle),
 * so when the 3D canvas fades in it lands on top of the drawing instead of
 * jumping. Plain math, no three.js, so it costs nothing to ship.
 * Keep the numbers in sync with siteScene.ts (plinth, grid, plan, camera).
 */

type V3 = [number, number, number];

const FOV = 30;
const TARGET: V3 = [1.3, 2.7, 0];
const START_ANGLE = 0.62;
const START_ELEVATION = 0.34;

// Plinth top (13.1 × 11.1 centred on x 0.5), its 0.5 thick side, grid 11 × 11 in 0.5 steps.
const PX0 = 0.5 - 6.55, PX1 = 0.5 + 6.55, PZ0 = -5.55, PZ1 = 5.55, PB = -0.5;
const G0 = 0.5 - 5.5, G1 = 0.5 + 5.5, GZ = 5.5, GSTEP = 0.5;
// The villa's footprint, drawn first in the 3D "plan" stage.
const PLAN = { x0: -4.1, z0: -3.0, x1: 4.9, z1: 2.6 };

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export type PlotSketch = { top: string; sides: string; grid: string; plan: string };

export function plotSketch(width: number, height: number): PlotSketch {
  const aspect = width / height;
  const base = aspect < 1.2 ? 29.5 : Math.max(29.5, 7.7 / (Math.tan((15 * Math.PI) / 180) * aspect));
  const look: V3 = [TARGET[0], TARGET[1] + (aspect < 1.2 ? 1.0 : 0), TARGET[2]];
  const flat = base / Math.sqrt(1 + START_ELEVATION * START_ELEVATION);
  const eye: V3 = [
    look[0] + Math.sin(START_ANGLE) * flat,
    look[1] + flat * START_ELEVATION,
    look[2] + Math.cos(START_ANGLE) * flat,
  ];
  const f = norm(sub(look, eye));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const k = Math.tan((FOV * Math.PI) / 360);

  const p = (x: number, y: number, z: number) => {
    const d = sub([x, y, z], eye);
    const depth = dot(d, f);
    const sx = (dot(d, r) / (depth * k * aspect) + 1) * 0.5 * width;
    const sy = (1 - dot(d, u) / (depth * k)) * 0.5 * height;
    return `${sx.toFixed(1)} ${sy.toFixed(1)}`;
  };
  const quad = (a: string, b: string, c: string, d: string) => `M${a}L${b}L${c}L${d}Z`;
  const line = (a: string, b: string) => `M${a}L${b}`;

  const top = quad(p(PX0, 0, PZ0), p(PX1, 0, PZ0), p(PX1, 0, PZ1), p(PX0, 0, PZ1));
  // The camera starts on the +x / +z side, so those two faces of the slab show.
  const sides =
    quad(p(PX0, 0, PZ1), p(PX1, 0, PZ1), p(PX1, PB, PZ1), p(PX0, PB, PZ1)) +
    quad(p(PX1, 0, PZ0), p(PX1, 0, PZ1), p(PX1, PB, PZ1), p(PX1, PB, PZ0));

  let grid = "";
  for (let v = G0; v <= G1 + 1e-6; v += GSTEP) grid += line(p(v, 0, -GZ), p(v, 0, GZ));
  for (let v = -GZ; v <= GZ + 1e-6; v += GSTEP) grid += line(p(G0, 0, v), p(G1, 0, v));

  const plan = quad(p(PLAN.x0, 0.02, PLAN.z0), p(PLAN.x1, 0.02, PLAN.z0), p(PLAN.x1, 0.02, PLAN.z1), p(PLAN.x0, 0.02, PLAN.z1));
  return { top, sides, grid, plan };
}
