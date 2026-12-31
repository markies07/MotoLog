import type * as THREE from 'three';
import { Kit, around, bolt, lathe, plate, rod, rounded, tube, type V3 } from '../moto3d/parts';
import { ribbon } from '../moto3d/subd';

/** Everything that differs between the 14" front and the 13" rear wheel, in millimetres. */
export interface Wheel {
  /** Axle position along the bike, and its height if it is not the usual one. */
  x: number;
  y?: number;
  /** Half tyre section as [distance from the centre line, radius], bead to crown. */
  tyre: [number, number][];
  /** Half rim section, flange to the middle of the well. */
  rim: [number, number][];
  /** Radius where the spokes meet the rim. */
  spokes: number;
  /** Direction of the first spoke in degrees. */
  turn: number;
  hub: number;
  /** Side of the brake disc and its distance from the centre line. */
  disc: number;
  /** Radius of the brake disc. */
  size?: number;
}

/** Axle height with the bike standing on its wheels. */
export const AXLE_Y = 250;

const FRONT: Wheel = {
  x: 657.5,
  tyre: [[38, 188], [45, 193], [51, 202], [54.5, 212], [55, 220], [51, 229], [43, 239], [31, 247.5], [16, 252.5], [0, 254.5]],
  rim: [[41, 194], [39, 190.5], [37.5, 182], [35, 179], [31, 177], [24, 168], [12, 163], [0, 162]],
  spokes: 160, turn: 6, hub: 38, disc: -47,
};

const REAR: Wheel = {
  x: -657.5,
  tyre: [[46, 175], [54, 181], [61, 192], [64.5, 205], [65, 217], [61, 228], [52, 239.5], [38, 248.5], [20, 254], [0, 256]],
  rim: [[49.5, 181], [47.5, 177.5], [45.5, 168], [42, 164.5], [37, 162], [28, 153], [14, 147], [0, 146]],
  spokes: 144, turn: 3, hub: 46, disc: 62,
};

/** [radius, degrees from the spoke] to a point in the side view. */
const polar = (r: number, deg: number): [number, number] => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];

/** Full section from a half one: bottom to top, outside facing out. */
const section = (half: [number, number][]) => [...half.map(([z, r]): [number, number] => [r, -z]), ...half.slice(0, -1).reverse().map(([z, r]): [number, number] => [r, z])];

/** Cuts one groove: where it starts in degrees, from and to which point of the tyre section, how far it sweeps round, side and width. */
export type Groove = (deg: number, from: number, to: number, sweep: number, side: number, width: number) => THREE.BufferGeometry;

/** Every pitch has a long and a medium curved groove with short sipes at the shoulder, handed left and right. */
const roadTread = (groove: Groove) => {
  const pitches = 19, step = 360 / pitches, cuts: THREE.BufferGeometry[] = [];
  for (const side of [1, -1]) for (let i = 0; i < pitches; i++) {
    const deg = step * (i + (side > 0 ? 0 : 0.5));
    cuts.push(groove(deg, 0, 4.5, 20, side, 5), groove(deg + step * 0.36, 0, 1.2, 1.6, side, 3.4), groove(deg + step * 0.7, 0, 1.2, 1.6, side, 3.4), groove(deg + step * 0.52, 1.7, 3.5, 6, side, 4), groove(deg + step * 0.86, 1.9, 2.9, 3, side, 3.6));
  }
  return cuts;
};

