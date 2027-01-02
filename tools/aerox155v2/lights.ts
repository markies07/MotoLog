import { Kit, around, decal, lathe, loft, stroke, type V3 } from '../moto3d/parts';
import { panel, type Cage } from '../moto3d/subd';
import { bowl } from '../pcx160/lights';
import { LAMP, STRIPS } from './bodywork';
import { measured, seen } from './photo';

/** A lamp on both sides: the hollow behind its outline, fluted reflectors with their bulbs, and the clear cover. Reflectors: [outer top, inner top, inner bottom, outer bottom]. */
export function lampUnit(kit: Kit, outline: Record<string, V3>, where: (p: V3) => V3, reflectors: V3[][], deep = 60) {
  const edge = Object.keys(outline), rim = edge.map(n => where(outline[n])), n = rim.length, out: V3 = [1, 0, 0.5];
  const mid = [0, 1, 2].map(k => rim.reduce((s, p) => s + p[k], 0) / n) as V3;
  const back = rim.map(([x, y, z]): V3 => [x - deep, mid[1] + (y - mid[1]) * 0.86, Math.max(mid[2] + (z - mid[2]) * 0.9, 6)]);
  const floor = [0, 1, 2].map(k => back.reduce((s, p) => s + p[k], 0) / n) as V3;
  const fan = (tail: string) => edge.map((a, i) => `${a}${tail} ${edge[(i + 1) % n]}${tail} m${tail}`);
  kit.panel({ out, v: { ...Object.fromEntries(edge.flatMap((a, i) => [[a, rim[i]], [`${a}_`, back[i]]])), m_: floor }, f: [...edge.map((a, i) => { const b = edge[(i + 1) % n]; return `${a} ${b} ${b}_ ${a}_`; }), ...fan('_')], corner: [...edge, ...edge.map(a => `${a}_`)].join(' ') }, 'bezel', { mirror: 'copy', levels: 2 });
  for (const unit of reflectors) {
    const q = unit.map(([x, y, z]) => where([x - 7, y, z])), wide = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1], q[1][2] - q[0][2]);
    kit.both('reflector', bowl(q, Math.min(24, deep * 0.5), Math.max(4, Math.round(wide / 11)), 5));
    const mid = [0, 1, 2].map(k => q.reduce((s, p) => s + p[k], 0) / 4) as V3;
    kit.both('headlamp', lathe([[0, 0], [8, 0], [9, 6], [6, 12], [0, 14]], [mid[0] - 22, mid[1], mid[2]], [1, 0, 0.1], 18, 50));
    // Thin bright frame round each unit
    kit.both('silver', ...q.map((p, k) => { const n = q[(k + 1) % 4]; return loft([p, n].map(([x, y, z]): V3[] => [[x - 1, y - 1, z], [x + 1, y - 1, z], [x + 1, y + 1, z], [x - 1, y + 1, z]])); }));
  }
  const lens = panel({ out, v: { ...Object.fromEntries(edge.map((a, i) => [a, rim[i]])), m: mid }, f: fan(''), corner: edge.join(' '), seam: [[...edge, edge[0]].join(' ')] }, { mirror: 'copy', levels: 2, seamWidth: 3 });
  kit.add('lens', lens.skins[0]).add('seam', lens.seams!);
}

export function headlight(kit: Kit) {
  lampUnit(kit, LAMP, seen, [[[566, 806, 158], [612, 800, 98], [656, 726, 110], [600, 772, 156]], [[616, 798, 92], [698, 734, 17], [692, 704, 18], [662, 722, 106]]]);
  kit.panel(STRIPS, 'drl', { mirror: 'copy', lip: 5, levels: 2 });
}

