import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Shape, ShapeGeometry, type MeshBasicMaterial, type MeshStandardMaterial } from 'three';

type Point3 = [number, number, number];
type Size3 = [number, number, number];

function Box({
  position,
  size,
  color,
  metalness = 0.18,
  roughness = 0.52,
}: {
  position: Point3;
  size: Size3;
  color: string;
  metalness?: number;
  roughness?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

function Cylinder({
  position,
  radius,
  depth,
  color,
  rotation = [Math.PI / 2, 0, 0],
  metalness = 0.4,
}: {
  position: Point3;
  radius: number;
  depth: number;
  color: string;
  rotation?: Point3;
  metalness?: number;
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow>
      <cylinderGeometry args={[radius, radius, depth, 24]} />
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.38} />
    </mesh>
  );
}

function FanBlade({ angle, radius }: { angle: number; radius: number }) {
  const geometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(0.035, 0.025);
    shape.quadraticCurveTo(radius * 0.35, radius * 0.08, radius * 0.82, radius * 0.44);
    shape.quadraticCurveTo(radius * 0.95, radius * 0.56, radius * 0.82, radius * 0.62);
    shape.quadraticCurveTo(radius * 0.42, radius * 0.47, 0.035, 0.025);
    return new ShapeGeometry(shape, 6);
  }, [radius]);

  return (
    <mesh geometry={geometry} rotation={[0, 0, angle]} position={[0, 0, 0.035]} castShadow>
      <meshStandardMaterial color="#92918c" metalness={0.34} roughness={0.42} side={2} />
    </mesh>
  );
}

function Fan({
  position,
  radius = 0.28,
  blades = 7,
  frame = '#272b2c',
  hub = '#aaa69c',
}: {
  position: Point3;
  radius?: number;
  blades?: number;
  frame?: string;
  hub?: string;
}) {
  return (
    <group position={position}>
      <Cylinder position={[0, 0, 0]} radius={radius} depth={0.07} color={frame} />
      <mesh position={[0, 0, 0.047]}>
        <torusGeometry args={[radius * 0.84, 0.018, 6, 32]} />
        <meshStandardMaterial color="#696d6a" metalness={0.58} roughness={0.36} />
      </mesh>
      <RgbRing position={[0, 0, 0.052]} radius={radius * 0.98} tube={0.022} />
      {Array.from({ length: blades }, (_, index) => (
        <FanBlade key={index} angle={(index * Math.PI * 2) / blades} radius={radius} />
      ))}
      <Cylinder position={[0, 0, 0.08]} radius={radius * 0.2} depth={0.09} color={hub} />
      <Cylinder position={[0, 0, 0.13]} radius={radius * 0.075} depth={0.015} color="#555b59" />
    </group>
  );
}

function RgbRing({ position, radius, tube }: { position: Point3; radius: number; tube: number }) {
  const material = useRef<MeshStandardMaterial>(null);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += delta;
    const hue = (elapsed.current * 0.13 + radius * 0.17) % 1;
    material.current?.color.setHSL(hue, 0.94, 0.56);
    material.current?.emissive.setHSL(hue, 0.9, 0.28);
  });
  return (
    <mesh position={position}>
      <torusGeometry args={[radius, tube, 8, 36]} />
      <meshStandardMaterial ref={material} color="#ff4055" emissive="#ff4055" emissiveIntensity={0.8} metalness={0.12} roughness={0.3} />
    </mesh>
  );
}

function RgbStrip({ position, size }: { position: Point3; size: Size3 }) {
  const material = useRef<MeshBasicMaterial>(null);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += delta;
    material.current?.color.setHSL((elapsed.current * 0.13 + position[0] * 0.07) % 1, 0.95, 0.58);
  });
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshBasicMaterial ref={material} color="#ff4055" toneMapped={false} />
    </mesh>
  );
}

function Screw({ position, color = '#c2b99f' }: { position: Point3; color?: string }) {
  return (
    <group position={position}>
      <Cylinder position={[0, 0, -0.005]} radius={0.047} depth={0.018} color="#262b29" metalness={0.62} />
      <Cylinder position={[0, 0, 0.012]} radius={0.034} depth={0.022} color={color} metalness={0.82} />
      <Box position={[0, 0, 0.026]} size={[0.043, 0.009, 0.006]} color="#292b29" metalness={0.1} />
      <Box position={[0, 0, 0.027]} size={[0.009, 0.043, 0.006]} color="#292b29" metalness={0.1} />
    </group>
  );
}

