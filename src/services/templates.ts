import type { PrototypeProject, QuickStartTemplate, SceneComponentInstance } from '@/types';
import { getComponentDef, instantiateComponent } from './componentCatalog';

function makePart(
  definitionId: string,
  position: [number, number, number],
  rotation: [number, number, number] = [0, 0, 0],
  customName?: string,
  overrides?: Partial<SceneComponentInstance>
): SceneComponentInstance {
  const def = getComponentDef(definitionId);
  if (!def) {
    throw new Error(`Unknown component definition: ${definitionId}`);
  }
  const instance = instantiateComponent(def, position, rotation, customName);
  return {
    ...instance,
    ...overrides,
    properties: {
      ...instance.properties,
      ...(overrides?.properties ?? {}),
    },
  };
}

export function buildRoboticArmComponents(): SceneComponentInstance[] {
  return [
    makePart('struct-baseplate', [0, 0.07, 0], [0, 0, 0], 'Main Chassis Baseplate'),
    makePart('motor-mg996r-servo', [0, 0.36, 0], [0, 0, 0], 'Servo 1 — Base Yaw'),
    makePart('mech-u-bracket', [0, 0.72, 0], [0, 0, 0], 'Shoulder Turret Bracket'),
    makePart('motor-mg996r-servo', [0, 0.96, 0.18], [Math.PI / 2, 0, 0], 'Servo 2 — Shoulder Pitch'),
    makePart('mech-arm-link', [0, 1.56, 0.18], [0, 0, 0.22], 'Lower Arm Link 140mm'),
    makePart('motor-mg996r-servo', [-0.14, 2.15, 0.18], [Math.PI / 2, 0, 0], 'Servo 3 — Elbow Pitch'),
    makePart('mech-arm-link', [-0.52, 2.48, 0.18], [0, 0, 1.1], 'Forearm Link 140mm'),
    makePart('motor-sg90-servo', [-1.02, 2.66, 0.18], [0, 0, 0.3], 'Servo 4 — Wrist / Gripper'),
    makePart('mcu-esp32-s3', [1.08, 0.2, 0.85], [0, 0, 0], 'ESP32-S3 Main Controller'),
    makePart('elec-pca9685', [1.08, 0.2, -0.35], [0, 0, 0], 'PCA9685 16-Ch PWM Driver'),
    makePart('bat-lipo-2s', [-1.05, 0.28, -0.9], [0, 0, 0], '7.4V 2S LiPo Power Pack'),
    makePart('cap-1000uf', [0.65, 0.25, -0.95], [0, 0, 0], '1000µF Servo Rail Cap'),
    makePart('led-cyan-5mm', [1.42, 0.24, 1.15], [0, 0, 0], 'Telemetry Status LED'),
    makePart('res-220-ohm', [1.22, 0.18, 1.15], [0, 0, Math.PI / 2], '220Ω LED Resistor'),
  ];
}

export function buildWeatherNodeComponents(): SceneComponentInstance[] {
  return [
    makePart('struct-baseplate', [0, 0.07, 0], [0, 0, 0], 'Sensor Carrier Board'),
    makePart('mcu-esp32-s3', [-0.45, 0.2, 0.15], [0, 0, 0], 'ESP32-S3 Telemetry MCU'),
    makePart('sensor-dht22', [0.55, 0.28, 0.45], [0, 0, 0], 'DHT22 Temp/Humidity'),
    makePart('sensor-hcsr04', [0.55, 0.3, -0.5], [0, 0, 0], 'HC-SR04 Ultrasonic'),
    makePart('res-10k-ohm', [0.1, 0.18, 0.45], [0, 0, 0], '10kΩ Data Pull-Up'),
    makePart('cap-100nf', [-0.05, 0.2, 0.1], [0, 0, 0], '100nF Decoupling Cap'),
    makePart('bat-lipo-2s', [-0.45, 0.28, -0.85], [0, 0, 0], '2S LiPo Battery'),
    makePart('elec-buck-5v', [0.45, 0.2, -1.0], [0, 0, 0], '5V Buck Converter'),
    makePart('led-green-5mm', [-0.95, 0.24, 0.65], [0, 0, 0], 'Power Good LED'),
  ];
}

export function buildRoverChassisComponents(): SceneComponentInstance[] {
  return [
    makePart('struct-baseplate', [0, 0.35, 0], [0, 0, 0], 'Rover Main Deck'),
    makePart('motor-dc-gear', [-1.1, 0.28, 0.85], [0, Math.PI / 2, 0], 'Front-Left Drive Motor'),
    makePart('motor-dc-gear', [1.1, 0.28, 0.85], [0, -Math.PI / 2, 0], 'Front-Right Drive Motor'),
    makePart('motor-dc-gear', [-1.1, 0.28, -0.85], [0, Math.PI / 2, 0], 'Rear-Left Drive Motor'),
    makePart('motor-dc-gear', [1.1, 0.28, -0.85], [0, -Math.PI / 2, 0], 'Rear-Right Drive Motor'),
    makePart('mcu-stm32-ctrl', [0, 0.5, 0.1], [0, 0, 0], 'STM32F4 Motion Controller'),
    makePart('sensor-mpu6050', [0, 0.5, -0.45], [0, 0, 0], 'MPU-6050 6-Axis IMU'),
    makePart('sensor-hcsr04', [0, 0.55, 1.55], [0, 0, 0], 'Front Collision Sonar'),
    makePart('bat-lipo-3s', [0, 0.56, -1.05], [0, 0, 0], '11.1V 3S LiPo Pack'),
    makePart('led-cyan-5mm', [0.7, 0.52, 1.35], [0, 0, 0], 'Nav Beacon LED'),
  ];
}

