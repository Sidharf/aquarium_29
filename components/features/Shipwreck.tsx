"use client";

import { useMemo } from "react";
import * as THREE from "three";

const WOOD_COLOR = "#5c3a1e";
const DARK_WOOD = "#3d2410";
const BARNACLE_COLOR = "#4a5a3a";

export default function Shipwreck() {
  const woodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: WOOD_COLOR,
        roughness: 0.92,
        metalness: 0.02,
      }),
    []
  );
  const darkWoodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: DARK_WOOD,
        roughness: 0.95,
        metalness: 0.0,
      }),
    []
  );
  const textTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256; canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "rgba(0,0,0,0)";
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = "#1a1008";
    ctx.font = "bold 32px serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("seabench", 128, 32);
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);

  const barnacleMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: BARNACLE_COLOR,
        roughness: 0.9,
        metalness: 0.05,
      }),
    []
  );

  return (
    <group position={[-3.2, -2.8, -0.5]} rotation={[0, 0.25, 0.2]}>
      {/* Main hull - port side visible */}
      <mesh material={woodMat} position={[0, 0.3, 0]}>
        <boxGeometry args={[2.8, 0.7, 1.1]} />
      </mesh>

      {/* Hull bottom */}
      <mesh material={darkWoodMat} position={[0, -0.05, 0]}>
        <boxGeometry args={[2.6, 0.35, 1.0]} />
      </mesh>

      {/* Hull planks (decorative ribs) */}
      {[-0.9, -0.3, 0.3, 0.9].map((x, i) => (
        <mesh key={i} material={darkWoodMat} position={[x, 0.3, 0]}>
          <boxGeometry args={[0.07, 0.75, 1.15]} />
        </mesh>
      ))}

      {/* Broken deck - partially collapsed */}
      <mesh material={woodMat} position={[-0.5, 0.7, 0]} rotation={[0, 0, -0.15]}>
        <boxGeometry args={[1.8, 0.12, 1.05]} />
      </mesh>
      <mesh material={darkWoodMat} position={[0.8, 0.78, 0]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[0.9, 0.1, 0.9]} />
      </mesh>

      {/* Broken mast stump */}
      <mesh material={darkWoodMat} position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.07, 0.09, 0.7, 8]} />
      </mesh>
      {/* Fallen mast piece */}
      <mesh material={DARK_WOOD} position={[0.7, 0.55, 0.2]} rotation={[0.1, 0.3, 1.2]}>
        <cylinderGeometry args={[0.05, 0.06, 1.4, 8]} />
      </mesh>

      {/* Seabench text on hull side */}
      <mesh position={[-0.1, 0.28, 0.58]}>
        <planeGeometry args={[1.1, 0.22]} />
        <meshStandardMaterial
          map={textTexture}
          transparent
          roughness={0.8}
        />
      </mesh>

      {/* Barnacle growths */}
      {[[-1.2, 0.1, 0.56], [-0.6, -0.1, 0.56], [0.3, 0.2, 0.56], [1.0, -0.05, 0.56]].map(
        ([x, y, z], i) => (
          <mesh key={i} material={barnacleMat} position={[x, y, z]}>
            <sphereGeometry args={[0.07 + (i % 2) * 0.03, 8, 6]} />
          </mesh>
        )
      )}

      {/* Rope/chain */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={i}
          material={barnacleMat}
          position={[-1.0 + i * 0.22, 0.15 + Math.sin(i * 0.8) * 0.06, 0.55]}
        >
          <torusGeometry args={[0.05, 0.02, 6, 8]} />
        </mesh>
      ))}

      {/* Broken porthole */}
      <mesh position={[0.6, 0.35, 0.56]}>
        <torusGeometry args={[0.14, 0.04, 8, 16]} />
        <meshStandardMaterial color="#6b5030" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0.6, 0.35, 0.55]} rotation={[0, 0, 0.3]}>
        <planeGeometry args={[0.22, 0.22]} />
        <meshStandardMaterial
          color="#1a3d5c"
          transparent
          opacity={0.5}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>
    </group>
  );
}
