import { Canvas, type ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Wrench } from 'lucide-react';
import { PartArtwork } from './part-artwork';
import { RealisticPcPart } from './realistic-pc-parts';

export type AssemblyPart = { id: string; name: string; category: string; detail: string };

type PcAssemblyViewProps = {
  parts: AssemblyPart[];
  installedCategories: string[];
  nextCategory: string | null;
  canInstall: boolean;
  onInstallNext: () => void;
  resetKey: string;
};

const canonical = (value: string) => {
  const normalized = value.toLowerCase();
  if (normalized.includes('motherboard')) return 'Motherboard';
  if (normalized.includes('power') || normalized.includes('psu')) return 'Power supply';
  if (normalized.includes('cool')) return 'Cooler';
  if (normalized.includes('case')) return 'Case';
  if (normalized.includes('cpu') || normalized.includes('processor')) return 'CPU';
  if (normalized.includes('ram') || normalized.includes('memory')) return 'RAM';
  if (normalized.includes('gpu') || normalized.includes('graphics')) return 'GPU';
  if (normalized.includes('ssd') || normalized.includes('storage')) return 'SSD';
  return value;
};

const componentPosition: Record<string, [number, number, number]> = {
  CPU: [-0.12, 0.45, -0.34],
  Motherboard: [0, 0, -0.55],
  RAM: [0.55, 0.32, -0.35],
  GPU: [0.05, -0.55, 0.05],
  SSD: [-0.62, -0.17, -0.28],
  'Power supply': [0.72, -1.2, -0.22],
  Case: [1.7, 0.8, 0.15],
  Cooler: [-0.12, 0.45, -0.05],
};

const caseScrewPositions: [number, number, number][] = [
  [-1.32, 1.5, 0.075], [1.32, 1.5, 0.075], [-1.32, -1.5, 0.075], [1.32, -1.5, 0.075],
];
const mountScrews: Record<string, [number, number, number][]> = {
  Motherboard: [[-0.84, 1.08, -0.38], [0.84, 1.08, -0.38], [-0.84, -1.08, -0.38], [0.84, -1.08, -0.38]],
  SSD: [[-1.21, -0.17, -0.26]],
  GPU: [[-1.12, -0.35, 0.38], [-1.12, -0.7, 0.38]],
  'Power supply': [[0.2, -0.94, 0.34], [1.2, -0.94, 0.34], [0.2, -1.46, 0.34], [1.2, -1.46, 0.34]],
  Cooler: [[-0.42, 0.23, -0.02], [0.18, 0.23, -0.02]],
};
const dropTargetSize: Record<string, [number, number, number]> = {
  Motherboard: [1.8, 2.3, 0.55], CPU: [0.8, 0.8, 0.45], RAM: [0.85, 1.35, 0.45],
  GPU: [2.25, 0.8, 0.75], SSD: [1.35, 0.5, 0.45], 'Power supply': [1.5, 0.9, 0.9], Cooler: [0.95, 1, 0.65],
};
const motherboardCablePath: [number, number, number][] = [
  [1.08, -1.22, 0.27], [1.34, -0.93, 0.35], [1.36, -0.22, 0.31], [1.18, 0.64, 0.18], [0.8, 0.78, 0.13],
];
const graphicsCablePath: [number, number, number][] = [
  [1.06, -1.24, 0.34], [1.35, -1.13, 0.4], [1.34, -0.76, 0.44], [1.02, -0.58, 0.42], [0.72, -0.58, 0.39],
];

function Box({ position, scale, color, metalness = 0.2, roughness = 0.48 }: {
  position: [number, number, number]; scale: [number, number, number]; color: string; metalness?: number; roughness?: number;
}) {
  return <mesh position={position} castShadow receiveShadow>
    <boxGeometry args={scale} />
    <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
  </mesh>;
}

function CableRun({ points, color, radius = 0.025 }: {
  points: [number, number, number][];
  color: string;
  radius?: number;
}) {
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))),
    [points],
  );
  return <mesh castShadow>
    <tubeGeometry args={[curve, 36, radius, 8, false]} />
    <meshStandardMaterial color={color} metalness={0.12} roughness={0.58} />
  </mesh>;
}

function RgbRing({ position, radius, tube = 0.02 }: {
  position: [number, number, number];
  radius: number;
  tube?: number;
}) {
  const material = useRef<THREE.MeshStandardMaterial>(null);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += delta;
    const hue = (elapsed.current * 0.13 + radius * 0.17) % 1;
    material.current?.color.setHSL(hue, 0.94, 0.56);
    material.current?.emissive.setHSL(hue, 0.9, 0.28);
  });
  return <mesh position={position}>
    <torusGeometry args={[radius, tube, 8, 36]} />
    <meshStandardMaterial ref={material} color="#ff4055" emissive="#ff4055" emissiveIntensity={0.8} metalness={0.12} roughness={0.3} />
  </mesh>;
}

