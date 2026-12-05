'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type Chain3DScenario = 'collision' | 'preimage' | 'quantum-ecc' | 'restored';

interface BitcoinChain3DCanvasProps {
  scenario: Chain3DScenario;
}

export function BitcoinChain3DCanvas({ scenario }: BitcoinChain3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scenarioRef = useRef<Chain3DScenario>(scenario);
  const syncScenarioRef = useRef<((sc: Chain3DScenario) => void) | null>(null);

  useEffect(() => {
    scenarioRef.current = scenario;
    syncScenarioRef.current?.(scenario);
  }, [scenario]);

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
    scene.fog = new THREE.FogExp2(0x05070a, 0.038);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.85, 8.9);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const hemiLight = new THREE.HemisphereLight(0x88baff, 0x090e18, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffeed9, 2.0);
    keyLight.position.set(6, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2f81f7, 1.5);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    const root = new THREE.Group();
    scene.add(root);

    const geos: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];

    const gridHelper = new THREE.GridHelper(18, 24, 0x1b2638, 0x0f1622);
    gridHelper.position.y = -1.65;
    root.add(gridHelper);

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x18212e,
      metalness: 0.72,
      roughness: 0.34,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x2f81f7,
      emissive: 0x2f81f7,
      emissiveIntensity: 1.35,
      metalness: 0.2,
      roughness: 0.24,
    });
    const linkMat = new THREE.MeshStandardMaterial({
      color: 0x3fb950,
      emissive: 0x3fb950,
      emissiveIntensity: 1.2,
      roughness: 0.3,
    });
    const walletMat = new THREE.MeshStandardMaterial({
      color: 0x3fb950,
      emissive: 0x3fb950,
      emissiveIntensity: 1.45,
      metalness: 0.35,
      roughness: 0.22,
    });
    const forkMat = new THREE.MeshStandardMaterial({
      color: 0xf85149,
      emissive: 0xf85149,
      emissiveIntensity: 1.5,
      roughness: 0.25,
      metalness: 0.25,
    });
    const collisionGhostMat = new THREE.MeshStandardMaterial({
      color: 0xd29922,
      emissive: 0xd29922,
      emissiveIntensity: 1.4,
      transparent: true,
      opacity: 0.88,
      roughness: 0.2,
    });
    mats.push(frameMat, coreMat, linkMat, walletMat, forkMat, collisionGhostMat);

    // 3-part composite block: dark outer shell + luminous equatorial band + Merkle crystal cap
    const outerGeo = new THREE.BoxGeometry(0.92, 0.92, 0.92);
    const bandGeo = new THREE.BoxGeometry(0.96, 0.16, 0.96);
    const capGeo = new THREE.OctahedronGeometry(0.24, 0);
    const conduitGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.85, 12);
    conduitGeo.rotateZ(Math.PI / 2);
    geos.push(outerGeo, bandGeo, capGeo, conduitGeo);

    const makeBlock = (accentMat: THREE.Material) => {
      const g = new THREE.Group();
      const base = new THREE.Mesh(outerGeo, frameMat);
      const band = new THREE.Mesh(bandGeo, accentMat);
      const cap = new THREE.Mesh(capGeo, accentMat);
      cap.position.y = 0.68;
      g.add(base, band, cap);
      return g;
    };

    const mainBlocks: THREE.Group[] = [];
    const mainLinks: THREE.Mesh[] = [];
    const spacing = 1.65;
    const startX = -((6 - 1) * spacing) / 2;

    for (let i = 0; i < 6; i++) {
      const blk = makeBlock(coreMat);
      blk.position.set(startX + i * spacing, -0.3, 0);
      root.add(blk);
      mainBlocks.push(blk);

      if (i < 5) {
        const link = new THREE.Mesh(conduitGeo, linkMat);
        link.position.set(startX + i * spacing + spacing / 2, -0.3, 0);
        root.add(link);
        mainLinks.push(link);
      }
    }

    // Scenario A: Colliding ghost twin block (hidden by default)
    const collisionGhost = makeBlock(collisionGhostMat);
    collisionGhost.position.set(startX + 3 * spacing, -0.3, 1.35);
    collisionGhost.visible = false;
    collisionGhost.scale.setScalar(0.001);
    root.add(collisionGhost);

    // Scenario B: Attacker forged PoW fork branch (hidden by default)
    const forkGroup = new THREE.Group();
    const forkBlocks: THREE.Group[] = [];
    for (let i = 0; i < 3; i++) {
      const fb = makeBlock(forkMat);
      fb.position.set(startX + (3 + i) * spacing, -0.95, 1.55 + i * 0.18);
      forkGroup.add(fb);
      forkBlocks.push(fb);
    }
    forkGroup.visible = false;
    forkGroup.scale.setScalar(0.001);
    root.add(forkGroup);

    // Upper Orbit: secp256k1 Wallet / Signature Satellites
    const walletGroup = new THREE.Group();
    const walletRingGeo = new THREE.TorusGeometry(0.38, 0.042, 10, 28);
    const walletGemGeo = new THREE.OctahedronGeometry(0.2, 0);
    const beamGeo = new THREE.CylinderGeometry(0.032, 0.065, 2.1, 10);
    geos.push(walletRingGeo, walletGemGeo, beamGeo);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xf85149,
      transparent: true,
      opacity: 0,
    });
    mats.push(beamMat);

    const wallets: THREE.Group[] = [];
    const quantumBeams: THREE.Mesh[] = [];
    const walletPositions = [-3.1, -1.0, 1.0, 3.1];

    walletPositions.forEach((wx) => {
      const wg = new THREE.Group();
      const ring = new THREE.Mesh(walletRingGeo, walletMat);
      ring.rotation.x = Math.PI / 2.4;
      const gem = new THREE.Mesh(walletGemGeo, walletMat);
      wg.add(ring, gem);
      wg.position.set(wx, 1.55, -0.2);
      walletGroup.add(wg);
      wallets.push(wg);

      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(wx, 2.55, -0.2);
      beam.visible = false;
      walletGroup.add(beam);
      quantumBeams.push(beam);
    });
    root.add(walletGroup);

    const getPalette = (sc: Chain3DScenario) => {
      if (sc === 'collision') {
        return { core: 0xd29922, link: 0xd29922, wallet: 0x3fb950 };
      }
      if (sc === 'preimage') {
        return { core: 0xf85149, link: 0xf85149, wallet: 0x3fb950 };
      }
      if (sc === 'quantum-ecc') {
        return { core: 0x3fb950, link: 0x3fb950, wallet: 0xf85149 };
      }
      return { core: 0x3fb950, link: 0x2f81f7, wallet: 0x3fb950 };
    };

    const applyScenarioImmediate = (sc: Chain3DScenario) => {
      const pal = getPalette(sc);
      coreMat.color.setHex(pal.core);
      coreMat.emissive.setHex(pal.core);
      linkMat.color.setHex(pal.link);
      linkMat.emissive.setHex(pal.link);
      walletMat.color.setHex(pal.wallet);
      walletMat.emissive.setHex(pal.wallet);

      const isCollision = sc === 'collision';
      collisionGhost.visible = isCollision;
      collisionGhost.scale.setScalar(isCollision ? 1 : 0.001);

      const isPreimage = sc === 'preimage';
      forkGroup.visible = isPreimage;
      forkGroup.scale.setScalar(isPreimage ? 1 : 0.001);
      mainLinks.forEach((link, idx) => {
        link.scale.x = isPreimage && idx >= 2 ? 0.14 : 1.0;
      });
      mainBlocks.forEach((blk, idx) => {
        blk.position.y = isPreimage && idx >= 3 ? 0.1 : -0.3;
      });

      const isQuantum = sc === 'quantum-ecc';
      beamMat.opacity = isQuantum ? 0.72 : 0;
      quantumBeams.forEach((beam) => {
        beam.visible = isQuantum;
      });

      renderer.render(scene, camera);
    };

    syncScenarioRef.current = applyScenarioImmediate;

    let elapsed = 0;
    let lastTime = performance.now();
    let frameId = 0;
    let disposed = false;

    const update = (dt: number) => {
      elapsed += dt;
      const sc = scenarioRef.current;

      root.rotation.y = Math.sin(elapsed * 0.32) * 0.13;

      mainBlocks.forEach((blk, idx) => {
        const baseY = -0.3 + Math.sin(elapsed * 1.6 + idx * 0.7) * 0.05;
        const targetY =
          sc === 'preimage' && idx >= 3
            ? baseY + 0.35 + Math.sin(elapsed * 4.5 + idx) * 0.07
            : baseY;
        blk.position.y = THREE.MathUtils.damp(blk.position.y, targetY, 8, dt);
        blk.rotation.y =
          sc === 'collision' && idx === 3
            ? Math.sin(elapsed * 5.5) * 0.25
            : Math.sin(elapsed * 0.6 + idx) * 0.08;
      });

      if (sc === 'collision') {
        collisionGhost.position.z = 0.85 + Math.sin(elapsed * 3) * 0.35;
        collisionGhost.position.y = -0.3 + Math.cos(elapsed * 3) * 0.1;
      }

      if (sc === 'preimage') {
        forkBlocks.forEach((fb, i) => {
          fb.position.y = -0.82 + Math.sin(elapsed * 3 + i) * 0.07;
        });
      }

      wallets.forEach((wg, i) => {
        wg.rotation.y = elapsed * (sc === 'quantum-ecc' ? 2.6 : 0.8) + i;
        wg.position.y = 1.55 + Math.sin(elapsed * 2 + i) * 0.07;
      });

      if (sc === 'quantum-ecc') {
        beamMat.opacity = 0.58 + 0.25 * Math.sin(elapsed * 6);
      }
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
    applyScenarioImmediate(scenarioRef.current);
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
      syncScenarioRef.current = null;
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
      data-testid="bitcoin-3d-canvas"
      data-scenario={scenario}
      className="w-full h-full"
      aria-label={`Interactive 3D Bitcoin blockchain visualization in ${scenario} scenario`}
    />
  );
}
