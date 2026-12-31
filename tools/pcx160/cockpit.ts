import * as THREE from 'three';
import { Kit, around, bolt, box, decal, lathe, loft, onPlane, plate, rod, rounded, tube, type V3 } from '../moto3d/parts';
import { ribbon, type Cage } from '../moto3d/subd';

/** Point on the handlebar axis at a distance from the centre line. */
const bar = (z: number): V3 => [144 - (z - 251) * 0.5126, 1027 - (z - 251) * 0.1597, z];

/** Ring with rounded corners in the plane across the bike, centred on x/y. */
const ring = (x: number, y: number, z: number, hx: number, hy: number, power = 0.6, sides = 20): V3[] =>
  around(sides, i => { const a = (i / sides) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); return [x + Math.sign(c) * Math.abs(c) ** power * hx, y + Math.sign(n) * Math.abs(n) ** power * hy, z]; });

/** Handlebar cover, right half: a trough between two raised wings that meet in a point at the front. First skin: silver V, second: black shell, third: centre pad. */
const COVER: Cage = {
  out: [-1, 0.6, 0],
  v: {
    // Silver V: front edge, then the outer edge down to the tip
    a0: [252, 1041, 0], a1: [252, 1041, 22], a2: [251, 1043, 34], a3: [246, 1053.5, 117], b3: [201, 1062, 107], c3: [181, 1018, 67], d3: [162.5, 975, 27], d0: [162.5, 975, 0],
    // Ridge between its outer and inner faces
    n2: [208, 1054.5, 56.5], o2: [179, 1004.5, 16.5], o0: [179, 1004.5, 0],
    // Sunken centre pad
    p0: [250, 1037, 0], p1: [250, 1037, 24], p2: [245, 1032, 38], r1: [192, 1000, 21.5], r2: [187, 993, 13.5], r0: [187, 993, 0], q0: [217, 1017, 0], q1: [218, 1016, 25],
    // Crest of the wing, the slope behind it and its flat outside
    t3: [240, 1067, 138], x1: [283, 1024, 76], f1: [326, 983, 30], f0: [332, 978, 0], v1: [275, 1026, 133], v2: [258, 1026, 137], v3: [266, 979, 133], v4: [248, 979, 134],
    // Rim round the V, then the underside
    e3: [205, 1057, 121], g3: [188, 1010, 97], k3: [172, 966, 59], h3: [167, 945, 28], h0: [167, 945, 0],
    u0: [201, 900, 0], u1: [201, 901, 28], u2: [214, 915, 62], u3: [236, 946, 104], w0: [250, 922, 0], w1: [252, 924, 44],
  },
  f: [
    'a1 a2 n2 p2 p1', 'a0 a1 p1 p0', 'a2 a3 b3 n2', 'b3 c3 o2 n2', 'c3 d3 o2', 'd3 d0 o0 o2', 'n2 o2 r1 p2', 'o2 o0 r0 r2 r1',
    '#2', 'p0 p1 p2 q1 q0', 'q0 q1 r1 r2 r0', 'p2 r1 q1',
    '#1', 'a3 t3 x1 a2', 'a1 a2 x1 f1', 'a0 a1 f1 f0', 't3 v1 f1 x1', 't3 v2 v1', 'v2 v4 v3 v1', 'v1 v3 f1',
    'a3 t3 e3 b3', 'b3 e3 g3 c3', 'c3 g3 k3 d3', 'd3 k3 h3', 'd3 h3 h0 d0', 't3 v2 v4 e3',
    'h0 h3 u1 u0', 'h3 k3 u2 u1', 'k3 g3 u3 u2', 'g3 e3 v4 u3', 'u0 u1 w1 w0', 'u1 u2 w1', 'u2 u3 v4 v3 w1', 'w0 w1 f1 f0', 'w1 v3 f1',
  ],
  c: [
    ['a0 a1 a2 a3 b3 c3 d3 d0', 4], ['b3 n2 o2 o0', 3.4], ['n2 a2', 2.6], ['n2 p2', 1.5], ['o2 d3', 2.4], ['p0 p1 p2 r1 r2 r0', 4],
    ['t3 e3 g3 k3 h3 h0', 2.6], ['t3 x1 f1 f0', 3.6], ['v1 f1', 3.4], ['t3 v2 v1 v3', 3.4], ['t3 v1', 2.6], ['v2 v4', 2], ['u0 u1 u2 u3', 2],
  ],
  corner: 'a2 a3 b3 d3 n2 o2 p1 p2 r1 r2 t3 v1 v2 v3 f1 e3 h3',
};

