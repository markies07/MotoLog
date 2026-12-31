import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Builder, joinGeometries, mirrored, panel, type Cage, type PanelOptions, type V3 } from './subd';
import type { Mat } from '../../src/components/moto3d/real/materials';

// Small modelling toolkit for everything that is not bodywork. All sizes are in millimetres.

/** Collects geometry by material, so a whole assembly ends up as one mesh per material. */
export class Kit {
  private lists = new Map<Mat, THREE.BufferGeometry[]>();

  add(mat: Mat, ...parts: THREE.BufferGeometry[]) {
    this.lists.set(mat, [...(this.lists.get(mat) ?? []), ...parts]);
    return this;
  }

  /** Adds the parts and their mirror images on the left side. */
  both(mat: Mat, ...parts: THREE.BufferGeometry[]) {
    return this.add(mat, ...parts, ...parts.map(mirrored));
  }

  /** Adds a bodywork panel: one material per skin, plus its seam lines. */
  panel(cage: Cage, mats: Mat | Mat[], options?: PanelOptions, seam: Mat = 'seam') {
    const { skins, seams } = panel(cage, options);
    skins.forEach((g, i) => this.add(typeof mats === 'string' ? mats : mats[i], g));
    if (seams) this.add(seam, seams);
    return this;
  }

  /** Takes over everything from another kit: moved by some millimetres, with some materials swapped for others. */
  borrow(from: Kit, [x, y, z]: V3 = [0, 0, 0], swap: Partial<Record<Mat, Mat>> = {}) {
    for (const [mat, list] of from.lists) this.add(swap[mat] ?? mat, ...list.map(g => g.translate(x / 1000, y / 1000, z / 1000)));
    return this;
  }

  /** One geometry per material. */
  finish(): [Mat, THREE.BufferGeometry][] {
    return [...this.lists].map(([mat, list]) => [mat, joinGeometries(list)]);
  }
}

const vec = (p: V3) => new THREE.Vector3(...p);

/** Normals that are smooth below the given angle and sharp above it, then millimetres to metres. */
function finish(g: THREE.BufferGeometry, angle = 40) {
  // Order matters: toCreasedNormals joins points closer than 0.01 units, which would be a centimetre in metres
  const out = toCreasedNormals(g, (angle * Math.PI) / 180);
  if (out !== g) g.dispose();
  return out.scale(0.001, 0.001, 0.001);
}

/** Turns a profile of [radius, distance along the axis] pairs round an axis. `from`/`to` in turns make a partial ring. */
export function lathe(profile: [number, number][], at: V3, axis: V3, sides = 32, angle = 40, from = 0, to = 1) {
  const g = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(Math.max(r, 0.01), h)), sides, from * Math.PI * 2, (to - from) * Math.PI * 2);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec(axis).normalize()));
  g.translate(...at);
  return finish(g, angle);
}

/** Straight round bar between two points; the ends can have different radii. */
export function rod(a: V3, b: V3, r: number, r2 = r, sides = 16, bevel = 0) {
  const len = vec(b).distanceTo(vec(a));
  const profile: [number, number][] = bevel
    ? [[0, 0], [r - bevel, 0], [r, bevel], [r2, len - bevel], [r2 - bevel, len], [0, len]]
    : [[0, 0], [r, 0], [r2, len], [0, len]];
  return lathe(profile, a, [b[0] - a[0], b[1] - a[1], b[2] - a[2]], sides);
}

/** Round bar bent through a list of points. A list of radii is spread evenly along it. */
export function tube(points: V3[], radius: number | number[], { sides = 10, steps = points.length * 6, closed = false }: { sides?: number; steps?: number; closed?: boolean } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(vec), closed, 'centripetal');
  const frames = curve.computeFrenetFrames(steps, closed);
  const radii = typeof radius === 'number' ? [radius, radius] : radius;
  const rings: V3[][] = [];
  for (let i = 0; i <= steps; i++) {
    const p = curve.getPointAt(i / steps), t = (i / steps) * (radii.length - 1), k = Math.min(Math.floor(t), radii.length - 2);
    const r = radii[k] + (radii[k + 1] - radii[k]) * (t - k);
    const ring: V3[] = [];
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2, n = frames.normals[i], b = frames.binormals[i], c = Math.cos(a) * r, s = Math.sin(a) * r;
      ring.push([p.x + n.x * c + b.x * s, p.y + n.y * c + b.y * s, p.z + n.z * c + b.z * s]);
    }
    rings.push(ring);
  }
  return loft(rings, { caps: !closed });
}

