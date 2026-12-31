import * as THREE from 'three';
import { Kit, around, bolt, box, lathe, loft, onPlane, plate, rod, rounded, stroke, tube, type V3 } from '../moto3d/parts';
import { ribbon } from '../moto3d/subd';
import { digitBars } from '../pcx160/cockpit';
import { SCREEN } from './bodywork';
import { seen } from './photo';

/** Point on the outer part of the handlebar at a distance from the centre line. */
const bar = (z: number): V3 => [166 - (z - 240) * 0.2, 1038 - (z - 240) * 0.142, z];

const ring = (x: number, y: number, z: number, hx: number, hy: number, power = 0.6, sides = 20): V3[] =>
  around(sides, i => { const a = (i / sides) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); return [x + Math.sign(c) * Math.abs(c) ** power * hx, y + Math.sign(n) * Math.abs(n) ** power * hy, z]; });

/** Everything that turns with the bare handlebar, except the mirrors. */
export function bars(kit: Kit) {
  // Tapered bar in its clamp on top of the steering head
  kit.both('satin', tube([[236, 1044, 0], [236, 1044, 34], [230, 1050, 66], [208, 1058, 112], [186, 1052, 164], [172, 1043, 212], bar(250)], [14, 14, 13.5, 12, 11, 11, 11], { sides: 16, steps: 40 }));
  kit.both('satin', box([46, 40, 30], [236, 1034, 33], [0, 0, -8], 5), box([50, 20, 32], [240, 1056, 33], [0, 0, -8], 5));
  kit.both('chrome', ...[-16, 16].map(d => bolt([238 + d, 1065 - d * 0.14, 33], [0.14, 1, 0], 4.5, 4, false)));
  kit.add('satin', loft([[1016, 40, 62], [1008, 44, 70], [984, 40, 66], [955, 36, 60]].map(([y, d, w]): V3[] => around(16, i => { const a = (i / 16) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); return [250 + Math.sign(c) * Math.abs(c) ** 0.6 * d, y, Math.sign(n) * Math.abs(n) ** 0.6 * w]; })), { angle: 30 }));

  // Switches: housing, grey horn button, rocker
  const pod = (z: number, hx: number, hy: number) => { const [x, y] = bar(z); return ring(x - 4, y, z, hx, hy); };
  kit.both('satin', loft([pod(184, 18, 20), pod(187, 25, 29), pod(210, 27, 31), pod(230, 25, 28), pod(236, 19, 21)], { angle: 50 }));
  const facing = (g: THREE.BufferGeometry, at: V3) => onPlane(g, at, [0, 0, 1], [0.4, 0.92, 0]);
  kit.both('gloss', facing(plate(rounded([[-9, -9], [9, -9], [9, 9], [-9, 9]], 6), 0, 6, { bevel: 1.5 }), [146, 1050, 206]));
  kit.both('silver', facing(plate(rounded([[-11, -5], [10, -6], [7, 7], [-8, 6]], 3), 0, 7, { bevel: 1.5 }), [142, 1030, 208]));
  kit.both('satin', facing(plate(rounded([[-6, -5], [6, -5], [6, 5], [-6, 5]], 2), 0, 12, { bevel: 1.5 }), [146, 1016, 206]));

  // Grips with their grooves and the bar-end weights
  const inner = bar(240), outer = bar(364), axis: V3 = [outer[0] - inner[0], outer[1] - inner[1], outer[2] - inner[2]], len = Math.hypot(...axis);
  kit.both('rubber', lathe([[0, 0], [20, 0], [20.5, 3], [20, 9], [16.6, 12], [16.2, 60], [16.8, len - 8], [18.5, len - 5], [18.5, len], [0, len]], inner, axis, 26, 35));
  kit.both('satin', lathe([[0, 0], [15, 0], [15, 3], [18.5, 5], [18.5, 16], [16, 19], [8, 19], [7, 16], [0, 16]], outer, axis, 26, 30));
  const dir = axis.map(c => c / len) as V3, u = new THREE.Vector3(...dir).cross(new THREE.Vector3(0, 1, 0)).normalize(), w = new THREE.Vector3(...dir).cross(u);
  kit.both('seam', ...around(18, i => {
    const points: V3[] = [], normals: V3[] = [];
    for (let k = 0; k <= 5; k++) {
      const a = ((i % 3) / 3) * Math.PI * 2 + k * 0.17 + Math.floor(i / 3) * 0.35, d = 22 + Math.floor(i / 3) * 14 + k * 3.4, n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
      points.push([inner[0] + dir[0] * d + n.x * 16.5, inner[1] + dir[1] * d + n.y * 16.5, inner[2] + dir[2] * d + n.z * 16.5]);
      normals.push([n.x, n.y, n.z]);
    }
    return ribbon(points, normals, 3, 0.5);
  }));

  // Brake fluid reservoirs, clamps, levers and hoses
  kit.both('satin', box([44, 36, 54], [214, 1080, 158], [0, 12, -8], 5), box([48, 10, 58], [217, 1099, 158], [0, 12, -8], 3), box([24, 44, 24], [194, 1050, 172], [0, 10, 0], 5));
  kit.both('chrome', ...[-19, 19].map(d => bolt([218 + d * 0.3, 1104, 158 + d], [0.1, 1, 0], 3.6, 1.6, false)));
  kit.both('gloss', lathe([[0, 0], [9, 0], [9, 5], [7, 5], [6, 4], [0, 4]], [192, 1078, 152], [-1, 0.15, -0.2], 20, 30));
  kit.both('satin', tube([[216, 1046, 176], [214, 1040, 206], [210, 1030, 244], [204, 1021, 290], [192, 1012, 336], [182, 1008, 368]], [7, 7, 6, 5.6, 5.4, 5.6], { sides: 12, steps: 34 }), lathe(around(9, i => { const a = -Math.PI / 2 + (i / 8) * Math.PI; return [Math.cos(a) * 9, Math.sin(a) * 9] as [number, number]; }), [181, 1008, 371], [0, 0, 1], 18, 60));
  kit.both('rubber', tube([[232, 1078, 142], [262, 1080, 128], [288, 1050, 116], [296, 1006, 104], [300, 960, 90]], 5, { sides: 8, steps: 28 }), tube([[172, 1014, 208], [204, 1008, 176], [244, 1000, 130], [282, 975, 96]], 4, { sides: 8 }));
}

