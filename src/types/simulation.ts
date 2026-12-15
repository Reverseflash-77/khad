export type SimulationStatus = 'idle' | 'running' | 'paused' | 'completed' | 'fault';

export type ElectricalStatus = 'standby' | 'nominal' | 'warning' | 'overcurrent';

export type SimulationSpeed = 0.25 | 0.5 | 1 | 2 | 4;

export interface PhysicsSettings {
  gravity: number;
  friction: number;
  airDamping: number;
  collisionsEnabled: boolean;
  solverIterations: number;
  engineTarget: 'pybullet-preview' | 'kinematic-lite';
}

export interface TelemetryPoint {
  timeSec: number;
  totalCurrentMa: number;
  busVoltageV: number;
  powerWatts: number;
  peakTempC: number;
  activeServos: number;
}

export interface SimulationLogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'success' | 'warn' | 'error';
  source: 'Physics' | 'Electrical' | 'Thermal' | 'System';
  message: string;
}

export interface SimulationRunRecord {
  id: string;
  projectId: string;
  projectName: string;
  startedAt: string;
  durationSec: number;
  status: 'passed' | 'warning' | 'failed';
  peakCurrentMa: number;
  busVoltageV: number;
  totalMassGrams: number;
  componentCount: number;
  summary: string;
}
