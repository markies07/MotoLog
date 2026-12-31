import { Kit, bolt, decal, loft, stroke, type V3 } from '../moto3d/parts';
import { panel, type Cage } from '../moto3d/subd';
import { bowl } from '../pcx160/lights';
import { MASK, STRIP } from './bodywork';
import { measured, seen } from './photo';

const rim = ['L0', 'L1', 'L2', 'L3', 'L4', 'L5'];

/** Clear cover of one headlight, a little proud of the mask. */
const LENS: Cage = {
  out: [1, 0, 0.4],
  v: { ...Object.fromEntries(rim.map(n => [n, MASK.v[n]])), m1: [672, 726, 118], m2: [668, 700, 120] },
  f: ['L0 L1 m1 m2 L5', 'L1 L2 m1', 'L2 L3 m2 m1', 'L3 L4 L5 m2'],
  corner: rim.join(' '),
};

/** Dark hollow behind it. */
const HOUSING: Cage = {
  out: LENS.out,
  v: Object.fromEntries(rim.flatMap(n => { const [x, y, z] = MASK.v[n]; return [[n, [x, y, z]], [`${n}_`, [x - 62, 712 + (y - 712) * 0.86, 128 + (z - 128) * 0.9]]] as [string, V3][]; })),
  f: [...rim.map((n, i) => { const m = rim[(i + 1) % rim.length]; return `${n} ${m} ${m}_ ${n}_`; }), rim.map(n => `${n}_`).join(' ')],
  c: [[[...rim, rim[0]].map(n => `${n}_`).join(' '), 2]],
  corner: [...rim, ...rim.map(n => `${n}_`)].join(' '),
};

export function headlight(kit: Kit) {
  kit.panel(HOUSING, 'bezel', { mirror: 'copy', levels: 2 });
  kit.panel(STRIP, 'drl', { mirror: 'copy', lip: 6 });
  const outer: V3[] = [[622, 746, 198], [655, 730, 124], [650, 688, 124], [630, 698, 190]];
  const inner: V3[] = [[659, 727, 116], [689, 706, 58], [676, 690, 58], [654, 687, 116]];
  kit.both('reflector', bowl(outer, 26, 5, 4), bowl(inner, 24, 5, 3));
  kit.both('headlamp', bolt([630, 722, 160], [1, -0.2, 0.2], 6, 5, false), bolt([656, 706, 88], [1, -0.2, 0.2], 6, 5, false));
  // Light bar along the top of the unit, and the thin one below it
  const upper: V3[] = [[634, 747, 200], [660, 740, 140], [693, 709, 58]], lower: V3[] = [[624, 694, 200], [650, 678, 140], [683, 690, 58]];
  kit.both('drl', loft(upper.map(([x, y, z]): V3[] => [[x, y, z], [x + 4, y - 4, z], [x + 1, y - 10, z], [x - 8, y - 8, z], [x - 8, y, z]]), { angle: 30 }));
  kit.both('chrome', loft(lower.map(([x, y, z]): V3[] => [[x, y, z], [x + 4, y - 2, z], [x + 1, y - 6, z], [x - 5, y - 4, z]]), { angle: 20 }));
  kit.panel(LENS, 'lens', { mirror: 'copy', levels: 2, seamWidth: 1.6 }, 'void');
  frontSignals(kit);
}

/** Pointed indicator on a short stalk: reflector towards the front (`ahead` 1) or the back (-1). */
function indicator(kit: Kit, [x, y, z]: V3, length: number, ahead: 1 | -1) {
  const steps: [number, number, number][] = [[0, 9, 9], [6, 17, 12], [length * 0.55, 19, 12], [length * 0.86, 13, 9], [length, 4, 4]];
  // Half a flattened hexagon each for the housing and the lamp
  const half = (side: number, k: number) => steps.map(([d, w, h]): V3[] => [[x - side * 2, y + h * k, z + d], [x + side * w * 0.55, y + h * k, z + d], [x + side * w * k, y, z + d], [x + side * w * 0.55, y - h * k, z + d], [x - side * 2, y - h * k, z + d]]);
  kit.both('satin', loft(half(-ahead, 1), { angle: 28 }), loft([[-26, 7], [2, 9]].map(([d, r]): V3[] => [[x - r, y - r * 0.7, z + d], [x + r, y - r * 0.7, z + d], [x + r, y + r * 0.7, z + d], [x - r, y + r * 0.7, z + d]]), { angle: 30 }));
  kit.both('signal', loft(half(ahead, 0.97), { angle: 28 }));
}

const frontSignals = (kit: Kit) => indicator(kit, seen([468, 934, 254]), 72, 1);
export const rearSignals = (kit: Kit) => indicator(kit, [-900, 722, 100], 72, -1);

/** Tail lamp, right half: a narrow bar that opens into a wing on each side. Second skin: the brake light in the wings. */
const TAIL_LAMP: Cage = measured({
  out: [-1, 0, 0.2],
  v: {
    c0: [-929, 827, 0], c1: [-925, 804, 0], w0: [-927, 827, 46], w1: [-922, 803, 46], i0: [-906, 842, 80], im: [-908, 810, 86], i1: [-889, 772, 80],
    o0: [-868, 836, 129], om: [-875, 811, 134], o1: [-849, 758, 124],
  },
  f: ['c0 w0 w1 c1', 'w0 i0 im i1 w1', '#1', 'i0 o0 om im', 'im om o1 i1'],
  c: [['i0 im i1', 2], ['im om', 2.4]],
  corner: 'w0 w1 i0 i1 o0 om o1 im',
  seam: ['c0 w0 i0 o0 om o1 i1 w1 c1'],
});

/** Dark panel between the lamp and the underside of the tail, right half. */
const APRON: Cage = measured({
  out: [-1, -0.6, 0],
  v: { c1: [-924, 804, 0], w1: [-921, 803, 46], i1: [-888, 772, 80], o1: [-848, 757, 124], a0: [-880, 772, 0], a1: [-862, 764, 74], m0: [-912, 784, 0], m1: [-910, 784, 40] },
  f: ['c1 w1 m1 m0', 'm0 m1 a1 a0', 'w1 i1 a1 m1', 'i1 o1 a1'],
  corner: 'w1 i1 o1',
});

export function tailLight(kit: Kit) {
  const { skins, seams } = panel(TAIL_LAMP, { mirror: 'weld' });
  kit.add('tail', skins[0]).add('brake', skins[1]).add('seam', seams!);
  kit.panel(APRON, 'plastic', { mirror: 'weld' });
  // Bright lines inside: along the bar, then up and down into the wings
  const lines = ([[[-44, 815], [0, 815], [44, 815], [72, 826], [118, 829]], [[44, 814], [76, 794], [114, 782]]] as [number, number][][])
    .flatMap(line => [line, line.map(([z, y]): [number, number] => [-z, y])]).flatMap(line => stroke(line.map(([z, y]): [number, number] => [z, seen([-910, y, z])[1]]), 9));
  kit.add('tailCore', ...skins.map(g => decal(g, lines, 0.8, { at: [0, 0, 0], right: [0, 0, 1], up: [0, 1, 0] })));
}
