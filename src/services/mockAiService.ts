import type { AIResponsePayload } from '@/types';
import {
  buildBenchPowerRigComponents,
  buildRoboticArmComponents,
  buildRoverChassisComponents,
  buildWeatherNodeComponents,
} from './templates';
import { getComponentDef, instantiateComponent } from './componentCatalog';

export const SUGGESTED_AI_PROMPTS = [
  'Build a smart robotic arm with four servo motors.',
  'Design an IoT weather station with ESP32 and DHT22.',
  'Create a 4WD autonomous rover with obstacle sonar.',
  'Add a regulated 5V power rail with decoupling and status LED.',
];

export async function generateMockAIHardwareResponse(prompt: string): Promise<AIResponsePayload> {
  // Simulate realistic inference latency for CircuitMind AI
  await new Promise((resolve) => setTimeout(resolve, 650));

  const q = prompt.toLowerCase();

  if (q.includes('arm') || q.includes('servo') || q.includes('robotic')) {
    return {
      summary:
        'Synthesized a 4-DOF Smart Robotic Arm architecture using 3x MG996R high-torque servos for base/shoulder/elbow actuation, 1x SG90 micro servo for the wrist gripper, and an ESP32-S3 paired with a PCA9685 16-channel I2C PWM controller.',
      architectureNotes: [
        'Base Yaw & Shoulder Pitch carry peak gravitational moment; assigned MG996R (11 kg·cm stall torque) with CNC aluminum U-brackets.',
        'Isolated servo power rail from ESP32 logic via a 1000µF electrolytic decoupling capacitor to prevent brownout resets during simultaneous actuation.',
        'I2C control bus (GPIO 21/22) drives PCA9685 at 50Hz PWM for jitter-free angular positioning.',
      ],
      designRecommendations: [
        'Keep forearm link length ≤ 140mm to maintain >2.4x torque safety margin under 150g payload.',
        'Add a 5V/3A buck converter if stepping down from a 3S LiPo instead of a 2S 7.4V pack.',
        'Mount the 2S LiPo pack on the rear quadrant of the baseplate to counterbalance forward arm extension.',
      ],
      suggestedComponents: [
        {
          definitionId: 'motor-mg996r-servo',
          name: 'MG996R High-Torque Servo',
          quantity: 3,
          reason: 'Primary high-torque joints (Base, Shoulder, Elbow)',
          presetPosition: [0, 0.36, 0],
        },
        {
          definitionId: 'motor-sg90-servo',
          name: 'SG90 Micro Servo',
          quantity: 1,
          reason: 'Lightweight end-effector / wrist rotation',
          presetPosition: [-1.02, 2.66, 0.18],
        },
        {
          definitionId: 'elec-pca9685',
          name: 'PCA9685 16-Ch PWM Driver',
          quantity: 1,
          reason: 'Clean 12-bit hardware PWM timing for 4+ servos',
          presetPosition: [1.08, 0.2, -0.35],
        },
        {
          definitionId: 'mcu-esp32-s3',
          name: 'ESP32-S3 DevKitC',
          quantity: 1,
          reason: 'Inverse kinematics solver & wireless telemetry',
          presetPosition: [1.08, 0.2, 0.85],
        },
        {
          definitionId: 'cap-1000uf',
          name: '1000µF 16V Electrolytic Cap',
          quantity: 1,
          reason: 'Suppresses servo stall current voltage droop',
          presetPosition: [0.65, 0.25, -0.95],
        },
      ],
      simulationInsights: [
        'Estimated idle draw: 140 mA | Peak simultaneous stall draw: ~1.85 A at 7.4V.',
        'Center of mass shifts +42mm along -X at full reach; baseplate footprint (240x240mm) remains statically stable.',
        'Recommended PyBullet solver step: 240 Hz with joint damping 0.08 N·m·s/rad.',
      ],
      generatedScene: buildRoboticArmComponents(),
    };
  }

  if (q.includes('weather') || q.includes('iot') || q.includes('dht22') || q.includes('sensor')) {
    return {
      summary:
        'Designed an ultra-low-power ESP32-S3 Environmental Sensor Node featuring a DHT22 temperature/humidity module, HC-SR04 ultrasonic depth/level sensor, 10kΩ data pull-up, and high-efficiency 5V buck regulation.',
      architectureNotes: [
        'DHT22 data line stabilized with a 10kΩ pull-up resistor and 100nF local ceramic bypass.',
        'LM2596 buck stage steps down 7.4V LiPo input to a clean 5.0V rail with >88% efficiency.',
      ],
      designRecommendations: [
        'Enable ESP32 deep-sleep duty cycling (5s active / 55s sleep) to extend 2200mAh LiPo runtime beyond 11 days.',
        'Position DHT22 away from the buck converter inductor to avoid +1.8°C self-heating bias.',
      ],
      suggestedComponents: [
        {
          definitionId: 'mcu-esp32-s3',
          name: 'ESP32-S3 DevKitC',
          quantity: 1,
          reason: 'Wi-Fi MQTT telemetry & sensor polling',
          presetPosition: [-0.45, 0.2, 0.15],
        },
        {
          definitionId: 'sensor-dht22',
          name: 'DHT22 Temp & Humidity',
          quantity: 1,
          reason: 'Calibrated ambient thermal & RH sensing',
          presetPosition: [0.55, 0.28, 0.45],
        },
        {
          definitionId: 'res-10k-ohm',
          name: '10kΩ Pull-Up Resistor',
          quantity: 1,
          reason: 'Maintains clean single-wire signal edges',
          presetPosition: [0.1, 0.18, 0.45],
        },
      ],
      simulationInsights: [
        'Nominal continuous current draw: ~115 mA (0.58 W).',
        'Thermal envelope remains below 31.4°C in 25°C ambient simulation.',
      ],
      generatedScene: buildWeatherNodeComponents(),
    };
  }

  if (q.includes('rover') || q.includes('car') || q.includes('wheel') || q.includes('chassis')) {
    return {
      summary:
        'Generated a 4WD Autonomous Rover Chassis powered by four 12V brushless geared drive motors, an STM32F4 motion controller, MPU-6050 6-axis IMU, and front-mounted HC-SR04 collision sonar.',
      architectureNotes: [
        'Symmetric 4-motor skid-steer layout on a 240mm rigid aluminum deck.',
        'MPU-6050 mounted near geometric center (0, 0.5, -0.45) to minimize rotational acceleration noise.',
      ],
      designRecommendations: [
        'Use an 11.1V 3S LiPo pack to provide full torque headroom for all 4 drive motors.',
        'Add lateral structural 2020 beams if mounting a heavy LiDAR turret above 400g.',
      ],
      suggestedComponents: [
        {
          definitionId: 'motor-dc-gear',
          name: '12V Brushless Gear Motor',
          quantity: 4,
          reason: 'High-torque 4WD traction with encoder feedback',
          presetPosition: [1.1, 0.28, 0.85],
        },
        {
          definitionId: 'mcu-stm32-ctrl',
          name: 'STM32F4 Motion Controller',
          quantity: 1,
          reason: 'Closed-loop PID velocity & heading control',
          presetPosition: [0, 0.5, 0.1],
        },
        {
          definitionId: 'sensor-mpu6050',
          name: 'MPU-6050 6-Axis IMU',
          quantity: 1,
          reason: 'Yaw drift correction & tilt detection',
          presetPosition: [0, 0.5, -0.45],
        },
      ],
      simulationInsights: [
        'Total chassis mass: 1,210 g | Peak climbing current: 2.68 A at 11.1V.',
        'Stopping distance at 1.2 m/s with 0.65 friction coefficient: ~0.18 m.',
      ],
      generatedScene: buildRoverChassisComponents(),
    };
  }

  if (q.includes('power') || q.includes('5v') || q.includes('led') || q.includes('buck')) {
    return {
      summary:
        'Configured a Regulated 5V Power Distribution Stage with an 11.1V 3S LiPo source, LM2596 5V/3A buck converter, 1000µF ripple filter capacitor, and a 220Ω current-limited Emerald LED indicator.',
      architectureNotes: [
        '220Ω resistor limits LED current to ~12.7 mA at 5.0V ((5.0V - 2.2V) / 220Ω).',
        '1000µF electrolytic output capacitor reduces switching ripple below 35mVpp.',
      ],
      designRecommendations: [
        'Keep the buck converter ground return short to prevent switching noise coupling into ADC lines.',
      ],
      suggestedComponents: [
        {
          definitionId: 'elec-buck-5v',
          name: 'LM2596 5V/3A Buck Converter',
          quantity: 1,
          reason: 'High-efficiency 11.1V to 5.0V step-down regulation',
          presetPosition: [0, 0.2, 0],
        },
        {
          definitionId: 'cap-1000uf',
          name: '1000µF 16V Electrolytic Cap',
          quantity: 1,
          reason: 'Smooths transient load spikes',
          presetPosition: [0.55, 0.26, 0.3],
        },
        {
          definitionId: 'res-220-ohm',
          name: '220Ω 1/4W Axial Resistor',
          quantity: 1,
          reason: 'Safe current limiting for 5V status LED',
          presetPosition: [0.85, 0.18, -0.25],
        },
        {
          definitionId: 'led-green-5mm',
          name: '5mm Emerald Power LED',
          quantity: 1,
          reason: 'Visual 5V power-good indicator',
          presetPosition: [1.15, 0.24, -0.25],
        },
      ],
      simulationInsights: [
        'Rail voltage stability: 5.00V ± 0.03V under 1.5A step load.',
        'Resistor dissipation: 35.6 mW (well below 250 mW 1/4W rating).',
      ],
      generatedScene: buildBenchPowerRigComponents(),
    };
  }

  // Generic intelligent fallback for custom descriptions
  const mcu = getComponentDef('mcu-esp32-s3');
  const servo = getComponentDef('motor-sg90-servo');
  const sensor = getComponentDef('sensor-mpu6050');
  const led = getComponentDef('led-cyan-5mm');
  const base = getComponentDef('struct-baseplate');

  const customScene = [
    base ? instantiateComponent(base, [0, 0.07, 0]) : null,
    mcu ? instantiateComponent(mcu, [-0.4, 0.2, 0]) : null,
    servo ? instantiateComponent(servo, [0.5, 0.3, 0.3]) : null,
    sensor ? instantiateComponent(sensor, [0.4, 0.2, -0.5]) : null,
    led ? instantiateComponent(led, [-0.8, 0.24, 0.6]) : null,
  ].filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    summary: `Analyzed "${prompt}" and synthesized a modular starter hardware assembly with an ESP32-S3 controller, motion/sensing modules, and visual telemetry on a 240mm engineering baseplate.`,
    architectureNotes: [
      'Modular I2C + PWM bus topology allows drop-in expansion of additional actuators or sensors.',
      'Centralized 5V power distribution ready for FastAPI + PyBullet backend co-simulation.',
    ],
    designRecommendations: [
      'Specify target actuator torque or battery runtime to refine component sizing.',
      'Add a 1000µF capacitor across the main rail if adding multiple motors.',
    ],
    suggestedComponents: [
      {
        definitionId: 'mcu-esp32-s3',
        name: 'ESP32-S3 DevKitC',
        quantity: 1,
        reason: 'Primary compute & wireless control hub',
        presetPosition: [-0.4, 0.2, 0],
      },
      {
        definitionId: 'motor-sg90-servo',
        name: 'SG90 Micro Servo',
        quantity: 1,
        reason: 'Compact programmable mechanical actuation',
        presetPosition: [0.5, 0.3, 0.3],
      },
      {
        definitionId: 'sensor-mpu6050',
        name: 'MPU-6050 6-Axis IMU',
        quantity: 1,
        reason: 'Orientation and motion feedback',
        presetPosition: [0.4, 0.2, -0.5],
      },
    ],
    simulationInsights: [
      'Estimated baseline current: ~270 mA at 5.0V.',
      'All parts validated within nominal thermal & mechanical limits.',
    ],
    generatedScene: customScene,
  };
}
