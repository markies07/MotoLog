import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BodyType } from '@/types';

// Units are roughly metres. +x is the front of the bike, y is up, ground is y = 0.

type Materials = ReturnType<typeof createMaterials>;
type Vec = [number, number, number];

function toonGradient() {
  const data = new Uint8Array([90, 170, 255]);
  const tex = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function createMaterials(bodyColor: string) {
  const gradientMap = toonGradient();
  const toon = (color: THREE.ColorRepresentation, extra: THREE.MeshToonMaterialParameters = {}) =>
    new THREE.MeshToonMaterial({ color, gradientMap, ...extra });
  return {
    body: toon(bodyColor),
    dark: toon('#26282d'),
    tire: toon('#1b1c1f'),
    metal: toon('#b8bec8'),
    engine: toon('#6b717c'),
    glass: new THREE.MeshToonMaterial({ color: '#cfe8ff', gradientMap, transparent: true, opacity: 0.45 }),
    light: new THREE.MeshBasicMaterial({ color: '#fff7d6' }),
    tail: new THREE.MeshBasicMaterial({ color: '#ff3b3b' }),
    outline: new THREE.MeshBasicMaterial({ color: '#14151a', side: THREE.BackSide }),
  };
}

class Builder {
  group = new THREE.Group();
  constructor(public m: Materials) {}

  /** Adds a mesh with a cartoon outline (an enlarged back-face hull). */
  add(geometry: THREE.BufferGeometry, material: THREE.Material, pos: Vec, rot: Vec = [0, 0, 0], outline = true) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    if (outline) {
      const hull = new THREE.Mesh(geometry, this.m.outline);
      hull.scale.setScalar(1.06);
      mesh.add(hull);
    }
    this.group.add(mesh);
    return mesh;
  }

  box(size: Vec, material: THREE.Material, pos: Vec, rot: Vec = [0, 0, 0], radius = 0.04) {
    const r = Math.min(radius, Math.min(...size) / 2 - 0.001);
    return this.add(new RoundedBoxGeometry(size[0], size[1], size[2], 3, r), material, pos, rot);
  }

  /** Both sides of the bike, mirrored across z. */
  pair(build: (side: 1 | -1) => void) {
    build(1);
    build(-1);
  }

  rod(from: Vec, to: Vec, radius: number, material: THREE.Material, outline = true) {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const length = a.distanceTo(b);
    const geometry = new THREE.CylinderGeometry(radius, radius, length, 10);
    const mesh = this.add(geometry, material, [0, 0, 0], [0, 0, 0], outline);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return mesh;
  }

  tube(points: Vec[], radius: number, material: THREE.Material) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
    return this.add(new THREE.TubeGeometry(curve, 32, radius, 8), material, [0, 0, 0], [0, 0, 0], false);
  }

  wheel(x: number, radius: number, width: number) {
    const tire = radius * 0.28;
    const wheel = new THREE.Group();
    wheel.position.set(x, radius, 0);
    const tireMesh = new THREE.Mesh(new THREE.TorusGeometry(radius - tire, tire, 12, 36), this.m.tire);
    tireMesh.scale.z = width / (tire * 2);
    const hull = new THREE.Mesh(tireMesh.geometry, this.m.outline);
    hull.scale.setScalar(1.05);
    tireMesh.add(hull);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius - tire * 1.6, radius - tire * 1.6, width * 0.55, 24), this.m.metal);
    rim.rotation.x = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width * 0.9, 16), this.m.dark);
    hub.rotation.x = Math.PI / 2;
    wheel.add(tireMesh, rim, hub);
    for (let i = 0; i < 5; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(radius * 1.2, radius * 0.1, width * 0.6), this.m.dark);
      spoke.rotation.z = (i / 5) * Math.PI;
      wheel.add(spoke);
    }
    this.group.add(wheel);
  }

  fender(x: number, wheelRadius: number, width: number, material: THREE.Material, from = 0.15, arc = 0.6) {
    const geometry = new THREE.TorusGeometry(wheelRadius + 0.05, width / 2, 8, 24, Math.PI * arc);
    const mesh = this.add(geometry, material, [x, wheelRadius, 0], [0, 0, Math.PI * from]);
    mesh.scale.z = 1;
    return mesh;
  }

  handlebar(x: number, y: number, halfWidth: number) {
    this.rod([x, y, -halfWidth], [x, y, halfWidth], 0.018, this.m.dark);
    this.pair(side => {
      this.rod([x, y, side * (halfWidth - 0.08)], [x, y, side * (halfWidth + 0.01)], 0.026, this.m.tire);
      this.rod([x, y + 0.01, side * (halfWidth - 0.12)], [x - 0.03, y + 0.16, side * (halfWidth - 0.04)], 0.008, this.m.dark, false);
      this.add(new THREE.SphereGeometry(0.045, 12, 8), this.m.dark, [x - 0.03, y + 0.18, side * (halfWidth - 0.03)], [0, 0, 0]).scale.set(0.5, 0.8, 1);
    });
  }

  headlight(pos: Vec, radius: number) {
    this.add(new THREE.SphereGeometry(radius, 16, 12), this.m.light, pos).scale.set(0.6, 0.75, 1);
  }

  taillight(pos: Vec, size: Vec = [0.04, 0.05, 0.16]) {
    this.add(new THREE.BoxGeometry(...size), this.m.tail, pos, [0, 0, 0], false);
  }
}

