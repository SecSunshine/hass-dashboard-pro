/**
 * Zero-dependency binary glTF 2.0 (.glb) parser for architectural 3D models.
 * Outputs interleaved vertices compatible with Scene3DRenderer's opaque WebGL2 pass:
 *   [px, py, pz, nx, ny, nz, r, g, b, emissiveFlag(0)]
 * Supports node hierarchy (matrix + TRS), POSITION, NORMAL (auto-generated if absent),
 * COLOR_0, baseColorFactor, and UNSIGNED_BYTE / UNSIGNED_SHORT / UNSIGNED_INT indices.
 */

export interface ParsedGLBMesh {
  /** Interleaved float array: 10 floats per vertex, 3 vertices per triangle */
  vertices: Float32Array;
  triangleCount: number;
  bounds: {
    minX: number; minY: number; minZ: number;
    maxX: number; maxY: number; maxZ: number;
  };
}

interface GLTFBufferView {
  buffer: number;
  byteOffset?: number;
  byteLength: number;
  byteStride?: number;
}

interface GLTFAccessor {
  bufferView?: number;
  byteOffset?: number;
  componentType: number;
  count: number;
  type: string;
}

interface GLTFNode {
  name?: string;
  mesh?: number;
  children?: number[];
  matrix?: number[];
  translation?: [number, number, number];
  rotation?: [number, number, number, number];
  scale?: [number, number, number];
}

interface GLTFPrimitive {
  attributes: Record<string, number>;
  indices?: number;
  material?: number;
  mode?: number;
}

interface GLTFMaterial {
  pbrMetallicRoughness?: {
    baseColorFactor?: [number, number, number, number];
  };
}

interface GLTFJson {
  scene?: number;
  scenes?: Array<{ nodes?: number[] }>;
  nodes?: GLTFNode[];
  meshes?: Array<{ primitives?: GLTFPrimitive[] }>;
  materials?: GLTFMaterial[];
  accessors?: GLTFAccessor[];
  bufferViews?: GLTFBufferView[];
}

const GLB_MAGIC = 0x46546c67; // 'glTF'
const CHUNK_JSON = 0x4e4f534a; // 'JSON'
const CHUNK_BIN = 0x004e4942; // 'BIN\0'

const TYPE_COMPONENTS: Record<string, number> = {
  SCALAR: 1,
  VEC2: 2,
  VEC3: 3,
  VEC4: 4,
};

function identity4(): Float32Array {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}

