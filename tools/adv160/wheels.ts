import { Kit, around, lathe, plate, type V3 } from '../moto3d/parts';
import { AXLE_Y, barrel, disc, tyre, type Groove, type Wheel } from '../pcx160/wheels';

const FRONT: Wheel = {
  x: 662, y: 263,
  tyre: [[39, 188], [46, 193], [53, 204], [57, 216], [57.5, 226], [53, 237], [45, 247], [32, 256], [16, 261.5], [0, 263]],
  rim: [[41, 194], [39, 190.5], [37.5, 182], [35, 179], [31, 177], [24, 168], [12, 163], [0, 162]],
  spokes: 164, turn: 0, hub: 38, disc: -47, size: 120,
};

const REAR: Wheel = {
  x: -662, y: AXLE_Y,
  tyre: [[46, 175], [54, 181], [61, 192], [64.5, 205], [65, 217], [61, 228], [52, 239.5], [38, 248.5], [20, 254], [0, 256]],
  rim: [[49.5, 181], [47.5, 177.5], [45.5, 168], [42, 164.5], [37, 162], [28, 153], [14, 147], [0, 146]],
  spokes: 148, turn: 14, hub: 46, disc: 62,
};

/** Big dual-purpose blocks: straight cuts across the shoulder, a zigzag inside them and V-shaped cuts over the middle. */
const blocks = (groove: Groove) => {
  const pitches = 22, step = 360 / pitches, half = step / 2;
  return [1, -1].flatMap(side => around(pitches, i => {
    const deg = step * (i + (side > 0 ? 0 : 0.18));
    return [
      groove(deg, 0, 2.5, 1.5, side, 8), groove(deg + half, 0, 1.1, 0.6, side, 3.5),
      groove(deg + 1.5, 2.5, 3.2, half, side, 6), groove(deg + step + 1.5, 2.5, 3.2, -half, side, 6),
      groove(deg + 1.5 + half, 3.2, 5, -5.5, side, 7),
    ];
  }).flat());
};

/** Five pairs of slim parallel spokes. */
function rim(kit: Kit, wheel: Wheel) {
  const { x, y = AXLE_Y, spokes, turn, hub } = wheel, at: V3 = [x, y, 0], apart = 25;
  barrel(kit, wheel);
  for (let i = 0; i < 5; i++) for (const side of [1, -1]) {
    // Wide at the hub, slim in the middle, flared where it meets the rim
    const reach = spokes + 8, near = 24, half: [number, number][] = [[near, 10], [56, 7], [spokes * 0.7, 4.8], [spokes - 16, 5.6], [reach, 13]];
    const outline = [...half.map(([r, w]): [number, number] => [r, apart + w]), ...half.reverse().map(([r, w]): [number, number] => [r, apart - w])].map(([r, w]): [number, number] => [r, w * side]);
    const spoke = plate(side > 0 ? outline : outline.reverse(), -10, 10, { bevel: 3, angle: 50 });
    // They stand proud at the hub and sink towards the rim
    const p = spoke.getAttribute('position');
    for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) * (1.9 - 1.0 * Math.min(Math.max((p.getX(k) * 1000 - 40) / (spokes - 40), 0), 1)));
    kit.add('wheel', spoke.rotateZ(((turn + i * 72) * Math.PI) / 180).translate(x / 1000, y / 1000, 0));
  }
  kit.add('wheel', lathe([[0, -36], [hub * 0.8, -36], [hub * 0.95, -31], [hub * 1.05, -24], [hub * 1.05, 24], [hub * 0.95, 31], [hub * 0.8, 36], [hub * 0.52, 36], [hub * 0.48, 30], [0, 30]], at, [0, 0, 1], 36, 30));
}

export function frontWheel(kit: Kit) {
  const at: V3 = [FRONT.x, FRONT.y!, 0];
  tyre(kit, FRONT, blocks); rim(kit, FRONT); disc(kit, FRONT);
  kit.add('satin', lathe([[0, 34], [9, 34], [9, 60], [13, 60], [13, 84], [0, 84]], at, [0, 0, 1], 18, 30), lathe([[11, 30], [18, 30], [18, 37], [16, 38.5], [11, 38.5], [11, 30]], at, [0, 0, 1], 24, 30));
}

export function rearWheel(kit: Kit) {
  tyre(kit, REAR, blocks); rim(kit, REAR); disc(kit, REAR);
}