function scooter(b: Builder, maxi: boolean) {
  const { m } = b;
  const r = maxi ? 0.3 : 0.27;
  const rearX = maxi ? -0.68 : -0.62;
  const frontX = maxi ? 0.68 : 0.63;
  b.wheel(rearX, r, maxi ? 0.13 : 0.1);
  b.wheel(frontX, r, maxi ? 0.12 : 0.09);

  // Floorboard, tunnel and rear body
  b.box([maxi ? 0.6 : 0.5, 0.08, maxi ? 0.36 : 0.3], m.dark, [0.04, 0.3, 0]);
  if (maxi) b.box([0.42, 0.16, 0.16], m.body, [0.04, 0.42, 0], [0, 0, 0], 0.06);
  b.box([0.26, 0.24, maxi ? 0.34 : 0.28], m.body, [-0.12, 0.42, 0], [0, 0, 0.3], 0.08);
  b.box([maxi ? 0.98 : 0.86, maxi ? 0.42 : 0.38, maxi ? 0.38 : 0.32], m.body, [maxi ? -0.46 : -0.42, 0.55, 0], [0, 0, 0.06], 0.14);

  // Seat (maxi gets a stepped rider/passenger seat)
  if (maxi) {
    b.box([0.4, 0.12, 0.32], m.dark, [-0.24, 0.81, 0], [0, 0, 0.05], 0.05);
    b.box([0.34, 0.14, 0.3], m.dark, [-0.6, 0.86, 0], [0, 0, 0.08], 0.05);
  } else {
    b.box([0.64, 0.1, 0.28], m.dark, [-0.38, 0.77, 0], [0, 0, 0.04], 0.05);
  }

  // Front shield, cowl and windscreen
  b.box([0.28, maxi ? 0.78 : 0.7, maxi ? 0.44 : 0.38], m.body, [maxi ? 0.42 : 0.38, 0.62, 0], [0, 0, -0.32], 0.11);
  b.box([0.34, 0.22, maxi ? 0.4 : 0.34], m.body, [maxi ? 0.57 : 0.52, maxi ? 0.98 : 0.93, 0], [0, 0, -0.3], 0.09);
  if (maxi) b.box([0.04, 0.3, 0.32], m.glass, [0.52, 1.18, 0], [0, 0, -0.45], 0.015);
  b.headlight([maxi ? 0.76 : 0.71, maxi ? 0.95 : 0.9, 0], 0.075);

  // Fork, fender, handlebar
  const topX = maxi ? 0.5 : 0.47;
  b.pair(side => b.rod([frontX, r, side * 0.07], [topX, 0.86, side * 0.07], 0.024, m.metal));
  b.fender(frontX, r, 0.1, m.body, 0.12, 0.55);
  b.handlebar(maxi ? 0.42 : 0.4, maxi ? 1.08 : 1.04, 0.3);

  // CVT case, muffler, tail light
  b.box([0.55, 0.15, 0.1], m.engine, [rearX + 0.2, r + 0.04, 0.12], [0, 0, 0.05]);
  b.rod([rearX - 0.12, r + 0.06, -0.16], [rearX + 0.28, r + 0.02, -0.16], 0.05, m.dark);
  b.taillight([maxi ? -0.96 : -0.86, 0.62, 0]);
}

