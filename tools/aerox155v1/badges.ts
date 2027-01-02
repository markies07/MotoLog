import type * as THREE from 'three';
import { NAME, along, emblem, landing, lettering, traced } from '../aerox155v2/badges';
import { maker } from '../miosporty/badges';
import { Kit, around, decal, lathe, stroke, type V3 } from '../moto3d/parts';
import type { Outline } from '../pcx160/badges';
import { outline, seen } from './photo';

const area = (points: [number, number][], z: number): Outline => outline(points, z);

/** Thin slanted lines inside a dark patch. */
const hatch = (from: [number, number], step: [number, number], line: [number, number], count: number, z: number) => around(count, i => stroke(outline([[from[0] + step[0] * i, from[1] + step[1] * i], [from[0] + step[0] * i + line[0], from[1] + step[1] * i + line[1]]], z), 1.6)).flat();

/** Lettering, stripes and lines, each laid on the panel it belongs to. */
export function badges(kit: Kit, on: { cowl: THREE.BufferGeometry; cheek: THREE.BufferGeometry; tail: THREE.BufferGeometry; side: THREE.BufferGeometry; lower: THREE.BufferGeometry; centre: THREE.BufferGeometry; deck: THREE.BufferGeometry }) {
  for (const s of [1, -1]) {
    kit.add('badge', decal(on.cowl, maker(94, 19).map(o => o.map(([x, y]): [number, number] => [x + y * 0.1, y])), 0.8, along([378, 890, 204], 94, -0.36, s, seen)));
    kit.add('badge', decal(on.tail, lettering('AEROX', 158, 15, 4.8, 0.6, 5.5), 0.8, along([-592, 838, 170], 158, -0.42, s, seen)));
    kit.add('white', decal(on.side, lettering('155', 40, 9, 3.4), 0.8, along([-104, 574, 212], 40, -0.3, s, seen)));
  }
  // Small print down the edge of the dark panel on the nose
  kit.add('white', decal(on.centre, lettering('VVA', 26, 8, 2.2, 0.1), 0.8, { at: seen([508, 905, 92]), right: [0.83, -0.45, -0.33], up: [-0.29, 0.157, -0.944] }));
  // Bands on the fairing and the tail, each followed by a dark hatched patch
  kit.both('gold', decal(on.cheek, [area([[314, 628], [345, 634], [440, 536], [434, 486], [398, 504]], 226), area([[362, 638], [392, 650], [468, 578], [456, 536]], 228)], 0.6));
  kit.both('seam', decal(on.cheek, [area([[402, 650], [438, 660], [572, 620], [556, 602], [494, 577]], 230)], 0.6));
  kit.both('bracket', decal(on.cheek, hatch([424, 652], [14, -4.4], [34, -34], 9, 230), 1.2));
  kit.both('gold', decal(on.tail, [area([[-564, 816], [-520, 798], [-438, 716], [-480, 722]], 190), area([[-502, 796], [-458, 776], [-376, 702], [-424, 714]], 200)], 0.6));
  kit.both('seam', decal(on.tail, [area([[-428, 764], [-402, 752], [-300, 690], [-248, 664], [-378, 702]], 205)], 0.6));
  kit.both('bracket', decal(on.tail, hatch([-408, 752], [17, -8], [40, -40], 7, 205), 1.2));
  // The model name, large, down the whole side
  const k = 1.34, name = traced(NAME, [-322, 634, 205], -0.402).map(o => o.map(([x, y]): [number, number] => [x * k, y * k]));
  for (const s of [1, -1]) kit.add('decal', decal(on.side, name, 0.7, along([-352, 584, 215], 450 * k, -0.43, s, seen)));
  // Hollows and screws of the side
  kit.both('trim', decal(on.lower, [area([[176, 418], [276, 464], [300, 444], [310, 354]], 205)], 0.5));
  kit.both('seam', decal(on.lower, stroke(outline([[176, 418], [276, 464], [300, 444], [310, 354], [176, 418]], 205), 2.4), 0.8));
  kit.both('satin', decal(on.side, [area([[-246, 560], [-84, 484], [-64, 452], [-100, 410], [-186, 384], [-216, 420]], 222)], 0.6));
  kit.both('seam', decal(on.side, stroke(outline([[-246, 560], [-84, 484], [-64, 452], [-100, 410], [-186, 384]], 222), 2.4), 0.9));
  for (const [x, y, z] of [[-391, 660, 208], [281, 324, 205], [-65, 398, 222]] as V3[]) { const [px, py] = seen([x, y, z]); kit.both('seam', lathe([[0, 0], [8, 0], [8, 3], [0, 3]], [px, py, z - 1], [0, 0.1, 1], 18, 20)).both('chrome', lathe([[0, 3], [4, 3], [4, 5], [0, 5]], [px, py, z - 1], [0, 0.1, 1], 14, 30)); }
  // Emblems on the deck and on both fairings
  emblem(kit, landing(on.deck, [496, 1100, 0.5], [0, -1, 0]), [0.45, 0.89, 0], [-0.89, 0.45, 0], [0, 0, -1], 15);
  const [x, y, z] = landing(on.cheek, [...seen([523, 667, 231]).slice(0, 2), 400] as V3, [0, 0, -1]);
  for (const s of [1, -1]) emblem(kit, [x, y, z * s], [0, 0.1, s], [0, 1, -0.1 * s], [s, 0, 0], 20);
}
