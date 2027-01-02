import type * as THREE from 'three';
import { Kit, around, decal, lathe, onPlane, plate, stroke, type Frame, type V3 } from '../moto3d/parts';
import type { Outline } from '../pcx160/badges';
import { seen } from './photo';

/** The maker's bold capitals, 10 units high, as pen strokes. */
const CAPITALS: Record<string, [Outline[], number]> = {
  Y: [[[[0, 10], [5, 5], [10, 10]], [[5, 5], [5, 0]]], 11],
  A: [[[[0, 0], [5, 10], [10, 0]], [[2.4, 3], [7.6, 3]]], 11],
  M: [[[[0, 0], [0, 10], [5, 3], [10, 10], [10, 0]]], 12],
  H: [[[[0, 0], [0, 10]], [[9, 0], [9, 10]], [[0, 5], [9, 5]]], 11],
};
export const maker = (length: number, height: number): Outline[] => {
  const total = [...'YAMAHA'].reduce((sum, c) => sum + CAPITALS[c][1] + 1.6, -1.6);
  let x = 0;
  return [...'YAMAHA'].flatMap(c => { const at = x; x += CAPITALS[c][1] + 1.6; return CAPITALS[c][0].flatMap(line => stroke(line.map(([px, py]): [number, number] => [((at + px) / total) * length, (py / 10) * height]), height * 0.24)); });
};

/** Points on a smooth curve through the given ones. */
const curl = (p: Outline, steps = 5): Outline => p.slice(1).flatMap((b, i) => {
  const a = p[i], before = p[i - 1] ?? a, after = p[i + 2] ?? b;
  return around(steps, (k): [number, number] => { const t = k / steps; return [0, 1].map(c => 0.5 * (2 * a[c] + (b[c] - before[c]) * t + (2 * before[c] - 5 * a[c] + 4 * b[c] - after[c]) * t * t + (3 * a[c] - before[c] - 3 * b[c] + after[c]) * t ** 3)) as [number, number]; });
}).concat([p[p.length - 1]]);

/** "sporty" as brush lettering, about 100 long and 24 high, underlined by the tail of the y. */
const SCRIPT: Outline[] = ([
  [[20, 28], [14, 30], [7, 25], [9, 19], [16, 14], [14, 6], [5, 3], [0, 8]],
  [[25, 18], [23, 4], [20, -12]], [[24, 14], [30, 19], [36, 14], [34, 5], [28, 3], [23, 7]],
  [[49, 19], [42, 14], [43, 5], [50, 3], [56, 9], [54, 17], [49, 19]],
  [[62, 18], [61, 3]], [[61.5, 11], [66, 18], [71, 17]],
  [[78, 28], [76, 10], [79, 3], [84, 4]], [[71, 19], [85, 20]],
  [[89, 19], [88, 9], [93, 5], [100, 10]], [[102, 20], [100, 4], [94, -9], [76, -15], [48, -12]],
] as Outline[]).flatMap(line => stroke(curl(line), 4.6));

/** "mio" in slanted square letters, about 60 long and 12 high. */
const MIO: Outline[] = ([
  [[0, 0], [0, 11], [22, 11], [22, 0]], [[11, 11], [11, 0]], [[31, 0], [31, 11]], [[40, 0], [40, 11], [57, 11], [57, 0], [40, 0]],
] as Outline[]).flatMap(line => stroke(line.map(([x, y]): [number, number] => [x + y * 0.5, y]), 3.6));

/** Emblems, lettering and stripes, each laid on the panel it belongs to. */
export function badges(kit: Kit, on: { apron: THREE.BufferGeometry; paint: THREE.BufferGeometry; tail: THREE.BufferGeometry }) {
  // Tail: it drops towards the front. Lettering has to read forwards on both sides, so each has its own frame
  const slope: V3 = [0.912, -0.41, 0], up: V3 = [0.41, 0.912, 0], frame = (x: number, y: number, z: number, length: number, side: number): Frame => {
    const [px, py] = seen([x, y, z]);
    return side > 0 ? { at: [px, py, 0], right: slope, up } : { at: [px + slope[0] * length, py + slope[1] * length, 0], right: [-slope[0], -slope[1], 0], up };
  };
  const moved = (o: Outline, dx: number, dy: number) => o.map(([x, y]): [number, number] => [x + dx, y + dy]);
  for (const side of [1, -1]) {
    // Glossy colours: white script across the crease and a yellow "mio" on it; matte ones: just a small "mio"
    kit.add('badge', decal(on.tail, SCRIPT.map(o => o.map(([x, y]): [number, number] => [x * 1.12, y * 1.12])), 1, frame(-668, 672, 150, 114, side)));
    kit.add('gold', decal(on.tail, MIO.map(o => moved(o, 54, 30)), 1.8, frame(-668, 672, 150, 114, side)));
    kit.add('bracket', decal(on.paint, MIO.map(o => o.map(([x, y]): [number, number] => [x * 1.2, y])), 1, frame(-500, 620, 172, 74, side)));
    kit.add('white', decal(on.apron, maker(62, 11), 0.7, side > 0 ? { at: seen([468, 578, 181]), right: [0.95, -0.31, 0], up: [0.31, 0.95, 0] } : { at: seen([530, 556, 181]).map((c, i) => (i === 2 ? -c : c)) as V3, right: [-0.95, 0.31, 0], up: [0.31, 0.95, 0] }));
  }
  // Slanted bands where the graphics fade into the paint
  const band = (x: number, w: number): [number, number][] => [[x, 700], [x + w, 700], [x + w + 90, 440], [x + 90, 440]];
  kit.both('accent', decal(on.paint, [band(-520, 26), band(-478, 14), band(-452, 7)], 0.5));
  // Round emblem on the dome
  const at: V3 = [438, 838, 0], face: V3 = [0.72, 0.69, 0], flat = (g: THREE.BufferGeometry, lift: number) => onPlane(g, [at[0] + face[0] * lift, at[1] + face[1] * lift, 0], [0, 0, -1], [-0.69, 0.72, 0]);
  kit.add('chrome', lathe([[0, -8], [15, -8], [15, 2], [13, 4], [11.5, 4], [11.5, 2.5], [0, 2.5]], at, face, 32, 30));
  kit.add('silver', ...around(3, i => flat(plate([[-1.3, 1], [1.3, 1], [1.3, 8.5], [3, 8.5], [3, 10.5], [-3, 10.5], [-3, 8.5], [-1.3, 8.5]], 0, 0.8).rotateZ((i * Math.PI * 2) / 3), 2.6)));
  // Two studs above the nostrils
  kit.both('chrome', lathe([[0, -4], [9, -4], [9, 1.5], [7, 3], [5, 3], [5, 1], [0, 1]], [552, 747, 32], [0.62, 0.78, 0.05], 22, 30));
}

/** The maker's name pressed into the belt case. */
export function engineBadge(kit: Kit) {
  const [x, y] = seen([-528, 238, 217]), c = Math.cos(-0.05), n = Math.sin(-0.05);
  // Seen from the left, so x runs backwards
  kit.add('seam', ...maker(92, 14).map(o => plate(o.map(([px, py]): [number, number] => [x - (px * c - py * n), y + px * n + py * c]), -217.6, -216)));
}
