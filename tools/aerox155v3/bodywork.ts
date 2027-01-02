import type { Cage, V3 } from '../moto3d/subd';
import * as v2 from '../aerox155v2/bodywork';
import { measured, seen } from './photo';

/** Panels whose edges meet parts of the second generation: points in a list [x, y, z] are read off the photo, the others are taken over. */
const from = (cage: Cage, names: string) => Object.fromEntries(names.split(' ').map(n => { const [to, of = to] = n.split('='); return [to, cage.v[of]]; }));
const read = (points: Record<string, V3>) => Object.fromEntries(Object.entries(points).map(([n, p]) => [n, seen(p)]));
/** Only some faces of a cage, without the points that are left over. */
const part = (cage: Cage, f: string[]): Cage => { const used = new Set(f.flatMap(s => s.split(' '))); return { ...cage, f, v: Object.fromEntries(Object.entries(cage.v).filter(([n]) => used.has(n))) }; };

// ---- Front --------------------------------------------------------------------------------------

/** Edge between the painted nose and the side of the cowl, down the light strip to the tip. */
const WING: Record<string, V3> = { P0: [352, 914, 160], P1: [480, 914, 142], P2: [590, 868, 114], P3: [664, 808, 90], P4: [714, 762, 40], P5: [740, 731, 13] };
/** Outline of the headlight: along the nose, then back along the bottom. */
export const LAMP: Record<string, V3> = { l0: [604, 858, 164], l1: [640, 834, 128], P3: WING.P3, P4: WING.P4, P5: WING.P5, l5: [744, 712, 16], l6: [737, 704, 62], l7: [708, 714, 114], l8: [674, 758, 144], l9: [630, 818, 164] };
const TIP: V3 = [750, 720, 0];
/** Cheek: its top edge, and the tip beside the chin. */
const CHEEK_TOP: Record<string, V3> = { p0: [440, 698, 214], p1: [465, 720, 218], p2: [515, 722, 216], p3: [590, 731, 204], p4: [649, 737, 172], p5: [721, 697, 142], tip: [771, 631, 120] };
/** Lower edge of the side of the cowl. */
const SILL: Record<string, V3> = { q0: [395, 855, 206], q1: [505, 803, 206], q2: [600, 754, 192], q3: [655, 742, 158] };
const BACK: V3 = [346, 908, 186];
const CENTRE_EDGE: Record<string, V3> = { a0: [430, 950, 0], a1: [396, 944, 96], b1: [474, 938, 80], c1: [565, 908, 58], d1: [646, 850, 32], d0: [656, 852, 0] };

/** Painted V of the nose, from the handlebar down to its tip between the headlights. Right half. */
export const NOSE = measured({
  out: [0.7, 0.6, 0.3],
  v: { ...WING, P6: TIP, ...CENTRE_EDGE, e0: [712, 794, 0], e1: [702, 788, 26], m0: [420, 928, 130], m1: [490, 922, 116], m2: [588, 880, 90], m3: [660, 820, 62] },
  f: ['a1 P0 m0', 'P0 P1 m1 m0', 'a1 m0 m1 b1', 'P1 P2 m2 m1', 'b1 m1 m2 c1', 'P2 P3 m3 m2', 'c1 m2 m3 d1', 'P3 P4 e1 m3', 'd1 m3 e1', 'd0 d1 e1 e0', 'e1 P4 P5 P6 e0'],
  c: [['P0 P1 P2', 1], ['m0 m1 m2 m3 e1', 1.8]],
  corner: 'P0 a1 d1 P5 P6',
});

/** Dark ribbed panel down the middle of it. Right half. */
export const CENTRE = measured({
  out: [0.6, 0.8, 0],
  v: { ...CENTRE_EDGE, b0: [474, 944, 0], c0: [570, 914, 0], a2: [418, 955, 46], b2: [480, 950, 38], c2: [574, 922, 28], d2: [656, 860, 15] },
  f: ['a0 a2 b2 b0', 'a2 a1 b1 b2', 'b0 b2 c2 c0', 'b2 b1 c1 c2', 'c0 c2 d2 d0', 'c2 c1 d1 d2'],
  c: [['a2 b2 c2 d2', 2.4]],
  corner: 'a1 d1',
});

