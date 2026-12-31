import type { Cage, V3 } from '../moto3d/subd';

// Same idea as in ../adv160/photo.ts: where the camera of the side photo stood.
const CAMERA: V3 = [0, 840, 5500];

/** Where a point really is that shows up at x/y in the photo and lies z from the centre line. */
export const seen = ([x, y, z]: V3): V3 => {
  const k = 1 - Math.abs(z) / CAMERA[2];
  return [CAMERA[0] + (x - CAMERA[0]) * k, CAMERA[1] + (y - CAMERA[1]) * k, z];
};

/** A cage whose points were read off the photo. */
export const measured = (cage: Cage): Cage => ({ ...cage, v: Object.fromEntries(Object.entries(cage.v).map(([name, p]) => [name, seen(p)])) });

/** Points of an outline read off the photo, as they are at depth z. */
export const outline = (points: [number, number][], z: number) => points.map(([x, y]) => seen([x, y, z]).slice(0, 2) as [number, number]);