function Motherboard() {
  return (
    <group>
      <Box position={[0, 0, 0]} size={[1.75, 2.32, 0.09]} color="#294b43" metalness={0.08} roughness={0.8} />
      {/* Edge connectors and the rear I/O shield */}
      <Box position={[-0.76, 0.91, 0.065]} size={[0.18, 0.31, 0.12]} color="#aaa99c" metalness={0.62} />
      <Box position={[-0.78, 0.42, 0.065]} size={[0.16, 0.48, 0.12]} color="#777a72" metalness={0.48} />
      {[-0.84, 0.84].map((x) =>
        [-1.08, 1.08].map((y) => <Screw key={`${x}-${y}`} position={[x, y, 0.06]} />),
      )}
      {/* CPU socket with retention frame and latch */}
      <Box position={[-0.16, 0.39, 0.075]} size={[0.72, 0.72, 0.045]} color="#c5c2b4" metalness={0.66} />
      <Box position={[-0.16, 0.39, 0.105]} size={[0.55, 0.55, 0.035]} color="#252c2b" metalness={0.45} />
      <Box position={[0.22, 0.39, 0.09]} size={[0.035, 0.65, 0.035]} color="#d1c7ad" metalness={0.74} />
      <Box position={[-0.16, 0.78, 0.11]} size={[0.48, 0.035, 0.035]} color="#aaa998" metalness={0.68} />
      {/* DIMM slots */}
      {[-0.49, -0.31, -0.13, 0.05].map((x, index) => (
        <group key={x}>
          <Box position={[0.57, 0.3 + x, 0.075]} size={[0.075, 0.77, 0.085]} color={index % 2 ? '#b89054' : '#d0b46f'} metalness={0.58} />
          <Box position={[0.57, 0.3 + x, 0.12]} size={[0.025, 0.69, 0.015]} color="#252b29" metalness={0.3} />
        </group>
      ))}
      {/* VRM heatsinks, chipset heatsink and PCIe slots */}
      <Box position={[-0.65, 0.46, 0.09]} size={[0.2, 0.82, 0.18]} color="#777f7a" metalness={0.64} roughness={0.34} />
      {[-0.72, -0.64, -0.56].map((x) => (
        <Box key={x} position={[x, 0.46, 0.19]} size={[0.025, 0.69, 0.025]} color="#c0c1b5" metalness={0.72} />
      ))}
      <Box position={[-0.48, -0.62, 0.09]} size={[0.43, 0.33, 0.16]} color="#777f7a" metalness={0.6} />
      <Box position={[0.02, -0.52, 0.075]} size={[1.13, 0.085, 0.1]} color="#b8b5a6" metalness={0.5} />
      <Box position={[0.02, -0.84, 0.075]} size={[1.13, 0.07, 0.1]} color="#353b39" metalness={0.45} />
      <Box position={[-0.13, -1.02, 0.075]} size={[0.72, 0.1, 0.1]} color="#353b39" metalness={0.45} />
      {/* M.2 mount and restrained board traces */}
      <Box position={[-0.43, -0.08, 0.075]} size={[0.66, 0.13, 0.045]} color="#b2a56f" metalness={0.42} />
      {[-0.65, -0.27, 0.24, 0.43].map((x, index) => (
        <Box key={x} position={[x, index % 2 ? -0.17 : 0.02, 0.052]} size={[0.018, 0.22, 0.012]} color="#b18b51" metalness={0.42} />
      ))}
      <Box position={[0.69, -0.89, 0.08]} size={[0.25, 0.28, 0.13]} color="#c0b398" metalness={0.58} />
      {[-0.44, -0.14, 0.16, 0.46].map((y) => (
        <Box key={y} position={[0.36, y, 0.065]} size={[0.1, 0.12, 0.045]} color="#182322" metalness={0.3} />
      ))}
      {/* Fine copper traces and red-edged diagnostic accents make the board read as a populated PCB. */}
      {[-0.62, -0.36, -0.1, 0.18, 0.44].map((x, index) => (
        <Box key={x} position={[x, -0.28 + (index % 2) * 0.11, 0.056]} size={[0.014, 0.48, 0.012]} color="#b58d54" metalness={0.62} />
      ))}
      <Box position={[-0.67, -0.94, 0.14]} size={[0.33, 0.05, 0.035]} color="#a83b49" metalness={0.38} roughness={0.42} />
      {[-0.72, -0.61, -0.5].map((x) => <Box key={x} position={[x, -0.94, 0.163]} size={[0.035, 0.018, 0.012]} color="#d8c6a4" metalness={0.72} />)}
    </group>
  );
}