/** Mirror outline seen from behind, right side: [z, y]. */
const GLASS: [number, number][] = [[300, 1194], [302, 1216], [336, 1258], [392, 1278], [430, 1266], [440, 1238], [430, 1214], [352, 1176], [318, 1178]];

export function mirrors(kit: Kit) {
  const edge = rounded(GLASS, 7, 3), depth = (z: number) => 150 - (z - 370) * 0.2;
  // The shell shrinks towards a ridge, which gives its back the crease
  const ridge = ([z, y]: [number, number]): [number, number] => { const t = Math.min(Math.max(((z - 334) * 74 + (y - 1212) * 26) / (74 * 74 + 26 * 26), 0), 1); return [334 + 74 * t, 1212 + 26 * t]; };
  const shell = [[0, 1], [3, 1.03], [13, 1.03], [22, 0.92], [32, 0.7], [40, 0.42], [44, 0.18], [46, 0.06]].map(([d, k]): V3[] => edge.map(q => { const [z, y] = ridge(q), zz = z + (q[0] - z) * k; return [depth(zz) + d, y + (q[1] - y) * k, zz]; }));
  kit.both('plastic', loft(shell, { angle: 22 }));
  const glass = edge.map(([z, y]): V3 => { const zz = 370 + (z - 370) * 0.93; return [depth(zz) - 0.6, 1228 + (y - 1228) * 0.92, zz]; });
  kit.both('mirror', loft([glass, glass.map(([x, y, z]): V3 => [x + 1, y, z])], { angle: 20 }));
  kit.both('satin', tube([[190, 1084, 190], [191, 1118, 191], [190, 1136, 200], [184, 1160, 236], [176, 1180, 274], [176, 1192, 306], [182, 1202, 326]], [6.2, 6.2, 6.2, 6, 6.5, 9, 11], { sides: 12, steps: 40 }));
  kit.both('satin', lathe([[0, 0], [10, 0], [10.5, 14], [9, 44], [7.5, 50], [0, 50]], [190, 1060, 189], [0, 1, 0], 18, 35));
}

