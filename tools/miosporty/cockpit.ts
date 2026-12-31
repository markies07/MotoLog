import * as THREE from 'three';
import { Kit, around, bolt, box, decal, lathe, loft, onPlane, plate, rod, rounded, stroke, tube, type V3 } from '../moto3d/parts';
import { ribbon } from '../moto3d/subd';
import { digitBars } from '../pcx160/cockpit';
import { seen } from './photo';

/** Point on the outer part of the handlebar at a distance from the centre line. */
const bar = (z: number): V3 => [214 - (z - 222) * 0.14, 968 - (z - 222) * 0.17, z];

/** Switches, grips, levers and cables. */
export function bars(kit: Kit) {
  kit.both('satin', tube([bar(160), bar(222), bar(338)], 11, { sides: 14 }));
  // Switch housings with their buttons
  const pod = (z: number, hx: number, hy: number): V3[] => { const [x, y] = bar(z); return around(20, i => { const a = (i / 20) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); return [x - 5 + Math.sign(c) * Math.abs(c) ** 0.6 * hx, y - 4 + Math.sign(n) * Math.abs(n) ** 0.6 * hy, z]; }); };
  kit.both('satin', loft([pod(166, 18, 22), pod(170, 26, 32), pod(200, 27, 33), pod(222, 24, 29), pod(228, 18, 21)], { angle: 50 }));
  const facing = (g: THREE.BufferGeometry, y: number, z: number) => { const [x, h] = bar(z); return onPlane(g, [x - 30, h + y, z], [0, 0, 1], [0.12, 0.99, 0]); };
  const key = (w: number, h: number) => plate(rounded([[-w, -h], [w, -h], [w, h], [-w, h]], 2.5), 0, 6, { bevel: 1.5 });
  kit.both('gloss', facing(key(15, 27), -4, 197).translate(0.003, 0, 0));
  kit.both('silver', facing(key(9, 5), 14, 196)).both('satin', facing(key(9, 6), -3, 196)).both('white', facing(key(9, 5), -21, 196));
  // Grips with their grooves
  const inner = bar(230), outer = bar(332), axis: V3 = [outer[0] - inner[0], outer[1] - inner[1], outer[2] - inner[2]], len = Math.hypot(...axis);
  kit.both('rubber', lathe([[0, 0], [21, 0], [21.5, 3], [21, 7], [16.4, 10], [15.8, 50], [16.4, len - 7], [20, len - 4], [20, len + 1], [17, len + 3], [0, len + 3]], inner, axis, 26, 35));
  const dir = axis.map(c => c / len) as V3, u = new THREE.Vector3(...dir).cross(new THREE.Vector3(0, 1, 0)).normalize(), w = new THREE.Vector3(...dir).cross(u);
  kit.both('seam', ...around(15, i => {
    const points: V3[] = [], normals: V3[] = [];
    for (let k = 0; k <= 5; k++) {
      const a = ((i % 5) / 5) * Math.PI * 2 + k * 0.2 + Math.floor(i / 5) * 0.6, d = 16 + Math.floor(i / 5) * 24 + k * 3.8, n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
      points.push([inner[0] + dir[0] * d + n.x * 16.2, inner[1] + dir[1] * d + n.y * 16.2, inner[2] + dir[2] * d + n.z * 16.2]);
      normals.push([n.x, n.y, n.z]);
    }
    return ribbon(points, normals, 2.6, 0.5);
  }));
  // Silver brake levers with their black perches
  kit.both('satin', box([42, 26, 40], [244, 946, 186], [0, 10, -8], 6));
  kit.both('silver', tube([[258, 944, 186], [274, 940, 206], [278, 934, 240], [270, 926, 284], [256, 918, 326]], [8, 7.5, 6.4, 6, 6.2], { sides: 12, steps: 34 }), lathe(around(9, i => { const a = -Math.PI / 2 + (i / 8) * Math.PI; return [Math.cos(a) * 9, Math.sin(a) * 9] as [number, number]; }), [255, 918, 329], [0, 0, 1], 18, 60));
  // Fluid reservoir of the front brake on the right, cable of the rear one on the left
  kit.add('satin', box([34, 30, 44], [258, 966, 186], [0, 8, -10], 5), box([38, 7, 48], [262, 983, 186], [0, 8, -10], 2.5));
  kit.add('rubber', tube([[262, 940, 168], [284, 912, 146], [304, 892, 104], [306, 870, 70]], 4.5, { sides: 8 }), tube([[240, 930, -190], [262, 902, -160], [294, 890, -110], [304, 868, -72]], 4, { sides: 8 }), tube([[226, 936, 196], [246, 904, 176], [284, 884, 124], [300, 866, 78]], 4, { sides: 8 }));
}

