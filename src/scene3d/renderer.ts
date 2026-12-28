import { ALL_FLOORS_LEVEL } from './floorplan-layout';
import { computeSunBeamPolygon } from './solar-math';
import type {
  Scene3DCameraPreset,
  Scene3DRoomModel,
  Scene3DSnapshot,
  Scene3DStyle,
  Scene3DWallSide,
  SolarLightingState,
} from './types';

// ─── Lightweight Matrix4 / Vec3 Math ───────────────────────────────────────

type Mat4 = Float32Array;
type Vec3 = [number, number, number];

function mat4Identity(): Mat4 {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function mat4Multiply(a: Mat4, b: Mat4): Mat4 {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / Math.max(0.1, aspect);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4Ortho(left: number, right: number, bottom: number, top: number, near: number, far: number): Mat4 {
  const out = new Float32Array(16);
  const lr = 1 / (left - right);
  const bt = 1 / (bottom - top);
  const nf = 1 / (near - far);
  out[0] = -2 * lr;
  out[5] = -2 * bt;
  out[10] = 2 * nf;
  out[12] = (left + right) * lr;
  out[13] = (top + bottom) * bt;
  out[14] = (far + near) * nf;
  out[15] = 1;
  return out;
}

function mat4LookAt(eye: Vec3, center: Vec3, up: Vec3): Mat4 {
  let zx = eye[0] - center[0];
  let zy = eye[1] - center[1];
  let zz = eye[2] - center[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz);
  if (len < 1e-5) {
    xx = 1; xy = 0; xz = 0;
  } else {
    xx /= len; xy /= len; xz /= len;
  }

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const out = mat4Identity();
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

function mat4Invert(m: Mat4): Mat4 | null {
  const inv = new Float32Array(16);
  inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
  inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
  inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
  inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
  inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
  inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
  inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
  inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
  inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
  inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
  inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
  inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
  inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
  inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
  inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
  inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];
  const det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12];
  if (Math.abs(det) < 1e-8) return null;
  const invDet = 1 / det;
  for (let i = 0; i < 16; i++) inv[i] *= invDet;
  return inv;
}

function projectToScreen(
  x: number,
  y: number,
  z: number,
  vp: Mat4,
  width: number,
  height: number,
): { x: number; y: number; visible: boolean; ndcZ: number } {
  const cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12];
  const cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13];
  const cz = vp[2] * x + vp[6] * y + vp[10] * z + vp[14];
  const cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
  if (cw <= 0.001) return { x: -9999, y: -9999, visible: false, ndcZ: 2 };
  const ndcX = cx / cw;
  const ndcY = cy / cw;
  const ndcZ = cz / cw;
  return {
    x: (ndcX * 0.5 + 0.5) * width,
    y: (0.5 - ndcY * 0.5) * height,
    visible: ndcZ >= -1 && ndcZ <= 1,
    ndcZ,
  };
}

// ─── Architectural Art Style Palettes ──────────────────────────────────────

interface StylePalette {
  plinth: Vec3;
  floor: Vec3;
  floorAlt: Vec3;
  wall: Vec3;
  wallCap: Vec3;
  frame: Vec3;
  curtain: Vec3;
  sofa: Vec3;
  wood: Vec3;
  bedding: Vec3;
  rug: Vec3;
  accent: Vec3;
  glass: [number, number, number, number];
  skyTint?: [string, string];
}

const STYLE_PALETTES: Record<Scene3DStyle, StylePalette> = {
  architectural: {
    plinth: [0.80, 0.82, 0.86],
    floor: [0.87, 0.84, 0.79],
    floorAlt: [0.83, 0.85, 0.87],
    wall: [0.95, 0.94, 0.92],
    wallCap: [0.99, 0.99, 0.98],
    frame: [0.32, 0.36, 0.42],
    curtain: [0.92, 0.90, 0.86],
    sofa: [0.40, 0.45, 0.54],
    wood: [0.68, 0.55, 0.41],
    bedding: [0.93, 0.94, 0.97],
    rug: [0.78, 0.76, 0.73],
    accent: [0.31, 0.43, 0.97],
    glass: [0.62, 0.82, 0.98, 0.30],
  },
  nordic_warm: {
    plinth: [0.78, 0.73, 0.66],
    floor: [0.78, 0.65, 0.49],
    floorAlt: [0.84, 0.80, 0.74],
    wall: [0.96, 0.93, 0.88],
    wallCap: [0.99, 0.97, 0.93],
    frame: [0.46, 0.35, 0.26],
    curtain: [0.95, 0.91, 0.84],
    sofa: [0.74, 0.58, 0.48],
    wood: [0.58, 0.42, 0.28],
    bedding: [0.96, 0.92, 0.87],
    rug: [0.86, 0.79, 0.70],
    accent: [0.82, 0.47, 0.24],
    glass: [0.72, 0.85, 0.94, 0.28],
  },
  midnight_glass: {
    plinth: [0.11, 0.14, 0.20],
    floor: [0.19, 0.22, 0.29],
    floorAlt: [0.16, 0.20, 0.26],
    wall: [0.27, 0.31, 0.40],
    wallCap: [0.46, 0.55, 0.72],
    frame: [0.14, 0.17, 0.24],
    curtain: [0.38, 0.42, 0.52],
    sofa: [0.32, 0.38, 0.50],
    wood: [0.44, 0.34, 0.26],
    bedding: [0.42, 0.47, 0.58],
    rug: [0.24, 0.28, 0.37],
    accent: [0.38, 0.65, 0.98],
    glass: [0.35, 0.68, 0.98, 0.40],
    skyTint: ['#090E1A', '#172033'],
  },
  blueprint_cad: {
    plinth: [0.06, 0.13, 0.27],
    floor: [0.09, 0.20, 0.38],
    floorAlt: [0.08, 0.17, 0.33],
    wall: [0.15, 0.33, 0.58],
    wallCap: [0.46, 0.86, 1.0],
    frame: [0.35, 0.78, 0.98],
    curtain: [0.24, 0.54, 0.82],
    sofa: [0.19, 0.42, 0.68],
    wood: [0.22, 0.48, 0.76],
    bedding: [0.28, 0.58, 0.86],
    rug: [0.12, 0.27, 0.48],
    accent: [0.36, 0.90, 1.0],
    glass: [0.40, 0.88, 1.0, 0.38],
    skyTint: ['#071326', '#102A4C'],
  },
};

// ─── Dynamic Mesh Builder ──────────────────────────────────────────────────

// Vertex format: [px, py, pz, nx, ny, nz, r, g, b, alphaOrFlag]
// Opaque pass uses slot 9 as emissive flag (0 = lit surface, 1 = emissive).
// Transparent pass uses slot 9 as alpha (0..1).
class GeometryBuffer {
  data: number[] = [];

  pushQuad(
    a: Vec3,
    b: Vec3,
    c: Vec3,
    d: Vec3,
    n: Vec3,
    col: Vec3,
    meta = 0,
  ) {
    this.pushVert(a, n, col, meta);
    this.pushVert(b, n, col, meta);
    this.pushVert(c, n, col, meta);
    this.pushVert(a, n, col, meta);
    this.pushVert(c, n, col, meta);
    this.pushVert(d, n, col, meta);
  }

  private pushVert(p: Vec3, n: Vec3, col: Vec3, meta: number) {
    this.data.push(p[0], p[1], p[2], n[0], n[1], n[2], col[0], col[1], col[2], meta);
  }

