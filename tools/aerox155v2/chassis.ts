import type * as THREE from 'three';
import { Kit, around, bolt, box, decal, lathe, loft, plate, rod, rounded, spring, stroke, tube, type V3 } from '../moto3d/parts';
import { panel, type Cage } from '../moto3d/subd';
import { maker } from '../miosporty/badges';
import { measured, outline, seen } from './photo';

// ---- Silencer --------------------------------------------------------------------------------

/** Heat shield: one long faceted cover from the outlet to the front bolts. */
export const GUARD_SHAPE: Omit<Cage, 'v'> = {
  f: ['t0 t1 r1 r0', 't1 t2 r1', 't2 t3 r2 r1', 't3 t4 r3 r2', 't4 t5 t6 t7 r3', 't7 t8 r4 r3', 't8 t9 r5 r4', 't9 t10 b5 r5', 'r0 r1 b1 b0', 'r1 r2 b2 b1', 'r2 r3 b3 b2', 'r3 r4 b4 b3', 'r4 r5 b5 b4', 'b1 b2 d2 d1', 'b2 b3 d3 d2', 'b3 b4 d4 d3', 'b0 b1 d1', 'b4 b5 d4'],
  c: [['r0 r1 r2 r3 r4 r5', 2.4], ['b0 b1 b2 b3 b4 b5', 2.6], ['t2 r1', 1.4]],
  corner: 't0 t2 t5 t6 t7 t10 b0 b5',
};
const GUARD = measured({
  ...GUARD_SHAPE,
  v: {
    t0: [-940, 533, 184], t1: [-920, 540, 186], t2: [-817, 543, 196], t3: [-720, 499, 206], t4: [-620, 455, 216], t5: [-572, 458, 238], t6: [-545, 448, 242], t7: [-539, 404, 252], t8: [-501, 373, 254], t9: [-451, 301, 248], t10: [-448, 251, 236],
    r0: [-934, 516, 250], r1: [-840, 514, 276], r2: [-740, 458, 288], r3: [-630, 398, 292], r4: [-556, 352, 290], r5: [-486, 288, 274],
    b0: [-904, 484, 262], b1: [-812, 428, 288], b2: [-700, 356, 294], b3: [-600, 294, 292], b4: [-520, 248, 282], b5: [-482, 226, 256],
    d1: [-800, 404, 268], d2: [-690, 330, 272], d3: [-590, 272, 270], d4: [-512, 234, 262],
  },
});

/** The silencer under it. */
const CORE = measured({
  v: {
    a0: [-936, 528, 178], a1: [-934, 520, 226], a2: [-906, 470, 248], a3: [-898, 440, 236], a4: [-898, 438, 184], a5: [-918, 480, 160],
    b0: [-740, 480, 176], b1: [-740, 470, 236], b2: [-740, 400, 268], b3: [-764, 351, 250], b4: [-764, 350, 186], b5: [-744, 410, 160],
    c0: [-560, 386, 180], c1: [-560, 380, 236], c2: [-560, 310, 262], c3: [-582, 261, 250], c4: [-582, 260, 190], c5: [-566, 320, 164],
    d0: [-470, 270, 200], d1: [-470, 268, 234], d2: [-470, 240, 246], d3: [-482, 226, 236], d4: [-482, 226, 206], d5: [-474, 246, 190],
  },
  f: ['abcd'].flatMap(s => [...s].slice(1).flatMap((n, i) => around(6, k => `${s[i]}${k} ${s[i]}${(k + 1) % 6} ${n}${(k + 1) % 6} ${n}${k}`))).concat('a0 a1 a2 a3 a4 a5'),
  c: [['a0 a1 a2 a3 a4 a5 a0', 2.8], ['a3 b3 c3 d3', 1]],
});

