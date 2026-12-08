import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { formatDay } from '../../data/analytics';
import { statusColor, units, weekStart, type Status } from '../../data/heatmap';
import { eventsAsset } from '../events/icons';
import { UnitDetails } from './UnitDetails';

// Geometry of the design's "Heat Map Area" (923 wide): 49px of row labels, a 30px header, 18px rows of 14px cells.
const W = 923;
const LABEL_W = 49;
const HEADER = 30;
const ROW = 18;
const CELL_H = 14;
const GAP = 3;
const H = HEADER + units.length * ROW;
const POPOVER_W = 300;

type Cell = { row: number; col: number };

type HeatMapGridProps = {
  /** Status per unit for the weeks shown. */
  rows: Status[][];
  /** Week index of each column. */
  weeks: number[];
  /** Column of the top bar date, outlined; -1 when outside the timeline. */
  markedColumn: number;
  /** A cell was clicked (or Enter pressed): open that unit in the Systems list. */
  onSelectUnit: (row: number) => void;
};

// Hover intent: open after a short pause, close a little after the pointer leaves the grid and the card.
const OPEN_DELAY = 120;
const CLOSE_DELAY = 200;

/**
 * The units × weeks grid. Hovering a cell (or moving to it with the arrow keys) shows the unit's details;
 * clicking it (or pressing Enter) opens the unit in the Systems list.
 */
