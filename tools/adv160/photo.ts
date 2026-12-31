import type { Cage, V3 } from '../moto3d/subd';

// The side view was measured on a photo with the wheels to scale. Whatever is nearer to the camera
// than the middle of the bike looks too big in it and lies too far from the point the camera looks at.
const CAMERA: V3 = [-45, 1542, 6800];

/** Where a point really is that shows up at x/y in the photo and lies z from the centre line. */
export const seen = ([x, y, z]: V3): V3 => {
  const k = 1 - Math.abs(z) / CAMERA[2];
  return [CAMERA[0] + (x - CAMERA[0]) * k, CAMERA[1] + (y - CAMERA[1]) * k, z];
};

/** A cage whose points were read off the photo. */
export const measured = (cage: Cage): Cage => ({ ...cage, v: Object.fromEntries(Object.entries(cage.v).map(([name, p]) => [name, seen(p)])) });
