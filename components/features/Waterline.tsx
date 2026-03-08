"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const VERT = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave1 = sin(pos.x * 1.5 + uTime * 1.2) * 0.06;
    float wave2 = sin(pos.x * 2.5 - uTime * 0.8 + pos.z * 1.2) * 0.04;
    float wave3 = cos(pos.x * 0.8 + pos.z * 1.5 + uTime * 1.5) * 0.03;
    pos.y += wave1 + wave2 + wave3;
    vElevation = wave1 + wave2 + wave3;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const FRAG = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    float brightness = 0.7 + vElevation * 4.0;
    vec3 deepBlue = vec3(0.05, 0.25, 0.55);
    vec3 lightBlue = vec3(0.4, 0.75, 0.95);
    vec3 shimmer = vec3(0.9, 0.97, 1.0);

    float t = vElevation * 6.0 + 0.5;
    vec3 color = mix(deepBlue, lightBlue, t);

    float shimmerFactor = sin(vUv.x * 30.0 + uTime * 3.0) * sin(vUv.y * 20.0 - uTime * 2.0);
    shimmerFactor = max(0.0, shimmerFactor - 0.5) * 2.0;
    color = mix(color, shimmer, shimmerFactor * 0.4);

    float caustic = sin(vUv.x * 15.0 + uTime) * sin(vUv.y * 12.0 + uTime * 0.8);
    caustic = max(0.0, caustic) * 0.25;
    color += vec3(caustic * 0.3, caustic * 0.5, caustic * 0.7);

    gl_FragColor = vec4(color, 0.82);
  }
`;

export default function Waterline() {
  const matRef = useRef<THREE.ShaderMaterial>(null!);
  const bubbleRef = useRef<THREE.Points>(null!);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 } }),
    []
  );

  const bubblePositions = useMemo(() => {
    const count = 60;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 9;
      arr[i * 3 + 1] = Math.random() * 7.5 - 3.5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    return arr;
  }, []);

  const bubbleSpeeds = useMemo(() => {
    return Array.from({ length: 60 }, () => 0.3 + Math.random() * 0.7);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (matRef.current) matRef.current.uniforms.uTime.value = t;
    if (bubbleRef.current) {
      const pos = bubbleRef.current.geometry.attributes.position;
      for (let i = 0; i < 60; i++) {
        pos.array[i * 3 + 1] += bubbleSpeeds[i] * 0.008;
        if (pos.array[i * 3 + 1] > 3.8) {
          pos.array[i * 3 + 1] = -3.5;
          pos.array[i * 3] = (Math.random() - 0.5) * 9;
        }
      }
      pos.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Water surface */}
      <mesh position={[0, 3.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 4, 64, 64]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={VERT}
          fragmentShader={FRAG}
          uniforms={uniforms}
          transparent
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Underwater caustic light rays from top */}
      <pointLight position={[-2, 3, 1]} intensity={1.5} color="#7dd3fc" distance={8} />
      <pointLight position={[2, 3, -1]} intensity={1.2} color="#93c5fd" distance={8} />

      {/* Bubbles particle system */}
      <points ref={bubbleRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[bubblePositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.035}
          color="#c0e8ff"
          transparent
          opacity={0.6}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
