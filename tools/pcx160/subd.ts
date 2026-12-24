import * as THREE from 'three';

// Catmull–Clark subdivision with semi-sharp creases: the way vehicle bodywork is normally modelled.
// A panel is a small "cage" of measured points; subdividing it gives a smooth surface whose
// character lines stay crisp where a crease is set.

export type V3 = [number, number, number];

export interface Cage {
  /** Named points in millimetres: x forward from mid-wheelbase, y up from the ground, z out to the rider's right. */
  v: Record<string, V3>;
  /** Faces as space-separated point names, any winding. '#1' puts the faces after it in the second skin, '#0' back in the first. */
  f: string[];
  /** Crease chains: space-separated point names and a sharpness (1 = soft edge, 3 = crisp line). */
  c?: [chain: string, sharpness: number][];
  /** Points that must stay sharp corners. */
  corner?: string;
  /** Chains drawn as a thin dark line: panel gaps and stitching. */
  seam?: string[];
  /** Direction the outside of the first skin roughly faces. Defaults to +z (the rider's right). */
  out?: V3;
}

export interface PanelOptions {
  /** Subdivision levels. */
  levels?: number;
  /** Mirror across the centre line: 'copy' makes a separate left panel, 'weld' joins both halves into one. */
  mirror?: 'copy' | 'weld';
  /** Folds the open edges inward by this many mm so the panel looks like moulded plastic, not paper. */
  lip?: number;
  /** Moves the whole surface out along its normals by this many mm (negative is inwards). */
  offset?: number;
  /** Passes that pull the smooth surface back onto the measured points. */
  fit?: number;
  /** Width of the seam lines in mm. */
  seamWidth?: number;
}

export interface Panel {
  /** One geometry per skin number used in the cage, in metres. */
  skins: THREE.BufferGeometry[];
  seams?: THREE.BufferGeometry;
}

/** One subdivision level: connectivity only, so the same level can refine many sets of positions. */
interface Level {
  nv: number;
  /** Face k uses loop[start[k]] .. loop[start[k + 1] - 1]. */
  start: number[];
  loop: number[];
  tag: number[];
  edge: { a: number[]; b: number[]; f0: number[]; f1: number[]; sharp: number[]; mark: number[] };
  /** Edge that leaves each loop slot. */
  slotEdge: number[];
  corner: Set<number>;
}

const KEY = 1 << 20;
const edgeKey = (a: number, b: number) => (a < b ? a * KEY + b : b * KEY + a);

function makeLevel(nv: number, start: number[], loop: number[], tag: number[], crease: Map<number, number>, marks: Map<number, number>, corner: Set<number>): Level {
  const edge: Level['edge'] = { a: [], b: [], f0: [], f1: [], sharp: [], mark: [] };
  const slotEdge = new Array<number>(loop.length);
  const seen = new Map<number, number>();
  for (let f = 0; f < tag.length; f++) {
    const s = start[f], end = start[f + 1];
    for (let i = s; i < end; i++) {
      const a = loop[i], b = loop[i + 1 === end ? s : i + 1];
      const key = edgeKey(a, b);
      let e = seen.get(key);
      if (e === undefined) {
        e = edge.a.length;
        seen.set(key, e);
        edge.a.push(a); edge.b.push(b); edge.f0.push(f); edge.f1.push(-1);
        edge.sharp.push(crease.get(key) ?? 0); edge.mark.push(marks.get(key) ?? 0);
      } else edge.f1[e] = f;
      slotEdge[i] = e;
    }
  }
  return { nv, start, loop, tag, edge, slotEdge, corner };
}

/** Connectivity of the next level: old points first, then face points, then edge points. */
function split(l: Level): Level {
  const { nv, start, loop, tag, edge, slotEdge } = l;
  const nf = tag.length, edgePoint = nv + nf;
  const nextStart = [0], nextLoop: number[] = [], nextTag: number[] = [];
  for (let f = 0; f < nf; f++) {
    const s = start[f], end = start[f + 1];
    for (let i = s; i < end; i++) {
      nextLoop.push(loop[i], edgePoint + slotEdge[i], nv + f, edgePoint + slotEdge[i === s ? end - 1 : i - 1]);
      nextStart.push(nextLoop.length);
      nextTag.push(tag[f]);
    }
  }
  const crease = new Map<number, number>(), marks = new Map<number, number>();
  for (let e = 0; e < edge.a.length; e++) {
    const p = edgePoint + e;
    for (const v of [edge.a[e], edge.b[e]]) {
      if (edge.f1[e] !== -1 && edge.sharp[e] > 1) crease.set(edgeKey(v, p), edge.sharp[e] - 1);
      if (edge.mark[e]) marks.set(edgeKey(v, p), edge.mark[e]);
    }
  }
  return makeLevel(edgePoint + edge.a.length, nextStart, nextLoop, nextTag, crease, marks, l.corner);
}