  pushBox(
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number,
    col: Vec3,
    meta = 0,
    topCol?: Vec3,
  ) {
    if (x1 <= x0 || y1 <= y0 || z1 <= z0) return;
    const tc = topCol || col;
    // +Y top
    this.pushQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], tc, meta);
    // -Y bottom
    this.pushQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], col, meta);
    // +Z south
    this.pushQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], col, meta);
    // -Z north
    this.pushQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], col, meta);
    // +X east
    this.pushQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], col, meta);
    // -X west
    this.pushQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], col, meta);
  }

  pushRotatedFlatBox(
    cx: number,
    cy: number,
    cz: number,
    length: number,
    width: number,
    thickness: number,
    angleRad: number,
    col: Vec3,
    meta = 0,
  ) {
    const ca = Math.cos(angleRad);
    const sa = Math.sin(angleRad);
    const hl = length / 2;
    const hw = width / 2;
    const ht = thickness / 2;
    const rot = (lx: number, lz: number, y: number): Vec3 => [
      cx + lx * ca - lz * sa,
      cy + y,
      cz + lx * sa + lz * ca,
    ];
    const t0 = rot(-hl, -hw, ht);
    const t1 = rot(hl, -hw, ht);
    const t2 = rot(hl, hw, ht);
    const t3 = rot(-hl, hw, ht);
    const b0 = rot(-hl, -hw, -ht);
    const b1 = rot(hl, -hw, -ht);
    const b2 = rot(hl, hw, -ht);
    const b3 = rot(-hl, hw, -ht);
    this.pushQuad(t3, t2, t1, t0, [0, 1, 0], col, meta);
    this.pushQuad(b0, b1, b2, b3, [0, -1, 0], col, meta);
    this.pushQuad(b3, b2, t2, t3, [-sa, 0, ca], col, meta);
    this.pushQuad(b1, b0, t0, t1, [sa, 0, -ca], col, meta);
    this.pushQuad(b2, b1, t1, t2, [ca, 0, sa], col, meta);
    this.pushQuad(b0, b3, t3, t0, [-ca, 0, -sa], col, meta);
  }

  get vertexCount(): number {
    return this.data.length / 10;
  }
}

// ─── WebGL2 Shaders ────────────────────────────────────────────────────────

const SHADOW_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
uniform mat4 uLightVP;
void main() {
  gl_Position = uLightVP * vec4(aPos, 1.0);
}`;

const SHADOW_FS = `#version 300 es
precision mediump float;
void main() {}`;

const MAIN_VS = `#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec3 aColor;
layout(location = 3) in float aMeta;

uniform mat4 uViewProj;
uniform mat4 uLightVP;

out vec3 vWorldPos;
out vec3 vNormal;
out vec3 vColor;
out float vMeta;
out vec4 vShadowCoord;

void main() {
  vWorldPos = aPos;
  vNormal = aNormal;
  vColor = aColor;
  vMeta = aMeta;
  vShadowCoord = uLightVP * vec4(aPos, 1.0);
  gl_Position = uViewProj * vec4(aPos, 1.0);
}`;

const MAX_POINT_LIGHTS = 12;

const MAIN_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vNormal;
in vec3 vColor;
in float vMeta;
in vec4 vShadowCoord;

uniform vec3 uCameraPos;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform float uSunIntensity;
uniform vec3 uAmbientTop;
uniform vec3 uAmbientBottom;
uniform sampler2D uShadowMap;
uniform float uShadowEnabled;
uniform float uTransparentPass;
uniform float uIsBlueprint;
uniform int uLightCount;
uniform vec4 uLightPosInt[${MAX_POINT_LIGHTS}];
uniform vec4 uLightColor[${MAX_POINT_LIGHTS}];
uniform vec4 uLightBounds[${MAX_POINT_LIGHTS}];

out vec4 fragColor;

float computeShadow(vec4 sc, vec3 N, vec3 L) {
  if (uShadowEnabled < 0.5) return 1.0;
  vec3 proj = sc.xyz / max(sc.w, 0.0001);
  proj = proj * 0.5 + 0.5;
  if (proj.x < 0.01 || proj.x > 0.99 || proj.y < 0.01 || proj.y > 0.99 || proj.z > 0.995) {
    return 1.0;
  }
  float ndotl = max(dot(N, L), 0.0);
  float bias = max(0.0026 * (1.0 - ndotl), 0.0009);
  vec2 texel = vec2(1.0 / 1024.0);
  float lit = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      float depth = texture(uShadowMap, proj.xy + vec2(float(x), float(y)) * texel).r;
      lit += (proj.z - bias <= depth) ? 1.0 : 0.0;
    }
  }
  return lit / 9.0;
}

void main() {
  if (uTransparentPass > 0.5) {
    fragColor = vec4(vColor, clamp(vMeta, 0.0, 1.0));
    return;
  }

  // Emissive lamps / glows bypass directional shading
  if (vMeta > 0.5) {
    fragColor = vec4(vColor * 1.15, 1.0);
    return;
  }

  vec3 N = normalize(vNormal);
  vec3 L = normalize(uSunDir);
  vec3 V = normalize(uCameraPos - vWorldPos);
  vec3 H = normalize(L + V);

  // Sky-ground hemisphere ambient + gentle architectural crevice AO near floor
  float hemi = N.y * 0.5 + 0.5;
  vec3 ambient = mix(uAmbientBottom, uAmbientTop, hemi);
  float floorAO = mix(0.84, 1.0, smoothstep(0.0, 0.28, vWorldPos.y));
  ambient *= floorAO;

  // Directional sun/moon light with 3x3 PCF soft shadows
  float ndotl = max(dot(N, L), 0.0);
  float shadow = ndotl > 0.001 ? computeShadow(vShadowCoord, N, L) : 0.0;
  float spec = pow(max(dot(N, H), 0.0), 32.0) * 0.14 * shadow * ndotl;
  vec3 direct = (uSunColor * (ndotl * uSunIntensity * shadow)) + (uSunColor * spec * uSunIntensity);

  // Per-room colored point lights bounded cleanly to each room footprint
  vec3 roomLights = vec3(0.0);
  for (int i = 0; i < ${MAX_POINT_LIGHTS}; i++) {
    if (i >= uLightCount) break;
    vec3 lp = uLightPosInt[i].xyz;
    float intensity = uLightPosInt[i].w;
    if (intensity <= 0.005) continue;
    vec4 b = uLightBounds[i];
    float mx = smoothstep(b.x - 0.18, b.x + 0.12, vWorldPos.x) * (1.0 - smoothstep(b.z - 0.12, b.z + 0.18, vWorldPos.x));
    float mz = smoothstep(b.y - 0.18, b.y + 0.12, vWorldPos.z) * (1.0 - smoothstep(b.w - 0.12, b.w + 0.18, vWorldPos.z));
    float mask = mx * mz;
    if (mask <= 0.002) continue;

    vec3 toL = lp - vWorldPos;
    float distSq = dot(toL, toL) + 0.35;
    vec3 lDir = normalize(toL);
    // Soft wrap diffuse so ceiling lights softly bounce off inner walls and furniture
    float wrapNdotL = clamp((dot(N, lDir) + 0.35) / 1.35, 0.0, 1.0);
    float atten = intensity * 2.15 / distSq;
    roomLights += uLightColor[i].rgb * (wrapNdotL * atten * mask);
  }

  vec3 color = vColor * (ambient * 0.85 + direct + roomLights);

  // Subtle blueprint CAD grid lines on floors
  if (uIsBlueprint > 0.5 && N.y > 0.85) {
    vec2 g = abs(fract(vWorldPos.xz * 2.0 - 0.5) - 0.5) / max(fwidth(vWorldPos.xz * 2.0), vec2(0.01));
    float line = 1.0 - min(min(g.x, g.y), 1.0);
    color += vec3(0.22, 0.68, 0.96) * line * 0.22;
  }

  // Soft architectural tone mapping
  color = color / (color + vec3(0.82)) * 1.38;
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 1.08));
  fragColor = vec4(color, 1.0);
}`;

// ─── Renderer Class ────────────────────────────────────────────────────────

export interface CameraState {
  yaw: number;      // radians around Y
  pitch: number;    // radians above horizon
  distance: number; // world units
  targetX: number;
  targetZ: number;
}

