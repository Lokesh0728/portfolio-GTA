"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function EmberField() {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const count = 90;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const orange = new THREE.Color("#ff7a1a");
    const magenta = new THREE.Color("#ff2e88");

    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution to keep render pure
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 19341.1234;
      const s3 = Math.sin(i * 45.164) * 87651.321;
      const rx = s1 - Math.floor(s1);
      const ry = s2 - Math.floor(s2);
      const rz = s3 - Math.floor(s3);

      pos[i * 3] = (rx - 0.5) * 14;
      pos[i * 3 + 1] = (ry - 0.5) * 8;
      pos[i * 3 + 2] = (rz - 0.5) * 4;

      const mixColor = i % 2 === 0 ? orange : magenta;
      col[i * 3] = mixColor.r;
      col[i * 3 + 1] = mixColor.g;
      col[i * 3 + 2] = mixColor.b;
    }

    return { positions: pos, colors: col };
  }, []);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    pointsRef.current.rotation.y = Math.sin(t * 0.08) * 0.08;
    pointsRef.current.position.y = Math.sin(t * 0.25) * 0.12;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.055}
        vertexColors
        transparent
        opacity={0.42}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export function AmbientParticles({ enabled }: { enabled: boolean }) {
  if (!enabled) return null;

  return (
    <div
      className="absolute inset-0 pointer-events-none z-10 opacity-75"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 5], fov: 50 }}
        gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      >
        <EmberField />
      </Canvas>
    </div>
  );
}