/** Positions of the next level. */
function refine(l: Level, p: Float64Array): Float64Array {
  const { nv, start, loop, tag, edge, corner } = l;
  const nf = tag.length, ne = edge.a.length, F = nv * 3, E = (nv + nf) * 3;
  const out = new Float64Array((nv + nf + ne) * 3);
  // Per point: neighbouring faces and edge midpoints, and the neighbours along sharp edges
  const faceSum = new Float64Array(nv * 3), midSum = new Float64Array(nv * 3), sharpSum = new Float64Array(nv * 3);
  const faces = new Uint16Array(nv), valence = new Uint16Array(nv), sharpCount = new Uint16Array(nv), sharpness = new Float64Array(nv);

  for (let f = 0; f < nf; f++) {
    const s = start[f], end = start[f + 1], k = 1 / (end - s), at = F + f * 3;
    let x = 0, y = 0, z = 0;
    for (let i = s; i < end; i++) { const v = loop[i] * 3; x += p[v]; y += p[v + 1]; z += p[v + 2]; }
    out[at] = x *= k; out[at + 1] = y *= k; out[at + 2] = z *= k;
    for (let i = s; i < end; i++) { const v = loop[i], w = v * 3; faces[v]++; faceSum[w] += x; faceSum[w + 1] += y; faceSum[w + 2] += z; }
  }
  for (let e = 0; e < ne; e++) {
    const a = edge.a[e], b = edge.b[e], border = edge.f1[e] === -1, sharp = border ? 1 : Math.min(edge.sharp[e], 1);
    const f0 = F + edge.f0[e] * 3, f1 = F + edge.f1[e] * 3;
    for (let k = 0; k < 3; k++) {
      const A = p[a * 3 + k], B = p[b * 3 + k], mid = (A + B) / 2;
      const smooth = sharp < 1 ? (A + B + out[f0 + k] + out[f1 + k]) / 4 : mid;
      out[E + e * 3 + k] = smooth + (mid - smooth) * sharp;
      midSum[a * 3 + k] += mid; midSum[b * 3 + k] += mid;
      if (sharp > 0) { sharpSum[a * 3 + k] += B; sharpSum[b * 3 + k] += A; }
    }
    valence[a]++; valence[b]++;
    if (sharp > 0) { sharpCount[a]++; sharpCount[b]++; sharpness[a] += sharp; sharpness[b] += sharp; }
  }
  for (let v = 0; v < nv; v++) {
    const n = valence[v], w = v * 3;
    // A border point with a single face is the corner of a panel
    const fixed = corner.has(v) || sharpCount[v] > 2 || (faces[v] === 1 && sharpCount[v] === 2);
    const blend = sharpCount[v] === 2 ? sharpness[v] / 2 : 0;
    for (let k = 0; k < 3; k++) {
      const P = p[w + k];
      if (fixed) { out[w + k] = P; continue; }
      const smooth = (faceSum[w + k] / faces[v] + (2 * midSum[w + k]) / n + (n - 3) * P) / n;
      out[w + k] = blend ? smooth + ((6 * P + sharpSum[w + k]) / 8 - smooth) * blend : smooth;
    }
  }
  return out;
}