function Fan({ position, size = 0.28, color = '#a72f43' }: { position: [number, number, number]; size?: number; color?: string }) {
  return <group position={position}>
    <mesh rotation={[0, 0, 0]} castShadow>
      <cylinderGeometry args={[size, size, 0.055, 32]} />
      <meshStandardMaterial color="#292127" metalness={0.4} roughness={0.42} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.035]}>
      <torusGeometry args={[size * 0.78, 0.018, 8, 32]} />
      <meshStandardMaterial color={color} metalness={0.25} roughness={0.3} />
    </mesh>
    <RgbRing position={[0, 0, 0.045]} radius={size * 0.91} tube={0.025} />
    <RgbRing position={[0, 0, 0.048]} radius={size * 0.68} tube={0.012} />
    <mesh position={[0, 0.04, 0.065]}>
      <cylinderGeometry args={[size * 0.16, size * 0.16, 0.045, 16]} />
      <meshStandardMaterial color="#c7837e" metalness={0.45} roughness={0.3} />
    </mesh>
    {[0, 1, 2, 3].map((blade) => <mesh key={blade} position={[0, 0.04, 0.056]} rotation={[0, 0, blade * Math.PI / 2 + 0.55]}>
      <boxGeometry args={[size * 0.76, size * 0.12, 0.018]} />
      <meshStandardMaterial color="#72616a" metalness={0.25} roughness={0.45} />
    </mesh>)}
  </group>;
}

function PartModel({ category }: { category: string }) {
  return <RealisticPcPart category={category} />;
}

function Chassis({ installed }: { installed: Set<string> }) {
  return <group>
    {/* Open-sided tower shell: the front and left panels are intentionally absent. */}
    <Box position={[-1.5, 0, 0]} scale={[0.1, 3.55, 2.15]} color="#343a3b" metalness={0.66} roughness={0.34} />
    <Box position={[1.5, 0, 0]} scale={[0.1, 3.55, 2.15]} color="#343a3b" metalness={0.66} roughness={0.34} />
    <Box position={[0, 1.73, 0]} scale={[3.1, 0.1, 2.15]} color="#343a3b" metalness={0.66} roughness={0.34} />
    <Box position={[0, -1.73, 0]} scale={[3.1, 0.1, 2.15]} color="#343a3b" metalness={0.66} roughness={0.34} />
    <Box position={[0, 0, -0.98]} scale={[3.05, 3.45, 0.09]} color="#59605c" metalness={0.38} />
    <Box position={[0, -1.23, 0.15]} scale={[2.85, 0.62, 1.75]} color="#353b3b" metalness={0.62} />
    <Box position={[0, -0.9, 0.14]} scale={[2.76, 0.05, 1.65]} color="#777976" metalness={0.44} />
    <Box position={[-1.23, -0.54, -0.78]} scale={[0.42, 0.68, 0.24]} color="#a79790" />
    <Fan position={[-1.5, 0.93, 0.57]} size={0.34} />
    <Fan position={[-1.5, 0.08, 0.57]} size={0.34} color="#d3a59a" />
    <Fan position={[-1.5, -0.77, 0.57]} size={0.34} />
    <Box position={[0, -1.73, 0.22]} scale={[0.58, 0.16, 0.45]} color="#51484a" />
    <Box position={[1.5, -1.25, 0.18]} scale={[0.11, 0.42, 0.62]} color="#a89a93" />
    <Box position={[1.5, -0.72, 0.18]} scale={[0.11, 0.08, 0.35]} color="#b53248" />
    <Box position={[-1.5, -1.35, 0.19]} scale={[0.1, 0.13, 0.1]} color="#ab3748" />
    <Box position={[1.5, 1.2, 0.19]} scale={[0.1, 0.08, 0.08]} color="#ab3748" />

    {/* Motherboard and its built-in socket/slots stay visible as the teaching map. */}
    {installed.has('Motherboard') ? <group position={[0, 0, -0.46]}><PartModel category="Motherboard" /></group> : <>
      <Box position={[0, 0, -0.47]} scale={[1.72, 2.32, 0.1]} color="#b2a79e" metalness={0.1} />
      <Box position={[-0.12, 0.42, -0.39]} scale={[0.66, 0.66, 0.05]} color="#d4c8bb" />
      <Box position={[0.55, 0.3, -0.39]} scale={[0.12, 0.9, 0.06]} color="#c9b99e" />
      <Box position={[0.74, 0.3, -0.39]} scale={[0.12, 0.9, 0.06]} color="#c9b99e" />
      <Box position={[0.02, -0.58, -0.39]} scale={[1.08, 0.13, 0.06]} color="#b8a99e" />
    </>}
    {installed.has('CPU') && <group position={[-0.12, 0.42, -0.28]}><PartModel category="CPU" /></group>}
    {installed.has('RAM') && <group position={[0.65, 0.3, -0.25]}><PartModel category="RAM" /></group>}
    {installed.has('GPU') && <group position={[0.02, -0.55, 0.06]}><PartModel category="GPU" /></group>}
    {installed.has('SSD') && <group position={[-0.67, -0.17, -0.3]}><PartModel category="SSD" /></group>}
    {installed.has('Power supply') && <group position={[0.72, -1.2, -0.12]}><PartModel category="Power supply" /></group>}
    {installed.has('Cooler') && <group position={[-0.12, 0.42, -0.1]}><PartModel category="Cooler" /></group>}
    {installed.has('Power supply') && <CableRun points={motherboardCablePath} color="#171b1b" />}
    {installed.has('Power supply') && <CableRun points={graphicsCablePath} color="#9f2e3d" radius={0.034} />}

    {!installed.has('CPU') && <Slot position={[-0.12, 0.42, -0.28]} />}
    {!installed.has('RAM') && <Slot position={[0.65, 0.3, -0.26]} />}
    {!installed.has('GPU') && <Slot position={[0.02, -0.55, 0.08]} />}
    {!installed.has('SSD') && <Slot position={[-0.67, -0.17, -0.29]} />}
    {!installed.has('Power supply') && <Slot position={[0.72, -1.2, -0.16]} />}
    {!installed.has('Cooler') && installed.has('CPU') && <Slot position={[-0.12, 0.42, -0.1]} />}
  </group>;
}

