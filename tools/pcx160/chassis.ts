import type * as THREE from 'three';
import { Kit, around, bolt, box, decal, lathe, lean, loft, plate, rod, rounded, spring, stroke, tube, type V3 } from '../moto3d/parts';
import { panel, type Cage } from '../moto3d/subd';

/** Heat guard of the silencer, with the bracket that carries it. */
const GUARD: Cage = {
  v: {
    t0: [-822, 494.9, 190], t1: [-799.6, 500.2, 190], t2: [-729.9, 460.7, 190], t3: [-661.1, 420.2, 195],
    a0: [-825.6, 499.8, 238], a1: [-799, 504, 243], a2: [-729.6, 464.8, 245], a3: [-660.1, 423.1, 247], a4: [-604.9, 388.1, 252], a5: [-530.9, 340.8, 268],
    b0: [-828.9, 482.6, 260], b1: [-799.3, 490.9, 270], b2: [-711.7, 437.7, 274], b3: [-638.5, 393.5, 277], b3b: [-600.6, 370.9, 279], b4: [-535.4, 331.3, 281], b5: [-475.8, 278.7, 274],
    c0: [-848.1, 439.2, 278], c1: [-830, 436, 291], c2: [-734.9, 373.8, 294], c3: [-660.6, 324.5, 296], c4: [-589.1, 277.7, 296],
    d0: [-869.4, 383.4, 260], d1: [-855.1, 376.4, 273], d2: [-755.9, 317.9, 275], d3: [-664.7, 260.5, 275], d4: [-573.5, 221.4, 274], d5: [-509, 207.4, 262],
    e0: [-866, 368.7, 212], e1: [-850.1, 358.3, 214], e2: [-750.2, 302, 216], e3: [-662.2, 244.4, 218], e4: [-571.4, 208, 222], e5: [-508.5, 197.6, 222],
    F: [-420.8, 220.8, 250], k1: [-575, 423.3, 250], k2: [-525, 391, 256], k3: [-472.5, 313, 262], w2: [-564.5, 397.2, 251], w3: [-538.1, 380.5, 255], w4: [-522, 340.6, 264],
  },
  f: [
    't0 t1 a1 a0', 't1 t2 a2 a1', 't2 t3 a3 a2', 'a0 a1 b1 b0', 'a1 a2 b2 b1', 'a2 a3 b3 b2', 'a3 a4 b3b b3', 'a4 a5 b4 b3b', 'b0 b1 c1 c0', 'c0 c1 d1 d0',
    'b1 b2 c2 c1', 'b2 b3 c3 c2', 'b3 b3b b4 c4 c3', 'c1 c2 d2 d1', 'c2 c3 d3 d2', 'c3 c4 d4 d3', 'b4 b5 F d5 d4 c4',
    'd0 d1 e1 e0', 'd1 d2 e2 e1', 'd2 d3 e3 e2', 'd3 d4 e4 e3', 'd4 d5 e5 e4', 'd5 F e5',
    'a3 k1 w2 a4', 'k1 k2 w3 w2', 'k2 k3 w4 w3', 'k3 F b5 w4', 'w4 b5 b4 a5',
  ],
  c: [
    ['a0 a1 a2 a3 a4 a5', 2.8], ['b1 b2 b3 b3b b4', 2.6], ['c1 c2 c3 c4', 1.6], ['b4 c4 d4', 2.6], ['b4 b5 F', 3.2], ['d0 d1 d2 d3 d4 d5 F', 2.6], ['b1 c1 d1', 2.6], ['a1 b1', 2],
  ],
  corner: 'k1 k2 a4 w2 w3 w4 a5 F',
};