/** Mirror outline seen from behind, right side: [z, y]. */
const GLASS: [number, number][] = [[242, 1080], [244, 1108], [289, 1136], [398, 1113], [378, 1080], [298, 1064]];

export function mirrors(kit: Kit) {
  const edge = rounded(GLASS, 9, 3), depth = (z: number) => 226 - (z - 310) * 0.2;
  // The shell shrinks towards a ridge, which gives its back the crease
  const ridge = ([z]: [number, number]): [number, number] => { const t = Math.min(Math.max((z - 270) / 90, 0), 1); return [270 + 90 * t, 1096 + 10 * t]; };
  kit.both('plastic', loft([[0, 1], [3, 1.03], [12, 1.03], [22, 0.88], [32, 0.62], [39, 0.34], [43, 0.1]].map(([d, k]): V3[] => edge.map(q => { const [z, y] = ridge(q), zz = z + (q[0] - z) * k; return [depth(zz) + d, y + (q[1] - y) * k, zz]; })), { angle: 24 }));
  const glass = edge.map(([z, y]): V3 => { const zz = 308 + (z - 308) * 0.93; return [depth(zz) - 0.6, 1099 + (y - 1099) * 0.92, zz]; });
  kit.both('mirror', loft([glass, glass.map(([x, h, z]): V3 => [x + 1, h, z])], { angle: 20 }));
  kit.both('satin', tube([[250, 1008, 158], [251, 1036, 159], [250, 1048, 166], [247, 1066, 196], [246, 1084, 228], [250, 1096, 262]], [5, 5, 5, 5, 6, 10], { sides: 12, steps: 36 }));
  kit.both('satin', lathe([[0, 0], [11, 0], [11, 14], [8, 22], [7, 40], [0, 40]], [250, 990, 158], [0, 1, 0], 18, 35));
}

