import { Kit, bolt, box, loft, type V3 } from '../moto3d/parts';
import { Builder, ribbon, type Cage } from '../moto3d/subd';
import * as THREE from 'three';

/** Clear front lens, right half: fills the opening between the cowl and the centre panel. */
const LENS: Cage = {
  out: [1, 0.3, 0.3],
  v: {
    // Edge along the centre panel
    dt: [508, 897, 208], d1: [547, 867, 195], d2: [588, 834, 181], d3: [623, 804, 167], d4: [656, 777, 155], t1: [682, 758, 122], d5: [709, 739, 89], t2: [737, 721, 62], d6: [764, 703, 37], d7: [770, 703, 0],
    // Edge along the cowl
    mt: [486, 904, 227], l40: [461, 908, 243], l42: [545, 837, 225], l43: [581, 805, 216], l44: [617, 773, 206], l45: [643, 753, 202], l46: [674, 723, 193], l47: [682, 705, 187], l48: [693, 677, 177],
    b0: [706, 656, 164], b2: [725, 642, 133], b3: [736, 633, 110], b4: [750, 626, 87], b5: [762, 620, 64], b6: [769, 617, 41], b7: [774, 615, 0],
    // Bulge
    m1: [548, 854, 213], m2: [587, 822, 202], m3: [623, 791, 190], m4: [653, 767, 182],
    u4: [684, 740, 162], u3: [711, 722, 125], u2: [736, 708, 88], u1: [760, 693, 61], u0b: [778, 683, 37], u0: [785.6, 680, 0],
    v4: [702, 700, 165], v3: [728, 682, 130], v2: [753, 668, 93], v1: [774, 655, 63], v0b: [786, 652, 38], v0: [793, 651, 0],
  },
  f: [
    'dt mt m1 d1', 'mt l40 l42 m1', 'd1 m1 m2 d2', 'm1 l42 l43 m2', 'd2 m2 m3 d3', 'm2 l43 l44 m3', 'd3 m3 m4 d4', 'm3 l44 l45 m4', 'd4 m4 u4 u3 t1', 'm4 l45 l46 u4', 'u4 l46 l47 v4', 'v4 l47 l48 b0',
    'u4 v4 v3 u3', 'v4 b0 b2 v3', 't1 u3 u2 d5', 'u3 v3 v2 u2', 'v3 b2 b3 v2', 'v2 b3 b4 b5 v1', 'd5 u2 u1 t2', 'u2 v2 v1 u1', 't2 u1 u0b d6', 'u1 v1 v0b u0b', 'v1 b5 b6 v0b', 'd6 u0b u0 d7', 'u0b v0b v0 u0', 'v0b b6 b7 v0',
  ],
  corner: 'dt l40 d4 d6',
  seam: ['l40 l42 l43 l44 l45 l46 l47 l48 b0 b2 b3 b4 b5 b6 b7', 'l40 mt dt d1 d2 d3 d4 t1 d5 t2 d6 d7'],
};

/** Dark housing behind the lens: straight walls round the opening and a floor that is deepest behind the lamps. */
const HOUSING: Cage = (() => {
  const v = { ...LENS.v }, f: string[] = [];
  const edges = LENS.seam!.map(chain => chain.split(' '));
  for (const [name, [x, y, z]] of Object.entries(LENS.v)) {
    const t = Math.min(Math.max((x - 590) / 90, 0), 1), depth = 15 + t * (x > 740 ? 95 : 66);
    v[`${name}_`] = [x - depth * (0.55 + 0.42 * t), y - depth * (0.4 - 0.3 * t), z - Math.sign(z) * depth * (0.73 - 0.6 * t)];
  }
  for (const chain of edges) chain.forEach((b, i) => i && f.push(`${chain[i - 1]} ${b} ${b}_ ${chain[i - 1]}_`));
  for (const face of LENS.f) f.push(face.split(' ').map(n => `${n}_`).join(' '));
  return { out: LENS.out, v, f, c: edges.map(chain => [chain.map(n => `${n}_`).join(' '), 2]), corner: LENS.corner };
})();