/** Skin over a row of rings that all have the same number of points. */
export function loft(rings: V3[][], { caps = true, open = false, angle = 40 }: { caps?: boolean; open?: boolean; angle?: number } = {}) {
  const n = rings[0].length, position: number[] = rings.flat(2), index: number[] = [];
  for (let i = 1; i < rings.length; i++) for (let j = 0; j < (open ? n - 1 : n); j++) {
    const a = (i - 1) * n + j, b = (i - 1) * n + ((j + 1) % n), c = i * n + ((j + 1) % n), d = i * n + j;
    index.push(a, b, c, a, c, d);
  }
  if (caps && !open) for (const [row, flip] of [[0, true], [rings.length - 1, false]] as const) {
    const ring = rings[row], at = position.length / 3;
    const mid = ring.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0]);
    position.push(...mid);
    for (let j = 0; j < n; j++) {
      const a = row * n + j, b = row * n + ((j + 1) % n);
      index.push(at, flip ? b : a, flip ? a : b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  return finish(outward(g), angle);
}

/** Flips a closed or cup-shaped skin that came out inside out. */
function outward(g: THREE.BufferGeometry) {
  const p = g.getAttribute('position'), idx = g.getIndex()!;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  let volume = 0;
  g.computeBoundingBox();
  const mid = g.boundingBox!.getCenter(new THREE.Vector3());
  for (let i = 0; i < idx.count; i += 3) {
    a.fromBufferAttribute(p, idx.getX(i)).sub(mid); b.fromBufferAttribute(p, idx.getX(i + 1)).sub(mid); c.fromBufferAttribute(p, idx.getX(i + 2)).sub(mid);
    volume += a.dot(b.cross(c));
  }
  if (volume < 0) for (let i = 0; i < idx.count; i += 3) { const t = idx.getX(i + 1); idx.setX(i + 1, idx.getX(i + 2)); idx.setX(i + 2, t); }
  return g;
}

/** Plate cut to an outline drawn in the side view (x forward, y up) and extruded from z0 to z1. */
export function plate(outline: [number, number][], z0: number, z1: number, { bevel = 0, holes = [], round = false, angle = 40 }: { bevel?: number; holes?: [number, number][][]; round?: boolean; angle?: number } = {}) {
  const path = (pts: [number, number][]) => {
    if (!round) return pts.map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.SplineCurve([...pts, pts[0]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(pts.length * 4).slice(0, -1);
  };
  const shape = new THREE.Shape(path(outline));
  shape.holes = holes.map(h => new THREE.Path(path(h)));
  const lo = Math.min(z0, z1), depth = Math.abs(z1 - z0);
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, lo + bevel);
  return finish(g, angle);
}

/** Takes the corners off an outline; `cut` is how far from the corner the curve starts. */
export function rounded(points: [number, number][], cut: number, steps = 3) {
  return points.flatMap((p, i) => {
    const near = (q: [number, number]) => {
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(cut, len * 0.48) / len;
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    };
    const a = near(points[(i + points.length - 1) % points.length]), b = near(points[(i + 1) % points.length]);
    return Array.from({ length: steps + 1 }, (_, j): [number, number] => {
      const t = j / steps, u = 1 - t;
      return [0, 1].map(c => u * u * a[c] + 2 * u * t * p[c] + t * t * b[c]) as [number, number];
    });
  });
}

/** The same part several times over, `make` gets the number of each copy. */
export function around<T>(count: number, make: (i: number) => T) {
  return Array.from({ length: count }, (_, i) => make(i));
}

/** Box with chamfered edges, optionally turned about its centre (degrees, x then y then z). */
export function box([w, h, d]: V3, at: V3, turn: V3 = [0, 0, 0], bevel = 2) {
  const b = Math.min(bevel, w / 2.01, h / 2.01, d / 2.01);
  const rect: [number, number][] = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
  const g = plate(rect, -d / 2, d / 2, { bevel: b, angle: 30 });
  g.rotateX((turn[0] * Math.PI) / 180); g.rotateY((turn[1] * Math.PI) / 180); g.rotateZ((turn[2] * Math.PI) / 180);
  g.translate(at[0] / 1000, at[1] / 1000, at[2] / 1000);
  return g;
}

/** Hexagon or socket bolt head standing on a surface. */
export function bolt(at: V3, axis: V3, r = 6, h = 5, hex = true) {
  return hex
    ? lathe([[0, 0], [r, 0], [r, h - 1], [r - 1, h], [0, h]], at, axis, 6, 20)
    : lathe([[0, 0], [r, 0], [r, h - 1], [r - 1, h], [r * 0.55, h], [r * 0.5, h - 2.5], [0, h - 2.5]], at, axis, 14, 30);
}

/** Coil spring between two points. */
export function spring(a: V3, b: V3, radius: number, wire: number, turns: number, sides = 6) {
  const axis = vec(b).sub(vec(a)), len = axis.length();
  axis.normalize();
  const u = new THREE.Vector3(0, 0, 1).cross(axis).normalize(), w = axis.clone().cross(u);
  const steps = Math.round(turns * 14);
  const rings: V3[][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, phi = t * turns * Math.PI * 2;
    const out = u.clone().multiplyScalar(Math.cos(phi)).addScaledVector(w, Math.sin(phi));
    const c = vec(a).addScaledVector(axis, wire + t * (len - wire * 2)).addScaledVector(out, radius);
    rings.push(Array.from({ length: sides }, (_, j) => {
      const q = (j / sides) * Math.PI * 2;
      const p = c.clone().addScaledVector(out, Math.cos(q) * wire).addScaledVector(axis, Math.sin(q) * wire);
      return [p.x, p.y, p.z] as V3;
    }));
  }
  return loft(rings);
}

/** Lays a part drawn flat (x right, y up, z towards the viewer) on any plane: `right` and `up` give its directions on the bike. */
export function onPlane(g: THREE.BufferGeometry, at: V3, right: V3, up: V3) {
  const x = vec(right).normalize(), y = vec(up).normalize(), z = x.clone().cross(y);
  return g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(at[0] / 1000, at[1] / 1000, at[2] / 1000));
}

/** Tilts a flat part so that its outside leans in or out: `dx` and `dy` are millimetres of depth per millimetre along x and y. */
export function lean(g: THREE.BufferGeometry, dx: number, dy: number, about: V3) {
  return g.applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, dx, dy, 1, -(dx * about[0] + dy * about[1]) / 1000, 0, 0, 0, 1));
}

