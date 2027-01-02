import type { V3 } from '../moto3d/subd';
import { readings } from '../aerox155v2/photo';

/**
 * The side photo of the third generation was taken from close by and a little askew. Where the camera stood and how it was turned
 * follows from the parts that did not change since the second generation: wheels, seat, footrests and footboard.
 */
const CAMERA: V3 = [82, 665, 2866], TURN = 0.1841, TILT = -0.0931, ROLL = -0.0203, ZOOM = 2681.5, CENTRE = [632, 898];

export const { seen, measured, outline } = readings(([x, y, z]) => {
  const [cr, sr, ct, st, cy, sy] = [ROLL, TILT, TURN].flatMap(a => [Math.cos(a), Math.sin(a)]);
  // Ray through the point of the picture, turned back into the axes of the bike
  const px = (x - CENTRE[0]) / ZOOM, py = (y - CENTRE[1]) / ZOOM, u = px * cr + py * sr, v = py * cr - px * sr, w = v * st + ct;
  const dx = u * cy + w * sy, dy = v * ct - st, dz = w * cy - u * sy, t = (CAMERA[2] - Math.abs(z)) / dz;
  const along = CAMERA[0] + dx * t, height = CAMERA[1] + dy * t;
  // The handlebar and the nose still come out a few per cent too high
  return [along, height - Math.max(0, height - 263) * 0.04 * Math.min(1, Math.max(0, along / 350)), z];
});
