"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function OrangeFish() {
  const fishRef = useRef<THREE.Group>(null!);
  const stateRef = useRef({
    pos: new THREE.Vector3(3.0, -2.6, 0.3),
    target: new THREE.Vector3(2.5, -2.8, -0.2),
    speed: 0.6,
    angle: 0,
    tailPhase: 0,
    changeTimer: 0,
  });

  const stripes = useMemo(() => [0.25, 0.0, -0.25], []);

  useFrame((_, delta) => {
    const s = stateRef.current;
    s.tailPhase += delta * 4;
    s.changeTimer -= delta;

    if (s.changeTimer <= 0) {
      s.changeTimer = 2 + Math.random() * 3;
      s.target.set(
        2.0 + (Math.random() - 0.5) * 2.5,
        -2.3 + (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 1.0
      );
    }

    const dir = s.target.clone().sub(s.pos);
    const dist = dir.length();
    if (dist > 0.05) {
      dir.normalize();
      s.pos.addScaledVector(dir, s.speed * delta);
      s.angle = Math.atan2(dir.x, dir.z);
    }

    if (fishRef.current) {
      fishRef.current.position.copy(s.pos);
      fishRef.current.rotation.y = s.angle;
      // Tail wag
      const tail = fishRef.current.children[fishRef.current.children.length - 1];
      if (tail) tail.rotation.y = Math.sin(s.tailPhase) * 0.35;
    }
  });

  return (
    <group ref={fishRef}>
      {/* Body - ellipsoid */}
      <mesh>
        <sphereGeometry args={[0.25, 16, 12]} />
        <meshStandardMaterial color="#ff6b1a" roughness={0.4} metalness={0.1} />
      </mesh>
      <mesh scale={[1.6, 1.0, 1.0]}>
        <sphereGeometry args={[0.25, 16, 12]} />
        <meshStandardMaterial color="#ff6b1a" roughness={0.4} metalness={0.1} />
      </mesh>

      {/* White stripes */}
      {stripes.map((x, i) => (
        <mesh key={i} position={[x * 1.6, 0, 0]}>
          <cylinderGeometry args={[0.26, 0.26, 0.09, 16, 1, true]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Eye */}
      <mesh position={[0.32, 0.07, 0.17]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#111" roughness={0.1} metalness={0.5} />
      </mesh>
      <mesh position={[0.34, 0.07, 0.17]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} />
      </mesh>

      {/* Dorsal fin */}
      <mesh position={[0, 0.22, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.12, 0.22, 4]} />
        <meshStandardMaterial color="#e85010" roughness={0.5} side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>

      {/* Side fins */}
      <mesh position={[0.1, -0.05, 0.22]} rotation={[0.3, 0, -0.5]}>
        <coneGeometry args={[0.08, 0.18, 4]} />
        <meshStandardMaterial color="#ff8040" roughness={0.5} side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.1, -0.05, -0.22]} rotation={[-0.3, 0, -0.5]}>
        <coneGeometry args={[0.08, 0.18, 4]} />
        <meshStandardMaterial color="#ff8040" roughness={0.5} side={THREE.DoubleSide} transparent opacity={0.85} />
      </mesh>

      {/* Tail */}
      <mesh position={[-0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.18, 0.28, 4]} />
        <meshStandardMaterial color="#e85010" roughness={0.4} side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>
    </group>
  );
}
