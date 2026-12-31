import type * as THREE from 'three';
import { Kit, around, bolt, box, decal, lathe, loft, plate, rod, rounded, spring, stroke, tube, type V3 } from '../moto3d/parts';
import { panel } from '../moto3d/subd';
import { measured, seen } from './photo';

/** Points of an outline read off the side photo, as they are at depth z. */
const outline = (points: [number, number][], z: number) => points.map(([x, y]) => seen([x, y, z]).slice(0, 2) as [number, number]);

/** Silver sleeve of the silencer. */
const SLEEVE = measured({
  v: {
    S0: [-812, 498, 205], S1: [-815, 497, 264], S2: [-845, 443, 294], S3: [-884, 372, 276], S4: [-882, 370, 214],
    G0: [-705, 432, 205], G1: [-705, 432, 266], G2: [-606, 312, 291], R: [-610, 290, 294], G3: [-630, 279, 291], G4: [-716, 264, 272], G5: [-716, 262, 214],
  },
  f: ['S0 S1 G1 G0', 'S1 S2 R G2 G1', 'S2 S3 G4 G3 R', 'S3 S4 G5 G4'],
  c: [['S1 G1', 2.6], ['S2 R', 3], ['S3 G4', 2.6]],
  corner: 'S0 S1 S2 S3 S4 G0 G1 G2 R G3 G4 G5',
});

/** Black shield in front of it, with an opening for the bolts of the engine. */
const SHIELD = measured({
  v: {
    G0: [-722, 447, 205], G1: [-722, 447, 270], G2: [-616, 316, 296], R: [-622, 290, 299], G3: [-640, 281, 296], G4: [-722, 268, 276], G5: [-722, 266, 214],
    H1: [-609, 386, 268], H2: [-569, 389, 268], H3: [-519, 361, 270], H4: [-487, 283, 272], H5: [-434, 205, 246], L1: [-466, 190, 248], L2: [-600, 190, 262], K1: [-560, 262, 302], K2: [-490, 224, 284],
    h1: [-600, 370, 270], h2: [-574, 367, 271], h3: [-531, 305, 280], h4: [-542, 298, 286], h5: [-592, 332, 288],
    i1: [-598, 368, 236], i2: [-575, 365, 236], i3: [-533, 306, 240], i4: [-542, 300, 242], i5: [-590, 333, 240],
  },
  f: [
    'G0 G1 H1', 'G1 G2 h5 h1 H1', 'H1 H2 h2 h1', 'H2 H3 h3 h2', 'H3 H4 h3', 'h3 H4 K1 h4', 'h4 K1 G3 R G2 h5', 'G3 K1 L2 G4', 'K1 K2 L1 L2', 'H4 H5 K2 K1', 'H5 L1 K2', 'G4 L2 G5',
    'h1 h2 i2 i1', 'h2 h3 i3 i2', 'h3 h4 i4 i3', 'h4 h5 i5 i4', 'h5 h1 i1 i5',
  ],
  c: [['G1 H1 H2 H3 H4 H5', 2.2], ['G3 K1 K2', 2.6], ['H4 K1', 1], ['h1 h2 h3 h4 h5 h1', 3], ['G4 L2 L1', 2]],
  corner: 'G1 G2 R G3 G4 H1 H2 H3 H5 h1 h2 h3 h4 h5',
});

/** Black end cap. Second skin: its rear face. */
const CAP = measured({
  v: {
    C0: [-818, 510, 200], C1: [-819, 509, 268], C2: [-849, 446, 299], C3: [-888, 379, 280], C4: [-886, 377, 208],
    E0: [-904, 502, 208], E1: [-905, 501, 250], E2: [-920, 432, 274], E3: [-900, 383, 264], E4: [-898, 382, 214], F0: [-880, 505, 192], F4: [-880, 400, 192],
  },
  f: ['C0 C1 E1 E0', 'C1 C2 E2 E1', 'C2 C3 E3 E2', 'C3 C4 E4 E3', 'C0 E0 F0', 'E0 E4 F4 F0', 'C4 E4 F4', 'E0 E1 E2 E3 E4'],
  c: [['C1 E1', 3], ['C2 E2', 2.6], ['C3 E3', 3], ['E0 E1 E2 E3 E4 E0', 3]],
  corner: 'C0 C1 C2 C3 C4 E0 E1 E2 E3 E4',
});