/** Where a flat drawing is held before it is pushed onto a surface: its origin and the directions of its x and y. */
export interface Frame { at: V3; right: V3; up: V3 }

/** Lays flat outlines on a surface: they are pushed along the normal of the frame and follow every curve of what they meet. */
export function decal(surface: THREE.BufferGeometry, outlines: [number, number][][], lift = 0.4, { at, right, up }: Frame = { at: [0, 0, 0], right: [1, 0, 0], up: [0, 1, 0] }) {
  const p = surface.getAttribute('position'), n = surface.getAttribute('normal'), idx = surface.getIndex() ?? new THREE.BufferAttribute(Uint32Array.from({ length: p.count }, (_, i) => i), 1);
  const X = vec(right).normalize(), Y = vec(up).normalize(), Z = X.clone().cross(Y), o = vec(at), v = new THREE.Vector3();
  const flat: [number, number][] = [], facing: number[] = [];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).multiplyScalar(1000).sub(o);
    flat.push([v.dot(X), v.dot(Y)]);
    facing.push(v.fromBufferAttribute(n, i).dot(Z));
  }
  const out = new Builder();
  for (const outline of outlines) {
    const points = outline.map(q => new THREE.Vector2(...q));
    for (const tri of THREE.ShapeUtils.triangulateShape(points, [])) {
      const t = tri.map(i => outline[i]);
      if (THREE.ShapeUtils.area(tri.map(i => points[i])) < 0) t.reverse();
      const [x0, x1, y0, y1] = [Math.min(...t.map(q => q[0])), Math.max(...t.map(q => q[0])), Math.min(...t.map(q => q[1])), Math.max(...t.map(q => q[1]))];
      for (let i = 0; i < idx.count; i += 3) {
        const c = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)], [A, B, C] = c.map(k => flat[k]);
        if (facing[c[0]] + facing[c[1]] + facing[c[2]] < 1.2) continue;
        if (Math.max(A[0], B[0], C[0]) < x0 || Math.min(A[0], B[0], C[0]) > x1 || Math.max(A[1], B[1], C[1]) < y0 || Math.min(A[1], B[1], C[1]) > y1) continue;
        // Cut the surface triangle to the drawn one; every corner keeps its weights so depth and normal can be mixed afterwards
        let poly = [[...A, 1, 0, 0], [...B, 0, 1, 0], [...C, 0, 0, 1]];
        for (let k = 0; k < 3 && poly.length; k++) {
          const a = t[k], b = t[(k + 1) % 3], side = (q: number[]) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
          poly = poly.flatMap((q, j) => {
            const r = poly[(j + 1) % poly.length], s = side(q), e = side(r), kept = s >= 0 ? [q] : [];
            return s >= 0 === e >= 0 ? kept : [...kept, q.map((w, m) => w + (r[m] - w) * (s / (s - e)))];
          });
        }
        if (poly.length < 3) continue;
        const ids = poly.map(q => {
          const mix = (from: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, k: number) => c.reduce((sum, w, j) => sum + from.getComponent(w, k) * q[2 + j], 0);
          const m = [0, 1, 2].map(k => mix(n, k)), len = Math.hypot(...m) || 1, u = m.map(w => w / len) as V3;
          return out.point(mix(p, 0) * 1000 + u[0] * lift, mix(p, 1) * 1000 + u[1] * lift, mix(p, 2) * 1000 + u[2] * lift, ...u);
        });
        for (let j = 2; j < ids.length; j++) out.index.push(ids[0], ids[j - 1], ids[j]);
      }
    }
  }
  return out.geometry();
}

