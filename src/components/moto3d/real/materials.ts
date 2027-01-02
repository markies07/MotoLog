import * as THREE from 'three';
import type { BikeColor, RealBike } from './bikes';

export type Mat =
  | 'paint' | 'plastic' | 'satin' | 'gloss' | 'rubber' | 'chrome' | 'alloy' | 'steel' | 'cast' | 'wheel' | 'guard' | 'void' | 'silver' | 'lcd' | 'ink' | 'arrow'
  | 'seat' | 'seatRib' | 'seam' | 'gap' | 'badge'
  | 'screen' | 'screenBand' | 'lens' | 'bezel' | 'reflector' | 'headlamp' | 'drl' | 'signal'
  | 'guide' | 'tailCore' | 'tail' | 'brake' | 'redLens' | 'smoke' | 'amber' | 'mirror' | 'meter' | 'white' | 'blue' | 'gold'
  | 'trim' | 'accent' | 'fork' | 'bracket' | 'stitch' | 'clear' | 'tft' | 'decal' | 'chin';

export type Materials = Record<Mat, THREE.Material>;

const std = (color: number, roughness: number, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

/** Clear plastic: black, so it only adds its own reflections to whatever is behind it. */
const clear = (extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...extra });

/** Lines that lie on a surface. They end just before its outline, where they would show through as dots. */
function line(color: THREE.ColorRepresentation) {
  const material = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vFacing;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvFacing = dot(normalize(normalMatrix * normal), normalize(-mvPosition.xyz));');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vFacing;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vFacing < 0.12) discard;');
  };
  return material;
}

/** The standard look, changed to suit the bike and the colour it is painted in. */
export function createMaterials(color: string, bike: RealBike): Materials {
  const materials = standard(color);
  const own: BikeColor | undefined = bike.colors.find(c => c.hex === color.toLowerCase());
  for (const finishes of [bike.finish, own?.finish]) for (const [name, { color: tint, ...rest }] of Object.entries(finishes ?? {})) {
    const material = materials[name as Mat] as THREE.MeshPhysicalMaterial;
    Object.assign(material, rest);
    if (tint !== undefined) material.color.set(tint);
  }
  return materials;
}

