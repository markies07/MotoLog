import type * as THREE from 'three';
import { Kit, around, bolt, box, decal, lathe, loft, plate, rod, rounded, spring, stroke, tube, type V3 } from '../moto3d/parts';
import { outline, seen } from './photo';

/** Silencer sections from the back to the front: x, y, half height, half width. */
const MUFFLER: [number, number, number, number][] = [[-818, 352, 22, 24], [-810, 350, 38, 40], [-796, 345, 47, 48], [-760, 332, 52, 52], [-680, 307, 55, 53], [-600, 282, 56, 52], [-540, 264, 53, 50], [-490, 248, 46, 45], [-445, 232, 36, 37], [-405, 216, 26, 27], [-380, 207, 19, 20]];
const DEPTH = 153;

/** Middle and size of the silencer at x. */
const muffler = (x: number) => {
  const i = Math.max(1, MUFFLER.findIndex(row => row[0] >= x)), [a, b] = [MUFFLER[i - 1], MUFFLER[i]], t = (x - a[0]) / (b[0] - a[0]);
  return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * t);
};
/** Point on the silencer: degrees round it (0 = outside, 90 = top) and millimetres above its skin. */
const onMuffler = (x: number, deg: number, lift: number): V3 => {
  const [y, h, w] = muffler(x), a = (deg * Math.PI) / 180;
  return [x, y + Math.sin(a) * (h + lift), DEPTH + Math.cos(a) * (w + lift)];
};
/** Curved plate on the silencer. Rows: x, lower and upper edge in degrees, height of its outside. */
const shell = (rows: [number, number, number, number][], thick: number, steps = 10) => loft(rows.map(([x, from, to, lift]) => {
  const arc = (l: number) => around(steps + 1, i => onMuffler(x, from + ((to - from) * i) / steps, l));
  return [...arc(lift), ...arc(lift - thick).reverse()];
}), { angle: 35 });

export function exhaust(kit: Kit) {
  kit.add('satin', loft(MUFFLER.map(([x]) => around(28, i => onMuffler(x, (i * 360) / 28, 0))), { angle: 50 }));
  // Heat shield: a long drop that ends in a point at the front
  kit.add('guard', shell([[-817, 0, 90, 5], [-808, -14, 104, 8], [-780, -20, 112, 9], [-700, -22, 114, 9], [-600, -22, 110, 9], [-540, -20, 100, 9], [-490, -14, 86, 9], [-450, -4, 68, 8], [-420, 12, 48, 6]], 9));
  // Long oval insert: bright upper half, dark lower half, in a black frame
  const oval = (grow: number, from: number, to: number) => around(15, (i): [number, number] => { const t = i / 14; return [-772 - grow + (288 + grow * 2) * t, Math.sqrt(Math.max(1 - (2 * t - 1) ** 2, 0.004)) ** 0.8]; }).map(([x, s]): [number, number, number, number] => [x, 34 + from * s, 34 + to * s, 0]);
  const at = (lift: number, rows: [number, number, number, number][]) => rows.map(([x, a, b]): [number, number, number, number] => [x, a, b, lift]);
  kit.add('void', shell(at(10, oval(16, -29, 29)), 2)).add('satin', shell(at(12, oval(3, -22, 22)), 3)).add('silver', shell(at(13, oval(-2, -19, 2)), 3)).add('chrome', shell(at(14.5, oval(-2, 1, 19)), 4));
  for (const x of [-784, -474]) { const p = onMuffler(x, 34, 10), [y] = muffler(x); kit.add('chrome', bolt(p, [0, p[1] - y, p[2] - DEPTH], 6, 4, false)); }
  // Outlet in the rear face, lugs and the pipe under the engine
  kit.add('satin', lathe([[11, -8], [15, -8], [15, 5], [11, 5], [11, -8]], [-818, 348, DEPTH - 2], [-1, 0.3, 0], 22, 30)).add('void', lathe([[0, 0], [11, 0], [11, 1], [0, 1]], [-818, 348, DEPTH - 2], [-1, 0.3, 0], 20, 30));
  kit.add('satin', plate(rounded([[-560, 356], [-470, 340], [-420, 300], [-440, 270], [-520, 300]], 8), 92, 104, { bevel: 2 }), plate(rounded([[-640, 250], [-580, 236], [-560, 206], [-600, 200], [-650, 214]], 8), 100, 112, { bevel: 2 }));
  for (const [x, y] of [[-478, 322], [-440, 292], [-612, 214]]) kit.add('satin', bolt([x, y, 104], [0, 0, 1], 9, 10));
  kit.add('satin', lathe([[17, 0], [23, 0], [23, 22], [17, 22], [17, 0]], [-392, 211, DEPTH], [0.93, -0.36, 0], 24, 30));
  kit.add('satin', tube([[-392, 212, DEPTH], [-350, 195, 152], [-290, 184, 144], [-215, 178, 122], [-130, 184, 84], [-84, 214, 40], [-96, 262, 14]], [17, 15, 14.5, 14.5, 14.5, 14.5, 14.5], { sides: 18, steps: 44 }));
}