/** Everything that turns with the handlebar, except the mirrors. */
export function bars(kit: Kit) {
  kit.panel(COVER, ['silver', 'plastic', 'satin'], { mirror: 'weld' });
  kit.both('chrome', bolt([283, 1001, 118], [0.6, 0, 0.8], 5, 4));
  // Wing badge on the pad
  const facing: V3 = [0.8, 0.6, 0];
  kit.add('chrome', onPlane(plate(rounded([[-10, -9], [10, -9], [10, 9], [-10, 9]], 2), 0, 1.4), [211, 1012.6, 0], [0, 0, 1], facing));
  kit.add('seam', onPlane(plate([[-7, -5], [6, -5], [7, 6], [0, 3.6], [-4, 0]], 0, 0.6), [210, 1013.6, 0], [0, 0, 1], facing));

  // Black arms out to the switches
  kit.both('plastic', loft([ring(228, 1002, 100, 28, 30), ring(214, 1014, 122, 25, 27), ring(197, 1024, 144, 18.5, 19.5), ring(183, 1031, 160, 14.5, 15), ring(179, 1033, 166, 11, 11)], { angle: 60 }));
  // Clamp of the lever between arm and switches
  kit.both('satin', rod(bar(160), bar(191), 16.5, 16.5, 22, 2), box([26, 46, 22], [168, 1024, 177], [0, 27, 14], 5), box([18, 22, 26], [206, 1040, 174], [0, 27, 0], 5));
  kit.both('steel', bolt([157, 1045, 170], [-0.7, 0.7, 0], 3.4, 3, false), bolt([149, 1018, 178], [-0.8, 0.6, 0], 3.4, 3, false));
  // Switch housings: black panel, light grey rocker and a button below it
  const pod = (z: number, hx: number, hy: number) => { const [x, y] = bar(z); return ring(x - 9, y - 1, z, hx, hy); };
  kit.both('satin', loft([pod(178, 20, 23), pod(181, 28, 33), pod(208, 30, 35.5), pod(230, 28, 32), pod(236, 21, 23)], { angle: 50 }));
  const turned = (g: THREE.BufferGeometry, at: V3, tilt: number) => onPlane(g, at, [-0.456, 0, 0.89], [Math.cos(tilt) * 0.89, Math.sin(tilt), Math.cos(tilt) * 0.456]);
  kit.both('gloss', turned(plate(rounded([[-13, -22], [13, -20], [12, 21], [-12, 22]], 4), 0, 5, { bevel: 1.5 }), [136, 1056, 210], 0.75));
  kit.both('silver', turned(plate(rounded([[-20, -8], [18, -9], [12, 10], [-6, 9]], 5), 0, 8, { bevel: 2 }), [128, 1027, 194], 1.35));
  kit.both('satin', box([20, 13, 25], [128, 1003, 190], [0, 27, -20], 5), rod([154, 1056, 212], [152, 1074, 212], 7, 6, 14, 2));

  // Grips, their grooves and the bar-end weights
  const inner = bar(240), outer = bar(362), axis: V3 = [outer[0] - inner[0], outer[1] - inner[1], outer[2] - inner[2]], len = Math.hypot(...axis);
  const profile: [number, number][] = [[0, 0], [19, 0], [19.5, 3], [19, 10], [16.8, 12], [16.4, 60], [17, len - 8], [19.5, len - 6], [19.5, len], [0, len]];
  kit.both('rubber', lathe(profile, inner, axis, 26, 35));
  kit.both('satin', lathe([[0, 0], [15, 0], [15, 3], [19, 5], [19.5, 20], [17, 24], [8, 24], [7, 21], [0, 21]], outer, axis, 26, 30));
  const dir = axis.map(c => c / len) as V3, u = new THREE.Vector3(...dir).cross(new THREE.Vector3(0, 1, 0)).normalize(), w = new THREE.Vector3(...dir).cross(u);
  kit.both('seam', ...around(18, i => {
    const points: V3[] = [], normals: V3[] = [];
    for (let k = 0; k <= 5; k++) {
      const a = ((i % 3) / 3) * Math.PI * 2 + k * 0.17 + Math.floor(i / 3) * 0.35, d = 22 + Math.floor(i / 3) * 14 + k * 3.4, n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a));
      points.push([inner[0] + dir[0] * d + n.x * 16.7, inner[1] + dir[1] * d + n.y * 16.7, inner[2] + dir[2] * d + n.z * 16.7]);
      normals.push([n.x, n.y, n.z]);
    }
    return ribbon(points, normals, 3, 0.5);
  }));

  // Brake fluid reservoirs: lid, body and the sight glass
  const lid: [number, number][] = [[231, 149], [206, 197], [186, 190], [207, 138]], mid = [207.5, 168.5];
  const slab = (y: number, k: number): V3[] => rounded(lid, 5).map(([x, z]) => [mid[0] + (x - mid[0]) * k, y, mid[1] + (z - mid[1]) * k]);
  kit.both('satin', loft([slab(1040, 0.82), slab(1066, 0.9)], { angle: 20 }), loft([slab(1066, 0.96), slab(1068, 1.04), slab(1076.5, 1.04), slab(1079, 0.95)], { angle: 24 }));
  kit.both('chrome', ...[[214, 151], [203, 186]].map(([x, z]) => bolt([x, 1079, z], [0, 1, 0], 4, 1.4, false)));
  kit.both('gloss', lathe([[0, 0], [9.5, 0], [9.5, 8], [7, 8], [6, 6.5], [0, 6.5]], [203, 1051, 147], [-0.75, 0.6, -0.25], 20, 30));
  kit.both('silver', tube([[224, 1026, 172], [219, 1022, 200], [208, 1016, 232], [203, 1010, 262], [203, 1000, 300], [199, 988, 344], [196, 979, 374]], [7, 7, 6.6, 6, 5.4, 5, 5.2], { sides: 12, steps: 34 }));
  kit.both('silver', lathe(around(9, i => { const a = -Math.PI / 2 + (i / 8) * Math.PI; return [Math.cos(a) * 9.5, Math.sin(a) * 9.5] as [number, number]; }), [195.5, 978, 377], [0, 0, 1], 18, 60));
  // Hoses that dive behind the cover
  kit.both('rubber', tube([[232, 1030, 150], [262, 1010, 160], [286, 975, 150], [298, 940, 120]], 5, { sides: 8 }), tube([[176, 1006, 214], [206, 984, 208], [250, 972, 180], [286, 962, 140]], 4, { sides: 8 }));
}

