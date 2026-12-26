import { Component, type ErrorInfo, type ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Edges } from '@react-three/drei';
import * as THREE from 'three';

interface VolumeSpec {
  position: [number, number, number];
  args: [number, number, number];
  opacity: number;
  edgeColor: string;
}

/**
 * Абстрактная архитектурная композиция в духе макета современного квартала:
 * сдержанные монолитные объёмы, тонкие латунные рёбра и мягкое вращение.
 */
function ArchitecturalMassing() {
  const groupRef = useRef<THREE.Group>(null);
  const floatRef = useRef<THREE.Group>(null);

  const volumes = useMemo<VolumeSpec[]>(
    () => [
      // Базовый подиум
      { position: [0, -1.65, 0], args: [5.4, 0.16, 4.2], opacity: 0.45, edgeColor: '#B68D5E' },
      // Основная башня
      { position: [-0.85, 0.15, -0.3], args: [1.35, 3.45, 1.35], opacity: 0.22, edgeColor: '#C9A57A' },
      // Консольный верхний объём
      { position: [0.35, 1.05, 0.25], args: [2.25, 0.92, 1.1], opacity: 0.18, edgeColor: '#D6B991' },
      // Вторичное крыло
      { position: [1.15, -0.45, -0.45], args: [1.65, 2.25, 1.45], opacity: 0.18, edgeColor: '#B68D5E' },
      // Павильон переднего плана
      { position: [-0.35, -0.95, 1.05], args: [2.1, 1.25, 0.95], opacity: 0.16, edgeColor: '#8E7352' },
      // Тонкий вертикальный пилон
      { position: [0.05, 0.35, -1.15], args: [0.42, 3.9, 0.42], opacity: 0.28, edgeColor: '#B68D5E' },
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (groupRef.current) {
      const targetY = state.pointer.x * 0.22 + state.clock.elapsedTime * 0.045;
      const targetX = -state.pointer.y * 0.1 + 0.14;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        1 - Math.exp(-2.2 * dt)
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        1 - Math.exp(-2.2 * dt)
      );
    }
    if (floatRef.current) {
      floatRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.55) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={[1.35, -0.15, 0]} scale={0.95}>
      <group ref={floatRef}>
        {volumes.map((vol, index) => (
          <mesh key={index} position={vol.position}>
            <boxGeometry args={vol.args} />
            <meshStandardMaterial
              color="#1E2228"
              metalness={0.35}
              roughness={0.65}
              transparent
              opacity={vol.opacity}
            />
            <Edges threshold={15} color={vol.edgeColor} />
          </mesh>
        ))}

        {/* Архитектурная сетка основания */}
        <gridHelper
          args={[10, 14, '#B68D5E', '#2A2F38']}
          position={[0, -1.74, 0]}
        />
      </group>
    </group>
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Тихий переход на стильный CSS fallback при недоступности WebGL
  }

  render() {
    if (this.state.hasError) {
      return <SceneFallback />;
    }
    return this.props.children;
  }
}

function SceneFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute right-[-10%] top-[12%] h-[520px] w-[520px] rounded-full border border-[#B68D5E]/15" />
      <div className="absolute right-[6%] top-[24%] h-[340px] w-[340px] rotate-12 border border-[#F5F2EC]/8" />
    </div>
  );
}

export default function ArchitecturalScene() {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) {
    return <SceneFallback />;
  }

  return (
    <SceneErrorBoundary>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-70">
        <Canvas
          camera={{ position: [0.4, 1.35, 7.6], fov: 38 }}
          dpr={[1, 2]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
        >
          <ambientLight intensity={0.45} />
          <directionalLight position={[6, 8, 5]} intensity={1.35} color="#F2DFC4" />
          <directionalLight position={[-5, 2, -4]} intensity={0.55} color="#8BA2C2" />
          <ArchitecturalMassing />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