/** Turns a named cage into the first level. `weld` mirrors it across z = 0, sharing the points that lie on it. */
function read(cage: Cage, weld: boolean): { level: Level; p: Float64Array } {
  const names = Object.keys(cage.v);
  const id = new Map(names.map((n, i) => [n, i]));
  const ids = (chain: string) => chain.trim().split(/\s+/).map(n => {
    const i = id.get(n);
    if (i === undefined) throw new Error(`Unknown cage point "${n}"`);
    return i;
  });
  const p = names.map(n => cage.v[n]);
  let faces: number[][] = [], tag: number[] = [], skin = 0;
  for (const f of cage.f) {
    if (f[0] === '#') skin = +f.slice(1);
    else { faces.push(ids(f)); tag.push(skin); }
  }
  const crease = new Map<number, number>(), marks = new Map<number, number>();
  const along = (chain: string, set: (key: number) => void) => ids(chain).forEach((b, i, all) => i && set(edgeKey(all[i - 1], b)));
  for (const [chain, sharpness] of cage.c ?? []) along(chain, key => crease.set(key, sharpness));
  (cage.seam ?? []).forEach((chain, i) => along(chain, key => marks.set(key, i + 1)));
  const corner = new Set(cage.corner ? ids(cage.corner) : []);

  faces = orient(faces);
  const out = cage.out ?? [0, 0, 1];
  let facing = 0;
  for (const face of faces.filter((_, i) => tag[i] === tag[0])) face.forEach((v, i) => {
    const a = p[v], b = p[face[(i + 1) % face.length]];
    facing += (a[1] - b[1]) * (a[2] + b[2]) * out[0] + (a[2] - b[2]) * (a[0] + b[0]) * out[1] + (a[0] - b[0]) * (a[1] + b[1]) * out[2];
  });
  if (facing < 0) faces.forEach(face => face.reverse());

  if (weld) {
    const twin = p.map((q, i) => (Math.abs(q[2]) < 1e-6 ? i : p.push([q[0], q[1], -q[2]]) - 1));
    const mirror = (m: Map<number, number>, shift: number) => { for (const [key, s] of [...m]) { const k = edgeKey(twin[Math.floor(key / KEY)], twin[key % KEY]); if (!m.has(k)) m.set(k, s + shift); } };
    mirror(crease, 0);
    mirror(marks, cage.seam?.length ?? 0);
    for (const v of [...corner]) corner.add(twin[v]);
    faces = faces.concat(faces.map(face => face.map(v => twin[v]).reverse()));
    tag = tag.concat(tag);
  }
  const start = [0];
  for (const face of faces) start.push(start[start.length - 1] + face.length);
  return { level: makeLevel(p.length, start, faces.flat(), tag, crease, marks, corner), p: Float64Array.from(p.flat()) };
}

/** Makes neighbouring faces wind the same way round. */
function orient(faces: number[][]) {
  const byEdge = new Map<number, number[]>();
  faces.forEach((face, i) => face.forEach((a, k) => {
    const key = edgeKey(a, face[(k + 1) % face.length]);
    const list = byEdge.get(key);
    if (list) list.push(i); else byEdge.set(key, [i]);
  }));
  const seen = new Set<number>();
  for (let first = 0; first < faces.length; first++) {
    if (seen.has(first)) continue;
    seen.add(first);
    const queue = [first];
    while (queue.length) {
      const face = faces[queue.pop()!];
      face.forEach((a, k) => {
        const b = face[(k + 1) % face.length];
        for (const j of byEdge.get(edgeKey(a, b))!) {
          if (seen.has(j)) continue;
          seen.add(j);
          const other = faces[j];
          if (other[(other.indexOf(a) + 1) % other.length] === b) other.reverse();
          queue.push(j);
        }
      });
    }
  }
  return faces;
}

/** Builds the smooth panel. */
export function panel(cage: Cage, { levels = 3, mirror, lip = 0, offset = 0, fit = 4, seamWidth = 1.5 }: PanelOptions = {}): Panel {
  const { level, p: cagePoints } = read(cage, mirror === 'weld');
  const chain = [level];
  while (chain.length < Math.max(levels, 2)) chain.push(split(chain[chain.length - 1]));
  // Subdivision rounds corners off; nudge the cage until the finished surface passes through the measured points
  let p: Float64Array = Float64Array.from(cagePoints);
  for (let pass = 0; pass < fit; pass++) {
    const q = refine(chain[1], refine(chain[0], p));
    p = p.map((c, i) => c + (cagePoints[i] - q[i]) * 0.9);
  }
  for (let i = 0; i < levels; i++) p = refine(chain[i], p);
  const last = levels === 0 ? level : split(chain[levels - 1]);
  const made = toGeometry(last, p, lip, offset, seamWidth);
  if (mirror !== 'copy') return made;
  return {
    skins: made.skins.map(g => joinGeometries([g, mirrored(g)])),
    seams: made.seams && joinGeometries([made.seams, mirrored(made.seams)]),
  };
}