function mul4(a: Float32Array, b: Float32Array): Float32Array {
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

function nodeLocalMatrix(node: GLTFNode): Float32Array {
  if (Array.isArray(node.matrix) && node.matrix.length === 16) {
    return new Float32Array(node.matrix);
  }
  const [tx, ty, tz] = node.translation || [0, 0, 0];
  const [qx, qy, qz, qw] = node.rotation || [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale || [1, 1, 1];

  const x2 = qx + qx;
  const y2 = qy + qy;
  const z2 = qz + qz;
  const xx = qx * x2;
  const xy = qx * y2;
  const xz = qx * z2;
  const yy = qy * y2;
  const yz = qy * z2;
  const zz = qz * z2;
  const wx = qw * x2;
  const wy = qw * y2;
  const wz = qw * z2;

  const m = identity4();
  m[0] = (1 - (yy + zz)) * sx;
  m[1] = (xy + wz) * sx;
  m[2] = (xz - wy) * sx;
  m[4] = (xy - wz) * sy;
  m[5] = (1 - (xx + zz)) * sy;
  m[6] = (yz + wx) * sy;
  m[8] = (xz + wy) * sz;
  m[9] = (yz - wx) * sz;
  m[10] = (1 - (xx + yy)) * sz;
  m[12] = tx;
  m[13] = ty;
  m[14] = tz;
  return m;
}

function transformPoint(m: Float32Array, x: number, y: number, z: number): [number, number, number] {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

function transformDir(m: Float32Array, x: number, y: number, z: number): [number, number, number] {
  const nx = m[0] * x + m[4] * y + m[8] * z;
  const ny = m[1] * x + m[5] * y + m[9] * z;
  const nz = m[2] * x + m[6] * y + m[10] * z;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

function readAccessorValues(
  gltf: GLTFJson,
  bin: DataView,
  accessorIndex: number,
): { values: number[]; numComponents: number; count: number } | null {
  const acc = gltf.accessors?.[accessorIndex];
  if (!acc || acc.bufferView === undefined) return null;
  const view = gltf.bufferViews?.[acc.bufferView];
  if (!view) return null;
  const numComponents = TYPE_COMPONENTS[acc.type] || 1;
  const baseOffset = (view.byteOffset || 0) + (acc.byteOffset || 0);
  const compSize = acc.componentType === 5126 || acc.componentType === 5125 ? 4 : acc.componentType === 5123 || acc.componentType === 5122 ? 2 : 1;
  const stride = view.byteStride || numComponents * compSize;
  const out: number[] = new Array(acc.count * numComponents);

  for (let i = 0; i < acc.count; i++) {
    const row = baseOffset + i * stride;
    for (let c = 0; c < numComponents; c++) {
      const p = row + c * compSize;
      if (p + compSize > bin.byteLength) return null;
      let v = 0;
      switch (acc.componentType) {
        case 5126: v = bin.getFloat32(p, true); break; // FLOAT
        case 5125: v = bin.getUint32(p, true); break;  // UNSIGNED_INT
        case 5123: v = bin.getUint16(p, true); break;  // UNSIGNED_SHORT
        case 5122: v = bin.getInt16(p, true); break;   // SHORT
        case 5121: v = bin.getUint8(p); break;         // UNSIGNED_BYTE
        case 5120: v = bin.getInt8(p); break;          // BYTE
        default: v = 0;
      }
      out[i * numComponents + c] = v;
    }
  }
  return { values: out, numComponents, count: acc.count };
}

export function parseGLBArrayBuffer(buffer: ArrayBuffer, maxTriangles = 80000): ParsedGLBMesh {
  if (buffer.byteLength < 20) throw new Error('GLB 文件过小或已损坏');
  const header = new DataView(buffer);
  const magic = header.getUint32(0, true);
  const version = header.getUint32(4, true);
  if (magic !== GLB_MAGIC || version !== 2) {
    throw new Error('仅支持 glTF 2.0 二进制格式（.glb）');
  }

  let offset = 12;
  let gltf: GLTFJson | null = null;
  let binSlice: ArrayBuffer | null = null;

  while (offset + 8 <= buffer.byteLength) {
    const chunkLen = header.getUint32(offset, true);
    const chunkType = header.getUint32(offset + 4, true);
    offset += 8;
    if (offset + chunkLen > buffer.byteLength) break;
    if (chunkType === CHUNK_JSON) {
      const jsonText = new TextDecoder('utf-8').decode(new Uint8Array(buffer, offset, chunkLen));
      gltf = JSON.parse(jsonText) as GLTFJson;
    } else if (chunkType === CHUNK_BIN) {
      binSlice = buffer.slice(offset, offset + chunkLen);
    }
    offset += chunkLen;
  }

  if (!gltf || !binSlice) throw new Error('GLB 缺少 JSON 或 BIN 数据块');
  const bin = new DataView(binSlice);
  const out: number[] = [];
  let triCount = 0;

  let minX = Infinity; let minY = Infinity; let minZ = Infinity;
  let maxX = -Infinity; let maxY = -Infinity; let maxZ = -Infinity;

  const visitNode = (nodeIdx: number, parentMat: Float32Array) => {
    const node = gltf!.nodes?.[nodeIdx];
    if (!node) return;
    const worldMat = mul4(parentMat, nodeLocalMatrix(node));

    if (node.mesh !== undefined && triCount < maxTriangles) {
      const mesh = gltf!.meshes?.[node.mesh];
      for (const prim of mesh?.primitives || []) {
        if (prim.mode !== undefined && prim.mode !== 4) continue; // TRIANGLES only
        const posAccIdx = prim.attributes?.POSITION;
        if (posAccIdx === undefined) continue;
        const pos = readAccessorValues(gltf!, bin, posAccIdx);
        if (!pos || pos.numComponents < 3) continue;

        const norm = prim.attributes?.NORMAL !== undefined
          ? readAccessorValues(gltf!, bin, prim.attributes.NORMAL)
          : null;
        const col = prim.attributes?.COLOR_0 !== undefined
          ? readAccessorValues(gltf!, bin, prim.attributes.COLOR_0)
          : null;
        const idxAcc = prim.indices !== undefined
          ? readAccessorValues(gltf!, bin, prim.indices)
          : null;

        const matFactor = prim.material !== undefined
          ? gltf!.materials?.[prim.material]?.pbrMetallicRoughness?.baseColorFactor
          : undefined;
        const baseR = matFactor ? matFactor[0] : 0.88;
        const baseG = matFactor ? matFactor[1] : 0.87;
        const baseB = matFactor ? matFactor[2] : 0.84;

        const indexCount = idxAcc ? idxAcc.count : pos.count;
        for (let i = 0; i + 2 < indexCount && triCount < maxTriangles; i += 3) {
          const i0 = idxAcc ? idxAcc.values[i] : i;
          const i1 = idxAcc ? idxAcc.values[i + 1] : i + 1;
          const i2 = idxAcc ? idxAcc.values[i + 2] : i + 2;

          const p0 = transformPoint(worldMat, pos.values[i0 * 3], pos.values[i0 * 3 + 1], pos.values[i0 * 3 + 2]);
          const p1 = transformPoint(worldMat, pos.values[i1 * 3], pos.values[i1 * 3 + 1], pos.values[i1 * 3 + 2]);
          const p2 = transformPoint(worldMat, pos.values[i2 * 3], pos.values[i2 * 3 + 1], pos.values[i2 * 3 + 2]);

          // Compute flat normal fallback
          const ux = p1[0] - p0[0]; const uy = p1[1] - p0[1]; const uz = p1[2] - p0[2];
          const vx = p2[0] - p0[0]; const vy = p2[1] - p0[1]; const vz = p2[2] - p0[2];
          let fnx = uy * vz - uz * vy;
          let fny = uz * vx - ux * vz;
          let fnz = ux * vy - uy * vx;
          const fl = Math.hypot(fnx, fny, fnz) || 1;
          fnx /= fl; fny /= fl; fnz /= fl;

          const triPts = [p0, p1, p2];
          const triIdxs = [i0, i1, i2];
          for (let k = 0; k < 3; k++) {
            const pt = triPts[k];
            const vi = triIdxs[k];
            if (pt[0] < minX) minX = pt[0]; if (pt[0] > maxX) maxX = pt[0];
            if (pt[1] < minY) minY = pt[1]; if (pt[1] > maxY) maxY = pt[1];
            if (pt[2] < minZ) minZ = pt[2]; if (pt[2] > maxZ) maxZ = pt[2];

            let n: [number, number, number] = [fnx, fny, fnz];
            if (norm && norm.numComponents >= 3 && vi < norm.count) {
              n = transformDir(worldMat, norm.values[vi * 3], norm.values[vi * 3 + 1], norm.values[vi * 3 + 2]);
            }
            let r = baseR; let g = baseG; let b = baseB;
            if (col && col.numComponents >= 3 && vi < col.count) {
              const s = col.numComponents;
              const div = col.values[vi * s] > 1.5 || col.values[vi * s + 1] > 1.5 ? 255 : 1;
              r = col.values[vi * s] / div;
              g = col.values[vi * s + 1] / div;
              b = col.values[vi * s + 2] / div;
            }
            out.push(pt[0], pt[1], pt[2], n[0], n[1], n[2], r, g, b, 0);
          }
          triCount++;
        }
      }
    }

    for (const child of node.children || []) {
      visitNode(child, worldMat);
    }
  };

  const sceneIdx = gltf.scene ?? 0;
  const rootNodes = gltf.scenes?.[sceneIdx]?.nodes || (gltf.nodes?.map((_, i) => i) || []);
  const rootMat = identity4();
  for (const nIdx of rootNodes) {
    visitNode(nIdx, rootMat);
  }

  if (triCount === 0) {
    throw new Error('GLB 文件中未找到可渲染的三角网格');
  }

  return {
    vertices: new Float32Array(out),
    triangleCount: triCount,
    bounds: { minX, minY, minZ, maxX, maxY, maxZ },
  };
}

/**
 * Uniformly scale and ground a parsed GLB mesh onto the scene's room footprint center.
 */
export function fitGLBMeshToBounds(
  mesh: ParsedGLBMesh,
  targetBounds: { minX: number; minY: number; maxX: number; maxY: number; width: number; depth: number },
): Float32Array {
  const b = mesh.bounds;
  const mw = Math.max(0.001, b.maxX - b.minX);
  const md = Math.max(0.001, b.maxZ - b.minZ);
  const mcx = (b.minX + b.maxX) / 2;
  const mcz = (b.minZ + b.maxZ) / 2;

  const targetW = Math.max(3, targetBounds.width);
  const targetD = Math.max(3, targetBounds.depth);
  const tcx = (targetBounds.minX + targetBounds.maxX) / 2;
  const tcz = (targetBounds.minY + targetBounds.maxY) / 2;

  const scale = Math.min(targetW / mw, targetD / md) * 0.96;
  const verts = new Float32Array(mesh.vertices);
  for (let i = 0; i < verts.length; i += 10) {
    verts[i] = tcx + (verts[i] - mcx) * scale;
    verts[i + 1] = 0.04 + (verts[i + 1] - b.minY) * scale;
    verts[i + 2] = tcz + (verts[i + 2] - mcz) * scale;
  }
  return verts;
}

export async function loadGLBMeshFromUrl(url: string): Promise<ParsedGLBMesh> {
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`HTTP ${resp.status} 无法加载 3D 模型`);
  const buf = await resp.arrayBuffer();
  return parseGLBArrayBuffer(buf);
}
