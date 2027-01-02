// Builds public/models/<bike>.glb, one of the true-to-life motorcycles shown on the dashboard card.
//
//   node tools/moto3d/build.mjs adv160            the real thing, about half a minute
//   node tools/moto3d/build.mjs adv160 --draft    grainy light, for trying out changes to the shape
//
// It runs the TypeScript model in tools/<bike>, works out how much light reaches every point
// (baked ambient occlusion), drops the triangles nobody would miss and writes one compact GLB.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Worker } from 'node:worker_threads';
import { MeshoptEncoder } from 'meshoptimizer/encoder'; // comes with @types/three
import ts from 'typescript';
import { buildTree } from './light.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '../..');
const tools = path.join(root, 'tools'), bike = process.argv[2];
const bikes = fs.readdirSync(tools).filter(name => fs.existsSync(path.join(tools, name, 'assemble.ts')));
if (!bikes.includes(bike)) { console.error(`Which bike? One of: ${bikes.join(', ')}`); process.exit(1); }
const cache = path.join(root, 'node_modules/.cache/moto3d', bike);
const target = path.join(root, `public/models/${bike}.glb`);

/** Lines and lettering that lie on a surface: they throw no shadow. */
const FLAT = new Set(['seam', 'gap', 'ink', 'badge', 'white', 'blue', 'amber', 'arrow', 'tailCore', 'headlamp', 'lens', 'stitch', 'clear', 'decal']);
/** Drawn from both sides, so the inside needs its own shading. */
const BOTH_SIDES = new Set(['paint', 'plastic', 'seat', 'seatRib', 'silver', 'alloy', 'guard', 'screen', 'screenBand', 'bezel', 'steel', 'cast', 'wheel', 'trim', 'accent', 'clear', 'chin']);
/** Shiny enough for coarse normals to show. */
const GLOSSY = new Set(['paint', 'screen', 'screenBand', 'lens', 'mirror', 'chrome', 'guide', 'drl', 'signal', 'tail', 'brake', 'redLens', 'reflector', 'clear']);
/** How the materials look in an ordinary GLB viewer; the app replaces them: [red, green, blue, metalness, roughness]. */
const LOOK = { paint: [0.27, 0.32, 0.34, 0.3, 0.35], seat: [0.035, 0.038, 0.043, 0, 0.8], chrome: [0.7, 0.72, 0.74, 1, 0.15], alloy: [0.56, 0.59, 0.61, 0.6, 0.4], steel: [0.54, 0.56, 0.58, 0.8, 0.35], silver: [0.45, 0.48, 0.5, 0.55, 0.42], badge: [0.7, 0.72, 0.74, 0.9, 0.2], white: [0.85, 0.86, 0.88, 0, 0.5], ink: [0.8, 0.83, 0.68, 0, 0.5], lcd: [0.01, 0.02, 0.15, 0, 0.3], drl: [0.7, 0.75, 0.8, 0, 0.3], guide: [0.4, 0.44, 0.48, 0, 0.3], signal: [0.3, 0.33, 0.36, 0.4, 0.3], reflector: [0.75, 0.8, 0.84, 1, 0.12], headlamp: [1, 1, 1, 0, 0.2], tail: [0.35, 0.003, 0.005, 0, 0.3], tailCore: [1, 0.15, 0.03, 0, 0.4], brake: [0.12, 0.002, 0.003, 0, 0.3], redLens: [0.08, 0.002, 0.003, 0, 0.2], gold: [0.48, 0.26, 0.07, 0.8, 0.35], amber: [0.87, 0.19, 0, 0, 0.25], blue: [0.01, 0.16, 0.63, 0, 0.4], arrow: [0.005, 0.1, 0.03, 0, 0.4], mirror: [0.67, 0.72, 0.78, 1, 0.05], accent: [0.48, 0.5, 0.53, 0.45, 0.42], bracket: [0.56, 0.59, 0.61, 0.6, 0.4], stitch: [0.26, 0.28, 0.3, 0, 0.6], clear: [0.6, 0.65, 0.7, 0, 0.05], tft: [0.8, 0.82, 0.68, 0, 0.3] };

/** Rays per point. */
const RAYS = process.argv.includes('--draft') ? 60 : 360;
const clock = Date.now();
const log = text => console.log(`${((Date.now() - clock) / 1000).toFixed(1).padStart(5)}s  ${text}`);

// ---- 1. The model ------------------------------------------------------------------------------