function Slot({ position }: { position: [number, number, number] }) {
  return <group position={position}>
    <mesh>
      <boxGeometry args={[0.66, 0.56, 0.025]} />
      <meshBasicMaterial color="#a93448" transparent opacity={0.1} />
    </mesh>
    <mesh position={[0, 0, 0.02]}>
      <boxGeometry args={[0.62, 0.035, 0.02]} />
      <meshBasicMaterial color="#a93448" transparent opacity={0.55} />
    </mesh>
  </group>;
}

function ScrewHead({ id, position, removed = false, completed = false, enabled, onTurn }: {
  id: string; position: [number, number, number]; removed?: boolean; completed?: boolean; enabled: boolean; onTurn: (id: string) => void;
}) {
  if (removed) return <group position={position}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.105, 0.105, 0.018, 24]} /><meshStandardMaterial color="#302b2b" metalness={0.48} roughness={0.62} /></mesh>
    <mesh position={[0, 0, 0.014]}><torusGeometry args={[0.09, 0.012, 6, 20]} /><meshStandardMaterial color="#e2be78" metalness={0.72} roughness={0.3} /></mesh>
  </group>;
  return <group position={position} rotation={[0, 0, completed ? 0.52 : enabled ? -0.12 : 0]} onClick={(event) => { event.stopPropagation(); onTurn(id); }} onPointerOver={(event) => { document.body.style.cursor = enabled ? 'crosshair' : 'pointer'; event.stopPropagation(); }} onPointerOut={() => { document.body.style.cursor = ''; }}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.12, 0.026, 24]} />
      <meshStandardMaterial color="#332d2d" metalness={0.66} roughness={0.34} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.098, 0.098, 0.038, 24]} />
      <meshStandardMaterial color={completed ? '#f1d698' : enabled ? '#ed5360' : '#d4c9b6'} metalness={0.78} roughness={0.25} />
    </mesh>
    <mesh position={[0, 0, 0.025]}>
      <torusGeometry args={[0.105, 0.012, 6, 24]} />
      <meshStandardMaterial color={enabled ? '#ff7880' : '#b59465'} metalness={0.64} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0, 0.052]}>
      <boxGeometry args={[0.076, 0.016, 0.01]} />
      <meshBasicMaterial color="#292525" />
    </mesh>
    <mesh position={[0, 0, 0.053]} rotation={[0, 0, Math.PI / 2]}>
      <boxGeometry args={[0.076, 0.016, 0.01]} />
      <meshBasicMaterial color="#292525" />
    </mesh>
    <mesh position={[0.05, 0.055, 0.053]}><sphereGeometry args={[0.009, 8, 8]} /><meshBasicMaterial color="#fff0c9" /></mesh>
  </group>;
}