/** Satin silver end cap. Second skin: inside of the outlet. */
const TIP: Cage = {
  out: [-1, 0.3, 0.3],
  v: {
    g0: [-823.8, 492, 184], g1: [-820.7, 494.4, 234], g2: [-840.5, 444.8, 262], g3: [-862.6, 385.3, 248], g4: [-862.7, 374.8, 205], g5: [-853.1, 412, 166], g6: [-835, 461.9, 162],
    r0: [-881.4, 492.2, 188], r1: [-887, 494, 226], r2: [-900.7, 444, 246], r3: [-888.6, 385.9, 236], r4: [-884.9, 381.4, 206], r5: [-898.5, 412.4, 174], r6: [-894.9, 462.3, 170],
    h0: [-890.1, 472.7, 193], h1: [-892.9, 474, 219], h2: [-902.8, 443.2, 232], h3: [-897.4, 412.8, 226], h4: [-894.4, 407.5, 203], h5: [-901.1, 423.7, 188], h6: [-896.2, 455.1, 184],
    p0: [-850.7, 468.7, 193], p1: [-852.2, 470.1, 219], p2: [-864.3, 440.5, 230], p3: [-862.3, 412.6, 224], p4: [-858.9, 407.5, 203], p5: [-862.8, 422.5, 190], p6: [-857.9, 452.6, 186],
  },
  f: [
    'g0 g1 r1 r0', 'g1 g2 r2 r1', 'g2 g3 r3 r2', 'g3 g4 r4 r3', 'g4 g5 r5 r4', 'g5 g6 r6 r5', 'g6 g0 r0 r6',
    'r0 r1 h1 h0', 'r1 r2 h2 h1', 'r2 r3 h3 h2', 'r3 r4 h4 h3', 'r4 r5 h5 h4', 'r5 r6 h6 h5', 'r6 r0 h0 h6',
    '#1', 'h0 h1 p1 p0', 'h1 h2 p2 p1', 'h2 h3 p3 p2', 'h3 h4 p4 p3', 'h4 h5 p5 p4', 'h5 h6 p6 p5', 'h6 h0 p0 p6', 'p0 p1 p2 p3 p4 p5 p6',
  ],
  c: [['r0 r1 r2 r3 r4 r5 r6 r0', 2.2], ['h0 h1 h2 h3 h4 h5 h6 h0', 2.6]],
};

export function exhaust(kit: Kit) {
  const guard = panel(GUARD, { lip: 8 }).skins[0];
  kit.add('guard', guard);
  // Cooling slots and the notch at the front, then the bolts
  const slots = [[[-830.6, 383.6], [-820.2, 394], [-769.4, 395.3], [-779.8, 383.6]], [[-808.4, 366.7], [-798, 377.1], [-746, 379.7], [-755.1, 368]], [[-604.1, 295.1], [-587.2, 302.9], [-529.9, 326.3], [-524.7, 317.2], [-585.9, 283.4]]] as [number, number][][];
  kit.add('seam', decal(guard, slots, 0.5));
  for (const [x, y, z] of [[-789.8, 438.5, 290], [-599.7, 328.2, 293]] as const) {
    kit.add('seam', lathe([[0, 0], [12, 0], [12, 1.5], [0, 1.5]], [x, y, z], [0, 0.12, 1], 24, 20));
    kit.add('satin', bolt([x, y, z + 1], [0, 0.12, 1], 8.5, 6, false));
  }
  kit.panel(TIP, ['alloy', 'seam'], {});
  kit.add('satin', rod([-813.8, 443.2, 208], [-577.5, 285.7, 208], 50, 46, 24));
  // Header pipe under the engine
  kit.add('satin', tube([[-536.8, 237.7, 232], [-477.7, 205.2, 236], [-416.3, 182.7, 232], [-353.8, 162.2, 222], [-282.3, 156.3, 200], [-208, 174.4, 165], [-120, 176, 118], [-122, 215, 60], [-150, 262, 30]], [27, 25, 21, 16.5, 15.5, 15.5, 15.5, 15.5, 15.5], { sides: 18, steps: 48 }));
}

