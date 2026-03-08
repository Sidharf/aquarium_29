"use client";

import { useRef, useState, useCallback } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

const LEAF_CONFIGS = [
  { px: 0.0, py: -2.4, pz: 0, rx: 0.2, ry: 0.0, rz: 0.0, h: 1.2, scale: 1.0 },
  { px: -0.3, py: -1.6, pz: 0.1, rx: 0.1, ry: 0.3, rz: -0.4, h: 1.0, scale: 0.85 },
  { px: 0.3, py: -1.6, pz: -0.1, rx: 0.1, ry: -0.3, rz: 0.4, h: 1.0, scale: 0.85 },
  { px: -0.2, py: -0.9, pz: 0.2, rx: 0.0, ry: 0.5, rz: -0.5, h: 0.9, scale: 0.75 },
  { px: 0.25, py: -0.9, pz: -0.2, rx: 0.0, ry: -0.5, rz: 0.5, h: 0.9, scale: 0.75 },
  { px: -0.15, py: -0.3, pz: 0.1, rx: 0.0, ry: 0.2, rz: -0.6, h: 0.8, scale: 0.65 },
  { px: 0.15, py: -0.3, pz: -0.1, rx: 0.0, ry: -0.2, rz: 0.6, h: 0.8, scale: 0.65 },
  { px: 0, py: 0.2, pz: 0, rx: 0.0, ry: 0.0, rz: 0.1, h: 0.7, scale: 0.55 },
];

export default function Plant() {
  const groupRef = useRef<THREE.Group>(null!);
  const swayRef = useRef({ angle: 0, velocity: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, angle: 0 });

  const onPointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      angle: swayRef.current.angle,
    };
  }, []);

  const onPointerUp = useCallback(() => {
    if (isDragging) {
      swayRef.current.velocity = -swayRef.current.angle * 3.5;
      setIsDragging(false);
    }
  }, [isDragging]);

  const onPointerMove = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartRef.current.x;
      swayRef.current.angle = dragStartRef.current.angle + dx * 0.006;
    },
    [isDragging]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const sway = swayRef.current;

    if (!isDragging) {
      // Natural sway from water current
      const naturalSway = Math.sin(t * 0.8) * 0.04 + Math.sin(t * 1.3 + 1) * 0.025;
      // Spring physics for elastic bounce
      const spring = -sway.angle * 4.5;
      const damping = -sway.velocity * 2.2;
      sway.velocity += (spring + damping) * 0.016;
      sway.angle += sway.velocity * 0.016;
      sway.angle += naturalSway * 0.1;
    }

    if (groupRef.current) {
      groupRef.current.rotation.z = sway.angle;
    }
  });

  return (
    <group
      position={[2.5, -3.3, 0.2]}
      ref={groupRef}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      onPointerMove={onPointerMove}
    >
      {/* Stem */}
      <mesh position={[0, -1.8, 0]}>
        <cylinderGeometry args={[0.04, 0.07, 1.4, 8]} />
        <meshStandardMaterial color="#4a7c3f" roughness={0.7} />
      </mesh>
      <mesh position={[0, -0.8, 0]}>
        <cylinderGeometry args={[0.03, 0.05, 1.2, 8]} />
        <meshStandardMaterial color="#4a7c3f" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.02, 0.035, 1.0, 8]} />
        <meshStandardMaterial color="#3d6b35" roughness={0.7} />
      </mesh>

      {/* Leaves */}
      {LEAF_CONFIGS.map((cfg, i) => (
        <group key={i} position={[cfg.px, cfg.py + 1.7, cfg.pz]}>
          <mesh rotation={[cfg.rx, cfg.ry, cfg.rz]}>
            <coneGeometry args={[0.18 * cfg.scale, cfg.h, 6]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#2d7a2e" : "#38913a"}
              roughness={0.65}
              metalness={0.05}
              side={THREE.DoubleSide}
              transparent
              opacity={0.95}
            />
          </mesh>
          {/* Inner leaf highlight */}
          <mesh rotation={[cfg.rx, cfg.ry, cfg.rz]}>
            <coneGeometry args={[0.09 * cfg.scale, cfg.h * 0.9, 6]} />
            <meshStandardMaterial
              color="#52c454"
              roughness={0.5}
              transparent
              opacity={0.6}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