function Cpu() {
  return (
    <group>
      <Box position={[0, 0, -0.025]} size={[0.69, 0.69, 0.13]} color="#a49f91" metalness={0.58} roughness={0.36} />
      <Box position={[0, 0, 0.055]} size={[0.56, 0.56, 0.055]} color="#b9b6a8" metalness={0.76} roughness={0.24} />
      <Box position={[0, 0, 0.086]} size={[0.4, 0.4, 0.012]} color="#c9c6b6" metalness={0.72} roughness={0.25} />
      <Box position={[0.31, 0, 0.06]} size={[0.018, 0.48, 0.018]} color="#817d72" metalness={0.72} />
      {[-0.27, -0.09, 0.09, 0.27].map((x) => (
        <Box key={x} position={[x, -0.356, 0.005]} size={[0.035, 0.018, 0.035]} color="#c5a561" metalness={0.75} />
      ))}
    </group>
  );
}

function Ram() {
  return (
    <group>
      {[-0.2, 0.2].map((x, index) => (
        <group key={x} position={[x, 0, 0]}>
          <Box position={[0, 0, 0]} size={[0.16, 1.14, 0.1]} color="#1d2524" metalness={0.46} roughness={0.34} />
          <Box position={[0, 0.05, 0.057]} size={[0.145, 0.72, 0.025]} color={index ? '#737d78' : '#8a8172'} metalness={0.46} roughness={0.4} />
          <Box position={[0, 0.48, 0.074]} size={[0.145, 0.08, 0.025]} color={index ? '#a83b49' : '#c64a52'} metalness={0.42} roughness={0.35} />
          <RgbStrip position={[0, 0.49, 0.093]} size={[0.13, 0.035, 0.015]} />
          <Box position={[0, -0.48, 0.074]} size={[0.145, 0.07, 0.025]} color="#b7a77e" metalness={0.58} roughness={0.33} />
          {[-0.24, -0.08, 0.08, 0.24].map((y) => (
            <Box key={y} position={[0, y + 0.05, 0.075]} size={[0.1, 0.09, 0.018]} color="#252c2a" metalness={0.36} />
          ))}
          <Box position={[0, -0.59, 0.005]} size={[0.16, 0.08, 0.08]} color="#c6a45c" metalness={0.72} />
        </group>
      ))}
    </group>
  );
}

function Gpu() {
  return (
    <group>
      <Box position={[0, 0, 0]} size={[2.18, 0.57, 0.64]} color="#252a2a" metalness={0.48} roughness={0.34} />
      <Box position={[0, 0.3, 0]} size={[2.04, 0.045, 0.56]} color="#424845" metalness={0.55} />
      <RgbStrip position={[0, 0.332, 0.26]} size={[1.72, 0.035, 0.025]} />
      <Box position={[0, -0.31, 0]} size={[1.72, 0.055, 0.12]} color="#c3a45b" metalness={0.7} />
      <Box position={[-1.11, 0, 0]} size={[0.09, 0.61, 0.7]} color="#aaa99e" metalness={0.76} />
      <Box position={[-1.12, 0.19, 0.37]} size={[0.08, 0.09, 0.06]} color="#242827" metalness={0.35} />
      {[-0.62, 0, 0.62].map((x, index) => (
        <group key={x}>
          <Box position={[x, 0, 0.326]} size={[0.52, 0.52, 0.025]} color="#333a38" metalness={0.42} />
          <Fan position={[x, 0, 0.35]} radius={0.22} blades={7} hub={index === 1 ? '#c4a85e' : '#96968e'} />
        </group>
      ))}
      {[-0.9, -0.82, 0.82, 0.9].map((x) => <Box key={x} position={[x, 0, 0.34]} size={[0.018, 0.42, 0.018]} color="#d5c7ac" metalness={0.58} />)}
      <Box position={[0.53, 0.15, -0.34]} size={[0.78, 0.15, 0.12]} color="#454b47" metalness={0.56} />
      <Box position={[0.85, 0.15, -0.35]} size={[0.18, 0.2, 0.13]} color="#97968d" metalness={0.72} />
    </group>
  );
}