// All bikes, because they borrow parts from each other
for (const folder of ['moto3d', ...bikes]) {
  fs.mkdirSync(path.join(cache, folder), { recursive: true });
  for (const file of fs.readdirSync(path.join(tools, folder)).filter(f => f.endsWith('.ts'))) {
    const { outputText } = ts.transpileModule(fs.readFileSync(path.join(tools, folder, file), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
    fs.writeFileSync(path.join(cache, folder, file.replace(/\.ts$/, '.mjs')), outputText.replace(/from '(\.\.?\/[\w/-]+)'/g, "from '$1.mjs'"));
  }
}
const { assemble, AXLE } = await import(pathToFileURL(path.join(cache, bike, 'assemble.mjs')));

/** One mesh per moving group and material, in millimetres, with shared corners joined. */
const meshes = [];
for (const [group, kit] of Object.entries(assemble())) for (const [mat, g] of kit.finish()) {
  const mesh = weld(g.getAttribute('position').array, g.getAttribute('normal').array, g.getIndex().array);
  meshes.push({ group, mat, ...(FLAT.has(mat) || mat === 'void' ? mesh : splitLongEdges(mesh, 30)) });
}
const count = () => `${meshes.reduce((s, m) => s + m.t.length / 3, 0).toLocaleString('en')} triangles, ${meshes.reduce((s, m) => s + m.p.length / 3, 0).toLocaleString('en')} points`;
log(`modelled: ${count()}`);

function weld(position, normal, index) {
  const seen = new Map(), p = [], n = [], t = [];
  const id = new Int32Array(position.length / 3).fill(-1);
  const corner = i => {
    if (id[i] >= 0) return id[i];
    const x = position[i * 3] * 1000, y = position[i * 3 + 1] * 1000, z = position[i * 3 + 2] * 1000;
    const key = `${Math.round(x * 50)},${Math.round(y * 50)},${Math.round(z * 50)},${[0, 1, 2].map(k => Math.round(normal[i * 3 + k] * 300)).join()}`;
    let v = seen.get(key);
    if (v === undefined) { seen.set(key, (v = p.length / 3)); p.push(x, y, z); n.push(normal[i * 3], normal[i * 3 + 1], normal[i * 3 + 2]); }
    return (id[i] = v);
  };
  for (let i = 0; i < index.length; i += 3) {
    const a = corner(index[i]), b = corner(index[i + 1]), c = corner(index[i + 2]);
    if (a !== b && b !== c && c !== a) t.push(a, b, c);
  }
  return { p, n, t };
}

/** Cuts long edges in half until none is left, so that shading can change along big flat faces. */
function splitLongEdges({ p, n, t }, limit) {
  for (;;) {
    const middle = new Map(), next = [];
    const cut = (a, b) => {
      if (Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]) <= limit) return -1;
      const key = Math.min(a, b) * 2 ** 22 + Math.max(a, b);
      let m = middle.get(key);
      if (m === undefined) {
        middle.set(key, (m = p.length / 3));
        const q = [0, 1, 2].map(k => n[a * 3 + k] + n[b * 3 + k]), l = Math.hypot(...q) || 1;
        p.push(...[0, 1, 2].map(k => (p[a * 3 + k] + p[b * 3 + k]) / 2));
        n.push(...q.map(k => k / l));
      }
      return m;
    };
    for (let i = 0; i < t.length; i += 3) {
      let [a, b, c] = [t[i], t[i + 1], t[i + 2]], [x, y, z] = [cut(a, b), cut(b, c), cut(c, a)];
      const cuts = (x >= 0) + (y >= 0) + (z >= 0);
      if (cuts === 0) next.push(a, b, c);
      else if (cuts === 3) next.push(a, x, z, x, b, y, z, y, c, x, y, z);
      else {
        // Turn the triangle until the odd edge comes first
        while (cuts === 1 ? x < 0 : x >= 0) [a, b, c, x, y, z] = [b, c, a, y, z, x];
        if (cuts === 1) next.push(a, x, c, x, b, c);
        else next.push(y, c, z, a, b, y, a, y, z);
      }
    }
    t = next;
    if (!middle.size) return { p, n, t };
  }
}

// ---- 2. Light ----------------------------------------------------------------------------------