/** A line of the given width as a row of flat outlines, for lettering and grooves. */
export function stroke(points: [number, number][], width: number): [number, number][][] {
  const side = points.map((p, i) => {
    const a = points[Math.max(i - 1, 0)], b = points[Math.min(i + 1, points.length - 1)], unit = (q: [number, number], r: [number, number]) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [(r[0] - q[0]) / l, (r[1] - q[1]) / l]; };
    const u = i ? unit(a, p) : unit(p, b), w = i < points.length - 1 ? unit(p, b) : u, nx = -(u[1] + w[1]), ny = u[0] + w[0], k = width / Math.max(nx * nx + ny * ny, 1);
    return [nx * k, ny * k];
  });
  return points.slice(1).map((q, i) => { const p = points[i], [a, b] = side[i], [c, d] = side[i + 1]; return [[p[0] + a, p[1] + b], [p[0] - a, p[1] - b], [q[0] - c, q[1] - d], [q[0] + c, q[1] + d]]; });
}

/** Moves a finished part: turn in degrees about a point, then shift. */
export function place(g: THREE.BufferGeometry, { turn = [0, 0, 0], about = [0, 0, 0], shift = [0, 0, 0] }: { turn?: V3; about?: V3; shift?: V3 }) {
  const k = Math.PI / 180;
  const m = new THREE.Matrix4().makeTranslation((about[0] + shift[0]) / 1000, (about[1] + shift[1]) / 1000, (about[2] + shift[2]) / 1000)
    .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(turn[0] * k, turn[1] * k, turn[2] * k, 'ZYX')))
    .multiply(new THREE.Matrix4().makeTranslation(-about[0] / 1000, -about[1] / 1000, -about[2] / 1000));
  return g.applyMatrix4(m);
}

export { mirrored };
export type { V3 };