export function exhaust(kit: Kit) {
  const guard = panel(GUARD, { lip: 9 }).skins[0];
  kit.add('guard', guard).panel(CORE, 'satin', { levels: 2 });
  for (const [x, y, z] of [[-809, 465, 285], [-571, 423, 272], [-556, 334, 291]] as V3[]) {
    const [px, py] = seen([x, y, z]);
    kit.add('seam', lathe([[0, 0], [11, 0], [11, 3], [0, 3]], [px, py, z - 3], [0, 0.15, 1], 22, 20)).add('chrome', bolt([px, py, z - 1], [0, 0.15, 1], 7.5, 5, false));
  }
  // Lines pressed into the shield
  kit.add('seam', decal(guard, stroke(outline([[-800, 520], [-846, 470], [-700, 372]], 285), 1.8), 0.5));
  // Small round outlet high in the rear face
  const out = seen([-930, 496, 204]), back: V3 = [-0.94, 0.34, 0.05];
  kit.add('satin', lathe([[13, -10], [18, -10], [18, 10], [13, 10], [13, -10]], out, back, 26, 30)).add('void', lathe([[0, 0], [13, 0], [13, 3], [0, 3]], out, back, 22, 30));
  kit.add('satin', tube([[-476, 246, 218], [-430, 206, 222], [-385, 180, 212], [-300, 170, 190], [-220, 176, 160], [-160, 196, 110], [-150, 262, 30]], [25, 21, 18, 16, 16, 16, 16], { sides: 18, steps: 44 }));
}

// ---- Engine ----------------------------------------------------------------------------------

/** Points read off a close-up of the left side, in pixels, as [x, y] on the bike. */
const left = (points: [number, number][]) => points.map(([px, py]): [number, number] => { const dx = px - 1008, dy = py - 530; return [-597 - 0.55 * (dx - 0.04 * dy), 279 - 0.55 * (dy + 0.04 * dx)]; });
const spot = (px: number, py: number) => left([[px, py]])[0];

/** Radiator cover on the right. */
function radiator(kit: Kit) {
  const z = 226, on = (points: [number, number][]) => outline(points, z);
  const frame = rounded(on([[-446, 446], [-404, 473], [-329, 464], [-261, 395], [-186, 301], [-201, 226], [-250, 232], [-439, 226], [-389, 289], [-404, 401]]), 9);
  const mouth = rounded(on([[-393, 384], [-361, 407], [-292, 404], [-250, 352], [-211, 304], [-228, 258], [-250, 256], [-370, 279], [-393, 302], [-394, 345]]), 6);
  // A sunken window in a plate with sloping edges
  const ring = (points: [number, number][], depth: number) => points.map(([x, y]): V3 => [x, y, depth]);
  kit.add('plastic', loft([ring(frame, z - 62), ring(frame, z - 9), ring(frame.map(([x, y]) => [x + (-310 - x) * 0.05, y + (345 - y) * 0.05]), z), ring(mouth, z), ring(mouth, z - 42)], { angle: 28, caps: false }));
  kit.add('seam', plate(mouth, z - 44, z - 40));
  const [x0, , y0] = [-372, 0, 250];
  kit.add('satin', ...around(20, i => { const x = x0 + 8 + i * 7.4; return plate([[x, y0], [x + 1.6, y0], [x - 8.4, 410], [x - 10, 410]], z - 42, z - 30); }));
  for (let i = 0; i < 5; i++) { const y = 382 - i * 27; kit.add('plastic', plate(on([[-394, y + 8], [-215 - i * 1 + (i < 2 ? -22 + i * 11 : 0), y - 16], [-215 - i + (i < 2 ? -22 + i * 11 : 0), y - 23], [-394, y]]), z - 38, z - 14, { bevel: 1.5 })); }
  for (const [x, y, s] of [[-402, 445, 1], [-398, 266, -1]] as const) { const tri = rounded(on([[x - 15, y + 7 * s], [x + 15, y + 7 * s], [x, y - 12 * s]]), 4); kit.add('seam', plate(tri, z - 1, z + 0.4)).add('chrome', bolt([...seen([x, y, z]).slice(0, 2), z] as V3, [0, 0, 1], 5, 3, false)); }
  const [bx, by] = seen([-196, 296, z]);
  kit.add('seam', lathe([[0, 0], [9, 0], [9, 1], [0, 1]], [bx, by, z], [0, 0, 1], 18, 20)).add('satin', bolt([bx, by, z + 0.5], [0, 0, 1], 6, 3, false));
}