export interface RoomLabelProjection {
  area_id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface SceneRenderState {
  snapshot: Scene3DSnapshot;
  activeFloor: number;
  style: Scene3DStyle;
  solar: SolarLightingState;
  camera: CameraState;
  selectedAreaId: string | null;
  hoveredAreaId: string | null;
  /** Smoothed animated cover positions by area_id (0..1) */
  animatedCovers: Record<string, number>;
  /** Smoothed animated light intensities by area_id (0..1) */
  animatedLights: Record<string, number>;
  /** Elapsed time in seconds for rotating fans & subtle climate airflow */
  elapsedSec: number;
  /** Vertical spacing (meters) between stacked floors in `全部` mode (default 2.9m) */
  floorSpacing?: number;
  /** Optional normalized glTF 2.0 (.glb) triangle mesh vertices (10 floats/vert) */
  customModelVertices?: Float32Array | null;
}

export const DEFAULT_FLOOR_STACK_STEP = 2.9;

function getFloorOffsets(snapshot: Scene3DSnapshot, activeFloor: number, floorSpacing = DEFAULT_FLOOR_STACK_STEP): Map<number, number> {
  const map = new Map<number, number>();
  if (activeFloor !== ALL_FLOORS_LEVEL) {
    map.set(activeFloor, 0);
    return map;
  }
  const levels = Array.from(new Set(snapshot.rooms.map(r => r.floor))).sort((a, b) => a - b);
  levels.forEach((lvl, idx) => map.set(lvl, idx * floorSpacing));
  return map;
}

function getVisibleRooms(snapshot: Scene3DSnapshot, activeFloor: number): Scene3DRoomModel[] {
  if (activeFloor === ALL_FLOORS_LEVEL) return snapshot.rooms;
  const list = snapshot.rooms.filter(r => r.floor === activeFloor);
  return list.length ? list : snapshot.rooms;
}

export function getPresetCameraAngles(preset: Scene3DCameraPreset, bounds: Scene3DSnapshot['bounds']): CameraState {
  const span = Math.max(bounds.width, bounds.depth, 3.6);
  const cx = (bounds.minX + bounds.maxX) / 2;
  const cz = (bounds.minY + bounds.maxY) / 2;
  if (preset === 'top') {
    return { yaw: 0.001, pitch: 1.42, distance: span * 1.50, targetX: cx, targetZ: cz };
  }
  if (preset === 'low') {
    return { yaw: 0.56, pitch: 0.48, distance: span * 1.38, targetX: cx, targetZ: cz - 0.1 };
  }
  return { yaw: 0.64, pitch: 0.78, distance: span * 1.44, targetX: cx, targetZ: cz - 0.06 };
}

export class Scene3DRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private ctx2d: CanvasRenderingContext2D | null = null;
  private width = 640;
  private height = 380;
  private dpr = 1;

  // WebGL resources
  private mainProg: WebGLProgram | null = null;
  private shadowProg: WebGLProgram | null = null;
  private shadowFbo: WebGLFramebuffer | null = null;
  private shadowTex: WebGLTexture | null = null;
  private opaqueVao: WebGLVertexArrayObject | null = null;
  private opaqueVbo: WebGLBuffer | null = null;
  private transVao: WebGLVertexArrayObject | null = null;
  private transVbo: WebGLBuffer | null = null;
  private lastViewProj: Mat4 = mat4Identity();
  private lastInvViewProj: Mat4 | null = null;

