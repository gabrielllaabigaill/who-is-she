"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group } from "three";
function World() {
  const g = useRef<Group>(null);
  const stars = useMemo(() => new Float32Array(900).map((_, i) => Math.sin(i * 91.7) * 7), []);
  useFrame(({ pointer }, d) => { if (!g.current) return; g.current.rotation.y += d * 0.08; g.current.rotation.x += (pointer.y * 0.2 - g.current.rotation.x) * 0.05; });
  return <group ref={g}>
    <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]} /></bufferGeometry><pointsMaterial size={0.05} color="#9275B9" /></points>
    {[[-4, 1.5, -1, 0.5], [3.8, -1.8, 0, 0.35], [2.5, 2.3, -2, 0.7]].map(([x, y, z, r], i) =>
      <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 32, 32]} /><meshStandardMaterial color={["#E9A9CC", "#B9A1E5", "#F2BBD8"][i]} roughness={0.3} /></mesh>)}
  </group>;
}
export default function Scene() {
  return <Canvas className="!absolute inset-0" style={{ pointerEvents: "none" }} dpr={[1, 1.5]} camera={{ position: [0, 0, 7] }}><ambientLight intensity={1.6} /><directionalLight position={[3, 4, 5]} /><World /></Canvas>;
}