/** Mirror outline seen from behind, right side: [z, y]. */
const GLASS: [number, number][] = [[334, 1176], [352, 1212], [374, 1243], [392, 1250], [440, 1249], [455, 1240], [458, 1212], [448, 1176], [438, 1163], [410, 1157], [362, 1160]];

export function mirrors(kit: Kit) {
  const edge = rounded(GLASS, 6, 3), depth = (z: number) => 128 - (z - 390) * 0.22;
  // Shell: the outline shrinks towards a ridge, which gives the back its crease
  const ridge = ([z, y]: [number, number]): [number, number] => { const t = Math.min(Math.max(((z - 352) * 78 + (y - 1174) * 40) / (78 * 78 + 40 * 40), 0), 1); return [352 + 78 * t, 1174 + 40 * t]; };
  const shell = [[0, 1], [3, 1.03], [15, 1.03], [26, 0.95], [38, 0.78], [50, 0.5], [57, 0.26], [60, 0.08]].map(([d, k]): V3[] => edge.map(q => { const [z, y] = ridge(q), zz = z + (q[0] - z) * k; return [depth(zz) + d, y + (q[1] - y) * k, zz]; }));
  kit.both('plastic', loft(shell, { angle: 32 }));
  const glass = edge.map(([z, y]): V3 => { const zz = 398 + (z - 398) * 0.94; return [depth(zz) - 0.6, 1204 + (y - 1204) * 0.94, zz]; });
  kit.both('mirror', loft([glass, glass.map(([x, y, z]): V3 => [x + 1, y, z])], { angle: 20 }));
  // Stalk and its rubber boot on the bar clamp
  kit.both('satin', tube([[195, 1090, 207], [195, 1112, 208], [192, 1126, 216], [184, 1140, 246], [172, 1156, 290], [164, 1167, 326], [160, 1174, 352]], [6.5, 6.5, 6.5, 6.5, 7, 12, 16], { sides: 12, steps: 40 }));
  kit.both('satin', lathe([[0, 0], [10, 0], [10.5, 14], [11, 16], [10, 48], [8, 55], [0, 55]], [196, 1044, 206], [0, 1, 0], 18, 35));
}

