import { useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type * as THREE from 'three';
import type { SceneComponentInstance } from '@/types';

interface HardwareMeshProps {
  component: SceneComponentInstance;
  isSelected: boolean;
  simRunning: boolean;
  simSpeed: number;
  onSelect: (instanceId: string) => void;
  groupRef?: (el: THREE.Group | null) => void;
}

export function HardwareMesh({
  component,
  isSelected,
  simRunning,
  simSpeed,
  onSelect,
  groupRef,
}: HardwareMeshProps) {
  const animatedPartRef = useRef<THREE.Group>(null);
  const ledMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * simSpeed;

    if (animatedPartRef.current) {
      if (simRunning) {
        if (component.geometry === 'servo') {
          animatedPartRef.current.rotation.y = Math.sin(t * 2.2) * 0.65;
        } else if (component.geometry === 'dc_motor' || component.geometry === 'gear') {
          animatedPartRef.current.rotation.z += 0.08 * simSpeed;
        } else if (component.geometry === 'arm_link') {
          animatedPartRef.current.rotation.z = Math.sin(t * 1.4) * 0.08;
        }
      } else {
        if (component.geometry === 'servo' || component.geometry === 'arm_link') {
          animatedPartRef.current.rotation.y = 0;
          animatedPartRef.current.rotation.z = 0;
        }
      }
    }

    if (ledMatRef.current) {
      if (simRunning) {
        ledMatRef.current.emissiveIntensity = 1.1 + Math.sin(t * 6) * 0.6;
      } else {
        ledMatRef.current.emissiveIntensity = 0.35;
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(component.instanceId);
  };

  const renderGeometry = () => {
    switch (component.geometry) {
      case 'baseplate':
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.4, 0.14, 3.4]} />
              <meshStandardMaterial color={component.color} metalness={0.45} roughness={0.6} />
            </mesh>
            {/* Corner mounting bosses */}
            {[
              [-1.45, 0.08, -1.45],
              [1.45, 0.08, -1.45],
              [-1.45, 0.08, 1.45],
              [1.45, 0.08, 1.45],
            ].map(([x, y, z], idx) => (
              <mesh key={idx} position={[x, y, z]} castShadow>
                <cylinderGeometry args={[0.08, 0.08, 0.04, 16]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
              </mesh>
            ))}
          </group>
        );

      case 'microcontroller':
        return (
          <group>
            {/* PCB */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.78, 0.06, 0.44]} />
              <meshStandardMaterial color={component.color} roughness={0.5} metalness={0.2} />
            </mesh>
            {/* Main SoC chip */}
            <mesh position={[0.04, 0.05, 0]} castShadow>
              <boxGeometry args={[0.24, 0.04, 0.24]} />
              <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.4} />
            </mesh>
            {/* USB-C Port */}
            <mesh position={[-0.36, 0.05, 0]} castShadow>
              <boxGeometry args={[0.12, 0.05, 0.16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            {/* Pin header rows */}
            <mesh position={[0.04, 0.045, 0.18]}>
              <boxGeometry args={[0.56, 0.04, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} />
            </mesh>
            <mesh position={[0.04, 0.045, -0.18]}>
              <boxGeometry args={[0.56, 0.04, 0.04]} />
              <meshStandardMaterial color="#0f172a" roughness={0.6} />
            </mesh>
            {/* Onboard status LED */}
            <mesh position={[0.28, 0.045, 0.08]}>
              <boxGeometry args={[0.04, 0.025, 0.03]} />
              <meshStandardMaterial
                ref={ledMatRef}
                color="#22d3ee"
                emissive="#22d3ee"
                emissiveIntensity={0.4}
              />
            </mesh>
          </group>
        );

      case 'servo':
        return (
          <group>
            {/* Servo main body */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.42, 0.44, 0.24]} />
              <meshStandardMaterial color={component.color} roughness={0.45} metalness={0.25} />
            </mesh>
            {/* Mounting flanges */}
            <mesh position={[0, 0.11, 0]} castShadow>
              <boxGeometry args={[0.56, 0.04, 0.24]} />
              <meshStandardMaterial color="#334155" roughness={0.5} />
            </mesh>
            {/* Rotating spline & horn */}
            <group ref={animatedPartRef} position={[0.08, 0.24, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.08, 0.08, 0.08, 20]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.7} roughness={0.25} />
              </mesh>
              <mesh position={[0.1, 0.03, 0]} castShadow>
                <boxGeometry args={[0.26, 0.03, 0.08]} />
                <meshStandardMaterial color="#22d3ee" roughness={0.35} metalness={0.3} />
              </mesh>
            </group>
          </group>
        );

      case 'dc_motor':
        return (
          <group>
            {/* Motor cylinder */}
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
              <cylinderGeometry args={[0.16, 0.16, 0.48, 24]} />
              <meshStandardMaterial color={component.color} metalness={0.7} roughness={0.3} />
            </mesh>
            {/* Rotating shaft + wheel hub */}
            <group ref={animatedPartRef} position={[0.32, 0, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.035, 0.035, 0.18, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
              </mesh>
              <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.26, 0.26, 0.12, 24]} />
                <meshStandardMaterial color="#0f172a" roughness={0.85} />
              </mesh>
              <mesh position={[0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.14, 0.14, 0.13, 12]} />
                <meshStandardMaterial color="#22d3ee" metalness={0.4} roughness={0.4} />
              </mesh>
            </group>
          </group>
        );

      case 'led':
        return (
          <group>
            {/* Leads */}
            <mesh position={[-0.03, -0.08, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.18, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            <mesh position={[0.03, -0.08, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.18, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.2} />
            </mesh>
            {/* Collar */}
            <mesh position={[0, 0.02, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.09, 0.04, 18]} />
              <meshStandardMaterial color={component.color} transparent opacity={0.85} />
            </mesh>
            {/* Glowing dome */}
            <mesh position={[0, 0.09, 0]} castShadow>
              <cylinderGeometry args={[0.072, 0.072, 0.12, 18]} />
              <meshStandardMaterial
                ref={ledMatRef}
                color={component.color}
                emissive={component.color}
                emissiveIntensity={0.4}
                roughness={0.2}
                transparent
                opacity={0.92}
              />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <sphereGeometry args={[0.072, 18, 12]} />
              <meshStandardMaterial
                color={component.color}
                emissive={component.color}
                emissiveIntensity={simRunning ? 1.3 : 0.35}
                roughness={0.15}
                transparent
                opacity={0.9}
              />
            </mesh>
          </group>
        );

      case 'resistor':
        return (
          <group>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.055, 0.055, 0.24, 16]} />
              <meshStandardMaterial color={component.color} roughness={0.55} />
            </mesh>
            {/* Color bands */}
            {[-0.06, -0.015, 0.03, 0.075].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.058, 0.058, 0.02, 16]} />
                <meshStandardMaterial
                  color={['#ef4444', '#ef4444', '#a16207', '#eab308'][idx]}
                />
              </mesh>
            ))}
            {/* Axial wire */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.012, 0.012, 0.48, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        );

      case 'capacitor':
        return (
          <group>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.26, 20]} />
              <meshStandardMaterial color={component.color} roughness={0.4} metalness={0.3} />
            </mesh>
            <mesh position={[0, 0.132, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.01, 20]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[-0.04, -0.16, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
            </mesh>
            <mesh position={[0.04, -0.16, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 0.12, 8]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
            </mesh>
          </group>
        );

      case 'sensor_ultrasonic':
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.56, 0.24, 0.06]} />
              <meshStandardMaterial color={component.color} roughness={0.45} />
            </mesh>
            {[-0.14, 0.14].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <cylinderGeometry args={[0.095, 0.095, 0.12, 20]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.25} />
              </mesh>
            ))}
          </group>
        );

      case 'sensor_env':
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.26, 0.16, 0.1]} />
              <meshStandardMaterial color={component.color} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.02, 0.055]}>
              <boxGeometry args={[0.16, 0.08, 0.01]} />
              <meshStandardMaterial color="#334155" roughness={0.7} />
            </mesh>
          </group>
        );

      case 'battery':
        return (
          <group>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.92, 0.26, 0.42]} />
              <meshStandardMaterial color={component.color} roughness={0.5} metalness={0.15} />
            </mesh>
            <mesh position={[0, 0.135, 0]}>
              <boxGeometry args={[0.62, 0.01, 0.28]} />
              <meshStandardMaterial color="#06b6d4" roughness={0.4} />
            </mesh>
            <mesh position={[0.48, 0.05, 0.06]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 0.14, 10]} />
              <meshStandardMaterial color="#ef4444" />
            </mesh>
            <mesh position={[0.48, 0.05, -0.06]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.022, 0.14, 10]} />
              <meshStandardMaterial color="#0f172a" />
            </mesh>
          </group>
        );

      case 'bracket':
        return (
          <group>
            <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.52, 0.06, 0.32]} />
              <meshStandardMaterial color={component.color} metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[-0.23, 0.06, 0]} castShadow>
              <boxGeometry args={[0.06, 0.38, 0.32]} />
              <meshStandardMaterial color={component.color} metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[0.23, 0.06, 0]} castShadow>
              <boxGeometry args={[0.06, 0.38, 0.32]} />
              <meshStandardMaterial color={component.color} metalness={0.7} roughness={0.35} />
            </mesh>
          </group>
        );

      case 'arm_link':
        return (
          <group ref={animatedPartRef}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.2, 1.08, 0.12]} />
              <meshStandardMaterial color={component.color} metalness={0.72} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.11, 0.14, 18]} />
              <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.25} />
            </mesh>
            <mesh position={[0, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.11, 0.14, 18]} />
              <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        );

      case 'gear':
        return (
          <group ref={animatedPartRef}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.26, 0.26, 0.09, 24]} />
              <meshStandardMaterial color={component.color} metalness={0.5} roughness={0.4} />
            </mesh>
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i / 12) * Math.PI * 2;
              return (
                <mesh
                  key={i}
                  position={[Math.cos(angle) * 0.27, Math.sin(angle) * 0.27, 0]}
                  rotation={[0, 0, angle]}
                >
                  <boxGeometry args={[0.08, 0.05, 0.085]} />
                  <meshStandardMaterial color={component.color} metalness={0.5} roughness={0.4} />
                </mesh>
              );
            })}
          </group>
        );

      case 'beam':
        return (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.22, 1.8, 0.22]} />
            <meshStandardMaterial color={component.color} metalness={0.75} roughness={0.3} />
          </mesh>
        );

      case 'cylinder':
        return (
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.22, 0.72, 24]} />
            <meshStandardMaterial color={component.color} metalness={0.65} roughness={0.3} />
          </mesh>
        );

      case 'sphere':
        return (
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[0.26, 24, 24]} />
            <meshStandardMaterial color={component.color} metalness={0.35} roughness={0.35} />
          </mesh>
        );

      case 'cube':
      default:
        return (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.45, 0.45, 0.45]} />
            <meshStandardMaterial color={component.color} metalness={0.3} roughness={0.45} />
          </mesh>
        );
    }
  };

  return (
    <group
      ref={groupRef}
      name={component.instanceId}
      position={component.position}
      rotation={component.rotation}
      scale={component.scale}
      onClick={handleClick}
    >
      {renderGeometry()}

      {/* Selection indicator ring */}
      {isSelected && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
          <ringGeometry args={[0.38, 0.44, 32]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.85} />
        </mesh>
      )}
    </group>
  );
}
