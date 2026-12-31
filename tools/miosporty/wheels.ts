import { Kit, around, bolt, lathe, plate, rod, rounded, tube, type V3 } from '../moto3d/parts';
import { barrel, tyre, type Groove, type Wheel } from '../pcx160/wheels';
import { seen } from './photo';

export const FRONT: Wheel = {
  x: 620, y: 238,
  tyre: [[27, 180], [32, 185], [36, 196], [37.5, 207], [37, 215], [33.5, 224], [27, 231], [18, 235.5], [9, 237.6], [0, 238]],
  rim: [[27, 185], [26, 182], [25, 174], [23, 171], [19, 169], [13, 161], [6, 157], [0, 156]],
  spokes: 158, turn: -90, hub: 30, disc: 47,
};

export const REAR: Wheel = {
  x: -620, y: 246,
  tyre: [[31, 180], [36, 186], [41, 198], [43, 211], [42.5, 220], [38, 230.5], [30, 238.5], [20, 243.5], [10, 245.6], [0, 246]],
  rim: [[31, 185], [30, 182], [29, 174], [26, 171], [22, 168], [15, 160], [7, 156], [0, 155]],
  spokes: 157, turn: -62, hub: 38, disc: 0,
};

/** Slanted cuts from the shoulders that almost meet in the middle; the front tyre has a zigzag line between them. */
const slashes = (front: boolean) => (groove: Groove) => {
  const pitches = front ? 26 : 22, step = 360 / pitches;
  return [1, -1].flatMap(side => around(pitches, i => {
    const deg = step * (i + (side > 0 ? 0 : 0.5));
    return front
      ? [groove(deg, 0.4, 4.2, 11, side, 3.4), groove(deg + step / 2, 1.8, 3.6, 6, side, 2.6), groove(deg, 4.72, 4.98, step / 2, side, 2.6), groove(deg + step, 4.72, 4.98, -step / 2, side, 2.6)]
      : [groove(deg, 0, 4.8, 13, side, 4.4), groove(deg + step / 2, 0, 1.6, 2.4, side, 3.2), groove(deg + step / 2 + 3, 2.4, 4, 5, side, 3)];
  }).flat());
};

/** Five slim spokes with a recess in each foot, slightly swept. */
function rim(kit: Kit, wheel: Wheel) {
  const { x, y = 0, spokes, turn, hub } = wheel, at: V3 = [x, y, 0], reach = spokes + 8;
  barrel(kit, wheel);
  const bend = (r: number) => 9 * Math.sin((Math.PI * (r - 24)) / (reach - 24));
  const half: [number, number][] = [[24, 21], [46, 15], [74, 12], [104, 12.5], [130, 15.5], [spokes - 8, 20], [reach, 31]];
  const inner: [number, number][] = [[92, 4.5], [110, 6.5], [134, 9], [spokes - 9, 12]];
  const shape = (list: [number, number][]) => [...list.map(([r, w]): [number, number] => [r, bend(r) - w]), ...[...list].reverse().map(([r, w]): [number, number] => [r, bend(r) + w])];
  for (let i = 0; i < 5; i++) {
    const turned = (g: ReturnType<typeof plate>) => g.rotateZ(((turn + i * 72) * Math.PI) / 180).translate(x / 1000, y / 1000, 0);
    const spoke = plate(shape(half), -11, 11, { bevel: 3.5, angle: 50, holes: [rounded(shape(inner), 4)] }), web = plate(shape(inner), -4, 4), p = spoke.getAttribute('position');
    // They stand proud at the hub and sink towards the rim
    for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) * (1.9 - 1.0 * Math.min(Math.max((p.getX(k) * 1000 - 34) / (spokes - 34), 0), 1)));
    kit.add('wheel', turned(spoke), turned(web));
  }
  kit.add('wheel', lathe([[0, -34], [hub * 0.8, -34], [hub * 0.95, -30], [hub * 1.05, -22], [hub * 1.05, 22], [hub * 0.95, 30], [hub * 0.8, 34], [hub * 0.5, 34], [hub * 0.46, 28], [0, 28]], at, [0, 0, 1], 36, 30));
}

const polar = (r: number, deg: number): [number, number] => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];