function WorkshopBackdrop() {
  return <group>
    <Box position={[0, 1.02, -2.7]} scale={[9.5, 5.5, 0.14]} color="#d7c5bb" metalness={0.08} roughness={0.9} />
    <Box position={[0, 1.86, -2.59]} scale={[9.5, 0.08, 0.12]} color="#a9494e" metalness={0.18} roughness={0.6} />
    <Box position={[0, -0.92, -2.59]} scale={[9.5, 0.055, 0.12]} color="#a88e80" metalness={0.12} roughness={0.74} />
    {[-3.6, -2.7, -1.8, -0.9, 0, 0.9, 1.8, 2.7, 3.6].map((x) =>
      [-0.45, 0.15, 0.75, 1.35].map((y) => <mesh key={`${x}-${y}`} position={[x, y, -2.61]}><cylinderGeometry args={[0.026, 0.026, 0.018, 12]} /><meshStandardMaterial color="#8b766b" metalness={0.3} roughness={0.6} /></mesh>),
    )}
    {/* Wall-mounted parts trays and a compact task lamp sit behind the work area. */}
    <Box position={[-3.25, 1.08, -2.48]} scale={[1.1, 1.15, 0.22]} color="#bda89b" metalness={0.2} />
    <Box position={[-3.25, 1.62, -2.34]} scale={[1.18, 0.09, 0.25]} color="#a33a49" metalness={0.3} />
    {[-3.58, -3.25, -2.92].map((x, index) => <Box key={x} position={[x, 1.05, -2.33]} scale={[0.19, 0.58 + (index % 2) * 0.18, 0.05]} color={index === 1 ? '#e2d5c8' : '#d5bca8'} metalness={0.12} />)}
    <Box position={[3.05, 1.56, -2.48]} scale={[1.35, 0.08, 0.3]} color="#8b4c4c" metalness={0.24} />
    <Box position={[3.05, 1.16, -2.48]} scale={[1.35, 0.08, 0.3]} color="#8b4c4c" metalness={0.24} />
    {[-0.37, 0, 0.37].map((x) => <Box key={x} position={[3.05 + x, 1.34, -2.45]} scale={[0.025, 0.4, 0.19]} color="#d8c8b9" metalness={0.15} />)}
    <Box position={[2.9, 2.12, -2.43]} scale={[1.35, 0.055, 0.055]} color="#e4c59a" metalness={0.45} roughness={0.35} />
  </group>;
}

function GlassSidePanel({ removed, caseScrews, screwdriverActive, onTurnScrew }: {
  removed: boolean; caseScrews: string[]; screwdriverActive: boolean; onTurnScrew: (id: string) => void;
}) {
  return <group position={removed ? [2.25, 0.05, 0.38] : [0, 0, 1.11]} rotation={[0, removed ? -0.08 : 0, 0]}>
    <mesh>
      <boxGeometry args={[2.88, 3.22, 0.045]} />
      <meshPhysicalMaterial color="#a5b6b1" metalness={0.35} roughness={0.18} transparent opacity={removed ? 0.22 : 0.24} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    {[
      [[0, 1.61, 0.035], [2.98, 0.09, 0.08]], [[0, -1.61, 0.035], [2.98, 0.09, 0.08]],
      [[-1.44, 0, 0.035], [0.09, 3.2, 0.08]], [[1.44, 0, 0.035], [0.09, 3.2, 0.08]],
    ].map(([position, size], index) => <Box key={index} position={position as [number, number, number]} scale={size as [number, number, number]} color="#828982" metalness={0.68} roughness={0.34} />)}
    {!removed && caseScrewPositions.map((position, index) => <ScrewHead key={index} id={`case-${index}`} position={position} removed={caseScrews.includes(`case-${index}`)} enabled={screwdriverActive} onTurn={onTurnScrew} />)}
    {removed && <Box position={[0, -1.49, 0.075]} scale={[0.42, 0.045, 0.035]} color="#b7aa99" metalness={0.5} />}
  </group>;
}

function ScrewdriverModel() {
  return <group position={[2.2, 1.25, 0.8]} rotation={[0.24, -0.3, -0.72]}>
    <mesh position={[0, 0.17, 0]} castShadow>
      <capsuleGeometry args={[0.105, 0.34, 4, 12]} />
      <meshStandardMaterial color="#9f283c" metalness={0.24} roughness={0.38} />
    </mesh>
    <mesh position={[0, -0.31, 0]}>
      <cylinderGeometry args={[0.025, 0.032, 0.63, 12]} />
      <meshStandardMaterial color="#989894" metalness={0.84} roughness={0.22} />
    </mesh>
    <mesh position={[0, -0.63, 0]}>
      <boxGeometry args={[0.026, 0.045, 0.012]} />
      <meshStandardMaterial color="#c8b985" metalness={0.84} roughness={0.2} />
    </mesh>
    <mesh position={[0, 0.38, 0]}>
      <torusGeometry args={[0.092, 0.013, 6, 18]} />
      <meshStandardMaterial color="#d5c1aa" metalness={0.5} roughness={0.38} />
    </mesh>
  </group>;
}