/** Belt case, air box and all the metal between them. The special edition has a badge on the air box. */
export function engine(kit: Kit) {
  radiator(kit);
  // Crankcase, gearbox with its lugs, cylinder lying forward under the floor
  kit.add('cast', plate(rounded([[-250, 200], [-250, 330], [-330, 372], [-520, 380], [-600, 330], [-640, 300], [-620, 215], [-470, 176], [-300, 172]], 14), -150, 130, { bevel: 8 }));
  kit.add('alloy', plate(rounded(left([[1040, 352], [1104, 286], [1140, 296], [1136, 364], [1226, 392], [1256, 452], [1254, 566], [1200, 616], [1100, 660], [1000, 640], [960, 420]]), 10), -196, -78, { bevel: 8 }));
  for (const [px, py] of [[1112, 340], [1172, 398], [1243, 506], [1188, 590], [1106, 396]]) kit.add('chrome', bolt([...spot(px, py), -196] as V3, [0, 0, -1], 8, 10));
  kit.add('alloy', box([150, 124, 150], [-206, 262, 0], [0, 0, 8], 8), ...around(6, i => box([6, 140, 150], [-196 + i * 14, 262 + i * 2, 0], [0, 0, 8], 2)));
  kit.add('satin', box([60, 130, 150], [-110, 276, 0], [0, 0, 8], 8), box([190, 64, 170], [-400, 420, -40], [0, 0, -8], 12), box([120, 60, 120], [-300, 392, -50], [0, 0, -14], 10));
  // Intake hoses above the belt case
  kit.add('rubber', tube([[...spot(560, 262), -120], [...spot(470, 268), -132], [...spot(390, 288), -120], [-240, 380, -80]] as V3[], 17, { sides: 14 }), tube([[...spot(566, 236), -140], [...spot(480, 232), -150], [...spot(390, 262), -140]] as V3[], 6, { sides: 8 }));

  // Belt case
  const shell = left([[352, 512], [384, 436], [448, 362], [500, 384], [560, 414], [700, 406], [830, 376], [1000, 352], [1060, 372], [1120, 415], [1184, 440], [1226, 482], [1236, 540], [1196, 592], [1100, 642], [1050, 668], [830, 672], [790, 696], [560, 692], [440, 704], [378, 676], [362, 648], [376, 632], [370, 560]]);
  kit.add('trim', plate(rounded(shell, 12), -232, -150, { bevel: 10, angle: 50 }));
  // Raised web between the two round covers
  kit.add('trim', plate(rounded(left([[560, 440], [720, 428], [900, 398], [960, 420], [960, 620], [890, 604], [760, 598], [620, 640], [560, 640]]), 14), -238, -220, { bevel: 5, angle: 50 }));
  kit.add('trim', plate(rounded(left([[688, 566], [764, 494], [920, 432], [930, 600], [890, 606], [706, 594]]), 8), -245, -226, { bevel: 6, angle: 50 }));
  const cover = (px: number, py: number, k: number) => { const at = [...spot(px, py), 0] as V3; kit.add('trim', lathe([[0, 200], [70 * k, 200], [70 * k, 232], [66 * k, 243], [58 * k, 248], [51 * k, 248], [47 * k, 243], [44 * k, 243], [40 * k, 246], [0, 246.5]], at, [0, 0, -1], 48, 32)); };
  cover(511, 549, 0.94); cover(1008, 530, 1);
  const [nx, ny] = spot(950, 541), c = 0.999, n = -0.03;
  kit.add('seam', ...maker(60, 14).map(o => plate(o.map(([px, py]): [number, number] => [nx - (px * c - py * n), ny + px * n + py * c]), -247.4, -246)));
  for (const [px, py] of [[651, 480], [655, 592], [880, 541], [1173, 512], [370, 524], [492, 679]]) { const [x, y] = spot(px, py); kit.add('seam', lathe([[0, 0], [11, 0], [11, 1], [0, 1]], [x, y, px > 600 && px < 900 ? -238 : -232], [0, 0, -1], 20, 20)).add('satin', bolt([x, y, px > 600 && px < 900 ? -238.5 : -232.5], [0, 0, -1], 7, 4, false)); }
  for (const [px, py] of [[457, 380], [535, 702], [842, 680], [940, 686]]) kit.add('chrome', bolt([...spot(px, py), -226] as V3, [0, 0, -1], 7, 9));

  // Air box in two halves
  const rim = left([[474, 350], [562, 252], [660, 176], [790, 116], [900, 82], [1000, 70], [1062, 88], [1114, 128], [1162, 194], [1146, 256], [1122, 306], [1060, 344], [850, 350], [800, 374], [700, 404], [550, 406], [494, 368]]);
  kit.add('satin', plate(rounded(rim, 14), -196, -100, { bevel: 5, angle: 45 }));
  const hull = (points: [number, number][]) => plate(rounded(left(points), 12, 4), -246, -186, { bevel: 18, angle: 55 });
  kit.add('trim', hull([[494, 356], [570, 276], [650, 212], [724, 164], [770, 256], [796, 326], [848, 332], [758, 390], [700, 400], [552, 400]]), hull([[728, 164], [800, 132], [900, 100], [992, 92], [1044, 106], [1094, 144], [1138, 200], [1124, 250], [1098, 300], [1060, 328], [852, 330], [800, 322], [776, 256]]));
  for (const [px, py] of [[561, 260], [795, 122], [1003, 88], [1148, 196], [1040, 351]]) { const [x, y] = spot(px, py); kit.add('satin', lathe([[0, 0], [11, 0], [11, 16], [0, 16]], [x, y, -188], [0, 0, -1], 18, 20)).add('chrome', bolt([x, y, -204], [0, 0, -1], 6, 3, false)); }
  // Brake arm with its rod and spring
  kit.add('alloy', plate(rounded(left([[1196, 560], [1228, 556], [1250, 672], [1246, 696], [1222, 694], [1206, 640]]), 6), -104, -94, { bevel: 2 }));
  const pivot = spot(1236, 683), front = spot(1080, 680);
  kit.add('silver', rod([...pivot, -100], [-360, 172, -110], 3.4, 3.4, 8), spring([...pivot, -100], [...front, -102], 8.5, 1.9, 13, 6)).add('chrome', bolt([...pivot, -104], [0, 0, -1], 8, 8));
}