const pool = Math.max(2, Math.min(os.cpus().length - 4, 10));
/** Runs a list of jobs on worker threads and returns their results in order. */
function run(shared, jobs) {
  return new Promise((resolve, reject) => {
    const results = new Array(jobs.length);
    let next = 0, done = 0;
    for (let i = 0; i < Math.min(pool, jobs.length); i++) {
      const worker = new Worker(new URL('./light.mjs', import.meta.url), { workerData: shared });
      const feed = () => { if (next < jobs.length) worker.postMessage({ id: next, ...jobs[next++] }); else worker.terminate(); };
      worker.on('message', ({ id, result }) => { results[id] = result; if (++done === jobs.length) resolve(results); feed(); });
      worker.on('error', reject);
      feed();
    }
  });
}
const share = array => { const s = new array.constructor(new SharedArrayBuffer(array.byteLength)); s.set(array); return s; };

/** Groups that not every colour or version has, so they must not darken what is behind them. */
const OPTIONAL = new Set(['reservoirs', 'special', 'wedge', 'chevron']);
const solid = groups => Float32Array.from(meshes.filter(m => groups(m.group) && !FLAT.has(m.mat)).flatMap(m => m.t.flatMap(v => [m.p[v * 3], m.p[v * 3 + 1], m.p[v * 3 + 2]])));
const trees = [solid(g => !AXLE[g] && !OPTIONAL.has(g)), solid(g => g === 'frontWheel'), solid(g => g === 'rearWheel')].map(tri => Object.fromEntries(Object.entries(buildTree(tri)).map(([k, a]) => [k, share(a)])));

// The floor first: its shade also darkens whatever looks down on it
const floor = { x: -1500, z: -800, step: 25, columns: 121, rows: 65 };
floor.light = (await run({ trees, floor: { ...floor, light: null } }, Array.from({ length: floor.rows }, (_, row) => ({ job: 'floor', row, rays: RAYS * 2 })))).flatMap(r => [...r]);
floor.light = share(Float32Array.from(floor.light));
log('floor lit');

const jobs = [], slices = [];
for (const m of meshes) {
  const own = m.group === 'frontWheel' ? 1 : m.group === 'rearWheel' ? 2 : 0;
  for (let from = 0; from < m.p.length / 3; from += 1500) {
    const to = Math.min(from + 1500, m.p.length / 3);
    slices.push([m, from]);
    jobs.push({ job: 'light', p: Float32Array.from(m.p.slice(from * 3, to * 3)), n: Float32Array.from(m.n.slice(from * 3, to * 3)), own, axle: AXLE[m.group], back: BOTH_SIDES.has(m.mat), rays: RAYS });
  }
  m.a = new Float32Array((m.p.length / 3) * 2);
}
(await run({ trees, floor }, jobs)).forEach((a, i) => slices[i][0].a.set(a, slices[i][1] * 2));
log('model lit');

for (const m of meshes) {
  // Nothing ever sees these: every ray from all three corners ends right away
  const t = [];
  for (let i = 0; i < m.t.length; i += 3) if (FLAT.has(m.mat) || m.mat === 'void' || [0, 1, 2].some(k => m.a[m.t[i + k] * 2] > 0.004 || (BOTH_SIDES.has(m.mat) && m.a[m.t[i + k] * 2 + 1] > 0.004))) t.push(m.t[i], m.t[i + 1], m.t[i + 2]);
  m.t = t;
  // Take the grain out of the sampled light
  const sum = new Float32Array(m.a.length), near = new Uint16Array(m.a.length / 2);
  for (let i = 0; i < t.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = t[i + k], b = t[i + ((k + 1) % 3)];
    for (const [v, w] of [[a, b], [b, a]]) { near[v]++; sum[v * 2] += m.a[w * 2]; sum[v * 2 + 1] += m.a[w * 2 + 1]; }
  }
  near.forEach((c, v) => { if (c) for (const k of [0, 1]) m.a[v * 2 + k] = m.a[v * 2 + k] * 0.5 + (sum[v * 2 + k] / c) * 0.5; });
}

// The holes cut the brake discs into slivers, which would show as streaks: give each side one even light
for (const m of meshes.filter(m => m.mat === 'steel')) for (const side of [-1, 1]) {
  const face = Array.from({ length: m.p.length / 3 }, (_, v) => v).filter(v => m.n[v * 3 + 2] * side > 0.9), mean = [0, 1].map(k => face.reduce((s, v) => s + m.a[v * 2 + k], 0) / face.length);
  for (const v of face) m.a.set(mean, v * 2);
}

// ---- 3. Fewer triangles ------------------------------------------------------------------------

const slim = await run({}, meshes.map(m => ({
  job: 'simplify', p: Float32Array.from(m.p), n: Float32Array.from(m.n), a: m.a, t: Int32Array.from(m.t),
  limits: GLOSSY.has(m.mat) ? { point: 0.12, normal: 1.3, light: 0.035, edge: 70 } : { point: 0.25, normal: 3.5, light: 0.05, edge: 90 },
})));
slim.forEach((s, i) => Object.assign(meshes[i], s));
log(`simplified: ${count()}`);

