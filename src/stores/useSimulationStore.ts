import { create } from 'zustand';
import type {
  ElectricalStatus,
  PhysicsSettings,
  PrototypeProject,
  SimulationLogEntry,
  SimulationRunRecord,
  SimulationSpeed,
  SimulationStatus,
  TelemetryPoint,
} from '@/types';
import { getComponentDef } from '@/services/componentCatalog';
import { storageService } from '@/services/storageService';
import { createId } from '@/utils/id';

const INITIAL_HISTORY: SimulationRunRecord[] = [
  {
    id: 'sim_hist_1',
    projectId: 'proj_robotic_arm',
    projectName: '4-DOF Smart Robotic Arm',
    startedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    durationSec: 18.4,
    status: 'passed',
    peakCurrentMa: 1585,
    busVoltageV: 7.4,
    totalMassGrams: 794,
    componentCount: 14,
    summary: 'All 4 servo joints tracked trajectory cleanly; rail ripple within 42mV.',
  },
  {
    id: 'sim_hist_2',
    projectId: 'proj_iot_node',
    projectName: 'ESP32 Telemetry Weather Node',
    startedAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    durationSec: 12.0,
    status: 'passed',
    peakCurrentMa: 128,
    busVoltageV: 5.0,
    totalMassGrams: 579,
    componentCount: 9,
    summary: 'Stable 5.0V buck output; DHT22 polling confirmed at 0.5Hz.',
  },
  {
    id: 'sim_hist_3',
    projectId: 'proj_rover_4wd',
    projectName: '4WD Autonomous Rover v2',
    startedAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    durationSec: 9.2,
    status: 'warning',
    peakCurrentMa: 2680,
    busVoltageV: 11.1,
    totalMassGrams: 1205,
    componentCount: 10,
    summary: 'Peak stall current approached 85% of wire harness thermal limit during turn.',
  },
];

const DEFAULT_PHYSICS: PhysicsSettings = {
  gravity: -9.81,
  friction: 0.65,
  airDamping: 0.04,
  collisionsEnabled: true,
  solverIterations: 60,
  engineTarget: 'pybullet-preview',
};

