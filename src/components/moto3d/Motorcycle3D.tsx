'use client';

import { useEffect, useRef, useState } from 'react';
import { BodyType } from '@/types';
import { realBike } from './real/bikes';

export const DEFAULT_BIKE_COLOR = '#2563eb';

/**
 * Drag-to-rotate 3D motorcycle: a true-to-life model for the bikes in real/bikes.ts, a cartoon by body type for any other.
 * three.js is loaded on demand so it never delays the dashboard.
 */
export default function Motorcycle3D({ model, bodyType, color }: { model: string; bodyType: BodyType; color: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'rideable' | 'failed'>('loading');
  const bike = realBike(model);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const gone = new AbortController();
    const undo: (() => void)[] = [];

    (async () => {
      const THREE = await import('three');
      const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
      if (gone.signal.aborted) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      undo.push(() => { renderer.dispose(); renderer.domElement.remove(); });
      const canvas = renderer.domElement;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      canvas.style.touchAction = 'pan-y';

      const scene = new THREE.Scene();
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // Without a connection the file may be missing: the cartoon is better than nothing
      const real = bike
        ? await import('./real/model').then(m => m.loadBike(renderer, bike, { color, still: calm, signal: gone.signal })).catch(() => null)
        : null;
      if (real) {
        undo.push(real.dispose);
        scene.add(real.object);
      } else {
        const { buildMotorcycle, contactShadow } = await import('./buildMotorcycle');
        scene.add(new THREE.HemisphereLight('#ffffff', '#9aa3b5', 1.6));
        const sun = new THREE.DirectionalLight('#ffffff', 2.2);
        sun.position.set(2, 3, 2);
        scene.add(sun, buildMotorcycle(bodyType, color), contactShadow());
        undo.push(() => scene.traverse(obj => {
          if (!(obj instanceof THREE.Mesh)) return;
          obj.geometry.dispose();
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach(mat => {
            (mat as { map?: { dispose(): void } }).map?.dispose();
            (mat as { gradientMap?: { dispose(): void } }).gradientMap?.dispose();
            mat.dispose();
          });
        }));
      }
      // Taken off the page while loading
      if (gone.signal.aborted) return undo.reverse().forEach(f => f());
      container.appendChild(canvas);

      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
      camera.position.set(2.6, 1.3, 3.2);
      const controls = new OrbitControls(camera, canvas);
      undo.push(() => controls.dispose());
      controls.target.set(0, 0.55, 0);
      controls.enablePan = false;
      controls.enableZoom = false;
      controls.enableDamping = true;
      controls.minPolarAngle = Math.PI * 0.25;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.autoRotateSpeed = 1.6;

      const resize = () => {
        const { clientWidth: w, clientHeight: h } = container;
        if (!w || !h) return;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        // Keep the whole bike in frame on narrow cards
        const distance = real ? Math.max(3.3, 5.1 / camera.aspect) : camera.aspect < 1.4 ? 4.6 : 4.1;
        camera.position.sub(controls.target).setLength(distance).add(controls.target);
        camera.updateProjectionMatrix();
      };
      const resizeObserver = new ResizeObserver(resize);
      undo.push(() => resizeObserver.disconnect());
      resizeObserver.observe(container);
      resize();

      if (real && !calm) {
        // A tap sends it off for a ride; a drag only turns it
        let from = [0, 0];
        canvas.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; });
        canvas.addEventListener('click', e => {
          if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 6) return;
          real.motion.ride();
          setStatus('ready');
        });
      }

      // Only render while the card is on screen
      let visible = true, last = performance.now();
      const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
      undo.push(() => io.disconnect());
      io.observe(container);
      undo.push(() => renderer.setAnimationLoop(null));
      renderer.setAnimationLoop(now => {
        const seconds = (now - last) / 1000;
        last = now;
        if (!visible || document.hidden) return;
        real?.motion.update(seconds);
        controls.autoRotate = !calm && (!real || real.motion.settled);
        controls.update(seconds);
        renderer.render(scene, camera);
      });
      setStatus(real && !calm ? 'rideable' : 'ready');
    })().catch(() => { if (!gone.signal.aborted) setStatus('failed'); });

    return () => {
      gone.abort();
      undo.reverse().forEach(f => f());
      undo.length = 0;
    };
  }, [bike, bodyType, color]);

  if (status === 'failed') {
    return (
      <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
        3D preview is not supported on this device.
      </div>
    );
  }
  return (
    <div className="relative w-full h-full">
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" aria-label="3D model of your motorcycle" role="img" />
      {(status === 'rideable' || (status === 'loading' && bike)) && (
        <p className={`absolute inset-x-0 bottom-2 text-center text-[11px] pointer-events-none ${status === 'loading' ? 'animate-pulse' : ''}`}
           style={{ color: 'var(--text-muted)' }}>
          {status === 'loading' ? 'Loading 3D model…' : 'Drag to turn · Tap to ride'}
        </p>
      )}
    </div>
  );
}