/** The belt case with the kick starter on the left, the fan cover on the right and what lies between them. */
export function engine(kit: Kit) {
  const z = -205, rear = (points: [number, number][]) => outline(points, z);
  // Crankcase and the arm that carries the wheel
  kit.add('cast', plate(rounded([[-120, 200], [-120, 300], [-190, 350], [-330, 350], [-450, 330], [-660, 300], [-690, 246], [-660, 190], [-520, 160], [-330, 150], [-180, 165]], 16), -118, -56, { bevel: 8 }));
  kit.add('satin', plate(rounded([[-150, 200], [-150, 320], [-210, 356], [-340, 350], [-370, 300], [-370, 200], [-320, 165], [-190, 165]], 16), -70, 104, { bevel: 8 }));
  // Belt case: gloss lower front, matte cover in two halves with a raised edge
  const lower = rounded(rear([[-258, 304], [-262, 262], [-296, 206], [-370, 176], [-420, 176], [-452, 200], [-478, 168], [-530, 140], [-630, 140], [-676, 172], [-700, 214], [-712, 262], [-706, 282], [-540, 286], [-505, 300], [-470, 312], [-330, 316]]), 12);
  kit.add('satin', plate(lower, -176, -100, { bevel: 6 }));
  kit.add('gloss', plate(rounded(rear([[-262, 300], [-266, 262], [-298, 210], [-366, 184], [-396, 212], [-424, 240], [-500, 240], [-508, 296], [-470, 308], [-330, 312]]), 10), -192, -170, { bevel: 7, angle: 50 }));
  const hull = (points: [number, number][], from: number, to: number, bevel: number) => plate(rounded(rear(points), 12, 5), from, to, { bevel, angle: 50 });
  kit.add('trim', hull([[-428, 306], [-504, 296], [-526, 282], [-712, 268], [-704, 216], [-680, 172], [-632, 144], [-532, 144], [-486, 176], [-462, 232]], -217, -160, 14));
  kit.add('trim', hull([[-272, 300], [-300, 336], [-376, 382], [-440, 384], [-570, 368], [-654, 330], [-704, 290], [-714, 270], [-528, 285], [-505, 298], [-470, 312], [-330, 316]], -214, -100, 12));
  // Step along the top of the cover with the plug in it
  kit.add('trim', hull([[-348, 346], [-392, 364], [-560, 348], [-640, 318], [-560, 330], [-420, 340]], -221, -205, 5));
  kit.add('seam', ...stroke(rear([[-330, 317], [-470, 313], [-505, 299], [-528, 286], [-713, 271]]), 2.6).map(o => plate(o, -218.4, -205)));
  kit.add('satin', lathe([[0, 0], [9, 0], [9, 5], [6, 8], [0, 8]], [...seen([-556, 344, z]).slice(0, 2), -220] as V3, [0, 0, -1], 18, 40));
  for (const [x, y] of [[-478, 246], [-652, 176]]) { const [px, py] = seen([x, y, z]); kit.add('seam', lathe([[0, 0], [11, 0], [11, 1], [0, 1]], [px, py, -217], [0, 0, -1], 20, 20)).add('satin', bolt([px, py, -217.5], [0, 0, -1], 7.5, 4, false)); }
  // Kick starter, folded back
  const kick = (x: number, y: number, d: number) => seen([x, y, d]);
  kit.add('alloy', lathe([[0, 0], [15, 0], [15, 24], [12, 27], [0, 27]], kick(-326, 240, -194), [0, 0, -1], 22, 30), loft(([[-318, 236, -214, 13, 8], [-340, 244, -218, 9, 7], [-374, 262, -224, 8, 6], [-430, 266, -228, 9, 6], [-484, 270, -230, 11, 7], [-502, 278, -230, 9, 6]] as const).map(([x, y, d, h, w]): V3[] => { const [px, py, pz] = kick(x, y, d); return [[px, py - h, pz + w], [px, py + h, pz + w], [px, py + h * 0.7, pz - w], [px, py - h * 0.7, pz - w]]; }), { angle: 30 }), rod(kick(-494, 262, -232), kick(-494, 306, -232), 10, 9, 16, 2), rod(kick(-494, 288, -234), kick(-414, 288, -234), 8, 8, 14, 2), ...around(4, i => lathe([[7, 0], [10, 1], [10, 4], [7, 5], [7, 0]], kick(-424 - i * 18, 288, -234), [-1, 0, 0], 14, 30)));
  kit.add('chrome', bolt(kick(-326, 240, -221), [0, 0, -1], 8, 4));
  // Fan cover on the right
  const fan = seen([-262, 268, 160]);
  kit.add('satin', lathe([[0, -56], [96, -56], [100, -44], [98, -14], [88, -4], [80, 0], [74, 0], [72, -14], [0, -14]], fan, [0, 0, 1], 48, 40));
  kit.add('void', lathe([[0, 0], [72, 0], [72, 1], [0, 1]], [fan[0], fan[1], fan[2] - 14], [0, 0, 1], 40, 20));
  kit.add('satin', ...[62, 46, 30].map(r => lathe([[r - 3, -12], [r, -12], [r, -1], [r - 3, -1], [r - 3, -12]], fan, [0, 0, 1], 40, 30)), lathe([[0, -12], [14, -12], [14, -1], [0, -1]], fan, [0, 0, 1], 24, 30), ...around(8, i => { const a = (i * Math.PI) / 4; return plate([[12, -2], [73, 5], [73, 9], [12, 2]], -10, -3).rotateZ(a).translate(fan[0] / 1000, fan[1] / 1000, fan[2] / 1000); }));
  kit.add('cast', plate(rounded([[-176, 172], [-176, 232], [-230, 176], [-330, 176], [-352, 200], [-372, 176], [-330, 150], [-220, 150]], 8), 96, 142, { bevel: 4 }));
  for (const [x, y] of [[-196, 170], [-344, 168]]) kit.add('chrome', bolt([x, y, 142], [0, 0, 1], 7, 6));
  // Cylinder with its fins, lying forward under the floor
  kit.add('cast', ...around(7, i => box([5, 104, 118], [-134 + i * 13, 254 + i * 2.2, 8], [0, 0, 9], 2)), box([100, 76, 90], [-94, 262, 8], [0, 0, 9], 4), box([44, 96, 104], [-26, 270, 8], [0, 0, 9], 8));
  // Bellows of the intake and the air box above the case
  kit.add('rubber', lathe([[0, 0], ...around(11, i => [i % 2 ? 29 : 34, 6 + i * 9] as [number, number]), [0, 104]], [-352, 362, -128], [0.05, 1, 0], 24, 30));
  kit.add('plastic', box([150, 100, 120], [-420, 430, -118], [0, 0, -6], 14), box([190, 60, 170], [-400, 392, 0], [0, 0, -6], 12));
  kit.add('rubber', tube([[-520, 356, 60], [-540, 390, 74], [-500, 420, 86], [-430, 414, 90], [-380, 392, 86]], [12, 12, 13, 14, 14], { sides: 12 }));
  // Brake lever, rod and spring of the drum
  kit.add('alloy', plate(rounded([[-664, 214], [-644, 218], [-628, 128], [-644, 122]], 6), -66, -58, { bevel: 2 }));
  kit.add('silver', rod([-634, 130, -62], [-420, 146, -84], 3.4, 3.4, 8), spring([-616, 132, -64], [-530, 138, -72], 8, 1.8, 9, 6)).add('alloy', box([22, 12, 14], [-648, 130, -62], [0, 0, -4], 3));
}

