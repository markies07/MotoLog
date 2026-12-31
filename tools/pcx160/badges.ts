import type * as THREE from 'three';
import { Kit, decal, plate, stroke, type Frame, type V3 } from '../moto3d/parts';

export type Outline = [number, number][];

const rect = (x0: number, y0: number, x1: number, y1: number): Outline => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** Quarter-by-quarter slices of a ring, so that letters with a hole need no cut-outs. */
const bow = (cx: number, cy: number, rx: number, ry: number, ix: number, iy: number, from: number, to: number, steps: number): Outline[] =>
  Array.from({ length: steps }, (_, i) => {
    const [a, b] = [i, i + 1].map(k => ((from + ((to - from) * k) / steps) * Math.PI) / 180);
    return [[cx + Math.cos(a) * ix, cy + Math.sin(a) * iy], [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry], [cx + Math.cos(b) * rx, cy + Math.sin(b) * ry], [cx + Math.cos(b) * ix, cy + Math.sin(b) * iy]];
  });

// The maker's wide slab lettering in a cell 10 units high: outlines and width
const LETTERS: Record<string, [Outline[], number]> = {
  H: [[rect(2, 0, 6, 10), rect(11, 0, 15, 10), rect(0, 0, 7.8, 1.8), rect(0, 8.2, 7.8, 10), rect(9.2, 0, 17, 1.8), rect(9.2, 8.2, 17, 10), rect(6, 4.1, 11, 6)], 17],
  O: [bow(7.6, 5, 7.6, 5.2, 3.6, 3.7, 0, 360, 20), 15.2],
  N: [[rect(1.9, 0, 4.2, 9), rect(0, 0, 6.2, 1.7), [[0, 10], [0, 8.3], [3.4, 8.3], [11.2, 0], [14.6, 0], [14.6, 2.2], [7, 10]], rect(12.3, 1.8, 14.6, 10), rect(10.4, 8.3, 16.6, 10)], 16.6],
  D: [[rect(1.9, 0, 5.9, 10), rect(0, 0, 7.4, 1.8), rect(0, 8.2, 7.4, 10), ...bow(7.2, 5, 8, 5, 3.6, 3.2, -90, 90, 10)], 15.2],
  A: [[[[1.9, 1.6], [4.3, 1.6], [9.6, 10], [7.2, 10]], [[7.2, 10], [10.6, 10], [15.6, 1.6], [10.8, 1.6]], rect(4.6, 2.9, 11.6, 4.5), rect(0, 0, 6.2, 1.7), rect(9.2, 0, 17.2, 1.7)], 17.2],
};

/** A word set to an exact width and height, centred on the origin. */
export function word(text: string, width: number, height: number): Outline[] {
  const gap = 1.3, total = [...text].reduce((w, c) => w + LETTERS[c][1] + gap, -gap), kx = width / total, ky = height / 10;
  let x = -total / 2;
  return [...text].flatMap(c => {
    const [parts, w] = LETTERS[c], at = x;
    x += w + gap;
    return parts.map(o => o.map(([px, py]): [number, number] => [(at + px) * kx, (py - 5) * ky]));
  });
}

/** The slanted model name on the tail, 212 mm long, as pen strokes. */
const NAME: Outline[] = (() => {
  const lines: [Outline, number][] = [
    // P with its long tail, C, X
    [[[-12, 11], [-2, 15.5], [34, 15.5], [39, 13], [36, 8], [30, 6.5], [13, 6.5]], 4.2], [[[17, 13.5], [12, 4], [2, -9]], 4.4],
    [[[80, 15.5], [57, 15.5], [50, 12.5], [46, 4], [50, 1.5], [74, 1.5]], 4.2],
    [[[84, 15.5], [92, 15.5], [108, 1.5], [118, 1.5]], 4.4], [[[125, 15.5], [116, 15.5], [92, 1.5], [83, 1.5]], 3.6],
    // 160
    [[[131, 9], [135, 9.6], [135, 1]], 2.6],
    [[[155, 9], [144, 9], [141, 6], [141, 2], [144, 1], [152, 1], [154, 3], [152, 5.4], [142, 5]], 2.4],
    [[[163, 9], [173, 9], [175, 7], [175, 3], [173, 1], [163, 1], [161, 3], [161, 7], [163, 9]], 2.4],
  ];
  return lines.flatMap(([line, width]) => stroke(line.map(([x, y]): [number, number] => [(x + y * 0.55 + 12) * 1.14, y]), width));
})();

/** Emblems and lettering, each laid on the panel it belongs to. */
export function badges(kit: Kit, on: { screen: THREE.BufferGeometry; cowl: THREE.BufferGeometry; tail: THREE.BufferGeometry }) {
  // Maker's name on the windscreen and under the tail lamp
  kit.add('white', decal(on.screen, word('HONDA', 80, 9.8), 0.7, { at: [690, 820, 0], right: [0, 0, -1], up: [0, 1, 0] }));
  kit.add('white', decal(on.cowl, word('HONDA', 62, 5.6), 0.7, { at: [-880, 717, 0], right: [0, 0, 1], up: [0, 1, 0] }));
  // Model name on both sides of the tail; it drops towards the front
  const x = [-672, -460], y = [745, 713], slope: V3 = [0.989, -0.15, 0], up: V3 = [0.15, 0.989, 0];
  const sides: [THREE.BufferGeometry, Frame][] = [[on.tail, { at: [x[0], y[0], 0], right: slope, up }], [on.tail, { at: [x[1], y[1], 0], right: [-slope[0], -slope[1], 0], up }]];
  for (const [panel, frame] of sides) kit.add('seam', decal(panel, NAME.map(o => o.map(([x, y]): [number, number] => [x + 0.5, y - 1.1])), 0.3, frame)).add('badge', decal(panel, NAME, 1, frame));
}

/** Lettering on the engine side: the maker's name on the belt case and the blue engine badge. */
export function engineBadges(kit: Kit) {
  const flat = (outline: Outline[], z: number, at: V3, tilt: number) => {
    const c = Math.cos(tilt), n = Math.sin(tilt);
    // Seen from the left, so x runs backwards
    return outline.map(o => ({ o: o.map(([x, y]): [number, number] => [at[0] - (x * c - y * n), at[1] + x * n + y * c]), z }));
  };
  const lay = (mat: 'guard' | 'white' | 'blue', list: ReturnType<typeof flat>, depth: number) => kit.add(mat, ...list.map(({ o, z }) => plate(o, z - depth, z)));
  lay('guard', flat(word('HONDA', 82, 12), -264, [-360, 278, 0], -0.17), 1);
  lay('blue', flat([[[-34, -8], [30, -8], [36, 8], [-28, 8]]], -258, [-640, 456, 0], 0.2), 1);
  lay('white', flat([...stroke([[-24, 0], [-14, 0], [-14, 3], [-18, 5], [-24, 3], [-24, -3], [-20, -5], [-14, -4]], 2.4), ...stroke([[2, 4], [-7, 5], [-8, 1], [0, -1], [-1, -5], [-10, -4]], 2.6), ...stroke([[5, -6], [7, 5], [16, 5], [16, 0], [7, -1]], 2.8), ...stroke([[20, 0], [30, 0]], 2), ...stroke([[25, 5], [25, -5]], 2)], -259, [-640, 456, 0], 0.2), 0.6);
}
