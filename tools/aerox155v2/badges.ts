import type * as THREE from 'three';
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { Kit, around, decal, lathe, onPlane, plate, stroke, type Frame, type V3 } from '../moto3d/parts';
import { maker } from '../miosporty/badges';
import type { Outline } from '../pcx160/badges';
import { outline, seen } from './photo';

/** Wide slanted lower-case letters, 10 wide and 8 high, as pen strokes. */
const LETTERS: Record<string, Outline[]> = {
  a: [[[0, 0], [1.2, 6], [3, 8], [10, 8], [10, 0]], [[1, 3.4], [10, 3.4]]],
  e: [[[0.4, 4], [10, 4], [10, 6.6], [8.6, 8], [1.8, 8], [0, 6.4], [0, 1.6], [1.8, 0], [10, 0]]],
  r: [[[0, 0], [0, 6.2], [1.8, 8], [9, 8]]],
  o: [[[1.8, 0], [0, 1.8], [0, 6.2], [1.8, 8], [8.2, 8], [10, 6.2], [10, 1.8], [8.2, 0], [1.8, 0]]],
  x: [[[0, 0], [10, 8]], [[0, 8], [10, 0]]],
  A: [[[0, 0], [5, 8], [10, 8], [10, 0]], [[3, 2.6], [10, 2.6]]], E: [[[10, 8], [0, 8], [0, 0], [10, 0]], [[0, 4], [9, 4]]], R: [[[0, 0], [0, 8], [9, 8], [10, 7], [10, 4.4], [9, 3.6], [0, 3.6]], [[5, 3.6], [10, 0]]],
  O: [[[1.4, 0], [0, 1.4], [0, 6.6], [1.4, 8], [8.6, 8], [10, 6.6], [10, 1.4], [8.6, 0], [1.4, 0]]], X: [[[0, 0], [10, 8]], [[0, 8], [10, 0]]],
  S: [[[10, 8], [0, 8], [0, 4], [10, 4], [10, 0], [0, 0]]], P: [[[0, 0], [0, 8], [10, 8], [10, 3.4], [0, 3.4]]], N: [[[0, 0], [0, 8], [10, 0], [10, 8]]], V: [[[0, 8], [4, 0], [10, 8]]],
  1: [[[2.4, 8], [6, 8], [6, 0]]], 5: [[[10, 8], [0, 8], [0, 4.4], [9, 4.4], [10, 3.4], [10, 1], [9, 0], [0, 0]]],
};
/** A word of the given length and height, leaning forward by `slant`, drawn with a pen `pen` wide. */
export const lettering = (text: string, length: number, height: number, pen: number, slant = 0.35, gap = 3): Outline[] => {
  const kx = length / (text.length * 10 + (text.length - 1) * gap), ky = height / 8;
  return [...text].flatMap((c, i) => LETTERS[c].flatMap(line => stroke(line.map(([x, y]): [number, number] => [(x + i * (10 + gap)) * kx + y * ky * slant, y * ky]), pen)));
};

/** A frame on the side of the bike that reads forwards on the right (1) and on the left (-1): x/y where the text starts on the right side, z, its length and slope. */
export const along = (at: V3, length: number, slope: number, side: number, where = seen): Frame => {
  const [x, y] = where(at), c = Math.cos(Math.atan(slope)), n = Math.sin(Math.atan(slope));
  return side > 0 ? { at: [x, y, 0], right: [c, n, 0], up: [-n, c, 0] } : { at: [x + c * length, y + n * length, 0], right: [-c, -n, 0], up: [-n, c, 0] };
};

/** Where a line from `from` first meets a panel; for parts that have to sit on its surface. */
export function landing(surface: THREE.BufferGeometry, from: V3, towards: V3): V3 {
  const mesh = new Mesh(surface, new MeshBasicMaterial({ side: DoubleSide }));
  return new Raycaster(new Vector3(...from).divideScalar(1000), new Vector3(...towards).normalize()).intersectObject(mesh)[0].point.multiplyScalar(1000).toArray() as V3;
}

/** One of the three tuning forks of the emblem, 11 long. */
export const FORK: Outline = [[-1, -4], [1, -4], [1, 3.4], [3.4, 5.6], [3.4, 10.6], [1.7, 11.2], [1.7, 6.6], [-1.7, 6.6], [-1.7, 11.2], [-3.4, 10.6], [-3.4, 5.6], [-1, 3.4]];

/** Round emblem with the three crossed tuning forks. */
export function emblem(kit: Kit, at: V3, face: V3, up: V3, right: V3, r = 17) {
  const flat = (g: THREE.BufferGeometry, lift: number) => onPlane(g, at.map((c, i) => c + face[i] * lift) as V3, right, up), k = r / 15;
  kit.add('chrome', lathe([[0, -8], [15 * k, -8], [15 * k, 2], [13 * k, 4], [11.5 * k, 4], [11.5 * k, 2.5], [0, 2.5]], at, face, 32, 30));
  kit.add('seam', lathe([[0, 2.6], [11.4 * k, 2.6], [11.4 * k, 2.8], [0, 2.8]], at, face, 28, 30));
  kit.add('white', ...around(3, i => flat(plate(FORK.map(([x, y]) => [x * k, y * k]), 0, 0.8).rotateZ((i * Math.PI * 2) / 3), 2.8)));
}

