// The heavy parts of build.mjs, run on worker threads: ray casting for the baked light, and mesh simplification.
import { isMainThread, parentPort, workerData } from 'node:worker_threads';

/** How far a surface can be shaded by another one, in millimetres. */
const REACH = 1300;

// ---- Bounding volume tree ----------------------------------------------------------------------

/** `tri` holds nine numbers per triangle. Node i: box[i * 6 ..], link[i * 2] = first child or first triangle, link[i * 2 + 1] = triangle count (0 for a branch). */
export function buildTree(tri) {
  const n = tri.length / 9, order = Uint32Array.from({ length: n }, (_, i) => i);
  const lo = new Float32Array(n * 3), hi = new Float32Array(n * 3), mid = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const a = tri[i * 9 + k], b = tri[i * 9 + 3 + k], c = tri[i * 9 + 6 + k];
    lo[i * 3 + k] = Math.min(a, b, c); hi[i * 3 + k] = Math.max(a, b, c); mid[i * 3 + k] = (lo[i * 3 + k] + hi[i * 3 + k]) / 2;
  }
  const box = new Float32Array(n * 12), link = new Int32Array(n * 4), BINS = 12;
  let used = 1;
  const work = [[0, 0, n]];
  while (work.length) {
    const [node, from, to] = work.pop(), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], c = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (let i = from; i < to; i++) for (let k = 0; k < 3; k++) {
      const t = order[i] * 3 + k;
      b[k] = Math.min(b[k], lo[t]); b[k + 3] = Math.max(b[k + 3], hi[t]); c[k] = Math.min(c[k], mid[t]); c[k + 3] = Math.max(c[k + 3], mid[t]);
    }
    box.set(b, node * 6);
    link[node * 2] = from; link[node * 2 + 1] = to - from;
    if (to - from <= 4) continue;
    // Cut where the two halves have the least surface to hit
    const area = q => { const [x, y, z] = [q[3] - q[0], q[4] - q[1], q[5] - q[2]]; return x * y + y * z + z * x; };
    let best = [Infinity, 0, 0];
    for (let k = 0; k < 3; k++) {
      const w = c[k + 3] - c[k];
      if (w < 1e-3) continue;
      const bins = Array.from({ length: BINS }, () => ({ n: 0, b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }));
      const grow = (q, r) => { for (let m = 0; m < 3; m++) { q[m] = Math.min(q[m], r[m]); q[m + 3] = Math.max(q[m + 3], r[m + 3]); } };
      for (let i = from; i < to; i++) {
        const t = order[i] * 3, bin = bins[Math.min(BINS - 1, Math.floor(((mid[t + k] - c[k]) / w) * BINS))];
        bin.n++;
        for (let m = 0; m < 3; m++) { bin.b[m] = Math.min(bin.b[m], lo[t + m]); bin.b[m + 3] = Math.max(bin.b[m + 3], hi[t + m]); }
      }
      const right = new Array(BINS).fill(0), q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], r = [...q];
      let nr = 0, nl = 0;
      for (let i = BINS - 1; i > 0; i--) { grow(r, bins[i].b); nr += bins[i].n; right[i] = nr ? nr * area(r) : 0; }
      for (let i = 1; i < BINS; i++) { grow(q, bins[i - 1].b); nl += bins[i - 1].n; const cost = (nl ? nl * area(q) : 0) + right[i]; if (nl && nl < to - from && cost < best[0]) best = [cost, k, c[k] + (w * i) / BINS]; }
    }
    if (best[0] === Infinity) continue;
    let i = from, j = to - 1;
    while (i <= j) if (mid[order[i] * 3 + best[1]] < best[2]) i++; else { [order[i], order[j]] = [order[j], order[i]]; j--; }
    if (i === from || i === to) continue;
    link[node * 2] = used; link[node * 2 + 1] = 0;
    work.push([used, from, i], [used + 1, i, to]);
    used += 2;
  }
  // Corner and the two edges of every triangle, in tree order
  const data = new Float32Array(n * 9);
  order.forEach((t, i) => { for (let k = 0; k < 3; k++) { data[i * 9 + k] = tri[t * 9 + k]; data[i * 9 + 3 + k] = tri[t * 9 + 3 + k] - tri[t * 9 + k]; data[i * 9 + 6 + k] = tri[t * 9 + 6 + k] - tri[t * 9 + k]; } });
  return { box: box.slice(0, used * 6), link: link.slice(0, used * 2), data };
}