function Ssd() {
  return (
    <group>
      <Box position={[0, 0, 0]} size={[1.18, 0.27, 0.055]} color="#1f2927" metalness={0.34} />
      <Box position={[-0.31, 0, 0.036]} size={[0.29, 0.18, 0.025]} color="#767c73" metalness={0.45} />
      <Box position={[0.11, 0, 0.036]} size={[0.28, 0.18, 0.025]} color="#535c57" metalness={0.38} />
      <Box position={[0.48, 0, 0.036]} size={[0.2, 0.18, 0.025]} color="#777a70" metalness={0.45} />
      <Box position={[0.68, 0, 0.012]} size={[0.14, 0.17, 0.04]} color="#c6a65f" metalness={0.75} />
      <Screw position={[-0.54, 0, 0.04]} color="#b5ad9a" />
    </group>
  );
}

function PowerSupply() {
  return (
    <group>
      <Box position={[0, 0, 0]} size={[1.4, 0.76, 0.88]} color="#303535" metalness={0.46} roughness={0.4} />
      <Box position={[0, 0, 0.45]} size={[0.72, 0.72, 0.045]} color="#252a29" metalness={0.4} />
      <Fan position={[0, 0, 0.49]} radius={0.28} blades={9} frame="#363c39" hub="#a5a293" />
      {[-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3].map((x) => (
        <Box key={x} position={[x, 0, 0.515]} size={[0.012, 0.56, 0.014]} color="#727872" metalness={0.5} />
      ))}
      <Box position={[-0.57, 0, -0.02]} size={[0.1, 0.57, 0.61]} color="#a9a79a" metalness={0.68} />
      {[-0.18, 0, 0.18].map((y) => (
        <Box key={y} position={[-0.63, y, 0.31]} size={[0.04, 0.07, 0.07]} color="#343a38" metalness={0.4} />
      ))}
      {/* Modular cable bundle */}
      {[-0.25, -0.08, 0.09, 0.26].map((x, index) => (
        <mesh key={x} position={[0.56, -0.24 + index * 0.055, 0.44]} rotation={[0.15, 0, -0.16 + index * 0.09]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.78, 8]} />
          <meshStandardMaterial color={index % 2 ? '#d2c9b2' : '#161b1a'} roughness={0.72} />
        </mesh>
      ))}
    </group>
  );
}

function Cooler() {
  return (
    <group>
      {/* Tower heatsink with stacked fins and heat pipes */}
      <Box position={[0, 0, -0.12]} size={[0.68, 0.93, 0.49]} color="#747a75" metalness={0.65} roughness={0.33} />
      {[-0.39, -0.29, -0.19, -0.09, 0.01, 0.11, 0.21, 0.31, 0.41].map((y) => (
        <Box key={y} position={[0, y, 0.14]} size={[0.72, 0.025, 0.47]} color="#c1c1b6" metalness={0.72} roughness={0.3} />
      ))}
      {[-0.2, 0, 0.2].map((x) => (
        <Cylinder key={x} position={[x, 0, 0.23]} radius={0.035} depth={0.72} color="#c1a768" rotation={[0, 0, 0]} metalness={0.72} />
      ))}
      <Fan position={[0, 0, 0.39]} radius={0.32} blades={7} frame="#2b302f" hub="#b4a77f" />
      <Box position={[0, -0.51, -0.08]} size={[0.62, 0.06, 0.36]} color="#a9a89d" metalness={0.72} />
    </group>
  );
}