/** Light guide that runs down the arm and along the centre panel. First skin: indicator, second: daytime light, third: the unlit piece in the middle. */
const GUIDE: Cage = {
  out: [1, 0.3, 0.3],
  v: {
    // Outer/lower edge and inner/upper edge, top of the arm to the centre line
    o0: [469, 898, 235], o1: [505, 866, 226], o2: [541, 836, 218], o3: [578, 803, 208], o4: [607, 776, 199], o5: [619, 767, 192], o6: [655, 747, 159], o7: [689, 726, 123], o8: [715, 704, 88], o9: [743, 682, 54], o10: [764, 652, 17], o11: [766, 649, 0],
    i0: [491, 893, 215], i1: [516, 874, 208], i2: [545, 851, 199], i3: [585, 817, 186], i4: [617, 792, 174], i5: [645, 780, 158], i6: [674, 762, 128], i7: [701, 741, 97], i8: [729, 721, 66], i9: [756, 698, 37], i10: [762, 696, 18], i11: [764, 696, 0],
    // Slightly raised middle
    k0: [482, 897, 227], k1: [513, 873, 220], k2: [546, 846, 211], k3: [584, 813, 200], k4: [615, 786, 190], k5: [636, 776, 178], k6: [668, 757, 147], k7: [698, 736, 113], k8: [725, 715, 80], k9: [754, 692, 47], k10: [766, 677, 20], k11: [769, 675, 0],
  },
  f: ['o0 o1 k1 k0', 'k0 k1 i1 i0', 'o1 o2 k2 k1', 'k1 k2 i2 i1', 'o2 o3 k3 k2', 'k2 k3 i3 i2', '#1', 'o3 o4 k4 k3', 'k3 k4 i4 i3', 'o4 o5 k5 k4', 'k4 k5 i5 i4', 'o5 o6 k6 k5', 'k5 k6 i6 i5', 'o6 o7 k7 k6', 'k6 k7 i7 i6', 'o7 o8 k8 k7', 'k7 k8 i8 i7', 'o8 o9 k9 k8', 'k8 k9 i9 i8', '#2', 'o9 o10 k10 k9', 'k9 k10 i10 i9', 'o10 o11 k11 k10', 'k10 k11 i11 i10'],
  c: [['o3 o4 o5 o6', 1.5]],
  corner: 'o0 i0 o4 i9 o10',
};

/** Mirror bowl of one LED unit, made of small dished cells. The rim runs top outer, top inner, bottom inner, bottom outer. */
export function bowl([a, b, c, d]: V3[], depth: number, columns: number, rows: number, ahead = 1) {
  const out = new Builder();
  const at = (u: number, v: number) => {
    const sink = depth * (1 - (2 * u - 1) ** 4) * (1 - (2 * v - 1) ** 4);
    return new THREE.Vector3(...[0, 1, 2].map(k => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (d[k] * (1 - u) + c[k] * u) * v - (k === 0 ? sink * ahead : k === 2 ? sink * 0.12 : 0)) as V3);
  };
  for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) {
    const corner = [[0, 0], [1, 0], [1, 1], [0, 1]], q = corner.map(([m, n]) => at((i + 0.008 + m * 0.984) / columns, (j + 0.008 + n * 0.984) / rows));
    const across = q[1].clone().sub(q[0]).normalize(), down = q[3].clone().sub(q[0]).normalize(), face = down.clone().cross(across).normalize();
    if (face.x * ahead < 0) face.negate();
    // The corners of a cell look away from each other, which gives a multi-reflector its sparkle
    const ids = q.map((p, k) => {
      const n = face.clone().addScaledVector(across, (corner[k][0] - 0.5) * 0.9).addScaledVector(down, (corner[k][1] - 0.5) * 0.9).normalize();
      return out.point(p.x, p.y, p.z, n.x, n.y, n.z);
    });
    out.index.push(...(ahead > 0 ? [ids[0], ids[2], ids[1], ids[0], ids[3], ids[2]] : [ids[0], ids[1], ids[2], ids[0], ids[2], ids[3]]));
  }
  return out.geometry();
}

/** Everything behind the front lens, plus the lens itself. */
export function headlight(kit: Kit) {
  kit.panel(HOUSING, 'bezel', { mirror: 'weld', levels: 2 });
  kit.panel(GUIDE, ['signal', 'drl', 'guide'], { mirror: 'weld', lip: 7 });
  const outer: V3[] = [[672, 721, 158], [694, 698, 101], [716, 634, 103], [694, 657, 147]];
  const inner: V3[] = [[697, 696, 96], [736, 649, 21], [741, 622, 38], [719, 632, 98]];
  kit.both('reflector', bowl(outer, 30, 5, 5), bowl(inner, 28, 6, 4));
  // LED emitters at the top of each unit
  kit.both('headlamp', bolt([676, 706, 136], [1, -0.35, 0.1], 4, 4, false), bolt([698, 676, 74], [1, -0.35, 0.05], 4, 4, false));
  // Bright trim that frames the unit below and outside
  const rim: V3[] = [[676, 708, 168], [683, 690, 164], [692, 666, 158], [702, 650, 146], [716, 638, 120], [728, 630, 95], [739, 622, 66], [746, 617, 42]];
  kit.both('chrome', loft(rim.map(([x, y, z]): V3[] => [[x, y, z], [x + 5, y - 4, z + 3], [x + 1, y - 6, z + 4], [x - 4, y - 2, z + 1]]), { angle: 20 }));
  kit.panel(LENS, 'lens', { mirror: 'weld', seamWidth: 1.6 }, 'void');
}