/** Black guard between the rear tyre and the engine. */
const HUGGER: Cage = {
  out: [0.6, 0.8, 0],
  v: {
    t0: [-700, 566, 0], t1: [-620, 556, 0], t2: [-540, 526, 0], t3: [-476, 474, 0], t4: [-436, 402, 0], t5: [-424, 330, 0],
    m0: [-698, 560, 62], m1: [-620, 551, 64], m2: [-541, 521, 64], m3: [-479, 470, 64], m4: [-440, 400, 64], m5: [-428, 330, 64],
    s0: [-680, 530, 86], s1: [-610, 520, 88], s2: [-552, 490, 90], s3: [-506, 444, 90], s4: [-476, 386, 90], s5: [-466, 330, 90],
  },
  f: ['t0 t1 m1 m0', 't1 t2 m2 m1', 't2 t3 m3 m2', 't3 t4 m4 m3', 't4 t5 m5 m4', 'm0 m1 s1 s0', 'm1 m2 s2 s1', 'm2 m3 s3 s2', 'm3 m4 s4 s3', 'm4 m5 s5 s4'],
};
export const hugger = (kit: Kit) => { kit.panel(HUGGER, 'plastic', { mirror: 'weld', levels: 2 }); };

/** Centre and side stand, folded up. */
export function stands(kit: Kit) {
  for (const z of [1, -1]) kit.add('satin', tube([[-330, 172, z * 86], [-430, 152, z * 96], [-540, 128, z * 112]], [13, 12, 11], { sides: 12 }), box([54, 14, 34], [-554, 118, z * 116], [0, 0, -14], 4));
  kit.add('satin', rod([-335, 172, -112], [-335, 172, 112], 12, 12, 14), rod([-436, 151, -96], [-436, 151, 96], 9, 9, 12), tube([[-500, 138, -106], [-520, 138, -150], [-530, 146, -196]], 8, { sides: 10 }), box([30, 11, 40], [-534, 149, -210], [0, 0, -8], 4));
  kit.add('silver', spring([-350, 164, -118], [-470, 142, -118], 9, 2, 12, 6));
  kit.add('satin', box([54, 34, 26], [-150, 190, -150], [0, 0, -8], 6), tube([[-150, 186, -166], [-240, 166, -190], [-350, 150, -200]], [10, 9.5, 9], { sides: 10 }), box([42, 12, 38], [-364, 146, -203], [0, 0, -8], 4)).add('chrome', bolt([-150, 188, -163], [0, 0, -1], 8, 7));
}

