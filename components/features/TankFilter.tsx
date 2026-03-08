"use client";

import { useRef, useCallback } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

interface TankFilterProps {
  filterOn: boolean;
  onToggle: () => void;
}

export default function TankFilter({ filterOn, onToggle }: TankFilterProps) {
  const switchRef = useRef<THREE.Mesh>(null!);
  const indicatorRef = useRef<THREE.PointLight>(null!);
  const bubbleRef = useRef<THREE.Group>(null!);

  const handleSwitchClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onToggle();
    },
    [onToggle]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (switchRef.current) {
      switchRef.current.rotation.z = filterOn ? -0.4 : 0.4;
    }
    if (indicatorRef.current) {
      indicatorRef.current.intensity = filterOn
        ? 0.5 + Math.sin(t * 3) * 0.1
        : 0;
    }
    // Filter output bubbles
    if (bubbleRef.current && filterOn) {
      bubbleRef.current.children.forEach((child, i) => {
        child.position.y += 0.015;
        child.position.x += Math.sin(t * 2 + i) * 0.003;
        if (child.position.y > 2.0) {
          child.position.y = -0.5;
          child.position.x = (Math.random() - 0.5) * 0.15;
        }
      });
    }
  });

  return (
    <group position={[-4.2, 1.5, 0.3]}>
      {/* Main filter body - cylindrical canister */}
      <mesh>
        <cylinderGeometry args={[0.22, 0.25, 1.8, 16]} />
        <meshStandardMaterial
          color="#8a9aaa"
          roughness={0.25}
          metalness={0.75}
        />
      </mesh>

      {/* Filter vents / ribs */}
      {[-0.5, -0.15, 0.2, 0.55].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <cylinderGeometry args={[0.235, 0.235, 0.06, 16, 1, true]} />
          <meshStandardMaterial
            color="#6a7a8a"
            roughness={0.3}
            metalness={0.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Top cap / pump head */}
      <mesh position={[0, 1.02, 0]}>
        <cylinderGeometry args={[0.24, 0.22, 0.2, 16]} />
        <meshStandardMaterial color="#6a7a8a" roughness={0.2} metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.18, 0]}>
        <cylinderGeometry args={[0.18, 0.2, 0.14, 16]} />
        <meshStandardMaterial color="#7a8a9a" roughness={0.2} metalness={0.85} />
      </mesh>

      {/* Switch lever at top - clickable */}
      <group position={[0, 1.38, 0]}>
        <mesh ref={switchRef} onClick={handleSwitchClick} position={[0, 0.1, 0]}>
          <boxGeometry args={[0.32, 0.1, 0.12]} />
          <meshStandardMaterial
            color={filterOn ? "#4ade80" : "#f87171"}
            roughness={0.3}
            metalness={0.5}
            emissive={filterOn ? "#16a34a" : "#991b1b"}
            emissiveIntensity={0.4}
          />
        </mesh>
        {/* Switch base */}
        <mesh>
          <boxGeometry args={[0.28, 0.07, 0.1]} />
          <meshStandardMaterial color="#4a5a6a" roughness={0.3} metalness={0.7} />
        </mesh>
        <pointLight
          ref={indicatorRef}
          position={[0, 0.15, 0.1]}
          color={filterOn ? "#4ade80" : "#f87171"}
          intensity={filterOn ? 0.5 : 0}
          distance={0.8}
        />
      </group>

      {/* Intake tube going down to tank floor */}
      <mesh position={[0.18, -1.2, 0.1]} rotation={[0.1, 0, 0.15]}>
        <cylinderGeometry args={[0.05, 0.05, 1.6, 8]} />
        <meshStandardMaterial color="#5a6a7a" roughness={0.4} metalness={0.5} transparent opacity={0.85} />
      </mesh>

      {/* Output nozzle */}
      <mesh position={[-0.22, 0.6, 0.15]} rotation={[0, 0, -1.2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.4, 8]} />
        <meshStandardMaterial color="#5a6a7a" roughness={0.4} metalness={0.5} />
      </mesh>

      {/* Filter output bubbles */}
      <group ref={bubbleRef} position={[-0.35, 0.5, 0.15]}>
        {Array.from({ length: 6 }).map((_, i) => (
          <mesh
            key={i}
            position={[(Math.random() - 0.5) * 0.15, i * 0.3, 0]}
          >
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshStandardMaterial
              color="#c0e8ff"
              transparent
              opacity={filterOn ? 0.55 : 0}
              roughness={0.1}
            />
          </mesh>
        ))}
      </group>

      {/* Status text */}
      <mesh position={[0, -1.05, 0.26]}>
        <planeGeometry args={[0.35, 0.12]} />
        <meshStandardMaterial
          color={filterOn ? "#16a34a" : "#991b1b"}
          emissive={filterOn ? "#16a34a" : "#991b1b"}
          emissiveIntensity={0.3}
        />
      </mesh>
    </group>
  );
}