/** Rear lamp, right half. First skin: running light, second: brake bar, third: dark red rim. */
const TAIL_LAMP: Cage = {
  out: [-1, -0.8, 0],
  v: {
    t0: [-965, 807, 0], t1: [-958, 806, 40], t2: [-950, 805, 58], t3: [-935, 803, 80], t4: [-885, 796, 118], t5: [-840, 789, 139], tip: [-793, 783, 153],
    // Edge of the brake bar
    u0: [-959, 800, 0], u1: [-952, 799, 38], u2: [-943, 797, 58],
    m0: [-938, 777, 0], m1: [-932, 777, 38], m2: [-926, 784, 62],
    // Wing, inside the dark rim
    r3: [-928, 798, 80], r4: [-884, 791, 114], r5: [-843, 786, 134],
    s2: [-914, 766, 62], s3: [-896, 773, 84], s4: [-857, 771, 115], s5: [-826, 771, 135],
    v0: [-915, 756, 0], v1: [-911, 757, 41],
    b0: [-907, 749, 0], b1: [-905, 751, 43], b2: [-899, 757, 62], b3: [-882, 765, 90], b4: [-855, 766, 117], b5: [-820, 764, 135], b6: [-807, 773, 147],
  },
  f: [
    'm0 m1 v1 v0', 'm1 m2 s2 v1', 'm2 r3 s3 s2', 'r3 r4 s4 s3', 'r4 r5 s5 s4', '#1', 'u0 u1 m1 m0', 'u1 u2 m2 m1',
    '#2', 't0 t1 u1 u0', 't1 t2 u2 u1', 't2 t3 r3 m2 u2', 't3 t4 r4 r3', 't4 t5 r5 r4', 't5 tip b6 s5 r5', 'v0 v1 b1 b0', 'v1 s2 b2 b1', 's2 s3 b3 b2', 's3 s4 b4 b3', 's4 s5 b5 b4', 's5 b6 b5',
  ],
  c: [['m0 m1 m2', 3.7], ['u0 u1 u2 m2', 3.7], ['m2 r3 r4 r5 s5 s4 s3 s2 v1 v0', 3.7]],
  corner: 'tip t1 t3 b1 b2 b6 m1 m2 u2 r3 r5 s5 s2 v1',
};

/** Rear indicator, right side. */
const REAR_SIGNAL: Cage = {
  out: [-1, -0.6, 0.6],
  v: {
    a: [-893, 749, 62], b: [-878, 762, 92], c: [-862, 765, 112], d: [-848, 759, 129], e: [-826, 732, 145], f: [-805, 706, 155],
    g: [-826, 703, 141], h: [-843, 710, 119], i: [-864, 725, 94], m: [-868, 746, 98], n: [-849, 735, 122],
  },
  f: ['a b m i', 'b c n m', 'c d e n', 'm n h i', 'n e f g h'],
  c: [['b m i', 3.7], ['c n h', 2.5]],
  corner: 'a d f g',
  seam: ['a b c d e f g h i a'],
};

export function tailLight(kit: Kit) {
  kit.panel(TAIL_LAMP, ['tail', 'brake', 'redLens'], { mirror: 'weld' });
  // Indicators: dark housing, faceted reflector and a clear cover
  kit.panel(REAR_SIGNAL, 'bezel', { mirror: 'copy', levels: 2, offset: -7, seamWidth: 2.2 });
  kit.both('signal', bowl([[-846, 757, 131], [-878, 757, 90], [-848, 711, 117], [-807, 706, 154]], 5, 7, 6, -1));
  kit.panel({ ...REAR_SIGNAL, seam: undefined }, 'lens', { mirror: 'copy', levels: 2 });
  // Bright line inside the running light
  const line: V3[] = [[-835, 778, 135], [-868, 781, 116], [-911, 785.5, 84], [-920.5, 775, 62], [-922, 767.5, 40], [-927.5, 767, 0], [-922, 767.5, -40], [-920.5, 775, -62], [-911, 785.5, -84], [-868, 781, -116], [-835, 778, -135]];
  kit.add('tailCore', ribbon(line, line.map(([, , z]): V3 => { const t = Math.min(Math.abs(z) / 100, 1); return [-0.88 + t * 0.2, -0.45, Math.sign(z) * t * 0.45]; }), 8, 3));
  // Dark backing, so no daylight shows between the lamps and the panels round them
  const back: V3[] = [[-945, 801, 0], [-938, 800, 56], [-918, 797, 82], [-872, 791, 118], [-826, 783, 142], [-800, 765, 146], [-792, 712, 150], [-815, 704, 138], [-833, 712, 117], [-852, 724, 92], [-884, 746, 58], [-894, 744, 0]];
  const ring = [...back, ...back.slice(1, -1).reverse().map(([x, y, z]): V3 => [x, y, -z])];
  kit.add('void', loft([ring.map(([x, y, z]): V3 => [x + 13, y - 1, z * 0.985]), ring.map(([x, y, z]): V3 => [x + 70, y - 4, z * 0.9])], { angle: 20 }));
  // Reflector on its black mount
  kit.add('plastic', box([16, 36, 104], [-822, 664, 0], [0, 0, -12], 5));
  kit.add('redLens', box([4, 25, 87], [-831, 663, 0], [0, 0, -12], 1.5));
}
