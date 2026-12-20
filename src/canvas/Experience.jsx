import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { scrollState } from "../lib/store";
import { device } from "../lib/device";
import { SCENES } from "../lib/theme";

const { clamp, lerp, damp } = THREE.MathUtils;
const smooth = (t) => t * t * (3 - 2 * t);

// Where the 3D core sits for each [data-scene] section: hero, services, products, about, contact.
const POS = [
  { x: 0, y: -0.1, s: 0.62, shell: 0 },
  { x: -0.64, y: -0.05, s: 0.62, shell: 0.25 },
  { x: 0.66, y: 0.05, s: 0.78, shell: 0.45 },
  { x: 0, y: 0, s: 1.0, shell: 0.9 },
  { x: 0.02, y: -0.34, s: 0.5, shell: 0.3 },
];
const toCol = (c) => new THREE.Color(`rgb(${c[0]},${c[1]},${c[2]})`);
const STOPS = POS.map((p, i) => ({ ...p, a: SCENES[i].a, b: SCENES[i].b }));
const colA = STOPS.map((s) => toCol(s.a));
const colB = STOPS.map((s) => toCol(s.b));
const cur = { x: 0, y: 0, s: 1, shell: 0, a: new THREE.Color(), b: new THREE.Color() };

function sample(f) {
  const i = Math.min(Math.max(Math.floor(f), 0), STOPS.length - 2);
  const t = smooth(clamp(f - i, 0, 1));
  const p = STOPS[i];
  const q = STOPS[i + 1];
  cur.x = lerp(p.x, q.x, t);
  cur.y = lerp(p.y, q.y, t);
  cur.s = lerp(p.s, q.s, t);
  cur.shell = lerp(p.shell, q.shell, t);
  cur.a.copy(colA[i]).lerp(colA[i + 1], t);
  cur.b.copy(colB[i]).lerp(colB[i + 1], t);
  return cur;
}

function Core() {
  const group = useRef();
  const core = useRef();
  const ring = useRef();
  const shell = useRef();
  const coreMat = useRef();
  const ringMat = useRef();
  const shellMat = useRef();
  const { viewport, size } = useThree();

  // Lightweight high-smoothness icosahedron (no expensive per-vertex MeshDistortMaterial shader lag).
  const coreDetail = device.tier === "high" ? 3 : device.tier === "medium" ? 2 : 1;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = sample(scrollState.section);
    const compact = size.width < 1024;
    const away = clamp(scrollState.section, 0, 1);

    const tx = compact ? 0 : s.x * (viewport.width / 2);
    const ty = compact ? viewport.height * lerp(-0.04, 0.32, away) : s.y * viewport.height;
    const ts = s.s * (compact ? lerp(0.62, 0.45, away) : 1);

    const g = group.current;
    g.position.x = damp(g.position.x, tx, 3, dt);
    g.position.y = damp(g.position.y, ty, 3, dt);
    g.scale.setScalar(damp(g.scale.x, ts, 3, dt));
    g.rotation.y = damp(g.rotation.y, scrollState.section * 1.1, 2, dt);
    g.rotation.x = damp(g.rotation.x, -state.pointer.y * 0.25, 3, dt);
    g.rotation.z = damp(g.rotation.z, state.pointer.x * 0.15, 3, dt);

    const t = state.clock.elapsedTime;
    core.current.position.y = Math.sin(t * 0.9) * 0.07;
    core.current.rotation.y += dt * (0.22 + Math.min(Math.abs(scrollState.velocity), 30) * 0.012);
    ring.current.rotation.z -= dt * 0.3;
    ring.current.rotation.x = Math.PI / 2.4 + Math.sin(t * 0.4) * 0.15;
    shell.current.rotation.y -= dt * 0.08;
    shell.current.rotation.x += dt * 0.05;

    coreMat.current.color.copy(s.a);
    coreMat.current.emissive.copy(s.a).multiplyScalar(0.22);
    ringMat.current.color.copy(s.b);
    ringMat.current.emissive.copy(s.b);
    shellMat.current.color.copy(s.b);
    shellMat.current.opacity = s.shell * 0.55;
    shell.current.visible = s.shell > 0.02;
  });

  return (
    <group ref={group} scale={0.001}>
      <mesh ref={core} scale={1.55}>
        <icosahedronGeometry args={[1, coreDetail]} />
        <meshStandardMaterial ref={coreMat} roughness={0.22} metalness={0.12} />
      </mesh>
      <mesh ref={ring} scale={2.45}>
        <torusGeometry args={[1, 0.025, 16, device.tier === "low" ? 64 : 112]} />
        <meshStandardMaterial ref={ringMat} emissiveIntensity={1.35} toneMapped={false} />
      </mesh>
      <mesh ref={shell} scale={1.95}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial ref={shellMat} wireframe transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Particles({ count }) {
  const points = useRef();
  const mat = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 18;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    const p = points.current;
    p.rotation.y += Math.min(delta, 0.05) * 0.02;
    p.rotation.x = scrollState.progress * 0.5;
    p.position.y = scrollState.progress * 2.2;
    mat.current.color.copy(cur.a);
  });

  if (count <= 0) return null;

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial ref={mat} size={0.07} transparent opacity={0.65} sizeAttenuation depthWrite={false} />
    </points>
  );
}

export default function Experience() {
  const [dpr, setDpr] = useState(device.tier === "high" ? [1, 1.5] : device.dpr);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={dpr}
        style={{ pointerEvents: "none" }}
        camera={{ position: [0, 0, 5.8], fov: 45 }}
        gl={{
          antialias: device.tier === "high",
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
        }}
        eventSource={device.coarse ? undefined : document.getElementById("root")}
        eventPrefix="client"
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.domElement.addEventListener("webglcontextlost", (e) => e.preventDefault());
        }}
      >
        <PerformanceMonitor flipflops={2} onDecline={() => setDpr(1)} onFallback={() => setDpr(1)} />
        <hemisphereLight args={["#ffffff", "#d9ecff", 1.25]} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 4, 4]} intensity={2.1} color="#ffffff" />
        <pointLight position={[-4, -3, -2]} intensity={1.1} color="#bae6fd" />
        <Core />
        <Particles count={Math.min(device.particles, 380)} />
      </Canvas>
    </div>
  );
}
