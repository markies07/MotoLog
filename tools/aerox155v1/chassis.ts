import { GUARD_SHAPE } from '../aerox155v2/chassis';
import { Kit, bolt, decal, lathe, loft, stroke, tube, around, type V3 } from '../moto3d/parts';
import { panel, type Cage } from '../moto3d/subd';
import { measured, outline, seen } from './photo';

/** Heat shield of the first generation: steeper, and open at the back. */
const GUARD: Cage = measured({
  ...GUARD_SHAPE,
  v: {
    t0: [-900, 575, 186], t1: [-880, 580, 188], t2: [-842, 577, 196], t3: [-726, 524, 206], t4: [-620, 470, 216], t5: [-590, 456, 234], t6: [-566, 444, 240], t7: [-545, 408, 250], t8: [-501, 368, 254], t9: [-440, 292, 246], t10: [-440, 250, 234],
    r0: [-898, 560, 252], r1: [-856, 542, 274], r2: [-740, 474, 288], r3: [-630, 404, 292], r4: [-550, 346, 290], r5: [-474, 272, 272],
    b0: [-874, 492, 266], b1: [-800, 424, 288], b2: [-700, 340, 294], b3: [-612, 274, 292], b4: [-520, 232, 280], b5: [-466, 212, 252],
    d1: [-784, 402, 268], d2: [-690, 316, 272], d3: [-604, 254, 270], d4: [-516, 220, 262],
  },
});

/** Silencer sections from the back to the front: x, y, half height, half width. */
const CORE: [number, number, number, number][] = [[-884, 528, 40, 30], [-860, 508, 48, 40], [-760, 440, 56, 46], [-640, 356, 58, 48], [-540, 290, 50, 44], [-470, 246, 28, 28]];

export function exhaust(kit: Kit) {
  const guard = panel(GUARD, { lip: 9 }).skins[0];
  kit.add('guard', guard);
  kit.add('satin', loft(CORE.map(([x, y, h, w]): V3[] => around(20, i => { const a = (i / 20) * Math.PI * 2, [px, py] = seen([x, y, 222]); return [px + Math.sin(a) * h * 0.5, py + Math.sin(a) * h, 220 + Math.cos(a) * w]; })), { angle: 50 }));
  // The opening through which the end of the silencer shows, and the pressed lines
  kit.add('seam', decal(guard, [outline([[-884, 562], [-868, 558], [-856, 516], [-872, 498]], 268)], 0.6), decal(guard, stroke(outline([[-816, 520], [-846, 462], [-700, 352]], 285), 1.8), 0.5));
  for (const [x, y, z] of [[-782, 479, 288], [-551, 418, 268], [-543, 324, 290]] as V3[]) { const [px, py] = seen([x, y, z]); kit.add('seam', lathe([[0, 0], [11, 0], [11, 3], [0, 3]], [px, py, z - 3], [0, 0.15, 1], 22, 20)).add('chrome', bolt([px, py, z - 1], [0, 0.15, 1], 7.5, 5, false)); }
  const out = seen([-886, 536, 214]), back: V3 = [-0.94, 0.34, 0.05];
  kit.add('satin', lathe([[14, -10], [19, -10], [19, 12], [14, 12], [14, -10]], out, back, 26, 30)).add('void', lathe([[0, 0], [14, 0], [14, 4], [0, 4]], out, back, 22, 30));
  kit.add('satin', tube([[-476, 246, 218], [-430, 210, 222], [-385, 184, 212], [-300, 172, 190], [-220, 178, 160], [-160, 198, 110], [-150, 262, 30]], [25, 21, 18, 16, 16, 16, 16], { sides: 18, steps: 44 }));
}
