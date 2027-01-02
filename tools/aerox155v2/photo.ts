import type { Cage, V3 } from '../moto3d/subd';

/** Ways to take points off a photo, given where a point really is that shows up at x/y and lies z from the centre line. */
export const readings = (seen: (p: V3) => V3) => ({
  seen,
  /** A cage whose points were read off the photo. */
  measured: (cage: Cage): Cage => ({ ...cage, v: Object.fromEntries(Object.entries(cage.v).map(([name, p]) => [name, seen(p)])) }),
  /** Points of an outline read off the photo, as they are at depth z. */
  outline: (points: [number, number][], z: number) => points.map(([x, y]) => seen([x, y, z]).slice(0, 2) as [number, number]),
});

/** Reads points off a photo taken square from the side: the camera stood at [x, y, distance], and whatever is nearer to it than the middle of the bike looks too big. */
export const photo = (camera: V3) => readings(([x, y, z]) => {
  const k = 1 - Math.abs(z) / camera[2];
  return [camera[0] + (x - camera[0]) * k, camera[1] + (y - camera[1]) * k, z];
});

export const { seen, measured, outline } = photo([298, 720, 6000]);