/** Shield-shaped meter: silver surround, white dial with red marks, fuel gauge and warning lamps. */
export function dash(kit: Kit) {
  // The face leans back: work in its own flat coordinates, seen from the rider
  const top: V3 = [284, 1030, 0], foot: V3 = [212, 973, 0], len = Math.hypot(top[0] - foot[0], top[1] - foot[1]), up: V3 = [(top[0] - foot[0]) / len, (top[1] - foot[1]) / len, 0];
  const lay = (g: THREE.BufferGeometry, lift = 0) => onPlane(g, [foot[0] - up[1] * lift, foot[1] + up[0] * lift, 0], [0, 0, 1], up);
  const both = (half: [number, number][]) => [...half, ...[...half].reverse().map(([x, y]): [number, number] => [-x, y])];
  kit.add('meter', lay(plate(rounded(both([[24, 0], [50, 14], [96, 58], [72, 86], [38, 94]]), 9), -10, -3)));
  kit.add('silver', lay(plate(rounded(both([[20, 6], [46, 19], [88, 58], [68, 80], [36, 87]]), 8), -3, -1.6)));
  const centre: [number, number] = [-4, 32], arc = (r: number, from: number, to: number, steps = 20) => around(steps + 1, i => { const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180; return [centre[0] + Math.cos(a) * r, centre[1] + Math.sin(a) * r] as [number, number]; });
  const ink = (mat: 'white' | 'seam' | 'redLens' | 'meter' | 'amber', outlines: [number, number][][], lift: number) => kit.add(mat, ...outlines.map(o => lay(plate(o, 0, 0.3), lift)));
  ink('meter', [arc(47, -12, 192, 30)], -1.2);
  ink('white', stroke(arc(38, 192, -12, 30), 13), -0.7);
  for (let i = 0; i <= 14; i++) { const a = ((192 - (204 * i) / 14) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), long = i % 2 ? 40 : 37; ink(i > 9 ? 'redLens' : 'seam', stroke([[centre[0] + c * long, centre[1] + s * long], [centre[0] + c * 44, centre[1] + s * 44]], i % 2 ? 1 : 1.8), -0.2); }
  // Odometer and needle
  ink('white', [[[-20, 36], [12, 36], [12, 45], [-20, 45]]], -0.7);
  ink('seam', [0, 3, 2, 7, 4].flatMap((n, i) => digitBars(n, -18 + i * 6, 38, 0.32)), -0.2);
  ink('redLens', stroke([centre, [centre[0] - 34, centre[1] - 5]], 2.2), 0.4);
  kit.add('satin', lay(lathe([[0, 0], [7, 0], [6, 4], [0, 4]], [centre[0], centre[1], 0], [0, 0, 1], 20, 30), -1));
  // Fuel gauge on the right, warning lamps on the left and right
  const fuel = around(9, i => { const a = ((150 - i * 15) * Math.PI) / 180; return [60 + Math.cos(a) * 14, 60 + Math.sin(a) * 14] as [number, number]; });
  ink('meter', [around(20, i => { const a = (i / 20) * Math.PI * 2; return [60 + Math.cos(a) * 19, 63 + Math.sin(a) * 17] as [number, number]; })], -1);
  ink('white', stroke(fuel, 4), -0.5); ink('redLens', stroke([[60, 57], [51, 68]], 1.6), 0);
  for (const [x, y, mat] of [[-60, 72, 'blue'], [-46, 80, 'arrow'], [34, 81, 'arrow']] as const) kit.add(mat, lay(lathe([[0, 0], [4.4, 0], [4.4, 1.2], [0, 1.2]], [x, y, 0], [0, 0, 1], 16, 30), -1.2));
  // Clear cover, bulging a little
  kit.add('lens', lay(loft([[1, 0], [0.94, 4], [0.7, 6]].map(([k, d]): V3[] => rounded(both([[24, 2], [49, 15], [93, 58], [71, 83], [38, 91]]), 9).map(([x, y]) => [x * k, 52 + (y - 52) * k, d])), { angle: 60 })));
}

/** Ignition lock with its raised rim, and the lines of the glove box, on the leg shield. */
export function lock(kit: Kit, shield: THREE.BufferGeometry) {
  const at = seen([255, 804, 58]), back: V3 = [-1, -0.16, 0];
  const drop = rounded([[30, 842], [48, 838], [84, 800], [82, 776], [66, 764], [46, 766], [34, 786]], 9);
  const rider = { at: [0, 0, 0] as V3, right: [0, 0, 1] as V3, up: [0, 1, 0] as V3 };
  kit.add('seam', decal(shield, stroke([...drop, drop[0]], 2.6), 0.6, rider));
  kit.add('satin', lathe([[0, -8], [19, -8], [19, 5], [16, 8], [0, 8]], [at[0], at[1] - 8, at[2]], back, 26, 30)).add('chrome', lathe([[0, 8], [11, 8], [11, 10], [0, 10]], [at[0], at[1] - 8, at[2]], back, 22, 30)).add('seam', onPlane(plate([[-1.4, -7], [1.4, -7], [1.4, 7], [-1.4, 7]], 0, 0.5), [at[0] - 10.4, at[1] - 9.6, at[2]], [0, 0, 1], [0.16, 1, 0]));
  kit.add('seam', decal(shield, [...stroke([[-150, 720], [-140, 662], [140, 662], [150, 720]], 2.4), ...stroke([[-118, 620], [-124, 420], [-112, 330]], 2.4), ...stroke([[118, 620], [124, 420], [112, 330]], 2.4)], 0.6, rider));
  // Bag hook
  kit.add('satin', tube([[270, 764, 0], [252, 762, 0], [240, 768, 0], [238, 780, 0]], [6, 5.5, 5, 4.5], { sides: 10 }), rod([276, 764, 0], [264, 763, 0], 11, 9, 16, 2)).add('chrome', bolt([263, 763, 0], [-1, 0, 0], 3, 1.5, false));
}