export function tyre(kit: Kit, { x, y = AXLE_Y, tyre: half }: Wheel, tread = roadTread) {
  kit.add('rubber', lathe(section(half), [x, y, 0], [0, 0, 1], 72, 60));
  const lines = half.slice(4), reach = lines.length - 1;
  const spot = (t: number) => {
    const i = Math.min(Math.floor(t), reach - 1), k = t - i;
    return [0, 1].map(c => lines[i][c] + (lines[i + 1][c] - lines[i][c]) * k);
  };
  const groove: Groove = (deg, from, to, sweep, side, width) => {
    const points: V3[] = [], normals: V3[] = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, [z, r] = spot(from + (to - from) * u), [z1, r1] = spot(Math.min(from + (to - from) * u + 0.2, reach)), [z0, r0] = spot(Math.max(from + (to - from) * u - 0.2, 0));
      const a = ((deg + sweep * u ** 1.7) * Math.PI) / 180, len = Math.hypot(z1 - z0, r1 - r0) || 1, nr = (z0 - z1) / len, nz = (r1 - r0) / len;
      points.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z * side]);
      normals.push([Math.cos(a) * nr, Math.sin(a) * nr, nz * side]);
    }
    return ribbon(points, normals, width, 0.45);
  };
  kit.add('seam', ...tread(groove));
  // Raised line on the side wall
  for (const side of [1, -1]) {
    const [z, r] = half[2], [z1, r1] = half[3];
    kit.add('rubber', lathe([[r + 2, 0], [r + 4, 1.4], [r + 7, 1.4], [r + 9, 0]], [x, y, side * (z + ((z1 - z) * 5) / (r1 - r) - 0.4)], [0, 0, side], 72, 25));
  }
}

/** Barrel as seen between the spokes, then the rolled lip on both edges. */
export function barrel(kit: Kit, { x, y = AXLE_Y, rim: half }: Wheel) {
  const at: V3 = [x, y, 0], [H, R] = half[0];
  kit.add('wheel', lathe(section(half).reverse(), at, [0, 0, 1], 72, 28));
  for (const side of [1, -1]) kit.add('wheel', lathe([[R - 6, H - 4], [R + 1, H - 5], [R + 2, H], [R, H + 2], [R - 4, H + 1.5], [R - 6, H - 4]], at, [0, 0, side], 72, 30));

}

function rim(kit: Kit, wheel: Wheel) {
  const { x, spokes, turn, hub } = wheel, at: V3 = [x, AXLE_Y, 0], bore = hub * 0.55;
  barrel(kit, wheel);
  // Five Y-shaped spokes: a plate with a small window in every fork and a large one between neighbours
  const k = spokes / 160, holes: [number, number][][] = [];
  for (let i = 0; i < 5; i++) {
    const a = turn + i * 72, w = (r: number, deg: number) => polar(r > 120 ? r * k : r * (0.35 + 0.65 * k), a + deg);
    holes.push(rounded([w(51, 18), w(110, 11), w(160, 43.6), w(161.5, 51), w(159, 59), w(104, 66.8), w(51, 51)], 9));
    holes.push(rounded([w(123, 7.5), w(133, -2.4), w(159, -4), w(162, 4), w(162, 22), w(155, 38.6)], 7));
  }
  // A bore in the middle gives the triangles somewhere to go, so that the plate can rise towards the hub
  holes.push(around(20, i => polar(bore, i * 18)));
  const disc = Array.from({ length: 60 }, (_, i) => polar(spokes + 12, i * 6));
  const web = plate(disc, -11, 11, { bevel: 3, holes, angle: 50 });
  // (the plate runs on into the rim, so the bevelled windows stay clear of its edge)
  // The spokes stand proud at the hub and sink towards the rim
  const p = web.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i)) * 1000, t = Math.min(Math.max((r - 50) / (spokes - 50), 0), 1), u = Math.min(Math.max((r - bore) / (50 - bore), 0), 1);
    p.setZ(i, p.getZ(i) * (r < 50 ? 2.6 - 1.2 * u : 1.4 - 0.7 * t));
  }
  web.translate(x / 1000, AXLE_Y / 1000, 0);
  kit.add('wheel', web);
  kit.add('wheel', lathe([[0, -36], [hub * 0.62, -36], [hub * 0.7, -33], [hub * 0.72, -20], [hub * 0.72, 20], [hub * 0.7, 33], [hub * 0.62, 36], [hub * 0.52, 36], [hub * 0.48, 30], [0, 30]], at, [0, 0, 1], 36, 30));
}