const stack = new Int32Array(128);

/** Does anything lie on the ray within `reach`? */
function blocked({ box, link, data }, ox, oy, oz, dx, dy, dz, reach) {
  const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
  let top = 1;
  stack[0] = 0;
  while (top) {
    const node = stack[--top], b = node * 6;
    const x0 = (box[b] - ox) * ix, x1 = (box[b + 3] - ox) * ix, y0 = (box[b + 1] - oy) * iy, y1 = (box[b + 4] - oy) * iy, z0 = (box[b + 2] - oz) * iz, z1 = (box[b + 5] - oz) * iz;
    const near = Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), 0), far = Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), reach);
    if (near > far) continue;
    const first = link[node * 2], n = link[node * 2 + 1];
    if (!n) { stack[top++] = first; stack[top++] = first + 1; continue; }
    for (let i = first * 9; i < (first + n) * 9; i += 9) {
      const ux = data[i + 3], uy = data[i + 4], uz = data[i + 5], vx = data[i + 6], vy = data[i + 7], vz = data[i + 8];
      const px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, det = ux * px + uy * py + uz * pz;
      if (det > -1e-9 && det < 1e-9) continue;
      const k = 1 / det, sx = ox - data[i], sy = oy - data[i + 1], sz = oz - data[i + 2], u = (sx * px + sy * py + sz * pz) * k;
      if (u < 0 || u > 1) continue;
      const qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux, v = (dx * qx + dy * qy + dz * qz) * k;
      if (v < 0 || u + v > 1) continue;
      const t = (vx * qx + vy * qy + vz * qz) * k;
      if (t > 0 && t < reach) return true;
    }
  }
  return false;
}

// ---- Light -------------------------------------------------------------------------------------

/** How bright the floor is where a ray meets it. */
function floorAt({ x, z, step, columns, rows, light }, px, pz) {
  const u = (px - x) / step, v = (pz - z) / step, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i >= columns - 1 || j >= rows - 1) return 1;
  const s = u - i, t = v - j, k = j * columns + i;
  return (light[k] * (1 - s) + light[k + 1] * s) * (1 - t) + (light[k + columns] * (1 - s) + light[k + columns + 1] * s) * t;
}

/** Roughly how bright the studio is in a direction (see studio.ts): white floor, dark walls, soft boxes in front and above. */
const studio = (x, y) => (y < 0 ? 0.95 : 0.35 + 0.6 * Math.max(0, x) + 3.4 * Math.max(0, Math.min(1, (y - 0.45) / 0.4)));

/** Share of the light that reaches a point, from 0 to 1. Parts of a wheel are averaged over a whole turn. */
function lightAt(scene, ox, oy, oz, nx, ny, nz, rays, own, axle, shift) {
  const { trees, floor } = scene, turns = own ? 12 : 1;
  let sum = 0, all = 0;
  for (let turn = 0; turn < turns; turn++) {
    const a = (turn / turns) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = Math.ceil(rays / turns);
    // Any two directions at right angles to the normal
    const flip = nz < 0 ? -1 : 1, h = -1 / (flip + nz), m = nx * ny * h, ux = 1 + flip * nx * nx * h, uy = flip * m, uz = -flip * nx, wx = m, wy = flip + ny * ny * h, wz = -ny;
    for (let i = 0; i < n; i++) {
      const r2 = (i + 0.5) / n, r = Math.sqrt(r2), phi = (i * 0.61803398875 + shift + turn * 0.137) * Math.PI * 2, e = Math.cos(phi) * r, f = Math.sin(phi) * r, g = Math.sqrt(1 - r2);
      const dx = ux * e + wx * f + nx * g, dy = uy * e + wy * f + ny * g, dz = uz * e + wz * f + nz * g;
      let px = ox, py = oy, qx = dx, qy = dy;
      if (own) {
        // The wheel shades itself the same way at every angle; the rest of the bike does not turn with it
        px = axle[0] + (ox - axle[0]) * c - (oy - axle[1]) * s; py = axle[1] + (ox - axle[0]) * s + (oy - axle[1]) * c;
        qx = dx * c - dy * s; qy = dx * s + dy * c;
      }
      const down = qy < 0 ? -py / qy : Infinity, reach = Math.min(REACH, Math.max(down, 0)), bright = studio(qx, qy);
      all += bright;
      if (own && blocked(trees[own], ox, oy, oz, dx, dy, dz, reach)) continue;
      if (blocked(trees[0], px, py, oz, qx, qy, dz, reach)) continue;
      if (!own && (blocked(trees[1], px, py, oz, qx, qy, dz, reach) || blocked(trees[2], px, py, oz, qx, qy, dz, reach))) continue;
      sum += bright * (floor?.light && down < Infinity ? floorAt(floor, px + qx * down, oz + dz * down) : 1);
    }
  }
  return sum / all;
}