/** Both stands, folded up. */
export function stands(kit: Kit) {
  for (const z of [1, -1]) kit.add('satin', tube([[-336, 162, z * 80], [-430, 142, z * 92], [-540, 116, z * 112]], [13, 12, 11], { sides: 12 }), box([50, 13, 32], [-552, 106, z * 116], [0, 0, -14], 4));
  kit.add('satin', rod([-336, 162, -110], [-336, 162, 110], 12, 12, 14), rod([-440, 140, -92], [-440, 140, 92], 9, 9, 12), tube([[-500, 126, -104], [-520, 124, -140], [-540, 128, -176]], 8, { sides: 10 }), box([30, 10, 34], [-544, 131, -186], [0, 0, -8], 4));
  kit.add('satin', box([54, 34, 26], [-140, 184, -150], [0, 0, -8], 6), tube([[-140, 180, -166], [-230, 158, -188], [-340, 142, -198]], [10, 9.5, 9], { sides: 10 }), box([40, 11, 36], [-352, 138, -201], [0, 0, -8], 4)).add('chrome', bolt([-140, 182, -163], [0, 0, -1], 8, 7));
}

/** The only shock, on the left: its two ends. */
export const SHOCK: { top: V3; bottom: V3 } = { top: [-528, 580, -99], bottom: [-572, 346, -99] };
const along = (t: number): V3 => [0, 1, 2].map(k => SHOCK.top[k] + (SHOCK.bottom[k] - SHOCK.top[k]) * t) as V3;