function LooseFastenerTray({ caseScrews }: { caseScrews: string[] }) {
  if (!caseScrews.length) return null;
  return <group position={[2.16, -1.9, 0.55]}>
    <Box position={[0, 0.035, 0]} scale={[0.78, 0.07, 0.56]} color="#303536" metalness={0.48} roughness={0.38} />
    <Box position={[0, 0.09, -0.25]} scale={[0.82, 0.045, 0.06]} color="#9c3a46" metalness={0.34} />
    <Box position={[0, 0.09, 0.25]} scale={[0.82, 0.045, 0.06]} color="#9c3a46" metalness={0.34} />
    <Box position={[-0.38, 0.09, 0]} scale={[0.06, 0.045, 0.48]} color="#9c3a46" metalness={0.34} />
    <Box position={[0.38, 0.09, 0]} scale={[0.06, 0.045, 0.48]} color="#9c3a46" metalness={0.34} />
    {caseScrews.map((id, index) => <group key={id} position={[-0.22 + (index % 3) * 0.22, 0.14, -0.12 + Math.floor(index / 3) * 0.22]}>
      <mesh><cylinderGeometry args={[0.075, 0.061, 0.07, 16]} /><meshStandardMaterial color="#d9c395" metalness={0.82} roughness={0.27} /></mesh>
      <mesh position={[0, 0.038, 0]}><boxGeometry args={[0.08, 0.009, 0.012]} /><meshBasicMaterial color="#312d2b" /></mesh>
      <mesh position={[0, 0.039, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[0.08, 0.009, 0.012]} /><meshBasicMaterial color="#312d2b" /></mesh>
    </group>)}
  </group>;
}

function DropTarget({ category, active }: { category: string; active: boolean }) {
  const kind = canonical(category);
  const size = dropTargetSize[kind] ?? [0.8, 0.8, 0.5];
  return <mesh position={componentPosition[kind]} userData={{ assemblySlot: kind }} onPointerOver={() => undefined} onPointerOut={() => undefined}>
    <boxGeometry args={size} />
    <meshBasicMaterial color={active ? '#37a77b' : '#b83249'} transparent opacity={active ? 0.2 : 0.08} depthWrite={false} />
  </mesh>;
}

function DraggablePart({ category, start, enabled, workbenchRef, setDragging, onDrop }: {
  category: string; start: [number, number, number]; enabled: boolean; workbenchRef: RefObject<THREE.Group | null>;
  setDragging: (value: boolean) => void; onDrop: () => void;
}) {
  const [position, setPosition] = useState<[number, number, number]>(start);
  const groupRef = useRef<THREE.Group>(null);
  const dragging = useRef(false);
  const plane = useRef(new THREE.Plane());
  const offset = useRef(new THREE.Vector3());
  const camera = useThree((state) => state.camera);
  const pointerTarget = (target: EventTarget | null) => target as EventTarget & {
    setPointerCapture: (pointerId: number) => void;
    releasePointerCapture: (pointerId: number) => void;
  };
  const kind = canonical(category);
  useEffect(() => setPosition(start), [start[0], start[1], start[2]]);
  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (!enabled) return;
    event.stopPropagation();
    const worldPosition = new THREE.Vector3();
    groupRef.current?.getWorldPosition(worldPosition);
    const normal = new THREE.Vector3();
    camera.getWorldDirection(normal);
    plane.current.setFromNormalAndCoplanarPoint(normal, worldPosition);
    offset.current.copy(event.point).sub(worldPosition);
    dragging.current = true;
    setDragging(true);
    document.body.style.cursor = 'grabbing';
    if (event.target) {
      try { pointerTarget(event.target).setPointerCapture(event.pointerId); } catch { /* Synthetic pointer events may not be capturable. */ }
    }
  };
  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return;
    event.stopPropagation();
    const point = new THREE.Vector3();
    if (!event.ray.intersectPlane(plane.current, point)) return;
    point.sub(offset.current);
    workbenchRef.current?.worldToLocal(point);
    setPosition([point.x, point.y, point.z]);
  };
  const onPointerUp = (event: ThreeEvent<PointerEvent>) => {
    if (!dragging.current) return;
    event.stopPropagation();
    dragging.current = false;
    setDragging(false);
    document.body.style.cursor = '';
    if (event.target) {
      try { pointerTarget(event.target).releasePointerCapture(event.pointerId); } catch { /* The browser may already have released the pointer. */ }
    }
    const landedInSlot = event.intersections.some((hit) => hit.object.userData.assemblySlot === kind);
    if (landedInSlot) onDrop();
    setPosition(start);
  };
  return <group ref={groupRef} position={position} rotation={[0.12, -0.12, -0.08]} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
    onPointerOver={(event) => { if (enabled) { document.body.style.cursor = 'grab'; event.stopPropagation(); } }} onPointerOut={() => { if (!dragging.current) document.body.style.cursor = ''; }}>
    <RealisticPcPart category={kind} />
  </group>;
}