function Case() {
  return (
    <group>
      {/* Open-sided mid tower, with a visible frame and smoked glass side */}
      <Box position={[-0.61, 0, 0]} size={[0.09, 1.86, 1.14]} color="#303636" metalness={0.58} />
      <Box position={[0.61, 0, 0]} size={[0.09, 1.86, 1.14]} color="#303636" metalness={0.58} />
      <Box position={[0, 0.89, 0]} size={[1.3, 0.09, 1.14]} color="#303636" metalness={0.58} />
      <Box position={[0, -0.89, 0]} size={[1.3, 0.09, 1.14]} color="#303636" metalness={0.58} />
      <Box position={[0, 0, -0.52]} size={[1.28, 1.72, 0.08]} color="#464d49" metalness={0.46} />
      <Box position={[0, -0.65, 0.03]} size={[1.16, 0.34, 0.94]} color="#343a37" metalness={0.5} />
      <Box position={[0, 0, 0.575]} size={[1.12, 1.63, 0.025]} color="#59605c" metalness={0.38} roughness={0.28} />
      {/* Front fascia and intake fans */}
      <Box position={[0, 0, 0.6]} size={[0.42, 1.69, 0.09]} color="#333a37" metalness={0.56} />
      {[-0.5, 0, 0.5].map((y) => (
        <Box key={y} position={[0, y, 0.653]} size={[0.018, 0.28, 0.012]} color="#858981" metalness={0.42} />
      ))}
      {[-0.54, 0.05].map((y) => (
        <group key={y} position={[0.15, y, 0.665]} rotation={[0, 0, Math.PI / 2]}>
          <Fan position={[0, 0, 0]} radius={0.22} blades={7} frame="#252b29" hub="#a79b7b" />
        </group>
      ))}
      {/* Rear vent, top mesh panel and feet */}
      <Box position={[-0.55, 0.25, -0.11]} size={[0.035, 0.54, 0.65]} color="#272d2b" metalness={0.42} />
      <Box position={[0, 0.94, 0]} size={[0.86, 0.025, 0.86]} color="#68706a" metalness={0.48} />
      {/* Slotted top exhaust and a narrow red front spine echo the shop's enamel finish. */}
      {[-0.34, -0.22, -0.1, 0.02, 0.14, 0.26, 0.38].map((x) => (
        <Box key={x} position={[x, 0.958, -0.02]} size={[0.035, 0.012, 0.64]} color="#303735" metalness={0.36} />
      ))}
      <RgbStrip position={[0.44, 0.02, 0.68]} size={[0.055, 1.72, 0.035]} />
      <Box position={[0.49, -0.77, 0.64]} size={[0.12, 0.035, 0.035]} color="#d8c8b5" metalness={0.7} />
      <Box position={[0.49, -0.68, 0.64]} size={[0.12, 0.035, 0.035]} color="#d8c8b5" metalness={0.7} />
      {[-0.48, 0.48].map((x) =>
        [-0.4, 0.4].map((z) => <Box key={`${x}-${z}`} position={[x, -0.97, z]} size={[0.22, 0.08, 0.22]} color="#262c2a" metalness={0.36} />),
      )}
      <Box position={[0.48, 0.76, 0.6]} size={[0.16, 0.045, 0.025]} color="#bab39f" metalness={0.58} />
      <Cylinder position={[0.49, 0.67, 0.62]} radius={0.025} depth={0.025} color="#b7a45e" />
    </group>
  );
}

function normalizeCategory(category: string) {
  const value = category.toLowerCase();
  if (value.includes('motherboard')) return 'Motherboard';
  if (value.includes('power') || value.includes('psu')) return 'Power supply';
  if (value.includes('cool')) return 'Cooler';
  if (value.includes('case')) return 'Case';
  if (value.includes('cpu') || value.includes('processor')) return 'CPU';
  if (value.includes('ram') || value.includes('memory')) return 'RAM';
  if (value.includes('gpu') || value.includes('graphics')) return 'GPU';
  if (value.includes('ssd') || value.includes('storage')) return 'SSD';
  return category;
}

/** A self-contained, detailed 3D model for a PC component category. */
export function RealisticPcPart({ category }: { category: string }) {
  const kind = normalizeCategory(category);

  return (
    <group name={`pc-part-${kind.toLowerCase().replaceAll(' ', '-')}`}>
      {kind === 'Motherboard' && <Motherboard />}
      {kind === 'CPU' && <Cpu />}
      {kind === 'RAM' && <Ram />}
      {kind === 'GPU' && <Gpu />}
      {kind === 'SSD' && <Ssd />}
      {kind === 'Power supply' && <PowerSupply />}
      {kind === 'Cooler' && <Cooler />}
      {kind === 'Case' && <Case />}
    </group>
  );
}
