import { Kit, bolt, decal, lathe, loft, stroke, type V3 } from '../moto3d/parts';
import { panel, type Cage } from '../moto3d/subd';
import { bowl } from '../pcx160/lights';
import { HEAD_EDGE, LAMP_EDGE, LAMP_POINTS } from './bodywork';
import { measured, seen } from './photo';

/** A hollow behind an opening: walls that run back from its edge, and a floor. */
const hollow = (edge: string[], points: Record<string, V3>, back: (p: V3) => V3, open: boolean): Cage => measured({
  out: [1, 0, 0.3],
  v: Object.fromEntries(edge.flatMap(n => [[n, points[n]], [`${n}_`, back(points[n])]])),
  f: [...edge.slice(open ? 1 : 0).map((n, i) => { const m = open ? edge[i] : edge[(i + edge.length - 1) % edge.length]; return `${m} ${n} ${n}_ ${m}_`; }), edge.map(n => `${n}_`).join(' ')],
  c: [[edge.map(n => `${n}_`).join(' '), 2]],
  corner: [...edge, ...edge.map(n => `${n}_`)].join(' '),
});

/** Clear cover across the apron, right half. */
const LAMP_GLASS = measured({
  out: [1, 0.2, 0.4],
  v: { ...LAMP_POINTS, m0: [662, 616, 0], m1: [650, 620, 42], m2: [622, 640, 88], m3: [590, 664, 122], m4: [540, 694, 154] },
  f: ['u0 u1 m1 m0', 'u1 u2 m2 m1', 'u2 u3 m3 m2', 'u3 u4 m4 m3', 'u4 u5 l1 m4', 'm4 l1 l2', 'm3 m4 l2 l3', 'm2 m3 l3', 'm1 m2 l3 l4', 'm0 m1 l4 l5'],
  corner: 'u5 u0 l5',
});

/** Headlight glass, right half. */
const HEAD_GLASS = measured({
  out: [1, 0.2, 0.2],
  v: { ...HEAD_EDGE, m0: [430, 962, 0], m1: [416, 966, 48], m2: [380, 982, 94], n0: [437, 930, 0], n1: [424, 930, 42] },
  f: ['L0 L1 m1 m0', 'L1 L2 L3 m2 m1', 'm2 L3 L4', 'm1 m2 L4 n1', 'm0 m1 n1 n0', 'n1 L4 L5 L6', 'n0 n1 L6 L7'],
  corner: 'L2 L3',
});

/** Turn signals and position lamps in the apron. */
export function frontLamps(kit: Kit) {
  kit.panel(hollow(LAMP_EDGE, LAMP_POINTS, ([x, y, z]) => [x - 34, 650 + (y - 650) * 0.9, z * 0.93], true), 'reflector', { mirror: 'weld', levels: 2 });
  // Outer chamber: ribbed reflector with the indicator bulb
  const outer = ([[494, 716, 154], [560, 690, 120], [590, 640, 128], [520, 672, 154]] as V3[]).map(seen);
  kit.both('signal', bowl(outer, 22, 7, 5));
  kit.both('amber', lathe([[0, 0], [8, 0], [9, 8], [7, 15], [0, 18]], seen([530, 682, 132]), [0.7, 0.1, 0.7], 18, 50));
  // Dark divider, then the position lamp in the middle section
  const divider = ([[588, 690, 104], [604, 662, 98], [606, 620, 122]] as V3[]).map(seen);
  kit.both('silver', loft(divider.map(([x, y, z]): V3[] => [[x - 32, y, z - 4], [x - 6, y, z - 2], [x - 6, y, z + 2], [x - 32, y, z + 3]]), { angle: 30 }));
  const inner = ([[628, 648, 72], [646, 634, 34], [648, 604, 34], [630, 604, 76]] as V3[]).map(seen);
  kit.both('reflector', bowl(inner, 12, 5, 4));
  kit.both('headlamp', lathe([[0, 0], [6, 0], [7, 5], [5, 9], [0, 11]], seen([632, 621, 56]), [1, 0.1, 0.25], 16, 50));
  kit.add('drl', loft([-32, -16, 0, 16, 32].map((z): V3[] => { const x = 646 - Math.abs(z) * 0.24; return [[x, 612, z], [x + 5, 618, z], [x, 624, z], [x - 8, 618, z]]; }), { angle: 30 }));
  kit.panel(LAMP_GLASS, 'clear', { mirror: 'weld', levels: 2, offset: 1, seamWidth: 1.6 }, 'void');
  const edge = panel({ ...LAMP_GLASS, seam: [[...LAMP_EDGE.slice(0, 6), ...LAMP_EDGE.slice(6)].join(' ')] }, { mirror: 'weld', offset: 0.5, seamWidth: 3 });
  kit.add('seam', edge.seams!);
}

