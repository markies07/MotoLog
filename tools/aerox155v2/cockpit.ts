import * as THREE from 'three';
import type { Mat } from '../../src/components/moto3d/real/materials';
import { Kit, around, bolt, box, decal, lathe, loft, onPlane, plate, rod, rounded, stroke, tube, type V3 } from '../moto3d/parts';
import { ribbon } from '../moto3d/subd';
import { digitBars } from '../pcx160/cockpit';
import { FORK } from './badges';
import { seen } from './photo';

/** Point on the outer part of the handlebar at a distance from the centre line. */
const bar = (z: number): V3 => [264 - (z - 214) * 0.33, 1040 - (z - 214) * 0.19, z];

/** Switches, grips, levers and hoses. */
export function bars(kit: Kit) {
  kit.both('satin', tube([bar(130), bar(220), bar(330)], 11, { sides: 14 }));
  const pod = (z: number, hx: number, hy: number): V3[] => { const [x, y] = bar(z); return around(20, i => { const a = (i / 20) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); return [x - 4 + Math.sign(c) * Math.abs(c) ** 0.6 * hx, y + Math.sign(n) * Math.abs(n) ** 0.6 * hy, z]; }); };
  kit.both('satin', loft([pod(152, 18, 20), pod(156, 26, 30), pod(188, 28, 32), pod(212, 25, 28), pod(218, 18, 20)], { angle: 50 }));
  const facing = (g: THREE.BufferGeometry, y: number, z: number) => { const [x, h] = bar(z); return onPlane(g, [x - 31, h + y, z], [0.3, 0, 0.95], [0.12, 0.99, 0]); };
  const key = (w: number, h: number) => plate(rounded([[-w, -h], [w, -h], [w, h], [-w, h]], 2.5), 0, 6, { bevel: 1.5 });
  kit.both('gloss', facing(key(15, 26), 0, 186).translate(0.003, 0, 0));
  kit.both('silver', facing(key(9, 5), 15, 185)).both('satin', facing(key(9, 6), -1, 185)).both('white', facing(key(8, 4), -17, 185));
  // Grips with their grooves
  const inner = bar(222), outer = bar(328), axis: V3 = [outer[0] - inner[0], outer[1] - inner[1], outer[2] - inner[2]], len = Math.hypot(...axis);
  kit.both('rubber', lathe([[0, 0], [20, 0], [20.5, 3], [20, 8], [16.4, 11], [15.8, 50], [16.4, len - 8], [19, len - 5], [19, len + 1], [16, len + 4], [0, len + 4]], inner, axis, 26, 35));
  const dir = axis.map(c => c / len) as V3, u = new THREE.Vector3(...dir).cross(new THREE.Vector3(0, 1, 0)).normalize(), w = new THREE.Vector3(...dir).cross(u);
  kit.both('seam', ...around(15, i => {
    const points: V3[] = [], normals: V3[] = [];
    for (let k = 0; k <= 5; k++) {
      const a = ((i % 5) / 5) * Math.PI * 2 + k * 0.2 + Math.floor(i / 5) * 0.6, d = 18 + Math.floor(i / 5) * 25 + k * 3.8, n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
      points.push([inner[0] + dir[0] * d + n.x * 16.2, inner[1] + dir[1] * d + n.y * 16.2, inner[2] + dir[2] * d + n.z * 16.2]);
      normals.push([n.x, n.y, n.z]);
    }
    return ribbon(points, normals, 2.6, 0.5);
  }));
  // Silver levers with their black perches
  const lever = (z: number, dx: number, dy: number): V3 => { const [x, y] = bar(z); return [x + dx, y + dy, z]; };
  kit.both('satin', box([44, 26, 40], lever(176, 34, -4), [0, 14, -8], 6));
  const tip = lever(326, 40, -32);
  kit.both('silver', tube([lever(178, 46, -6), lever(200, 58, -10), lever(236, 60, -16), lever(280, 52, -24), tip], [8, 7.5, 6.4, 6, 6.2], { sides: 12, steps: 34 }), lathe(around(9, i => { const a = -Math.PI / 2 + (i / 8) * Math.PI; return [Math.cos(a) * 9, Math.sin(a) * 9] as [number, number]; }), [tip[0] - 1, tip[1], tip[2] + 3], [0, 0, 1], 18, 60));
  // Fluid reservoir of the front brake on the right, hoses and cables
  kit.add('satin', box([36, 32, 48], lever(176, 26, 26), [0, 14, -10], 5), box([40, 7, 52], lever(176, 29, 44), [0, 14, -10], 2.5));
  kit.add('rubber', tube([lever(168, 40, 0), [330, 1000, 150], [342, 960, 116], [340, 930, 84]], 4.5, { sides: 8 }), tube([lever(-1, 0, 0), [336, 1000, -150], [344, 960, -110], [340, 928, -84]].slice(1) as V3[], 4, { sides: 8 }), tube([[296, 1032, -184], [326, 1010, -166], [336, 1000, -150]], 4, { sides: 8 }));
}

