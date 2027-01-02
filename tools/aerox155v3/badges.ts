import type * as THREE from 'three';
import { along, emblem, landing, lettering } from '../aerox155v2/badges';
import { maker } from '../miosporty/badges';
import { Kit, around, decal, lathe, stroke, type V3 } from '../moto3d/parts';
import type { Outline } from '../pcx160/badges';
import { outline, seen } from './photo';

type On = Record<'cowl' | 'cheek' | 'nose' | 'tail' | 'strip' | 'side' | 'rail' | 'floor' | 'centre', THREE.BufferGeometry>;
const slanted = (letters: Outline[], by: number): Outline[] => letters.map(o => o.map(([x, y]): [number, number] => [x + y * by, y]));
const sides = [1, -1];

/** Lines and lettering of every version. */
export function badges(kit: Kit, on: On) {
  // Narrow blade on the nose and the line along the tail
  const top = { at: [0, 0, 0] as V3, right: [1, 0, 0] as V3, up: [0, 0, -1] as V3 };
  kit.both('bracket', decal(on.nose, [[[372, -116], [392, -134], [470, -116], [588, -70], [480, -98]]], 0.7, top));
  kit.both('bracket', decal(on.tail, [outline([[-770, 931], [-660, 914], [-545, 876], [-486, 858], [-500, 850], [-600, 880], [-690, 909]], 130)], 0.6));
  for (const s of sides) kit.add('white', decal(on.tail, lettering('155', 44, 7, 2.6), 1, along([-622, 866, 150], 44, -0.34, s, seen)));
  emblem(kit, landing(on.centre, [505, 1100, 0.5], [0, -1, 0]), [0.42, 0.91, 0], [-0.91, 0.42, 0], [0, 0, -1], 15);
  // Three-cornered vent under the seat, the joint behind it and the screw
  kit.both('seatRib', decal(on.rail, [outline([[-176, 616], [-158, 622], [-64, 556], [-98, 541], [-172, 524], [-194, 546]], 226)], 0.5));
  kit.both('seam', decal(on.rail, [...stroke(outline([[-176, 616], [-158, 622], [-64, 556], [-98, 541], [-172, 524], [-194, 546], [-176, 616]], 226), 3), ...stroke(outline([[-545, 784], [-500, 745], [-440, 664], [-350, 560]], 206), 1.6)], 0.9));
  const [x, y] = landing(on.rail, [...seen([-490, 747, 206]).slice(0, 2), 400] as V3, [0, 0, -1]), z = landing(on.rail, [x, y, 400], [0, 0, -1])[2];
  kit.both('seam', lathe([[0, 0], [11, 0], [11, 3], [0, 3]], [x, y, z - 1], [0, 0.1, 1], 20, 20)).both('satin', lathe([[0, 3], [6, 3], [6, 5], [0, 5]], [x, y, z - 1], [0, 0.1, 1], 16, 30));
  // Tread of the footboard, seen from above
  for (const s of sides) kit.add('seam', decal(on.floor, around(11, i => stroke([[-60 + i * 34, -214 * s], [-40 + i * 34, -234 * s]], 2.2)).flat(), 0.6, top), decal(on.floor, stroke([[-70, -209 * s], [320, -208 * s]], 2), 0.6, top));
}

/** Race Blue: white arrow on the cheek with the name on black inside it, and the maker on the cowl. */
export function chevron(kit: Kit, on: On) {
  kit.both('white', decal(on.cheek, [outline([[445, 706], [470, 712], [600, 690], [672, 640], [658, 634], [590, 678], [452, 696]], 224), outline([[672, 640], [658, 634], [556, 540], [505, 470], [520, 482], [585, 545]], 222)], 0.7));
  kit.both('gloss', decal(on.cheek, [outline([[454, 693], [588, 675], [652, 634], [556, 544], [528, 506], [552, 604], [530, 640], [505, 648]], 226)], 0.6));
  for (const s of sides) {
    kit.add('decal', decal(on.cheek, lettering('AEROX', 122, 15, 4.8, 0.9, 5.5), 1.3, along([520, 660, 228], 122, -0.2, s, seen)));
    kit.add('badge', decal(on.cowl, slanted(maker(96, 20), 0.1), 0.9, along([404, 872, 205], 96, -0.3, s, seen)));
  }
}

/** Glaze Blue and Yamaha Black: coloured wedge above the name, and the maker low on the cheek. */
export function wedge(kit: Kit, on: On) {
  kit.both('bracket', decal(on.cheek, [outline([[462, 706], [560, 706], [690, 668], [600, 682], [480, 692]], 224)], 0.7), decal(on.cheek, [outline([[408, 436], [524, 420], [516, 408], [404, 424]], 224)], 0.7));
  kit.both('seam', decal(on.cheek, [outline([[566, 704], [640, 690], [690, 670], [630, 680]], 222)], 0.9));
  for (const s of sides) {
    kit.add('decal', decal(on.cheek, lettering('AEROX', 190, 24, 7.4, 0.8, 5.5), 1, along([494, 668, 230], 190, -0.3, s, seen)));
    kit.add('badge', decal(on.cheek, slanted(maker(84, 20), 0.1), 1, along([406, 398, 224], 84, -0.1, s, seen)));
  }
}

/** Special edition: name between red stripes, and red along the seat. */
export function stripes(kit: Kit, on: On) {
  kit.both('bracket', decal(on.cheek, [outline([[520, 696], [566, 686], [566, 674], [520, 688]], 228), outline([[640, 668], [740, 634], [724, 628], [640, 656]], 210), ...around(6, i => outline([[458 + i * 10, 710 - i * 2.2], [464 + i * 10, 709 - i * 2.2], [472 + i * 10, 695 - i * 2.2], [466 + i * 10, 696 - i * 2.2]], 222))], 0.7));
  kit.both('bracket', decal(on.strip, [outline([[-130, 634], [-96, 626], [30, 566], [10, 562], [-46, 578]], 206)], 0.7));
  kit.both('bracket', decal(on.side, [outline([[64, 541], [94, 540], [210, 486], [226, 470], [150, 482], [72, 516]], 212)], 0.7));
  for (const s of sides) {
    kit.add('decal', decal(on.cheek, lettering('AEROX', 150, 18, 5.6, 0.8, 5.5), 1, along([556, 692, 228], 150, -0.3, s, seen)));
    kit.add('silver', decal(on.cheek, lettering('SP', 62, 17, 6, 0.6), 1, along([566, 660, 230], 62, -0.24, s, seen)));
    kit.add('badge', decal(on.cheek, slanted(maker(84, 20), 0.1), 1, along([420, 424, 224], 84, -0.16, s, seen)));
  }
}