/** Side of the cowl above the headlight: gloss black, or painted on the special edition. */
export const COWL = measured({
  out: [0.3, 0.5, 0.8],
  v: { ...WING, ...SILL, r: BACK, l0: LAMP.l0, l1: LAMP.l1, l8: LAMP.l8, l9: LAMP.l9, k: [490, 866, 200] },
  f: ['r P0 P1 k', 'r k q1 q0', 'P1 P2 l0 k', 'P2 P3 l1 l0', 'k l0 l9 q2 q1', 'l9 l8 q3 q2'],
  c: [['r k l0', 1.8]],
  corner: 'r P0 l0 P3 l8 q3 q0',
});

/** Black deck under the handlebar. Right half. */
export const DECK: Cage = {
  out: [0, 1, 0],
  v: { ...from(v2.DECK, 'A0=a0 A1=a1 A2=a2 B0=b0 B1=b1'), ...read({ r: BACK, P0: WING.P0, a0: CENTRE_EDGE.a0, a1: CENTRE_EDGE.a1 }) },
  f: ['A0 A1 B1 B0', 'A1 A2 r P0 B1', 'B0 B1 a1 a0', 'B1 P0 a1'],
  corner: 'r P0 a1',
};

/** Hollow black side between the cowl and the cheek. */
export const FLANK: Cage = {
  v: { ...from(v2.SHIELD, 's0=r0 s1=q0 s2=q1 s3=q2 s4=q3 s5=q4'), ...read({ r: BACK, ...SILL, ...CHEEK_TOP, n1: [350, 842, 192], n2: [420, 786, 188], n3: [520, 764, 196] }) },
  f: ['s0 r n1 s2 s1', 'r q0 n1', 'q0 q1 n2 n1', 'q1 q2 n3 n2', 'q2 q3 p4 p3 n3', 'n3 p3 p2', 'n2 n3 p2 p1 p0', 's2 n1 n2 s3', 's3 n2 s4', 's4 n2 p0 s5'],
  c: [['n1 n2 n3', 1.2]],
  corner: 's0 r q3 p4 p0 s5',
};
delete FLANK.v.p5; delete FLANK.v.tip;

/** Faceted black frame under the headlights, red on the special edition. Right half. */
export const CHIN = measured({
  out: [1, -0.1, 0.2],
  v: {
    P6: TIP, P5: WING.P5, l5: LAMP.l5, l6: LAMP.l6, l7: LAMP.l7, l8: LAMP.l8, q3: SILL.q3, p4: CHEEK_TOP.p4, p5: CHEEK_TOP.p5, tip: [769, 633, 117],
    c0: [757, 704, 0], c1: [764, 696, 22], c2: [772, 690, 54], c3: [760, 688, 108], d0: [742, 688, 0], d1: [752, 668, 28], d2: [756, 654, 56], d3: [750, 650, 104], e0: [712, 684, 0], e1: [714, 660, 30], e2: [716, 648, 60], e3: [710, 646, 102],
  },
  f: ['P6 P5 l5 c1 c0', 'l5 l6 c2 c1', 'l6 l7 c3 c2', 'l7 l8 q3 p4 p5', 'l7 p5 c3', 'c0 c1 d1 d0', 'c1 c2 d2 d1', 'c2 c3 d3 d2', 'c3 p5 tip d3', 'd0 d1 e1 e0', 'd1 d2 e2 e1', 'd2 d3 e3 e2'],
  c: [['c0 c1 c2 c3', 2.4], ['l5 l6 l7 l8', 2], ['d0 d1 d2 d3', 2.2]],
  corner: 'P6 P5 l8 q3 p4 tip c0 c1 d1 c2 d2 c3 d3',
});

/** Back edge of the cheek beside the air slot, and its edge beside the wheel. */
const REAR: Record<string, V3> = { b1: [500, 646, 226], b2: [470, 581, 226], b3: [402, 450, 222], b4: [394, 340, 214], b5: [414, 236, 196] };
const WHEEL: Record<string, V3> = { f2: [665, 550, 168], f3: [602, 506, 198], f4: [515, 419, 206], f5: [474, 336, 200], f6: [444, 262, 190] };

/** Painted cheek: a sharp wing that points past the chin, running down beside the wheel. */
export const CHEEK = measured({
  v: { ...CHEEK_TOP, ...REAR, ...WHEEL, g1: [520, 704, 234], g2: [630, 704, 216], g3: [712, 662, 166], f1: [716, 588, 146], m1: [610, 630, 226], m2: [540, 560, 234], m3: [466, 450, 228] },
  f: ['p0 p1 g1 b1', 'p1 p2 g1', 'p2 p3 g2 g1', 'p3 p4 p5 g3 g2', 'p5 tip g3', 'g3 tip f1', 'g3 f1 f2 m1 g2', 'g1 g2 m1', 'b1 g1 m1 m2 b2', 'm1 f2 f3 m2', 'm2 f3 f4 m3', 'b2 m2 m3 b3', 'b3 m3 b4', 'm3 f4 f5', 'm3 f5 f6 b5 b4'],
  c: [['g1 g2 g3 tip', 2.2], ['m1 m2 m3', 1]],
  corner: 'p0 p4 tip b1 b5 f6 f2 f3',
});

