"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";

/*
  A procedural building that is assembled by scroll progress (0 → 1):
    blueprint lines → columns, beams, slabs → glass + mullions → warm interior → camera enters.
  Everything is instanced, so the whole scene is a couple of dozen draw calls.
*/

const FH = 1.1; // floor-to-floor height
const GOLD = new THREE.Color("#d8ad4f");
const TEAL = new THREE.Color("#60a4a1");
const BG_BLUEPRINT = new THREE.Color("#0b191d");
const BG_DUSK = new THREE.Color("#17120f");

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lin = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

export function stages(p: number) {
  return {
    blueprint: range(p, 0.0, 0.16),
    structure: range(p, 0.13, 0.4),
    materials: range(p, 0.37, 0.62),
    lights: range(p, 0.55, 0.74),
    wireOut: range(p, 0.42, 0.62),
  };
}

type Vol = { x: number; z: number; w: number; d: number; floors: number; delay: number; core?: boolean };
const VOLUMES: Vol[] = [
  { x: 0, z: 0, w: 6, d: 4.4, floors: 10, delay: 0, core: true },
  { x: 5.7, z: 1.6, w: 5.4, d: 7.6, floors: 5, delay: 0.08 },
];

const dummy = new THREE.Object3D();

function setInstance(mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0) {
  dummy.position.set(x, y, z);
  dummy.rotation.set(0, ry, 0);
  dummy.scale.set(Math.max(sx, 1e-4), Math.max(sy, 1e-4), Math.max(sz, 1e-4));
  dummy.updateMatrix();
  mesh.setMatrixAt(i, dummy.matrix);
}

