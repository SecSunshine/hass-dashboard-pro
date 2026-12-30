import type { Hass } from '../types';
import type { Scene3DSunSnapshot, Scene3DWallSide, SolarLightingState, SunBeamQuad } from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function lerpRGB(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  const k = clamp(t, 0, 1);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}

function rgbToHex(rgb: [number, number, number]): string {
  const toByte = (v: number) => clamp(Math.round(v * 255), 0, 255).toString(16).padStart(2, '0');
  return `#${toByte(rgb[0])}${toByte(rgb[1])}${toByte(rgb[2])}`;
}

/**
 * Convert Planckian color temperature (Kelvin, 1800K..10000K) to normalized RGB.
 * Uses Tanner Helland's accurate blackbody approximation.
 */
export function kelvinToRGB(kelvin: number): [number, number, number] {
  const temp = clamp(kelvin, 1800, 10000) / 100;
  let r: number;
  let g: number;
  let b: number;

  if (temp <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(temp) - 161.1195681661;
    b = temp <= 19 ? 0 : 138.5177312231 * Math.log(temp - 10) - 305.0447927307;
  } else {
    r = 329.698727446 * Math.pow(temp - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(temp - 60, -0.0755148492);
    b = 255;
  }

  return [clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255];
}

/**
 * Convert HSV/HS color (h: 0..360, s: 0..100) to normalized RGB.
 */
export function hsToRGB(hue: number, sat: number): [number, number, number] {
  const h = ((hue % 360) + 360) % 360;
  const s = clamp(sat, 0, 100) / 100;
  const c = s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = 1 - c;
  let r = 0;
  let g = 0;
  let b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [r + m, g + m, b + m];
}

/**
 * Extract normalized light RGB color from Home Assistant light state attributes.
 * Defaults to inviting 3200K warm architectural light when no color attributes exist.
 */
export function lightAttributesToRGB(attrs?: Record<string, unknown>): [number, number, number] {
  if (!attrs) return kelvinToRGB(3200);
  const rgb = attrs.rgb_color;
  if (Array.isArray(rgb) && rgb.length >= 3) {
    const r = Number(rgb[0]);
    const g = Number(rgb[1]);
    const b = Number(rgb[2]);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return [clamp(r, 0, 255) / 255, clamp(g, 0, 255) / 255, clamp(b, 0, 255) / 255];
    }
  }
  const hs = attrs.hs_color;
  if (Array.isArray(hs) && hs.length >= 2) {
    const h = Number(hs[0]);
    const s = Number(hs[1]);
    if (Number.isFinite(h) && Number.isFinite(s)) return hsToRGB(h, s);
  }
  const kelvin = Number(attrs.color_temp_kelvin);
  if (Number.isFinite(kelvin) && kelvin > 0) return kelvinToRGB(kelvin);
  const mired = Number(attrs.color_temp);
  if (Number.isFinite(mired) && mired > 0) return kelvinToRGB(Math.round(1_000_000 / mired));
  return kelvinToRGB(3200);
}

/**
 * Extract sun.sun snapshot from HA states, falling back to local solar trajectory.
 */
export function extractSunSnapshot(hass: Hass, now: Date = new Date()): Scene3DSunSnapshot {
  const sunState = hass?.states?.['sun.sun'];
  if (sunState) {
    const az = Number(sunState.attributes?.azimuth);
    const el = Number(sunState.attributes?.elevation);
    if (Number.isFinite(az) && Number.isFinite(el)) {
      return {
        source: 'sun.sun',
        azimuth: ((az % 360) + 360) % 360,
        elevation: clamp(el, -90, 90),
        state: el >= 0 || sunState.state === 'above_horizon' ? 'above_horizon' : 'below_horizon',
        next_rising: typeof sunState.attributes?.next_rising === 'string' ? sunState.attributes.next_rising : undefined,
        next_setting: typeof sunState.attributes?.next_setting === 'string' ? sunState.attributes.next_setting : undefined,
      };
    }
  }
  const hour = now.getHours() + now.getMinutes() / 60;
  const fallback = computeSolarAnglesForHour(hour);
  return {
    source: 'clock',
    azimuth: fallback.azimuth,
    elevation: fallback.elevation,
    state: fallback.elevation >= 0 ? 'above_horizon' : 'below_horizon',
  };
}

/**
 * Compute smooth mid-latitude solar azimuth & elevation for any 24h simulated hour.
 * Sunrise ~6:00 (East ~82°), Noon 12:30 (South 180°, elevation ~62°), Sunset ~19:00 (West ~278°).
 */