export function shock(kit: Kit) {
  kit.add('satin', spring(along(0.16), along(0.86), 23, 4.2, 9.5, 8), rod(along(0.06), along(0.6), 15, 15, 18), rod(along(0.85), along(0.92), 27, 24, 22), rod(along(0.02), along(0.17), 22, 27, 22, 2));
  kit.add('chrome', rod(along(0.4), along(0.97), 8, 8, 14), bolt([SHOCK.bottom[0], SHOCK.bottom[1], -114], [0, 0, -1], 9, 8));
  kit.add('satin', lathe([[8, -14], [16, -14], [16, 14], [8, 14], [8, -14]], SHOCK.bottom, [0, 0, 1], 20, 30));
}

/** Direction of the fork legs, bottom to top, and a point on them. */
export const FORK: V3 = [-0.4695, 0.8829, 0];
const leg = (d: number, z = 80): V3 => [622 + FORK[0] * d, 214 + FORK[1] * d, z];

export function forkLegs(kit: Kit) {
  kit.both('fork', lathe([[0, 0], [13, 0], [16.5, 4], [17, 60], [17, 232], [19, 236], [19, 250], [16, 254], [0, 254]], leg(0), FORK, 26, 30));
  kit.both('fork', plate(rounded([[596, 212], [622, 210], [640, 232], [630, 256], [604, 258]], 8), 66, 92, { bevel: 4 }));
  kit.both('chrome', bolt([620, 238, 92], [0, 0, 1], 12, 9), rod([620, 238, 100], [620, 238, 107], 6.5, 6.5, 14, 1)).add('steel', rod([620, 238, -72], [620, 238, 72], 7, 7, 14));
  // Brace that carries the mudguard
  kit.add('satin', box([44, 14, 176], [514, 446, 0], [0, 0, 28], 4));
}

export function forkTubes(kit: Kit) {
  kit.both('satin', rod(leg(240), leg(380), 13, 13, 22));
  kit.add('satin', box([70, 30, 204], [452, 536, 0], [0, 0, 28], 8), rod([462, 520, 0], [262, 896, 0], 22, 22, 18));
}

/** Folded silver footrests for the passenger. */
export function steps(kit: Kit) {
  const z = 236, peg = outline([[-272, 322], [-256, 326], [-196, 262], [-182, 238], [-190, 226], [-212, 230], [-226, 246]], z);
  kit.both('alloy', plate(rounded(peg, 7), z - 12, z + 3, { bevel: 4, angle: 50 }), rod([-206, 262, z - 22], [-206, 262, z + 5], 10, 10, 16, 2));
  kit.both('satin', plate(rounded(outline([[-280, 330], [-214, 318], [-172, 250], [-184, 214], [-220, 222], [-248, 262]], 206), 9), 178, 212, { bevel: 5 }));
}

/** Tongue behind the rear wheel with the blank number plate. */
export function plateHolder(kit: Kit) {
  // From the top down: rear edge, front edge and half width
  const rows: [number, number, number, number, number][] = [[-748, 664, -676, 640, 62], [-748, 622, -684, 606, 72], [-762, 576, -712, 566, 80], [-790, 520, -752, 512, 80], [-822, 468, -792, 462, 78], [-862, 424, -838, 418, 62], [-904, 390, -890, 386, 42], [-935, 370, -927, 368, 24]];
  const ring = ([x, y, fx, fy, w]: typeof rows[number], sink: number): V3[] => { const half: V3[] = [[x + sink, y, w * 0.4], [x, y, w * 0.72], [fx, fy, w], [fx + 3, fy, w * 0.8]]; return [...half, ...half.map(([px, py, z]): V3 => [px, py, -z]).reverse()]; };
  kit.add('plastic', loft(rows.map((row, i) => ring(row, i < 2 ? 0 : 5)), { angle: 24 }));
  const a: V3 = [-756, 622, 0], b: V3 = [-782, 556, 0], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const lay = (g: THREE.BufferGeometry, lift: number) => g.translate(0, 0, lift / 1000).rotateY(-Math.PI / 2).rotateZ(-Math.atan2(a[0] - b[0], a[1] - b[1])).translate((a[0] + b[0]) / 2000, (a[1] + b[1]) / 2000, 0);
  kit.add('satin', lay(plate(rounded([[-106, -len / 2 - 8], [106, -len / 2 - 8], [106, len / 2 + 8], [-106, len / 2 + 8]], 12), -2, 2, { bevel: 0.8 }), 4));
  for (const x of [-62, 62]) kit.add('chrome', lay(lathe([[0, 0], [6, 0], [6, 2], [4, 4], [0, 4]], [x, len / 2 - 2, 2], [0, 0, 1], 16, 30), 4));
  kit.add('redLens', lay(plate(rounded([[-24, -10], [24, -10], [24, 10], [-24, 10]], 4), 0, 5, { bevel: 1.5 }), 6).translate(-0.026, -0.082, 0));
}

