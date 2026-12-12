'use client';

import { useEffect, useRef, useState } from 'react';
import { BodyType } from '@/types';

export const DEFAULT_BIKE_COLOR = '#2563eb';

/** Drag-to-rotate cartoon 3D motorcycle. three.js is loaded on demand so it never delays the dashboard. */
export default function Motorcycle3D({ bodyType, color }: { bodyType: BodyType; color: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      const { buildMotorcycle, contactShadow } = await import('./buildMotorcycle');
      if (disposed) return;

      let renderer: import('three').WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);
      renderer.domElement.style.touchAction = 'pan-y';

      const scene = new THREE.Scene();
      scene.add(new THREE.HemisphereLight('#ffffff', '#9aa3b5', 1.6));
      const sun = new THREE.DirectionalLight('#ffffff', 2.2);
      sun.position.set(2, 3, 2);
      scene.add(sun);

      const bike = buildMotorcycle(bodyType, color);
      scene.add(bike, contactShadow());

      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
      camera.position.set(2.6, 1.3, 3.2);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 0.55, 0);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.enableDamping = true;
      controls.minPolarAngle = Math.PI * 0.25;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      controls.autoRotateSpeed = 1.6;
      controls.update();

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = container;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        // Keep the whole bike in frame on narrow cards
        camera.position.setLength(w / h < 1.4 ? 4.6 : 4.1);
        camera.updateProjectionMatrix();
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);
      resize();

      // Only render while the card is on screen
      let visible = true;
      const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
      io.observe(container);
      renderer.setAnimationLoop(() => {
        if (!visible || document.hidden) return;
        controls.update();
        renderer.render(scene, camera);
      });

      cleanup = () => {
        renderer.setAnimationLoop(null);
        resizeObserver.disconnect();
        io.disconnect();
        controls.dispose();
        scene.traverse(obj => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
            materials.forEach(mat => {
              (mat as { map?: { dispose(): void } }).map?.dispose();
              (mat as { gradientMap?: { dispose(): void } }).gradientMap?.dispose();
              mat.dispose();
            });
          }
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    })().catch(() => setFailed(true));

    return () => {
      disposed = true;
      cleanup();
    };
  }, [bodyType, color]);

  if (failed) {
    return (
      <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
        3D preview is not supported on this device.
      </div>
    );
  }
  return <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" aria-label="3D model of your motorcycle" role="img" />;
}