const tasks = {
  floor(scene, { row, rays }) {
    const { x, z, step, columns } = scene.floor, out = new Float32Array(columns);
    for (let i = 0; i < columns; i++) out[i] = lightAt({ trees: scene.trees }, x + i * step, 0.5, z + row * step, 0, 1, 0, rays, 0, null, (i * 0.7548 + row * 0.5698) % 1);
    return out;
  },
  light(scene, { p, n, own, axle, back, rays }) {
    const out = new Float32Array((p.length / 3) * 2);
    for (let v = 0; v < p.length / 3; v++) {
      const [x, y, z, a, b, c] = [p[v * 3], p[v * 3 + 1], p[v * 3 + 2], n[v * 3], n[v * 3 + 1], n[v * 3 + 2]], shift = (v * 0.7548776662) % 1;
      // Start a little off the surface, so that neighbours that nearly touch do not count
      out[v * 2] = lightAt(scene, x + a * 1.2, Math.max(y + b * 1.2, 0.2), z + c * 1.2, a, b, c, rays, own, axle, shift);
      out[v * 2 + 1] = back ? lightAt(scene, x - a * 1.2, Math.max(y - b * 1.2, 0.2), z - c * 1.2, -a, -b, -c, rays / 3, own, axle, shift) : out[v * 2];
    }
    return out;
  },
  simplify: (_, job) => simplify(job),
};

if (!isMainThread) parentPort.on('message', ({ id, job, ...args }) => parentPort.postMessage({ id, result: tasks[job](workerData, args) }));

// ---- Simplification ----------------------------------------------------------------------------

/**
 * Removes points one by one as long as every point removed so far stays within the limits of the new surface:
 * distance in mm, normal in degrees and baked light. Outer edges and creases are left alone.
 */