// ---- 4. The file -------------------------------------------------------------------------------

const parts = [], views = [], accessors = [], materials = [], nodes = [];
let size = 0, unpacked = 0;
await MeshoptEncoder.ready;
/** Adds packed data. Buffer 1 does not exist: it only says where the data would be if it were not packed. */
const view = (data, stride, mode, target) => {
  const count = data.byteLength / stride, packed = MeshoptEncoder.encodeGltfBuffer(new Uint8Array(data.buffer, data.byteOffset, data.byteLength), count, stride, mode);
  views.push({
    buffer: 1, byteOffset: unpacked, byteLength: data.byteLength, target, ...(mode === 'ATTRIBUTES' && { byteStride: stride }),
    extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: size, byteLength: packed.length, byteStride: stride, count, mode } },
  });
  parts.push(Buffer.from(packed));
  size += packed.length;
  if (size % 4) { parts.push(Buffer.alloc(4 - (size % 4))); size += 4 - (size % 4); }
  unpacked += Math.ceil(data.byteLength / 4) * 4;
  return views.length - 1;
};
/** Sorts triangles and points so that neighbours follow each other, which packs best and draws fastest. */
const sorted = m => {
  const t = Uint32Array.from(m.t), [place, n] = MeshoptEncoder.reorderMesh(t, true, true);
  const move = (from, width) => { const to = new Float32Array(n * width); place.forEach((v, i) => { if (v < n) for (let k = 0; k < width; k++) to[v * width + k] = from[i * width + k]; }); return to; };
  return { ...m, t, p: move(m.p, 3), n: move(m.n, 3), a: move(m.a, 2) };
};
const material = name => {
  let i = materials.findIndex(m => m.name === name);
  if (i >= 0) return i;
  const alpha = { lens: 0.12, clear: 0.2 }[name];
  const [r, g, b, metallicFactor, roughnessFactor] = LOOK[name] ?? [0.025, 0.026, 0.029, 0, 0.6];
  i = materials.push({ name, doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [r, g, b, alpha ?? 1], metallicFactor, roughnessFactor }, ...(alpha && { alphaMode: 'BLEND' }) }) - 1;
  if (name === 'shadow') materials[i] = { name, alphaMode: 'BLEND', extensions: { KHR_materials_unlit: {} } };
  return i;
};
const u8 = x => Math.max(0, Math.min(255, Math.round(x * 255)));

