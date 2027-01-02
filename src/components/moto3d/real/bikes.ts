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
  /** Groups of the model that do not come with this paint, in place of those the bike hides. */
  hidden?: string[];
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
  /** Groups of the model that this version does not have, or not in a colour the rider mixed. */
  hidden?: string[];
}

const MATTE: Finish = { roughness: 0.5, metalness: 0.3, clearcoat: 0.12 };
const RED_STITCHING: Finishes = { stitch: { color: 0xa8323a } };
/** Mio Sporty: the glossy colours have big graphics on a black tail, the matte ones a plain tail with a small badge. */
const plainTail = (color: number): Finishes => ({ paint: MATTE, accent: { ...MATTE, color }, badge: { visible: false }, gold: { visible: false }, bracket: { visible: true } });
const BRONZE_BRACKET: Finishes = { bracket: { color: 0xc4a26c, metalness: 0.4 } };

/** All three generations of the Aerox have the same wheels, fork and engine. */
const AEROX_FINISH: Finishes = { screen: { color: 0x1d1e23 }, signal: { color: 0xdfe3e7, metalness: 0.1 } };
/** Side panel in the dark grey of the frame, and matte paint that still shines a little. */
const DARK_SIDE = { color: 0x3a3c40, metalness: 0.2 };
const SATIN = { roughness: 0.5, metalness: 0.35, clearcoat: 0.15 };
const DARK_STRIP = { color: 0x232427, metalness: 0.2 };
const PIANO_BLACK = { color: 0x0e0f11, metalness: 0.1, roughness: 0.16 };
const AEROX_CHASSIS: Chassis = {
  frontAxle: [0.675, 0.263], rearAxle: [-0.675, 0.272], tyre: 0.267,
  steering: { at: 0.799, axis: [-0.4462, 0.8949] }, engineMount: -0.2,
  shock: { bottom: [-0.648, 0.44], top: [-0.608, 0.668] },
};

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
  {
    id: 'aerox155v1',
    match: /\baerox.*\bv\s*1\b/i,
    chassis: AEROX_CHASSIS,
    finish: AEROX_FINISH,
    colors: [
      { hex: '#1733b5', name: 'Race Blu', finish: { accent: { color: 0xc3c6ca }, decal: { color: 0x9a9ea4 }, gold: { color: 0xe3e6ea, metalness: 0.1 }, wheel: { color: 0x1b35b8 }, badge: { color: 0xe9ebee, metalness: 0.1, roughness: 0.4 } } },
      { hex: '#ee4f16', name: 'Vibrant Orange', finish: { accent: DARK_SIDE, decal: { color: 0x9da1a6 }, gold: { color: 0xe9ebee, metalness: 0.1 }, badge: { color: 0xe9ebee, metalness: 0.1, roughness: 0.4 } } },
      { hex: '#1b1c1f', name: 'Black Raven', finish: { accent: DARK_SIDE, decal: { color: 0x6d7177 }, gold: { color: 0xc3161f, metalness: 0.1 }, badge: { color: 0xc9ccd0, metalness: 0.3, roughness: 0.4 } } },
      { hex: '#2b3a4b', name: 'Matte Blue (S)', finish: { paint: SATIN, accent: { color: 0xe8480f, metalness: 0.1 }, decal: { visible: false }, gold: { color: 0xf0521a, metalness: 0 }, badge: { color: 0xc9ccd0, metalness: 0.3, roughness: 0.4 } } },
      { hex: '#eef0f1', name: 'White (S)', finish: { paint: { metalness: 0.05 }, accent: { color: 0x55585d, metalness: 0.4 }, decal: { visible: false }, gold: { color: 0x12a3a8, metalness: 0.1 }, badge: { color: 0x26272b, metalness: 0.2, roughness: 0.4 } } },
    ],
  },
  {
    id: 'aerox155v3',
    match: /\baerox.*(\bv\s*3\b|\balpha\b|\bsp\b)/i,
    chassis: AEROX_CHASSIS,
    finish: { ...AEROX_FINISH, accent: PIANO_BLACK, badge: { color: 0xeef0f2, metalness: 0.1, roughness: 0.4 } },
    hidden: ['chevron', 'special'],
    colors: [
      { hex: '#1230bd', name: 'Race Blue', hidden: ['wedge', 'special'], finish: { wheel: { color: 0x1b35b8 }, decal: { color: 0x19b4e6, metalness: 0 }, bracket: { color: 0x5b86ff, metalness: 0.1 } } },
      { hex: '#dbe9ee', name: 'Glaze Blue', finish: { paint: { metalness: 0.05 }, decal: { color: 0x141518 }, badge: { color: 0x26272b }, bracket: { color: 0x2346c8, metalness: 0.1 } } },
      { hex: '#131417', name: 'Yamaha Black', finish: { decal: { color: 0xeef0f2 }, bracket: { color: 0x25a9c4, metalness: 0.1 } } },
      { hex: '#35435a', name: 'Matte Blue (SP)', hidden: ['chevron', 'wedge'], finish: { paint: SATIN, accent: { ...SATIN, color: 0x35435a }, chin: { color: 0xc0141d }, wheel: { color: 0xb5121b }, stitch: { color: 0xb3202a }, decal: { color: 0xeef0f2 }, bracket: { color: 0xd01623, metalness: 0.1 }, gold: { color: 0xc99a3a } } },
    ],
  },
  {
    id: 'aerox155v2',
    match: /\baerox/i,
    chassis: AEROX_CHASSIS,
    finish: { ...AEROX_FINISH, decal: { color: 0xeef0f2 } },
    colors: [
      { hex: '#0c24b0', name: 'Race Blue', finish: { accent: { color: 0xb9bcc1 }, wheel: { color: 0x1b35b8 }, badge: { color: 0x1a2f9c, metalness: 0.2, roughness: 0.4 } } },
      { hex: '#94979b', name: 'Matte Grey', finish: { paint: SATIN, accent: DARK_STRIP, badge: { color: 0xd9a52c, metalness: 0.2, roughness: 0.4 }, trim: { color: 0xd9a52c }, bracket: { color: 0x2a2b2e, metalness: 0.1 }, decal: { color: 0x26272b } } },
      { hex: '#353a40', name: 'Cyan Storm', finish: { paint: SATIN, accent: DARK_STRIP, wheel: { color: 0x17a3b3 }, badge: { color: 0x1fb4c4, metalness: 0.1, roughness: 0.4 }, trim: { color: 0xc8202b }, bracket: { color: 0x1fb4c4, metalness: 0.1 }, decal: { color: 0xb9bcc1 } } },
      { hex: '#17181b', name: 'Yamaha Black', finish: { accent: DARK_STRIP, badge: { color: 0x7f868e, metalness: 0.3, roughness: 0.4 }, trim: { color: 0x1c8fa6 }, bracket: { color: 0x7f868e, metalness: 0.3 } } },
      { hex: '#f1f2f3', name: 'Premium White Pearl', finish: { paint: { metalness: 0.05 }, accent: { color: 0x4c4f54, metalness: 0.3 }, badge: { color: 0xc8202b, metalness: 0.1, roughness: 0.4 }, trim: { color: 0xeef0f2 }, bracket: { color: 0xc8202b, metalness: 0.1 }, decal: { color: 0x3a3c40 } } },
      { hex: '#c1121f', name: 'Red', finish: { accent: DARK_STRIP, badge: { color: 0x7a7e84, metalness: 0.3, roughness: 0.4 }, trim: { color: 0xc1121f }, bracket: { color: 0x1b1c1f, metalness: 0.1 } } },
      { hex: '#25272a', name: 'Matte Black', finish: { paint: SATIN, accent: DARK_STRIP, wheel: { color: 0xcfd01a }, badge: { color: 0xd8da24, metalness: 0.1, roughness: 0.4 }, trim: { color: 0x8c9096 }, bracket: { color: 0xd8da24, metalness: 0.1 }, decal: { color: 0xb9bcc1 } } },
    ],
  },
];

export const realBike = (model: string) => REAL_BIKES.find(bike => bike.match.test(model));