export function computeSolarAnglesForHour(hourInput: number): { azimuth: number; elevation: number } {
  const hour = ((hourInput % 24) + 24) % 24;
  // Solar noon at 12:30 (+62°), sunrise ~6:05 (0°), sunset ~18:55 (0°), midnight (-50°)
  const solarAngle = ((hour - 12.5) / 12) * Math.PI;
  const elevation = Math.cos(solarAngle) * 56 + 6;
  // Azimuth sweeps smoothly clockwise: East (80°) at 6h -> South (180°) at 12.5h -> West (280°) at 19h -> North (0°/360°) at midnight
  const azimuth = (((hour - 0.5) / 24) * 360 + 360) % 360;
  return {
    azimuth: Math.round(azimuth * 10) / 10,
    elevation: Math.round(clamp(elevation, -55, 72) * 10) / 10,
  };
}

/**
 * Infer approximate clock hour from real solar azimuth for scrubber initial indicator.
 */
export function estimateHourFromSun(azimuth: number, elevation: number, fallbackDate: Date = new Date()): number {
  if (!Number.isFinite(azimuth)) return fallbackDate.getHours() + fallbackDate.getMinutes() / 60;
  if (elevation < -12) return fallbackDate.getHours() + fallbackDate.getMinutes() / 60;
  return clamp(((azimuth / 360) * 24 + 0.5) % 24, 0, 23.95);
}

export function getWeatherAttenuation(condition: string): number {
  const c = String(condition || '').toLowerCase();
  if (!c || c === 'sunny' || c === 'clear-night') return 1;
  if (c === 'partlycloudy' || c === 'windy' || c === 'windy-variant') return 0.82;
  if (c === 'cloudy') return 0.58;
  if (c === 'fog') return 0.48;
  if (c === 'rainy' || c === 'snowy' || c === 'snowy-rainy') return 0.42;
  if (c === 'pouring' || c === 'lightning' || c === 'lightning-rainy' || c === 'hail') return 0.34;
  return 0.85;
}

/**
 * Compute complete physical lighting, shadow direction, sky palette, and Chinese phase label.
 */
