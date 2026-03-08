"use client";

import { useRef, useState, useCallback } from "react";
import { useFrame, ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

export default function BlueFish() {
  const fishRef = useRef<THREE.Group>(null!);
  const [scared, setScared] = useState(false);
  const stateRef = useRef({
    pos: new THREE.Vector3(0.2, 0.3, 0),
    target: new THREE.Vector3(-0.5, 0.5, 0.2),
    angle: 0,
    tailPhase: 0,
    changeTimer: 0,
    scaredTimer: 0,
    wigglePhase: 0,
  });

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    setScared(true);
    stateRef.current.scaredTimer = 3;
  }, []);

  useFrame((_, delta) => {
    const s = stateRef.current;
    s.tailPhase += delta * (s.scaredTimer > 0 ? 12 : 2.5);
    s.wigglePhase += delta * (s.scaredTimer > 0 ? 20 : 0);
    s.changeTimer -= delta;

    if (s.scaredTimer > 0) {
      s.scaredTimer -= delta;
      if (s.scaredTimer <= 0) setScared(false);
    }

    const speed = s.scaredTimer > 0 ? 2.0 : 0.45;

    if (s.changeTimer <= 0) {
      s.changeTimer = 1.5 + Math.random() * 2.5;
      const range = s.scaredTimer > 0 ? 3.5 : 2.0;
      s.target.set(
        (Math.random() - 0.5) * range,
        (Math.random() - 0.5) * range * 0.6,
        (Math.random() - 0.5) * 1.0
      );
    }

    const dir = s.target.clone().sub(s.pos);
    const dist = dir.length();
    if (dist > 0.05) {
      dir.normalize();
      s.pos.addScaledVector(dir, speed * delta);
      s.angle = Math.atan2(dir.x, dir.z);
    }

    if (fishRef.current) {
      fishRef.current.position.copy(s.pos);
      fishRef.current.rotation.y = s.angle;

      // Body wriggle when scared
      if (s.scaredTimer > 0) {
        fishRef.current.rotation.z = Math.sin(s.wigglePhase) * 0.15;
      } else {
        fishRef.current.rotation.z *= 0.9;
      }

      // Tail animation
      const tail = fishRef.current.children.find(
        (c) => c.userData.isTail
      );
      if (tail) tail.rotation.y = Math.sin(s.tailPhase) * (s.scaredTimer > 0 ? 0.55 : 0.28);
    }
  });

  return (
    <group ref={fishRef} onClick={handleClick}>
      {/* Body */}
      <mesh scale={[1.5, 1.0, 1.0]}>
        <sphereGeometry args={[0.3, 16, 12]} />
        <meshStandardMaterial color="#1a2d7a" roughness={0.35} metalness={0.15} />
      </mesh>
      <mesh scale={[1.0, 1.0, 1.0]}>
        <sphereGeometry args={[0.3, 16, 12]} />
        <meshStandardMaterial color="#1a2d7a" roughness={0.35} metalness={0.15} />
      </mesh>

      {/* Eyes - widen when scared */}
      <mesh position={[0.38, 0.1, 0.2]}>
        <sphereGeometry args={[scared ? 0.08 : 0.06, 10, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} />
      </mesh>
      <mesh position={[0.42, 0.1, 0.2]}>
        <sphereGeometry args={[scared ? 0.05 : 0.035, 10, 10]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.1} metalness={0.6} />
      </mesh>

      {/* Yellow dorsal fin */}
      <mesh position={[0.05, 0.28, 0]}>
        <coneGeometry args={[0.13, 0.26, 4]} />
        <meshStandardMaterial color="#f5c842" roughness={0.45} side={THREE.DoubleSide} transparent opacity={0.9} />
      </mesh>

      {/* Yellow side fins */}
      <mesh position={[0.15, -0.04, 0.28]} rotation={[0.35, 0, -0.5]}>
        <coneGeometry args={[0.09, 0.2, 4]} />
        <meshStandardMaterial color="#f5c842" roughness={0.45} side={THREE.DoubleSide} transparent opacity={0.88} />
      </mesh>
      <mesh position={[0.15, -0.04, -0.28]} rotation={[-0.35, 0, -0.5]}>
        <coneGeometry args={[0.09, 0.2, 4]} />
        <meshStandardMaterial color="#f5c842" roughness={0.45} side={THREE.DoubleSide} transparent opacity={0.88} />
      </mesh>

      {/* Yellow tail */}
      <group userData={{ isTail: true }} position={[-0.52, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.22, 0.3, 4]} />
          <meshStandardMaterial color="#f5c842" roughness={0.4} side={THREE.DoubleSide} transparent opacity={0.92} />
        </mesh>
      </group>
    </group>
  );
}