/** Hood round the instruments, right half. First skin: matte black hood, second: gloss black face, third: the dark inside of the windscreen. */
const DASH: Cage = {
  out: [-1, 0.8, 0],
  v: {
    // Rim, and the ridge that runs from it down to the lip
    r0: [428, 1061, 0], r1: [426, 1060, 84], r3: [399, 1003, 158], r5: [357, 973, 209], e5: [360, 968, 182],
    // Edge of the recess for the instruments
    i0: [412, 1019, 0], i1: [412, 1019, 63], i3: [388, 995, 131], i4: [360, 962, 98], i5: [353, 955, 50], i6: [353, 955, 0],
    l0: [322, 946, 0], l1: [323, 947, 70], l2: [333, 952, 140], l3: [345, 958, 172],
    // Side towards the windscreen
    s0: [404, 1120, 0], s1: [427, 1078, 122], s2: [449, 1004, 151], s3: [450, 966, 186], s5: [392, 966, 206],
  },
  f: [
    'r0 r1 i1 i0', 'r1 r3 i3 i1', 'r3 e5 l3 l2 i3', 'r3 r5 l3 e5', 'i4 i3 l2 l1', 'i5 i4 l1', 'i6 i5 l1 l0', 'r3 r5 s5 s3 s2',
    '#1', 'i0 i1 i5 i6', 'i1 i3 i4 i5', '#2', 'r1 r3 s2 s1', 'r0 r1 s1 s0',
  ],
  c: [['i0 i1 i3 i4 i5 i6', 3.4], ['r0 r1 r3 r5', 3.4], ['r3 e5 l3', 2.4]],
  corner: 'r1 r3 r5 l3 i1 i3 i4 i5 s1 s2 s3 s5',
};

const SEGMENTS: Record<string, number[][]> = {
  // Seven-segment bars in a 10 x 18 cell: x, y, width, height
  a: [[1.4, 16.4, 7.2, 1.6]], b: [[8.4, 9.6, 1.6, 7]], c: [[8.4, 1.4, 1.6, 7]], d: [[1.4, 0, 7.2, 1.6]], e: [[0, 1.4, 1.6, 7]], f: [[0, 9.6, 1.6, 7]], g: [[1.4, 8.2, 7.2, 1.6]],
};
const DIGITS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];

/** Outlines of a digit whose lower left corner is at x/y, `k` times the size of the cell. */
export const digitBars = (n: number, x: number, y: number, k: number) => [...DIGITS[n]].flatMap(c => SEGMENTS[c]).map(([sx, sy, w, h]): [number, number][] => [[x + sx * k, y + sy * k], [x + (sx + w) * k, y + sy * k], [x + (sx + w) * k, y + (sy + h) * k], [x + sx * k, y + (sy + h) * k]]);

