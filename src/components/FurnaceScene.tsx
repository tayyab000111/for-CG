import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls } from '@react-three/drei';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { ZoneId } from '../engineering/processModel';
import { zoneLabels } from '../engineering/processModel';

type Props = {
  temperatures: Record<ZoneId, number>;
  selectedZone: ZoneId;
  onSelectZone: (zone: ZoneId) => void;
  flowRunning: boolean;
};

type Layer = 'crown' | 'burners' | 'steel' | 'glass' | 'labels';

function temperatureColor(temp: number) {
  const t = THREE.MathUtils.clamp((temp - 1050) / 500, 0, 1);
  return new THREE.Color().setHSL(0.09 - t * 0.075, 0.72, 0.57);
}

function FlowParticles({ running }: { running: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!group.current) return;
    group.current.visible = running;
    const t = clock.getElapsedTime();
    group.current.children.forEach((child, index) => {
      child.position.x = -3.05 + ((t * 0.48 + index * 1.1) % 7.7);
    });
  });
  return <group ref={group}>
    {[-1.05, 0, 1.05].flatMap((z, branch) => [0, 1].map((n) => <mesh key={`${branch}-${n}`} position={[-2.9 + n * 1.2, -0.2, z]}>
      <sphereGeometry args={[0.065, 12, 12]} /><meshStandardMaterial color="#ce8240" emissive="#a95420" emissiveIntensity={0.35} />
    </mesh>))}
  </group>;
}