/** Drilled brake disc with its slotted carrier, bolts and the toothed ring of the ABS sensor. */
export function disc(kit: Kit, { x, y = AXLE_Y, disc: z, size = 110 }: Wheel) {
  const holes: [number, number][][] = [], out = Math.sign(z), at: V3 = [x, y, 0];
  const drill = (r: number, deg: number, size: number) => {
    const [cx, cy] = polar(r, deg);
    holes.push(Array.from({ length: 8 }, (_, i) => { const [dx, dy] = polar(size, i * 45); return [cx + dx, cy + dy]; }));
  };
  for (let i = 0; i < 12; i++) { drill(size - 7, i * 30, 3.4); drill(size - 16, i * 30 + 10, 3.4); drill(size - 25.5, i * 30 + 20, 3.4); }
  for (let i = 0; i < 25; i++) if (i % 5) holes.push(rounded([polar(53, i * 14.4 - 3), polar(68, i * 14.4 + 4), polar(68, i * 14.4 + 9), polar(53, i * 14.4 + 3.6)], 2));
  holes.push(around(30, i => polar(43, i * 12)));
  kit.add('steel', plate(around(60, i => polar(size, i * 6)), z - 2, z + 2, { holes }).translate(x / 1000, y / 1000, 0));
  kit.add('chrome', ...around(5, i => { const [dx, dy] = polar(61, i * 72); return bolt([x + dx, y + dy, z + out * 2], [0, 0, out], 6.5, 5); }));
  // Sensor ring
  kit.add('alloy', lathe([[31, 0], [43, 0], [43, 2.5], [31, 2.5], [31, 0]], [x, y, z + out * 2], [0, 0, out], 40, 20));
  kit.add('seam', ...around(36, i => { const [ax, ay] = polar(33.5, i * 10), [bx, by] = polar(41, i * 10); return ribbon([[x + ax, y + ay, z + out * 4.6], [x + bx, y + by, z + out * 4.6]], [[0, 0, out], [0, 0, out]], 2.4, 0.3); }));
  kit.add('wheel', lathe([[0, 0], [44, 0], [44, 8], [30, 14], [0, 14]], at, [0, 0, out], 30, 30).translate(0, 0, (z - out * 16) / 1000));
}

export function frontWheel(kit: Kit) {
  tyre(kit, FRONT); rim(kit, FRONT); disc(kit, FRONT);
  // Bearing seal and spacer on the right
  kit.add('satin', lathe([[0, 34], [9, 34], [9, 60], [13, 60], [13, 86], [0, 86]], [FRONT.x, AXLE_Y, 0], [0, 0, 1], 18, 30));
  kit.add('satin', lathe([[11, 30], [18, 30], [18, 37], [16, 38.5], [11, 38.5], [11, 30]], [FRONT.x, AXLE_Y, 0], [0, 0, 1], 24, 30));
}

export function rearWheel(kit: Kit) {
  tyre(kit, REAR); rim(kit, REAR); disc(kit, REAR);
}