/** Radiator on the right of the engine, with the chevron fins of its cover. */
function radiator(kit: Kit) {
  const z = 236, tilt = (g: ReturnType<typeof plate>) => lean(g, 0, 0.32, [-436, 317, 0]);
  // The cover slopes away from its opening on all sides; same number of points in both outlines
  const frame = rounded([[-378.2, 378], [-306.2, 363.6], [-217.2, 185.6], [-225.1, 166], [-332.4, 166], [-353.3, 183], [-435.8, 308.6], [-430.6, 332.2]], 7), mouth = rounded([[-357.3, 358.4], [-310.2, 351.8], [-234.2, 217], [-236.9, 209.2], [-325.9, 207.9], [-335, 214.4], [-401.8, 303.4], [-399.1, 317.8]], 4);
  const ring = (outline: [number, number][], depth: number) => outline.map(([x, y]): V3 => [x, y, depth]);
  kit.add('plastic', tilt(loft([ring(frame, z - 56), ring(frame, z - 24), ring(mouth, z), ring(mouth.map(([x, y]) => [x + 1.5, y]), z - 2), ring(mouth, z - 36)], { angle: 24, caps: false })));
  kit.add('seam', tilt(plate(mouth, z - 38, z - 34)));
  for (let i = 0; i < 6; i++) {
    const top = [-340.3 + 19.6 * i, 359.7 - 3.3 * i], tip = [-384.7 + 20.9 * i, 311.3 - 2.6 * i], end = [-315.4 + 19 * i, 206.6];
    const fin: [number, number][] = [[top[0], top[1]], [tip[0], tip[1]], [end[0], end[1]], [end[0] + 7.9, end[1]], [tip[0] + 8.4, tip[1] - 0.8], [top[0] + 9.4, top[1]]];
    kit.add('plastic', tilt(plate(fin, z - 34, z - 4, { bevel: 0.8 })));
  }
  kit.add('satin', tilt(lathe([[0, 0], [9, 0], [9, 3], [5, 3], [5, 0.5], [0, 0.5]], [-391.3, 234, z], [0, 0, 1], 18, 20)));
  // Cover above it
  kit.add('plastic', plate(rounded([[-429.6, 423.4], [-390.3, 454.8], [-351, 448.2], [-306.5, 365.7], [-377.2, 373.6], [-406, 378.8]], 6), 150, 228, { bevel: 7 }));
  kit.add('satin', bolt([-372, 431.2, 228], [0, 0, 1], 8, 4, false));
  // Cast lugs underneath
  kit.add('cast', plate([[-344.2, 184.9], [-275.8, 171.8], [-202.2, 198.1], [-210.1, 171.8], [-275.8, 156], [-339, 158.6]], 150, 196, { bevel: 4 }));
}

