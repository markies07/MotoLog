import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import type { RealBike } from './bikes';
import { createMaterials, type Mat } from './materials';
import { animate } from './motion';
import { createStudio } from './studio';

/** Contrast like a photo: deep blacks, and highlights that roll off instead of clipping. */
const TONES = `
  gl_FragColor.rgb *= gl_FragColor.rgb / (gl_FragColor.rgb + 0.015);
  float peak = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
  if (peak > 0.7) {
    float soft = 1.0 - 0.09 / (peak - 0.4);
    gl_FragColor.rgb = mix(gl_FragColor.rgb * soft / peak, vec3(soft), 1.0 - 1.0 / (0.15 * (peak - soft) + 1.0));
  }`;

/** Applies the light baked into the model (x for the outside of a surface, y for its inside) and the tone curve. */
function bakeInto(material: THREE.Material, painted: boolean) {
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 _light;\nvarying vec2 vLight;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLight = _light;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vLight;')
      // Panels are only painted on the outside
      .replace('#include <color_fragment>', painted ? 'if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.01);' : '#include <color_fragment>')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>${painted ? '\nif (!gl_FrontFacing) material.clearcoat = 0.0;' : ''}`)
      .replace('#include <aomap_fragment>', `
        float ambientOcclusion = gl_FrontFacing ? vLight.x : vLight.y;
        float dotNV = saturate(dot(geometryNormal, geometryViewDir));
        reflectedLight.indirectDiffuse *= ambientOcclusion;
        reflectedLight.indirectSpecular *= computeSpecularOcclusion(dotNV, ambientOcclusion, material.roughness);
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= computeSpecularOcclusion(dotNV, ambientOcclusion, material.clearcoatRoughness);
        #endif
      `)
      .replace('#include <tonemapping_fragment>', TONES);
  };
  material.customProgramCacheKey = () => `baked${painted}`;
}

/** A true-to-life motorcycle, ready to be added to a scene. It brings its own light. The file is built by tools/moto3d/build.mjs. */
export async function loadBike(renderer: THREE.WebGLRenderer, bike: RealBike, { color, still, signal }: { color: string; still: boolean; signal?: AbortSignal }) {
  const response = await fetch(`/models/${bike.id}.glb`, { signal });
  if (!response.ok) throw new Error(`Could not load the 3D model (${response.status})`);
  const { scene } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(await response.arrayBuffer(), '');

  const studio = createStudio(renderer);
  const materials = createMaterials(color, bike);
  for (const material of Object.values(materials)) {
    if (!(material instanceof THREE.MeshStandardMaterial)) continue;
    material.envMap = studio.texture;
    bakeInto(material, material === materials.paint);
  }
  const shadow = new THREE.MeshBasicMaterial({ color: 0x000000, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false });
  const geometries: THREE.BufferGeometry[] = [];
  scene.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return;
    const own = node.material as THREE.Material;
    node.material = own.name === 'shadow' ? shadow : materials[own.name as Mat];
    own.dispose();
    geometries.push(node.geometry);
  });
  const own = bike.colors.find(c => c.hex === color.toLowerCase());
  for (const name of own?.hidden ?? bike.hidden ?? []) scene.getObjectByName(name)!.visible = false;

  return {
    object: scene,
    motion: animate(scene, materials, bike.chassis, still),
    dispose() {
      [studio, shadow, ...Object.values(materials), ...geometries].forEach(resource => resource.dispose());
    },
  };
}
