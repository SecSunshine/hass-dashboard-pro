import type { Scene3DRoomLayout, Scene3DWallSide } from './types';

export interface DetectedRoomRect {
  /** Normalized 0..1 coordinates within floorplan content bounding box */
  nx: number;
  ny: number;
  nw: number;
  nh: number;
  areaRatio: number;
}

export interface RoomDetectionResult {
  rooms: DetectedRoomRect[];
  widthMeters: number;
  heightMeters: number;
  error?: string;
}

/**
 * Pure-pixel floorplan segmentation (works on both browser ImageData and unit tests).
 * Identifies dark structural walls, closes small doorway gaps, flood-fills the exterior
 * margin, and extracts major enclosed room bounding boxes.
 */
export function detectRoomRectsFromRGBA(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  targetLongSideMeters = 12,
): RoomDetectionResult {
  const total = width * height;
  if (width < 12 || height < 12 || data.length < total * 4) {
    return { rooms: [], widthMeters: targetLongSideMeters, heightMeters: 8, error: '图片分辨率过低，请使用清晰的户型图。' };
  }

  // 1. Grayscale luminance + sample border background tone
  const luma = new Uint8Array(total);
  let borderSum = 0;
  let borderCount = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const idx = i * 4;
      const a = data[idx + 3];
      // Transparent pixels behave like light background
      const gray = a < 64
        ? 255
        : Math.round(data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114);
      luma[i] = gray;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        borderSum += gray;
        borderCount++;
      }
    }
  }
  const borderAvg = borderCount ? borderSum / borderCount : 245;
  // Detect whether plan is dark-on-light (standard blueprint/photo) or light-on-dark (CAD dark)
  const inverted = borderAvg < 110;

  // Build adaptive wall mask (1 = wall/obstacle, 0 = open space)
  let minL = 255;
  let maxL = 0;
  for (let i = 0; i < total; i++) {
    if (luma[i] < minL) minL = luma[i];
    if (luma[i] > maxL) maxL = luma[i];
  }
  const contrast = maxL - minL;
  if (contrast < 28) {
    return { rooms: [], widthMeters: targetLongSideMeters, heightMeters: 8, error: '未能识别明显的墙体线条（对比度过低）。' };
  }

  const wallThreshold = inverted
    ? Math.round(minL + contrast * 0.45)
    : Math.round(minL + contrast * 0.52);

  const wall = new Uint8Array(total);
  let bMinX = width;
  let bMinY = height;
  let bMaxX = 0;
  let bMaxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const isWall = inverted ? luma[i] >= wallThreshold : luma[i] <= wallThreshold;
      if (isWall) {
        wall[i] = 1;
        if (x < bMinX) bMinX = x;
        if (y < bMinY) bMinY = y;
        if (x > bMaxX) bMaxX = x;
        if (y > bMaxY) bMaxY = y;
      }
    }
  }

  const bw = bMaxX - bMinX + 1;
  const bh = bMaxY - bMinY + 1;
  if (bw < 10 || bh < 10) {
    return { rooms: [], widthMeters: targetLongSideMeters, heightMeters: 8, error: '未检测到有效外墙轮廓。' };
  }

  // 2. Light 1px dilation on wall mask to seal hairline/compressed gaps at doors
  const closed = new Uint8Array(wall);
  for (let y = bMinY + 1; y < bMaxY; y++) {
    for (let x = bMinX + 1; x < bMaxX; x++) {
      const i = y * width + x;
      if (wall[i]) continue;
      // Close 1-pixel vertical or horizontal gaps between wall segments
      if ((wall[i - 1] && wall[i + 1]) || (wall[i - width] && wall[i + width])) {
        closed[i] = 1;
      }
    }
  }

  // 3. Flood-fill exterior empty space starting from image border
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;
  const push = (idx: number) => {
    if (visited[idx] || closed[idx]) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };
  for (let x = 0; x < width; x++) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    push(y * width);
    push(y * width + (width - 1));
  }
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) push(idx - 1);
    if (x + 1 < width) push(idx + 1);
    if (y > 0) push(idx - width);
    if (y + 1 < height) push(idx + width);
  }

  // 4. Connected-component extraction for enclosed interior room pockets
  const minRoomPx = Math.max(24, Math.round(bw * bh * 0.018));
  const rawRooms: DetectedRoomRect[] = [];

  for (let y = bMinY; y <= bMaxY; y++) {
    for (let x = bMinX; x <= bMaxX; x++) {
      const start = y * width + x;
      if (visited[start] || closed[start]) continue;

      head = 0;
      tail = 0;
      visited[start] = 1;
      queue[tail++] = start;
      let rMinX = x;
      let rMaxX = x;
      let rMinY = y;
      let rMaxY = y;

      while (head < tail) {
        const idx = queue[head++];
        const cx = idx % width;
        const cy = (idx - cx) / width;
        if (cx < rMinX) rMinX = cx;
        if (cx > rMaxX) rMaxX = cx;
        if (cy < rMinY) rMinY = cy;
        if (cy > rMaxY) rMaxY = cy;

        if (cx > 0 && !visited[idx - 1] && !closed[idx - 1]) { visited[idx - 1] = 1; queue[tail++] = idx - 1; }
        if (cx + 1 < width && !visited[idx + 1] && !closed[idx + 1]) { visited[idx + 1] = 1; queue[tail++] = idx + 1; }
        if (cy > 0 && !visited[idx - width] && !closed[idx - width]) { visited[idx - width] = 1; queue[tail++] = idx - width; }
        if (cy + 1 < height && !visited[idx + width] && !closed[idx + width]) { visited[idx + width] = 1; queue[tail++] = idx + width; }
      }

      const compArea = tail;
      const rw = rMaxX - rMinX + 1;
      const rh = rMaxY - rMinY + 1;
      if (compArea < minRoomPx || rw < 4 || rh < 4) continue;
      // Ignore thin line artifacts / tiny door jambs
      const fillRatio = compArea / (rw * rh);
      if (fillRatio < 0.35) continue;

      rawRooms.push({
        nx: (rMinX - bMinX) / bw,
        ny: (rMinY - bMinY) / bh,
        nw: rw / bw,
        nh: rh / bh,
        areaRatio: compArea / (bw * bh),
      });
    }
  }

  rawRooms.sort((a, b) => b.areaRatio - a.areaRatio);
  const topRooms = rawRooms.slice(0, 16);
  const aspect = bw / Math.max(1, bh);
  const widthMeters = aspect >= 1 ? targetLongSideMeters : Math.max(4, Math.round(targetLongSideMeters * aspect * 2) / 2);
  const heightMeters = aspect >= 1 ? Math.max(4, Math.round((targetLongSideMeters / aspect) * 2) / 2) : targetLongSideMeters;

  if (!topRooms.length) {
    return {
      rooms: [],
      widthMeters,
      heightMeters,
      error: '未找到封闭房间区域。可确认户型图外墙闭合无大缺口，或直接在画布手动调整房间位置。',
    };
  }

  return { rooms: topRooms, widthMeters, heightMeters };
}

