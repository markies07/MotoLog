import * as THREE from 'three';
import type { Materials } from './materials';

// Metres and seconds; +x is the front of the bike, y is up, +z the rider's right.
const FRONT_AXLE = new THREE.Vector3(0.6575, 0.25, 0);
const REAR_AXLE = new THREE.Vector3(-0.6575, 0.25, 0);
const TYRE = 0.255;
/** Where the steering axis meets the ground, and its direction. */
const STEERING = { at: new THREE.Vector3(0.7375, 0, 0), axis: new THREE.Vector3(-0.4462, 0.8949, 0).normalize() };
/** The engine hangs from the frame here and swings about the rear axle. */
const ENGINE_MOUNT = -0.18;
const SHOCK = { bottom: new THREE.Vector3(-0.684, 0.428, 0), top: new THREE.Vector3(-0.618, 0.636, 0) };
const UP = new THREE.Vector3(0, 1, 0);
const AMBER = new THREE.Color(0x8a3c00);

/** Joins the parts of the model so that they move like the real thing. */
function rig(model: THREE.Object3D) {
  model.updateMatrixWorld(true);
  const group = (parent: THREE.Object3D, at = new THREE.Vector3(), turn = new THREE.Quaternion(), ...parts: string[]) => {
    const pivot = new THREE.Group();
    pivot.position.copy(at);
    pivot.quaternion.copy(turn);
    parent.add(pivot);
    pivot.updateWorldMatrix(true, false);
    for (const name of parts) pivot.attach(model.getObjectByName(name)!);
    return pivot;
  };
  const still = new THREE.Quaternion();
  const leaning = group(model);
  // The frame rides on the springs, with the handlebar and the upper fork tubes
  const frame = group(leaning, undefined, still, 'body');
  const bars = group(frame, STEERING.at, still, 'bars');
  // The lower half of the fork stays with the wheel
  const fork = group(leaning, STEERING.at, still, 'fork');
  const frontWheel = group(fork, FRONT_AXLE.clone().sub(STEERING.at), still, 'frontWheel');
  const engine = group(leaning, REAR_AXLE, still, 'engine');
  const rearWheel = group(leaning, REAR_AXLE, still, 'rearWheel');
  const along = SHOCK.top.clone().sub(SHOCK.bottom), length = along.length();
  const shocks = group(leaning, SHOCK.bottom, new THREE.Quaternion().setFromUnitVectors(UP, along.normalize()), 'shocks', 'reservoirs');

  const span = FRONT_AXLE.x - REAR_AXLE.x, top = new THREE.Vector3();
  /** `front` and `rear`: how far the springs are pressed in. */
  return ({ front, rear, steer, lean, rolled }: { front: number; rear: number; steer: number; lean: number; rolled: number }) => {
    const pitch = (rear - front) / span, sink = (x: number) => pitch * x - (front + rear) / 2;
    leaning.rotation.x = lean;
    frame.position.y = sink(0);
    frame.rotation.z = pitch;
    bars.quaternion.setFromAxisAngle(STEERING.axis, steer);
    fork.quaternion.copy(bars.quaternion);
    frontWheel.rotation.z = rearWheel.rotation.z = -rolled / TYRE;
    engine.rotation.z = sink(ENGINE_MOUNT) / (ENGINE_MOUNT - REAR_AXLE.x);
    top.set(SHOCK.top.x - pitch * SHOCK.top.y, SHOCK.top.y + sink(SHOCK.top.x), 0).sub(SHOCK.bottom);
    shocks.scale.y = top.length() / length;
    shocks.quaternion.setFromUnitVectors(UP, top.normalize());
  };
}

/** A spring with a damper that follows `target`. */
function spring() {
  let at = 0, speed = 0;
  return (target: number, dt: number) => {
    speed += ((target - at) * 150 - speed * 8) * dt;
    return (at += speed * dt);
  };
}