function computeSceneMetrics(project: PrototypeProject | undefined, elapsedSec: number, running: boolean) {
  if (!project) {
    return {
      totalCurrentMa: 0,
      busVoltageV: 0,
      powerWatts: 0,
      peakTempC: 24.0,
      activeServos: 0,
      totalMassGrams: 0,
      electricalStatus: 'standby' as ElectricalStatus,
    };
  }

  let totalCurrentMa = 0;
  let maxBatteryV = 5.0;
  let hasBattery = false;
  let activeServos = 0;
  let totalMassGrams = 0;

  for (const inst of project.components) {
    const def = getComponentDef(inst.definitionId);
    if (!def) continue;
    totalMassGrams += def.physical.massGrams;

    if (inst.category === 'batteries' && def.electrical.voltageNominalV) {
      hasBattery = true;
      maxBatteryV = Math.max(maxBatteryV, def.electrical.voltageNominalV);
    }

    const baseCurrent = def.electrical.currentDrawMa ?? 0;
    const isActuator = inst.category === 'motors';
    if (isActuator) {
      activeServos += 1;
      const loadFactor = running
        ? 0.55 + 0.45 * Math.abs(Math.sin(elapsedSec * 2.1 + activeServos))
        : 0.12;
      totalCurrentMa += baseCurrent * loadFactor;
    } else {
      totalCurrentMa += baseCurrent;
    }
  }

  const busVoltageV = hasBattery ? maxBatteryV : project.components.length > 0 ? 5.0 : 0;
  const powerWatts = (busVoltageV * totalCurrentMa) / 1000;
  const peakTempC = 24.5 + Math.min(34, powerWatts * 1.35);

  let electricalStatus: ElectricalStatus = 'standby';
  if (running) {
    if (totalCurrentMa > 2800) electricalStatus = 'overcurrent';
    else if (totalCurrentMa > 2000) electricalStatus = 'warning';
    else electricalStatus = 'nominal';
  }

  return {
    totalCurrentMa: Math.round(totalCurrentMa),
    busVoltageV: Number(busVoltageV.toFixed(2)),
    powerWatts: Number(powerWatts.toFixed(2)),
    peakTempC: Number(peakTempC.toFixed(1)),
    activeServos,
    totalMassGrams: Number(totalMassGrams.toFixed(1)),
    electricalStatus,
  };
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString([], {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

interface SimulationState {
  status: SimulationStatus;
  electricalStatus: ElectricalStatus;
  speed: SimulationSpeed;
  elapsedSec: number;
  physics: PhysicsSettings;
  telemetry: TelemetryPoint[];
  logs: SimulationLogEntry[];
  history: SimulationRunRecord[];

  currentCurrentMa: number;
  currentVoltageV: number;
  currentPowerW: number;
  currentTempC: number;
  activeServos: number;
  totalMassGrams: number;

  play: (project: PrototypeProject | undefined) => void;
  pause: () => void;
  reset: (project: PrototypeProject | undefined) => void;
  setSpeed: (speed: SimulationSpeed) => void;
  updatePhysics: (patch: Partial<PhysicsSettings>) => void;
  stepSimulation: (dt: number, project: PrototypeProject | undefined) => void;
  syncMetrics: (project: PrototypeProject | undefined) => void;
  appendLog: (
    level: SimulationLogEntry['level'],
    source: SimulationLogEntry['source'],
    message: string
  ) => void;
  saveCurrentRunToHistory: (project: PrototypeProject | undefined) => void;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  status: 'idle',
  electricalStatus: 'standby',
  speed: 1,
  elapsedSec: 0,
  physics: DEFAULT_PHYSICS,
  telemetry: [],
  logs: [
    {
      id: createId('log'),
      timestamp: nowTimeLabel(),
      level: 'info',
      source: 'System',
      message: 'Khad virtual solver initialized (Kinematic Preview + Electrical Netlist ready).',
    },
  ],
  history: storageService.loadSimulationHistory(INITIAL_HISTORY),

  currentCurrentMa: 0,
  currentVoltageV: 5.0,
  currentPowerW: 0,
  currentTempC: 24.5,
  activeServos: 0,
  totalMassGrams: 0,

  play: (project) => {
    const prev = get().status;
    const metrics = computeSceneMetrics(project, get().elapsedSec, true);
    set({
      status: 'running',
      electricalStatus: metrics.electricalStatus,
      currentCurrentMa: metrics.totalCurrentMa,
      currentVoltageV: metrics.busVoltageV,
      currentPowerW: metrics.powerWatts,
      currentTempC: metrics.peakTempC,
      activeServos: metrics.activeServos,
      totalMassGrams: metrics.totalMassGrams,
    });
    get().appendLog(
      'success',
      'Physics',
      prev === 'paused'
        ? `Resumed simulation at ${get().speed}x speed (g = ${get().physics.gravity} m/s²).`
        : `Started co-simulation for "${project?.name ?? 'Prototype'}" (${project?.components.length ?? 0} nodes).`
    );
  },

  pause: () => {
    if (get().status !== 'running') return;
    set({ status: 'paused', electricalStatus: 'standby' });
    get().appendLog('info', 'System', `Simulation paused at t = ${get().elapsedSec.toFixed(2)}s.`);
  },

  reset: (project) => {
    const metrics = computeSceneMetrics(project, 0, false);
    set({
      status: 'idle',
      electricalStatus: 'standby',
      elapsedSec: 0,
      telemetry: [],
      currentCurrentMa: metrics.totalCurrentMa,
      currentVoltageV: metrics.busVoltageV,
      currentPowerW: metrics.powerWatts,
      currentTempC: metrics.peakTempC,
      activeServos: metrics.activeServos,
      totalMassGrams: metrics.totalMassGrams,
    });
    get().appendLog('info', 'System', 'Simulation state reset to t = 0.00s.');
  },

  setSpeed: (speed) => {
    set({ speed });
    get().appendLog('info', 'System', `Simulation playback rate set to ${speed}x.`);
  },

  updatePhysics: (patch) => {
    const next = { ...get().physics, ...patch };
    set({ physics: next });
    get().appendLog(
      'info',
      'Physics',
      `Updated solver: g=${next.gravity} m/s², μ=${next.friction}, collisions=${next.collisionsEnabled ? 'ON' : 'OFF'}.`
    );
  },

  stepSimulation: (dt, project) => {
    if (get().status !== 'running') return;
    const nextElapsed = get().elapsedSec + dt * get().speed;
    const metrics = computeSceneMetrics(project, nextElapsed, true);

    const point: TelemetryPoint = {
      timeSec: Number(nextElapsed.toFixed(2)),
      totalCurrentMa: metrics.totalCurrentMa,
      busVoltageV: metrics.busVoltageV,
      powerWatts: metrics.powerWatts,
      peakTempC: metrics.peakTempC,
      activeServos: metrics.activeServos,
    };

    const prevTelemetry = get().telemetry;
    const shouldAppendPoint =
      prevTelemetry.length === 0 ||
      nextElapsed - prevTelemetry[prevTelemetry.length - 1].timeSec >= 0.25;

    set({
      elapsedSec: nextElapsed,
      electricalStatus: metrics.electricalStatus,
      currentCurrentMa: metrics.totalCurrentMa,
      currentVoltageV: metrics.busVoltageV,
      currentPowerW: metrics.powerWatts,
      currentTempC: metrics.peakTempC,
      activeServos: metrics.activeServos,
      totalMassGrams: metrics.totalMassGrams,
      telemetry: shouldAppendPoint
        ? [...prevTelemetry.slice(-49), point]
        : prevTelemetry,
    });
  },

  syncMetrics: (project) => {
    const running = get().status === 'running';
    const metrics = computeSceneMetrics(project, get().elapsedSec, running);
    set({
      electricalStatus: metrics.electricalStatus,
      currentCurrentMa: metrics.totalCurrentMa,
      currentVoltageV: metrics.busVoltageV,
      currentPowerW: metrics.powerWatts,
      currentTempC: metrics.peakTempC,
      activeServos: metrics.activeServos,
      totalMassGrams: metrics.totalMassGrams,
    });
  },

  appendLog: (level, source, message) => {
    const entry: SimulationLogEntry = {
      id: createId('log'),
      timestamp: nowTimeLabel(),
      level,
      source,
      message,
    };
    set({ logs: [...get().logs.slice(-59), entry] });
  },

  saveCurrentRunToHistory: (project) => {
    if (!project) return;
    const state = get();
    const record: SimulationRunRecord = {
      id: createId('sim'),
      projectId: project.id,
      projectName: project.name,
      startedAt: new Date().toISOString(),
      durationSec: Number(Math.max(1.2, state.elapsedSec).toFixed(1)),
      status:
        state.electricalStatus === 'overcurrent'
          ? 'failed'
          : state.electricalStatus === 'warning'
            ? 'warning'
            : 'passed',
      peakCurrentMa: state.currentCurrentMa,
      busVoltageV: state.currentVoltageV,
      totalMassGrams: state.totalMassGrams,
      componentCount: project.components.length,
      summary: `Simulated ${project.components.length} hardware nodes at ${state.currentVoltageV}V (${state.currentPowerW}W avg).`,
    };
    const nextHistory = [record, ...state.history].slice(0, 40);
    set({ history: nextHistory });
    storageService.saveSimulationHistory(nextHistory);
  },
}));