const gltf = { asset: { version: '2.0', generator: `MotoLog tools/${bike}` }, extensionsUsed: ['KHR_mesh_quantization', 'KHR_materials_unlit', 'EXT_meshopt_compression'], extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression'], scene: 0, meshes: [] };
for (const group of new Set(meshes.map(m => m.group))) {
  const list = meshes.filter(m => m.group === group && m.t.length).map(sorted);
  // Positions are stored in steps of 0.1 mm from the middle of the group
  const lo = [0, 1, 2].map(k => list.reduce((s, m) => { for (let i = k; i < m.p.length; i += 3) s = Math.min(s, m.p[i]); return s; }, Infinity));
  const hi = [0, 1, 2].map(k => list.reduce((s, m) => { for (let i = k; i < m.p.length; i += 3) s = Math.max(s, m.p[i]); return s; }, -Infinity));
  const mid = lo.map((v, k) => (v + hi[k]) / 2), reach = 3.2767;
  const primitives = list.map(m => {
    const n = m.p.length / 3, fine = GLOSSY.has(m.mat), stride = fine ? 16 : 12;
    const data = new DataView(new ArrayBuffer(n * stride)), min = [32767, 32767, 32767], max = [-32767, -32767, -32767];
    for (let v = 0; v < n; v++) {
      const at = v * stride;
      for (let k = 0; k < 3; k++) {
        const q = Math.round((m.p[v * 3 + k] - mid[k]) * 10);
        data.setInt16(at + k * 2, q, true);
        min[k] = Math.min(min[k], q); max[k] = Math.max(max[k], q);
        if (fine) data.setInt16(at + 8 + k * 2, Math.round(m.n[v * 3 + k] * 2047) * 16, true); else data.setInt8(at + 8 + k, Math.round(m.n[v * 3 + k] * 127));
      }
      data.setUint8(at + 6, u8(m.a[v * 2])); data.setUint8(at + 7, u8(m.a[v * 2 + 1]));
    }
    const bufferView = view(data, stride, 'ATTRIBUTES', 34962);
    const accessor = a => accessors.push({ bufferView, count: n, normalized: true, ...a }) - 1;
    const attributes = { POSITION: accessor({ byteOffset: 0, componentType: 5122, type: 'VEC3', min, max }), NORMAL: accessor({ byteOffset: 8, componentType: fine ? 5122 : 5120, type: 'VEC3' }), _LIGHT: accessor({ byteOffset: 6, componentType: 5121, type: 'VEC2' }) };
    const wide = n > 65535;
    const indices = accessors.push({ bufferView: view(wide ? Uint32Array.from(m.t) : Uint16Array.from(m.t), wide ? 4 : 2, 'TRIANGLES', 34963), componentType: wide ? 5125 : 5123, count: m.t.length, type: 'SCALAR' }) - 1;
    return { attributes, indices, material: material(m.mat) };
  });
  gltf.meshes.push({ name: group, primitives });
  nodes.push({ name: group, mesh: gltf.meshes.length - 1, translation: mid.map(v => +(v / 1000).toFixed(6)), scale: [reach, reach, reach] });
}
{
  // Shade on the floor: black points that get more see-through the more light reaches them
  const fade = (i, n) => Math.min(1, (Math.min(i, n - 1 - i) / n) * 7);
  const shade = i => (1 - floor.light[i]) * fade(i % floor.columns, floor.columns) * fade(Math.floor(i / floor.columns), floor.rows);
  const id = new Map(), p = [], c = [], t = [];
  const point = i => { let v = id.get(i); if (v === undefined) { id.set(i, (v = p.length / 3)); p.push((floor.x + (i % floor.columns) * floor.step) / 1000, 0, (floor.z + Math.floor(i / floor.columns) * floor.step) / 1000); c.push(0, 0, 0, u8(shade(i))); } return v; };
  for (let r = 0; r + 1 < floor.rows; r++) for (let q = 0; q + 1 < floor.columns; q++) {
    const i = r * floor.columns + q, corners = [i, i + floor.columns, i + floor.columns + 1, i + 1];
    if (corners.some(k => u8(shade(k)))) { const [a, b, d, e] = corners.map(point); t.push(a, b, d, a, d, e); }
  }
  const min = [0, 1, 2].map(k => Math.min(...p.filter((_, i) => i % 3 === k))), max = [0, 1, 2].map(k => Math.max(...p.filter((_, i) => i % 3 === k)));
  const POSITION = accessors.push({ bufferView: view(Float32Array.from(p), 12, 'ATTRIBUTES', 34962), count: p.length / 3, componentType: 5126, type: 'VEC3', min: min.map(Math.fround), max: max.map(Math.fround) }) - 1;
  const COLOR_0 = accessors.push({ bufferView: view(Uint8Array.from(c), 4, 'ATTRIBUTES', 34962), count: p.length / 3, componentType: 5121, normalized: true, type: 'VEC4' }) - 1;
  const indices = accessors.push({ bufferView: view(Uint16Array.from(t), 2, 'TRIANGLES', 34963), count: t.length, componentType: 5123, type: 'SCALAR' }) - 1;
  gltf.meshes.push({ name: 'shadow', primitives: [{ attributes: { POSITION, COLOR_0 }, indices, material: material('shadow') }] });
  nodes.push({ name: 'shadow', mesh: gltf.meshes.length - 1 });
}
Object.assign(gltf, { scenes: [{ name: bike.toUpperCase(), nodes: nodes.map((_, i) => i) }], nodes, materials, accessors, bufferViews: views, buffers: [{ byteLength: size }, { byteLength: unpacked, extensions: { EXT_meshopt_compression: { fallback: true } } }] });

let json = JSON.stringify(gltf);
json = Buffer.from(json + ' '.repeat((4 - (Buffer.byteLength(json) % 4)) % 4));
const header = Buffer.alloc(20), chunk = Buffer.alloc(8);
header.writeUInt32LE(0x46546c67, 0); header.writeUInt32LE(2, 4); header.writeUInt32LE(28 + json.length + size, 8);
header.writeUInt32LE(json.length, 12); header.writeUInt32LE(0x4e4f534a, 16);
chunk.writeUInt32LE(size, 0); chunk.writeUInt32LE(0x004e4942, 4);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, Buffer.concat([header, json, chunk, ...parts]));
log(`${path.relative(root, target)}: ${(fs.statSync(target).size / 1e6).toFixed(2)} MB`);