/** One stretch of a ride: how long it takes and how hard the bike speeds up (or brakes, below zero). */
type Stretch = [seconds: number, acceleration: number];

const ARRIVAL: { speed: number; plan: Stretch[] } = { speed: 3, plan: [[0.35, 0], [1.35, -3 / 1.35]] };
const RIDE: { speed: number; plan: Stretch[] } = { speed: 0, plan: [[1.5, 4], [3.2, 0], [1.5, -4]] };

/** Brings the bike to life. `still` leaves it parked with its lights on, for people who prefer reduced motion. */
export function animate(model: THREE.Object3D, materials: Materials, still: boolean) {
  const pose = rig(model), front = spring(), rear = spring();
  const glow = (name: 'drl' | 'guide' | 'headlamp' | 'reflector' | 'signal' | 'tail' | 'tailCore' | 'brake', strength: number) => {
    (materials[name] as THREE.MeshStandardMaterial).emissiveIntensity = strength;
  };
  glow('drl', 0.75); glow('guide', 0.4); glow('headlamp', 1); glow('reflector', 0.3); glow('tail', 0.35); glow('tailCore', 0.85);

  const signal = materials.signal as THREE.MeshStandardMaterial, unlit = signal.color.clone();

  let plan: Stretch[] = [], clock = 0, speed = 0, rolled = 0, stopped = Infinity;
  /** Is the bike really moving over the ground, or do only its wheels turn? */
  let arriving = false;
  const total = () => plan.reduce((sum, [seconds]) => sum + seconds, 0);
  const start = (trip: typeof RIDE) => { plan = trip.plan; speed = trip.speed; clock = 0; stopped = Infinity; };

  const step = (dt: number) => {
    let until = 0, push = 0;
    if (plan.length) {
      push = plan.find(([seconds]) => (until += seconds) > clock)?.[1] ?? 0;
      clock += dt;
      speed = Math.max(speed + push * dt, 0);
      rolled += speed * dt;
      if (arriving) model.position.x += speed * dt;
      if (clock >= total()) { plan = []; speed = 0; stopped = 0; arriving = false; model.position.x = 0; }
    } else stopped += dt;

    // Braking loads the fork, speeding up loads the rear; the road adds a little of its own
    const road = Math.min(speed / 6, 1) * 0.003;
    // Out on the road it swings gently from side to side
    const cruising = plan === RIDE.plan ? Math.sin(Math.min(Math.max((clock - 1) / 4.2, 0), 1) * Math.PI) : 0, swing = Math.sin((clock - 1) * 2.6) * cruising;
    pose({
      front: front(-push * 0.0045 + road * Math.sin(rolled * 2.9), dt), rear: rear(push * 0.003 + road * Math.sin(rolled * 2.9 - 3.8), dt),
      lean: swing * 0.075, steer: swing * -0.03, rolled,
    });
    glow('brake', push < 0 || stopped < 0.7 ? 1 : 0.04);
    // Parked: the indicators answer the smart key with two flashes
    const flash = stopped > 0.9 && stopped < 1.7 && (stopped - 0.9) % 0.4 < 0.2;
    glow('signal', flash ? 1 : 0);
    // The grey of the reflector would wash the amber out
    signal.color.copy(flash ? AMBER : unlit);
  };

  if (!still) {
    start(ARRIVAL);
    arriving = true;
    // Stops exactly at the origin
    let distance = 0, v = ARRIVAL.speed;
    for (const [seconds, push] of ARRIVAL.plan) { distance += v * seconds + (push * seconds * seconds) / 2; v += push * seconds; }
    model.position.x = -distance;
  }
  step(0);

  return {
    /** Has it come to rest after rolling in? */
    get settled() { return !arriving; },
    update(seconds: number) {
      // Small steps keep the springs steady when frames are slow
      for (let left = Math.min(seconds, 0.1); left > 0; left -= 1 / 120) step(Math.min(left, 1 / 120));
    },
    ride() { if (!still && !plan.length) start(RIDE); },
  };
}