/** Headlight in the handlebar cowl. */
export function headlight(kit: Kit) {
  const edge = Object.keys(HEAD_EDGE);
  kit.panel(hollow(edge, HEAD_EDGE, ([x, y, z]) => [x - 44, 958 + (y - 958) * 0.8, z * 0.86], true), 'reflector', { mirror: 'weld', levels: 2 });
  // Wide bowl with the bulb and its cap
  kit.add('reflector', bowl([[384, 986, -66], [384, 986, 66], [394, 924, 46], [394, 924, -46]], 34, 11, 7));
  kit.add('headlamp', lathe([[0, 0], [13, 0], [15, 10], [12, 22], [0, 26]], [360, 954, 0], [1, -0.05, 0], 24, 50));
  kit.add('silver', lathe([[0, 27], [6, 26], [9, 22], [10, 22], [9.5, 27], [6, 30], [0, 31]], [362, 954, 0], [1, -0.05, 0], 24, 50));
  // Small wing chambers
  const wing = ([[352, 992, 72], [336, 994, 104], [362, 950, 82], [370, 950, 60]] as V3[]).map(seen);
  kit.both('drl', bowl(wing, 12, 4, 4));
  kit.panel(HEAD_GLASS, 'clear', { mirror: 'weld', offset: 1 });
  kit.add('seam', panel({ ...HEAD_GLASS, seam: [edge.join(' ')] }, { mirror: 'weld', offset: 0.5, seamWidth: 4 }).seams!);
  // Black vent under the glass
  kit.add('satin', loft([[-40, 0.8], [-24, 1], [24, 1], [40, 0.8]].map(([z, k]): V3[] => [[398, 902, z], [398 + 20 * k, 900, z], [398 + 22 * k, 908, z], [398, 912, z]]), { angle: 30 }));
}

/** Edge of the tail lamp, right half, from the top middle round to the bottom middle. */
const TAIL_EDGE: Record<string, V3> = { t0: [-790, 760, 0], P0: [-778, 757, 42], P1: [-737, 729, 85], P2: [-692, 698, 119], P3: [-716, 682, 108], P4: [-750, 667, 86], b1: [-770, 661, 46], b0: [-776, 660, 0] };

/** What shows through the clear cover: brake light, the reflector below it, and the chrome round the indicators. */
const TAIL_CORE = measured({
  out: [-1, 0, 0.3],
  v: {
    ...TAIL_EDGE,
    a1: [-774, 752, 34], a2: [-770, 716, 58], a0: [-782, 754, 0], c3: [-774, 706, 45], c0: [-780, 706, 0], d1: [-768, 684, 42], d0: [-768, 672, 0],
  },
  f: ['a0 a1 a2 c3 c0', '#1', 'c0 c3 d1 d0', '#2', 't0 P0 a1 a0', 'd1 P3 P4 b1', 'd0 d1 b1 b0', '#3', 'a1 P0 P1 P2 a2', 'a2 P2 P3 d1 c3'],
  c: [['a0 a1 a2 c3 d1 d0', 3], ['c0 c3', 3]],
  corner: 'a1 a2 c3 d1 P0 P2 P4',
});

const TAIL_GLASS = measured({
  out: [-1, 0, 0.3],
  v: { ...TAIL_EDGE, m0: [-804, 716, 0], m1: [-797, 716, 48], m2: [-760, 706, 88] },
  f: ['t0 P0 m1 m0', 'P0 P1 m2 m1', 'P1 P2 m2', 'P2 P3 P4 m2', 'm1 m2 P4 b1', 'm0 m1 b1 b0'],
  corner: 'P0 P2 P4',
});

export function tailLight(kit: Kit) {
  const { skins } = panel(TAIL_CORE, { mirror: 'weld', levels: 3 });
  kit.add('tail', skins[0]).add('brake', skins[1]).add('silver', skins[2]).add('signal', skins[3]);
  // Lines of the red optics
  const behind = { at: [0, 0, 0] as V3, right: [0, 0, 1] as V3, up: [0, 1, 0] as V3 };
  kit.add('tailCore', decal(skins[0], [716, 726, 736, 745].flatMap((y, i) => stroke([[-50 + i * 5, y], [0, y - 3], [50 - i * 5, y]], 2.4)), 0.8, behind));
  // Indicators at the outer ends
  kit.both('amber', lathe([[0, 0], [6, 0], [7, 8], [5, 13], [0, 15]], seen([-738, 698, 82]), [-0.9, 0, 0.5], 16, 50));
  kit.panel(TAIL_GLASS, 'clear', { mirror: 'weld', offset: 1.5 });
  kit.add('seam', panel({ ...TAIL_GLASS, seam: [Object.keys(TAIL_EDGE).join(' ')] }, { mirror: 'weld', offset: 1, seamWidth: 3 }).seams!);
  kit.both('satin', bolt(seen([-758, 650, 62]), [-1, -0.2, 0], 5, 3, false));
}