/** Inner edge of the cheek, turning in to the black wall behind the wheel. */
export const EDGE = measured({
  v: {
    tip: [769, 633, 116], f1: [716, 588, 144], f2: [665, 550, 166], f3: [602, 506, 196], f4: [515, 419, 204], f5: [474, 336, 198], f6: [444, 262, 188],
    i0: [736, 636, 96], i1: [690, 592, 118], i2: [640, 556, 138], i3: [580, 512, 164], i4: [494, 424, 170], i5: [452, 336, 166], i6: [424, 262, 160],
  },
  f: ['tip f1 i1 i0', 'f1 f2 i2 i1', 'f2 f3 i3 i2', 'f3 f4 i4 i3', 'f4 f5 i5 i4', 'f5 f6 i6 i5'],
  corner: 'tip f6 i0 i6',
});

/** Black wall behind the front wheel. Right half. */
export const LINER: Cage = (() => {
  const edge = (n: string, p: V3, back: number): [string, V3][] => { const e = seen(p); return [[`${n}0`, [e[0] - back, e[1] - 4, 0]], [`${n}1`, [e[0] - back, e[1] - 4, p[2] * 0.55]], [`${n}2`, e]]; };
  return {
    out: [1, -0.2, 0],
    v: Object.fromEntries([...edge('a', [736, 636, 97], 84), ...edge('b', [690, 592, 119], 64), ...edge('c', [640, 556, 139], 24), ...edge('d', [580, 512, 165], 30), ...edge('e', [494, 424, 171], 20), ...edge('g', [452, 336, 167], 10), ...edge('h', [424, 262, 161], 8), ...Object.entries({ i0: [366, 200, 0], i1: [368, 200, 80], i2: [392, 206, 150] } as Record<string, V3>)]),
    f: ['abcdeghi'].flatMap(s => [...s].slice(1).flatMap((n, i) => [0, 1].map(k => `${s[i]}${k} ${s[i]}${k + 1} ${n}${k + 1} ${n}${k}`))),
  };
})();

// ---- Sides --------------------------------------------------------------------------------------

const MOUTH: Record<string, V3> = { a: [371, 622, 192], b: [299, 524, 198], c: [365, 446, 210], g: [459, 650, 208] };
/** Lower edge of the painted swoosh, from below the seat to the air slot. */
const SWOOSH: Record<string, V3> = { L0: [-204, 674, 200], L1: [-60, 575, 214], L2: [-4, 546, 212], L3: [52, 549, 208], L4: [90, 538, 206], L5: [215, 481, 206], L6: [246, 452, 208] };
const RIDGE: V3 = [-90, 482, 236];

/** Painted swoosh from below the seat over the frame to the front. */
export const STRIP: Cage = {
  v: {
    ...from(v2.STRIP, 'b2 b3 b4 b5 b6 b7 b8 b9'), ...read({ ...SWOOSH, a: MOUTH.a, b: MOUTH.b, c: MOUTH.c }),
    m1: [-30, 578, 188], m2: [60, 556, 168], m3: [150, 552, 162], m4: [232, 560, 174],
  },
  f: ['L0 b2 b3 L1', 'b3 b4 m1 L1', 'L1 m1 L2', 'b4 b5 m2 m1', 'm1 m2 L3 L2', 'b5 b6 b7 m3 m2', 'm2 m3 L5 L4 L3', 'b7 b8 m4 m3', 'm3 m4 b c L6 L5', 'b8 b9 a b m4'],
  c: [['m1 m2 m3 m4', 0.8]],
  corner: 'L0 b2 L1 L3 L5 a b c',
};

/** Dark bottom of the air slot in front of it. */
export const SLOT = measured({
  v: { ...MOUTH, d: [402, 450, 219], e: [470, 581, 222], f: [500, 646, 222], m: [392, 552, 184] },
  f: ['a b m', 'b c d m', 'd e m', 'e f g m', 'g a m'],
  corner: 'a b c d f g',
});
/** Louvres in it: two flat bars, seen from the side. */
export const LOUVRES: V3[][] = [[[338, 588, 196], [444, 582, 216]], [[322, 524, 200], [418, 512, 214]]].map(bar => bar.map(p => seen(p as V3)));