/** Engine, belt case and air cleaner: everything that swings with the rear wheel. */
export function engine(kit: Kit) {
  radiator(kit);
  // Crankcase
  kit.add('satin', plate(rounded([[-250, 190], [-250, 330], [-330, 372], [-520, 378], [-560, 330], [-600, 300], [-600, 215], [-470, 172], [-300, 168]], 14), -120, 150, { bevel: 8 }));
  kit.add('alloy', plate(rounded([[-492.2, 375], [-401.6, 381.5], [-388.5, 361.8], [-429.2, 330.3], [-433.1, 296.2], [-451.5, 290.9], [-475.1, 335.6]], 5), 120, 208, { bevel: 5 }), plate([[-490.7, 377.8], [-398.8, 384.4], [-397.5, 377.8], [-489.3, 370]], 130, 212, { bevel: 2 }), plate([[-484.2, 342.3], [-419.9, 343.6], [-422.5, 338.3], [-481.6, 337]], 140, 210, { bevel: 1.5 }));
  for (const [x, y] of [[-416, 390.7], [-399, 367.1], [-507.9, 368.4]] as const) kit.add('chrome', bolt([x, y, 208], [0, 0, 1], 7.5, 9));
  kit.add('plastic', box([62, 20, 30], [-460, 395.2, 195], [0, 0, 2], 4), box([14, 40, 16], [-506.8, 380, 205], [0, 0, 4], 3));
  kit.add('rubber', tube([[-432.1, 540.1, 200], [-431.8, 469.5, 208], [-440.9, 436.8, 210], [-464.5, 417.1, 210], [-498.7, 411.7, 208], [-542.5, 402.1, 200]], 5, { sides: 8 }), rod([-504, 411.7, 208], [-486.9, 410.4, 208], 9, 9, 10));
  kit.add('rubber', tube([[-463.4, 309.2, 206], [-439.4, 279.6, 214], [-412.1, 243.7, 208], [-391.8, 202.8, 190]], [13, 11, 9, 9], { sides: 10 }));
  // Cylinder, pointing forward under the floor
  kit.add('satin', box([170, 130, 170], [-190, 245, 10], [0, 0, 8], 8));

  // Belt case on the left: alloy with a black cover
  const shell = rounded([[-262, 258], [-262, 286], [-300, 345], [-330, 362], [-470, 348], [-560, 340], [-612, 320], [-660, 296], [-678, 258], [-672, 224], [-652, 199], [-615, 180], [-560, 170], [-480, 173], [-420, 180], [-350, 200], [-300, 218], [-272, 238]], 12);
  kit.add('alloy', plate(shell, -240, -96, { bevel: 14, angle: 50 }));
  const cover = rounded([[-256, 262], [-296, 345], [-316, 382], [-346, 358], [-372, 340], [-480, 309], [-598, 268], [-626, 254], [-620, 243], [-566, 225], [-530, 226], [-460, 240], [-378, 236], [-344, 212], [-300, 210], [-268, 232]], 10);
  kit.add('plastic', plate(cover, -264, -232, { bevel: 7, angle: 50 }));
  kit.add('seam', ...[0, 1, 2].map(i => plate(rounded([[-291 - i * 9, 322 + i * 14], [-318 - i * 9, 316 + i * 14], [-322 - i * 9, 325 + i * 14], [-295 - i * 9, 331 + i * 14]], 2), -265.2, -260)));
  for (const [x, y] of [[-350, 318], [-338, 245], [-592, 252]] as const) {
    kit.add('seam', lathe([[0, 0], [10, 0], [10, 1], [0, 1]], [x, y, -264], [0, 0, -1], 20, 20));
    kit.add('satin', bolt([x, y, -265], [0, 0, -1], 7, 4, false));
  }
  kit.add('seam', lathe([[0, 0], [9, 0], [9, 1], [0, 1]], [-638, 213, -240], [0, 0, -1], 20, 20));
  for (const [x, y] of [[-400, 356], [-500, 347], [-595, 330], [-430, 176], [-540, 168]] as const) kit.add('chrome', bolt([x, y, -226], [0, 0, -1], 7, 10));

  // Air cleaner above the belt case
  const box1 = rounded([[-332, 414], [-348, 446], [-385, 470], [-440, 484], [-520, 494], [-600, 505], [-650, 506], [-692, 490], [-728, 466], [-752, 438], [-755, 414], [-740, 382], [-712, 338], [-690, 330], [-640, 344], [-590, 358], [-530, 377], [-430, 389], [-345, 393]], 12);
  kit.add('plastic', plate(box1, -226, -92, { bevel: 5, angle: 45 }));
  const lid = rounded([[-350, 414], [-362, 438], [-392, 456], [-446, 470], [-522, 480], [-600, 490], [-646, 490], [-682, 476], [-714, 454], [-734, 430], [-736, 412], [-722, 386], [-698, 350], [-684, 346], [-640, 358], [-588, 372], [-528, 390], [-430, 402]], 12);
  kit.add('plastic', plate(lid, -258, -220, { bevel: 14, angle: 50 }));
  // Sunken intake with its fins
  kit.add('seam', plate(rounded([[-420, 408], [-441, 441], [-466, 444], [-490, 436], [-528, 402], [-480, 404]], 5), -259, -250));
  kit.add('seam', ...[0, 1, 2].map(i => plate(rounded([[-372 - i * 12, 410 + i], [-377 - i * 12, 410 + i], [-392 - i * 12, 434 + i * 3], [-387 - i * 12, 434 + i * 3]], 1), -258.8, -250)));
  for (const [x, y] of [[-388, 463], [-520, 487], [-644, 498], [-740, 440], [-700, 340], [-440, 394]] as const) {
    kit.add('plastic', lathe([[0, 0], [11, 0], [11, 20], [0, 20]], [x, y, -214], [0, 0, -1], 18, 20));
    kit.add('satin', bolt([x, y, -233], [0, 0, -1], 6, 4, false));
  }
  // Intake duct and wiring that fill the gap over the engine
  kit.add('plastic', box([190, 60, 180], [-420, 410, -20], [0, 0, -8], 12), box([120, 70, 120], [-300, 380, -40], [0, 0, -14], 10));
}

