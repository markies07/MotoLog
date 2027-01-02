import { Kit, loft, type V3 } from '../moto3d/parts';
import { lampUnit, tailLight as rear } from '../aerox155v2/lights';
import { LAMP } from './bodywork';
import { measured, seen } from './photo';

/** Light guide along the wing: wide at the outer end, thin towards the nose. */
const GUIDE = measured({
  out: [1, 0.3, 0.6],
  v: { a0: [568, 827, 166], a1: [605, 810, 137], a2: [650, 776, 97], a3: [689, 741, 50], a4: [706, 718, 18], b4: [702, 712, 20], b3: [684, 732, 54], b2: [645, 762, 101], b1: [610, 786, 130], b0: [590, 792, 152] },
  f: ['a0 a1 b1 b0', 'a1 a2 b2 b1', 'a2 a3 b3 b2', 'a3 a4 b4 b3'],
  corner: 'a0 b0 a4 b4',
});

export function headlight(kit: Kit) {
  lampUnit(kit, LAMP, seen, [[[596, 780, 144], [640, 758, 92], [664, 722, 98], [612, 768, 134]], [[646, 754, 86], [702, 712, 18], [702, 703, 18], [676, 708, 80]]]);
  kit.panel(GUIDE, 'drl', { mirror: 'copy', levels: 2, lip: 4 });
  // Position lamp above the fairing
  lampUnit(kit, { a: [588, 726, 205], b: [622, 745, 174], c: [683, 696, 140], d: [634, 710, 175] }, seen, [[[592, 727, 202], [622, 741, 176], [676, 698, 146], [634, 712, 176]]], 26);
}

/** Indicators in the lower corner of the fairing. */
export const signals = ([[566, 602, 197], [560, 608, 150], [470, 552, 158], [466, 541, 211]] as V3[]).map(seen);

/** Clear tail lamp with red optics, wider than it is high. */
const TAIL_LAMP = measured({
  out: [-1, 0, 0],
  v: { a0: [-773, 868, 0], a1: [-756, 877, 60], a2: [-732, 875, 68], b2: [-702, 836, 62], b1: [-728, 834, 54], b0: [-742, 828, 0], m0: [-762, 852, 0], m1: [-744, 859, 58] },
  f: ['a0 a1 m1 m0', 'm0 m1 b1 b0', 'a1 a2 b2 b1 m1'],
  c: [['a1 m1 b1', 2]],
  corner: 'a1 a2 b1 b2',
  seam: ['a0 a1 a2 b2 b1 b0'],
});

export function tailLight(kit: Kit) {
  rear(kit, TAIL_LAMP, [[[0, 849], [22, 852], [50, 856]], [[0, 840], [22, 843], [50, 847]]]);
  // Clear band along its top
  const at = (y0: number, y1: number, z: number, d: number): V3[] => [seen([-768 + d + z * 0.28, y1 + z * 0.15, z]), seen([-765 + d + z * 0.28, y0 + z * 0.12, z])];
  kit.both('reflector', loft([0, 20, 40, 58].map(z => [...at(858, 868, z, -6), ...at(858, 868, z, 4).reverse()]), { angle: 30 }));
}