function Volume({ v, sm }: { v: Vol; sm: MutableRefObject<number> }) {
  const H = v.floors * FH;
  const nx = Math.max(2, Math.round(v.w / 1.6) + 1);
  const nz = Math.max(2, Math.round(v.d / 1.6) + 1);
  const xs = useMemo(() => lin(-v.w / 2 + 0.18, v.w / 2 - 0.18, nx), [v.w, nx]);
  const zs = useMemo(() => lin(-v.d / 2 + 0.18, v.d / 2 - 0.18, nz), [v.d, nz]);

  const columns = useRef<THREE.InstancedMesh>(null!);
  const beams = useRef<THREE.InstancedMesh>(null!);
  const slabs = useRef<THREE.InstancedMesh>(null!);
  const glass = useRef<THREE.InstancedMesh>(null!);
  const mullions = useRef<THREE.InstancedMesh>(null!);
  const glow = useRef<THREE.InstancedMesh>(null!);
  const core = useRef<THREE.Mesh>(null!);
  const wire = useRef<THREE.LineSegments>(null!);

  const colCount = xs.length * zs.length * v.floors;
  const beamCount = v.floors * (zs.length + 2);
  const glassCount = v.floors * 4;

  const mullionPos = useMemo(() => {
    const out: [number, number][] = [];
    const step = 0.75;
    const cx = Math.floor(v.w / step);
    const cz = Math.floor(v.d / step);
    for (let i = 0; i <= cx; i++) {
      const x = -v.w / 2 + (v.w * i) / cx;
      out.push([x, v.d / 2], [x, -v.d / 2]);
    }
    for (let i = 1; i < cz; i++) {
      const z = -v.d / 2 + (v.d * i) / cz;
      out.push([v.w / 2, z], [-v.w / 2, z]);
    }
    return out;
  }, [v.w, v.d]);

  // Wireframe: floor-by-floor box outlines, then structural grid verticals.
  const wireGeo = useMemo(() => {
    const pts: number[] = [];
    const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(v.w, FH, v.d));
    const e = edges.attributes.position.array as Float32Array;
    for (let f = 0; f < v.floors; f++) {
      for (let i = 0; i < e.length; i += 3) pts.push(e[i], e[i + 1] + f * FH + FH / 2, e[i + 2]);
    }
    for (const x of xs) for (const z of zs) pts.push(x, 0, z, x, H, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [v.w, v.d, v.floors, xs, zs, H]);
  const wireTotal = wireGeo.attributes.position.count;

  const glowColors = useMemo(() => {
    const c = new Float32Array(v.floors * 3);
    const warm = new THREE.Color("#ffcf8a");
    const tmp = new THREE.Color();
    for (let f = 0; f < v.floors; f++) {
      // deterministic variation so some floors read as brighter than others
      const k = 0.55 + 0.45 * Math.abs(Math.sin(f * 12.9898 + v.x * 3.1));
      tmp.copy(warm).multiplyScalar(k);
      c.set([tmp.r, tmp.g, tmp.b], f * 3);
    }
    return c;
  }, [v.floors, v.x]);

  useLayoutEffect(() => {
    glow.current.instanceColor = new THREE.InstancedBufferAttribute(glowColors, 3);
  }, [glowColors]);

  const last = useRef(-1);

  useFrame(() => {
    const p = sm.current;
    if (Math.abs(p - last.current) < 1e-5) return;
    last.current = p;
    const s = stages(p);
    const sp = clamp01(s.structure - v.delay);
    const mp = clamp01(s.materials - v.delay * 0.5);

    // Columns rise floor by floor
    let i = 0;
    for (let f = 0; f < v.floors; f++) {
      const a = (f / v.floors) * 0.7;
      const t = easeOut(range(sp, a, a + 0.3));
      for (const x of xs)
        for (const z of zs) {
          const on = t > 0.001 ? 1 : 0;
          setInstance(columns.current, i++, x, f * FH + (FH * t) / 2, z, on, t, on);
        }
    }
    columns.current.instanceMatrix.needsUpdate = true;

    // Beams span between columns once a floor's columns are up
    i = 0;
    for (let f = 0; f < v.floors; f++) {
      const a = (f / v.floors) * 0.7 + 0.12;
      const t = easeOut(range(sp, a, a + 0.25));
      const y = (f + 1) * FH - 0.12;
      for (const z of zs) setInstance(beams.current, i++, 0, y, z, v.w * t, 1, 1);
      setInstance(beams.current, i++, xs[0], y, 0, v.d * t, 1, 1, Math.PI / 2);
      setInstance(beams.current, i++, xs[xs.length - 1], y, 0, v.d * t, 1, 1, Math.PI / 2);
    }
    beams.current.instanceMatrix.needsUpdate = true;

    // Slabs
    for (let f = 0; f <= v.floors; f++) {
      const a = (f / v.floors) * 0.7 + 0.04;
      const t = easeOut(range(sp, a, a + 0.26));
      const on = t > 0.001 ? 1 : 0;
      setInstance(slabs.current, f, 0, f * FH, 0, (0.9 + 0.1 * t) * on, t, (0.9 + 0.1 * t) * on);
    }
    slabs.current.instanceMatrix.needsUpdate = true;

    // Core
    if (core.current) {
      const t = easeOut(range(sp, 0, 0.85));
      core.current.scale.set(1, Math.max(t, 1e-4), 1);
      core.current.visible = t > 0.001;
      core.current.position.y = (H * t) / 2;
    }

    // Glass curtain wall, bottom-up
    i = 0;
    for (let f = 0; f < v.floors; f++) {
      const a = (f / v.floors) * 0.55;
      const t = easeInOut(range(mp, a, a + 0.45));
      const h = (FH - 0.13) * t;
      const g = t > 0.001 ? 1 : 0;
      const y = f * FH + 0.07 + h / 2;
      setInstance(glass.current, i++, 0, y, v.d / 2 - 0.03, (v.w - 0.04) * g, h, 0.025);
      setInstance(glass.current, i++, 0, y, -v.d / 2 + 0.03, (v.w - 0.04) * g, h, 0.025);
      setInstance(glass.current, i++, v.w / 2 - 0.03, y, 0, 0.025, h, (v.d - 0.04) * g);
      setInstance(glass.current, i++, -v.w / 2 + 0.03, y, 0, 0.025, h, (v.d - 0.04) * g);
    }
    glass.current.instanceMatrix.needsUpdate = true;
    (glass.current.material as THREE.MeshStandardMaterial).opacity = 0.5 * range(mp, 0, 0.25);

    // Mullions
    const mt = easeOut(range(mp, 0.15, 0.8));
    mullionPos.forEach(([x, z], k) => setInstance(mullions.current, k, x, (H * mt) / 2, z, 1, H * mt, 1));
    mullions.current.instanceMatrix.needsUpdate = true;

    // Warm interior glow, floor by floor
    for (let f = 0; f < v.floors; f++) {
      const order = (f * 7) % v.floors; // non-sequential switch-on
      const a = (order / v.floors) * 0.6;
      const t = range(s.lights, a, a + 0.4);
      setInstance(glow.current, f, 0, f * FH + FH / 2 + 0.02, 0, (v.w - 0.5) * (t > 0 ? 1 : 0), (FH - 0.32) * (t > 0 ? 1 : 0), (v.d - 0.5) * (t > 0 ? 1 : 0));
    }
    glow.current.instanceMatrix.needsUpdate = true;
    (glow.current.material as THREE.MeshBasicMaterial).opacity = 0.32 * easeOut(s.lights);

    // Blueprint wireframe draws in, then dissolves as materials arrive
    const w = easeInOut(clamp01(s.blueprint * 1.15 - v.delay));
    wire.current.geometry.setDrawRange(0, Math.floor((w * wireTotal) / 2) * 2);
    (wire.current.material as THREE.LineBasicMaterial).opacity = 0.95 * (1 - s.wireOut);
    wire.current.visible = s.wireOut < 1;
  });

  return (
    <group position={[v.x, 0, v.z]}>
      <lineSegments ref={wire} geometry={wireGeo}>
        <lineBasicMaterial color={GOLD} transparent opacity={0.95} depthWrite={false} />
      </lineSegments>

      <instancedMesh ref={columns} args={[undefined, undefined, colCount]} frustumCulled={false}>
        <boxGeometry args={[0.16, FH, 0.16]} />
        <meshStandardMaterial color="#cfc6bb" roughness={0.85} />
      </instancedMesh>

      <instancedMesh ref={beams} args={[undefined, undefined, beamCount]} frustumCulled={false}>
        <boxGeometry args={[1, 0.12, 0.14]} />
        <meshStandardMaterial color="#bdb4a9" roughness={0.85} />
      </instancedMesh>

      <instancedMesh ref={slabs} args={[undefined, undefined, v.floors + 1]} frustumCulled={false}>
        <boxGeometry args={[v.w + 0.24, 0.13, v.d + 0.24]} />
        <meshStandardMaterial color="#d9d1c6" roughness={0.75} />
      </instancedMesh>

      {v.core && (
        <mesh ref={core} position={[0.9, 0, -1.1]}>
          <boxGeometry args={[1.8, H, 1.3]} />
          <meshStandardMaterial color="#9c948b" roughness={0.95} />
        </mesh>
      )}

      <instancedMesh ref={glow} args={[undefined, undefined, v.floors]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </instancedMesh>

      <instancedMesh ref={glass} args={[undefined, undefined, glassCount]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#8fa9ad" metalness={0.92} roughness={0.06} transparent opacity={0} envMapIntensity={1.6} depthWrite={false} />
      </instancedMesh>

      <instancedMesh ref={mullions} args={[undefined, undefined, mullionPos.length]} frustumCulled={false}>
        <boxGeometry args={[0.045, 1, 0.07]} />
        <meshStandardMaterial color="#2a2522" metalness={0.6} roughness={0.4} />
      </instancedMesh>
    </group>
  );
}

/** Drafting-table ground: fine grid + gold plan outlines that draw first. */
function Ground({ sm }: { sm: MutableRefObject<number> }) {
  const grid = useRef<THREE.LineSegments>(null!);
  const plan = useRef<THREE.LineSegments>(null!);
  const floor = useRef<THREE.Mesh>(null!);

  const gridGeo = useMemo(() => {
    const pts: number[] = [];
    for (let x = -16; x <= 20; x++) pts.push(x, 0.002, -14, x, 0.002, 16);
    for (let z = -14; z <= 16; z++) pts.push(-16, 0.002, z, 20, 0.002, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  const planGeo = useMemo(() => {
    const pts: number[] = [];
    for (const v of VOLUMES) {
      const x0 = v.x - v.w / 2, x1 = v.x + v.w / 2, z0 = v.z - v.d / 2, z1 = v.z + v.d / 2;
      // outline
      pts.push(x0, 0.01, z0, x1, 0.01, z0, x1, 0.01, z0, x1, 0.01, z1, x1, 0.01, z1, x0, 0.01, z1, x0, 0.01, z1, x0, 0.01, z0);
      // structural axes overshooting the outline, like a GA drawing
      const nx = Math.max(2, Math.round(v.w / 1.6) + 1);
      const nz = Math.max(2, Math.round(v.d / 1.6) + 1);
      lin(x0 + 0.18, x1 - 0.18, nx).forEach((x) => pts.push(x, 0.01, z0 - 1.2, x, 0.01, z1 + 1.2));
      lin(z0 + 0.18, z1 - 0.18, nz).forEach((z) => pts.push(x0 - 1.2, 0.01, z, x1 + 1.2, 0.01, z));
    }
    // dimension line along the front
    pts.push(-3, 0.01, 7.2, 8.4, 0.01, 7.2, -3, 0.01, 6.9, -3, 0.01, 7.5, 8.4, 0.01, 6.9, 8.4, 0.01, 7.5);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  const planTotal = planGeo.attributes.position.count;

  useFrame(() => {
    const s = stages(sm.current);
    plan.current.geometry.setDrawRange(0, Math.floor((easeInOut(range(s.blueprint, 0, 0.7)) * planTotal) / 2) * 2);
    (plan.current.material as THREE.LineBasicMaterial).opacity = 0.9 * (1 - 0.75 * s.materials);
    (grid.current.material as THREE.LineBasicMaterial).opacity = 0.22 * (1 - 0.55 * s.materials);
    (floor.current.material as THREE.MeshStandardMaterial).opacity = 0.95 * easeOut(s.materials);
  });

  return (
    <group>
      <mesh ref={floor} rotation-x={-Math.PI / 2} position={[2, -0.01, 1]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#14100d" roughness={0.6} metalness={0.2} transparent opacity={0} />
      </mesh>
      <lineSegments ref={grid} geometry={gridGeo}>
        <lineBasicMaterial color={TEAL} transparent opacity={0.22} depthWrite={false} />
      </lineSegments>
      <lineSegments ref={plan} geometry={planGeo}>
        <lineBasicMaterial color={GOLD} transparent opacity={0.9} depthWrite={false} />
      </lineSegments>
    </group>
  );
}

const CAM_POS = new THREE.CatmullRomCurve3(
  [
    [3, 26, 15],
    [17, 14, 18],
    [16, 8.5, 15],
    [9, 7.5, 27],
    [-15, 6.5, 21],
    [-4.5, 4.3, 8],
    [-0.2, 3.95, 3.6],
    [-0.2, 3.9, 0.9],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  false,
  "catmullrom",
  0.4,
);
const CAM_LOOK = new THREE.CatmullRomCurve3(
  [
    [2.6, 0, 1.2],
    [2.6, 2.8, 1],
    [2.4, 3.8, 0.6],
    [2.2, 4, 0.4],
    [1, 4.2, 0],
    [0, 4, -0.5],
    [-0.2, 3.9, -1.5],
    [-0.2, 3.85, -3],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
  false,
  "catmullrom",
  0.4,
);

function Rig({ progress, sm }: { progress: MutableRefObject<number>; sm: MutableRefObject<number> }) {
  const { camera, scene, size } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const pointer = useRef({ x: 0, y: 0 });
  const bg = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth - 0.5;
      pointer.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / size.height;
    cam.fov = aspect < 0.75 ? 58 : aspect < 1.2 ? 48 : 38;
    cam.updateProjectionMatrix();
  }, [camera, size]);

  useFrame((_, dt) => {
    sm.current += (progress.current - sm.current) * Math.min(1, dt * 5);
    const p = sm.current;
    const u = clamp01(p);
    CAM_POS.getPoint(u, pos);
    CAM_LOOK.getPoint(u, look);
    // Gentle hand-held parallax, fading out as we enter the building
    const k = 1 - range(p, 0.8, 0.95);
    pos.x += pointer.current.x * 1.2 * k;
    pos.y += -pointer.current.y * 0.6 * k;
    camera.position.copy(pos);
    camera.lookAt(look);

    const s = stages(p);
    bg.copy(BG_BLUEPRINT).lerp(BG_DUSK, easeInOut(s.materials));
    (scene.background as THREE.Color).copy(bg);
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(bg);
  });

  return null;
}

function Lights({ sm }: { sm: MutableRefObject<number> }) {
  const key = useRef<THREE.DirectionalLight>(null!);
  const amb = useRef<THREE.AmbientLight>(null!);
  useFrame(() => {
    const s = stages(sm.current);
    key.current.intensity = 1.2 + 1.4 * s.materials;
    amb.current.intensity = 0.55 - 0.25 * s.lights;
  });
  return (
    <>
      <ambientLight ref={amb} intensity={0.55} />
      <hemisphereLight args={["#cfd9db", "#2b2320", 0.6]} />
      <directionalLight ref={key} position={[12, 18, 10]} intensity={1.2} color="#ffe2b8" />
      <directionalLight position={[-14, 6, -6]} intensity={0.5} color="#8fbcbb" />
    </>
  );
}

export default function BuildingScene({ progress, active }: { progress: MutableRefObject<number>; active: boolean }) {
  const sm = useRef(0);
  return (
    <Canvas
      dpr={[1, 1.6]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
      camera={{ fov: 38, near: 0.1, far: 160, position: [3, 26, 15] }}
      onCreated={({ scene }) => {
        scene.background = BG_BLUEPRINT.clone();
        scene.fog = new THREE.Fog(BG_BLUEPRINT.clone(), 30, 75);
      }}
    >
      <Rig progress={progress} sm={sm} />
      <Lights sm={sm} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#f6e6c8" position={[0, 6, -12]} scale={[24, 8, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#a9cfcd" position={[14, 4, 0]} rotation-y={-Math.PI / 2} scale={[14, 5, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[-14, 3, 6]} rotation-y={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffd59a" position={[0, 14, 0]} rotation-x={Math.PI / 2} scale={6} />
      </Environment>
      <Ground sm={sm} />
      {VOLUMES.map((v) => (
        <Volume key={`${v.x}-${v.z}`} v={v} sm={sm} />
      ))}
    </Canvas>
  );
}
