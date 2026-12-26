import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getItemsForLevel, type GameLevel, type ItemId } from '@rabbit-blitz/shared';
import type { PedestalPulse } from '../store/gameStore';

interface PedestalStage3DProps {
  level: GameLevel;
  disabled: boolean;
  locked: boolean;
  paused?: boolean;
  lowPowerMode: boolean;
  highlightedAnswer: ItemId | null;
  lastPulse: PedestalPulse | null;
  onPick: (item: ItemId) => void;
}

interface PedestalSlot {
  id: ItemId;
  root: THREE.Group;
  modelPivot: THREE.Group;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshStandardMaterial;
  baseHex: number;
  baseY: number;
  angleY: number;
  spinBoost: number;
  jumpVel: number;
  jumpY: number;
  shakeTime: number;
  hoverAmount: number;
  feedbackTimer: number;
  feedbackColor: number | null;
}

const TARGET_HEIGHT: Record<ItemId, number> = {
  bunny: 1.05,
  mushroom: 0.92,
  tent: 0.96,
  canoe: 0.52,
  ring: 0.92,
  cactus: 1.08,
};

const TARGET_MAX_SPAN: Record<ItemId, number> = {
  bunny: 1.15,
  mushroom: 1.15,
  tent: 1.25,
  canoe: 1.52,
  ring: 1.1,
  cactus: 1.05,
};

const INITIAL_YAW: Record<ItemId, number> = {
  bunny: 0.2,
  mushroom: 0,
  tent: 0.35,
  canoe: Math.PI * 0.42,
  ring: 0.2,
  cactus: 0.25,
};

function disposeMaterial(mat: THREE.Material): void {
  const rec = mat as unknown as Record<string, unknown>;
  const texKeys = [
    'map',
    'normalMap',
    'roughnessMap',
    'metalnessMap',
    'emissiveMap',
    'aoMap',
    'alphaMap',
  ];
  for (const key of texKeys) {
    const val = rec[key];
    if (val && typeof (val as THREE.Texture).dispose === 'function') {
      (val as THREE.Texture).dispose();
    }
  }
  mat.dispose();
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry?.dispose();
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach(disposeMaterial);
    } else if (mesh.material) {
      disposeMaterial(mesh.material);
    }
  });
}

function makePaintedWoodMaterial(hex: string): THREE.MeshStandardMaterial {
  const isWhite = hex.toUpperCase() === '#FFFFFF';
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex),
    roughness: isWhite ? 0.3 : 0.26,
    metalness: 0.06,
    emissive: new THREE.Color(isWhite ? '#334155' : hex),
    emissiveIntensity: isWhite ? 0.05 : 0.08,
  });
}