export function exhaust(kit: Kit) {
  kit.panel(SLEEVE, 'accent', { lip: 4 }).panel(CAP, 'plastic', { levels: 2 });
  const shield = panel(SHIELD, { lip: 10 }).skins[0];
  kit.add('guard', shield);
  const hollow = decal(panel(CAP, { levels: 2 }).skins[0], [outline([[-890, 494], [-852, 490], [-872, 472], [-886, 478]], 262)], 0.6);
  kit.add('seam', hollow);
  // Round outlet in the rear face
  const out = seen([-913, 446, 242]), back: V3 = [-1, 0.28, 0.12];
  kit.add('satin', lathe([[17, -14], [24, -14], [24, 5], [22, 7], [17, 7], [17, -14]], out, back, 28, 30));
  kit.add('void', lathe([[0, -10], [17, -10], [17, 1], [0, 1]], out, back, 24, 30));
  const [bx, by, bz] = seen([-511, 229, 292]);
  kit.add('seam', lathe([[0, 0], [13, 0], [13, 2], [0, 2]], [bx, by, bz - 3], [0, 0.1, 1], 24, 20)).add('chrome', bolt([bx, by, bz - 1], [0, 0.1, 1], 9, 6, false));
  kit.add('satin', rod([-840, 446, 238], [-600, 300, 238], 46, 42, 20));
  kit.add('satin', tube([[-540, 250, 236], [-470, 212, 240], [-400, 180, 236], [-306, 160, 216], [-225, 168, 184], [-176, 200, 130], [-150, 262, 30]], [26, 24, 20, 17, 16, 16, 16], { sides: 18, steps: 44 }));
}

/** Twin rear shocks: ends of the axis, top and bottom. */
const TOP: V3 = [-630, 672, 120], BOTTOM: V3 = [-684, 452, 120];
const along = (t: number, back = 0): V3 => [TOP[0] + (BOTTOM[0] - TOP[0]) * t - back * 0.971, TOP[1] + (BOTTOM[1] - TOP[1]) * t + back * 0.238, TOP[2]];

export function shocks(kit: Kit) {
  kit.both('satin', spring(along(0.1), along(0.86), 23.5, 4, 14, 7));
  kit.both('satin', rod(along(0.04), along(0.7), 14, 14, 18), rod(along(0.84), along(0.9), 27, 24, 22), rod(along(-0.05), along(0.12), 26, 28, 24, 2));
  kit.both('chrome', rod(along(0.3), along(0.97), 8, 8, 14), rod(along(0.89), along(0.93), 19, 19, 20, 1), rod(along(0.94), along(0.97), 17, 17, 20, 1), bolt([BOTTOM[0], BOTTOM[1], 134], [0, 0, 1], 9, 8));
  kit.both('satin', lathe([[8, -14], [16, -14], [16, 14], [8, 14], [8, -14]], BOTTOM, [0, 0, 1], 20, 30));
}

/** Gold gas reservoirs behind the springs. */
export function reservoirs(kit: Kit) {
  kit.both('satin', rod(along(-0.06, 60), along(0.03, 60), 14, 26, 24), rod(along(0.03, 60), along(0.16, 60), 26.5, 26.5, 24, 2), box([62, 26, 26], along(0.08, 30), [0, 0, -14], 5));
  kit.both('gold', rod(along(0.16, 60), along(0.62, 60), 24, 24, 26, 3), rod(along(0.52, 60), along(0.55, 60), 24.8, 24.8, 26, 0.5));
}

/** Direction of the fork legs, bottom to top. */
const FORK: V3 = [-0.4462, 0.8949, 0];
const leg = (d: number, z = 98): V3 => [668 + FORK[0] * d, 187 + FORK[1] * d, z];

