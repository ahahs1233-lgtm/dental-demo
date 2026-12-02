import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface Tooth3DSceneProps {
  reducedMotion: boolean;
  onWebGLContextLost?: () => void;
}

export function detectWebGLCapability(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

const StudioEnvironment: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = renderTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    return () => {
      scene.environment = null;
      renderTarget.dispose();
    };
  }, [gl, scene]);

  return null;
};

interface MolarToothProps {
  reducedMotion: boolean;
  dragRotationRef: React.MutableRefObject<{ yaw: number; pitch: number; isDragging: boolean }>;
  tiltRef: React.MutableRefObject<{ x: number; y: number }>;
}

const MolarToothModel: React.FC<MolarToothProps> = ({
  reducedMotion,
  dragRotationRef,
  tiltRef,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const autoSpinRef = useRef(0);
  const currentRotRef = useRef({ x: 0.14, y: -0.25 });

  // Procedural geometries & pearl physical material created once and disposed cleanly
  const { geometries, material } = useMemo(() => {
    const crownCore = new THREE.SphereGeometry(0.86, 40, 32);
    const cuspGeo = new THREE.SphereGeometry(0.45, 32, 24);
    const waistGeo = new THREE.SphereGeometry(0.68, 32, 24);
    const rootGeo = new THREE.CapsuleGeometry(0.24, 0.72, 14, 24);
    const ridgeGeo = new THREE.SphereGeometry(0.32, 24, 18);

    const pearlMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FAFDFE'),
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 0.36,
      iridescenceIOR: 1.32,
      sheen: 0.55,
      sheenRoughness: 0.3,
      sheenColor: new THREE.Color('#7FE8EB'),
      envMapIntensity: 1.2,
    });

    return {
      geometries: { crownCore, cuspGeo, waistGeo, rootGeo, ridgeGeo },
      material: pearlMaterial,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      material.dispose();
    };
  }, [geometries, material]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const t = state.clock.getElapsedTime();

    if (!reducedMotion) {
      // 4-second breathing loop between scale 1.00 and 1.04
      const breathe = 1.02 + 0.02 * Math.sin((t * Math.PI * 2) / 4);
      group.scale.setScalar(breathe);

      // Gentle vertical float
      group.position.y = 0.12 + 0.09 * Math.sin(t * 1.45);

      // Slow idle rotation when not dragging
      if (!dragRotationRef.current.isDragging) {
        autoSpinRef.current += delta * 0.35;
      }
    } else {
      group.scale.setScalar(1.0);
      group.position.y = 0.1;
    }

    const targetY = autoSpinRef.current + dragRotationRef.current.yaw + tiltRef.current.y;
    const targetX = THREE.MathUtils.clamp(
      0.12 + dragRotationRef.current.pitch + tiltRef.current.x,
      -0.65,
      0.65
    );

    currentRotRef.current.y = THREE.MathUtils.damp(currentRotRef.current.y, targetY, 7, delta);
    currentRotRef.current.x = THREE.MathUtils.damp(currentRotRef.current.x, targetX, 7, delta);

    group.rotation.y = currentRotRef.current.y;
    group.rotation.x = currentRotRef.current.x;
  });

  return (
    <group ref={groupRef} position={[0, 0.12, 0]}>
      {/* Primary enamel crown body */}
      <mesh
        geometry={geometries.crownCore}
        material={material}
        scale={[1.08, 0.72, 0.96]}
        position={[0, 0.24, 0]}
      />

      {/* Four sculpted occlusal cusps creating a smooth molar silhouette */}
      <mesh
        geometry={geometries.cuspGeo}
        material={material}
        position={[-0.36, 0.56, 0.3]}
        scale={[1.05, 0.88, 1.0]}
      />
      <mesh
        geometry={geometries.cuspGeo}
        material={material}
        position={[0.36, 0.56, 0.3]}
        scale={[1.05, 0.88, 1.0]}
      />
      <mesh
        geometry={geometries.cuspGeo}
        material={material}
        position={[-0.36, 0.54, -0.3]}
        scale={[1.02, 0.84, 1.0]}
      />
      <mesh
        geometry={geometries.cuspGeo}
        material={material}
        position={[0.36, 0.54, -0.3]}
        scale={[1.02, 0.84, 1.0]}
      />

      {/* Lateral buccal/lingual ridges for seamless organic contour */}
      <mesh
        geometry={geometries.ridgeGeo}
        material={material}
        position={[-0.64, 0.28, 0]}
        scale={[0.85, 1.05, 1.25]}
      />
      <mesh
        geometry={geometries.ridgeGeo}
        material={material}
        position={[0.64, 0.28, 0]}
        scale={[0.85, 1.05, 1.25]}
      />

      {/* Cervical neck */}
      <mesh
        geometry={geometries.waistGeo}
        material={material}
        position={[0, -0.14, 0]}
        scale={[1.08, 0.7, 0.92]}
      />

      {/* Two tapered smooth molar roots */}
      <mesh
        geometry={geometries.rootGeo}
        material={material}
        position={[-0.36, -0.68, 0.04]}
        rotation={[0.04, 0, -0.16]}
        scale={[1.05, 1.0, 1.05]}
      />
      <mesh
        geometry={geometries.rootGeo}
        material={material}
        position={[0.36, -0.68, -0.04]}
        rotation={[-0.04, 0, 0.16]}
        scale={[1.05, 1.0, 1.05]}
      />
    </group>
  );
};

