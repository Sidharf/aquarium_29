"use client";

import { useRef, useState, useCallback } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import Waterline from "./Waterline";
import Pebbles from "./Pebbles";
import Plant from "./Plant";
import Shipwreck from "./Shipwreck";
import OrangeFish from "./OrangeFish";
import BlueFish from "./BlueFish";
import TankFilter from "./TankFilter";

// ─── Underwater particle system ───────────────────────────────────────
function UnderwaterParticles() {
  const ref = useRef<THREE.Points>(null!);
  const count = 180;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 1] = Math.random() * 8 - 4;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;
  }

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      pos.array[i * 3] += Math.sin(t * 0.3 + i) * 0.001;
      pos.array[i * 3 + 1] += 0.002 + Math.sin(t + i * 0.4) * 0.001;
      if (pos.array[i * 3 + 1] > 4) pos.array[i * 3 + 1] = -4;
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.022} color="#a0d8ef" transparent opacity={0.25} sizeAttenuation />
    </points>
  );
}

// ─── Green scum overlay (front glass) ────────────────────────────────
function GreenScum({ filterOn }: { filterOn: boolean }) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null!);
  const opacityRef = useRef(0);

  useFrame((_, delta) => {
    if (filterOn) {
      opacityRef.current = Math.max(0, opacityRef.current - delta * 0.12);
    } else {
      opacityRef.current = Math.min(1, opacityRef.current + delta / 10);
    }
    if (matRef.current) {
      matRef.current.opacity = opacityRef.current * 0.75;
    }
  });

  return (
    <mesh position={[0, 0, 2.15]}>
      <planeGeometry args={[12, 10]} />
      <meshStandardMaterial
        ref={matRef}
        color="#1a4d10"
        transparent
        opacity={0}
        side={THREE.DoubleSide}
        roughness={0.8}
        emissive="#0d2a08"
        emissiveIntensity={0.15}
      />
    </mesh>
  );
}

// ─── Tank Glass Walls ────────────────────────────────────────────────
function TankWalls() {
  return (
    <group>
      {/* Front glass - barely visible */}
      <mesh position={[0, 0, 2.12]}>
        <planeGeometry args={[10.4, 8.4]} />
        <meshStandardMaterial
          color="#b0d8f0"
          transparent
          opacity={0.06}
          roughness={0.0}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Back wall - underwater blue gradient */}
      <mesh position={[0, 0, -2.2]}>
        <planeGeometry args={[12, 10]} />
        <meshBasicMaterial color="#0e3468" />
      </mesh>
      {/* Front frame strips (thin, front-facing) */}
      {/* Top strip */}
      <mesh position={[0, 4.15, 2.08]}>
        <boxGeometry args={[10.6, 0.18, 0.18]} />
        <meshBasicMaterial color="#2a3f52" />
      </mesh>
      {/* Bottom strip */}
      <mesh position={[0, -4.15, 2.08]}>
        <boxGeometry args={[10.6, 0.18, 0.18]} />
        <meshBasicMaterial color="#2a3f52" />
      </mesh>
      {/* Left strip */}
      <mesh position={[-5.2, 0, 2.08]}>
        <boxGeometry args={[0.18, 8.6, 0.18]} />
        <meshBasicMaterial color="#2a3f52" />
      </mesh>
      {/* Right strip */}
      <mesh position={[5.2, 0, 2.08]}>
        <boxGeometry args={[0.18, 8.6, 0.18]} />
        <meshBasicMaterial color="#2a3f52" />
      </mesh>
    </group>
  );
}

// ─── Scene interior (all 3D content) ─────────────────────────────────
function SceneContent({
  filterOn,
  onToggle,
}: {
  filterOn: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={1.8} color="#4488cc" />
      <directionalLight position={[0, 6, 3]} intensity={2.5} color="#d0eeff" castShadow />
      {/* Top caustic-like light */}
      <pointLight position={[0, 3.8, 0]} intensity={5.0} color="#60b8f0" distance={18} />
      {/* Side fill lights */}
      <pointLight position={[-3, 1, 1]} intensity={2.5} color="#3070aa" distance={12} />
      <pointLight position={[3, 1, 1]} intensity={2.5} color="#3070aa" distance={12} />
      {/* Front lights to illuminate front-facing elements */}
      <pointLight position={[0, 0, 6]} intensity={3.0} color="#b0d8f8" distance={15} />
      {/* Bottom glow for pebbles */}
      <pointLight position={[0, -3.5, 0]} intensity={1.5} color="#50a0d0" distance={10} />

      {/* Tank structure */}
      <TankWalls />

      {/* Features */}
      <Waterline />
      <Pebbles />
      <Plant />
      <Shipwreck />
      <OrangeFish />
      <BlueFish />
      <TankFilter filterOn={filterOn} onToggle={onToggle} />
      <UnderwaterParticles />

      {/* Green scum accumulation on front glass */}
      <GreenScum filterOn={filterOn} />

      {/* Scene background color - matches back wall so sides blend in */}
      <color attach="background" args={["#0e3468"]} />
    </>
  );
}

// ─── Wrapper that bridges Canvas state ───────────────────────────────
function InnerScene() {
  const [filterOn, setFilterOn] = useState(true);
  const toggle = useCallback(() => setFilterOn((f) => !f), []);

  return <SceneContent filterOn={filterOn} onToggle={toggle} />;
}

// ─── HUD overlay ──────────────────────────────────────────────────────
function HUD() {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 16,
        left: "50%",
        transform: "translateX(-50%)",
        color: "rgba(180,220,255,0.7)",
        fontSize: "13px",
        fontFamily: "Inter, sans-serif",
        textAlign: "center",
        pointerEvents: "none",
        letterSpacing: "0.05em",
        textShadow: "0 1px 4px rgba(0,0,50,0.8)",
      }}
    >
      Click filter switch to toggle · Click blue fish · Drag plant
    </div>
  );
}

// ─── Root export ──────────────────────────────────────────────────────
export default function AquariumScene() {
  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0a1020", position: "relative" }}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 55, near: 0.1, far: 100 }}
        shadows
        gl={{ antialias: true, alpha: false }}
        style={{ width: "100%", height: "100%" }}
      >
        <InnerScene />
      </Canvas>
      <HUD />
    </div>
  );
}