/** Lower fork legs with the front axle and the bolts of the mudguard. */
export function forkLegs(kit: Kit) {
  kit.both('fork', lathe([[0, 0], [17, 0], [21, 5], [21.5, 60], [21, 150], [20.5, 262], [25, 266], [25, 292], [21, 297], [0, 297]], leg(0), FORK, 28, 30));
  kit.both('fork', plate(rounded([[632, 222], [664, 238], [680, 258], [668, 280], [632, 300], [606, 280]], 9), 82, 112, { bevel: 5 }));
  kit.both('fork', plate(rounded([[560, 440], [588, 462], [600, 440], [580, 400]], 6), 90, 104, { bevel: 3 }), plate(rounded([[606, 330], [650, 336], [660, 318], [612, 296]], 6), 90, 104, { bevel: 3 }));
  kit.both('chrome', bolt([662, 263, 110], [0, 0, 1], 13, 9), rod([662, 263, 118], [662, 263, 125], 7, 7, 14, 1));
  kit.add('steel', rod([662, 263, -84], [662, 263, 84], 8, 8, 14));
  for (const [x, y] of [[652, 319], [578, 465]]) { const [px, py, pz] = seen([x, y, 121]); kit.both('chrome', bolt([px, py, pz - 2], [0, 0, 1], 7.5, 5, false)); }
}

/** Chrome upper tubes and the clamp that joins them, fixed to the steering head. */
export function forkTubes(kit: Kit) {
  kit.both('chrome', rod(leg(285), leg(520), 15, 15, 24));
  kit.add('satin', box([96, 36, 250], [443, 652, 0], [0, 0, 26], 8), rod([452, 620, 0], [300, 925, 0], 26, 26, 18));
}

/** Folded passenger footrests and the silver plate on the left and right of the frame. */
export function steps(kit: Kit) {
  const z = 256, peg = outline([[-366, 490], [-334, 498], [-280, 418], [-264, 396], [-268, 382], [-303, 372], [-314, 382]], z), slot = outline([[-346, 474], [-338, 474], [-306, 420], [-314, 416]], z);
  kit.both('alloy', plate(rounded(peg, 7), z - 14, z + 2, { bevel: 3, holes: [rounded(slot, 3)] }));
  kit.both('seam', plate(rounded(slot, 3), z - 13, z - 8));
  kit.both('plastic', plate(rounded(outline([[-388, 494], [-330, 512], [-258, 412], [-246, 380], [-262, 358], [-310, 354], [-330, 376]], 236), 12), 224, 240, { bevel: 5 }));
}

/** Grooves in the footboard, the grip pattern above it, and the bolts of the silver panel. */
export function details(kit: Kit, well: THREE.BufferGeometry[], boomerang: THREE.BufferGeometry, skirt: THREE.BufferGeometry) {
  const above = { at: [0, 0, 0], right: [1, 0, 0], up: [0, 0, -1] } as { at: V3; right: V3; up: V3 };
  const [floor, pad] = well;
  kit.both('void', pad);
  kit.both('seam', decal(floor, around(5, i => stroke([[10 + i * 4, -(258 - i * 13)], [100, -(264 - i * 14)], [272 - i * 4, -(268 - i * 14)]], 3)).flat(), 0.6, above));
  // Rows of slanted bricks
  const bricks = around(9, row => around(9, i => { const x = -52 + i * 21 + (row % 2) * 10.5, y = 512 - i * 7 - row * 13 - (row % 2) * 3.5; return [[x, y], [x - 4, y - 9.2], [x + 12, y - 14.5], [x + 16, y - 5.4]] as [number, number][]; })).flat();
  kit.both('trim', decal(pad, bricks, 1.4));
  kit.both('seam', decal(boomerang, stroke(outline([[-158, 474], [-58, 448]], 230), 3), 0.5));
  for (const [x, y, z] of [[-12, 455, 220], [-53, 243, 281]]) { const [px, py] = seen([x, y, z]); kit.both('seam', lathe([[0, 0], [10, 0], [10, 1], [0, 1]], [px, py, z], [0, 0, 1], 20, 20)).both('chrome', bolt([px, py, z + 0.5], [0, 0, 1], 6.5, 4, false)); }
  kit.both('seam', decal(skirt, [outline([[100, 196], [106, 197], [126, 178], [118, 178]], 270)], 0.6));
}