export function PedestalStage3D({
  level,
  disabled,
  locked,
  paused = false,
  lowPowerMode,
  highlightedAnswer,
  lastPulse,
  onPick,
}: PedestalStage3DProps) {
  const items = getItemsForLevel(level);
  const count = items.length;
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slotsRef = useRef<PedestalSlot[]>([]);
  const wakeRef = useRef<(() => void) | null>(null);
  const lowPowerRef = useRef(lowPowerMode);
  const pausedRef = useRef(paused);
  const hoveredIndexRef = useRef<number | null>(null);
  const answerRef = useRef<ItemId | null>(highlightedAnswer);
  const [hoveredId, setHoveredId] = useState<ItemId | null>(null);
  const [modelsReady, setModelsReady] = useState(0);

  lowPowerRef.current = lowPowerMode;
  pausedRef.current = paused;
  answerRef.current = highlightedAnswer;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = stageRef.current;
    if (!canvas || !container) return;

    setModelsReady(0);
    const levelItems = getItemsForLevel(level);
    const colCount = levelItems.length;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = false;

    const scene = new THREE.Scene();

    // Exact orthographic mapping:
    // - 5 columns (Lv1): x = -4, -2, 0, +2, +4 (frustumWidth = 10)
    // - 6 columns (Lv2): x = -5, -3, -1, +1, +3, +5 (frustumWidth = 12)
    const frustumWidth = colCount * 2;
    const camera = new THREE.OrthographicCamera(-colCount, colCount, 1.6, -1.6, 0.1, 30);
    camera.position.set(0, 1.55, 8.5);
    camera.lookAt(0, -0.05, 0);

    // Soft bright studio lighting without shadows
    const hemi = new THREE.HemisphereLight('#F8FAFC', '#334155', 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFFFFF', 1.65);
    keyLight.position.set(4, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#93C5FD', 0.65);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    // Shared pedestal geometries (zero runtime allocations)
    const baseGeo = new THREE.CylinderGeometry(0.76, 0.86, 0.24, 28);
    const capGeo = new THREE.CylinderGeometry(0.7, 0.74, 0.06, 28);
    const ringGeo = new THREE.TorusGeometry(0.75, 0.055, 10, 36);
    const shadowGeo = new THREE.CircleGeometry(0.56, 24);

    const baseMat = new THREE.MeshStandardMaterial({
      color: '#1E293B',
      roughness: 0.45,
      metalness: 0.2,
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: '#334155',
      roughness: 0.38,
      metalness: 0.15,
    });
    const shadowMat = new THREE.MeshBasicMaterial({
      color: '#020617',
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });

    const slots: PedestalSlot[] = [];
    const paintMaterials: THREE.Material[] = [];
    const loadedScenes: THREE.Object3D[] = [];
    const fallbackGeos: THREE.BufferGeometry[] = [];
    const loader = new GLTFLoader();
    let disposed = false;

    levelItems.forEach((item, index) => {
      const root = new THREE.Group();
      root.position.set(-(colCount - 1) + index * 2, -0.58, 0);
      scene.add(root);

      const pedestalBase = new THREE.Mesh(baseGeo, baseMat);
      pedestalBase.position.y = -0.14;
      root.add(pedestalBase);

      const pedestalCap = new THREE.Mesh(capGeo, capMat);
      pedestalCap.position.y = 0.0;
      root.add(pedestalCap);

      const baseHex = new THREE.Color(item.hex).getHex();
      const ringMat = new THREE.MeshStandardMaterial({
        color: baseHex,
        emissive: baseHex,
        emissiveIntensity: item.color === 'white' ? 0.25 : 0.35,
        roughness: 0.28,
        metalness: 0.15,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = -0.01;
      root.add(ringMesh);

      const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.y = 0.036;
      root.add(contactShadow);

      const modelPivot = new THREE.Group();
      modelPivot.position.y = 0.04;
      modelPivot.rotation.y = INITIAL_YAW[item.id];
      root.add(modelPivot);

      const slot: PedestalSlot = {
        id: item.id,
        root,
        modelPivot,
        ringMesh,
        ringMat,
        baseHex,
        baseY: 0.04,
        angleY: INITIAL_YAW[item.id],
        spinBoost: 0,
        jumpVel: 0,
        jumpY: 0,
        shakeTime: 0,
        hoverAmount: 0,
        feedbackTimer: 0,
        feedbackColor: null,
      };
      slots.push(slot);

      const paintMat = makePaintedWoodMaterial(item.hex);
      paintMaterials.push(paintMat);

      loader.load(
        item.modelUrl,
        (gltf) => {
          const obj = gltf.scene;
          if (disposed) {
            disposeObject3D(obj);
            return;
          }
          obj.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              const oldMat = mesh.material;
              if (Array.isArray(oldMat)) {
                oldMat.forEach(disposeMaterial);
              } else if (oldMat) {
                disposeMaterial(oldMat);
              }
              mesh.material = paintMat;
              mesh.castShadow = false;
              mesh.receiveShadow = false;
            }
          });
          loadedScenes.push(obj);

          // Normalize scale & center on pedestal
          const box = new THREE.Box3().setFromObject(obj);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const heightScale = size.y > 0.001 ? TARGET_HEIGHT[item.id] / size.y : 1;
          const horizMax = Math.max(size.x, size.z, 0.001);
          const spanScale = TARGET_MAX_SPAN[item.id] / horizMax;
          const scale = Math.min(heightScale, spanScale);

          obj.scale.setScalar(scale);
          obj.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
          modelPivot.add(obj);
          setModelsReady((v) => v + 1);
          wake();
        },
        undefined,
        () => {
          // Fallback primitive so stage stays usable even if a GLB fails
          if (disposed) return;
          const fallbackGeo = new THREE.BoxGeometry(0.65, 0.65, 0.65);
          fallbackGeos.push(fallbackGeo);
          const fallbackMesh = new THREE.Mesh(fallbackGeo, paintMat);
          fallbackMesh.position.y = 0.34;
          modelPivot.add(fallbackMesh);
          wake();
        },
      );
    });

    slotsRef.current = slots;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(100, Math.floor(rect.width));
      const h = Math.max(80, Math.floor(rect.height));
      renderer.setSize(w, h, false);
      const halfH = (frustumWidth * h) / w / 2;
      camera.left = -colCount;
      camera.right = colCount;
      camera.top = halfH;
      camera.bottom = -halfH;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    let rafId = 0;
    let lastTs = performance.now();
    let running = false;

    const renderFrame = (ts: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      let needsMoreFrames = !lowPowerRef.current && !pausedRef.current;
      const ans = answerRef.current;

      for (let i = 0; i < slots.length; i++) {
        const s = slots[i];
        const isHovered = hoveredIndexRef.current === i;
        const isAnswer = ans === s.id;

        // Smooth hover amount
        const targetHover = isHovered ? 1 : 0;
        const prevHover = s.hoverAmount;
        s.hoverAmount += (targetHover - s.hoverAmount) * Math.min(1, dt * 14);
        if (Math.abs(s.hoverAmount - prevHover) > 0.002) needsMoreFrames = true;

        // Idle rotation (only when active and NOT in lowPowerMode)
        if (!lowPowerRef.current && !pausedRef.current) {
          s.angleY += dt * (isHovered ? 1.85 : 0.72);
        }

        // Spin boost on pick/answer
        if (s.spinBoost > 0.01) {
          s.angleY += s.spinBoost * dt;
          s.spinBoost *= Math.pow(0.06, dt);
          needsMoreFrames = true;
        } else {
          s.spinBoost = 0;
        }

        // Jump physics
        if (s.jumpY > 0 || s.jumpVel > 0) {
          s.jumpY += s.jumpVel * dt;
          s.jumpVel -= 9.5 * dt;
          if (s.jumpY <= 0) {
            s.jumpY = 0;
            s.jumpVel = 0;
          } else {
            needsMoreFrames = true;
          }
        }

        // Shake on wrong pick
        let shakeX = 0;
        if (s.shakeTime > 0) {
          s.shakeTime = Math.max(0, s.shakeTime - dt);
          shakeX = Math.sin(s.shakeTime * 56) * 0.14 * (s.shakeTime / 0.35);
          needsMoreFrames = true;
        }

        // Feedback ring timer
        if (s.feedbackTimer > 0) {
          s.feedbackTimer = Math.max(0, s.feedbackTimer - dt);
          needsMoreFrames = true;
        }

        const answerLift = isAnswer ? 0.18 + Math.sin(ts * 0.01) * 0.06 : 0;
        if (isAnswer && !pausedRef.current) needsMoreFrames = true;

        s.modelPivot.rotation.y = s.angleY;
        s.modelPivot.position.y = s.baseY + s.jumpY + s.hoverAmount * 0.1 + answerLift;
        s.modelPivot.position.x = shakeX;
        const sc = 1 + s.hoverAmount * 0.08 + (isAnswer ? 0.1 : 0);
        s.modelPivot.scale.setScalar(sc);

        // Ring color feedback
        if (isAnswer) {
          s.ringMat.color.setHex(0xfacc15);
          s.ringMat.emissive.setHex(0xfacc15);
          s.ringMat.emissiveIntensity = 0.95;
        } else if (s.feedbackTimer > 0 && s.feedbackColor !== null) {
          s.ringMat.color.setHex(s.feedbackColor);
          s.ringMat.emissive.setHex(s.feedbackColor);
          s.ringMat.emissiveIntensity = 0.9;
        } else {
          s.ringMat.color.setHex(s.baseHex);
          s.ringMat.emissive.setHex(s.baseHex);
          s.ringMat.emissiveIntensity = isHovered ? 0.72 : 0.32;
        }
      }

      renderer.render(scene, camera);

      if (needsMoreFrames && !document.hidden && !pausedRef.current) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (disposed || running || document.hidden) return;
      running = true;
      lastTs = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    wakeRef.current = wake;
    wake();

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        running = false;
      } else {
        wake();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      wakeRef.current = null;
      slotsRef.current = [];
      hoveredIndexRef.current = null;
      document.removeEventListener('visibilitychange', onVisibility);
      resizeObserver.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      loadedScenes.forEach(disposeObject3D);
      fallbackGeos.forEach((g) => g.dispose());
      paintMaterials.forEach((m) => m.dispose());
      baseGeo.dispose();
      capGeo.dispose();
      ringGeo.dispose();
      shadowGeo.dispose();
      baseMat.dispose();
      capMat.dispose();
      shadowMat.dispose();
      slots.forEach((s) => s.ringMat.dispose());
      scene.clear();
      renderer.renderLists?.dispose();
      renderer.dispose();
    };
  }, [level]);

  // Wake RAF when toggling low power mode, answer highlight, or pause state
  useEffect(() => {
    wakeRef.current?.();
  }, [lowPowerMode, highlightedAnswer, paused]);

  // Trigger jump / spin / shake / color pulse from store
  useEffect(() => {
    if (!lastPulse) return;
    const slot = slotsRef.current.find((s) => s.id === lastPulse.item);
    if (!slot) return;
    if (lastPulse.kind === 'pick') {
      slot.jumpVel = 3.6;
      slot.spinBoost = 7.5;
    } else if (lastPulse.kind === 'wrong') {
      slot.shakeTime = 0.36;
      slot.feedbackColor = 0xef4444;
      slot.feedbackTimer = 0.55;
    } else if (lastPulse.kind === 'answer') {
      slot.jumpVel = 4.2;
      slot.spinBoost = 9.0;
      slot.feedbackColor = 0x22c55e;
      slot.feedbackTimer = 1.15;
    }
    wakeRef.current?.();
  }, [lastPulse]);

  const handleEnter = (idx: number, id: ItemId) => {
    hoveredIndexRef.current = idx;
    setHoveredId(id);
    wakeRef.current?.();
  };

  const handleLeave = () => {
    hoveredIndexRef.current = null;
    setHoveredId(null);
    wakeRef.current?.();
  };

  const handleSelect = (idx: number, id: ItemId) => {
    const slot = slotsRef.current[idx];
    if (slot) {
      slot.jumpVel = 3.2;
      slot.spinBoost = 6.0;
      wakeRef.current?.();
    }
    onPick(id);
  };

  return (
    <div className="relative w-full shrink-0 safe-bottom bg-slate-950/75 border-t border-slate-700/60">
      {/* Subtle 5/6-column divider backing */}
      <div className="relative mx-auto w-full max-w-5xl px-2 pt-1 pb-2">
        <div ref={stageRef} className="relative h-[126px] sm:h-[144px] md:h-[154px] w-full">
          {/* Single WebGL Canvas for all 5 (Lv1) or 6 (Lv2) 3D pedestals */}
          <canvas
            ref={canvasRef}
            className="pointer-events-none block h-full w-full"
            aria-hidden="true"
            data-ready={modelsReady}
            data-count={count}
          />

          {/* Transparent click/tap hit columns perfectly aligned with orthographic pedestals */}
          <div className={`absolute inset-0 grid ${count === 6 ? 'grid-cols-6' : 'grid-cols-5'}`}>
            {items.map((item, idx) => {
              const isAnswer = highlightedAnswer === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={disabled || locked}
                  onMouseEnter={() => handleEnter(idx, item.id)}
                  onMouseLeave={handleLeave}
                  onClick={() => handleSelect(idx, item.id)}
                  aria-label={`Chọn ${item.name} (Phím ${item.key})`}
                  className={[
                    'h-full w-full rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
                    disabled || locked ? 'cursor-default' : 'cursor-pointer active:scale-[0.98]',
                    isAnswer ? 'bg-amber-400/10' : 'hover:bg-slate-200/5',
                  ].join(' ')}
                />
              );
            })}
          </div>
        </div>

        {/* Bold number buttons (1..5 or 1..6) directly below each pedestal */}
        <div className={`grid ${count === 6 ? 'grid-cols-6' : 'grid-cols-5'} gap-1 sm:gap-2 mt-0.5`}>
          {items.map((item, idx) => {
            const isAnswer = highlightedAnswer === item.id;
            const isHovered = hoveredId === item.id;
            const isWhite = item.color === 'white';
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled || locked}
                onMouseEnter={() => handleEnter(idx, item.id)}
                onMouseLeave={handleLeave}
                onClick={() => handleSelect(idx, item.id)}
                className={[
                  'group flex items-center justify-center gap-1 sm:gap-1.5 rounded-xl border px-1 py-1.5 sm:py-2 transition-all',
                  disabled || locked ? 'cursor-default opacity-70' : 'cursor-pointer active:scale-95',
                  isAnswer
                    ? 'border-amber-300 bg-amber-400/25 shadow-[0_0_16px_rgba(250,204,21,0.35)]'
                    : isHovered
                      ? 'border-slate-400 bg-slate-800'
                      : 'border-slate-700/80 bg-slate-900/90 hover:border-slate-500',
                ].join(' ')}
              >
                <span
                  className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg font-display text-lg sm:text-xl font-extrabold leading-none shadow-sm"
                  style={{
                    backgroundColor: item.hex,
                    color: isWhite || item.color === 'yellow' ? '#0F172A' : '#FFFFFF',
                    border: isWhite ? '2px solid #94A3B8' : '2px solid rgba(15,23,42,0.28)',
                  }}
                >
                  {item.key}
                </span>
                <span className="hidden sm:inline truncate text-[11px] md:text-xs font-bold text-slate-100">
                  {item.shortName}
                </span>
                <span
                  className="sm:hidden h-2 w-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: item.hex,
                    border: isWhite ? '1px solid #94A3B8' : 'none',
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
