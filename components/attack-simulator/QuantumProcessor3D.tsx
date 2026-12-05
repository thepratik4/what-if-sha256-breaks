'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type QuantumVisualMode = 'grover' | 'shor';

interface QuantumProcessor3DProps {
  mode: QuantumVisualMode;
}

export function QuantumProcessor3D({ mode }: QuantumProcessor3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<QuantumVisualMode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL via GPU renderer string (Three.js skill guard)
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
    scene.fog = new THREE.FogExp2(0x05070a, 0.06);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 1.0, 7.6);
    camera.lookAt(0, 0.12, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Procedural Studio Environment Map for metallic dilution cryostat plates
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm key light + cool hemisphere fill
    const hemiLight = new THREE.HemisphereLight(0x8bb8ff, 0x0b101a, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6c7, 2.0);
    keyLight.position.set(5, 7, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2f81f7, 1.4);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);

    // Composite Multi-Part Quantum Dilution Cryostat & Qubit Array (THREE.Group)
    const cryostatGroup = new THREE.Group();
    cryostatGroup.position.y = 0.28;
    scene.add(cryostatGroup);

    const goldPlateMat = new THREE.MeshStandardMaterial({
      color: 0xd4a448,
      metalness: 0.92,
      roughness: 0.22,
    });
    const darkTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x1e2633,
      metalness: 0.65,
      roughness: 0.52,
    });
    const copperCoilMat = new THREE.MeshStandardMaterial({
      color: 0xb86f4c,
      metalness: 0.85,
      roughness: 0.32,
    });
    const accentGlowMat = new THREE.MeshStandardMaterial({
      color: 0x2f81f7,
      emissive: 0x2f81f7,
      emissiveIntensity: 1.4,
      metalness: 0.2,
      roughness: 0.25,
    });

    // 1. Primary Cryostat Thermal Stages (4 tiered bevel-edged gold plates)
    const plateSpecs = [
      { y: 1.65, r: 1.45, h: 0.08 },
      { y: 0.95, r: 1.25, h: 0.07 },
      { y: 0.25, r: 1.05, h: 0.07 },
      { y: -0.45, r: 0.82, h: 0.08 },
    ];
    const sharedGeos: THREE.BufferGeometry[] = [];

    plateSpecs.forEach((p) => {
      const plateGeo = new THREE.CylinderGeometry(p.r, p.r * 0.97, p.h, 32);
      sharedGeos.push(plateGeo);
      const plate = new THREE.Mesh(plateGeo, goldPlateMat);
      plate.position.y = p.y;
      cryostatGroup.add(plate);
    });

    // 2. Vertical Cryogenic Support Struts & Coaxial Waveguides
    const strutGeo = new THREE.CylinderGeometry(0.032, 0.032, 2.2, 12);
    const waveGeo = new THREE.CylinderGeometry(0.016, 0.016, 2.1, 10);
    sharedGeos.push(strutGeo, waveGeo);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const strut = new THREE.Mesh(strutGeo, darkTitaniumMat);
      strut.position.set(Math.cos(angle) * 0.72, 0.6, Math.sin(angle) * 0.72);
      cryostatGroup.add(strut);

      const wave = new THREE.Mesh(waveGeo, copperCoilMat);
      wave.position.set(Math.cos(angle + 0.52) * 0.45, 0.55, Math.sin(angle + 0.52) * 0.45);
      cryostatGroup.add(wave);
    }

    // 3. Central Mixing Chamber Core & Superconducting Qubit Processor Wafer
    const coreHousingGeo = new THREE.CylinderGeometry(0.42, 0.36, 0.48, 24);
    const chipGeo = new THREE.BoxGeometry(0.46, 0.06, 0.46);
    const ringGeo = new THREE.TorusGeometry(1.58, 0.014, 10, 64);
    const innerRingGeo = new THREE.TorusGeometry(1.18, 0.01, 10, 48);
    sharedGeos.push(coreHousingGeo, chipGeo, ringGeo, innerRingGeo);

    const coreHousing = new THREE.Mesh(coreHousingGeo, darkTitaniumMat);
    coreHousing.position.y = -0.78;
    cryostatGroup.add(coreHousing);

    const qubitChip = new THREE.Mesh(chipGeo, accentGlowMat);
    qubitChip.position.y = -1.06;
    cryostatGroup.add(qubitChip);

    const orbitalRingA = new THREE.Mesh(ringGeo, accentGlowMat);
    orbitalRingA.position.y = -1.05;
    orbitalRingA.rotation.x = Math.PI / 2.2;
    cryostatGroup.add(orbitalRingA);

    const orbitalRingB = new THREE.Mesh(innerRingGeo, copperCoilMat);
    orbitalRingB.position.y = -1.05;
    orbitalRingB.rotation.x = Math.PI / 1.75;
    orbitalRingB.rotation.z = 0.4;
    cryostatGroup.add(orbitalRingB);

    // 4. Instanced Superconducting Qubit Nodes orbiting the processor core
    const qubitCount = 24;
    const qubitSphereGeo = new THREE.OctahedronGeometry(0.07, 1);
    sharedGeos.push(qubitSphereGeo);
    const qubitInstanced = new THREE.InstancedMesh(qubitSphereGeo, accentGlowMat, qubitCount);
    qubitInstanced.frustumCulled = false;
    cryostatGroup.add(qubitInstanced);

    // Subtle grounded contact disc beneath processor
    const baseDiscGeo = new THREE.RingGeometry(0.9, 1.85, 48);
    sharedGeos.push(baseDiscGeo);
    const baseDiscMat = new THREE.MeshBasicMaterial({
      color: 0x2f81f7,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const baseDisc = new THREE.Mesh(baseDiscGeo, baseDiscMat);
    baseDisc.rotation.x = -Math.PI / 2;
    baseDisc.position.y = -1.52;
    scene.add(baseDisc);

    // Reusable scratch objects (zero GC in loop)
    const dummy = new THREE.Object3D();
    const targetColor = new THREE.Color();
    const clock = new THREE.Clock();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;

    const updateScene = (dt: number) => {
      elapsed += dt;
      const isShor = modeRef.current === 'shor';

      targetColor.setHex(isShor ? 0xf85149 : 0x2f81f7);
      accentGlowMat.color.lerp(targetColor, Math.min(1, dt * 6));
      accentGlowMat.emissive.lerp(targetColor, Math.min(1, dt * 6));
      baseDiscMat.color.lerp(targetColor, Math.min(1, dt * 6));

      cryostatGroup.rotation.y = elapsed * (isShor ? 0.55 : 0.28);
      orbitalRingA.rotation.z = elapsed * (isShor ? 0.9 : 0.35);
      orbitalRingB.rotation.y = -elapsed * (isShor ? 0.7 : 0.3);

      for (let i = 0; i < qubitCount; i++) {
        const theta = (i / qubitCount) * Math.PI * 2 + elapsed * (isShor ? 0.85 : 0.45);
        const radius = i % 2 === 0 ? 1.58 : 1.18;
        const waveY = Math.sin(elapsed * 2.2 + i * 0.7) * 0.22 - 1.05;
        dummy.position.set(Math.cos(theta) * radius, waveY, Math.sin(theta) * radius);
        dummy.rotation.set(elapsed + i, theta, 0);
        const scale = isShor ? 1.12 + 0.18 * Math.sin(elapsed * 4 + i) : 0.95;
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        qubitInstanced.setMatrixAt(i, dummy.matrix);
      }
      qubitInstanced.instanceMatrix.needsUpdate = true;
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
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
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
      const dt = Math.min(clock.getDelta(), 0.1);
      updateScene(dt);
      renderer.render(scene, camera);

      if (prefersReduced) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    updateScene(0.016);
    renderer.render(scene, camera);
    if (!prefersReduced) {
      tick();
    }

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
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      sharedGeos.forEach((g) => g.dispose());
      goldPlateMat.dispose();
      darkTitaniumMat.dispose();
      copperCoilMat.dispose();
      accentGlowMat.dispose();
      baseDiscMat.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="quantum-processor-3d"
      data-mode={mode}
      className="w-full h-[360px] sm:h-[400px] rounded-md overflow-hidden border border-white/[0.08] bg-[#05070A]"
      aria-label={`Interactive 3D quantum dilution processor visualization in ${
        mode === 'grover' ? 'Grover search' : 'Shor elliptic-curve'
      } mode`}
    />
  );
}
