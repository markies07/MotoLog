import type { Mat } from './materials';

/** How one material differs from the standard look. */
export interface Finish { color?: number; roughness?: number; metalness?: number; clearcoat?: number; visible?: boolean }
type Finishes = Partial<Record<Mat, Finish>>;

export interface BikeColor {
  /** Saved with the motorcycle, so never change one: give a new colour a new value. */
  hex: string;
  name: string;
  /** Parts that come in another colour with this paint. */
  finish?: Finishes;
}

/** Sizes the bike moves by, in metres: +x is the front of the bike, y is up. */
export interface Chassis {
  frontAxle: [x: number, y: number];
  rearAxle: [x: number, y: number];
  tyre: number;
  /** Where the steering axis meets the ground, and its direction. */
  steering: { at: number; axis: [x: number, y: number] };
  /** The engine hangs from the frame here and swings about the rear axle. */
  engineMount: number;
  shock: { bottom: [x: number, y: number]; top: [x: number, y: number] };
}

export interface RealBike {
  /** Name of the file in public/models and of the folder in tools that it is built from. */
  id: string;
  match: RegExp;
  chassis: Chassis;
  /** The maker's own colours. Without them the rider picks from the general ones. */
  colors: BikeColor[];
  /** Differences that all colours share. */
  finish?: Finishes;
  /** Groups of the model that this version does not have. */
  hidden?: string[];
}

const MATTE: Finish = { roughness: 0.5, metalness: 0.3, clearcoat: 0.12 };
const RED_STITCHING: Finishes = { stitch: { color: 0xa8323a } };
/** Mio Sporty: the glossy colours have big graphics on a black tail, the matte ones a plain tail with a small badge. */
const plainTail = (color: number): Finishes => ({ paint: MATTE, accent: { ...MATTE, color }, badge: { visible: false }, gold: { visible: false }, bracket: { visible: true } });
const BRONZE_BRACKET: Finishes = { bracket: { color: 0xc4a26c, metalness: 0.4 } };

/** Motorcycles with a true-to-life model; every other one is drawn as a cartoon. */
export const REAL_BIKES: RealBike[] = [
  {
    id: 'pcx160',
    match: /pcx/i,
    chassis: {
      frontAxle: [0.6575, 0.25], rearAxle: [-0.6575, 0.25], tyre: 0.255,
      steering: { at: 0.7375, axis: [-0.4462, 0.8949] }, engineMount: -0.18,
      shock: { bottom: [-0.684, 0.428], top: [-0.618, 0.636] },
    },
    colors: [],
    // Only some versions have the gold shock reservoirs
    hidden: ['reservoirs'],
  },
  {
    id: 'adv160',
    match: /\badv/i,
    chassis: {
      frontAxle: [0.662, 0.263], rearAxle: [-0.662, 0.25], tyre: 0.259,
      steering: { at: 0.747, axis: [-0.4462, 0.8949] }, engineMount: -0.18,
      shock: { bottom: [-0.684, 0.452], top: [-0.63, 0.672] },
    },
    finish: { paint: MATTE, gold: { color: 0xd6a63c } },
    // Honda Philippines, 2026: the first three are the ABS version, the next two the RoadSync version
    colors: [
      { hex: '#2b2d30', name: 'Matte Gunpowder Black Metallic', finish: { ...RED_STITCHING, ...BRONZE_BRACKET } },
      { hex: '#eef0f2', name: 'Pearl Fadeless White', finish: { paint: { roughness: 0.4, metalness: 0.05, clearcoat: 1 }, badge: { color: 0x54585e } } },
      { hex: '#37492c', name: 'Matte Sabre Green Metallic', finish: { ...RED_STITCHING, ...BRONZE_BRACKET } },
      { hex: '#cdd0d1', name: 'Matte Pearl Crater White', finish: { badge: { color: 0xb8892f }, wheel: { color: 0x5d4632, metalness: 0.55 } } },
      { hex: '#5a4433', name: 'Quartz Brown Metallic', finish: { ...RED_STITCHING, ...BRONZE_BRACKET, badge: { color: 0xd9b13b } } },
      // The first version, 2022
      { hex: '#a5101b', name: 'Matte Solar Red Metallic', finish: { badge: { color: 0xc99a4b }, wheel: { color: 0x5d4632, metalness: 0.55 }, fork: { color: 0xa9adb1, metalness: 0.6, roughness: 0.4 } } },
    ],
  },
  {
    id: 'miosporty',
    // The Mio Sporty was also sold as the Soulty and, before that, as the Mio Amore; other Mios look different
    match: /\bmio.*(sporty|soulty|amore)/i,
    chassis: {
      frontAxle: [0.62, 0.238], rearAxle: [-0.62, 0.246], tyre: 0.242,
      steering: { at: 0.706, axis: [-0.4695, 0.8829] }, engineMount: -0.15,
      shock: { bottom: [-0.572, 0.346], top: [-0.528, 0.58] },
    },
    finish: { accent: { color: 0x121316, roughness: 0.25, metalness: 0.1 }, gold: { color: 0xe3b81c, metalness: 0.1 }, bracket: { visible: false }, badge: { color: 0xf1f3f5, metalness: 0.1, roughness: 0.45 } },
    // Yamaha Motor Philippines, 2026
    colors: [
      { hex: '#c20068', name: 'Magenta' },
      { hex: '#3d383f', name: 'Matt Black', finish: plainTail(0x3d383f) },
      { hex: '#0a84b4', name: 'Cyan Metallic' },
      { hex: '#25437f', name: 'Matte Blue', finish: plainTail(0x25437f) },
    ],
  },
];

export const realBike = (model: string) => REAL_BIKES.find(bike => bike.match.test(model));