function AssemblyScene({ parts, installed, pendingCategory, nextCategory, canInstall, panelRemoved, caseScrews, fastenedScrews, screwdriverActive, dragging, setDragging, onTurnScrew, onDropPart }: {
  parts: AssemblyPart[]; installed: Set<string>; pendingCategory: string | null; nextCategory: string | null;
  canInstall: boolean; panelRemoved: boolean; caseScrews: string[]; fastenedScrews: string[];
  screwdriverActive: boolean; dragging: boolean; setDragging: (value: boolean) => void;
  onTurnScrew: (id: string) => void; onDropPart: () => void;
}) {
  const nextPart = nextCategory ? parts.find((part) => canonical(part.category) === canonical(nextCategory)) : undefined;
  const casePart = parts.find((part) => canonical(part.category) === 'Case');
  const nextKind = nextCategory ? canonical(nextCategory) : '';
  const floatingPosition = nextKind === 'Motherboard' ? [0, 1.1, 0.65] as [number, number, number] : [0.1, 1.12, 0.75] as [number, number, number];
  const caseScale = casePart?.name.includes('Compact') ? 0.92 : casePart?.name.includes('XL') ? 1.07 : 1;
  const workbenchRef = useRef<THREE.Group>(null);
  const shown = new Set(installed);
  if (pendingCategory) shown.add(pendingCategory);
  const canDrag = Boolean(nextPart && panelRemoved && canInstall && !pendingCategory && !installed.has(nextKind));
  return <>
    <color attach="background" args={['#d7c4ba']} />
    <fog attach="fog" args={['#d7c4ba', 11, 21]} />
    <ambientLight intensity={1.05} />
    <directionalLight position={[4, 7, 5]} intensity={2.35} castShadow shadow-mapSize={[1024, 1024]} />
    <directionalLight position={[-4, 2, -2]} intensity={1.05} color="#f0b7a7" />
    <pointLight position={[1.7, 3.3, 2.1]} intensity={22} distance={8} color="#ffe1bf" />
    <WorkshopBackdrop />
    <group ref={workbenchRef} position={[0, -0.15, 0]} scale={caseScale}>
      <Chassis installed={shown} />
      <GlassSidePanel removed={panelRemoved} caseScrews={caseScrews} screwdriverActive={screwdriverActive} onTurnScrew={onTurnScrew} />
      {screwdriverActive && (!panelRemoved || pendingCategory) && <ScrewdriverModel />}
      {pendingCategory && mountScrews[pendingCategory]?.map((position, index) => {
        const id = `mount-${pendingCategory}-${index}`;
        return <ScrewHead key={id} id={id} position={position} completed={fastenedScrews.includes(id)} enabled={screwdriverActive && !fastenedScrews.includes(id)} onTurn={onTurnScrew} />;
      })}
      <Box position={[0, -1.96, 0]} scale={[5.8, 0.12, 4.2]} color="#dcc8c0" metalness={0.08} roughness={0.84} />
      <mesh position={[0, -1.89, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 4.5]} /><meshStandardMaterial color="#eadad4" roughness={0.92} />
      </mesh>
      <LooseFastenerTray caseScrews={caseScrews} />
      {canDrag && <>
        <DropTarget category={nextKind} active={dragging} />
        <DraggablePart category={nextKind} start={floatingPosition} enabled={canDrag} workbenchRef={workbenchRef} setDragging={setDragging} onDrop={onDropPart} />
      </>}
    </group>
    <ContactShadows position={[0, -2, 0]} opacity={0.25} scale={8} blur={2.8} far={4} />
    <OrbitControls makeDefault enabled={!dragging} enablePan={false} minDistance={6.3} maxDistance={12} minPolarAngle={0.55} maxPolarAngle={1.55} />
  </>;
}

function WebGLFallback({ retry }: { retry: () => void }) {
  return <div className="pc-assembly-fallback" role="status" data-testid="status-assembly-fallback">
    <div className="pc-fallback-case" aria-hidden="true"><span /><i /><b /></div>
    <strong>3D view unavailable on this device</strong>
    <p>The build map is still here. Use the install control to place the next part.</p>
    <button type="button" onClick={retry} data-testid="button-retry-3d">Try 3D again</button>
  </div>;
}

