export const DEFAULT_ROW_HEIGHT_PX = 120;

export interface GridMetrics {
  padLeft: number;
  padTop: number;
  borderLeft: number;
  borderTop: number;
  colGap: number;
  rowGap: number;
  cellWidth: number;
  rowHeight: number;
  getCellX: (colIndex: number) => number;
  getCellY: (rowIndex: number) => number;
  getSpanWidth: (colIndex: number, spanCol: number) => number;
  getSpanHeight: (rowIndex: number, spanRow: number) => number;
}

/** Reads resolved CSS Grid pixel dimensions so drag overlays and drop marks match any browser font/zoom scale. */
export function readGridMetrics(gridEl: HTMLElement, cols: number): GridMetrics {
  const cs = getComputedStyle(gridEl);
  const padLeft = parseFloat(cs.paddingLeft) || 0;
  const padRight = parseFloat(cs.paddingRight) || 0;
  const padTop = parseFloat(cs.paddingTop) || 0;
  const borderLeft = parseFloat(cs.borderLeftWidth) || 0;
  const borderTop = parseFloat(cs.borderTopWidth) || 0;

  const colGap = parseFloat(cs.columnGap);
  const resolvedColGap = Number.isFinite(colGap) ? colGap : 0;
  const rowGap = parseFloat(cs.rowGap);
  const resolvedRowGap = Number.isFinite(rowGap) ? rowGap : 0;

  const parsedColTracks = cs.gridTemplateColumns
    .trim()
    .split(/\s+/)
    .map((v) => parseFloat(v))
    .filter((n) => Number.isFinite(n) && n > 0);

  const innerWidth = Math.max(0, gridEl.clientWidth - padLeft - padRight);
  const fallbackCellWidth =
    cols > 0
      ? Math.max(1, (innerWidth - resolvedColGap * Math.max(0, cols - 1)) / cols)
      : 160;
  const colTracks =
    parsedColTracks.length === cols ? parsedColTracks : [];
  const cellWidth =
    colTracks.length > 0
      ? colTracks.reduce((sum, w) => sum + w, 0) / colTracks.length
      : fallbackCellWidth;

  const autoRow = parseFloat(cs.gridAutoRows);
  const fallbackRowHeight =
    Number.isFinite(autoRow) && autoRow > 0 ? autoRow : DEFAULT_ROW_HEIGHT_PX;

  const rowTracks = cs.gridTemplateRows
    .trim()
    .split(/\s+/)
    .map((v) => parseFloat(v))
    .filter((n) => Number.isFinite(n) && n > 0);
  const rowHeight = rowTracks.length > 0 ? rowTracks[0] : fallbackRowHeight;

  const colWidthAt = (idx: number) =>
    idx >= 0 && idx < colTracks.length ? colTracks[idx] : cellWidth;
  const rowHeightAt = (idx: number) =>
    idx >= 0 && idx < rowTracks.length ? rowTracks[idx] : rowHeight;

  const getCellX = (colIndex: number) => {
    let x = padLeft;
    for (let i = 0; i < colIndex; i++) {
      x += colWidthAt(i) + resolvedColGap;
    }
    return x;
  };

  const getCellY = (rowIndex: number) => {
    let y = padTop;
    for (let i = 0; i < rowIndex; i++) {
      y += rowHeightAt(i) + resolvedRowGap;
    }
    return y;
  };

  const getSpanWidth = (colIndex: number, spanCol: number) => {
    let width = Math.max(0, spanCol - 1) * resolvedColGap;
    for (let i = 0; i < spanCol; i++) {
      width += colWidthAt(colIndex + i);
    }
    return width;
  };

  const getSpanHeight = (rowIndex: number, spanRow: number) => {
    let height = Math.max(0, spanRow - 1) * resolvedRowGap;
    for (let i = 0; i < spanRow; i++) {
      height += rowHeightAt(rowIndex + i);
    }
    return height;
  };

  return {
    padLeft,
    padTop,
    borderLeft,
    borderTop,
    colGap: resolvedColGap,
    rowGap: resolvedRowGap,
    cellWidth,
    rowHeight,
    getCellX,
    getCellY,
    getSpanWidth,
    getSpanHeight,
  };
}