/** Quads to indexed geometries with smooth normals, split along the edges that are still sharp. */
function toGeometry(l: Level, p: Float64Array, lip: number, offset: number, seamWidth: number): Panel {
  const { nv, start, loop, tag, edge, slotEdge } = l;
  const nf = tag.length;
  const faceNormal = new Float64Array(nf * 3);
  for (let f = 0; f < nf; f++) {
    const a = loop[start[f]] * 3, b = loop[start[f] + 1] * 3, c = loop[start[f] + 2] * 3, d = loop[start[f] + 3] * 3;
    const ux = p[c] - p[a], uy = p[c + 1] - p[a + 1], uz = p[c + 2] - p[a + 2], vx = p[d] - p[b], vy = p[d + 1] - p[b + 1], vz = p[d + 2] - p[b + 2];
    faceNormal[f * 3] = uy * vz - uz * vy; faceNormal[f * 3 + 1] = uz * vx - ux * vz; faceNormal[f * 3 + 2] = ux * vy - uy * vx;
  }

  // Corners of faces that share a smooth edge share a normal: join them with a small union-find
  const slotFace = new Int32Array(loop.length), group = new Int32Array(loop.length);
  for (let f = 0; f < nf; f++) for (let i = start[f]; i < start[f + 1]; i++) { slotFace[i] = f; group[i] = i; }
  const find = (i: number) => { while (group[i] !== i) i = group[i] = group[group[i]]; return i; };
  const slotOf = (f: number, v: number) => { let i = start[f]; while (loop[i] !== v) i++; return i; };
  for (let e = 0; e < edge.a.length; e++) {
    if (edge.f1[e] === -1 || edge.sharp[e] > 0.6) continue;
    for (const v of [edge.a[e], edge.b[e]]) group[find(slotOf(edge.f0[e], v))] = find(slotOf(edge.f1[e], v));
  }
  const normal = new Float64Array(loop.length * 3), pointNormal = new Float64Array(nv * 3);
  for (let i = 0; i < loop.length; i++) {
    const g = find(i) * 3, v = loop[i] * 3, f = slotFace[i] * 3;
    for (let k = 0; k < 3; k++) { normal[g + k] += faceNormal[f + k]; pointNormal[v + k] += faceNormal[f + k]; }
  }
  for (const n of [normal, pointNormal]) for (let i = 0; i < n.length; i += 3) {
    const len = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= len; n[i + 1] /= len; n[i + 2] /= len;
  }
  if (offset) p.forEach((_, i) => { p[i] += pointNormal[i] * offset; });

  const skins: THREE.BufferGeometry[] = [];
  for (let skin = 0; skin <= Math.max(...tag); skin++) {
    const out = new Builder();
    const made = new Map<number, number>();
    const at = (i: number) => {
      const g = find(i);
      let v = made.get(g);
      if (v === undefined) {
        const q = loop[i] * 3;
        made.set(g, (v = out.point(p[q], p[q + 1], p[q + 2], normal[g * 3], normal[g * 3 + 1], normal[g * 3 + 2])));
      }
      return v;
    };
    for (let f = 0; f < nf; f++) {
      if (tag[f] !== skin) continue;
      const s = start[f], a = at(s), b = at(s + 1), c = at(s + 2), d = at(s + 3);
      out.index.push(a, b, c, a, c, d);
      if (!lip) continue;
      for (let i = s; i < s + 4; i++) {
        if (edge.f1[slotEdge[i]] !== -1) continue;
        const j = i === s + 3 ? s : i + 1, A = loop[i] * 3, B = loop[j] * 3, nA = find(i) * 3, nB = find(j) * 3;
        const ex = p[B] - p[A], ey = p[B + 1] - p[A + 1], ez = p[B + 2] - p[A + 2];
        let sx = ey * normal[nA + 2] - ez * normal[nA + 1], sy = ez * normal[nA] - ex * normal[nA + 2], sz = ex * normal[nA + 1] - ey * normal[nA];
        const len = Math.hypot(sx, sy, sz) || 1;
        sx /= len; sy /= len; sz /= len;
        const q = [out.point(p[A], p[A + 1], p[A + 2], sx, sy, sz), out.point(p[B], p[B + 1], p[B + 2], sx, sy, sz)];
        q.push(out.point(p[B] - normal[nB] * lip, p[B + 1] - normal[nB + 1] * lip, p[B + 2] - normal[nB + 2] * lip, sx, sy, sz));
        q.push(out.point(p[A] - normal[nA] * lip, p[A + 1] - normal[nA + 1] * lip, p[A + 2] - normal[nA + 2] * lip, sx, sy, sz));
        out.index.push(q[0], q[2], q[1], q[0], q[3], q[2]);
      }
    }
    skins.push(out.geometry());
  }

  // Marked edges, walked end to end, become flat ribbons just above the surface. Along an open edge they keep to the surface
  const next = new Map<string, number[]>(), inward = new Float64Array(nv * 3);
  edge.mark.forEach((m, e) => {
    if (!m) return;
    if (edge.f1[e] === -1) for (let i = start[edge.f0[e]]; i < start[edge.f0[e] + 1]; i++) for (const v of [edge.a[e], edge.b[e]]) for (let k = 0; k < 3; k++) inward[v * 3 + k] += p[loop[i] * 3 + k] - p[v * 3 + k];
    for (const [v, w] of [[edge.a[e], edge.b[e]], [edge.b[e], edge.a[e]]]) next.set(`${m}/${v}`, [...(next.get(`${m}/${v}`) ?? []), w]);
  });
  if (!next.size) return { skins };
  const ribbons: THREE.BufferGeometry[] = [];
  for (const pass of [1, 2]) for (const [key, list] of next) {
    // Open chains start from an end; whatever is left on the second pass is a closed loop
    if (!list.length || (pass === 1 && list.length !== 1)) continue;
    const [m, first] = key.split('/').map(Number);
    const path = [first];
    for (let v = first; ;) {
      const w = next.get(`${m}/${v}`)!.pop();
      if (w === undefined) break;
      const back = next.get(`${m}/${w}`)!;
      back.splice(back.indexOf(v), 1);
      path.push(v = w);
    }
    const [points, normals, towards] = [p, pointNormal, inward].map(a => path.map((v): V3 => [a[v * 3], a[v * 3 + 1], a[v * 3 + 2]]));
    ribbons.push(ribbon(points, normals, seamWidth, 0.5, towards));
  }
  return { skins, seams: joinGeometries(ribbons) };
}

