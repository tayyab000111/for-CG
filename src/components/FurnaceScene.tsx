import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ZoneId } from '../engineering/processModel';
import { zoneLabels } from '../engineering/processModel';

type Props = {
  temperatures: Record<ZoneId, number>;
  selectedZone: ZoneId;
  onSelectZone: (zone: ZoneId) => void;
  flowRunning: boolean;
};

const zones: { id: ZoneId; x: number; width: number }[] = [
  { id: 'melter', x: -2.35, width: 2.05 },
  { id: 'refiner', x: 0, width: 2.05 },
  { id: 'forehearth', x: 2.35, width: 2.05 },
];

function temperatureColor(temp: number) {
  const t = THREE.MathUtils.clamp((temp - 1050) / 500, 0, 1);
  return new THREE.Color().setHSL(0.09 - t * 0.075, 0.82, 0.56);
}

function FlowParticles({ running }: { running: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.visible = running;
    const t = clock.getElapsedTime();
    group.current.children.forEach((child, index) => {
      child.position.x = -3.05 + ((t * 0.48 + index * 1.25) % 6.1);
    });
  });
  return (
    <group ref={group}>
      {[0, 1, 2, 3, 4].map((n) => (
        <mesh key={n} position={[-3 + n, -0.12, 0.05]}>
          <sphereGeometry args={[0.075, 12, 12]} />
          <meshStandardMaterial color="#d58a32" emissive="#b75b19" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function FurnaceModel({ temperatures, selectedZone, onSelectZone, flowRunning }: Props) {
  const floorMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f2f4f5' }), []);
  return (
    <group>
      {zones.map((zone) => {
        const selected = selectedZone === zone.id;
        const hotColor = temperatureColor(temperatures[zone.id]);
        return (
          <group key={zone.id} position={[zone.x, 0, 0]} onClick={() => onSelectZone(zone.id)}>
            {/* Chamber body: pale technical surfaces with dark ink edges. */}
            <mesh position={[0, 0.25, 0]}>
              <boxGeometry args={[zone.width, 1.55, 1.5]} />
              <meshStandardMaterial color={selected ? '#fff8ec' : '#f9fafb'} roughness={0.82} />
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(zone.width, 1.55, 1.5)]} />
                <lineBasicMaterial color={selected ? '#a66a32' : '#53616c'} linewidth={1} />
              </lineSegments>
            </mesh>
            {/* Glass bath / hot interior is a visual cue only, not a temperature field. */}
            <mesh position={[0, -0.22, 0.02]}>
              <boxGeometry args={[zone.width - 0.18, 0.36, 1.27]} />
              <meshStandardMaterial color={hotColor} emissive={hotColor} emissiveIntensity={0.12} transparent opacity={0.76} />
            </mesh>
            {[ -0.55, 0, 0.55 ].map((x) => (
              <group key={x} position={[x, 1.12, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.055, 0.055, 0.36, 12]} />
                  <meshStandardMaterial color="#475569" metalness={0.25} />
                </mesh>
                <mesh position={[0, -0.22, 0]}>
                  <sphereGeometry args={[0.07, 10, 10]} />
                  <meshStandardMaterial color="#b9783f" />
                </mesh>
              </group>
            ))}
            <Html position={[0, -1.12, 0.1]} center distanceFactor={9}>
              <button className={`zone-label ${selected ? 'active' : ''}`} onClick={(event) => { event.stopPropagation(); onSelectZone(zone.id); }}>
                {zoneLabels[zone.id]} · {temperatures[zone.id].toFixed(0)}°C
              </button>
            </Html>
          </group>
        );
      })}
      <mesh position={[0, -0.62, 0]} material={floorMaterial}>
        <boxGeometry args={[7.3, 0.12, 1.85]} />
      </mesh>
      <FlowParticles running={flowRunning} />
    </group>
  );
}

export default function FurnaceScene(props: Props) {
  return (
    <div className="scene">
      <Canvas camera={{ position: [7.4, 5.2, 8.5], fov: 36 }} dpr={[1, 1.5]}>
        <color attach="background" args={['#ffffff']} />
        <ambientLight intensity={1.5} />
        <directionalLight position={[5, 8, 6]} intensity={2.1} />
        <directionalLight position={[-5, 3, -4]} intensity={0.7} />
        <FurnaceModel {...props} />
        <ContactShadows position={[0, -0.72, 0]} opacity={0.16} scale={12} blur={2} />
        <OrbitControls makeDefault minDistance={7} maxDistance={15} maxPolarAngle={Math.PI / 2.05} />
      </Canvas>
      <span className="scene-help">Drag to orbit · Scroll to zoom · Select a chamber</span>
      <span className="scene-note">Technical illustration · not CFD · bath colour is schematic</span>
    </div>
  );
}