function Model({ temperatures, selectedZone, onSelectZone, flowRunning, layers }: Props & { layers: Record<Layer, boolean> }) {
  const glass = useMemo(() => ({
    melter: temperatureColor(temperatures.melter),
    throat: temperatureColor(temperatures.refiner),
    forehearth: temperatureColor(temperatures.forehearth),
  }), [temperatures]);
  const bodyColor = (zone: ZoneId) => selectedZone === zone ? '#fff6e8' : '#f7f9fa';
  const outlineColor = (zone: ZoneId) => selectedZone === zone ? '#b47940' : '#60717d';
  const edges = (w: number, h: number, d: number, zone: ZoneId) => <lineSegments>
    <edgesGeometry args={[new THREE.BoxGeometry(w, h, d)]} /><lineBasicMaterial color={outlineColor(zone)} />
  </lineSegments>;
  const glassBed = (w: number, d: number, color: THREE.Color) => <mesh position={[0, -0.22, 0]} visible={layers.glass}>
    <boxGeometry args={[w, 0.28, d]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.1} transparent opacity={0.78} roughness={0.4} />
  </mesh>;
  const burner = (position: [number, number, number]) => <group position={position} visible={layers.burners}>
    <mesh><cylinderGeometry args={[0.055, 0.07, 0.34, 12]} /><meshStandardMaterial color="#65737c" metalness={0.45} /></mesh>
    <mesh position={[0, -0.22, 0]}><sphereGeometry args={[0.075, 10, 10]} /><meshStandardMaterial color="#d88743" emissive="#b95f26" emissiveIntensity={0.4} /></mesh>
  </group>;
  return <group>
    {/* Main melting tank */}
    <group position={[-3.55, 0, 0]} onClick={() => onSelectZone('melter')}>
      <mesh position={[0, 0.05, 0]}><boxGeometry args={[2.65, 1.55, 2.7]} /><meshStandardMaterial color={bodyColor('melter')} transparent opacity={0.42} roughness={0.8} />{edges(2.65, 1.55, 2.7, 'melter')}</mesh>
      {glassBed(2.42, 2.45, glass.melter)}
      {layers.crown && <mesh position={[0, 0.93, 0]}><boxGeometry args={[2.7, 0.12, 2.75]} /><meshStandardMaterial color="#e5e9eb" transparent opacity={0.7} />{edges(2.7, 0.12, 2.75, 'melter')}</mesh>}
      {[-0.78, 0, 0.78].map((z) => burner([0, 1.1, z]))}
      {layers.labels && <Html position={[0, -1.13, 0]} center distanceFactor={10}><button className={`zone-label ${selectedZone === 'melter' ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); onSelectZone('melter'); }}>Melter · {temperatures.melter.toFixed(0)}°C</button></Html>}
    </group>
    {/* Throat to the distributor */}
    <group onClick={() => onSelectZone('refiner')}>
      <mesh position={[-1.75, -0.05, 0]}><boxGeometry args={[1.05, 0.58, 0.72]} /><meshStandardMaterial color={bodyColor('refiner')} transparent opacity={0.45} />{edges(1.05, 0.58, 0.72, 'refiner')}</mesh>
      {layers.glass && <mesh position={[-1.75, -0.22, 0]}><boxGeometry args={[0.98, 0.24, 0.62]} /><meshStandardMaterial color={glass.throat} emissive={glass.throat} emissiveIntensity={0.1} transparent opacity={0.8} /></mesh>}
      <mesh position={[-0.83, -0.05, 0]}><boxGeometry args={[0.9, 0.55, 3.45]} /><meshStandardMaterial color={bodyColor('refiner')} transparent opacity={0.38} />{edges(0.9, 0.55, 3.45, 'refiner')}</mesh>
      {layers.glass && <mesh position={[-0.83, -0.22, 0]}><boxGeometry args={[0.82, 0.22, 3.32]} /><meshStandardMaterial color={glass.throat} emissive={glass.throat} emissiveIntensity={0.1} transparent opacity={0.78} /></mesh>}
      {layers.labels && <Html position={[-1.15, -0.76, 0]} center distanceFactor={10}><button className={`zone-label ${selectedZone === 'refiner' ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); onSelectZone('refiner'); }}>Throat + distributor · {temperatures.refiner.toFixed(0)}°C</button></Html>}
    </group>
    {/* Three parallel forehearth branches */}
    {[-1.12, 0, 1.12].map((z, index) => <group key={index} position={[0, 0, z]} onClick={() => onSelectZone('forehearth')}>
      <mesh position={[1.65, 0.02, 0]}><boxGeometry args={[4.25, 1.02, 0.78]} /><meshStandardMaterial color={bodyColor('forehearth')} transparent opacity={0.42} roughness={0.8} />{edges(4.25, 1.02, 0.78, 'forehearth')}</mesh>
      {glassBed(4.05, 0.64, glass.forehearth)}
      {layers.crown && <mesh position={[1.65, 0.58, 0]}><boxGeometry args={[4.28, 0.1, 0.8]} /><meshStandardMaterial color="#e5e9eb" transparent opacity={0.64} />{edges(4.28, 0.1, 0.8, 'forehearth')}</mesh>}
      {[0.25, 1.55, 2.85].map((x) => burner([x, 0.78, 0]))}
      {layers.labels && <Html position={[1.6, -0.79, 0.18]} center distanceFactor={10}><button className={`zone-label ${selectedZone === 'forehearth' ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); onSelectZone('forehearth'); }}>Line {String.fromCharCode(65 + index)} · {temperatures.forehearth.toFixed(0)}°C</button></Html>}
    </group>)}
    {layers.steel && <group>
      {[-4.85, -2.25, 0.1, 4.05].map((x) => <mesh key={x} position={[x, -0.82, 0]}><boxGeometry args={[0.08, 0.72, 4.15]} /><meshStandardMaterial color="#aab4ba" metalness={0.5} roughness={0.4} /></mesh>)}
      <mesh position={[0, -1.18, 0]}><boxGeometry args={[9.8, 0.08, 4.25]} /><meshStandardMaterial color="#e8ecee" /></mesh>
    </group>}
    <FlowParticles running={flowRunning} />
  </group>;
}

const layerNames: Array<[Layer, string]> = [['crown', 'Crown'], ['burners', 'Burners'], ['steel', 'Steel'], ['glass', 'Glass flow'], ['labels', 'Labels']];

export default function FurnaceScene(props: Props) {
  const [layers, setLayers] = useState<Record<Layer, boolean>>({ crown: true, burners: true, steel: true, glass: true, labels: true });
  const controls = useRef<any>(null);
  return <div className="scene" style={{ position: 'relative', overflow: 'hidden' }}>
    <Canvas camera={{ position: [4.8, 6.2, 8.8], fov: 32 }} dpr={[1, 1.5]}>
      <color attach="background" args={['#ffffff']} /><ambientLight intensity={1.55} />
      <directionalLight position={[5, 8, 6]} intensity={2.1} /><directionalLight position={[-5, 3, -4]} intensity={0.7} />
      <Model {...props} layers={layers} />
      <ContactShadows position={[0, -1.24, 0]} opacity={0.14} scale={13} blur={2} />
      <OrbitControls ref={controls} makeDefault minDistance={7} maxDistance={18} maxPolarAngle={Math.PI / 2.02} />
    </Canvas>
    <div aria-label="3D model layers" style={{ position: 'absolute', top: 9, left: 9, display: 'flex', flexWrap: 'wrap', gap: 5, maxWidth: '70%' }}>
      {layerNames.map(([key, label]) => <button key={key} aria-pressed={layers[key]} onClick={() => setLayers((current) => ({ ...current, [key]: !current[key] }))} style={{ border: '1px solid #e2e7ea', borderRadius: 5, padding: '4px 7px', background: layers[key] ? '#fff' : '#f2f4f5', color: '#65737e', fontSize: 9 }}>{layers[key] ? '✓ ' : ''}{label}</button>)}
    </div>
    <button onClick={() => controls.current?.reset()} style={{ position: 'absolute', top: 9, right: 9, border: '1px solid #e2e7ea', borderRadius: 5, padding: '4px 8px', background: '#fff', color: '#65737e', fontSize: 9 }}>Reset view</button>
    <span className="scene-help">Drag to orbit · Scroll to zoom · Select a zone</span>
    <span className="scene-note">Schematic topology · not CFD · branch values share the forehearth scenario input</span>
  </div>;
}
