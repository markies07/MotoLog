import type { Mat } from '../../src/components/moto3d/real/materials';
import { Kit, around, bolt, lathe, mirrored, place, plate, rod, rounded, tube, type V3 } from '../moto3d/parts';
import { barrel, disc, frontCaliper, tyre, type Groove, type Wheel } from '../pcx160/wheels';

export const FRONT: Wheel = {
  x: 675, y: 263,
  tyre: [[39, 188], [46, 193], [53, 204], [56, 216], [56, 226], [51.5, 238], [43.5, 248], [31, 256.5], [16, 261.5], [0, 263]],
  rim: [[41, 194], [39, 190.5], [37.5, 182], [35, 179], [31, 177], [24, 168], [12, 163], [0, 162]],
  spokes: 164, turn: 0, hub: 33, disc: 47, size: 113,
};

export const REAR: Wheel = {
  x: -675, y: 272,
  tyre: [[52, 188], [60, 194], [67, 206], [70, 219], [69.5, 230], [64, 243], [54, 255], [39, 264.5], [20, 270.3], [0, 272]],
  rim: [[54, 194], [52, 190.5], [50, 182], [47, 179], [42, 177], [32, 168], [16, 163], [0, 162]],
  spokes: 164, turn: 0, hub: 42, disc: 0,
};

/** Long slanted cuts that meet in a V pointing forward, with a short one between them at the shoulder. */
const arrows = (groove: Groove) => {
  const pitches = 20, step = 360 / pitches;
  return [1, -1].flatMap(side => around(pitches, i => {
    const deg = step * (i + (side > 0 ? 0 : 0.5));
    return [groove(deg, 0.3, 4.5, 13, side, 4.6), groove(deg + step * 0.5, 0, 2.4, 6, side, 3.6)];
  }).flat());
};

/** Three pairs of slim spokes that fan out from the hub. `angles` are the directions of all six, `slim` how thick they are. */
export function rim(kit: Kit, wheel: Wheel, angles: number[], slim = 1) {
  const { x, y = 0, spokes, hub } = wheel, at: V3 = [x, y, 0], reach = spokes + 8;
  barrel(kit, wheel);
  for (const angle of angles) {
    const half: [number, number][] = ([[20, 14], [48, 10], [spokes * 0.62, 7], [spokes - 26, 8.5], [spokes - 8, 15], [reach, 27]] as [number, number][]).map(([r, w]) => [r, w * slim]);
    const spoke = plate([...half.map(([r, w]): [number, number] => [r, -w]), ...half.reverse().map(([r, w]): [number, number] => [r, w])], -10, 10, { bevel: 3.5, angle: 50 });
    // They stand proud at the hub and sink towards the rim
    const p = spoke.getAttribute('position');
    for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) * (1.9 - 0.9 * Math.min(Math.max((p.getX(k) * 1000 - 34) / (spokes - 34), 0), 1)));
    kit.add('wheel', spoke.rotateZ((angle * Math.PI) / 180).translate(x / 1000, y / 1000, 0));
  }
  kit.add('wheel', lathe([[0, -34], [hub * 0.85, -34], [hub, -29], [hub * 1.08, -20], [hub * 1.08, 20], [hub, 29], [hub * 0.85, 34], [hub * 0.55, 34], [hub * 0.5, 28], [0, 28]], at, [0, 0, 1], 36, 30));
}

export function frontWheel(kit: Kit, angles = [51, 89, 170, 206, 290, 330], slim = 1) {
  const at: V3 = [FRONT.x, FRONT.y!, 0];
  tyre(kit, FRONT, arrows); rim(kit, FRONT, angles, slim); disc(kit, FRONT);
  // Spacers on both sides
  kit.add('satin', lathe([[0, 34], [16, 34], [16, 56], [12, 58], [12, 84], [0, 84]], at, [0, 0, 1], 22, 30), lathe([[0, 34], [22, 34], [22, 44], [12, 48], [12, 84], [0, 84]], at, [0, 0, -1], 22, 30));
}

export function rearWheel(kit: Kit, angles = [0, 38, 120, 158, 240, 281], slim = 1) {
  const at: V3 = [REAR.x, REAR.y!, 0];
  tyre(kit, REAR, arrows); rim(kit, REAR, angles, slim);
  // Brake drum on the left, hub cover with its bolts on the right
  kit.add('wheel', lathe([[0, -62], [74, -62], [77, -56], [77, -28], [66, -18], [0, -18]], at, [0, 0, 1], 40, 30));
  kit.add('satin', lathe([[0, 28], [34, 28], [34, 40], [28, 44], [0, 44]], at, [0, 0, 1], 28, 30));
}

/** A finished part from another bike, mirrored to the other side and moved. */
export function flipped(part: (kit: Kit) => void, turn: number, about: V3, shift: V3) {
  const from = new Kit(), to = new Kit();
  part(from);
  for (const [mat, g] of from.finish()) to.add(mat as Mat, place(mirrored(g), { turn: [0, 0, turn], about, shift }));
  return to;
}

/** Front caliper behind the right fork leg: the one of the PCX, turned round the axle. */
export const caliper = () => flipped(frontCaliper, -17, [657.5, 250, 0], [17.5, 13, 0]);

/** Arm on the right that carries the rear axle, with its nut. */
export function rearArm(kit: Kit) {
  const { x, y = 0 } = REAR, z = 74;
  kit.add('alloy', plate(rounded([[x - 34, y + 6], [x - 20, y + 32], [x + 14, y + 36], [-560, 318], [-500, 318], [-500, 262], [-560, 250], [x + 26, y - 26], [x - 14, y - 32]], 10), z - 14, z + 8, { bevel: 4 }));
  kit.add('satin', lathe([[0, 0], [32, 0], [32, 8], [25, 13], [0, 13]], [x, y, z + 6], [0, 0, 1], 28, 30));
  kit.add('chrome', bolt([x, y, z + 18], [0, 0, 1], 15, 12), rod([x, y, z + 28], [x, y, z + 36], 8, 8, 14, 1));
  for (const [dx, dy] of [[-26, 22], [24, 26], [22, -20]]) kit.add('chrome', bolt([x + dx, y + dy, z + 8], [0, 0, 1], 7, 6));
  kit.add('rubber', tube([[x - 20, y + 40, z], [-640, 350, z + 6], [-560, 372, z + 8]], 4, { sides: 8 }));
}