/** Colour display on its stand behind the screen. */
export function dash(kit: Kit) {
  const at: V3 = [424, 1030, 0], up: V3 = [0.5, 0.866, 0], lay = (g: THREE.BufferGeometry, lift = 0) => onPlane(g, [at[0] - 0.866 * lift, at[1] + 0.5 * lift, 0], [0, 0, 1], up);
  const frame = (w: number, h: number, cut: number): [number, number][] => [[-w + cut, -h], [w - cut, -h], [w, -h + cut], [w, h - cut], [w - cut, h], [-w + cut, h], [-w, h - cut], [-w, -h + cut]];
  kit.add('satin', lay(plate(frame(84, 50, 14), -26, 0, { bevel: 4 })));
  kit.add('meter', lay(plate(frame(78, 45, 12), 0, 1.5)));
  kit.add('tft', lay(plate(rounded([[-54, -30], [54, -30], [54, 32], [-54, 32]], 3), 0, 1), 1.6));
  // Rev counter, speed and the bars at the edges
  const arc = (r: number, from: number, to: number, steps = 18) => around(steps + 1, i => { const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180; return [-2 + Math.cos(a) * r, -16 + Math.sin(a) * r] as [number, number]; });
  const ink = (points: [number, number][], width: number, mat: 'seam' | 'silver' | 'redLens') => kit.add(mat, ...stroke(points, width).map(o => lay(plate(o, 0, 0.3), 2.8)));
  ink(arc(37, 180, 28), 5, 'silver');
  ink(arc(37, 27, 0, 5), 5, 'redLens');
  for (let i = 0; i <= 10; i++) { const a = Math.PI * (1 - i / 10), c = Math.cos(a), s = Math.sin(a); ink([[-2 + c * 29, -16 + s * 29], [-2 + c * 33, -16 + s * 33]], 0.9, 'seam'); }
  kit.add('seam', ...digitBars(0, 6, -10, 1.0).map(o => lay(plate(o, 0, 0.3), 2.8)), ...[8, 2, 8].flatMap((n, i) => digitBars(n, 32 + i * 6, 22, 0.4)).map(o => lay(plate(o, 0, 0.3), 2.8)));
  ink([[-46, -22], [-46, 2]], 5, 'silver'); ink([[46, -14], [46, 12]], 7, 'silver'); ink([[0, -25], [44, -25]], 6, 'silver');
}

/** Smart-key knob in the right pocket and the cover of the charging socket in the left one. */
export function pockets(kit: Kit) {
  const at: V3 = [318, 862, 142], facing: V3 = [-0.82, 0.16, 0.55];
  const flat = (g: THREE.BufferGeometry) => onPlane(g, at, [0.557, 0, 0.83], [0.1, 0.98, -0.07]);
  // Six-sided housing with the knob, then the two push buttons and the cover beside it
  kit.add('satin', flat(plate(rounded([[-34, -26], [-22, -38], [46, -38], [64, -20], [58, 34], [44, 42], [-20, 38], [-34, 26]], 8), -14, 3, { bevel: 3 })));
  kit.add('gloss', flat(plate(rounded([[31, -28], [45, -28], [45, 30], [31, 30]], 3), 3, 5, { bevel: 1 })));
  kit.add('silver', ...[-14, 14].map(y => flat(plate(rounded([[33.5, y - 9], [42.5, y - 9], [42.5, y + 9], [33.5, y + 9]], 2), 5, 7, { bevel: 0.8 }))));
  kit.add('satin', lathe([[0, 0], [26, 0], [26, 6], [22, 9], [0, 9]], at, facing, 28, 30));
  kit.add('gloss', lathe([[0, 9], [17, 9], [17, 17], [14, 19], [0, 19]], at, facing, 26, 30));
  const right: V3 = [0.557, 0, 0.83], up: V3 = [0.1, 0.98, -0.07];
  kit.add('satin', onPlane(plate(rounded([[-4, -14], [4, -14], [4, 14], [-4, 14]], 2), 0, 6, { bevel: 1 }), [at[0] - 15, at[1] + 3, at[2] + 10], right, up));
}

/** Edge of the windscreen, the slot that lets air through, and the four bolts that hold it on their brackets. */
export function screenDetails(kit: Kit) {
  const { v } = SCREEN;
  const edge = ['c0', 'b0', 'e0', 'e1', 'e2', 'e25', 'e3', 'e4', 'e5', 'e6', 'b6', 'c6'].map(n => v[n]);
  kit.both('silver', ...edge.slice(1).map((p, i) => rod(edge[i], p, 1.5, 1.5, 6)));
  const face: V3 = [0.72, 0.69, 0], flat = (g: THREE.BufferGeometry, at: V3) => onPlane(g, at, [0, 0, -1], [-0.69, 0.72, 0]);
  kit.add('satin', flat(plate(rounded([[-42, 9], [42, 9], [30, -9], [-30, -9]], 5), -3, 2, { bevel: 1, holes: [rounded([[-35, 5], [35, 5], [26, -5], [-26, -5]], 3)] }), seen([497, 1085, 0])));
  for (const [x, y, z] of [[551, 1012, 75], [646, 910, 60]] as V3[]) {
    const [px, py] = seen([x, y, z]);
    kit.both('satin', rod([px - 62, py - 36, z * 0.86], [px - 5, py - 4, z], 9, 8, 14), rod([px - 5, py - 4, z], [px, py, z], 10, 10, 16));
    kit.both('chrome', bolt([px + 1, py + 1, z], [face[0], face[1], 0.25], 7, 3.5, false));
  }
  // Arms on both sides of the hood
  kit.both('satin', plate(rounded([[418, 992], [452, 1052], [482, 1050], [500, 1022], [478, 1000], [470, 962], [440, 962]], 8), 100, 116, { bevel: 4 }));
  kit.both('chrome', bolt([466, 1020, 115], [0, 0, 1], 6.5, 4, false));
}