/** Black guard between the rear tyre and the engine. */
const HUGGER: Cage = {
  out: [0.6, 0.8, 0],
  v: {
    t0: [-650, 530, 0], t1: [-590, 525, 0], t2: [-530, 503, 0], t3: [-472, 458, 0], t4: [-430, 395, 0], t5: [-414, 320, 0],
    m0: [-648, 526, 58], m1: [-590, 521, 60], m2: [-530, 499, 60], m3: [-474, 455, 60], m4: [-433, 393, 60], m5: [-417, 320, 60],
    e0: [-645, 514, 78], e1: [-590, 510, 82], e2: [-533, 489, 84], e3: [-480, 447, 84], e4: [-441, 390, 84], e5: [-426, 320, 84],
    s0: [-630, 505, 82], s1: [-585, 474, 86], s2: [-546, 436, 88], s3: [-524, 392, 88], s4: [-514, 345, 88], s5: [-512, 312, 88],
  },
  f: ['t0 t1 m1 m0', 't1 t2 m2 m1', 't2 t3 m3 m2', 't3 t4 m4 m3', 't4 t5 m5 m4', 'm0 m1 e1 e0', 'm1 m2 e2 e1', 'm2 m3 e3 e2', 'm3 m4 e4 e3', 'm4 m5 e5 e4', 'e0 e1 s1 s0', 'e1 e2 s2 s1', 'e2 e3 s3 s2', 'e3 e4 s4 s3', 'e4 e5 s5 s4'],
};

export function hugger(kit: Kit) {
  kit.panel(HUGGER, 'plastic', { mirror: 'weld', levels: 2 });
}

/** Point along a rear shock from its top mount (0) to the bottom one (1), with an offset along the bike. */
const shockTop: V3 = [-618, 636, 113], shockBottom: V3 = [-684, 428, 113];
const onShock = (t: number, dx = 0): V3 => [shockTop[0] + (shockBottom[0] - shockTop[0]) * t + dx, shockTop[1] + (shockBottom[1] - shockTop[1]) * t + dx * -0.32, shockTop[2]];

/** Twin rear shocks. */
export function shocks(kit: Kit) {
  kit.both('satin', spring(onShock(0.12), onShock(0.86), 21, 3.4, 18.5, 6));
  kit.both('satin', rod(onShock(0.06), onShock(0.62), 13.5, 13.5, 18), rod(onShock(0.84), onShock(0.9), 25, 22, 22), rod(onShock(-0.06), onShock(0.1), 21, 23, 22, 2));
  kit.both('satin', lathe([[8, -14], [16, -14], [16, 14], [8, 14], [8, -14]], shockBottom, [0, 0, 1], 20, 30));
  kit.both('chrome', rod(onShock(0.3), onShock(0.97), 7, 7, 14), bolt([shockBottom[0], shockBottom[1], 127], [0, 0, 1], 9, 8));
}

/** Gold reservoirs with their alloy heads, as fitted to the special edition. */
export function reservoirs(kit: Kit) {
  kit.both('alloy', rod(onShock(-0.06), onShock(0.12), 25, 25, 22, 2), rod(onShock(-0.02, -58), onShock(0.08, -58), 25, 25, 22, 3), box([56, 26, 26], onShock(0, -30), [0, 0, -16], 6));
  kit.both('gold', rod(onShock(0.08, -58), onShock(0.5, -58), 24.5, 24.5, 24, 3), rod(onShock(0.17, -58), onShock(0.41, -58), 25.4, 25.4, 24, 1));
}

/** Raised plaque with the maker's name on the cowl under the tail lamp; the lettering is laid on it. */
export function plaque(kit: Kit) {
  const ring = (list: V3[]): V3[] => [...list, ...list.map(([x, y, z]): V3 => [x, y, -z]).reverse()];
  const g = loft([ring([[-898, 746, 38], [-851, 698, 51]]), ring([[-902, 741.5, 34], [-857, 698.5, 46.5]])], { angle: 20 });
  kit.add('plastic', g);
  return g;
}