export function frontWheel(kit: Kit) {
  const { x, y = 0, disc: z } = FRONT;
  tyre(kit, FRONT, slashes(true)); rim(kit, FRONT);
  // Brake disc: pairs of drilled holes, and triangular windows round the hub
  const holes: [number, number][][] = [around(26, i => polar(29, i * 360 / 26))];
  const drill = (r: number, deg: number, size: number) => { const [cx, cy] = polar(r, deg); holes.push(around(8, i => { const [dx, dy] = polar(size, i * 45); return [cx + dx, cy + dy]; })); };
  for (let i = 0; i < 8; i++) {
    holes.push(rounded([polar(38, i * 45 - 9), polar(57, i * 45 - 14), polar(59, i * 45), polar(57, i * 45 + 14), polar(38, i * 45 + 9)], 4));
    for (const [r, d, size] of [[89, 3, 3.2], [79, 12, 3.2], [89, 21, 3.2], [71, 27, 2.8], [80, 36, 3.2]]) drill(r, i * 45 + d, size);
  }
  kit.add('steel', plate(around(60, i => polar(96, i * 6)), z - 2, z + 2, { holes }).translate(x / 1000, y / 1000, 0));
  kit.add('chrome', ...around(4, i => { const [dx, dy] = polar(35, i * 90 + 22); return bolt([x + dx, y + dy, z + 2], [0, 0, 1], 7, 5, false); }));
  kit.add('wheel', lathe([[0, 0], [30, 0], [30, 14], [0, 14]], [x, y, z - 16], [0, 0, 1], 30, 30));
  // Bearing seal and spacer on the right, speedometer drive on the left
  kit.add('satin', lathe([[0, 0], [17, 0], [17, 13], [11, 14], [11, 28], [0, 28]], [x, y, z], [0, 0, 1], 22, 30), lathe([[0, 0], [30, 0], [30, 8], [24, 20], [13, 22], [13, 34], [0, 34]], [x, y, -36], [0, 0, -1], 26, 30));
}

export function rearWheel(kit: Kit) {
  const at: V3 = [REAR.x, REAR.y!, 0];
  tyre(kit, REAR, slashes(false)); rim(kit, REAR);
  // Brake drum on the left, axle nut on the right
  kit.add('wheel', lathe([[0, -52], [72, -52], [74, -46], [74, -20], [66, -14], [0, -14]], at, [0, 0, 1], 40, 30));
  kit.add('satin', lathe([[0, 28], [22, 28], [22, 42], [15, 48], [0, 48]], at, [0, 0, 1], 24, 30)).add('chrome', bolt([at[0], at[1], 47], [0, 0, 1], 12, 10));
}

/** Front caliper behind the right fork leg, with its hose. */
export function caliper(kit: Kit) {
  const z = FRONT.disc, at = (x: number, y: number) => seen([x, y, z + 20]).slice(0, 2) as [number, number];
  const body = rounded([at(522, 262), at(560, 272), at(584, 256), at(584, 214), at(560, 196), at(526, 206)], 10);
  kit.add('satin', plate(body, z + 5, z + 26, { bevel: 4 }), plate(body.map(([x, y]) => [553 + (x - 553) * 0.94, 235 + (y - 235) * 0.94]), z - 18, z - 5, { bevel: 4 }), plate(rounded([at(518, 256), at(534, 262), at(534, 206), at(518, 210)], 4), z - 14, z + 22, { bevel: 2 }));
  const [px, py] = at(556, 236);
  kit.add('satin', lathe([[0, 0], [22, 0], [22, 9], [19, 12], [13, 12], [12, 10], [0, 10]], [px, py, z + 24], [0, 0, 1], 28, 30));
  // Bracket on the fork leg
  kit.add('satin', plate(rounded([at(548, 288), at(566, 290), at(622, 226), at(606, 200), at(588, 204), at(580, 250)], 7), z + 6, z + 16, { bevel: 2 }));
  for (const [x, y] of [at(554, 280), at(585, 206)]) kit.add('chrome', bolt([x, y, z + 16], [0, 0, 1], 7.5, 8));
  kit.add('rubber', tube([[...at(526, 224), z + 24], [...at(510, 250), z + 34], [...at(494, 300), z + 42], [...at(486, 370), z + 44], [...at(478, 440), z + 36], [...at(480, 500), z + 20]] as V3[], 4.5, { sides: 8 }), rod([...at(516, 216), z + 22] as V3, [...at(530, 228), z + 24] as V3, 6, 5, 10));
}
