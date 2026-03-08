"use client";

import { useMemo } from "react";
import { PEBBLE_DATA } from "@/data/mock";

export default function Pebbles() {
  const pebbles = useMemo(() => PEBBLE_DATA, []);

  return (
    <group>
      {/* Sand/gravel base */}
      <mesh position={[0, -3.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.4, 4.4, 1, 1]} />
        <meshStandardMaterial color="#c8a97a" roughness={0.95} metalness={0.0} />
      </mesh>

      {pebbles.map((p) => (
        <mesh key={p.id} position={[p.x, -3.3 + p.size * 0.1, p.z]}>
          <sphereGeometry args={[p.size, 10, 8]} />
          <meshStandardMaterial
            color={`hsl(${33 + p.hue * 30}, ${40 + p.hue * 20}%, ${58 + p.hue * 15}%)`}
            roughness={0.88}
            metalness={0.02}
          />
        </mesh>
      ))}

      {/* Larger accent rocks */}
      <mesh position={[-3.8, -3.1, -0.5]}>
        <sphereGeometry args={[0.38, 12, 10]} />
        <meshStandardMaterial color="#b09060" roughness={0.9} metalness={0.02} />
      </mesh>
      <mesh position={[3.2, -3.15, 0.3]}>
        <sphereGeometry args={[0.3, 10, 8]} />
        <meshStandardMaterial color="#c4aa7a" roughness={0.88} metalness={0.0} />
      </mesh>
      <mesh position={[1.0, -3.2, -0.8]}>
        <sphereGeometry args={[0.28, 10, 8]} />
        <meshStandardMaterial color="#b8986a" roughness={0.9} metalness={0.02} />
      </mesh>
    </group>
  );
}