/** Bracket for the number plate with the reflector and the mud flap below it. */
export function plateHolder(kit: Kit) {
  // From the top down: rear edge, front edge and half width
  const rows: [number, number, number, number, number][] = [[-868, 752, -800, 728, 52], [-890, 716, -812, 700, 58], [-902, 676, -838, 664, 60], [-912, 636, -862, 628, 70], [-932, 604, -884, 594, 80], [-958, 548, -908, 540, 82], [-988, 486, -944, 480, 76], [-1024, 408, -1012, 404, 58]];
  kit.add('plastic', loft(rows.map(([x, y, fx, fy, w]): V3[] => { const half: V3[] = [[x, y, w * 0.6], [x + 6, y, w], [fx, fy, w * 0.96], [fx + 3, fy, w * 0.6]]; return [...half, ...half.map(([px, py, z]): V3 => [px, py, -z]).reverse()]; }), { angle: 22 }));
  kit.add('plastic', box([110, 34, 104], [-822, 728, 0], [0, 0, 12], 10));
  // Arms of the indicators
  kit.add('plastic', loft([-88, -50, 50, 88].map((z): V3[] => { const w = Math.abs(z) > 60 ? 16 : 34; return [[-900 - w, 716, z], [-900 + w, 712, z], [-900 + w, 730, z], [-900 - w * 0.6, 732, z]]; }), { angle: 20 }));
  // Blank plate, tilted like the bracket
  const a: V3 = [-928, 652, 0], b: V3 = [-986, 540, 0], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const blank = plate(rounded([[-104, -len / 2], [104, -len / 2], [104, len / 2], [-104, len / 2]], 10), -2, 2, { bevel: 0.8 });
  blank.rotateY(-Math.PI / 2).rotateZ(-Math.atan2(a[0] - b[0], a[1] - b[1])).translate((a[0] + b[0]) / 2000, (a[1] + b[1]) / 2000, 0);
  kit.add('satin', blank);
  kit.add('redLens', box([6, 26, 64], [-912, 676, 0], [0, 0, -14], 2));
}

/** Belly pan between the skirts. */
export function belly(kit: Kit) {
  kit.add('plastic', loft([-190, -100, 120, 270, 300].map((x, i): V3[] => { const y = [228, 212, 205, 205, 232][i], w = [186, 172, 164, 160, 176][i]; return [[x, y, -w], [x, y, w], [x, y + 40, w - 4], [x, y + 40, 4 - w]]; })));
}

/** Dark filler that keeps daylight from showing through the gaps between the panels. */
export function filler(kit: Kit) {
  const ring = (x: number, y: number, h: number, w: number): V3[] => around(12, i => { const a = (i / 12) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); return [x, y + Math.sign(n) * Math.abs(n) ** 0.7 * h, Math.sign(c) * Math.abs(c) ** 0.7 * w]; });
  kit.add('void', loft([ring(-896, 812, 14, 60), ring(-850, 806, 26, 100), ring(-700, 772, 44, 150), ring(-560, 716, 60, 172), ring(-430, 650, 76, 178), ring(-300, 590, 74, 172), ring(-160, 560, 46, 128), ring(-60, 540, 36, 92)]));
  kit.add('void', loft([ring(-300, 440, 60, 176), ring(-180, 420, 100, 168), ring(20, 380, 120, 140), ring(200, 390, 120, 130), ring(330, 430, 110, 140)]));
  // Under the rail beside the seat, and round the steering stem
  kit.add('void', loft([[-810, 838, 74], [-760, 842, 108], [-660, 832, 138], [-560, 812, 150]].map(([x, y, w]): V3[] => [[x, y - 40, -w], [x, y - 40, w], [x, y, w], [x, y, -w]])), box([170, 16, 190], [335, 950, 0]));
  // Closes the front end of the air slots
  kit.both('void', box([6, 50, 64], [506, 652, 206]));
  kit.add('void', loft([[330, 560, 60, 110], [420, 660, 90, 160], [470, 760, 110, 178], [450, 860, 90, 150], [410, 950, 50, 126]].map(([x, y, d, w]): V3[] => around(12, i => { const a = (i / 12) * Math.PI * 2; return [x + Math.cos(a) * d, y, Math.sin(a) * w]; }))));
}
