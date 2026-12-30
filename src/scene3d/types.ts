import type {
  Scene3DCameraPreset,
  Scene3DConfig,
  Scene3DRoomLayout,
  Scene3DRoomType,
  Scene3DStyle,
  Scene3DWallSide,
} from '../types';

export type {
  Scene3DCameraPreset,
  Scene3DConfig,
  Scene3DRoomLayout,
  Scene3DRoomType,
  Scene3DStyle,
  Scene3DWallSide,
};

export interface Scene3DLightState {
  entity_id: string;
  name: string;
  on: boolean;
  /** Normalized brightness 0..1 */
  brightness: number;
  /** Normalized RGB 0..1 */
  rgb: [number, number, number];
  /** Color temperature in Kelvin if available */
  kelvin?: number;
  min_kelvin?: number;
  max_kelvin?: number;
  supports_brightness: boolean;
  supports_color_temp: boolean;
}

export interface Scene3DCoverState {
  entity_id: string;
  name: string;
  /** 0 = fully closed, 100 = fully open */
  position: number;
  state: string;
}

export interface Scene3DClimateState {
  entity_id: string;
  name: string;
  mode: string; // 'cool' | 'heat' | 'auto' | 'dry' | 'fan_only' | 'off' | ...
  active: boolean;
  current_temp?: number;
  target_temp?: number;
}

export interface Scene3DFanState {
  entity_id: string;
  name: string;
  on: boolean;
  /** 0..100 */
  percentage: number;
}

export interface Scene3DRoomModel {
  area_id: string;
  name: string;
  room_type: Scene3DRoomType;
  floor: number;
  floor_name: string;
  /** Grid coordinates (1 unit = 1 meter scale) */
  x: number;
  y: number;
  w: number;
  h: number;
  windows: Scene3DWallSide[];
  temp: string | null;
  lights: Scene3DLightState[];
  covers: Scene3DCoverState[];
  climates: Scene3DClimateState[];
  fans: Scene3DFanState[];
}

export interface Scene3DSunSnapshot {
  source: 'sun.sun' | 'clock';
  azimuth: number;
  elevation: number;
  state: 'above_horizon' | 'below_horizon';
  next_rising?: string;
  next_setting?: string;
}

export interface Scene3DAreaOption {
  area_id: string;
  name: string;
  floor: number;
  hidden: boolean;
  virtual_hint?: boolean;
}

export interface Scene3DEntityOption {
  entity_id: string;
  name: string;
  area_id: string;
  state?: string;
}

export interface Scene3DAvailableEntities {
  lights: Scene3DEntityOption[];
  covers: Scene3DEntityOption[];
  climates: Scene3DEntityOption[];
  fans: Scene3DEntityOption[];
}

export interface Scene3DSnapshot {
  config: Required<Pick<Scene3DConfig, 'style' | 'north_angle' | 'camera_preset' | 'show_labels' | 'show_time_scrubber'>> & {
    floor_spacing?: number;
    hidden_areas?: string[];
    rooms?: Scene3DRoomLayout[];
    custom_model_url?: string;
  };
  sun: Scene3DSunSnapshot;
  weather_entity?: string;
  weather_condition: string;
  floors: Array<{ level: number; name: string }>;
  rooms: Scene3DRoomModel[];
  /** All dashboard areas (including 3D-hidden areas) so users can toggle visibility. */
  all_areas?: Scene3DAreaOption[];
  /** Available controllable entities for optional per-room manual binding overrides. */
  available_entities?: Scene3DAvailableEntities;
  /** Total bounds in grid units for camera framing */
  bounds: { minX: number; minY: number; maxX: number; maxY: number; width: number; depth: number };
  dark_mode: boolean;
  can_customize: boolean;
}

export interface SolarLightingState {
  /** Sun compass azimuth (0=N, 90=E, 180=S, 270=W) */
  azimuth: number;
  /** Sun altitude angle in degrees (-90..90) */
  elevation: number;
  /** Effective hour (0..24) */
  hour: number;
  /** True when user is scrubbing simulated time */
  simulated: boolean;
  /** Normalized 3D vector pointing TOWARD the sun/moon in scene coordinates (+X East, +Y Up, +Z South) */
  lightDir: [number, number, number];
  /** Direct sun/moon RGB (0..1) */
  sunColor: [number, number, number];
  /** Direct sun/moon intensity (0..1.4) */
  sunIntensity: number;
  /** Sky hemisphere top RGB (0..1) */
  ambientTop: [number, number, number];
  /** Ground bounce hemisphere RGB (0..1) */
  ambientBottom: [number, number, number];
  /** Backdrop top CSS color */
  skyTop: string;
  /** Backdrop bottom CSS color */
  skyBottom: string;
  /** 0 = deep night, 1 = bright day */
  dayFactor: number;
  /** Warmth of sunbeam pool on floor (0..1) */
  beamStrength: number;
  /** Weather attenuation multiplier (0.35..1.0) */
  weatherFactor: number;
  phase: 'dawn' | 'morning' | 'noon' | 'afternoon' | 'sunset' | 'twilight' | 'night';
  phaseLabel: string;
}

export interface SunBeamQuad {
  /** 4 points [x, z] on the room floor plane in world coordinates */
  points: Array<[number, number]>;
  /** Alpha strength (0..1) factoring sun elevation, incidence angle, and curtain openness */
  intensity: number;
}