/** Black corner between the slot and the leg shield. */
export const PAD: Cage = {
  v: { ...read({ p0: CHEEK_TOP.p0, b1: REAR.b1, g: MOUTH.g, a: MOUTH.a }), ...from(v2.TUNNEL, 't3=a3 u3=b3'), s5: v2.SHIELD.v.q4 },
  f: ['p0 b1 g', 'p0 g a u3 t3 s5'],
  corner: 'p0 b1 g a s5 u3',
};

/** Edge of the box that is pressed into the side above the footboard. */
const BOX: Record<string, V3> = { k0: [44, 410, 222], k1: [92, 432, 222], k2: [202, 455, 220], k3: [358, 442, 216] };
const FOOT = from(v2.WELL, 'w1 w2 w3 w4 w5');

/** Black side below the swoosh, with the box for the rider's calf. */
export const SIDE: Cage = (() => {
  const rim: Record<string, V3> = { ...read(BOX), w5: FOOT.w5, w4: FOOT.w4, w3: FOOT.w3, w2: FOOT.w2, w1: FOOT.w1 }, names = Object.keys(rim), mid: V3 = [200, 370, 0];
  // The bottom of the box lies deeper and a little inside its edge
  const floor = Object.fromEntries(names.map(n => { const [x, y, z] = rim[n]; return [`${n}_`, [x + Math.sign(mid[0] - x) * 9, y + Math.sign(mid[1] - y) * (n[0] === 'k' ? 9 : 2), z - 13] as V3]; }));
  return {
    v: { ...read({ ...SWOOSH, c: MOUTH.c, E: RIDGE, M: [-64, 402, 232] }), ...rim, ...floor, ...from(v2.WELL, 'w0 r0'), g9: v2.RAIL.v.g9 },
    f: ['L1 L2 E', 'E L2 L3 k0 M', 'L3 L4 k1 k0', 'L4 L5 k2 k1', 'L5 L6 k2', 'L6 c k3 k2', 'M k0 w1 w0', 'r0 M w0', 'g9 E M r0', ...names.map((n, i) => { const o = names[(i + 1) % names.length]; return `${n} ${o} ${o}_ ${n}_`; }), 'k0_ k1_ k2_ w3_ w2_ w1_', 'k2_ k3_ w5_ w4_ w3_'],
    c: [['k0 k1 k2 k3 w5', 2.4], ['w1 k0', 2.4], ['k0_ k1_ k2_ k3_ w5_ w4_ w3_ w2_ w1_ k0_', 1.6], ['w0 w1 w2 w3 w4 w5', 1.6]],
    corner: 'L1 L3 L5 c E g9 r0 w0',
  };
})();
delete SIDE.v.L0;

/** Black corner between the box and the cheek. */
export const CORNER: Cage = {
  v: { ...read({ c: MOUTH.c, k3: BOX.k3, b3: REAR.b3, b4: REAR.b4, b5: REAR.b5, f6: WHEEL.f6 }), w5: FOOT.w5, r6: v2.WELL.v.r6, y7: v2.SKIRT.v.y7 },
  f: ['c b3 b4 k3', 'k3 b4 b5 r6 w5', 'r6 b5 f6 y7'],
  corner: 'c b3 k3 w5 r6 b5 f6 y7',
};

/** Footboard. */
export const FLOOR = part({ ...v2.WELL, v: { ...v2.WELL.v }, c: [['w0 w1 w2 w3 w4 w5', 1]], corner: 'r0 r6 w5' }, ['w0 w1 r2 r1', 'w1 w2 r3 r2', 'w2 w3 w4 r4 r3', 'w4 w5 r6 r5 r4', 'w0 r1 r0']);

// ---- Tail ---------------------------------------------------------------------------------------

const TAIL_TIP: Record<string, V3> = { t0: [-796, 932, 58], t1: [-789, 942, 56], t2: [-657, 933, 110], t3: [-489, 877, 148] };
const TAIL_SILL: Record<string, V3> = { s0: [-786, 927, 62], s05: [-745, 908, 86], s1: [-690, 885, 122], s2: [-607, 852, 152], s3: [-539, 786, 182], s4: [-430, 752, 196], end: [-326, 722, 202] };