// ---- Suspension ------------------------------------------------------------------------------

const TOP: V3 = [-608, 668, 114], BOTTOM: V3 = [-648, 440, 114];
const along = (t: number, back = 0): V3 => [TOP[0] + (BOTTOM[0] - TOP[0]) * t - back * 0.985, TOP[1] + (BOTTOM[1] - TOP[1]) * t + back * 0.173, TOP[2]];

/** Twin rear shocks. */
export function shocks(kit: Kit) {
  kit.both('satin', spring(along(0.1), along(0.86), 24, 4.2, 13, 7));
  kit.both('satin', rod(along(0.04), along(0.68), 14, 14, 18), rod(along(0.84), along(0.9), 27, 24, 22), rod(along(-0.04), along(0.12), 24, 27, 24, 2));
  kit.both('chrome', rod(along(0.3), along(0.97), 8, 8, 14), bolt([BOTTOM[0], BOTTOM[1], 128], [0, 0, 1], 9, 8));
  kit.both('satin', lathe([[8, -14], [16, -14], [16, 14], [8, 14], [8, -14]], BOTTOM, [0, 0, 1], 20, 30));
}

/** Gold gas reservoirs behind the springs, on the special edition only. */
export function reservoirs(kit: Kit) {
  kit.both('satin', rod(along(-0.04, 54), along(0.12, 54), 23, 25, 24, 2), box([60, 26, 26], along(0.04, 28), [0, 0, -10], 5));
  kit.both('gold', rod(along(0.12, 54), along(0.52, 54), 23, 23, 26, 3), rod(along(0.42, 54), along(0.45, 54), 23.8, 23.8, 26, 0.5));
}

/** Direction of the fork legs, bottom to top. */
const FORK: V3 = [-0.4462, 0.8949, 0];
const leg = (d: number, z = 96): V3 => [689 + FORK[0] * d, 234 + FORK[1] * d, z];

export function forkLegs(kit: Kit) {
  kit.both('fork', lathe([[0, 0], [16, 0], [20, 5], [20.5, 60], [20, 170], [19.5, 270], [24, 274], [24, 296], [20, 302], [0, 302]], leg(0), FORK, 28, 30));
  kit.both('fork', plate(rounded([[646, 236], [676, 234], [694, 256], [684, 284], [652, 298], [630, 280]], 9), 80, 110, { bevel: 5 }));
  kit.both('chrome', bolt([675, 263, 108], [0, 0, 1], 13, 9), rod([675, 263, 116], [675, 263, 123], 7, 7, 14, 1)).add('steel', rod([675, 263, -84], [675, 263, 84], 8, 8, 14));
  for (const [x, y, z] of [[614, 470, 95], [654, 395, 99]] as V3[]) { const [px, py] = seen([x, y, z]); kit.both('seam', lathe([[0, 0], [11, 0], [11, 2], [0, 2]], [px, py, z - 1], [0, 0, 1], 20, 20)).both('chrome', bolt([px, py, z], [0, 0, 1], 7.5, 5, false)); }
}

export function forkTubes(kit: Kit) {
  kit.both('chrome', rod(leg(296), leg(500), 14.5, 14.5, 24));
  kit.add('satin', box([92, 34, 246], [455, 652, 0], [0, 0, 26], 8), rod([462, 620, 0], [310, 924, 0], 26, 26, 18));
}

/** Silver folded footrest on both sides, with the black plate behind it. */
export function steps(kit: Kit) {
  const z = 244, peg = outline([[-277, 554], [-268, 562], [-256, 560], [-168, 482], [-172, 466], [-184, 460], [-196, 466]], z);
  kit.both('silver', plate(rounded(peg, 6), z - 16, z + 4, { bevel: 4, angle: 50 }));
  kit.both('satin', plate(rounded(outline([[-206, 486], [-160, 484], [-150, 462], [-176, 440], [-204, 462]], 226), 6), 214, 240, { bevel: 4 }), rod([...seen([-182, 470, z]).slice(0, 2), 222] as V3, [...seen([-182, 470, z]).slice(0, 2), z + 7] as V3, 8, 8, 14, 2));
}