/**
 * Load an image URL (data URL or CORS-enabled URL) onto an offscreen canvas and detect rooms.
 */
export async function detectRoomsFromImageUrl(imageUrl: string): Promise<RoomDetectionResult> {
  return await new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxSide = 160;
        const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
        const w = Math.max(16, Math.round((img.naturalWidth || maxSide) * scale));
        const h = Math.max(16, Math.round((img.naturalHeight || maxSide) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ rooms: [], widthMeters: 12, heightMeters: 8, error: '当前浏览器无法创建图像处理画布。' });
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        resolve(detectRoomRectsFromRGBA(imgData.data, w, h));
      } catch {
        resolve({
          rooms: [],
          widthMeters: 12,
          heightMeters: 8,
          error: '图片跨域受限，无法读取像素；请先将户型图保存到本地后点击「导入本地户型图」。',
        });
      }
    };
    img.onerror = () => {
      resolve({ rooms: [], widthMeters: 12, heightMeters: 8, error: '图片加载失败，请检查链接或改用本地文件。' });
    };
    img.src = imageUrl;
  });
}

function roundHalf(v: number): number {
  return Math.round(v * 2) / 2;
}

/**
 * Map detected rectangular floorplan rooms onto an existing floor's HA rooms.
 * Largest detected spaces map to largest room archetypes (living -> bedroom -> study -> kitchen/bathroom).
 */
export function applyDetectedRectsToRooms(
  existingRooms: Scene3DRoomLayout[],
  result: RoomDetectionResult,
  targetFloor?: number,
): { nextRooms: Scene3DRoomLayout[]; matchedCount: number; detectedCount: number } {
  if (!result.rooms.length) {
    return { nextRooms: existingRooms, matchedCount: 0, detectedCount: 0 };
  }

  const roomPriority = (type?: Scene3DRoomLayout['room_type']): number => {
    if (type === 'living') return 6;
    if (type === 'bedroom') return 5;
    if (type === 'kitchen') return 4;
    if (type === 'study') return 3;
    if (type === 'balcony') return 2;
    if (type === 'hallway') return 1;
    return 0;
  };

  const candidates = existingRooms
    .map((r, idx) => ({ r, idx }))
    .filter(({ r }) => targetFloor === undefined || (r.floor ?? 1) === targetFloor)
    .sort((a, b) => roomPriority(b.r.room_type) - roomPriority(a.r.room_type));

  const next = existingRooms.map(r => ({ ...r, windows: r.windows ? [...r.windows] : [] }));
  const matchedCount = Math.min(candidates.length, result.rooms.length);

  for (let i = 0; i < matchedCount; i++) {
    const rect = result.rooms[i];
    const targetIdx = candidates[i].idx;
    const x = Math.max(0, Math.min(20, roundHalf(rect.nx * result.widthMeters)));
    const y = Math.max(0, Math.min(20, roundHalf(rect.ny * result.heightMeters)));
    const w = Math.max(1.5, Math.min(10, roundHalf(rect.nw * result.widthMeters)));
    const h = Math.max(1.5, Math.min(10, roundHalf(rect.nh * result.heightMeters)));

    const windows: Scene3DWallSide[] = [];
    if (rect.ny + rect.nh > 0.86) windows.push('south');
    if (rect.ny < 0.14) windows.push('north');
    if (rect.nx + rect.nw > 0.86) windows.push('east');
    if (rect.nx < 0.14) windows.push('west');

    next[targetIdx] = {
      ...next[targetIdx],
      x,
      y,
      w,
      h,
      windows: windows.length ? windows : next[targetIdx].windows,
    };
  }

  return { nextRooms: next, matchedCount, detectedCount: result.rooms.length };
}