function simplify({ p, n, a, t, limits }) {
  const nv = p.length / 3, nf = t.length / 3, ring = Array.from({ length: nv }, () => []), locked = new Uint8Array(nv), edges = new Map();
  for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) {
    const u = t[f * 3 + k], v = t[f * 3 + ((k + 1) % 3)], key = Math.min(u, v) * 2 ** 22 + Math.max(u, v);
    ring[u].push(f);
    edges.set(key, (edges.get(key) ?? 0) + 1);
  }
  for (const [key, count] of edges) if (count !== 2) { locked[Math.floor(key / 2 ** 22)] = 1; locked[key % 2 ** 22] = 1; }
  const samples = Array.from({ length: nf }, () => []), dead = new Uint8Array(nf), cosLimit = (limits.normal * Math.PI) / 180;
  const others = (v, into) => { into.length = 0; for (const f of ring[v]) for (let k = 0; k < 3; k++) { const w = t[f * 3 + k]; if (w !== v && !into.includes(w)) into.push(w); } return into; };
  const near = [], far = [], g = new Float64Array(3);
  const normalOf = (x, y, z, out) => {
    const ux = p[y * 3] - p[x * 3], uy = p[y * 3 + 1] - p[x * 3 + 1], uz = p[y * 3 + 2] - p[x * 3 + 2], vx = p[z * 3] - p[x * 3], vy = p[z * 3 + 1] - p[x * 3 + 1], vz = p[z * 3 + 2] - p[x * 3 + 2];
    out[0] = uy * vz - uz * vy; out[1] = uz * vx - ux * vz; out[2] = ux * vy - uy * vx;
    return Math.hypot(out[0], out[1], out[2]);
  };
  const long = (x, y) => Math.hypot(p[x * 3] - p[y * 3], p[x * 3 + 1] - p[y * 3 + 1], p[x * 3 + 2] - p[y * 3 + 2]);

  /** Worst error of a sample against one triangle, or Infinity when it lies outside of it. */
  const error = (s, [x, y, z, gx, gy, gz, area]) => {
    const qx = p[s * 3] - p[x * 3], qy = p[s * 3 + 1] - p[x * 3 + 1], qz = p[s * 3 + 2] - p[x * 3 + 2];
    const height = Math.abs(qx * gx + qy * gy + qz * gz);
    if (height > limits.point) return Infinity;
    const ux = p[y * 3] - p[x * 3], uy = p[y * 3 + 1] - p[x * 3 + 1], uz = p[y * 3 + 2] - p[x * 3 + 2], vx = p[z * 3] - p[x * 3], vy = p[z * 3 + 1] - p[x * 3 + 1], vz = p[z * 3 + 2] - p[x * 3 + 2];
    const b = ((qy * vz - qz * vy) * gx + (qz * vx - qx * vz) * gy + (qx * vy - qy * vx) * gz) / area, c = ((uy * qz - uz * qy) * gx + (uz * qx - ux * qz) * gy + (ux * qy - uy * qx) * gz) / area, w = 1 - b - c;
    if (b < -0.03 || c < -0.03 || w < -0.03) return Infinity;
    let dot = 0, len = 0;
    for (let k = 0; k < 3; k++) { const m = n[x * 3 + k] * w + n[y * 3 + k] * b + n[z * 3 + k] * c; dot += m * n[s * 3 + k]; len += m * m; }
    const turn = Math.acos(Math.min(1, dot / Math.sqrt(len || 1)));
    const shade = Math.max(...[0, 1].map(k => Math.abs(a[x * 2 + k] * w + a[y * 2 + k] * b + a[z * 2 + k] * c - a[s * 2 + k])));
    return Math.max(height / limits.point, turn / cosLimit, shade / limits.light);
  };

  for (let pass = 0; pass < 12; pass++) {
    let removed = 0;
    for (let u = 0; u < nv; u++) {
      const fan = ring[u];
      if (locked[u] || !fan.length || others(u, near).length !== fan.length) continue;
      const points = [u];
      for (const f of fan) points.push(...samples[f]);
      if (points.length > 60) continue;
      let best = 1, move = null;
      for (const v of near) {
        if (others(v, far).reduce((c, w) => c + near.includes(w), 0) !== 2) continue;
        const next = [];
        let fine = true;
        for (const f of fan) {
          const o = f * 3, q = [t[o], t[o + 1], t[o + 2]];
          if (q.includes(v)) continue;
          normalOf(...q, g);
          const [hx, hy, hz] = g;
          q[q.indexOf(u)] = v;
          const area = normalOf(...q, g), old = Math.hypot(hx, hy, hz), span = Math.max(long(q[0], q[1]), long(q[1], q[2]), long(q[2], q[0]));
          // No folds, no needles, no triangles that are too big to shade well
          if (area < 1e-6 || (g[0] * hx + g[1] * hy + g[2] * hz) / (area * old || 1) < 0.94 || span > limits.edge || area / (span * span) < 0.09) { fine = false; break; }
          next.push([...q, g[0] / area, g[1] / area, g[2] / area, area, f, []]);
        }
        if (!fine) continue;
        let worst = 0;
        for (const s of points) {
          let least = Infinity, home = null;
          for (const tri of next) { const e = error(s, tri); if (e < least) { least = e; home = tri; } }
          if (least >= best) { worst = Infinity; break; }
          worst = Math.max(worst, least);
          home[8].push(s);
        }
        if (worst < best) { best = worst; move = [v, next]; }
      }
      if (!move) continue;
      const [v, next] = move;
      for (const f of fan) {
        const o = f * 3, q = [t[o], t[o + 1], t[o + 2]];
        if (!q.includes(v)) continue;
        dead[f] = 1; samples[f] = [];
        for (const w of q) if (w !== u) ring[w] = ring[w].filter(e => e !== f);
      }
      for (const tri of next) { const f = tri[7]; t[f * 3] = tri[0]; t[f * 3 + 1] = tri[1]; t[f * 3 + 2] = tri[2]; samples[f] = tri[8]; ring[v].push(f); }
      ring[u] = [];
      removed++;
    }
    if (removed < nv * 0.003) break;
  }

  // Only the points that are still in use, in the order the triangles need them
  const id = new Int32Array(nv).fill(-1), P = [], N = [], A = [], T = [];
  for (let f = 0; f < nf; f++) if (!dead[f]) for (let k = 0; k < 3; k++) {
    const v = t[f * 3 + k];
    if (id[v] < 0) { id[v] = P.length / 3; P.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]); N.push(n[v * 3], n[v * 3 + 1], n[v * 3 + 2]); A.push(a[v * 2], a[v * 2 + 1]); }
    T.push(id[v]);
  }
  return { p: P, n: N, a: A, t: T };
}