/** Grip pattern of the footboard, louvres behind the front wheel, vents and the hook under the seat. */
export function details(kit: Kit, on: { floor: THREE.BufferGeometry; liner: THREE.BufferGeometry; body: THREE.BufferGeometry }) {
  const above = { at: [0, 0, 0] as V3, right: [1, 0, 0] as V3, up: [0, 0, -1] as V3 }, facing = { at: [0, 0, 0] as V3, right: [0, 0, -1] as V3, up: [0, 1, 0] as V3 };
  kit.add('seam', decal(on.floor, [1, -1].flatMap(s => around(7, i => stroke([[-30 + i * 6, s * (64 + i * 15)], [90, s * (60 + i * 15.5)], [226 - i * 3, s * (52 + i * 15)]], 2.6)).flat()), 0.6, above));
  kit.add('seam', decal(on.liner, [1, -1].flatMap(s => [0, 1].flatMap(c => around(11, i => { const x = s * (44 + c * 50), y = 270 + i * 15; return [[x - 20, y], [x + 20, y - s * 5], [x + 20, y + 7 - s * 5], [x - 20, y + 7]] as [number, number][]; }))), 0.8, facing));
  // Four small vents and the pressed lines round them
  const vent = around(4, i => { const x = -196 + (i % 2) * 30 + (i > 1 ? 13 : 0), y = 440 - (i % 2) * 8 - (i > 1 ? 24 : 0); return outline([[x, y], [x + 24, y - 6.4], [x + 32, y - 24], [x + 8, y - 17.6]], 205); });
  kit.both('seam', decal(on.body, vent, 0.6), decal(on.body, [...stroke(outline([[-208, 450], [-132, 430], [-106, 372], [-182, 392], [-208, 450]], 205), 1.6), ...stroke(outline([[-330, 458], [-240, 420], [-150, 350], [-84, 296]], 212), 2.4)], 0.5));
  kit.add('satin', tube([[-22, 598, 0], [4, 596, 0], [16, 604, 0], [16, 620, 0]], 5, { sides: 10 }), box([12, 34, 30], [-20, 596, 0], [0, 0, 10], 3));
}

/** Dark filler that keeps daylight from showing through the gaps between the panels. */
export function filler(kit: Kit) {
  const ring = (x: number, y: number, h: number, w: number): V3[] => around(12, i => { const a = (i / 12) * Math.PI * 2, c = Math.cos(a), n = Math.sin(a); return [x, y + Math.sign(n) * Math.abs(n) ** 0.7 * h, Math.sign(c) * Math.abs(c) ** 0.7 * w]; });
  kit.add('void', loft([ring(-745, 716, 24, 44), ring(-690, 712, 34, 78), ring(-600, 672, 44, 108), ring(-480, 636, 60, 128), ring(-350, 578, 64, 138), ring(-240, 560, 52, 124), ring(-150, 550, 60, 96), ring(-60, 540, 70, 58)]));
  kit.add('void', loft([ring(-400, 512, 20, 150), ring(-300, 482, 24, 160), ring(-180, 440, 40, 140), ring(-60, 370, 60, 104), ring(20, 320, 36, 90)]));
  kit.add('void', loft([[300, 260, 30, 130], [340, 380, 26, 140], [382, 520, 40, 146], [420, 640, 60, 132], [380, 740, 70, 128], [320, 820, 34, 118]].map(([x, y, d, w]): V3[] => around(12, i => { const a = (i / 12) * Math.PI * 2; return [x + Math.cos(a) * d, y, Math.sin(a) * w]; }))));
}