function underbone(b: Builder) {
  const { m } = b;
  const r = 0.3;
  b.wheel(-0.62, r, 0.08);
  b.wheel(0.64, r, 0.075);

  // Backbone frame and exposed engine
  b.tube([[0.46, 0.9, 0], [0.32, 0.62, 0], [0.08, 0.42, 0], [-0.3, 0.52, 0], [-0.7, 0.66, 0]], 0.035, m.dark);
  b.box([0.32, 0.26, 0.22], m.engine, [-0.04, 0.34, 0], [0, 0, -0.2], 0.05);
  b.rod([0.08, 0.36, 0], [0.24, 0.5, 0], 0.07, m.engine);

  // Leg shield, front cowl, side covers, seat
  b.box([0.08, 0.36, 0.34], m.body, [0.3, 0.62, 0], [0, 0, -0.4], 0.04);
  b.box([0.26, 0.2, 0.26], m.body, [0.5, 0.96, 0], [0, 0, -0.25], 0.08);
  b.box([0.56, 0.22, 0.24], m.body, [-0.44, 0.66, 0], [0, 0, 0.1], 0.08);
  b.box([0.74, 0.09, 0.22], m.dark, [-0.36, 0.82, 0], [0, 0, 0.06], 0.04);
  b.headlight([0.63, 0.96, 0], 0.07);

  b.pair(side => b.rod([0.64, r, side * 0.06], [0.48, 0.92, side * 0.06], 0.02, m.metal));
  b.fender(0.64, r, 0.08, m.body, 0.15, 0.45);
  b.fender(-0.62, r, 0.1, m.dark, 0.38, 0.3);
  b.handlebar(0.42, 1.06, 0.3);

  // Chain guard, swing arm, exhaust
  b.box([0.6, 0.06, 0.04], m.dark, [-0.32, r + 0.02, 0.1], [0, 0, 0.04], 0.02);
  b.rod([-0.05, 0.3, -0.12], [-0.8, r + 0.08, -0.16], 0.04, m.metal);
  b.taillight([-0.73, 0.72, 0]);
}

function standard(b: Builder) {
  const { m } = b;
  const r = 0.31;
  b.wheel(-0.66, r, 0.11);
  b.wheel(0.7, r, 0.09);

  // Frame, engine with cooling fins
  b.tube([[0.5, 1.0, 0], [0.2, 0.86, 0], [-0.25, 0.8, 0], [-0.66, r + 0.02, 0]], 0.03, m.dark);
  b.box([0.38, 0.3, 0.26], m.engine, [0.02, 0.46, 0], [0, 0, -0.1], 0.05);
  for (let i = 0; i < 3; i++) b.box([0.16, 0.02, 0.24], m.metal, [0.1, 0.62 + i * 0.045, 0], [0, 0, -0.3], 0.008);

  // Tank, seat, tail
  b.add(new THREE.SphereGeometry(0.25, 24, 16), m.body, [0.14, 0.94, 0]).scale.set(1.5, 0.75, 1.05);
  b.box([0.56, 0.1, 0.26], m.dark, [-0.34, 0.9, 0], [0, 0, 0.05], 0.05);
  b.box([0.46, 0.13, 0.22], m.body, [-0.6, 0.92, 0], [0, 0, 0.18], 0.06);
  b.box([0.34, 0.22, 0.24], m.body, [-0.2, 0.76, 0], [0, 0, 0], 0.06);

  // Round headlight, telescopic fork, handlebar
  b.add(new THREE.SphereGeometry(0.11, 16, 12), m.dark, [0.64, 1.0, 0]).scale.set(0.8, 1, 1);
  b.headlight([0.72, 1.0, 0], 0.08);
  b.pair(side => b.rod([0.7, r, side * 0.08], [0.52, 1.06, side * 0.08], 0.028, m.metal));
  b.fender(0.7, r, 0.09, m.body, 0.18, 0.38);
  b.handlebar(0.45, 1.14, 0.34);

  // Exhaust and swing arm
  b.rod([0.1, 0.3, -0.12], [-0.3, 0.36, -0.16], 0.035, m.metal);
  b.rod([-0.3, 0.36, -0.16], [-0.72, 0.5, -0.17], 0.06, m.metal);
  b.pair(side => b.rod([-0.05, 0.42, side * 0.09], [-0.66, r, side * 0.09], 0.025, m.dark));
  b.taillight([-0.88, 0.98, 0], [0.04, 0.05, 0.12]);
}

export function buildMotorcycle(bodyType: BodyType, color: string) {
  const materials = createMaterials(color);
  const builder = new Builder(materials);
  if (bodyType === 'scooter' || bodyType === 'maxi_scooter') scooter(builder, bodyType === 'maxi_scooter');
  else if (bodyType === 'underbone') underbone(builder);
  else standard(builder);
  return builder.group;
}

export function contactShadow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(0,0,0,0.35)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.9),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.002;
  return mesh;
}