/** Long tongue behind the rear wheel with the blank number plate, and the reflectors. */
export function plateHolder(kit: Kit) {
  // From the top down: rear edge, front edge and half width
  const rows: [number, number, number, number, number][] = [[-820, 730, -714, 699, 62], [-846, 694, -754, 668, 84], [-866, 640, -806, 630, 96], [-892, 584, -852, 574, 92], [-926, 522, -897, 516, 84], [-960, 462, -940, 458, 66], [-1000, 400, -990, 396, 46], [-1014, 377, -1008, 376, 32]];
  const ring = ([x, y, fx, fy, w]: typeof rows[number]): V3[] => { const half: V3[] = [[x + 4, y, w * 0.45], [x, y, w * 0.8], [x + 7, y, w], [fx, fy, w * 0.94], [fx + 3, fy, w * 0.72]]; return [...half, ...half.map(([px, py, z]): V3 => [px, py, -z]).reverse()]; };
  kit.add('plastic', loft(rows.map(ring), { angle: 24 }), box([110, 44, 120], [-780, 722, 0], [0, 0, 12], 10));
  const a: V3 = [-846, 700, 0], b: V3 = [-880, 606, 0], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const lay = (g: THREE.BufferGeometry, lift: number) => g.translate(0, 0, lift / 1000).rotateY(-Math.PI / 2).rotateZ(-Math.atan2(a[0] - b[0], a[1] - b[1])).translate((a[0] + b[0]) / 2000, (a[1] + b[1]) / 2000, 0);
  kit.add('satin', lay(plate(rounded([[-104, -len / 2], [104, -len / 2], [104, len / 2], [-104, len / 2]], 10), -2, 2, { bevel: 0.8 }), 10));
  // Red reflector in its frame
  const c: V3 = [-934, 516, 0], tilt = (g: THREE.BufferGeometry, lift: number) => g.translate(0, 0, lift / 1000).rotateY(-Math.PI / 2).rotateZ(-0.5).translate(c[0] / 1000, c[1] / 1000, 0);
  kit.add('satin', tilt(plate(rounded([[-50, -20], [50, -20], [50, 20], [-50, 20]], 5), -2, 8, { bevel: 2 }), 0)).add('redLens', tilt(plate(rounded([[-44, -14], [44, -14], [44, 14], [-44, 14]], 3), 0, 4, { bevel: 1 }), 7));
}

/** Dark filler that keeps daylight from showing through the gaps between the panels. */
export function filler(kit: Kit) {
  const ring = (x: number, y: number, h: number, w: number): V3[] => around(12, i => { const a = (i / 12) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); return [x, y + Math.sign(n) * Math.abs(n) ** 0.7 * h, Math.sign(c) * Math.abs(c) ** 0.7 * w]; });
  kit.add('void', loft([ring(-684, 816, 28, 84), ring(-600, 780, 54, 128), ring(-480, 730, 76, 150), ring(-340, 650, 70, 160), ring(-200, 590, 64, 146), ring(-80, 560, 40, 110)]));
  kit.add('void', loft([ring(-160, 440, 40, 190), ring(-60, 410, 90, 176), ring(60, 390, 110, 160), ring(200, 420, 130, 160), ring(300, 440, 130, 160)]));
  kit.add('void', loft([[340, 400, 50, 150], [360, 520, 80, 160], [430, 620, 100, 165], [450, 700, 90, 175], [420, 800, 90, 165], [380, 890, 60, 130]].map(([x, y, d, w]): V3[] => around(12, i => { const a = (i / 12) * Math.PI * 2; return [x + Math.cos(a) * d, y, Math.sin(a) * w]; }))));
  // Hinge of the seat, under its nose
  kit.add('plastic', box([76, 40, 96], [0, 604, 0], [0, 0, -6], 6));
}

/** Pan between the skirts, and the lighter panel under it. */
export function belly(kit: Kit) {
  kit.add('plastic', loft([-160, -20, 100, 220, 380, 396].map((x, i): V3[] => { const y = [236, 208, 178, 174, 190, 206][i], w = [198, 190, 172, 166, 148, 140][i]; return [[x, y, -w], [x, y, w], [x, y + 40, w - 4], [x, y + 40, 4 - w]]; })));
  kit.add('guard', loft([[-24, 206, 150], [98, 164, 140], [220, 172, 130]].map(([x, y, w]): V3[] => [[x, y - 2, -w], [x, y - 2, w], [x, y + 20, w], [x, y + 20, -w]])));
}