export function HeatMapGrid({ rows, weeks, markedColumn, onSelectUnit }: HeatMapGridProps) {
  const [cursor, setCursor] = useState<Cell | null>(null);
  const [hover, setHover] = useState<Cell | null>(null);
  const [open, setOpen] = useState<Cell | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const titleId = useId();

  const schedule = (next: Cell | null, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen((o) => (o?.row === next?.row && o?.col === next?.col ? o : next)), delay);
  };
  const keepOpen = () => window.clearTimeout(timer.current);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const columns = weeks.length;
  const step = (W - LABEL_W) / columns;
  const cellW = step - GAP;
  const colX = (col: number) => LABEL_W + col * step;
  const rowY = (row: number) => HEADER + row * ROW;
  // A date label every ~85px, as in the design (every 5th week on the full year).
  const labelEvery = Math.ceil(85 / step);

  // The 5000 cells only change with the data, not on hover.
  const cells = useMemo(
    () => (
      <g>
        {rows.map((statuses, row) =>
          statuses.map((status, col) => (
            <rect key={`${row}-${col}`} x={colX(col)} y={rowY(row)} width={cellW} height={CELL_H} rx={2} fill={statusColor[status]}>
              <title>{`${units[row].label} · ${formatDay(weekStart(weeks[col]))}: ${status}`}</title>
            </rect>
          )),
        )}
      </g>
    ),
    [rows, weeks],
  );

  // Closing on an outside click; clicks on the grid move the popover instead.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!popoverRef.current?.contains(target) && !gridRef.current?.contains(target)) setOpen(null);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  // The timeline can shrink under an open popover or the cursor.
  useEffect(() => {
    setOpen((o) => (o && o.col < columns ? o : null));
    setCursor((c) => (c && c.col < columns ? c : null));
  }, [columns]);

  const cellAt = (event: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>): Cell | null => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * W;
    const y = ((event.clientY - box.top) / box.height) * H;
    const col = Math.floor((x - LABEL_W) / step);
    const row = Math.floor((y - HEADER) / ROW);
    if (col < 0 || col >= columns || row < 0 || row >= rows.length) return null;
    return { row, col };
  };

  const close = () => {
    keepOpen();
    setOpen(null);
    gridRef.current?.focus();
  };

  const select = (cell: Cell) => {
    keepOpen();
    setCursor(cell);
    setOpen(cell);
    onSelectUnit(cell.row);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const current = cursor ?? { row: 0, col: 0 };
    const moves: Record<string, Cell> = {
      ArrowLeft: { row: current.row, col: Math.max(0, current.col - 1) },
      ArrowRight: { row: current.row, col: Math.min(columns - 1, current.col + 1) },
      ArrowUp: { row: Math.max(0, current.row - 1), col: current.col },
      ArrowDown: { row: Math.min(rows.length - 1, current.row + 1), col: current.col },
      Home: { row: current.row, col: 0 },
      End: { row: current.row, col: columns - 1 },
    };
    if (moves[event.key]) {
      event.preventDefault();
      keepOpen();
      setCursor(moves[event.key]);
      setOpen(moves[event.key]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      select(current);
    } else if (event.key === 'Escape' && open) {
      keepOpen();
      setOpen(null);
    }
  };

  // Keep the keyboard cursor in view inside the scrolling page.
  useEffect(() => {
    if (!cursor || !gridRef.current) return;
    const box = gridRef.current.getBoundingClientRect();
    const scale = box.height / H;
    const top = box.top + rowY(cursor.row) * scale;
    const margin = 80;
    if (top < margin) window.scrollBy({ top: top - margin });
    else if (top + ROW * scale > window.innerHeight - margin) window.scrollBy({ top: top + ROW * scale - window.innerHeight + margin });
  }, [cursor]);

  const describe = (cell: Cell) => `${units[cell.row].label}, week of ${formatDay(weekStart(weeks[cell.col]))}: ${rows[cell.row][cell.col]}`;

  const outline = (cell: Cell, className: string) => (
    <rect className={className} x={colX(cell.col) - 1} y={rowY(cell.row) - 1} width={cellW + 2} height={CELL_H + 2} rx={3} />
  );

  // Below the cell, or above it near the bottom of the grid.
  const below = open && open.row < rows.length - 26;
  const popoverStyle = open
    ? {
        left: `min(${(colX(open.col) / W) * 100}%, calc(100% - ${POPOVER_W}px))`,
        ...(below
          ? { top: `${((rowY(open.row) + CELL_H + 6) / H) * 100}%` }
          : { bottom: `${((H - rowY(open.row) + 6) / H) * 100}%` }),
      }
    : undefined;

  return (
    <div className="heatmap__area">
      <div
        ref={gridRef}
        className="heatmap__grid"
        tabIndex={0}
        role="group"
        aria-label="Heat map of units by week. Use the arrow keys to move between cells and read their details, and Enter to open the unit in the Systems list."
        aria-describedby={`${titleId}-live`}
        onKeyDown={onKeyDown}
        onFocus={(e) => e.target === e.currentTarget && !cursor && setCursor({ row: 0, col: 0 })}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          aria-hidden="true"
          onPointerMove={(e) => {
            const cell = cellAt(e);
            setHover((h) => (h?.row === cell?.row && h?.col === cell?.col ? h : cell));
            if (e.pointerType === 'mouse') schedule(cell, cell ? OPEN_DELAY : CLOSE_DELAY);
          }}
          onPointerLeave={() => {
            setHover(null);
            schedule(null, CLOSE_DELAY);
          }}
          onClick={(e) => {
            const cell = cellAt(e);
            if (cell) select(cell);
          }}
        >
          <g className="heatmap__dates">
            {weeks.map((week, col) =>
              col % labelEvery === 0 ? (
                <text key={week} x={colX(col)} y={20}>
                  {formatDay(weekStart(week))}
                </text>
              ) : null,
            )}
          </g>
          <g className="heatmap__units">
            {units.map((unit, row) => (
              <text key={unit.code} x={2} y={rowY(row) + 11}>
                {unit.label}
              </text>
            ))}
          </g>
          {cells}
          {markedColumn >= 0 && (
            <rect className="heatmap__marked" x={colX(markedColumn) - 1.5} y={HEADER - 2} width={cellW + 3} height={rows.length * ROW + 1} rx={3} />
          )}
          {hover && outline(hover, 'heatmap__hover')}
          {cursor && outline(cursor, 'heatmap__cursor')}
        </svg>
      </div>

      <p id={`${titleId}-live`} className="visually-hidden" aria-live="polite">
        {cursor ? describe(cursor) : ''}
      </p>

      {open && (
        <div
          ref={popoverRef}
          className="heatmap__popover"
          role="dialog"
          aria-labelledby={titleId}
          tabIndex={-1}
          style={popoverStyle}
          onPointerEnter={keepOpen}
          onPointerLeave={() => schedule(null, CLOSE_DELAY)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              close();
            }
          }}
        >
          <UnitDetails
            unit={units[open.row]}
            status={rows[open.row][open.col]}
            heading={
              <header className="heatmap__popover-head">
                <h2 id={titleId}>{units[open.row].code}</h2>
                <span>Week of {formatDay(weekStart(weeks[open.col]))}</span>
                <button type="button" onClick={close} aria-label="Close details">
                  <img src={eventsAsset('close.svg')} alt="" width={16} height={16} />
                </button>
              </header>
            }
          />
        </div>
      )}
    </div>
  );
}
