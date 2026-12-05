'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface Earth3DCanvasProps {
  variant?: 'trust' | 'compromised' | 'restored';
  paused?: boolean;
}

function latLonToVec3(latDeg: number, lonDeg: number, radius: number, target: THREE.Vector3) {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  target.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
  return target;
}

const HUBS: readonly [number, number][] = [
  [37.7, -122.4], // San Francisco
  [40.7, -74.0],  // New York
  [51.5, -0.1],   // London
  [50.1, 8.6],    // Frankfurt
  [47.3, 8.5],    // Zurich
  [35.6, 139.6],  // Tokyo
  [1.3, 103.8],   // Singapore
  [-33.8, 151.2], // Sydney
  [-23.5, -46.6], // Sao Paulo
  [25.2, 55.3],   // Dubai
  [37.5, 127.0],  // Seoul
  [19.0, 72.8],   // Mumbai
];

const ARC_PAIRS: readonly [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 9], [9, 11], [11, 6],
  [6, 5], [5, 0], [1, 8], [2, 4], [4, 6], [6, 7],
  [5, 10], [10, 0], [3, 5], [1, 3], [8, 2], [7, 5],
];

export function Earth3DCanvas({ variant = 'trust', paused = false }: Earth3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const variantRef = useRef(variant);
  const pausedRef = useRef(paused);
  const syncVariantRef = useRef<((v: 'trust' | 'compromised' | 'restored') => void) | null>(null);

  useEffect(() => {
    variantRef.current = variant;
    syncVariantRef.current?.(variant);
  }, [variant]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05070a);
    scene.fog = new THREE.FogExp2(0x05070a, 0.045);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.45, 6.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const hemiLight = new THREE.HemisphereLight(0x88baff, 0x060911, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xdcebff, 1.8);
    keyLight.position.set(5, 4, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2f81f7, 1.5);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    const earthGroup = new THREE.Group();
    earthGroup.rotation.z = 0.18;
    scene.add(earthGroup);

    const R = 1.85;
    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];

    // 1. Dark metallic obsidian Earth core
    const coreGeo = new THREE.SphereGeometry(R * 0.985, 36, 28);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      metalness: 0.45,
      roughness: 0.72,
    });
    geos.push(coreGeo);
    mats.push(coreMat);
    earthGroup.add(new THREE.Mesh(coreGeo, coreMat));

    // 2. Geodesic latitude/longitude digital lattice
    const cageGeo = new THREE.IcosahedronGeometry(R, 3);
    const wireGeo = new THREE.WireframeGeometry(cageGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x2f81f7,
      transparent: true,
      opacity: 0.14,
    });
    geos.push(cageGeo, wireGeo);
    mats.push(wireMat);
    earthGroup.add(new THREE.LineSegments(wireGeo, wireMat));

    // 3. Instanced surface network nodes (Fibonacci lattice)
    const nodeCount = 340;
    const dotGeo = new THREE.OctahedronGeometry(0.022, 0);
    const dotMat = new THREE.MeshStandardMaterial({
      color: 0x58a6ff,
      emissive: 0x2f81f7,
      emissiveIntensity: 1.35,
      roughness: 0.3,
      metalness: 0.2,
    });
    geos.push(dotGeo);
    mats.push(dotMat);
    const dotsMesh = new THREE.InstancedMesh(dotGeo, dotMat, nodeCount);
    const dummy = new THREE.Object3D();
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      dummy.position.set(
        Math.cos(theta) * radiusAtY * (R + 0.015),
        y * (R + 0.015),
        Math.sin(theta) * radiusAtY * (R + 0.015),
      );
      const s = 0.75 + ((i * 17) % 10) * 0.06;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      dotsMesh.setMatrixAt(i, dummy.matrix);
    }
    dotsMesh.computeBoundingSphere();
    earthGroup.add(dotsMesh);

    // 4. Major hub beacons + curved digital connection arcs
    const hubVectors = HUBS.map(([lat, lon]) => latLonToVec3(lat, lon, R + 0.02, new THREE.Vector3()));
    const hubGeo = new THREE.SphereGeometry(0.048, 12, 12);
    const hubMat = new THREE.MeshStandardMaterial({
      color: 0x79c0ff,
      emissive: 0x2f81f7,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });
    geos.push(hubGeo);
    mats.push(hubMat);
    hubVectors.forEach((v) => {
      const m = new THREE.Mesh(hubGeo, hubMat);
      m.position.copy(v);
      earthGroup.add(m);
    });

    const arcMat = new THREE.MeshBasicMaterial({
      color: 0x388bfd,
      transparent: true,
      opacity: 0.48,
    });
    mats.push(arcMat);

    const curves: THREE.QuadraticBezierCurve3[] = [];
    ARC_PAIRS.forEach(([aIdx, bIdx]) => {
      const start = hubVectors[aIdx];
      const end = hubVectors[bIdx];
      const dist = start.distanceTo(end);
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(R + 0.28 + dist * 0.16);
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      curves.push(curve);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.009, 6, false);
      geos.push(tubeGeo);
      earthGroup.add(new THREE.Mesh(tubeGeo, arcMat));
    });

    // 5. Pulsing light packets traveling along the connection arcs
    const packetGeo = new THREE.SphereGeometry(0.036, 8, 8);
    const packetMat = new THREE.MeshBasicMaterial({ color: 0xe6f1ff });
    geos.push(packetGeo);
    mats.push(packetMat);
    const packetsMesh = new THREE.InstancedMesh(packetGeo, packetMat, curves.length);
    packetsMesh.frustumCulled = false;
    earthGroup.add(packetsMesh);

    // 6. Subtle orbital telemetry halo ring
    const haloGeo = new THREE.TorusGeometry(R * 1.28, 0.008, 8, 72);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x2f81f7,
      transparent: true,
      opacity: 0.22,
    });
    geos.push(haloGeo);
    mats.push(haloMat);
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2.3;
    earthGroup.add(halo);

    // Pre-allocated scratch helpers (zero GC)
    const scratchPos = new THREE.Vector3();
    const targetColor = new THREE.Color();
    let elapsed = 0;
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;

    const getVariantHex = (v: 'trust' | 'compromised' | 'restored') =>
      v === 'restored' ? 0x3fb950 : v === 'compromised' ? 0xf85149 : 0x2f81f7;

    const applyVariantImmediate = (v: 'trust' | 'compromised' | 'restored') => {
      const hex = getVariantHex(v);
      dotMat.color.setHex(hex);
      dotMat.emissive.setHex(hex);
      hubMat.emissive.setHex(hex);
      arcMat.color.setHex(hex);
      wireMat.color.setHex(hex);
      haloMat.color.setHex(hex);
      renderer.render(scene, camera);
    };
    syncVariantRef.current = applyVariantImmediate;

    const update = (dt: number) => {
      if (!pausedRef.current) {
        elapsed += dt;
      }
      targetColor.setHex(getVariantHex(variantRef.current));
      const alpha = Math.min(1, dt * 8);
      dotMat.color.lerp(targetColor, alpha);
      dotMat.emissive.lerp(targetColor, alpha);
      hubMat.emissive.lerp(targetColor, alpha);
      arcMat.color.lerp(targetColor, alpha);
      wireMat.color.lerp(targetColor, alpha);
      haloMat.color.lerp(targetColor, alpha);

      earthGroup.rotation.y = elapsed * 0.22;

      for (let i = 0; i < curves.length; i++) {
        const t = (elapsed * (0.28 + (i % 4) * 0.06) + i * 0.19) % 1;
        curves[i].getPoint(t, scratchPos);
        dummy.position.copy(scratchPos);
        const pulse = 0.85 + 0.3 * Math.sin(elapsed * 5 + i);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        packetsMesh.setMatrixAt(i, dummy.matrix);
      }
      packetsMesh.instanceMatrix.needsUpdate = true;
    };

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 90);
        }
      };
      frameId = window.setTimeout(poll, 8);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      update(dt);
      renderer.render(scene, camera);

      if (prefersReduced) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) renderer.compile(scene, camera);
    applyVariantImmediate(variantRef.current);
    update(0.016);
    renderer.render(scene, camera);
    if (!prefersReduced) tick();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 300);
      const h = Math.max(container.clientHeight, 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      syncVariantRef.current = null;
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="earth-3d-canvas"
      className="w-full h-full"
      aria-label="Interactive 3D Digital Earth with glowing global cryptographic network connections"
    />
  );
}
