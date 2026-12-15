import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Grid,
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
  TransformControls,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type * as THREE from 'three';
import { useProjectStore } from '@/stores/useProjectStore';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { useSimulationStore } from '@/stores/useSimulationStore';
import { roundToStep } from '@/utils/format';
import { HardwareMesh } from './HardwareMesh';

function SceneContent() {
  const activeProject = useProjectStore((s) =>
    s.projects.find((p) => p.id === s.activeProjectId) ?? s.projects[0]
  );
  const settings = useProjectStore((s) => s.settings);
  const updateSceneComponent = useProjectStore((s) => s.updateSceneComponent);

  const selectedInstanceId = useWorkspaceStore((s) => s.selectedInstanceId);
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);
  const transformMode = useWorkspaceStore((s) => s.transformMode);
  const viewMode = useWorkspaceStore((s) => s.viewMode);
  const cameraResetTick = useWorkspaceStore((s) => s.cameraResetTick);
  const isTransforming = useWorkspaceStore((s) => s.isTransforming);
  const setIsTransforming = useWorkspaceStore((s) => s.setIsTransforming);

  const simStatus = useSimulationStore((s) => s.status);
  const simSpeed = useSimulationStore((s) => s.speed);
  const stepSimulation = useSimulationStore((s) => s.stepSimulation);

  const orbitRef = useRef<OrbitControlsImpl | null>(null);
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});
  const [selectedGroup, setSelectedGroup] = useState<THREE.Group | null>(null);

  const { camera } = useThree();

  // Keep selectedGroup synced with selectedInstanceId
  useEffect(() => {
    if (!selectedInstanceId) {
      setSelectedGroup(null);
      return;
    }
    const found = groupRefs.current[selectedInstanceId] ?? null;
    setSelectedGroup(found);
  }, [selectedInstanceId, activeProject?.components]);

  // Reset camera when requested or when switching 3D / 2D view
  useEffect(() => {
    if (viewMode === '3d') {
      camera.position.set(4.2, 3.1, 4.4);
      camera.up.set(0, 1, 0);
    } else {
      camera.position.set(0, 8.5, 0.001);
      camera.up.set(0, 1, 0);
    }
    camera.lookAt(0, 0.5, 0);
    if (orbitRef.current) {
      orbitRef.current.target.set(0, 0.5, 0);
      orbitRef.current.update();
    }
  }, [cameraResetTick, viewMode, camera]);

  // Simulation time step loop
  useFrame((_, delta) => {
    if (simStatus === 'running') {
      stepSimulation(Math.min(delta, 0.05), activeProject);
    }
  });

  const commitTransform = () => {
    if (!selectedInstanceId) return;
    const obj = groupRefs.current[selectedInstanceId];
    if (!obj) return;

    const snap = settings.gridSnap ? settings.snapStep : 0;
    const pos: [number, number, number] = [
      Number(roundToStep(obj.position.x, snap).toFixed(3)),
      Number(roundToStep(obj.position.y, snap).toFixed(3)),
      Number(roundToStep(obj.position.z, snap).toFixed(3)),
    ];
    const rot: [number, number, number] = [
      Number(obj.rotation.x.toFixed(3)),
      Number(obj.rotation.y.toFixed(3)),
      Number(obj.rotation.z.toFixed(3)),
    ];
    const scl: [number, number, number] = [
      Number(Math.max(0.1, obj.scale.x).toFixed(3)),
      Number(Math.max(0.1, obj.scale.y).toFixed(3)),
      Number(Math.max(0.1, obj.scale.z).toFixed(3)),
    ];

    updateSceneComponent(selectedInstanceId, {
      position: pos,
      rotation: rot,
      scale: scl,
    });
  };

  return (
    <>
      {viewMode === '3d' ? (
        <PerspectiveCamera makeDefault position={[4.2, 3.1, 4.4]} fov={42} near={0.1} far={120} />
      ) : (
        <OrthographicCamera makeDefault position={[0, 8.5, 0.001]} zoom={115} near={0.1} far={100} />
      )}

      {/* Engineering studio lighting */}
      <color attach="background" args={['#090b0e']} />
      <fog attach="fog" args={['#090b0e', 14, 34]} />
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[6, 9, 5]}
        intensity={1.35}
        castShadow={settings.highQualityShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={25}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <pointLight position={[-4, 3, -3]} intensity={0.75} color="#22d3ee" />
      <pointLight position={[3, 2, -4]} intensity={0.45} color="#34d399" />

      {/* Ground grid */}
      {settings.showGrid && (
        <Grid
          position={[0, 0, 0]}
          args={[24, 24]}
          cellSize={0.5}
          cellThickness={0.6}
          cellColor="#1c2430"
          sectionSize={2.0}
          sectionThickness={1.0}
          sectionColor="#22d3ee"
          fadeDistance={20}
          fadeStrength={1.2}
          infiniteGrid
        />
      )}

      {settings.showAxes && <axesHelper args={[1.2]} />}

      {/* Shadow receiver plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial transparent opacity={0.32} />
      </mesh>

      {/* Hardware components */}
      {activeProject?.components.map((comp) => (
        <HardwareMesh
          key={comp.instanceId}
          component={comp}
          isSelected={comp.instanceId === selectedInstanceId}
          simRunning={simStatus === 'running'}
          simSpeed={simSpeed}
          onSelect={selectInstance}
          groupRef={(el) => {
            groupRefs.current[comp.instanceId] = el;
          }}
        />
      ))}

      {/* Transform Gizmo */}
      {selectedGroup && selectedInstanceId && (
        <TransformControls
          object={selectedGroup}
          mode={transformMode}
          size={0.72}
          onMouseDown={() => setIsTransforming(true)}
          onMouseUp={() => {
            setIsTransforming(false);
            commitTransform();
          }}
        />
      )}

      <OrbitControls
        ref={orbitRef}
        makeDefault
        enabled={!isTransforming}
        enableRotate={viewMode === '3d'}
        enablePan
        enableZoom
        minDistance={1.4}
        maxDistance={18}
        maxPolarAngle={viewMode === '3d' ? Math.PI / 2 - 0.03 : 0.02}
      />
    </>
  );
}

export function ViewportCanvas() {
  const selectInstance = useWorkspaceStore((s) => s.selectInstance);
  const setTransformMode = useWorkspaceStore((s) => s.setTransformMode);
  const selectedInstanceId = useWorkspaceStore((s) => s.selectedInstanceId);
  const removeSceneComponent = useProjectStore((s) => s.removeSceneComponent);
  const settings = useProjectStore((s) => s.settings);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'w' || e.key === 'W') setTransformMode('translate');
      else if (e.key === 'e' || e.key === 'E') setTransformMode('rotate');
      else if (e.key === 'r' || e.key === 'R') setTransformMode('scale');
      else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedInstanceId) {
        removeSceneComponent(selectedInstanceId);
        selectInstance(null);
      } else if (e.key === 'Escape') {
        selectInstance(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedInstanceId, setTransformMode, removeSceneComponent, selectInstance]);

  return (
    <div className="relative h-full w-full select-none bg-[#090b0e]">
      <Canvas
        shadows={settings.highQualityShadows}
        dpr={[1, 2]}
        onPointerMissed={() => selectInstance(null)}
      >
        <SceneContent />
      </Canvas>
    </div>
  );
}
