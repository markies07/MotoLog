import * as THREE from 'three';

const SKY = {
  vertex: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  // White floor, grey walls that get lighter towards the front, bright ceiling
  fragment: `
    varying vec3 d;
    void main() {
      vec3 n = normalize(d);
      vec3 c = mix(vec3(0.17, 0.18, 0.19), vec3(0.75, 0.77, 0.79), smoothstep(-0.2, 0.95, n.x));
      c = mix(c, vec3(1.3), smoothstep(0.55, 0.9, n.y));
      c = mix(c, vec3(0.95), smoothstep(0.02, -0.3, n.y));
      gl_FragColor = vec4(c, 1.0);
    }`,
};

/** Soft boxes: width, height, position and brightness. */
const LAMPS: [number, number, number, number, number, number][] = [
  [10, 4.6, 0, 7, 0, 5], [3, 3.4, 8, 3.2, 4.5, 2.6], [3, 3.4, 8, 3.2, -4.5, 2.2], [9, 1.5, -1, 4.2, 9, 2.4], [9, 1.5, -1, 4.2, -9, 2.4], [3.5, 3, -9, 3.5, 0, 2],
];

/** A photo studio as an environment map: it lights the bike and shows up as highlights in the paint. */
export function createStudio(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const sky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: SKY.vertex, fragmentShader: SKY.fragment });
  const made: { dispose(): void }[] = [sky];
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material) => {
    const mesh = new THREE.Mesh(geometry, material);
    made.push(geometry, material);
    scene.add(mesh);
    return mesh;
  };
  add(new THREE.SphereGeometry(20, 32, 24), sky);
  for (const [w, h, x, y, z, brightness] of LAMPS) {
    const lamp = add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color().setScalar(brightness), side: THREE.DoubleSide }));
    lamp.position.set(x, y, z);
    lamp.lookAt(0, 0, 0);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.015);
  pmrem.dispose();
  made.forEach(m => m.dispose());
  return target;
}