/** The model name as it sits on the strip, traced from the side photo; letters with a hole are cut into pieces. */
export const NAME: Outline[] = [
  [[-317, 671], [-284, 655], [-252, 656.5], [-243, 652], [-262, 644], [-234, 630], [-201, 642], [-262, 665], [-283, 672], [-303, 673]],
  [[-213, 630], [-181, 620], [-175, 621.5], [-160, 617], [-153, 612], [-120, 605], [-175, 632], [-190, 637], [-207, 635]], [[-213, 630], [-214, 621], [-185, 612], [-172, 615], [-181, 620]],
  [[-185, 612], [-162, 603], [-148, 599.5], [-131, 600], [-120, 605], [-153, 612], [-157, 611], [-172, 615]], [[-214, 621], [-146, 587.5], [-146, 591], [-160, 595], [-182, 606], [-185, 612]],
  [[-146, 591], [-122, 575], [-95, 582], [-82, 583], [-78, 579], [-88, 575], [-73, 567], [-63, 566], [-45, 573], [-100, 598], [-108, 599]],
  [[-57, 564], [-30, 550], [-24, 553], [-12, 553.5], [4, 544], [38, 531], [50, 533], [-30, 568], [-53, 567.5]], [[-57, 564], [-58, 556], [-53, 547], [-26, 538], [-30, 546], [-30, 550]],
  [[-53, 547], [-5, 522], [0, 521], [10, 523], [38, 531], [4, 544], [2, 540], [-15, 535], [-26, 538]],
  [[38, 531], [48, 527], [53, 520], [50, 515], [15, 514], [36, 502], [58, 503], [62, 494], [92, 482], [80, 500], [100, 498], [94, 510], [80, 511], [75, 521], [50, 533]],
];
/** Outlines read off the right side at depth z, in the frame that `along` makes for a text with the same start, length and slope. */
export const traced = (outlines: Outline[], [x, y, z]: V3, slope: number, read = outline, where = seen): Outline[] => {
  const [ox, oy] = where([x, y, z]), c = Math.cos(Math.atan(slope)), n = Math.sin(Math.atan(slope));
  return outlines.map(o => read(o, z).map(([px, py]): [number, number] => [(px - ox) * c + (py - oy) * n, (py - oy) * c - (px - ox) * n]));
};

/** Edge of the raised panel along the frame, the joint behind it and its screw. */
export function railLines(kit: Kit, rail: THREE.BufferGeometry) {
  kit.both('seam', decal(rail, [...stroke(outline([[-540, 772], [-480, 712], [-372, 636], [-232, 566], [-196, 538], [-128, 544]], 222), 2.6), ...stroke(outline([[-560, 780], [-520, 740], [-500, 690], [-440, 610]], 206), 1.6)], 0.5));
  const [x, y] = seen([-506, 738, 203]);
  kit.both('seam', lathe([[0, 0], [9, 0], [9, 3], [0, 3]], [x, y, 198], [0, 0.1, 1], 18, 20)).both('chrome', lathe([[0, 3], [4.5, 3], [4.5, 5.5], [0, 5.5]], [x, y, 198], [0, 0.1, 1], 14, 30));
}

const slash = (points: [number, number][], z: number): Outline => outline(points, z);

/** Lettering and stripes, each laid on the panel it belongs to. */
export function badges(kit: Kit, on: { cowl: THREE.BufferGeometry; strip: THREE.BufferGeometry; tail: THREE.BufferGeometry; cheek: THREE.BufferGeometry; slot: THREE.BufferGeometry; rail: THREE.BufferGeometry }) {
  for (const side of [1, -1]) {
    kit.add('decal', decal(on.cowl, maker(104, 21).map(o => o.map(([x, y]): [number, number] => [x + y * 0.1, y])), 0.8, along([372, 878, 204], 104, -0.36, side)));
    // Model name down the strip
    kit.add('badge', decal(on.strip, traced(NAME, [-322, 634, 205], -0.402), 0.8, along([-322, 634, 205], 450, -0.402, side)));
    kit.add('decal', decal(on.tail, lettering('155', 66, 11, 4), 1.2, along([-596, 859, 160], 66, -0.13, side)));
  }
  // Black wedge behind the "155", then the two slashes on the tail, the strip and the fairing
  kit.both('seam', decal(on.tail, [slash([[-620, 862], [-590, 870], [-470, 846], [-424, 808], [-440, 806], [-500, 828]], 160)], 0.6));
  kit.both('bracket', decal(on.tail, [slash([[-463, 792], [-440, 794], [-404, 746], [-424, 754]], 196), slash([[-428, 784], [-404, 778], [-352, 722], [-386, 734]], 198)], 0.8));
  kit.both('trim', decal(on.strip, [slash([[96, 508], [122, 500], [192, 424], [162, 436]], 196), slash([[140, 490], [176, 474], [246, 402], [206, 418]], 200)], 0.8));
  kit.both('bracket', decal(on.cheek, [slash([[432, 658], [446, 652], [490, 598], [478, 596]], 230), slash([[450, 662], [482, 660], [540, 594], [506, 596]], 230)], 0.8));
  kit.both('seam', decal(on.cheek, [slash([[518, 658], [584, 654], [550, 624]], 225)], 0.8));
  railLines(kit, on.rail);
  // Painted stripe inside the air slot
  kit.both('paint', decal(on.slot, [slash([[362, 674], [404, 676], [384, 640], [322, 552], [300, 536], [296, 556]], 200)], 1.2));
  const face: V3 = [0.6, 0.8, 0];
  emblem(kit, [486, 924, 0], face, [-0.8, 0.6, 0], [0, 0, -1]);
}