/** Number plate bracket and the long tongue below it. */
export function plateHolder(kit: Kit) {
  // From the top down: rear edge, front edge, half widths of the raised middle, its foot and the wings, and how far the wings sit back
  const rows: [number, number, number, number, number, number, number, number][] = [
    [-794, 677, -706, 653, 49, 64, 90, 40], [-822, 655, -727, 634, 49, 64, 89, 38], [-850, 634, -748, 615, 49, 66, 96, 32], [-860, 611, -766, 594, 56, 84, 106, 20], [-876, 584, -788, 570, 84, 97, 107, 8],
    [-913, 506, -838, 504, 88, 97, 104, 6], [-967, 413, -917, 405, 78, 86, 92, 6], [-1020, 317, -1006, 315, 62, 69, 74, 5],
  ];
  const rings = rows.map(([x, y, fx, fy, a, b, c, d]): V3[] => {
    const back = Math.min(x + d + 9, fx - 1);
    const half: V3[] = [[x, y, a], [x + 5, y + 1, b], [x + d, y + d * 0.2, c], [fx, fy, c - 3], [fx, fy, c - 8], [back, y + d * 0.2, c - 11], [Math.min(x + 13, fx - 1), y + 2, a - 8]];
    return [...half, ...half.map(([px, py, z]): V3 => [px, py, -z]).reverse()];
  });
  kit.add('plastic', loft(rings, { angle: 18 }));
  // Ribs across the hollow front
  for (const i of [3, 4, 5]) { const [x, y, fx, fy, , , c] = rows[i], m = 0.45; kit.add('plastic', loft([y + 3, y - 1].map((h): V3[] => { const px = x + (fx - x) * m, py = h + (fy - y) * m; return [[x + 14, h, 10 - c], [x + 14, h, c - 10], [px, py, c - 10], [px, py, 10 - c]]; }), { angle: 20 })); }
  for (const z of [-34, 34]) kit.add('plastic', loft([4, 5, 6].map((i): V3[] => { const [x, y, fx, fy] = rows[i]; const px = x + 12 + (fx - x) * 0.3, py = y + (fy - y) * 0.3; return [[x + 10, y, z - 2], [x + 10, y, z + 2], [px, py, z + 1.5], [px, py, z - 1.5]]; }), { angle: 20 }));
  // Neck up to the tail
  kit.add('plastic', box([80, 56, 150], [-783.6, 684.7, 0], [0, 0, 18], 14));
  // Blank plate, tilted like the bracket
  const a: V3 = [-861, 614, 0], b: V3 = [-929, 509, 0], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const blank = plate(rounded([[-112, -len / 2], [112, -len / 2], [112, len / 2], [-112, len / 2]], 12), -3, 3, { bevel: 1 });
  blank.rotateY(-Math.PI / 2).rotateZ(-Math.atan2(a[0] - b[0], a[1] - b[1])).translate((a[0] + b[0]) / 2000 - 0.003, (a[1] + b[1]) / 2000, 0);
  kit.add('satin', blank);
}

/** Folded passenger footrest in cast alloy with the black panel round it. */
const STEP: Cage = {
  v: {
    a: [-377.9, 501.4, 244], b: [-321.4, 484.8, 252], c: [-228.5, 425.3, 262], c2: [-229.8, 414.8, 262], d: [-269, 403, 260], e: [-287.4, 388.4, 256], f: [-304.4, 390.9, 254], g: [-333.3, 419.3, 248], h: [-353, 453.1, 246],
    i1: [-358.2, 480.6, 246], i2: [-321.5, 469.1, 251], i3: [-258.6, 426.3, 257], i4: [-324.1, 427.2, 249], m: [-306, 437.4, 245],
  },
  f: ['a b i2 i1', 'b c i3 i2', 'c c2 d i3', 'd e f i4 i3', 'f g i4', 'g h i1 i4', 'h a i1', 'i1 i2 m', 'i2 i3 m', 'i3 i4 m', 'i4 i1 m'],
  c: [['i1 i2 i3 i4 i1', 3], ['m i1', 1], ['m i2', 1], ['m i3', 1.5], ['m i4', 1.5]],
  corner: 'a c c2 e f',
};

const STEP_PANEL: Cage = {
  v: {
    a: [-398.4, 520, 222], b: [-322.4, 499.1, 222], c: [-274.9, 462.9, 233], d: [-225, 426.7, 241], e: [-219.7, 366.8, 246], f: [-316.2, 372.5, 252], g: [-353.5, 444.5, 232], h: [-385.2, 496.5, 224],
    m1: [-321.9, 465.7, 236], m2: [-274.6, 419, 244],
  },
  f: ['a b m1 h', 'b c m1', 'c d m2 m1', 'd e m2', 'e f m2', 'f g m1 m2', 'g h m1'],
  corner: 'a e f b',
};