/** Mirror outline seen from behind, right side: [z, y]. */
const GLASS: [number, number][] = [[258, 1192], [256, 1212], [276, 1226], [352, 1240], [388, 1230], [362, 1184], [318, 1166]];

export function mirrors(kit: Kit, { dx = 0, dy = 0 } = {}) {
  const edge = rounded(GLASS.map(([z, y]): [number, number] => [z, y + dy]), 9, 3), depth = (z: number) => 216 + dx - (z - 318) * 0.2;
  // The shell shrinks towards a ridge, which gives its back the crease
  const ridge = ([z]: [number, number]): [number, number] => { const t = Math.min(Math.max((z - 284) / 70, 0), 1); return [284 + 70 * t, 1200 + dy + 14 * t]; };
  kit.both('plastic', loft([[0, 1], [3, 1.03], [12, 1.03], [22, 0.88], [33, 0.6], [41, 0.32], [45, 0.1]].map(([d, k]): V3[] => edge.map(q => { const [z, y] = ridge(q), zz = z + (q[0] - z) * k; return [depth(zz) + d, y + (q[1] - y) * k, zz]; })), { angle: 24 }));
  const glass = edge.map(([z, y]): V3 => { const zz = 318 + (z - 318) * 0.93; return [depth(zz) - 0.6, 1204 + dy + (y - 1204 - dy) * 0.92, zz]; });
  kit.both('mirror', loft([glass, glass.map(([x, h, z]): V3 => [x + 1, h, z])], { angle: 20 }));
  kit.both('satin', tube([[278 + dx, 1070 + dy, 166], [279 + dx, 1130 + dy, 167], [276 + dx, 1148 + dy, 174], [262 + dx, 1172 + dy, 214], [246 + dx, 1190 + dy, 254], [240 + dx, 1198 + dy, 286]], [6, 6, 6, 6, 6.5, 11], { sides: 12, steps: 36 }));
  kit.both('satin', lathe([[0, 0], [11, 0], [11, 16], [8.5, 24], [7.5, 44], [0, 44]], [278 + dx, 1072 + dy, 166], [0, 1, 0], 18, 35));
}

/** Blue display behind a shield-shaped cover. `foot` and `top` are the ends of the middle line; the half outlines are [z, distance from the foot]. */
export function dash(kit: Kit, { foot = [208, 1016, 0] as V3, top = [290, 1088, 0] as V3, cover = [[36, 2], [82, 34], [128, 98], [112, 112], [60, 118]] as [number, number][], frame }: { foot?: V3; top?: V3; cover?: [number, number][]; frame?: Mat } = {}) {
  const len = Math.hypot(top[0] - foot[0], top[1] - foot[1]), up: V3 = [(top[0] - foot[0]) / len, (top[1] - foot[1]) / len, 0];
  const lay = (g: THREE.BufferGeometry, lift = 0) => onPlane(g, [foot[0] - up[1] * lift, foot[1] + up[0] * lift, 0], [0, 0, 1], up);
  const both = (half: [number, number][]) => [...half, ...[...half].reverse().map(([x, y]): [number, number] => [-x, y])];
  kit.add('satin', lay(plate(rounded(both(cover), 10), -26, -3)));
  if (frame) kit.add(frame, lay(plate(rounded(both(cover.map(([x, y]): [number, number] => [x * 1.05, 60 + (y - 60) * 1.06])), 10), -20, -4)));
  kit.add('meter', lay(plate(rounded(both(cover.map(([x, y]): [number, number] => [x * 0.94, 60 + (y - 60) * 0.92])), 9), -3, 0)));
  kit.add('lcd', lay(plate(rounded(both([[40, 34], [58, 90], [54, 104]]), 4), 0, 1)));
  const ink = (mat: Mat, outlines: [number, number][][], lift = 1.4) => kit.add(mat, ...outlines.map(o => lay(plate(o, 0, 0.3), lift)));
  // Speed, clock and the bars on three sides
  ink('ink', [...digitBars(1, -40, 56, 1.7), ...digitBars(8, -17, 56, 1.7), ...digitBars(8, 6, 56, 1.7)]);
  ink('ink', [1, 2, 0, 0].flatMap((n, i) => digitBars(n, -16 + i * 9 + (i > 1 ? 3 : 0), 92, 0.5)));
  ink('ink', around(8, i => { const x = -30 + i * 7.6; return [[x, 39], [x + 5.6, 39], [x + 5.6, 44], [x, 44]] as [number, number][]; }));
  for (const s of [1, -1]) ink('ink', around(7, i => { const y = 50 + i * 6.6, x = s * (40 + i * 1.8); return [[x, y], [x + s * (3 + i * 0.7), y], [x + s * (3.6 + i * 0.7), y + 4.4], [x, y + 4.4]] as [number, number][]; }));
  // Arrows, warning lamps and the emblem below the display
  for (const s of [1, -1]) kit.add('arrow', lay(plate([[s * 78, 96], [s * 90, 88], [s * 78, 80], [s * 78, 85], [s * 70, 85], [s * 70, 91], [s * 78, 91]], 0, 0.6), 0.4));
  for (const [x, mat] of [[-16, 'redLens'], [0, 'amber'], [16, 'arrow']] as const) kit.add(mat, lay(lathe([[0, 0], [3.4, 0], [3.4, 0.8], [0, 0.8]], [x, 12, 0], [0, 0, 1], 14, 30), 0.2));
  kit.add('silver', lay(lathe([[5.4, 0], [7, 0], [7, 1], [5.4, 1], [5.4, 0]], [0, 25, 0], [0, 0, 1], 22, 30), 0.2), ...around(3, i => lay(plate(FORK.map(([x, y]) => [x * 0.5, y * 0.5]), 0, 0.5).rotateZ((i * Math.PI * 2) / 3).translate(0, 0.025, 0), 0.4)));
  kit.add('lens', lay(loft([[1, 0.6], [0.95, 4], [0.72, 6]].map(([k, d]): V3[] => rounded(both(cover.map(([x, y]): [number, number] => [x * 0.93, 60 + (y - 60) * 0.91])), 9).map(([x, y]) => [x * k, 62 + (y - 62) * k, d])), { angle: 60 })));
}