export function computeSolarLighting(opts: {
  sun: Scene3DSunSnapshot;
  northAngle: number;
  weatherCondition?: string;
  simulatedHour?: number | null;
  darkMode?: boolean;
}): SolarLightingState {
  const simulated = typeof opts.simulatedHour === 'number' && Number.isFinite(opts.simulatedHour);
  const angles = simulated
    ? computeSolarAnglesForHour(opts.simulatedHour!)
    : { azimuth: opts.sun.azimuth, elevation: opts.sun.elevation };
  const hour = simulated
    ? ((opts.simulatedHour! % 24) + 24) % 24
    : estimateHourFromSun(angles.azimuth, angles.elevation);

  const weatherFactor = getWeatherAttenuation(opts.weatherCondition || '');
  const northOffset = Number.isFinite(opts.northAngle) ? opts.northAngle : 0;

  // Scene coordinates: +X = East, +Y = Up, +Z = South (so azimuth 180° = +Z, azimuth 90° = +X, azimuth 0° = -Z).
  // Rotating the house clockwise by northAngle shifts apparent sun azimuth counter-clockwise by northAngle.
  const relAzDeg = ((angles.azimuth - northOffset) % 360 + 360) % 360;
  const azRad = (relAzDeg * Math.PI) / 180;
  const el = angles.elevation;

  // For moonlight when sun is below horizon, place moon smoothly across the night sky so subtle architectural form stays legible.
  const effectiveElDeg = el >= -3 ? clamp(el, 4, 80) : clamp(28 + Math.abs(el) * 0.35, 22, 54);
  const effectiveAzRad = el >= -3 ? azRad : azRad + Math.PI;
  const elRad = (effectiveElDeg * Math.PI) / 180;

  const cosEl = Math.cos(elRad);
  const lx = Math.sin(effectiveAzRad) * cosEl;
  const ly = Math.sin(elRad);
  const lz = -Math.cos(effectiveAzRad) * cosEl;
  const len = Math.hypot(lx, ly, lz) || 1;
  const lightDir: [number, number, number] = [lx / len, ly / len, lz / len];

  // Smooth phase transitions based on solar elevation & morning/evening side
  const isMorning = angles.azimuth < 180;
  const dayFactor = clamp((el + 6) / 28, 0, 1);

  let phase: SolarLightingState['phase'];
  let phaseLabel: string;
  if (el < -8) {
    phase = 'night';
    phaseLabel = '夜晚 · 静谧月光';
  } else if (el < 2) {
    phase = isMorning ? 'dawn' : 'twilight';
    phaseLabel = isMorning ? '黎明 · 晨曦微露' : '暮光 · 蓝调时刻';
  } else if (el < 16) {
    phase = isMorning ? 'dawn' : 'sunset';
    phaseLabel = isMorning ? '清晨 · 暖金斜阳' : '黄昏 · 日落余晖';
  } else if (el < 44) {
    phase = isMorning ? 'morning' : 'afternoon';
    phaseLabel = isMorning ? '上午 · 明媚日光' : '午后 · 暖阳斜射';
  } else {
    phase = 'noon';
    phaseLabel = '正午 · 朗朗晴空';
  }

  if (weatherFactor <= 0.58) {
    const sky = opts.weatherCondition?.includes('snowy') ? '雪天漫射光'
      : opts.weatherCondition === 'fog' ? '雾中柔光'
      : opts.weatherCondition === 'cloudy' ? '云层柔光' : '阴雨天光';
    phaseLabel = phaseLabel.split(' · ')[0] + ' · ' + sky;
  }

  // Sun/moon direct color & ambient hemisphere colors
  const nightSun: [number, number, number] = [0.46, 0.58, 0.88];
  const goldenSun: [number, number, number] = [1.0, 0.68, 0.38];
  const noonSun: [number, number, number] = [1.0, 0.97, 0.91];

  let sunColor: [number, number, number];
  let sunIntensity: number;
  if (el < -3) {
    sunColor = nightSun;
    sunIntensity = 0.24 * lerp(0.85, 1.0, weatherFactor);
  } else if (el < 18) {
    const t = clamp((el + 3) / 21, 0, 1);
    sunColor = lerpRGB(nightSun, goldenSun, clamp(t * 1.4, 0, 1));
    sunIntensity = lerp(0.28, 1.08, t) * weatherFactor;
  } else {
    const t = clamp((el - 18) / 36, 0, 1);
    sunColor = lerpRGB(goldenSun, noonSun, t);
    sunIntensity = lerp(1.08, 1.32, t) * weatherFactor;
  }

  const nightAmbTop: [number, number, number] = [0.13, 0.17, 0.28];
  const goldenAmbTop: [number, number, number] = [0.58, 0.52, 0.62];
  const dayAmbTop: [number, number, number] = [0.74, 0.83, 0.96];

  const nightAmbBot: [number, number, number] = [0.08, 0.1, 0.16];
  const goldenAmbBot: [number, number, number] = [0.36, 0.29, 0.26];
  const dayAmbBot: [number, number, number] = [0.44, 0.43, 0.41];

  const tGolden = clamp((el + 6) / 18, 0, 1);
  const tDay = clamp((el - 12) / 30, 0, 1);
  const ambientTop = el < 12
    ? lerpRGB(nightAmbTop, goldenAmbTop, tGolden)
    : lerpRGB(goldenAmbTop, dayAmbTop, tDay);
  const ambientBottom = el < 12
    ? lerpRGB(nightAmbBot, goldenAmbBot, tGolden)
    : lerpRGB(goldenAmbBot, dayAmbBot, tDay);

  // Sky backdrop gradient tailored for both light and dark UI modes
  const skyNightTop: [number, number, number] = [0.06, 0.09, 0.17];
  const skyNightBot: [number, number, number] = [0.11, 0.16, 0.27];
  const skyGoldenTop: [number, number, number] = opts.darkMode ? [0.19, 0.18, 0.30] : [0.34, 0.46, 0.68];
  const skyGoldenBot: [number, number, number] = opts.darkMode ? [0.42, 0.26, 0.24] : [0.95, 0.72, 0.56];
  const skyDayTop: [number, number, number] = opts.darkMode ? [0.13, 0.22, 0.34] : [0.56, 0.76, 0.96];
  const skyDayBot: [number, number, number] = opts.darkMode ? [0.18, 0.27, 0.37] : [0.89, 0.94, 0.99];

  const skyTopRGB = el < 12
    ? lerpRGB(skyNightTop, skyGoldenTop, tGolden)
    : lerpRGB(skyGoldenTop, skyDayTop, tDay);
  const skyBotRGB = el < 12
    ? lerpRGB(skyNightBot, skyGoldenBot, tGolden)
    : lerpRGB(skyGoldenBot, skyDayBot, tDay);

  // Desaturate sky slightly in overcast / rain
  const grayTop = (skyTopRGB[0] + skyTopRGB[1] + skyTopRGB[2]) / 3;
  const grayBot = (skyBotRGB[0] + skyBotRGB[1] + skyBotRGB[2]) / 3;
  const cloudMix = clamp((1 - weatherFactor) * 0.75, 0, 0.55);
  const finalSkyTop = lerpRGB(skyTopRGB, [grayTop * 0.92, grayTop * 0.94, grayTop * 0.98], cloudMix);
  const finalSkyBot = lerpRGB(skyBotRGB, [grayBot * 0.92, grayBot * 0.94, grayBot * 0.97], cloudMix);

  const beamStrength = el > 2
    ? clamp(((el - 2) / 14), 0, 1) * weatherFactor
    : 0;

  return {
    azimuth: angles.azimuth,
    elevation: el,
    hour,
    simulated,
    lightDir,
    sunColor,
    sunIntensity,
    ambientTop,
    ambientBottom,
    skyTop: rgbToHex(finalSkyTop),
    skyBottom: rgbToHex(finalSkyBot),
    dayFactor,
    beamStrength,
    weatherFactor,
    phase,
    phaseLabel,
  };
}