export function steps(kit: Kit) {
  kit.panel(STEP, 'alloy', { mirror: 'copy', lip: 14 }).panel(STEP_PANEL, 'plastic', { mirror: 'copy', levels: 2, lip: 6 });
  kit.both('satin', rod([-311.2, 382.4, 244], [-258.9, 382.5, 246], 8, 8, 12, 2));
}

/** Black side cover under the footboard strip, with the opening for the stand. */
const UNDERCOVER: Cage = {
  v: {
    a0: [-266.7, 281.9, 246], a1: [-144.1, 252.8, 225], a2: [-26.1, 229.3, 225], a3: [23.1, 206.8, 220], a4: [59.3, 180.3, 204], a5: [100.2, 148.6, 179],
    m0: [-243.7, 234.4, 224], m1: [-165.2, 225.8, 214], m2: [-94.3, 215.1, 212], m3: [-13, 199, 208], m4: [31.8, 177.2, 198],
    b0: [-189.3, 151, 184], b1: [-128.7, 150, 180], b2: [-78.7, 149.2, 178], b3: [-6.2, 148.3, 176], b4: [53.1, 148.3, 176],
  },
  f: ['a0 a1 m1 m0', 'a1 a2 m2 m1', 'a2 a3 m3 m2', 'a3 a4 m4 m3', 'a4 a5 b4 m4', 'm0 m1 b1 b0', 'm1 m2 b2 b1', 'm2 m3 b3 b2', 'm3 m4 b4 b3'],
  c: [['m0 m1 m2 m3', 1]],
  corner: 'a0 b0 a5',
};

export function underside(kit: Kit) {
  const cover = panel(UNDERCOVER, { lip: 6 }).skins[0];
  const hole = decal(cover, [rounded([[-169.2, 240.8], [-141.7, 236.9], [-119.3, 215.9], [-114.1, 196.2], [-115.4, 172.5], [-128.5, 176.5], [-152.2, 206.7]], 7)], 0.6);
  kit.both('plastic', cover);
  kit.both('seam', hole);
  // Belly pan
  kit.add('plastic', loft([-195, -60, 120, 300, 352].map((x, i): V3[] => { const y = [152, 146, 143, 141, 143][i], w = [182, 178, 176, 178, 120][i]; return [[x, y, -w], [x, y, w], [x, y + 40, w - 6], [x, y + 40, 6 - w]]; })));
  stands(kit);
}

/** Both stands, folded up. */
export function stands(kit: Kit) {
  // Centre stand folded back under the engine: two legs, cross tube, feet and the pedal on the left
  for (const z of [1, -1]) kit.add('satin', tube([[-330, 160, z * 86], [-430, 146, z * 96], [-520, 128, z * 112]], [13, 12, 11], { sides: 12 }), box([52, 14, 34], [-535, 118, z * 116], [0, 0, -14], 4));
  kit.add('satin', rod([-335, 160, -120], [-335, 160, 120], 12, 12, 14), rod([-430, 146, -96], [-430, 146, 96], 9, 9, 12));
  kit.add('satin', tube([[-452, 142, -100], [-466, 150, -190], [-470, 168, -270], [-486, 250, -286], [-502, 312, -290]], [9, 9, 9, 8, 7], { sides: 10 }), box([22, 44, 26], [-500, 306, -291], [0, 0, 14], 5));
  // Side stand along the left edge
  kit.add('satin', tube([[-60, 182, -170], [-150, 168, -196], [-262, 156, -206]], [11, 10, 9], { sides: 10 }), box([44, 12, 40], [-276, 152, -210], [0, 0, -8], 4));
}

/** Direction of the fork legs, bottom to top. */
export const FORK: V3 = [-0.4286, 0.9035, 0];