export function PcAssemblyView({ parts, installedCategories, nextCategory, canInstall, onInstallNext, resetKey }: PcAssemblyViewProps) {
  const [attempt, setAttempt] = useState(0);
  const installed = useMemo(() => new Set(installedCategories.map(canonical)), [installedCategories]);
  const nextPart = nextCategory ? parts.find((part) => canonical(part.category) === canonical(nextCategory)) : undefined;
  const nextKind = nextCategory ? canonical(nextCategory) : '';
  const selectedCase = parts.find((part) => canonical(part.category) === 'Case');
  const finished = !nextCategory && installed.size > 0;
  const [caseScrews, setCaseScrews] = useState<string[]>([]);
  const [pendingCategory, setPendingCategory] = useState<string | null>(null);
  const [fastenedScrews, setFastenedScrews] = useState<string[]>([]);
  const [screwdriverActive, setScrewdriverActive] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [benchMessage, setBenchMessage] = useState('');
  const panelRemoved = caseScrews.length === caseScrewPositions.length;
  const requiredFasteners = pendingCategory ? mountScrews[pendingCategory] ?? [] : [];
  const availableFasteners = pendingCategory
    ? requiredFasteners.map((_, index) => `mount-${pendingCategory}-${index}`).filter((id) => !fastenedScrews.includes(id))
    : caseScrewPositions.map((_, index) => `case-${index}`).filter((id) => !caseScrews.includes(id));
  useEffect(() => {
    setCaseScrews([]);
    setPendingCategory(null);
    setFastenedScrews([]);
    setScrewdriverActive(false);
    setDragging(false);
    setBenchMessage('');
  }, [resetKey]);
  const [webglAvailable, setWebglAvailable] = useState(() => {
    try {
      const canvas = document.createElement('canvas');
      return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
    } catch { return false; }
  });
  const retry = () => { setAttempt((value) => value + 1); setWebglAvailable(true); };
  const placeNextPart = () => {
    if (!canInstall || !nextKind || !panelRemoved || pendingCategory) return;
    const screws = mountScrews[nextKind] ?? [];
    if (screws.length) {
      setPendingCategory(nextKind);
      setFastenedScrews([]);
      setBenchMessage(`${nextKind} is in place. Tighten each highlighted mount screw.`);
      return;
    }
    setBenchMessage(`${nextKind} seated in its slot.`);
    onInstallNext();
  };
  const turnScrew = (id: string) => {
    if (!screwdriverActive) {
      setBenchMessage('Pick up the screwdriver, then turn each highlighted fastener.');
      return;
    }
    if (!panelRemoved) {
      if (caseScrews.includes(id)) return;
      const updated = [...caseScrews, id];
      setCaseScrews(updated);
      setBenchMessage(updated.length === caseScrewPositions.length ? 'All four screws are out. The glass panel is open.' : `${caseScrewPositions.length - updated.length} side-panel screws left.`);
      return;
    }
    if (!pendingCategory || !requiredFasteners.length || fastenedScrews.includes(id)) return;
    const updated = [...fastenedScrews, id];
    setFastenedScrews(updated);
    if (updated.length === requiredFasteners.length) {
      setBenchMessage(`${pendingCategory} is secured. Move on to the next part.`);
      setPendingCategory(null);
      setFastenedScrews([]);
      onInstallNext();
    } else {
      setBenchMessage(`${requiredFasteners.length - updated.length} mounting screws left for the ${pendingCategory}.`);
    }
  };
  return <section className="pc-assembly-view" aria-label="Interactive PC assembly bench" data-testid="pc-assembly-view">
    <div className="pc-assembly-heading">
      <div><span className="pc-assembly-kicker">02 / HANDS-ON ASSEMBLY</span><h2>Fit the build.</h2></div>
      <div className="pc-assembly-orbit-note"><span className="pc-orbit-glyph" aria-hidden="true">↻</span> Drag parts to fit · drag empty space to turn</div>
    </div>
    <div className="pc-assembly-body">
      <div className="pc-assembly-stage" data-testid="assembly-stage">
        {webglAvailable ? <Canvas key={attempt} shadows="basic" dpr={[1, 1.5]} camera={{ position: [5.4, 3.6, 6.7], fov: 39 }} gl={{ antialias: true, alpha: false, powerPreference: 'low-power' }} fallback={<WebGLFallback retry={retry} />}>
          <Suspense fallback={null}><AssemblyScene
            parts={parts}
            installed={installed}
            pendingCategory={pendingCategory}
            nextCategory={nextCategory}
            canInstall={canInstall}
            panelRemoved={panelRemoved}
            caseScrews={caseScrews}
            fastenedScrews={fastenedScrews}
            screwdriverActive={screwdriverActive}
            dragging={dragging}
            setDragging={setDragging}
            onTurnScrew={turnScrew}
            onDropPart={placeNextPart}
          /></Suspense>
        </Canvas> : <WebGLFallback retry={retry} />}
        {selectedCase && <div className="pc-stage-case-tag" data-testid="text-selected-case">{selectedCase.name}</div>}
        <div className={`pc-stage-fit-hint${screwdriverActive ? ' is-active' : ''}`} data-testid="text-fit-hint">
          {!panelRemoved ? 'REMOVE FOUR CASE SCREWS' : pendingCategory ? `TIGHTEN ${pendingCategory.toUpperCase()}` : nextPart && canInstall ? 'DRAG PART INTO LIT SLOT' : 'CHECK PART COMPATIBILITY'}
        </div>
        <div className="pc-stage-caption"><span>{panelRemoved ? 'SIDE PANEL REMOVED' : 'SIDE PANEL SECURED'}</span><span>BENCH VIEW 01</span></div>
      </div>
      <aside className="pc-assembly-rail">
        <div className="pc-rail-top"><span>ASSEMBLY SEQUENCE</span><span>{installed.size.toString().padStart(2, '0')} FITTED</span></div>
        <div className="pc-next-part">
          {nextPart ? <>
            <div className="pc-next-art"><PartArtwork category={nextPart.category} /></div>
            <span className="pc-next-label">NEXT COMPONENT</span>
            <strong>{nextPart.name}</strong>
            <small>{nextPart.category} · {nextPart.detail}</small>
            <p>{!panelRemoved ? 'Remove all four side-panel screws to expose the parts.' : pendingCategory ? 'Tighten every highlighted mounting screw to secure this part.' : 'Drag the 3D part into its glowing slot. Or use the placement control.'}</p>
            <button type="button" className="pc-install-button" onClick={placeNextPart} disabled={!canInstall || !panelRemoved || Boolean(pendingCategory)} data-testid="button-place-part" aria-label={`Place ${nextPart.name}`}>
              {!canInstall ? 'Check part compatibility' : !panelRemoved ? 'Remove panel screws first' : pendingCategory ? 'Tighten mounting screws' : <>Place {nextPart.category}<span aria-hidden="true">→</span></>}
            </button>
          </> : <div className="pc-assembly-complete" role="status" data-testid="status-assembly-complete">
            <span className="pc-complete-stamp">BENCH<br />READY</span>
            <strong>{finished ? 'Everything is seated.' : 'Choose parts to begin.'}</strong>
            <p>{finished ? 'All selected components are in their slots. Give the build one last look.' : 'Selected components will appear here, ready for the bench.'}</p>
          </div>}
        </div>
        <div className="pc-fastener-tool">
          <div className="pc-fastener-copy">
            <span>{pendingCategory ? 'MOUNTING HARDWARE' : 'CASE FASTENERS'}</span>
            <strong data-testid="status-fastener-progress">
              {pendingCategory ? `${fastenedScrews.length} / ${requiredFasteners.length} SECURED` : `${caseScrews.length} / ${caseScrewPositions.length} REMOVED`}
            </strong>
            <small>{benchMessage || (!panelRemoved ? 'Use a screwdriver to open the side panel.' : pendingCategory ? `Fasten the ${pendingCategory} before continuing.` : 'The side panel is clear for assembly.')}</small>
          </div>
          <button type="button" className={`pc-screwdriver-button${screwdriverActive ? ' is-active' : ''}`} aria-pressed={screwdriverActive} onClick={() => setScrewdriverActive((active) => !active)} data-testid="button-toggle-screwdriver">
            <Wrench size={14} aria-hidden="true" />{screwdriverActive ? 'Put tool down' : 'Pick up screwdriver'}
          </button>
          {availableFasteners.length > 0 && (
            <div className="pc-fastener-actions" aria-label="Screw controls">
              <span>{screwdriverActive ? 'CLICK A SCREW' : 'SELECT THE TOOL FIRST'}</span>
              <div>
                {availableFasteners.map((id, index) => (
                  <button
                    key={id}
                    type="button"
                    disabled={!screwdriverActive}
                    onClick={() => turnScrew(id)}
                    aria-label={`${pendingCategory ? 'Tighten' : 'Remove'} ${pendingCategory ? pendingCategory + ' mount screw' : 'case screw'} ${index + 1}`}
                    data-testid={`button-turn-${id}`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="pc-fit-list" aria-label="Component fit status">
          {['Motherboard', 'CPU', 'RAM', 'GPU', 'SSD', 'Power supply', 'Case', 'Cooler'].map((category) => {
            const isInstalled = installed.has(category);
            const isNext = canonical(nextCategory ?? '') === category;
            return <div className={`pc-fit-row${isInstalled ? ' is-installed' : ''}${isNext ? ' is-next' : ''}`} key={category} data-testid={`status-slot-${category.toLowerCase().replaceAll(' ', '-')}`}>
              <span className="pc-fit-dot" aria-hidden="true">{isInstalled ? '✓' : isNext ? '·' : ''}</span>
              <span>{category}</span><small>{isInstalled ? 'SEATED' : isNext ? 'UP NEXT' : 'OPEN'}</small>
            </div>;
          })}
        </div>
        <p className="pc-bench-tip"><b>Bench note</b> Drag each part into its mount. Use the screwdriver to secure the board, M.2 drive, GPU, PSU, and cooler.</p>
      </aside>
    </div>
    <div className="pc-assembly-live-status" role="status" aria-live="polite" data-testid="status-assembly">
      {benchMessage || (nextPart ? !canInstall ? 'Resolve compatibility checks before assembling.' : !panelRemoved ? `${caseScrewPositions.length - caseScrews.length} side-panel screws must be removed first.` : pendingCategory ? `${requiredFasteners.length - fastenedScrews.length} screws remain on the ${pendingCategory}.` : `${nextPart.category} is ready to drag into its mount.` : finished ? 'Assembly sequence complete.' : 'Choose parts to begin.')}
    </div>
  </section>;
}