/** Indicators set into the inner corner of the fairing: the corners of the lens, seen from the front. */
export const frontSignals = (kit: Kit) => signalLamps(kit, ([[594, 610, 197], [588, 616, 154], [503, 545, 162], [503, 536, 210]] as V3[]).map(seen));
export function signalLamps(kit: Kit, q: V3[]) {
  kit.both('signal', loft([q.map(([x, y, z]): V3 => [x - 12, y + 4, z]), q.map(([x, y, z]): V3 => [x + 1, y - 2, z]), q.map(([x, y, z], i): V3 => [x + 5, y - 8, z + [-6, 6, 6, -6][i]])], { angle: 30 }));
  // Amber bulb behind the ribs
  const at = (u: number, v: number) => [0, 1, 2].map(k => (q[0][k] * (1 - u) + q[3][k] * u) * (1 - v) + (q[1][k] * (1 - u) + q[2][k] * u) * v) as V3;
  kit.both('amber', ...around(5, i => { const v = 0.24 + i * 0.12, bar = (u: number, w: number, d: number) => { const [x, y, z] = at(u, v + w); return [x + d, y - 1.6 * d, z] as V3; }; return loft([0.2, 0.78].map(u => [bar(u, -0.034, 3), bar(u, 0, 6.4), bar(u, 0.034, 3)]), { angle: 30 }); }));
  kit.both('seam', ...q.map((p, i) => { const n = q[(i + 1) % 4]; return loft([p, n].map(([x, y, z]): V3[] => [[x - 1.5, y - 1.5, z], [x + 2, y - 2, z], [x + 1.5, y + 1.5, z]])); }));
}

/** Almond-shaped indicators on short stalks beside the plate holder. */
export function rearSignals(kit: Kit, [x, y, z]: V3 = [-838, 758, 86]) {
  const ring = (d: number, w: number, h: number): V3[] => around(16, i => { const a = (i / 16) * Math.PI * 2; return [x + Math.cos(a) * w, y + Math.sin(a) * h, z + d]; });
  kit.both('satin', loft([ring(-44, 9, 8), ring(0, 10, 9), ring(4, 17, 15)], { angle: 35 }));
  kit.both('signal', loft([ring(4, 17, 15), ring(12, 22, 19), ring(28, 23, 19), ring(46, 17, 12), ring(58, 6, 3)], { angle: 60 }));
}

/** Tail lamp between the tips of the tail: seen from behind, [z, y] and how far back. */
const TAIL_LAMP: Cage = measured({
  out: [-1, 0, 0],
  v: { a0: [-806, 893, 0], a1: [-806, 893, 34], a2: [-810, 907, 52], a3: [-794, 896, 65], b3: [-766, 859, 57], b0: [-766, 855, 0], m1: [-796, 880, 36], m0: [-796, 880, 0], m3: [-782, 878, 62] },
  f: ['a0 a1 m1 m0', 'a1 a2 m1', 'a2 a3 m3 m1', 'm0 m1 b3 b0', 'm1 m3 b3'],
  c: [['m0 m1 a2', 2]],
  corner: 'a1 a2 a3 b3',
  seam: ['a0 a1 a2 a3 m3 b3 b0'],
});

export function tailLight(kit: Kit, lamp = TAIL_LAMP, lines: [number, number][][] = [[[0, 889], [36, 889], [54, 900]], [[0, 877], [58, 879]], [[0, 867], [58, 869]]]) {
  const { skins, seams } = panel(lamp, { mirror: 'weld' });
  kit.add('tail', skins[0]).add('seam', seams!);
  const glow = (list: [number, number][][], width: number) => list.flatMap(line => [line, line.map(([z, y]): [number, number] => [-z, y])]).flatMap(line => stroke(line.map(([z, y]): [number, number] => [z, seen([-790, y, z])[1]]), width)), behind = { at: [0, 0, 0] as V3, right: [0, 0, 1] as V3, up: [0, 1, 0] as V3 };
  kit.add('tailCore', decal(skins[0], glow(lines.slice(0, 1), 5), 0.8, behind)).add('brake', decal(skins[0], glow(lines.slice(1), 6), 0.8, behind));
}