const TwinklingSparkles: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const sparkleCount = 14;
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);

  const { geometry, material, seeds } = useMemo(() => {
    const geo = new THREE.OctahedronGeometry(0.055, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#3FD0D4'),
      transparent: true,
      opacity: 0.9,
    });
    const list = Array.from({ length: sparkleCount }, (_, i) => {
      const angle = (i / sparkleCount) * Math.PI * 2;
      const radius = 1.45 + (i % 3) * 0.38;
      const height = ((i % 5) - 2) * 0.42;
      return {
        x: Math.cos(angle) * radius,
        y: height,
        z: Math.sin(angle) * radius * 0.75,
        phase: i * 0.85,
        speed: 1.5 + (i % 4) * 0.45,
        baseScale: 0.65 + (i % 3) * 0.35,
      };
    });
    return { geometry: geo, material: mat, seeds: list };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < seeds.length; i++) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      const s = seeds[i];
      const twinkle = Math.max(0.15, 0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      mesh.scale.setScalar(s.baseScale * twinkle);
      mesh.rotation.y = t * 0.9 + s.phase;
      mesh.position.y = s.y + Math.sin(t * 0.8 + s.phase) * 0.12;
    }
  });

  return (
    <group>
      {seeds.map((s, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
          geometry={geometry}
          material={material}
          position={[s.x, s.y, s.z]}
        />
      ))}
    </group>
  );
};

const FloatingBubbles: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const bubbleCount = 9;
  const bubbleRefs = useRef<(THREE.Mesh | null)[]>([]);

  const { geometry, material, seeds } = useMemo(() => {
    const geo = new THREE.SphereGeometry(1, 20, 16);
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#B8F3F5'),
      roughness: 0.08,
      metalness: 0.0,
      transparent: true,
      opacity: 0.32,
      clearcoat: 1.0,
      iridescence: 0.6,
      depthWrite: false,
    });
    const list = Array.from({ length: bubbleCount }, (_, i) => ({
      x: ((i % 5) - 2) * 1.15 + (i % 2 === 0 ? 0.25 : -0.25),
      y: ((i % 4) - 1.5) * 0.85,
      z: -1.4 - (i % 3) * 0.65,
      radius: 0.14 + (i % 4) * 0.075,
      phase: i * 1.1,
      speed: 0.55 + (i % 3) * 0.18,
    }));
    return { geometry: geo, material: mat, seeds: list };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    for (let i = 0; i < seeds.length; i++) {
      const mesh = bubbleRefs.current[i];
      if (!mesh) continue;
      const s = seeds[i];
      mesh.position.y = s.y + Math.sin(t * s.speed + s.phase) * 0.28;
      mesh.position.x = s.x + Math.cos(t * 0.45 + s.phase) * 0.12;
    }
  });

  return (
    <group>
      {seeds.map((s, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            bubbleRefs.current[idx] = el;
          }}
          geometry={geometry}
          material={material}
          position={[s.x, s.y, s.z]}
          scale={s.radius}
        />
      ))}
    </group>
  );
};

const Tooth3DScene: React.FC<Tooth3DSceneProps> = ({ reducedMotion, onWebGLContextLost }) => {
  const [{ isSoftwareGl }] = useState(() => detectWebGLCapability());
  const dragRotationRef = useRef({ yaw: 0, pitch: 0, isDragging: false });
  const pointerStartRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(
    null
  );
  const tiltRef = useRef({ x: 0, y: 0 });

  // Phone tilt reaction via DeviceOrientation
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (event.gamma == null || event.beta == null) return;
      const normGamma = THREE.MathUtils.clamp(event.gamma / 45, -1, 1);
      const normBeta = THREE.MathUtils.clamp((event.beta - 35) / 45, -1, 1);
      tiltRef.current.y = normGamma * 0.38;
      tiltRef.current.x = normBeta * 0.25;
    };
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [reducedMotion]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      yaw: dragRotationRef.current.yaw,
      pitch: dragRotationRef.current.pitch,
    };
    dragRotationRef.current.isDragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    dragRotationRef.current.yaw = pointerStartRef.current.yaw + dx * 0.012;
    dragRotationRef.current.pitch = THREE.MathUtils.clamp(
      pointerStartRef.current.pitch + dy * 0.008,
      -0.55,
      0.55
    );
  };

  const handlePointerUp = () => {
    pointerStartRef.current = null;
    dragRotationRef.current.isDragging = false;
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: 'pan-y' }}
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
      aria-label="مجسم ثلاثي الأبعاد تفاعلي لسن ناصع البياض — اسحب للتدوير"
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ position: [0, 0.15, 4.3], fov: 38 }}
        gl={{
          antialias: !isSoftwareGl,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
          gl.domElement.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
            onWebGLContextLost?.();
          });
        }}
      >
        <StudioEnvironment />
        <hemisphereLight args={['#E7FAFC', '#BEEAEB', 0.95]} />
        <directionalLight position={[3.2, 4.2, 4.0]} intensity={1.35} color="#FFFBF4" />
        {/* Soft aqua rim light */}
        <directionalLight position={[-3.6, 1.4, -2.5]} intensity={2.8} color="#3FD0D4" />
        <pointLight position={[2.2, -1.8, -1.5]} intensity={1.4} color="#3FD0D4" />

        <MolarToothModel
          reducedMotion={reducedMotion}
          dragRotationRef={dragRotationRef}
          tiltRef={tiltRef}
        />
        <TwinklingSparkles reducedMotion={reducedMotion} />
        <FloatingBubbles reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
};

export default Tooth3DScene;