/** Instrument face: blue display in a silver frame, with the indicator arrows. */
export function dash(kit: Kit) {
  kit.panel(DASH, ['plastic', 'meter', 'void'], { mirror: 'weld' });
  // The face leans back about 47 degrees: work in its own flat coordinates
  const at: V3 = [388, 993, 0], up: V3 = [0.68, 0.733, 0], lay = (g: THREE.BufferGeometry, lift = 0) => onPlane(g, [at[0] - 0.733 * lift, at[1] + 0.68 * lift, 0], [0, 0, 1], up);
  const outer: [number, number][] = [[-124, 0], [-66, 31], [66, 31], [124, 0], [97, -31], [-97, -31]], inner: [number, number][] = [[-117.5, 0.4], [-64.8, 28.2], [64.8, 28.2], [117.5, 0.4], [94.6, -29.6], [-94.6, -29.6]];
  kit.add('silver', lay(plate(outer, 0, 5, { holes: [inner], bevel: 0.6 }), 1));
  kit.add('lcd', lay(plate(rounded([[-51, 26], [51, 26], [53, 6], [44, -28], [-44, -28], [-53, 6]], 5), 0, 1.4), 1));
  const digit = (n: number, x: number, y: number, k: number) => digitBars(n, x, y, k).map(o => lay(plate(o, 0, 0.4), 2.5));
  kit.add('ink', ...digit(0, 4, -4, 1.45), ...[1, 0, 0, 0].flatMap((n, i) => digit(n, -48 + i * 7 + (i > 1 ? 3 : 0), 17, 0.42)), ...[1, 0, 0, 0].flatMap((n, i) => digit(n, 8 + i * 6.5, -23, 0.4)), ...[5, 5, 0].flatMap((n, i) => digit(n, -32 + i * 6.5, -23, 0.4)));
  kit.add('ink', ...around(8, i => lay(plate([[-44 + i * 11.2, -9], [-34 + i * 11.2, -9], [-34 + i * 11.2, -13 - Math.abs(i - 3.5) * 0.2], [-44 + i * 11.2, -13 - Math.abs(i - 3.5) * 0.2]], 0, 0.4), 2.5)));
  // Green arrows and the maker's strip under the display
  for (const side of [1, -1]) kit.add('arrow', lay(plate([[106, 3], [76, 4], [66, -4], [62, -9], [73, -1], [106, 0]].map(([x, y]): [number, number] => [x * side, y]), 0, 0.5), 2.2));
  kit.add('blue', lay(plate([[-17, -35.5], [17, -35.5], [15, -39.5], [-15, -39.5]], 0, 0.6), 3));
  // Buttons below the face
  kit.both('satin', lay(plate(rounded([[34, -40], [56, -34], [80, -42], [58, -50]], 5), 0, 3, { bevel: 1 }), 4));
}

/** Key knob, warning label and glove box lines on the panel under the handlebar. */
export function panelDetails(kit: Kit, cover: THREE.BufferGeometry) {
  // The panel faces the rider: drawn from behind as [z, y]
  const stick = (outline: [number, number][], lift: number) => decal(cover, [outline], lift, { at: [0, 0, 0], right: [0, 0, 1], up: [0, 1, 0] });
  kit.add('plastic', stick(rounded([[66, 905], [138, 915], [140, 858], [108, 838], [72, 846]], 10), 0.6));
  kit.add('white', stick(rounded([[14, 868], [52, 868], [52, 836], [14, 836]], 3), 0.5));
  kit.add('amber', stick([[14, 868], [52, 868], [52, 860], [14, 860]], 0.7));
  kit.add('satin', lathe([[0, 0], [21, 0], [21, 5], [17, 8], [0, 8]], [214, 880, 103], [-1, 0.1, 0.1], 26, 30), onPlane(plate(rounded([[-5, -15], [5, -15], [4, 15], [-4, 15]], 2), 0, 12, { bevel: 1.5 }), [206, 881, 104], [0, 0, 1], [0, 1, 0]));
}