/** Short painted tail side. */
export const TAIL = measured({
  v: {
    ...TAIL_TIP, t4: [-476, 858, 158], t5: [-345, 764, 190], ...TAIL_SILL,
    n1: [-690, 906, 124], n2: [-600, 880, 158], n3: [-500, 832, 184], n4: [-410, 780, 200],
    N3: [-484, 866, 118], N4: [-470, 846, 126], N5: [-338, 752, 156], N6: [-322, 714, 168],
  },
  f: ['t0 t1 t2 n1 s05 s0', 's05 n1 s1', 't2 t3 n2 n1', 'n1 n2 s2 s1', 't3 t4 n3 n2', 'n2 n3 s3 s2', 't4 t5 n4 n3', 'n3 n4 s4 s3', 't5 end n4', 'n4 end s4', 't3 t4 N4 N3', 't4 t5 N5 N4', 't5 end N6 N5'],
  c: [['n1 n2 n3 n4 end', 2], ['t3 t4 t5 end', 3]],
  corner: 't0 t1 t3 t4 t5 s0 s2 s3 end N3 N6',
});

/** Painted bridge over the lamp and the black panel behind the seat. Right half; the second skin is the black one. */
export const TAIL_TOP: Cage = { ...v2.TAIL_TOP, v: { ...v2.TAIL_TOP.v, a0: [-800, 896, 0], a1: [-800, 896, 26], a2: [-806, 912, 46], b0: [-786, 914, 0], b1: [-786, 912, 34], b2: [-792, 922, 48], c0: [-744, 914, 0], c1: [-744, 914, 60], c2: [-742, 913, 86], ...read(TAIL_TIP) } };

/** Black hollow under the tail. Right half. */
export const UNDERTAIL: Cage = {
  ...v2.UNDERTAIL,
  v: { ...v2.UNDERTAIL.v, ...read({ s0: TAIL_SILL.s0, s05: TAIL_SILL.s05, s1: TAIL_SILL.s1, s2: TAIL_SILL.s2, s3: [-570, 816, 168], s4: TAIL_SILL.s3 }), l1: [-728, 838, 66] },
};
export const HOLLOW: Cage = { ...v2.HOLLOW, v: { ...v2.HOLLOW.v, l0: [-738, 833, 0], l1: [-728, 838, 66] } };

/** Tail lamp with raised outer corners, wrapping round to the sides. */
export const TAIL_LAMP: Cage = {
  out: [-1, 0, 0],
  v: { a0: [-800, 892, 0], a1: [-800, 892, 28], a2: [-806, 909, 48], a3: [-790, 900, 66], b3: [-730, 840, 62], b0: [-740, 834, 0], m1: [-786, 876, 32], m0: [-786, 876, 0], m3: [-764, 872, 68] },
  f: ['a0 a1 m1 m0', 'a1 a2 m1', 'a2 a3 m3 m1', 'm0 m1 b3 b0', 'm1 m3 b3'],
  c: [['m0 m1 a2', 2]],
  corner: 'a1 a2 a3 b3',
  seam: ['a0 a1 a2 a3 m3 b3 b0'],
};

/** Long black side from the indicators along the tail to the ridge that meets the swoosh. */
export const RAIL: Cage = {
  v: {
    ...from(v2.RAIL, 'h0 h1 h2 h3 g0 g1 g2 g3 g4 g5 g6 g7 g8 g9 k0 k1'),
    ...read({ s3: TAIL_SILL.s3, s4: TAIL_SILL.s4, end: TAIL_SILL.end, L0: SWOOSH.L0, L1: SWOOSH.L1, E: RIDGE }), k2: [-560, 724, 194], k3: [-440, 664, 214], k4: [-310, 590, 230], k5: [-196, 510, 238],
  },
  f: ['h0 h1 k0 g0', 'h1 h2 k1 k0', 'g0 k0 g1', 'k0 k1 g2 g1', 'h2 h3 k1', 'h3 s3 k2 k1', 'k1 k2 g4 g3 g2', 's3 s4 k3 k2', 'k2 k3 g6 g5 g4', 's4 end k3', 'end L0 k4 k3', 'k3 k4 g7 g6', 'L0 L1 k5 k4', 'k4 k5 g8 g7', 'L1 E k5', 'E g9 k5', 'k5 g9 g8'],
  c: [['k0 k1 k2 k3 k4 k5', 2.4], ['h0 g0', 1]],
  corner: 'h0 end L0 L1 E g9 g1 g2 g5',
};

/** Seat of the second generation, a little lower along the shorter tail. */
export const SEAT: Cage = { ...v2.SEAT, v: { ...v2.SEAT.v, e2: [-532, 848, 134], e3: [-430, 796, 152], e4: [-398, 768, 162], e5: [-334, 722, 176] } };