/**
 * Project a sunlit trapezoidal beam onto a room's floor through a window wall,
 * dynamically clipped by curtain openness (0 = closed, 1 = fully open).
 */
export function computeSunBeamPolygon(
  room: { x: number; y: number; w: number; h: number },
  wall: Scene3DWallSide,
  lightDir: [number, number, number],
  coverOpenRatio: number,
  wallHeight = 1.55,
  sillHeight = 0.25,
  windowTop = 1.38,
): SunBeamQuad | null {
  const open = clamp(coverOpenRatio, 0, 1);
  if (open <= 0.03 || lightDir[1] <= 0.05) return null;

  // Outward normal of each wall in world (x, z) coordinates (+X East, +Z South, -Z North, -X West)
  let nx = 0;
  let nz = 0;
  if (wall === 'south') nz = 1;
  else if (wall === 'north') nz = -1;
  else if (wall === 'east') nx = 1;
  else nx = -1;

  // Sun must shine FROM outside the wall INTO the room (dot(lightDir, outwardNormal) > 0)
  const incidence = lightDir[0] * nx + lightDir[2] * nz;
  if (incidence <= 0.06) return null;

  // Window segment span (68% of wall length, narrowed from both sides by closed dual curtains)
  const baseMargin = 0.16;
  const maxSpan = 1 - baseMargin * 2;
  const openSpan = maxSpan * open;
  const startFrac = 0.5 - openSpan / 2;
  const endFrac = 0.5 + openSpan / 2;

  let ax = 0;
  let az = 0;
  let bx = 0;
  let bz = 0;
  if (wall === 'south') {
    ax = room.x + room.w * startFrac;
    bx = room.x + room.w * endFrac;
    az = bz = room.y + room.h - 0.08;
  } else if (wall === 'north') {
    ax = room.x + room.w * startFrac;
    bx = room.x + room.w * endFrac;
    az = bz = room.y + 0.08;
  } else if (wall === 'east') {
    ax = bx = room.x + room.w - 0.08;
    az = room.y + room.h * startFrac;
    bz = room.y + room.h * endFrac;
  } else {
    ax = bx = room.x + 0.08;
    az = room.y + room.h * startFrac;
    bz = room.y + room.h * endFrac;
  }

  // Projection vector along floor (opposite of lightDir horizontal component, scaled by height / lightDir.y)
  const clampedSinEl = Math.max(0.24, lightDir[1]);
  const nearScale = sillHeight / clampedSinEl;
  const farScale = Math.min(windowTop / clampedSinEl, Math.max(room.w, room.h) * 1.15);
  const dx = -lightDir[0];
  const dz = -lightDir[2];

  const pad = 0.1;
  const minX = room.x + pad;
  const maxX = room.x + room.w - pad;
  const minZ = room.y + pad;
  const maxZ = room.y + room.h - pad;

  const clampPt = (px: number, pz: number): [number, number] => [
    clamp(px, minX, maxX),
    clamp(pz, minZ, maxZ),
  ];

  const p0 = clampPt(ax + dx * nearScale, az + dz * nearScale);
  const p1 = clampPt(bx + dx * nearScale, bz + dz * nearScale);
  const p2 = clampPt(bx + dx * farScale, bz + dz * farScale);
  const p3 = clampPt(ax + dx * farScale, az + dz * farScale);

  // Degenerate polygon check
  const area = Math.abs(
    (p0[0] * p1[1] - p1[0] * p0[1]) +
    (p1[0] * p2[1] - p2[0] * p1[1]) +
    (p2[0] * p3[1] - p3[0] * p2[1]) +
    (p3[0] * p0[1] - p0[0] * p3[1]),
  ) * 0.5;
  if (area < 0.02 || wallHeight <= 0) return null;

  const intensity = clamp(incidence * 1.15 * open, 0.05, 1);
  return {
    points: [p0, p1, p2, p3],
    intensity,
  };
}

export function formatHourToClock(hour: number): string {
  const normalized = ((hour % 24) + 24) % 24;
  const totalMinutes = Math.round(normalized * 60) % (24 * 60);
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}
