import type { BentoItem } from "@/types/bento";
import { MOBILE_COLS } from "./constants";

export interface GridRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function rectsOverlap(a: GridRect, b: GridRect): boolean {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function isAreaFree(
  placed: GridRect[],
  x: number,
  y: number,
  w: number,
  h: number,
  cols: number,
): boolean {
  if (x < 0 || y < 0 || x + w > cols) return false;
  const candidate: GridRect = { x, y, w, h };
  return !placed.some((rect) => rectsOverlap(candidate, rect));
}

export function findFirstFreeCell(
  placed: GridRect[],
  w: number,
  h: number,
  cols: number,
  startY = 0,
): { x: number; y: number } {
  const safeStartY = Math.max(0, startY);
  for (let y = safeStartY; y < safeStartY + 100; y++) {
    for (let x = 0; x <= cols - w; x++) {
      if (isAreaFree(placed, x, y, w, h, cols)) {
        return { x, y };
      }
    }
  }
  return { x: 0, y: safeStartY + 100 };
}

function withGridPos(
  item: BentoItem,
  x: number,
  y: number,
  cols: number,
): BentoItem {
  return {
    ...item,
    position_order: y * cols + x,
    content: {
      ...item.content,
      grid_x: x,
      grid_y: y,
    },
  } as BentoItem;
}

function getItemCoords(item: BentoItem): { x: number; y: number } | null {
  const { grid_x, grid_y } = item.content;
  if (
    typeof grid_x === "number" &&
    Number.isInteger(grid_x) &&
    typeof grid_y === "number" &&
    Number.isInteger(grid_y)
  ) {
    return { x: grid_x, y: grid_y };
  }
  return null;
}

/**
 * Ensures every BentoItem has valid, non-overlapping 2D `(grid_x, grid_y)` coordinates
 * and keeps `position_order` synchronized as `y * cols + x`.
 */
export function ensureGridPositions(items: BentoItem[], cols = 4): BentoItem[] {
  const placed: GridRect[] = [];
  const result: BentoItem[] = [];
  const needsPlacement: BentoItem[] = [];

  for (const item of items) {
    const coords = getItemCoords(item);
    if (
      coords &&
      isAreaFree(placed, coords.x, coords.y, item.col_span, item.row_span, cols)
    ) {
      placed.push({
        x: coords.x,
        y: coords.y,
        w: item.col_span,
        h: item.row_span,
      });
      result.push(withGridPos(item, coords.x, coords.y, cols));
    } else {
      needsPlacement.push(item);
    }
  }

  for (const item of needsPlacement) {
    const free = findFirstFreeCell(placed, item.col_span, item.row_span, cols);
    placed.push({
      x: free.x,
      y: free.y,
      w: item.col_span,
      h: item.row_span,
    });
    result.push(withGridPos(item, free.x, free.y, cols));
  }

  return result.sort((a, b) => a.position_order - b.position_order);
}

/**
 * Locks `movedItem` at `(targetX, targetY)` and shifts any colliding cards
 * cleanly to non-overlapping cells (cascading downward as needed).
 */
export function resolveGridPlacement(
  items: BentoItem[],
  movedItem: BentoItem,
  targetX: number,
  targetY: number,
  cols = 4,
): BentoItem[] {
  const clampedX = Math.max(0, Math.min(cols - movedItem.col_span, targetX));
  const clampedY = Math.max(0, targetY);

  const normalizedOthers = ensureGridPositions(
    items.filter((i) => i.id !== movedItem.id),
    cols,
  );

  const placed: GridRect[] = [
    {
      x: clampedX,
      y: clampedY,
      w: movedItem.col_span,
      h: movedItem.row_span,
    },
  ];
  const result: BentoItem[] = [
    withGridPos(movedItem, clampedX, clampedY, cols),
  ];

  const sortedOthers = [...normalizedOthers].sort((a, b) => {
    const ay = a.content.grid_y ?? 0;
    const by = b.content.grid_y ?? 0;
    if (ay !== by) return ay - by;
    return (a.content.grid_x ?? 0) - (b.content.grid_x ?? 0);
  });

  for (const other of sortedOthers) {
    const ox = Math.max(
      0,
      Math.min(cols - other.col_span, other.content.grid_x ?? 0),
    );
    const oy = Math.max(0, other.content.grid_y ?? 0);

    let chosen: { x: number; y: number } | null = null;
    if (isAreaFree(placed, ox, oy, other.col_span, other.row_span, cols)) {
      chosen = { x: ox, y: oy };
    } else {
      for (let nx = 0; nx <= cols - other.col_span; nx++) {
        if (isAreaFree(placed, nx, oy, other.col_span, other.row_span, cols)) {
          chosen = { x: nx, y: oy };
          break;
        }
      }
      if (!chosen) {
        chosen = findFirstFreeCell(
          placed,
          other.col_span,
          other.row_span,
          cols,
          oy + 1,
        );
      }
    }

    placed.push({
      x: chosen.x,
      y: chosen.y,
      w: other.col_span,
      h: other.row_span,
    });
    result.push(withGridPos(other, chosen.x, chosen.y, cols));
  }

  return result.sort((a, b) => a.position_order - b.position_order);
}

export function getGridRowCount(items: BentoItem[], minRows = 4): number {
  let maxRow = minRows;
  for (const item of items) {
    const y = item.content.grid_y ?? 0;
    maxRow = Math.max(maxRow, y + item.row_span);
  }
  return maxRow;
}

function overlapArea(a: GridRect, b: GridRect): number {
  const ox = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
  const oy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  return ox * oy;
}

/**
 * Finds the best `(x, y)` placement for a `spanCol × spanRow` card so that if the
 * cursor touches any cell of a free pocket that physically fits the card, it snaps
 * cleanly into that free pocket instead of colliding with neighbors.
 */
export function findBestPhysicalPlacement(
  otherItems: BentoItem[],
  spanCol: number,
  spanRow: number,
  cols: number,
  cursorCol: number,
  cursorRow: number,
  idealX: number,
  idealY: number,
): { x: number; y: number } {
  const otherRects: GridRect[] = otherItems.map((item) => ({
    x: item.content.grid_x ?? 0,
    y: item.content.grid_y ?? 0,
    w: item.col_span,
    h: item.row_span,
  }));

  const maxCol = Math.max(0, cols - spanCol);
  const cCol = Math.max(0, Math.min(cols - 1, cursorCol));
  const cRow = Math.max(0, cursorRow);

  const candidateMap = new Map<string, { x: number; y: number }>();

  const roundedIdealX = Math.max(0, Math.min(maxCol, Math.round(idealX)));
  const roundedIdealY = Math.max(0, Math.round(idealY));
  candidateMap.set(`${roundedIdealX},${roundedIdealY}`, {
    x: roundedIdealX,
    y: roundedIdealY,
  });

  for (let dy = 0; dy < spanRow; dy++) {
    for (let dx = 0; dx < spanCol; dx++) {
      const cx = cCol - dx;
      const cy = cRow - dy;
      if (cx >= 0 && cx <= maxCol && cy >= 0) {
        candidateMap.set(`${cx},${cy}`, { x: cx, y: cy });
      }
    }
  }

  let bestFree: { x: number; y: number; distSq: number } | null = null;
  let bestAny: { x: number; y: number; distSq: number } | null = null;

  for (const cand of candidateMap.values()) {
    const candRect: GridRect = {
      x: cand.x,
      y: cand.y,
      w: spanCol,
      h: spanRow,
    };
    let totalOverlap = 0;
    for (const rect of otherRects) {
      totalOverlap += overlapArea(candRect, rect);
    }
    const distSq = (cand.x - idealX) ** 2 + (cand.y - idealY) ** 2;

    if (!bestAny || distSq < bestAny.distSq) {
      bestAny = { x: cand.x, y: cand.y, distSq };
    }
    if (totalOverlap === 0 && (!bestFree || distSq < bestFree.distSq)) {
      bestFree = { x: cand.x, y: cand.y, distSq };
    }
  }

  if (bestFree) {
    return { x: bestFree.x, y: bestFree.y };
  }
  if (bestAny) {
    return { x: bestAny.x, y: bestAny.y };
  }
  return { x: roundedIdealX, y: roundedIdealY };
}

// ---------------------------------------------------------------------------
// Layout mobile (2 kolom)
//
// Koordinat mobile disimpan terpisah di `content.mobile_grid_x/mobile_grid_y`.
// Semua fungsi engine di atas membaca `grid_x/grid_y`, jadi view 2 kolom memakai
// PROYEKSI: salinan item yang `grid_x/grid_y`-nya diisi koordinat mobile. Hasil
// drop di view itu ditulis balik hanya ke `mobile_grid_*` lewat applyMobileLayout,
// sehingga layout desktop tidak tersentuh.
// ---------------------------------------------------------------------------

export function hasMobileLayout(items: BentoItem[]): boolean {
  return items.some(
    (item) =>
      typeof item.content.mobile_grid_x === "number" &&
      typeof item.content.mobile_grid_y === "number",
  );
}

/** Salinan item dengan `grid_x/grid_y` = koordinat mobile (bisa kosong). */
export function projectMobileLayout(items: BentoItem[]): BentoItem[] {
  return items.map(
    (item) =>
      ({
        ...item,
        content: {
          ...item.content,
          grid_x: item.content.mobile_grid_x,
          grid_y: item.content.mobile_grid_y,
        },
      }) as BentoItem,
  );
}

/**
 * Item siap render untuk view 2 kolom. Kartu tanpa koordinat mobile ditempatkan
 * otomatis mengikuti urutan `items` (urutan baca desktop).
 */
export function mobileViewOf(items: BentoItem[]): BentoItem[] {
  return ensureGridPositions(projectMobileLayout(items), MOBILE_COLS);
}

/**
 * Tulis koordinat dari hasil view mobile ke `mobile_grid_*` item asli.
 * `grid_x/grid_y` dan `position_order` (desktop) tidak diubah.
 */
export function applyMobileLayout(
  items: BentoItem[],
  mobileView: BentoItem[],
): BentoItem[] {
  const coords = new Map(
    mobileView.map((v) => [v.id, { x: v.content.grid_x, y: v.content.grid_y }]),
  );
  return items.map((item) => {
    const c = coords.get(item.id);
    if (!c || c.x === undefined || c.y === undefined) return item;
    return {
      ...item,
      content: { ...item.content, mobile_grid_x: c.x, mobile_grid_y: c.y },
    } as BentoItem;
  });
}