function standard(color: string): Materials {
  return {
    paint: new THREE.MeshPhysicalMaterial({ color, metalness: 0.2, roughness: 0.44, clearcoat: 1, clearcoatRoughness: 0.04, side: THREE.DoubleSide }),
    plastic: std(0x242527, 0.55, 0, { side: THREE.DoubleSide }),
    satin: std(0x242528, 0.34, 0.25),
    gloss: new THREE.MeshPhysicalMaterial({ color: 0x101113, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide }),
    rubber: std(0x34353a, 0.55, 0),
    chrome: std(0xd9dde0, 0.14, 1),
    alloy: std(0xb4b9bc, 0.42, 0.5, { side: THREE.DoubleSide }),
    steel: std(0xe4e5e2, 0.42, 0.25, { side: THREE.DoubleSide }),
    cast: std(0x7d8185, 0.6, 0.6, { side: THREE.DoubleSide }),
    wheel: new THREE.MeshPhysicalMaterial({ color: 0x1f2023, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.16, side: THREE.DoubleSide }),
    guard: std(0x3a3b3e, 0.5, 0.1, { side: THREE.DoubleSide }),
    void: new THREE.MeshBasicMaterial({ color: 0x0d0e0f }),
    silver: std(0x8f9396, 0.4, 0.5, { side: THREE.DoubleSide }),
    lcd: std(0x0a1238, 0.3, 0, { emissive: 0x10207a, emissiveIntensity: 0.6 }),
    ink: new THREE.MeshBasicMaterial({ color: 0xe9ecd8 }),
    arrow: std(0x0f5c33, 0.4, 0, { emissive: 0x18e070, emissiveIntensity: 0 }),
    seat: std(0x26282b, 0.75, 0, { side: THREE.DoubleSide }),
    seatRib: std(0x1f2022, 0.8, 0, { side: THREE.DoubleSide }),
    seam: line(0x08090a),
    // Gaps between painted panels: the paint colour in deep shade
    gap: line(new THREE.Color(color).multiplyScalar(0.12)),
    badge: std(0xe6e9ec, 0.2, 0.9, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }),
    screen: new THREE.MeshPhysicalMaterial({ color: 0x33343c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }),
    screenBand: new THREE.MeshPhysicalMaterial({ color: 0x141316, roughness: 0.28, specularIntensity: 0.6, side: THREE.DoubleSide }),
    lens: clear({ envMapIntensity: 0.35 }),
    bezel: std(0x1d1e21, 0.35, 0.2, { side: THREE.DoubleSide, envMapIntensity: 0.7 }),
    reflector: std(0xc9d0d6, 0.14, 1, { side: THREE.DoubleSide, envMapIntensity: 0.6, emissive: 0xe9f2ff, emissiveIntensity: 0 }),
    headlamp: std(0xffffff, 0.2, 0, { emissive: 0xf3f8ff, emissiveIntensity: 0 }),
    guide: new THREE.MeshPhysicalMaterial({ color: 0x828c98, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.6, emissive: 0xe9f2ff, emissiveIntensity: 0, side: THREE.DoubleSide }),
    drl: new THREE.MeshPhysicalMaterial({ color: 0x8f9aa8, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.55, emissive: 0xf4f9ff, emissiveIntensity: 0, side: THREE.DoubleSide }),
    signal: new THREE.MeshPhysicalMaterial({ color: 0x8d949b, metalness: 0.4, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.7, emissive: 0xff8000, emissiveIntensity: 0, side: THREE.DoubleSide }),
    tail: new THREE.MeshPhysicalMaterial({ color: 0x7d0b12, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xff1206, emissiveIntensity: 0, envMapIntensity: 0.4, side: THREE.DoubleSide }),
    tailCore: std(0x9c1a1c, 0.4, 0, { emissive: 0xff7a34, emissiveIntensity: 0, envMapIntensity: 0.3, side: THREE.DoubleSide }),
    brake: new THREE.MeshPhysicalMaterial({ color: 0x5d070c, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0xff2a14, emissiveIntensity: 0, envMapIntensity: 0.4, side: THREE.DoubleSide }),
    redLens: new THREE.MeshPhysicalMaterial({ color: 0x860c16, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.4, side: THREE.DoubleSide }),
    smoke: clear({ side: THREE.DoubleSide }),
    amber: new THREE.MeshPhysicalMaterial({ color: 0xf07a00, roughness: 0.25, clearcoat: 1, emissive: 0x7a3200, emissiveIntensity: 0.4, side: THREE.DoubleSide }),
    mirror: std(0xd5dde4, 0.03, 1, { side: THREE.DoubleSide }),
    meter: std(0x0a0d12, 0.15, 0),
    white: std(0xeef0f2, 0.5, 0, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }),
    // Large lettering that changes with the colour of the bike
    decal: std(0x8f9396, 0.45, 0.2, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }),
    // Black frame under the headlights that is painted on some versions
    chin: std(0x1d1e21, 0.4, 0.15, { side: THREE.DoubleSide }),
    blue: std(0x1f6fd1, 0.4, 0),
    gold: std(0xb98b4a, 0.35, 0.8),
    // Coarse dark plastic, a little lighter than the rest
    trim: std(0x303236, 0.5, 0.1, { side: THREE.DoubleSide }),
    accent: std(0xb9bcc1, 0.42, 0.45, { side: THREE.DoubleSide }),
    fork: std(0x242528, 0.34, 0.25),
    bracket: std(0xb4b9bc, 0.42, 0.5, { side: THREE.DoubleSide }),
    stitch: line(0x8c9096),
    clear: new THREE.MeshPhysicalMaterial({ color: 0xc9d2da, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }),
    tft: std(0xe9ead8, 0.3, 0, { emissive: 0xe9ead8, emissiveIntensity: 0.35 }),
  };
}