/** The point of a surface that a rider looking straight ahead sees at height y and z to the right, with the direction it faces. */
function facingRider(surface: THREE.BufferGeometry, y: number, z: number) {
  const mesh = new THREE.Mesh(surface, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  const [hit] = new THREE.Raycaster(new THREE.Vector3(-1, y / 1000, z / 1000), new THREE.Vector3(1, 0, 0)).intersectObject(mesh);
  const n = hit.face!.normal, k = n.x > 0 ? -1 : 1;
  return { at: hit.point.toArray().map(c => c * 1000) as V3, normal: [n.x * k, n.y * k, n.z * k] as V3 };
}

/** Smart-key dial with its two buttons on the right of the panel, and the lid of the glove box on the left. */
export function lock(kit: Kit, shield: THREE.BufferGeometry, y = 852, z = 118) {
  const { at, normal: facing } = facingRider(shield, y, z), right: V3 = [-facing[2], 0, facing[0]].map(c => -c) as V3, up = new THREE.Vector3(...facing).cross(new THREE.Vector3(...right)).toArray() as V3;
  const flat = (g: THREE.BufferGeometry, lift = 0) => onPlane(g, at.map((c, i) => c + facing[i] * lift) as V3, right, up);
  kit.add('satin', flat(plate(rounded([[-34, -22], [-20, -34], [36, -34], [52, -20], [50, 28], [38, 36], [-20, 36], [-34, 22]], 9), -22, 4, { bevel: 4 })));
  kit.add('silver', flat(lathe([[0, 0], [25, 0], [25, 3], [22, 5], [0, 5]], [-4, 0, 0], [0, 0, 1], 32, 30), 4));
  kit.add('gloss', flat(lathe([[0, 5], [13, 5], [13, 11], [11, 13], [0, 13]], [-4, 0, 0], [0, 0, 1], 26, 30), 4), flat(plate(rounded([[-4, -16], [4, -16], [4, 16], [-4, 16]], 3), 11, 21, { bevel: 2 }).rotateZ(0.5).translate(-0.004, 0, 0), 4));
  for (const s of [1, -1]) kit.add('gloss', flat(plate(rounded([[25, s > 0 ? 3 : -23], [44, s > 0 ? 3 : -23], [44, s > 0 ? 23 : -3], [25, s > 0 ? 23 : -3]], 3), 0, 6, { bevel: 2 }), 4)).add('white', flat(plate([[29, s * 13 - 2], [40, s * 13 - 2], [40, s * 13 + 2], [29, s * 13 + 2]], 0, 0.4), 10));
  const rider = { at: [0, 0, 0] as V3, right: [0, 0, 1] as V3, up: [0, 1, 0] as V3 };
  kit.add('seam', decal(shield, [...stroke([[-24, 900], [-22, 780], [-40, 742], [-96, 748], [-112, 800], [-116, 896], [-24, 900]], 2.4)], 0.6, rider));
}

/** Edge of the windscreen and the bolts that hold it. */
export function screenDetails(kit: Kit, points: V3[], bolts: V3[], face: V3 = [0.72, 0.69, 0.15]) {
  kit.both('satin', ...points.slice(1).map((p, i) => rod(points[i], p, 1.8, 1.8, 6)));
  for (const p of bolts) {
    const [x, y, z] = seen(p);
    kit.both('satin', rod([x - face[0] * 30, y - face[1] * 30, z * 0.94], [x, y, z], 9, 9, 14)).both('chrome', bolt([x, y, z], face, 6.5, 4, false));
  }
}
