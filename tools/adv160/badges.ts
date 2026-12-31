import type * as THREE from 'three';
import { Kit, decal, stroke, type Frame, type V3 } from '../moto3d/parts';
import { word, type Outline } from '../pcx160/badges';
import { seen } from './photo';

/** The slanted model name, 136 mm long, as pen strokes. */
const NAME: Outline[] = (() => {
  const lines: [Outline, number][] = [
    // A, D, V
    [[[0, 0], [15, 21], [21, 21], [21, 0]], 4.2], [[[9, 7], [20, 7]], 3.4],
    [[[34, 21], [44, 21], [49, 16], [47, 4], [42, 0], [28, 0]], 4.2], [[[28, 0], [31, 13]], 4],
    [[[55, 21], [60, 0], [64, 0], [84, 24]], 4.4],
    // 160
    [[[82, 9], [86, 9.6], [84, 0]], 2.6], [[[104, 9.4], [94, 9.4], [91, 6], [91, 2], [94, 0], [101, 0], [103, 2.4], [101, 5], [92, 5]], 2.4],
    [[[112, 9.4], [120, 9.4], [122, 7], [121, 2], [118, 0], [110, 0], [108, 2], [109, 7], [112, 9.4]], 2.4],
  ];
  return lines.flatMap(([line, width]) => stroke(line.map(([x, y]): [number, number] => [(x + y * 0.12) * 1.08, y]), width));
})();

/** Emblems and lettering, each laid on the panel it belongs to. */
export function badges(kit: Kit, on: { tail: THREE.BufferGeometry; top: THREE.BufferGeometry; hood: THREE.BufferGeometry; screen: THREE.BufferGeometry }) {
  // Model name on both sides of the tail; it drops towards the front
  const [x0, y0] = seen([-436, 650, 236]), slope: V3 = [0.955, -0.296, 0], up: V3 = [0.296, 0.955, 0], length = 136;
  const sides: [THREE.BufferGeometry, Frame][] = [
    [on.tail, { at: [x0, y0, 0], right: slope, up }],
    [on.tail, { at: [x0 + slope[0] * length, y0 + slope[1] * length, 0], right: [-0.955, 0.296, 0], up }],
  ];
  for (const [panel, frame] of sides) kit.add('seam', decal(panel, NAME.map(o => o.map(([x, y]): [number, number] => [x + 0.6, y - 1.2])), 0.3, frame)).add('badge', decal(panel, NAME, 1, frame));
  // Maker's name over the tail lamp and at the foot of the windscreen
  kit.add('white', decal(on.top, word('HONDA', 72, 9), 0.7, { at: [-900, 848, 0], right: [0, 0, 1], up: [0.8, 0.6, 0] }));
  kit.add('white', decal(on.screen, word('HONDA', 52, 6.5), 0.7, { at: [690, 846, 0], right: [0, 0, -1], up: [-0.6, 0.8, 0] }));
  // Recessed panel and its ribs on the hood behind the windscreen
  const front: Frame = { at: [540, 990, 0], right: [0, 0, -1], up: [-0.72, 0.69, 0] };
  kit.add('satin', decal(on.hood, [[[-34, 62], [34, 62], [62, 22], [40, -70], [22, -96], [-22, -96], [-40, -70], [-62, 22]]], 1.2, front));
  kit.add('seam', decal(on.hood, [...stroke([[-34, 62], [34, 62], [62, 22], [40, -70], [22, -96], [-22, -96], [-40, -70], [-62, 22], [-34, 62]], 3), ...stroke([[-62, 22], [-24, 2], [-24, -40], [-40, -70]], 2.4), ...stroke([[62, 22], [24, 2], [24, -40], [40, -70]], 2.4), ...stroke([[-24, 2], [24, 2]], 2.4)], 2, front));
}