/** Front caliper behind the left fork leg, with its bracket and hose. */
export function frontCaliper(kit: Kit) {
  const z = FRONT.disc, body: [number, number][] = rounded([[522, 290], [552, 302], [586, 290], [594, 236], [586, 206], [560, 192], [530, 198], [516, 236]], 10);
  kit.add('satin', plate(body, z - 32, z - 5, { bevel: 5 }), plate(body.map(([x, y]) => [554 + (x - 554) * 0.92, 246 + (y - 246) * 0.92]), z + 5, z + 22, { bevel: 4 }));
  kit.add('satin', plate(rounded([[514, 284], [532, 290], [530, 204], [512, 208]], 5), z - 24, z + 14, { bevel: 3 }));
  // Smooth outer face and the two slide pins behind it
  kit.add('satin', plate(rounded([[533, 279], [570, 281], [577, 196], [541, 192]], 14, 5), z - 41, z - 28, { bevel: 5 }));
  for (const [x, y] of [[508, 262], [512, 222]] as const) {
    kit.add('rubber', lathe([[0, 0], [8, 0], [8, 5], [6.5, 7], [8, 9], [8, 22], [0, 22]], [x, y, z - 20], [1, 0, 0], 14, 30));
    kit.add('chrome', bolt([x + 1, y, z - 20], [-1, 0, 0], 6, 5));
  }
  kit.add('satin', plate(rounded([[516, 336], [540, 336], [600, 262], [626, 238], [620, 206], [596, 204], [588, 250], [520, 310]], 8), z - 14, z - 6, { bevel: 2 }));
  for (const [x, y] of [[527, 324], [604, 217], [540, 200]] as const) kit.add('chrome', bolt([x, y, z - 14], [0, 0, -1], 7.5, 8));
  kit.add('blue', rod([514, 296, z - 22], [504, 308, z - 26], 5.5, 5.5, 10));
  kit.add('rubber', tube([[506, 306, z - 26], [486, 330, z - 28], [462, 372, z - 26], [444, 420, z - 22], [430, 470, z - 16]], 5, { sides: 8 }));
}

/** Rear caliper with its silver bracket, on the right. */
export function rearCaliper(kit: Kit) {
  const z = REAR.disc;
  // Round piston housing
  const c: V3 = [-772, 244, z + 6];
  kit.add('satin', lathe([[0, 0], [38, 0], [40, 4], [40, 22], [36, 27], [31, 28], [29, 24], [0, 24]], c, [0, 0, 1], 32, 30));
  kit.add('satin', plate(rounded([[-820, 286], [-790, 300], [-748, 294], [-732, 270], [-742, 220], [-762, 188], [-800, 192], [-816, 228]], 14), z - 22, z + 16, { bevel: 5 }));
  kit.add('satin', plate(rounded([[-822, 262], [-810, 268], [-806, 210], [-820, 214]], 4), z - 20, z + 26, { bevel: 2 }));
  for (const [x, y, r] of [[-784, 186, 10], [-764, 181, 11]] as const) kit.add('chrome', bolt([x, y, z + 12], [0, 0, 1], r, 9), bolt([x, y, z + 21], [0, 0, 1], r * 0.55, 6, false));
  kit.add('satin', bolt([-740, 238, z + 14], [0, 0, 1], 9, 9));
  kit.add('chrome', rod([-812, 206, z + 16], [-822, 196, z + 22], 4), bolt([-778, 292, z + 14], [0, 0, 1], 5, 5));
  // Cast bracket from the caliper to the axle and on to the engine
  const arm = rounded([[-762, 197], [-751, 213], [-715, 239], [-689, 247], [-675, 233], [-641, 229], [-566, 189], [-566, 170], [-605, 181], [-636, 204], [-671, 214], [-698, 206], [-734, 180], [-754, 177]], 7);
  kit.add('alloy', plate(arm, z + 8, z + 22, { bevel: 3 }));
  kit.add('cast', plate(rounded([[-738, 196], [-704, 226], [-693, 220], [-727, 190]], 4), z + 20, z + 22.4));
  // Axle nut, partly behind the silencer
  kit.add('satin', lathe([[0, 0], [30, 0], [30, 14], [24, 18], [0, 18]], [REAR.x, AXLE_Y, z + 4], [0, 0, 1], 28, 30));
  kit.add('chrome', bolt([REAR.x, AXLE_Y, z + 22], [0, 0, 1], 15, 12));
  kit.add('rubber', tube([[-806, 272, z + 20], [-792, 304, z + 26], [-752, 312, z + 24], [-716, 296, z + 14], [-640, 306, z + 4], [-560, 330, z]], 5, { sides: 8 }));
}

/** Turns the finished wheel meshes about the axle. */
export const axle = { front: [FRONT.x, AXLE_Y, 0] as V3, rear: [REAR.x, AXLE_Y, 0] as V3 };