/** Lower fork legs with the front axle: they turn and move up and down with the wheel. */
export function forkLegs(kit: Kit) {
  const base: V3 = [663, 181, 100];
  kit.both('satin', lathe([[0, 0], [16, 0], [19.5, 5], [20, 60], [20.5, 180], [20.5, 232], [24, 236], [24, 262], [20, 266], [0, 266]], base, FORK, 28, 30));
  // Axle lug in front of the leg
  kit.both('satin', plate(rounded([[640, 224], [664, 231], [671, 250], [663, 268], [638, 288], [618, 262]], 8), 86, 111, { bevel: 4 }));
  kit.both('satin', plate(rounded([[590, 352], [606, 340], [590, 380], [566, 432], [552, 440], [560, 412]], 6), 82, 96, { bevel: 3 }));
  kit.both('chrome', bolt([656, 251, 111], [0, 0, 1], 12, 9), rod([656, 251, 119], [656, 251, 125], 7, 7, 14, 1));
  kit.add('steel', rod([656, 251, -86], [656, 251, 86], 8, 8, 14));
  // Mudguard stays
  kit.both('satin', box([70, 20, 6], [566, 432, 104], [0, 0, 28], 2), bolt([592, 446, 108], [0, 0, 1], 6, 4, false), bolt([548, 424, 108], [0, 0, 1], 6, 4, false));
}

/** Upper tubes and the clamps that join them, fixed to the steering head. */
export function forkTubes(kit: Kit) {
  kit.both('satin', rod([552, 415, 90], [452, 625, 90], 12.5, 12.5, 20));
  kit.add('satin', box([90, 34, 250], [463, 602, 0], [0, 0, 25], 8), rod([478, 570, 0], [330, 880, 0], 24, 24, 18));
}

/** Dark filler that keeps daylight from showing through the gaps between the panels. */
export function filler(kit: Kit) {
  const ring = (x: number, y: number, h: number, w: number): V3[] => around(12, i => { const a = (i / 12) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); return [x, y + Math.sign(n) * Math.abs(n) ** 0.7 * h, Math.sign(c) * Math.abs(c) ** 0.7 * w]; });
  kit.add('void', loft([ring(-872, 768, 14, 60), ring(-800, 742, 40, 118), ring(-650, 688, 48, 160), ring(-450, 634, 84, 176), ring(-300, 570, 80, 156), ring(-130, 500, 62, 108), ring(-60, 480, 40, 84)]));
  kit.add('void', loft([ring(-330, 460, 60, 150), ring(-180, 420, 100, 140), ring(20, 370, 120, 96), ring(200, 390, 130, 96), ring(330, 470, 130, 110)]));
  kit.add('void', loft([[372, 560, 50, 110], [428, 690, 56, 130], [440, 800, 90, 140], [390, 930, 90, 150]].map(([x, y, d, w]): V3[] => around(12, i => { const a = (i / 12) * Math.PI * 2; return [x + Math.cos(a) * d, y, Math.sin(a) * w]; }))));
  // Hinge of the seat, under its nose
  kit.add('plastic', box([62, 46, 84], [-14, 575, 0], [0, 0, -12], 4), ...around(4, i => box([5, 50, 90], [-36 + i * 15, 577 - i * 3.2, 0], [0, 0, -12], 1)));
}

/** Grooves in the rubber of the footboard, and the slot and shut line in the painted panel below it. */
export function footboard(kit: Kit, floor: THREE.BufferGeometry, lower: THREE.BufferGeometry) {
  // Drawn from above: x forward, y to the left
  const from = { at: [0, 0, 0], right: [1, 0, 0], up: [0, 0, -1] } as const;
  const edge = [[293.1, 260.4, 238], [222.6, 256.1, 233], [137.5, 259.8, 231], [26.2, 274.5, 234], [-71.9, 294.5, 240]];
  kit.both('seam', decal(lower, [[[105.1, 209.9], [110.4, 213.8], [147.1, 183.6], [143.2, 178.4]], ...stroke([[415, 383.3], [454.2, 354.5]], 1.6)], 0.5));
  const lines = around(6, i => stroke(edge.map(([x, , z], j): [number, number] => [x - (j ? 0 : 14 + i * 3), -(z - 12 - i * 9)]), 2.6));
  kit.both('seam', decal(floor, lines.flat(), 0.5, { at: [...from.at], right: [...from.right], up: [...from.up] }));
}
