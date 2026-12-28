import { formatFloorLabel, sanitizeScene3DConfig } from './floorplan-layout';
import type { Scene3DAreaOption, Scene3DConfig, Scene3DRoomLayout } from './types';

export interface FloorplanJSONParseResult {
  ok: boolean;
  config?: Scene3DConfig;
  matchedCount: number;
  totalCount: number;
  unmatchedIds: string[];
  error?: string;
}

/**
 * Generate a copy-ready Chinese prompt for any multimodal AI (Gemini / ChatGPT / Doubao / Claude)
 * to convert a real CAD or broker floorplan image into a ready-to-import Scene3DConfig JSON.
 */
export function buildFloorplanAIPrompt(
  areas: Scene3DAreaOption[],
  editingFloor?: number,
): string {
  const areaLines = areas.map(a => {
    const floorTag = formatFloorLabel(a.floor);
    const virtualNote = a.virtual_hint ? '（疑似虚拟空间，如不在户型图内可放入 hidden_areas）' : '';
    return `- \`${a.area_id}\` — ${a.name}（默认楼层: ${a.floor} / ${floorTag}）${virtualNote}`;
  });

  const floorHint = editingFloor !== undefined
    ? `当前优先还原楼层 \`${editingFloor}\`（${formatFloorLabel(editingFloor)}）；如图片包含其他楼层，请同时标注对应 \`floor\` 数值（地下室填 \`-1\`/\`-2\`，二楼填 \`2\`）。`
    : '单层户型 `floor` 填 `1`；地下室/地库填 `-1`/`-2`，复式二楼填 `2`，三楼/阁楼填 `3`。';

  return [
    '请根据我上传的户型图，为 Home Assistant 的 **Hass Dashboard Pro 3D 光影户型** 生成精确比例的 JSON 布局配置。',
    '',
    '## 我家 HA 里的真实区域清单（请只使用下列 `area_id`）',
    ...areaLines,
    '',
    '## 坐标与输出规则',
    '1. **直接读取图中的真实毫米/米尺寸**（如 `13440 × 11520 mm` 即 `13.4 × 11.5 m`），单位统一换算为 **米（保留 1 位小数）**。',
    '2. **坐标系**：左上角为原点 `(x=0, y=0)`，`x` 向右递增，`y` 向下递增；相邻房间边界尽量首尾相接、不要重叠。',
    '3. **只输出一段合法的纯 JSON**（不要写解释文字，也不要加注释）。格式如下：',
    '```json',
    '{',
    '  "north_angle": 0,',
    '  "hidden_areas": ["可选：不在户型图中的虚拟区域 area_id，例如机柜"],',
    '  "rooms": [',
    '    {',
    '      "area_id": "真实 area_id",',
    '      "label": "房间中文名",',
    '      "room_type": "living | bedroom | study | kitchen | bathroom | balcony | hallway",',
    '      "floor": 1,',
    '      "x": 0,',
    '      "y": 0,',
    '      "w": 3.4,',
    '      "h": 2.6,',
    '      "windows": ["north", "south", "east", "west"]',
    '    }',
    '  ]',
    '}',
    '```',
    `4. ${floorHint}`,
    '5. `windows` 只填真正面向室外/采光面的墙（`north` 上、`south` 下、`west` 左、`east` 右），内部共用墙不要加窗。',
    '6. `north_angle`：`0` 表示图上方为北（坐北朝南），`180` 表示图上方为南，可根据图中指北针填写（默认 `0`）。',
    '7. 若某个 HA 区域在图片中是合并大空间（例如客餐厅一体），请合理按比例拆分为相邻的两个矩形。',
  ].join('\n');
}

function extractJsonText(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) return fenceMatch[1].trim();
  const firstObj = trimmed.indexOf('{');
  const firstArr = trimmed.indexOf('[');
  if (firstObj !== -1 && (firstArr === -1 || firstObj < firstArr)) {
    const lastObj = trimmed.lastIndexOf('}');
    if (lastObj > firstObj) return trimmed.slice(firstObj, lastObj + 1);
  }
  if (firstArr !== -1) {
    const lastArr = trimmed.lastIndexOf(']');
    if (lastArr > firstArr) return trimmed.slice(firstArr, lastArr + 1);
  }
  return trimmed;
}

/**
 * Parse raw JSON (or AI markdown code-block response) into a sanitized Scene3DConfig.
 * Accepts either a Scene3DConfig object `{ rooms: [...], hidden_areas?: [...] }` or a bare `rooms` array.
 */
export function parseFloorplanJSON(
  rawText: string,
  knownAreaIds?: Iterable<string>,
): FloorplanJSONParseResult {
  const jsonStr = extractJsonText(rawText);
  if (!jsonStr) {
    return { ok: false, matchedCount: 0, totalCount: 0, unmatchedIds: [], error: '请先粘贴 AI 生成或导出的户型 JSON。' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'JSON 格式错误';
    return { ok: false, matchedCount: 0, totalCount: 0, unmatchedIds: [], error: `JSON 解析失败：${msg}` };
  }

  let candidate: Scene3DConfig;
  if (Array.isArray(parsed)) {
    candidate = { rooms: parsed as Scene3DRoomLayout[] };
  } else if (parsed && typeof parsed === 'object') {
    candidate = parsed as Scene3DConfig;
  } else {
    return { ok: false, matchedCount: 0, totalCount: 0, unmatchedIds: [], error: 'JSON 必须是包含 rooms 的对象，或房间数组。' };
  }

  if (!Array.isArray(candidate.rooms) || candidate.rooms.length === 0) {
    return { ok: false, matchedCount: 0, totalCount: 0, unmatchedIds: [], error: '未在 JSON 中找到有效的 rooms 房间列表。' };
  }

  const sanitized = sanitizeScene3DConfig(candidate);
  const rooms = sanitized.rooms || [];
  if (!rooms.length) {
    return { ok: false, matchedCount: 0, totalCount: 0, unmatchedIds: [], error: 'rooms 中缺少有效的 area_id 字段。' };
  }

  const known = knownAreaIds ? new Set(knownAreaIds) : null;
  const unmatchedIds: string[] = [];
  let matchedCount = 0;

  if (known) {
    for (const r of rooms) {
      if (known.has(r.area_id)) matchedCount++;
      else unmatchedIds.push(r.area_id);
    }
  } else {
    matchedCount = rooms.length;
  }

  return {
    ok: true,
    config: sanitized,
    matchedCount,
    totalCount: rooms.length,
    unmatchedIds,
  };
}

export function serializeFloorplanJSON(config: Scene3DConfig): string {
  const payload: Record<string, unknown> = {
    style: config.style || 'architectural',
    north_angle: Number(config.north_angle || 0),
    floor_spacing: config.floor_spacing ?? 2.9,
    hidden_areas: config.hidden_areas || [],
    rooms: (config.rooms || []).map(r => {
      const entry: Record<string, unknown> = {
        area_id: r.area_id,
        label: r.label,
        room_type: r.room_type,
        floor: r.floor ?? 1,
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        windows: r.windows || [],
      };
      if (r.light_entities?.length) entry.light_entities = r.light_entities;
      if (r.cover_entities?.length) entry.cover_entities = r.cover_entities;
      if (r.climate_entities?.length) entry.climate_entities = r.climate_entities;
      if (r.fan_entities?.length) entry.fan_entities = r.fan_entities;
      return entry;
    }),
  };
  return JSON.stringify(payload, null, 2);
}
