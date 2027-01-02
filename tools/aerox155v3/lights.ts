import { Kit } from '../moto3d/parts';
import { lampUnit, tailLight as rear } from '../aerox155v2/lights';
import { LAMP, TAIL_LAMP } from './bodywork';
import { measured, seen } from './photo';

/** Light strip: wide above the inner lamp, then bending up to the outer corner. */
const STRIP = measured({
  out: [1, 0.3, 0.6],
  v: { a0: [607, 854, 161], a1: [642, 830, 126], a2: [664, 804, 89], a3: [712, 760, 40], a4: [737, 731, 15], b4: [737, 722, 18], b3: [710, 742, 50], b2: [668, 782, 100], b1: [644, 810, 134], b0: [618, 838, 160] },
  f: ['a0 a1 b1 b0', 'a1 a2 b2 b1', 'a2 a3 b3 b2', 'a3 a4 b4 b3'],
  corner: 'a0 b0 a2 b2 a4 b4',
});

export function headlight(kit: Kit) {
  lampUnit(kit, LAMP, seen, [[[690, 744, 104], [716, 736, 62], [718, 716, 66], [698, 722, 108]]]);
  kit.panel(STRIP, 'drl', { mirror: 'copy', levels: 2, lip: 4 });
}

export const tailLight = (kit: Kit) => rear(kit, TAIL_LAMP, [[[0, 872], [34, 872], [56, 884]], [[0, 858], [58, 862]], [[0, 846], [56, 850]]]);