  public readonly backend: 'webgl2' | 'canvas2d';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = this.tryInitWebGL2(canvas);
    if (gl) {
      this.gl = gl;
      this.backend = 'webgl2';
    } else {
      this.ctx2d = canvas.getContext('2d');
      this.backend = 'canvas2d';
    }
  }

  private tryInitWebGL2(canvas: HTMLCanvasElement): WebGL2RenderingContext | null {
    try {
      const gl = canvas.getContext('webgl2', {
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
        preserveDrawingBuffer: false,
      });
      if (!gl) return null;

      const mainProg = this.createProgram(gl, MAIN_VS, MAIN_FS);
      const shadowProg = this.createProgram(gl, SHADOW_VS, SHADOW_FS);
      if (!mainProg || !shadowProg) return null;
      this.mainProg = mainProg;
      this.shadowProg = shadowProg;

      // Shadow depth framebuffer (1024x1024)
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1024, 1024, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (status === gl.FRAMEBUFFER_COMPLETE) {
        this.shadowFbo = fbo;
        this.shadowTex = tex;
      }

      const setupVao = () => {
        const vao = gl.createVertexArray();
        const vbo = gl.createBuffer();
        gl.bindVertexArray(vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        const stride = 10 * 4;
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 6 * 4);
        gl.enableVertexAttribArray(3);
        gl.vertexAttribPointer(3, 1, gl.FLOAT, false, stride, 9 * 4);
        gl.bindVertexArray(null);
        return { vao, vbo };
      };

      const op = setupVao();
      this.opaqueVao = op.vao;
      this.opaqueVbo = op.vbo;
      const tr = setupVao();
      this.transVao = tr.vao;
      this.transVbo = tr.vbo;

      return gl;
    } catch {
      return null;
    }
  }

  private createProgram(gl: WebGL2RenderingContext, vsSrc: string, fsSrc: string): WebGLProgram | null {
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    if (!prog) return null;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }
    return prog;
  }

  public resize(cssWidth: number, cssHeight: number): void {
    const w = Math.max(200, Math.round(cssWidth));
    const h = Math.max(180, Math.round(cssHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === this.width && h === this.height && dpr === this.dpr) return;
    this.width = w;
    this.height = h;
    this.dpr = dpr;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
  }

  public getRoomFloorCenterWorld(room: Scene3DRoomModel): Vec3 {
    return [room.x + room.w / 2, 0.35, room.y + room.h / 2];
  }

  public pickRoomAt(clientX: number, clientY: number, rooms: Scene3DRoomModel[], floorOffsets?: Map<number, number>): string | null {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ny = 1 - ((clientY - rect.top) / rect.height) * 2;
    const inv = this.lastInvViewProj;
    if (!inv) return null;

    const unproject = (ndcZ: number): Vec3 => {
      const x = inv[0] * nx + inv[4] * ny + inv[8] * ndcZ + inv[12];
      const y = inv[1] * nx + inv[5] * ny + inv[9] * ndcZ + inv[13];
      const z = inv[2] * nx + inv[6] * ny + inv[10] * ndcZ + inv[14];
      const w = inv[3] * nx + inv[7] * ny + inv[11] * ndcZ + inv[15];
      const iw = Math.abs(w) > 1e-6 ? 1 / w : 1;
      return [x * iw, y * iw, z * iw];
    };

    const nearPt = unproject(-1);
    const farPt = unproject(1);
    const dy = farPt[1] - nearPt[1];
    if (Math.abs(dy) < 1e-5) return null;

    // Test floor planes top-to-bottom so upper stacked floors win picking naturally
    const sorted = [...rooms].sort((a, b) => (floorOffsets?.get(b.floor) ?? 0) - (floorOffsets?.get(a.floor) ?? 0));
    for (const room of sorted) {
      const planeY = 0.25 + (floorOffsets?.get(room.floor) ?? 0);
      const t = (planeY - nearPt[1]) / dy;
      if (t < 0) continue;
      const hitX = nearPt[0] + (farPt[0] - nearPt[0]) * t;
      const hitZ = nearPt[2] + (farPt[2] - nearPt[2]) * t;
      if (hitX >= room.x && hitX <= room.x + room.w && hitZ >= room.y && hitZ <= room.y + room.h) {
        return room.area_id;
      }
    }
    return null;
  }

  public render(state: SceneRenderState): RoomLabelProjection[] {
    const rooms = getVisibleRooms(state.snapshot, state.activeFloor);
    const floorOffsets = getFloorOffsets(state.snapshot, state.activeFloor, state.floorSpacing ?? DEFAULT_FLOOR_STACK_STEP);
    const maxOffset = Math.max(0, ...Array.from(floorOffsets.values()));

    const { camera } = state;
    const aspect = this.width / Math.max(1, this.height);
    const stackLift = state.activeFloor === ALL_FLOORS_LEVEL ? maxOffset * 0.48 : 0;
    const distScale = state.activeFloor === ALL_FLOORS_LEVEL ? 1 + Math.min(0.85, maxOffset * 0.14) : 1;
    const dist = camera.distance * distScale;
    const eye: Vec3 = [
      camera.targetX + Math.sin(camera.yaw) * Math.cos(camera.pitch) * dist,
      Math.sin(camera.pitch) * dist + 0.4 + stackLift,
      camera.targetZ + Math.cos(camera.yaw) * Math.cos(camera.pitch) * dist,
    ];
    const proj = mat4Perspective((36 * Math.PI) / 180, aspect, 0.2, 120);
    const view = mat4LookAt(eye, [camera.targetX, 0.32 + stackLift, camera.targetZ], [0, 1, 0]);
    const vp = mat4Multiply(proj, view);
    this.lastViewProj = vp;
    this.lastInvViewProj = mat4Invert(vp);

    if (this.gl) {
      this.renderWebGL2(state, rooms, floorOffsets, eye, vp);
    } else if (this.ctx2d) {
      this.renderCanvas2D(state, rooms, floorOffsets, vp);
    }

    return rooms.map(room => {
      const yOff = floorOffsets.get(room.floor) ?? 0;
      const p = projectToScreen(room.x + room.w / 2, 1.56 + yOff, room.y + room.h / 2, vp, this.width, this.height);
      return { area_id: room.area_id, x: p.x, y: p.y, visible: p.visible };
    });
  }

  // ─── Geometry Assembly ───────────────────────────────────────────────────

  private buildSceneGeometry(
    state: SceneRenderState,
    rooms: Scene3DRoomModel[],
    floorOffsets: Map<number, number>,
  ): {
    opaque: GeometryBuffer;
    trans: GeometryBuffer;
    pointLights: Array<{ pos: Vec3; intensity: number; color: Vec3; bounds: [number, number, number, number] }>;
    bounds: { minX: number; minZ: number; maxX: number; maxZ: number };
  } {
    const pal = STYLE_PALETTES[state.style] || STYLE_PALETTES.architectural;
    const opaque = new GeometryBuffer();
    const trans = new GeometryBuffer();
    const pointLights: Array<{ pos: Vec3; intensity: number; color: Vec3; bounds: [number, number, number, number] }> = [];

    let minX = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxZ = -Infinity;
    for (const r of rooms) {
      minX = Math.min(minX, r.x);
      minZ = Math.min(minZ, r.y);
      maxX = Math.max(maxX, r.x + r.w);
      maxZ = Math.max(maxZ, r.y + r.h);
    }
    if (!Number.isFinite(minX)) {
      minX = 0; minZ = 0; maxX = 4; maxZ = 3;
    }

    const pad = 0.55;

    // When a custom external .glb 3D model is loaded, render the GLB mesh directly on the stage plinth
    if (state.customModelVertices && state.customModelVertices.length >= 30) {
      opaque.pushBox(minX - pad, -0.22, minZ - pad, maxX + pad, 0, maxZ + pad, pal.plinth);
      for (let i = 0; i < state.customModelVertices.length; i++) {
        opaque.data.push(state.customModelVertices[i]);
      }
      // Keep dynamic room lights active so HA light toggles still illuminate the imported .glb model!
      for (const room of rooms) {
        const activeLights = room.lights.filter(l => l.on);
        let avgR = 0; let avgG = 0; let avgB = 0; let pwr = 0;
        for (const l of activeLights) {
          const p = Math.max(0.15, l.brightness);
          avgR += l.rgb[0] * p; avgG += l.rgb[1] * p; avgB += l.rgb[2] * p; pwr += p;
        }
        const smoothLight = state.animatedLights[room.area_id] ?? (pwr > 0 ? Math.min(1.2, 0.45 + pwr * 0.45) : 0);
        if (smoothLight > 0.01 && pointLights.length < MAX_POINT_LIGHTS) {
          pointLights.push({
            pos: [room.x + room.w / 2, 1.35 + (floorOffsets.get(room.floor) ?? 0), room.y + room.h / 2],
            intensity: smoothLight * (1.28 - state.solar.dayFactor * 0.35),
            color: pwr > 0 ? [avgR / pwr, avgG / pwr, avgB / pwr] : [1, 0.88, 0.68],
            bounds: [room.x, room.y, room.x + room.w, room.y + room.h],
          });
        }
      }
      return { opaque, trans, pointLights, bounds: { minX, minZ, maxX, maxZ } };
    }

    // Architectural base plinth slab per visible floor (so basement / duplex stack reads cleanly)
    const uniqueFloors = Array.from(new Set(rooms.map(r => r.floor))).sort((a, b) => a - b);
    for (const lvl of uniqueFloors) {
      const yOff = floorOffsets.get(lvl) ?? 0;
      const lvlRooms = rooms.filter(r => r.floor === lvl);
      let fMinX = Infinity; let fMinZ = Infinity; let fMaxX = -Infinity; let fMaxZ = -Infinity;
      for (const r of lvlRooms) {
        fMinX = Math.min(fMinX, r.x); fMinZ = Math.min(fMinZ, r.y);
        fMaxX = Math.max(fMaxX, r.x + r.w); fMaxZ = Math.max(fMaxZ, r.y + r.h);
      }
      if (Number.isFinite(fMinX)) {
        const plinthCol: Vec3 = lvl < 0
          ? [pal.plinth[0] * 0.80, pal.plinth[1] * 0.82, pal.plinth[2] * 0.88]
          : pal.plinth;
        opaque.pushBox(fMinX - pad, yOff - 0.16, fMinZ - pad, fMaxX + pad, yOff, fMaxZ + pad, plinthCol);
      }
    }

    const wallH = 1.48;
    const wallT = 0.10;
    const sillH = 0.28;
    const winTop = 1.32;

    for (const room of rooms) {
      const yOff = floorOffsets.get(room.floor) ?? 0;
      const oStart = opaque.data.length;
      const tStart = trans.data.length;
      const isSelected = room.area_id === state.selectedAreaId;
      const isHovered = room.area_id === state.hoveredAreaId;

      // Aggregate room lights
      const activeLights = room.lights.filter(l => l.on);
      let avgR = 0;
      let avgG = 0;
      let avgB = 0;
      let targetLightPower = 0;
      for (const l of activeLights) {
        const p = Math.max(0.15, l.brightness);
        avgR += l.rgb[0] * p;
        avgG += l.rgb[1] * p;
        avgB += l.rgb[2] * p;
        targetLightPower += p;
      }
      const lightColor: Vec3 = targetLightPower > 0
        ? [avgR / targetLightPower, avgG / targetLightPower, avgB / targetLightPower]
        : [1.0, 0.88, 0.68];
      const smoothLight = state.animatedLights[room.area_id] ?? (targetLightPower > 0 ? Math.min(1.2, 0.45 + targetLightPower * 0.45) : 0);

      if (smoothLight > 0.01 && pointLights.length < MAX_POINT_LIGHTS) {
        pointLights.push({
          pos: [room.x + room.w / 2, 1.24 + yOff, room.y + room.h / 2],
          intensity: smoothLight * (1.28 - state.solar.dayFactor * 0.35),
          color: lightColor,
          bounds: [room.x, room.y, room.x + room.w, room.y + room.h],
        });
      }

      // Smooth curtain openness (1 = fully open / clear glass, 0 = fully closed)
      const coverOpen = room.covers.length > 0
        ? (state.animatedCovers[room.area_id] ?? (room.covers.reduce((s, c) => s + c.position, 0) / room.covers.length / 100))
        : 1.0;

      // Floor slab (bathroom/balcony use subtle alternate material)
      const floorCol = (room.room_type === 'bathroom' || room.room_type === 'kitchen')
        ? pal.floorAlt
        : room.room_type === 'balcony'
          ? pal.wood
          : pal.floor;
      opaque.pushBox(room.x + 0.03, 0, room.y + 0.03, room.x + room.w - 0.03, 0.06, room.y + room.h - 0.03, floorCol);

      // Selected / hovered architectural highlight perimeter
      if (isSelected || isHovered) {
        const hlAlpha = isSelected ? 0.55 : 0.28;
        const hlH = 0.068;
        const bw = 0.055;
        trans.pushQuad([room.x + 0.04, hlH, room.y + 0.04], [room.x + room.w - 0.04, hlH, room.y + 0.04], [room.x + room.w - 0.04, hlH, room.y + 0.04 + bw], [room.x + 0.04, hlH, room.y + 0.04 + bw], [0, 1, 0], pal.accent, hlAlpha);
        trans.pushQuad([room.x + 0.04, hlH, room.y + room.h - 0.04 - bw], [room.x + room.w - 0.04, hlH, room.y + room.h - 0.04 - bw], [room.x + room.w - 0.04, hlH, room.y + room.h - 0.04], [room.x + 0.04, hlH, room.y + room.h - 0.04], [0, 1, 0], pal.accent, hlAlpha);
        trans.pushQuad([room.x + 0.04, hlH, room.y + 0.04], [room.x + 0.04 + bw, hlH, room.y + 0.04], [room.x + 0.04 + bw, hlH, room.y + room.h - 0.04], [room.x + 0.04, hlH, room.y + room.h - 0.04], [0, 1, 0], pal.accent, hlAlpha);
        trans.pushQuad([room.x + room.w - 0.04 - bw, hlH, room.y + 0.04], [room.x + room.w - 0.04, hlH, room.y + 0.04], [room.x + room.w - 0.04, hlH, room.y + room.h - 0.04], [room.x + room.w - 0.04 - bw, hlH, room.y + room.h - 0.04], [0, 1, 0], pal.accent, hlAlpha);
      }

      // 4 walls with optional windows + animated dual curtains + projected floor sunbeam
      const walls: Scene3DWallSide[] = ['north', 'south', 'east', 'west'];
      for (const side of walls) {
        const hasWin = room.windows.includes(side);
        this.appendWallAndWindow(
          opaque,
          trans,
          room,
          side,
          hasWin,
          coverOpen,
          smoothLight,
          lightColor,
          pal,
          state.solar,
          wallH,
          wallT,
          sillH,
          winTop,
        );
      }

      // Minimalist designer furniture
      this.appendRoomFurniture(opaque, trans, room, pal, smoothLight, lightColor);

      // Ceiling pendant / lamp emissive fixture
      const lx = room.x + room.w / 2;
      const lz = room.y + room.h / 2;
      const fixtureCol: Vec3 = smoothLight > 0.05
        ? [
          Math.min(1, lightColor[0] * (0.92 + smoothLight * 0.35)),
          Math.min(1, lightColor[1] * (0.92 + smoothLight * 0.35)),
          Math.min(1, lightColor[2] * (0.92 + smoothLight * 0.35)),
        ]
        : [0.68, 0.70, 0.74];
      opaque.pushBox(lx - 0.11, wallH - 0.08, lz - 0.11, lx + 0.11, wallH - 0.025, lz + 0.11, fixtureCol, smoothLight > 0.05 ? 1 : 0);

      // Lightweight Fan Accent: sleek 3-blade rotating fan when fan.* exists
      if (room.fans.length > 0) {
        const activeFan = room.fans.find(f => f.on);
        const speedFactor = activeFan ? Math.max(0.35, activeFan.percentage / 100) : 0;
        const spin = activeFan ? state.elapsedSec * (4.2 + speedFactor * 7.5) : 0.4;
        const fx = room.x + room.w * 0.72;
        const fz = room.y + room.h * 0.34;
        const fy = 1.28;
        const hubCol: Vec3 = activeFan ? pal.accent : pal.frame;
        opaque.pushBox(fx - 0.06, fy - 0.03, fz - 0.06, fx + 0.06, fy + 0.04, fz + 0.06, hubCol, activeFan ? 1 : 0);
        const bladeCol: Vec3 = activeFan ? [0.88, 0.94, 0.99] : [0.72, 0.75, 0.80];
        for (let b = 0; b < 3; b++) {
          const ang = spin + (b * Math.PI * 2) / 3;
          opaque.pushRotatedFlatBox(
            fx + Math.cos(ang) * 0.17,
            fy,
            fz + Math.sin(ang) * 0.17,
            0.30,
            0.075,
            0.018,
            ang,
            bladeCol,
            0,
          );
        }
      }

      // Lightweight Climate Accent: wall AC unit + subtle animated cool/warm airflow ribbons
      if (room.climates.length > 0) {
        const activeAc = room.climates.find(c => c.active);
        const acX = room.x + room.w * 0.5;
        const acZ = room.y + wallT + 0.07;
        const acY = 1.18;
        opaque.pushBox(acX - 0.34, acY - 0.08, acZ - 0.06, acX + 0.34, acY + 0.09, acZ + 0.07, [0.95, 0.96, 0.98]);
        const ledCol: Vec3 = !activeAc
          ? [0.55, 0.58, 0.64]
          : activeAc.mode === 'heat'
            ? [0.98, 0.52, 0.24]
            : activeAc.mode === 'auto'
              ? [0.22, 0.84, 0.58]
              : [0.22, 0.76, 0.98];
        opaque.pushBox(acX - 0.26, acY - 0.065, acZ + 0.068, acX + 0.26, acY - 0.045, acZ + 0.078, ledCol, activeAc ? 1 : 0);

        if (activeAc) {
          for (let r = 0; r < 3; r++) {
            const phase = ((state.elapsedSec * 0.65 + r * 0.33) % 1);
            const z0 = acZ + 0.10 + phase * 0.72;
            const z1 = z0 + 0.24;
            const y0 = acY - 0.08 - phase * 0.42;
            const y1 = y0 - 0.09;
            const alpha = Math.sin(phase * Math.PI) * 0.46;
            const halfW = 0.24 + phase * 0.14;
            trans.pushQuad(
              [acX - halfW, y0, z0],
              [acX + halfW, y0, z0],
              [acX + halfW, y1, z1],
              [acX - halfW, y1, z1],
              [0, 1, 0],
              ledCol,
              alpha,
            );
          }
        }
      }

      // Apply vertical floor stack offset uniformly to all opaque & translucent vertices of this room
      if (yOff !== 0) {
        for (let i = oStart; i < opaque.data.length; i += 10) opaque.data[i + 1] += yOff;
        for (let i = tStart; i < trans.data.length; i += 10) trans.data[i + 1] += yOff;
      }
    }

    return { opaque, trans, pointLights, bounds: { minX, minZ, maxX, maxZ } };
  }

  private appendWallAndWindow(
    opaque: GeometryBuffer,
    trans: GeometryBuffer,
    room: Scene3DRoomModel,
    side: Scene3DWallSide,
    hasWin: boolean,
    coverOpen: number,
    roomLight: number,
    roomLightCol: Vec3,
    pal: StylePalette,
    solar: SolarLightingState,
    wallH: number,
    wallT: number,
    sillH: number,
    winTop: number,
  ) {
    const isHoriz = side === 'north' || side === 'south';
    const x0 = room.x;
    const x1 = room.x + room.w;
    const z0 = room.y;
    const z1 = room.y + room.h;
    const ht = wallT * 0.5;
    const capH = 0.028;

    const pushSegment = (s0: number, s1: number, yMin: number, yMax: number, col: Vec3, topCap?: Vec3) => {
      if (isHoriz) {
        const zc = side === 'north' ? z0 : z1;
        opaque.pushBox(s0, yMin, zc - ht, s1, yMax, zc + ht, col, 0, topCap);
      } else {
        const xc = side === 'west' ? x0 : x1;
        opaque.pushBox(xc - ht, yMin, s0, xc + ht, yMax, s1, col, 0, topCap);
      }
    };

    const spanStart = isHoriz ? x0 : z0;
    const spanEnd = isHoriz ? x1 : z1;
    const spanLen = spanEnd - spanStart;

    if (!hasWin || spanLen < 0.8) {
      pushSegment(spanStart, spanEnd, 0, wallH, pal.wall, pal.wallCap);
      return;
    }

    const margin = spanLen * 0.16;
    const wStart = spanStart + margin;
    const wEnd = spanEnd - margin;
    const winLen = wEnd - wStart;

    // Left pillar, right pillar, lower sill, upper lintel
    pushSegment(spanStart, wStart, 0, wallH, pal.wall, pal.wallCap);
    pushSegment(wEnd, spanEnd, 0, wallH, pal.wall, pal.wallCap);
    pushSegment(wStart, wEnd, 0, sillH, pal.wall, pal.frame);
    pushSegment(wStart, wEnd, winTop, wallH, pal.wall, pal.wallCap);

    // Slim architectural window frame + center mullion
    const mid = (wStart + wEnd) * 0.5;
    if (isHoriz) {
      const zc = side === 'north' ? z0 : z1;
      opaque.pushBox(mid - 0.02, sillH, zc - 0.025, mid + 0.02, winTop, zc + 0.025, pal.frame);
    } else {
      const xc = side === 'west' ? x0 : x1;
      opaque.pushBox(xc - 0.025, sillH, mid - 0.02, xc + 0.025, winTop, mid + 0.02, pal.frame);
    }

    // Translucent glass pane (warms gently from interior lighting at night!)
    const nightSpill = (1 - solar.dayFactor) * Math.min(1, roomLight) * 0.72;
    const glassCol: Vec3 = [
      pal.glass[0] * (1 - nightSpill) + roomLightCol[0] * nightSpill,
      pal.glass[1] * (1 - nightSpill) + roomLightCol[1] * nightSpill,
      pal.glass[2] * (1 - nightSpill) + roomLightCol[2] * nightSpill,
    ];
    const glassAlpha = Math.min(0.68, pal.glass[3] + nightSpill * 0.25);
    if (isHoriz) {
      const zc = side === 'north' ? z0 : z1;
      trans.pushQuad([wStart, sillH, zc], [wEnd, sillH, zc], [wEnd, winTop, zc], [wStart, winTop, zc], [0, 0, side === 'south' ? 1 : -1], glassCol, glassAlpha);
    } else {
      const xc = side === 'west' ? x0 : x1;
      trans.pushQuad([xc, sillH, wStart], [xc, sillH, wEnd], [xc, winTop, wEnd], [xc, winTop, wStart], [side === 'east' ? 1 : -1, 0, 0], glassCol, glassAlpha);
    }

    // Animated Dual Curtains (cast real sun shadows when closed!)
    const showCurtains = room.covers.length > 0 || room.room_type === 'living' || room.room_type === 'bedroom';
    if (showCurtains) {
      const closedFrac = Math.max(0.08, Math.min(0.5, (1 - coverOpen) * 0.5));
      const panelW = winLen * closedFrac;
      const inset = 0.07; // slightly inside the room from the window glass
      if (isHoriz) {
        const zc = side === 'north' ? z0 + inset : z1 - inset;
        // Curtain rod
        opaque.pushBox(wStart - 0.06, winTop + 0.02, zc - 0.015, wEnd + 0.06, winTop + 0.045, zc + 0.015, pal.frame);
        // Left & right curtain panels
        opaque.pushBox(wStart, sillH + 0.02, zc - 0.028, wStart + panelW, winTop + 0.01, zc + 0.028, pal.curtain);
        opaque.pushBox(wEnd - panelW, sillH + 0.02, zc - 0.028, wEnd, winTop + 0.01, zc + 0.028, pal.curtain);
      } else {
        const xc = side === 'west' ? x0 + inset : x1 - inset;
        opaque.pushBox(xc - 0.015, winTop + 0.02, wStart - 0.06, xc + 0.015, winTop + 0.045, wEnd + 0.06, pal.frame);
        opaque.pushBox(xc - 0.028, sillH + 0.02, wStart, xc + 0.028, winTop + 0.01, wStart + panelW, pal.curtain);
        opaque.pushBox(xc - 0.028, sillH + 0.02, wEnd - panelW, xc + 0.028, winTop + 0.01, wEnd, pal.curtain);
      }
    }

    // Volumetric sunlit floor beam projected from sun angle and clipped by curtain openness
    if (solar.beamStrength > 0.03) {
      const beam = computeSunBeamPolygon(room, side, solar.lightDir, coverOpen, wallH, sillH, winTop);
      if (beam) {
        const yBeam = 0.072;
        const beamAlpha = Math.min(0.54, beam.intensity * solar.beamStrength * 0.48);
        const beamCol: Vec3 = [
          Math.min(1, solar.sunColor[0] * 1.08),
          Math.min(1, solar.sunColor[1] * 1.04),
          Math.min(1, solar.sunColor[2] * 0.92),
        ];
        trans.pushQuad(
          [beam.points[0][0], yBeam, beam.points[0][1]],
          [beam.points[1][0], yBeam, beam.points[1][1]],
          [beam.points[2][0], yBeam, beam.points[2][1]],
          [beam.points[3][0], yBeam, beam.points[3][1]],
          [0, 1, 0],
          beamCol,
          beamAlpha,
        );
      }
    }

    // Ensure capH isn't unused lint-wise
    if (capH < 0) pushSegment(0, 0, 0, 0, pal.wall);
  }

  private appendRoomFurniture(
    opaque: GeometryBuffer,
    _trans: GeometryBuffer,
    room: Scene3DRoomModel,
    pal: StylePalette,
    smoothLight: number,
    lightCol: Vec3,
  ) {
    const cx = room.x + room.w / 2;
    const cz = room.y + room.h / 2;
    const sx = Math.min(1, room.w / 2.6);
    const sz = Math.min(1, room.h / 2.2);
    const fy = 0.06;

    if (room.room_type === 'living') {
      // Woven area rug
      opaque.pushBox(cx - 0.78 * sx, fy, cz - 0.56 * sz, cx + 0.78 * sx, fy + 0.018, cz + 0.56 * sz, pal.rug);
      // L-shaped modern sofa
      opaque.pushBox(cx - 0.72 * sx, fy + 0.02, cz - 0.55 * sz, cx + 0.56 * sx, fy + 0.28, cz - 0.12 * sz, pal.sofa);
      opaque.pushBox(cx - 0.72 * sx, fy + 0.28, cz - 0.55 * sz, cx + 0.56 * sx, fy + 0.52, cz - 0.42 * sz, pal.sofa);
      opaque.pushBox(cx - 0.72 * sx, fy + 0.02, cz - 0.12 * sz, cx - 0.28 * sx, fy + 0.28, cz + 0.36 * sz, pal.sofa);
      // Coffee table
      opaque.pushBox(cx - 0.10 * sx, fy + 0.02, cz + 0.04 * sz, cx + 0.48 * sx, fy + 0.22, cz + 0.38 * sz, pal.wood);
      // Media console + slim TV
      const tvZ = room.y + room.h - 0.28;
      opaque.pushBox(cx - 0.58 * sx, fy, tvZ - 0.12, cx + 0.58 * sx, fy + 0.26, tvZ + 0.08, pal.wood);
      const tvGlow: Vec3 = smoothLight > 0.15 ? [0.18, 0.26, 0.38] : [0.10, 0.12, 0.16];
      opaque.pushBox(cx - 0.42 * sx, fy + 0.32, tvZ - 0.03, cx + 0.42 * sx, fy + 0.78, tvZ + 0.01, tvGlow, smoothLight > 0.15 ? 1 : 0);
      // Corner minimalist floor lamp
      const flX = room.x + room.w - 0.32;
      const flZ = room.y + 0.32;
      opaque.pushBox(flX - 0.02, fy, flZ - 0.02, flX + 0.02, fy + 0.88, flZ + 0.02, pal.frame);
      opaque.pushBox(flX - 0.09, fy + 0.84, flZ - 0.09, flX + 0.09, fy + 1.04, flZ + 0.09, smoothLight > 0.05 ? lightCol : pal.curtain, smoothLight > 0.05 ? 1 : 0);
    } else if (room.room_type === 'bedroom') {
      // Rug under bed
      opaque.pushBox(cx - 0.74 * sx, fy, cz - 0.46 * sz, cx + 0.74 * sx, fy + 0.016, cz + 0.62 * sz, pal.rug);
      // Bed frame + headboard + duvet + twin pillows
      opaque.pushBox(cx - 0.56 * sx, fy + 0.02, cz - 0.56 * sz, cx + 0.56 * sx, fy + 0.24, cz + 0.48 * sz, pal.wood);
      opaque.pushBox(cx - 0.58 * sx, fy + 0.20, cz - 0.60 * sz, cx + 0.58 * sx, fy + 0.64, cz - 0.50 * sz, pal.sofa);
      opaque.pushBox(cx - 0.52 * sx, fy + 0.24, cz - 0.42 * sz, cx + 0.52 * sx, fy + 0.36, cz + 0.44 * sz, pal.bedding);
      opaque.pushBox(cx - 0.44 * sx, fy + 0.36, cz - 0.48 * sz, cx - 0.06 * sx, fy + 0.45, cz - 0.26 * sz, [0.98, 0.98, 0.99]);
      opaque.pushBox(cx + 0.06 * sx, fy + 0.36, cz - 0.48 * sz, cx + 0.44 * sx, fy + 0.45, cz - 0.26 * sz, [0.98, 0.98, 0.99]);
      // Bedside table + warm bedside lamp
      const nsX = cx + 0.72 * sx;
      const nsZ = cz - 0.42 * sz;
      opaque.pushBox(nsX - 0.14, fy, nsZ - 0.14, nsX + 0.14, fy + 0.28, nsZ + 0.14, pal.wood);
      opaque.pushBox(nsX - 0.06, fy + 0.28, nsZ - 0.06, nsX + 0.06, fy + 0.44, nsZ + 0.06, smoothLight > 0.05 ? lightCol : pal.curtain, smoothLight > 0.05 ? 1 : 0);
    } else if (room.room_type === 'study') {
      // Wide architectural desk
      opaque.pushBox(cx - 0.68 * sx, fy + 0.40, cz - 0.48 * sz, cx + 0.68 * sx, fy + 0.46, cz - 0.06 * sz, pal.wood);
      opaque.pushBox(cx - 0.64 * sx, fy, cz - 0.44 * sz, cx - 0.58 * sx, fy + 0.40, cz - 0.10 * sz, pal.frame);
      opaque.pushBox(cx + 0.58 * sx, fy, cz - 0.44 * sz, cx + 0.64 * sx, fy + 0.40, cz - 0.10 * sz, pal.frame);
      // Monitor + chair
      opaque.pushBox(cx - 0.26 * sx, fy + 0.50, cz - 0.34 * sz, cx + 0.26 * sx, fy + 0.80, cz - 0.30 * sz, [0.16, 0.22, 0.32], smoothLight > 0.05 ? 1 : 0);
      opaque.pushBox(cx - 0.18 * sx, fy + 0.02, cz + 0.10 * sz, cx + 0.18 * sx, fy + 0.28, cz + 0.42 * sz, pal.sofa);
    } else if (room.room_type === 'kitchen') {
      // Counter + central island
      opaque.pushBox(room.x + 0.16, fy, room.y + 0.16, room.x + room.w - 0.16, fy + 0.52, room.y + 0.52, pal.wall, 0, pal.frame);
      opaque.pushBox(cx - 0.52 * sx, fy, cz + 0.02 * sz, cx + 0.52 * sx, fy + 0.48, cz + 0.46 * sz, pal.wood, 0, pal.bedding);
    } else if (room.room_type === 'bathroom') {
      // Freestanding sculptural tub + floating vanity
      opaque.pushBox(room.x + 0.20, fy, room.y + 0.20, room.x + 0.96, fy + 0.36, room.y + room.h - 0.24, [0.96, 0.97, 0.99]);
      opaque.pushBox(room.x + room.w - 0.62, fy + 0.18, room.y + 0.22, room.x + room.w - 0.18, fy + 0.48, room.y + 0.92, pal.wood);
    } else if (room.room_type === 'balcony') {
      // Planter + architectural greenery + lounge chair
      const px = room.x + 0.38;
      const pz = cz;
      opaque.pushBox(px - 0.18, fy, pz - 0.18, px + 0.18, fy + 0.28, pz + 0.18, [0.68, 0.44, 0.32]);
      opaque.pushBox(px - 0.22, fy + 0.28, pz - 0.22, px + 0.22, fy + 0.62, pz + 0.22, [0.24, 0.58, 0.36]);
      opaque.pushBox(cx + 0.12, fy + 0.04, cz - 0.26, cx + 0.68, fy + 0.26, cz + 0.26, pal.sofa);
    } else {
      // Hallway console & entry mat
      opaque.pushBox(cx - 0.42 * sx, fy, cz - 0.28 * sz, cx + 0.42 * sx, fy + 0.015, cz + 0.28 * sz, pal.rug);
      opaque.pushBox(cx - 0.44 * sx, fy, room.y + 0.16, cx + 0.44 * sx, fy + 0.42, room.y + 0.42, pal.wood);
    }
  }

  // ─── WebGL2 Render Execution ─────────────────────────────────────────────

  private renderWebGL2(
    state: SceneRenderState,
    rooms: Scene3DRoomModel[],
    floorOffsets: Map<number, number>,
    eye: Vec3,
    vp: Mat4,
  ) {
    const gl = this.gl!;
    const mainProg = this.mainProg!;
    const shadowProg = this.shadowProg!;

    const { opaque, trans, pointLights, bounds } = this.buildSceneGeometry(state, rooms, floorOffsets);
    const centerX = (bounds.minX + bounds.maxX) / 2;
    const centerZ = (bounds.minZ + bounds.maxZ) / 2;
    const radius = Math.hypot(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ) * 0.68 + 1.8;

    const sunDir = state.solar.lightDir;
    const lightEye: Vec3 = [
      centerX + sunDir[0] * radius * 2.2,
      Math.max(1.2, sunDir[1] * radius * 2.2),
      centerZ + sunDir[2] * radius * 2.2,
    ];
    const lightView = mat4LookAt(lightEye, [centerX, 0.35, centerZ], [0, 1, 0]);
    const lightProj = mat4Ortho(-radius, radius, -radius, radius, 0.5, radius * 5.2);
    const lightVP = mat4Multiply(lightProj, lightView);

    // Upload opaque geometry
    gl.bindBuffer(gl.ARRAY_BUFFER, this.opaqueVbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(opaque.data), gl.DYNAMIC_DRAW);

    // Pass 1: Sun Shadow Depth Pass
    if (this.shadowFbo && this.shadowTex) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFbo);
      gl.viewport(0, 0, 1024, 1024);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shadowProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(shadowProg, 'uLightVP'), false, lightVP);
      gl.bindVertexArray(this.opaqueVao);
      gl.drawArrays(gl.TRIANGLES, 0, opaque.vertexCount);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    // Pass 2: Main Lit Pass (transparent clear so CSS sky gradient shines behind cleanly)
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    gl.useProgram(mainProg);
    gl.uniformMatrix4fv(gl.getUniformLocation(mainProg, 'uViewProj'), false, vp);
    gl.uniformMatrix4fv(gl.getUniformLocation(mainProg, 'uLightVP'), false, lightVP);
    gl.uniform3fv(gl.getUniformLocation(mainProg, 'uCameraPos'), eye);
    gl.uniform3fv(gl.getUniformLocation(mainProg, 'uSunDir'), sunDir);
    gl.uniform3fv(gl.getUniformLocation(mainProg, 'uSunColor'), state.solar.sunColor);
    gl.uniform1f(gl.getUniformLocation(mainProg, 'uSunIntensity'), state.solar.sunIntensity);
    gl.uniform3fv(gl.getUniformLocation(mainProg, 'uAmbientTop'), state.solar.ambientTop);
    gl.uniform3fv(gl.getUniformLocation(mainProg, 'uAmbientBottom'), state.solar.ambientBottom);
    gl.uniform1f(gl.getUniformLocation(mainProg, 'uShadowEnabled'), this.shadowTex ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(mainProg, 'uIsBlueprint'), state.style === 'blueprint_cad' ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(mainProg, 'uTransparentPass'), 0.0);

    if (this.shadowTex) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
      gl.uniform1i(gl.getUniformLocation(mainProg, 'uShadowMap'), 0);
    }

    // Bind dynamic per-room colored point lights
    const count = Math.min(MAX_POINT_LIGHTS, pointLights.length);
    gl.uniform1i(gl.getUniformLocation(mainProg, 'uLightCount'), count);
    if (count > 0) {
      const posArr = new Float32Array(MAX_POINT_LIGHTS * 4);
      const colArr = new Float32Array(MAX_POINT_LIGHTS * 4);
      const bndArr = new Float32Array(MAX_POINT_LIGHTS * 4);
      for (let i = 0; i < count; i++) {
        const l = pointLights[i];
        posArr[i * 4] = l.pos[0];
        posArr[i * 4 + 1] = l.pos[1];
        posArr[i * 4 + 2] = l.pos[2];
        posArr[i * 4 + 3] = l.intensity;
        colArr[i * 4] = l.color[0];
        colArr[i * 4 + 1] = l.color[1];
        colArr[i * 4 + 2] = l.color[2];
        colArr[i * 4 + 3] = 1;
        bndArr[i * 4] = l.bounds[0];
        bndArr[i * 4 + 1] = l.bounds[1];
        bndArr[i * 4 + 2] = l.bounds[2];
        bndArr[i * 4 + 3] = l.bounds[3];
      }
      gl.uniform4fv(gl.getUniformLocation(mainProg, 'uLightPosInt'), posArr);
      gl.uniform4fv(gl.getUniformLocation(mainProg, 'uLightColor'), colArr);
      gl.uniform4fv(gl.getUniformLocation(mainProg, 'uLightBounds'), bndArr);
    }

    gl.bindVertexArray(this.opaqueVao);
    gl.drawArrays(gl.TRIANGLES, 0, opaque.vertexCount);

    // Pass 3: Translucent glass, sunlit floor shafts, halos, climate airflow
    if (trans.vertexCount > 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, this.transVbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(trans.data), gl.DYNAMIC_DRAW);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1f(gl.getUniformLocation(mainProg, 'uTransparentPass'), 1.0);
      gl.bindVertexArray(this.transVao);
      gl.drawArrays(gl.TRIANGLES, 0, trans.vertexCount);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  }

  // ─── Graceful Canvas 2D Isometric 3D Fallback ────────────────────────────

  private renderCanvas2D(
    state: SceneRenderState,
    rooms: Scene3DRoomModel[],
    floorOffsets: Map<number, number>,
    vp: Mat4,
  ) {
    const ctx = this.ctx2d!;
    const w = this.width;
    const h = this.height;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, w, h);

    const pal = STYLE_PALETTES[state.style] || STYLE_PALETTES.architectural;
    const toCss = (rgb: Vec3, mul = 1, alpha = 1) => {
      const r = Math.max(0, Math.min(255, Math.round(rgb[0] * 255 * mul)));
      const g = Math.max(0, Math.min(255, Math.round(rgb[1] * 255 * mul)));
      const b = Math.max(0, Math.min(255, Math.round(rgb[2] * 255 * mul)));
      return alpha < 1 ? `rgba(${r},${g},${b},${alpha.toFixed(3)})` : `rgb(${r},${g},${b})`;
    };
    const proj = (x: number, y: number, z: number) => projectToScreen(x, y, z, vp, w, h);

    // Sort rooms back-to-front by center screen depth (and lower floors before upper floors)
    const sorted = [...rooms].sort((a, b) => {
      const ya = floorOffsets.get(a.floor) ?? 0;
      const yb = floorOffsets.get(b.floor) ?? 0;
      if (ya !== yb) return ya - yb;
      const pa = proj(a.x + a.w / 2, 0.3 + ya, a.y + a.h / 2);
      const pb = proj(b.x + b.w / 2, 0.3 + yb, b.y + b.h / 2);
      return pb.ndcZ - pa.ndcZ;
    });

    const dayLightMul = 0.42 + state.solar.dayFactor * 0.65;
    for (const room of sorted) {
      const yOff = floorOffsets.get(room.floor) ?? 0;
      const p0 = proj(room.x, 0.06 + yOff, room.y);
      const p1 = proj(room.x + room.w, 0.06 + yOff, room.y);
      const p2 = proj(room.x + room.w, 0.06 + yOff, room.y + room.h);
      const p3 = proj(room.x, 0.06 + yOff, room.y + room.h);

      // Floor polygon
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fillStyle = toCss(pal.floor, dayLightMul);
      ctx.fill();
      ctx.strokeStyle = room.area_id === state.selectedAreaId ? toCss(pal.accent, 1, 0.9) : toCss(pal.wallCap, 0.85, 0.65);
      ctx.lineWidth = room.area_id === state.selectedAreaId ? 2.4 : 1.2;
      ctx.stroke();

      // Sunbeams clipped by curtains
      const coverOpen = room.covers.length > 0
        ? (state.animatedCovers[room.area_id] ?? (room.covers.reduce((s, c) => s + c.position, 0) / room.covers.length / 100))
        : 1;
      if (state.solar.beamStrength > 0.04) {
        for (const wall of room.windows) {
          const beam = computeSunBeamPolygon(room, wall, state.solar.lightDir, coverOpen);
          if (!beam) continue;
          const bp = beam.points.map(([bx, bz]) => proj(bx, 0.08 + yOff, bz));
          ctx.beginPath();
          ctx.moveTo(bp[0].x, bp[0].y);
          for (let i = 1; i < bp.length; i++) ctx.lineTo(bp[i].x, bp[i].y);
          ctx.closePath();
          ctx.fillStyle = toCss(state.solar.sunColor, 1.05, Math.min(0.48, beam.intensity * state.solar.beamStrength * 0.45));
          ctx.fill();
        }
      }

      // Room light glow pool
      const activeLights = room.lights.filter(l => l.on);
      if (activeLights.length > 0) {
        const center = proj(room.x + room.w / 2, 0.2 + yOff, room.y + room.h / 2);
        const radiusPx = Math.max(24, Math.hypot(p2.x - p0.x, p2.y - p0.y) * 0.42);
        const grad = ctx.createRadialGradient(center.x, center.y, 4, center.x, center.y, radiusPx);
        grad.addColorStop(0, toCss(activeLights[0].rgb, 1.1, 0.55));
        grad.addColorStop(1, toCss(activeLights[0].rgb, 1.0, 0));
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(center.x, center.y, radiusPx, 0, Math.PI * 2);
        ctx.fill();
      }

      // Extruded wall rim (north + west for crisp 2.5D architectural cutaway)
      const wallTop0 = proj(room.x, 1.35 + yOff, room.y);
      const wallTop1 = proj(room.x + room.w, 1.35 + yOff, room.y);
      const wallTop3 = proj(room.x, 1.35 + yOff, room.y + room.h);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.lineTo(wallTop1.x, wallTop1.y); ctx.lineTo(wallTop0.x, wallTop0.y);
      ctx.closePath();
      ctx.fillStyle = toCss(pal.wall, dayLightMul * 0.96, 0.88);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y); ctx.lineTo(p3.x, p3.y); ctx.lineTo(wallTop3.x, wallTop3.y); ctx.lineTo(wallTop0.x, wallTop0.y);
      ctx.closePath();
      ctx.fillStyle = toCss(pal.wall, dayLightMul * 0.84, 0.88);
      ctx.fill();
    }

    ctx.restore();
  }

  public dispose(): void {
    const gl = this.gl;
    if (!gl) return;
    if (this.opaqueVbo) gl.deleteBuffer(this.opaqueVbo);
    if (this.transVbo) gl.deleteBuffer(this.transVbo);
    if (this.opaqueVao) gl.deleteVertexArray(this.opaqueVao);
    if (this.transVao) gl.deleteVertexArray(this.transVao);
    if (this.shadowTex) gl.deleteTexture(this.shadowTex);
    if (this.shadowFbo) gl.deleteFramebuffer(this.shadowFbo);
    if (this.mainProg) gl.deleteProgram(this.mainProg);
    if (this.shadowProg) gl.deleteProgram(this.shadowProg);
    this.gl = null;
  }
}