export function buildBenchPowerRigComponents(): SceneComponentInstance[] {
  return [
    makePart('struct-baseplate', [0, 0.07, 0], [0, 0, 0], 'Test Bench Baseplate'),
    makePart('bat-lipo-3s', [-0.9, 0.28, 0], [0, 0, 0], '11.1V Input Source'),
    makePart('elec-buck-5v', [0, 0.2, 0], [0, 0, 0], 'LM2596 5V Buck Stage'),
    makePart('cap-1000uf', [0.55, 0.26, 0.3], [0, 0, 0], 'Output Filter Cap'),
    makePart('res-220-ohm', [0.85, 0.18, -0.25], [0, 0, 0], '220Ω Current Limiter'),
    makePart('led-green-5mm', [1.15, 0.24, -0.25], [0, 0, 0], '5V Rail Active LED'),
    makePart('mcu-arduino-mega', [0.2, 0.2, -0.95], [0, 0, 0], 'Diagnostic Telemetry MCU'),
  ];
}

export const QUICK_START_TEMPLATES: QuickStartTemplate[] = [
  {
    id: 'tpl-robotic-arm',
    name: '4-DOF Smart Robotic Arm',
    description:
      'Articulated 4-servo robotic arm with ESP32-S3, PCA9685 PWM driver, bulk decoupling, and LiPo power.',
    category: 'Robotics',
    difficulty: 'Intermediate',
    estimatedPowerW: 9.8,
    components: buildRoboticArmComponents(),
    tags: ['Robotics', 'Servo', 'Kinematics', 'ESP32'],
  },
  {
    id: 'tpl-weather-node',
    name: 'IoT Environmental Sensor Node',
    description:
      'Low-power ESP32 environmental telemetry rig with DHT22, ultrasonic ranger, and 5V buck regulation.',
    category: 'IoT & Sensing',
    difficulty: 'Beginner',
    estimatedPowerW: 0.65,
    components: buildWeatherNodeComponents(),
    tags: ['IoT', 'Sensors', 'Low Power', 'Telemetry'],
  },
  {
    id: 'tpl-rover-chassis',
    name: '4WD Autonomous Rover Chassis',
    description:
      'STM32-controlled 4-motor mobile platform with 6-axis IMU stabilization and front sonar obstacle avoidance.',
    category: 'Autonomous Systems',
    difficulty: 'Advanced',
    estimatedPowerW: 32.4,
    components: buildRoverChassisComponents(),
    tags: ['Motors', 'Autonomous', 'STM32', 'IMU'],
  },
  {
    id: 'tpl-power-bench',
    name: 'Regulated 5V Buck Power Bench',
    description:
      'Clean DC-DC step-down power rail testbench with ripple filtering, load indicator LED, and MCU monitor.',
    category: 'Power Electronics',
    difficulty: 'Beginner',
    estimatedPowerW: 2.1,
    components: buildBenchPowerRigComponents(),
    tags: ['Power', 'Buck Converter', 'Electronics'],
  },
];

export function createInitialProjects(): PrototypeProject[] {
  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600 * 1000).toISOString();

  return [
    {
      id: 'proj_robotic_arm',
      name: '4-DOF Smart Robotic Arm',
      description:
        'Articulated four-servo manipulator arm driven by ESP32-S3 and PCA9685 with 7.4V LiPo power stage.',
      category: 'Robotics',
      status: 'verified',
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(2),
      components: buildRoboticArmComponents(),
      simulationCount: 7,
      lastSimulatedAt: hoursAgo(2),
      tags: ['Robotics', '4-DOF', 'Servo', 'ESP32'],
    },
    {
      id: 'proj_iot_node',
      name: 'ESP32 Telemetry Weather Node',
      description:
        'Compact field sensor module measuring ambient temperature, humidity, and range over Wi-Fi.',
      category: 'IoT & Sensing',
      status: 'simulating',
      createdAt: hoursAgo(120),
      updatedAt: hoursAgo(14),
      components: buildWeatherNodeComponents(),
      simulationCount: 4,
      lastSimulatedAt: hoursAgo(14),
      tags: ['IoT', 'DHT22', 'ESP32'],
    },
    {
      id: 'proj_rover_4wd',
      name: '4WD Autonomous Rover v2',
      description:
        'Four-wheel brushless gear-drive chassis with IMU stabilization and forward ultrasonic obstacle sensing.',
      category: 'Autonomous Systems',
      status: 'draft',
      createdAt: hoursAgo(200),
      updatedAt: hoursAgo(36),
      components: buildRoverChassisComponents(),
      simulationCount: 3,
      lastSimulatedAt: hoursAgo(36),
      tags: ['Rover', 'STM32', 'Motors'],
    },
  ];
}
