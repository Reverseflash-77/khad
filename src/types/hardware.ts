export type ComponentCategory =
  | 'electronics'
  | 'resistors'
  | 'capacitors'
  | 'leds'
  | 'sensors'
  | 'motors'
  | 'microcontrollers'
  | 'batteries'
  | 'mechanical'
  | 'structural';

export type GeometryPreset =
  | 'microcontroller'
  | 'servo'
  | 'dc_motor'
  | 'resistor'
  | 'capacitor'
  | 'led'
  | 'sensor_ultrasonic'
  | 'sensor_env'
  | 'battery'
  | 'gear'
  | 'bracket'
  | 'arm_link'
  | 'beam'
  | 'baseplate'
  | 'cube'
  | 'cylinder'
  | 'sphere';

export interface ElectricalSpecs {
  voltageNominalV?: number;
  voltageMaxV?: number;
  currentDrawMa?: number;
  resistanceOhm?: number;
  capacitanceUf?: number;
  powerRatingW?: number;
  signalType?: 'PWM' | 'I2C' | 'SPI' | 'UART' | 'GPIO' | 'POWER' | 'PASSIVE';
}

export interface PhysicalSpecs {
  massGrams: number;
  dimensionsMm: [number, number, number];
  material: string;
  maxTorqueKgCm?: number;
  rpm?: number;
}

export interface ComponentDefinition {
  id: string;
  name: string;
  shortName: string;
  category: ComponentCategory;
  description: string;
  geometry: GeometryPreset;
  defaultColor: string;
  defaultScale: [number, number, number];
  electrical: ElectricalSpecs;
  physical: PhysicalSpecs;
  tags: string[];
}

export interface SceneComponentInstance {
  instanceId: string;
  definitionId: string;
  name: string;
  category: ComponentCategory;
  geometry: GeometryPreset;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  parentInstanceId?: string;
  properties: {
    active?: boolean;
    voltageV?: number;
    targetAngleDeg?: number;
    speedRpm?: number;
    resistanceOhm?: number;
    capacitanceUf?: number;
    label?: string;
  };
}