/** Flat strip that follows a line of surface points (mm). `lift` holds it just clear of the surface; with `towards` it lies on that side of the line. */
export function ribbon(points: V3[], normals: V3[], width: number, lift = 0.5, towards?: V3[]): THREE.BufferGeometry {
  const out = new Builder();
  points.forEach((q, i) => {
    const a = points[Math.max(i - 1, 0)], b = points[Math.min(i + 1, points.length - 1)], n = normals[i];
    const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const side = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
    const k = width / 2 / (Math.hypot(side[0], side[1], side[2]) || 1);
    const shift = towards ? Math.sign(Math.round(side[0] * towards[i][0] + side[1] * towards[i][1] + side[2] * towards[i][2])) * k : 0;
    for (const w of [shift - k, shift + k]) out.point(q[0] + side[0] * w + n[0] * lift, q[1] + side[1] * w + n[1] * lift, q[2] + side[2] * w + n[2] * lift, n[0], n[1], n[2]);
    if (i) out.index.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
  });
  return out.geometry();
}

/** Collects points in millimetres and hands back a geometry in metres. */
export class Builder {
  position: number[] = [];
  normal: number[] = [];
  index: number[] = [];

  point(x: number, y: number, z: number, nx: number, ny: number, nz: number) {
    this.normal.push(nx, ny, nz);
    return this.position.push(x / 1000, y / 1000, z / 1000) / 3 - 1;
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.normal, 3));
    g.setIndex(this.index);
    return g;
  }
}

/** The same shape on the other side of the bike. */
export function mirrored(source: THREE.BufferGeometry) {
  const g = source.clone();
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const n = g.getAttribute('normal') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { p.setZ(i, -p.getZ(i)); n.setZ(i, -n.getZ(i)); }
  const idx = g.getIndex();
  if (!idx) {
    // Without an index the winding is turned round by swapping two corners of every triangle
    for (const a of Object.values(g.attributes) as THREE.BufferAttribute[]) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) {
      const t = a.getComponent(i + 1, k);
      a.setComponent(i + 1, k, a.getComponent(i + 2, k));
      a.setComponent(i + 2, k, t);
    }
    return g;
  }
  for (let i = 0; i < idx.count; i += 3) {
    const b = idx.getX(i + 1);
    idx.setX(i + 1, idx.getX(i + 2));
    idx.setX(i + 2, b);
  }
  return g;
}

/** Joins geometries into one draw call. Only position, normal and uv are kept. */
export function joinGeometries(list: THREE.BufferGeometry[]) {
  let verts = 0, tris = 0;
  for (const g of list) {
    verts += g.getAttribute('position').count;
    tris += g.getIndex()?.count ?? g.getAttribute('position').count;
  }
  const position = new Float32Array(verts * 3), normal = new Float32Array(verts * 3), uv = new Float32Array(verts * 2), index = new Uint32Array(tris);
  let v = 0, t = 0;
  for (const g of list) {
    const p = g.getAttribute('position'), n = g.getAttribute('normal'), u = g.getAttribute('uv');
    position.set(p.array, v * 3);
    normal.set(n.array, v * 3);
    if (u) uv.set(u.array, v * 2);
    const idx = g.getIndex(), count = idx ? idx.count : p.count;
    for (let i = 0; i < count; i++) index[t + i] = v + (idx ? idx.array[i] : i);
    v += p.count;
    t += count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(index, 1));
  return out;
}
