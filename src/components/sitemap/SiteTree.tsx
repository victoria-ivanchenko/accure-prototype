import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { SiteNode } from '../../data/sitemap';
import { statusLed } from '../../data/status';
import { asset as dashboardAsset } from '../dashboard/icons';
import { sitemapAsset } from './icons';

type TreeState = {
  /** Nodes whose values are shown. */
  detailsOpen: Set<string>;
  /** Nodes whose children are shown. */
  childrenShown: Set<string>;
  selected: string | null;
  /** The card was clicked: select it and show or hide its values. */
  onActivate: (id: string) => void;
  onToggleDetails: (id: string) => void;
  onToggleChildren: (id: string) => void;
  /** Called once the cards are measured and placed. */
  onLayout: () => void;
};

// Spacing from the design: 24px between cards in a row, 48px between rows, the eye button 24px under its card.
const H_GAP = 24;
const V_GAP = 48;
const STEM = 24;
const DASHED = 50;
const COMPACT_HEIGHT = 84;

const isTop = (node: SiteNode) => node.kind === 'site' || node.kind === 'station';
/** Before a card is measured: 160 wide, 180 when its values show (open cards grow to fit longer values). */
const defaultWidth = (node: SiteNode, open: boolean) => (open && !isTop(node) ? 180 : 160);
/** A pointer that moves further than this between press and release was panning, not clicking. */
const CLICK_SLOP = 4;

type Box = { x: number; y: number; w: number; h: number };
type Range = [min: number, max: number];

/**
 * Tidy tree layout: rows by depth, and each subtree's outline per depth (its contour) packed against its
 * left sibling's, so deeper rows can sit under neighbours that show no children (as in the design).
 */
function layoutTree(root: SiteNode, shown: Set<string>, open: Set<string>, heights: Record<string, number>, widths: Record<string, number>) {
  const cardWidth = (node: SiteNode, isOpen: boolean) => widths[node.id] ?? defaultWidth(node, isOpen);
  const depthOf = new Map<string, number>();
  const rowHeight: number[] = [];
  const visit = (node: SiteNode, depth: number) => {
    depthOf.set(node.id, depth);
    rowHeight[depth] = Math.max(rowHeight[depth] ?? 0, heights[node.id] ?? COMPACT_HEIGHT);
    if (shown.has(node.id)) node.children.forEach((c) => visit(c, depth + 1));
  };
  visit(root, 0);
  const rowY = rowHeight.reduce<number[]>((ys, _, d) => [...ys, d === 0 ? 0 : ys[d - 1] + rowHeight[d - 1] + V_GAP], []);

  const offsets = new Map<string, number>();
  const shape = (node: SiteNode): Range[] => {
    const half = cardWidth(node, open.has(node.id)) / 2;
    const contour: Range[] = [[-half, half]];
    if (!node.children.length) return contour;
    // Hidden children: the dashed line and eye button reach into the next row.
    if (!shown.has(node.id)) return [...contour, [-12, 12]];

    const placed: Range[] = [];
    const kids = node.children.map((child) => {
      const kid = shape(child);
      let offset = 0;
      if (placed.length) {
        offset = -Infinity;
        for (let d = 0; d < Math.min(placed.length, kid.length); d++) offset = Math.max(offset, placed[d][1] - kid[d][0] + H_GAP);
      }
      kid.forEach(([a, b], d) => (placed[d] = placed[d] ? [Math.min(placed[d][0], a + offset), Math.max(placed[d][1], b + offset)] : [a + offset, b + offset]));
      return { id: child.id, offset };
    });
    const mid = (kids[0].offset + kids[kids.length - 1].offset) / 2;
    kids.forEach((k) => offsets.set(k.id, k.offset - mid));
    placed.forEach(([a, b], d) => {
      const r: Range = [a - mid, b - mid];
      contour[d + 1] = contour[d + 1] ? [Math.min(contour[d + 1][0], r[0]), Math.max(contour[d + 1][1], r[1])] : r;
    });
    return contour;
  };
  shape(root);

  const boxes = new Map<string, Box>();
  const place = (node: SiteNode, x: number) => {
    const d = depthOf.get(node.id)!;
    boxes.set(node.id, { x, y: rowY[d], w: cardWidth(node, open.has(node.id)), h: heights[node.id] ?? COMPACT_HEIGHT });
    if (shown.has(node.id)) node.children.forEach((c) => place(c, x + offsets.get(c.id)!));
  };
  place(root, 0);
  return boxes;
}

const chipTone = (value: string) => (['Poor', 'Critical'].includes(value) ? 'bad' : ['Fair', 'Warning'].includes(value) ? 'warn' : 'good');

/** The inside of a card: badge, name (selects the card), LED, values toggle and values. */
function NodeCard({ node, state }: { node: SiteNode; state: TreeState }) {
  const open = state.detailsOpen.has(node.id);

  return (
    <>
      <div className={`node-card__head${open && !isTop(node) ? ' node-card__head--tight' : ''}`}>
        {node.badge && <span className="node-card__badge">{node.badge}</span>}
        <button type="button" className="node-card__select" aria-pressed={state.selected === node.id} aria-expanded={open}>
          {node.name}
          <span className="visually-hidden">, {node.status}</span>
        </button>
        <div className="node-card__status">
          <img src={dashboardAsset(statusLed[node.status])} alt="" width={32} height={8} />
          <button
            type="button"
            className="node-card__toggle"
            aria-expanded={open}
            aria-label={`${open ? 'Hide' : 'Show'} ${node.name} values`}
            onClick={(event) => {
              event.stopPropagation();
              state.onToggleDetails(node.id);
            }}
          >
            <img src={sitemapAsset(open ? 'chevron-up.svg' : 'chevron-down.svg')} alt="" width={16} height={16} />
          </button>
        </div>
      </div>

      {open && (
        <dl className="node-card__metrics">
          {node.metrics.map((m) => (
            <div key={m.label}>
              <dt>{m.label}</dt>
              <dd>{m.chip ? <span className={`node-card__chip node-card__chip--${chipTone(m.value)}`}>{m.value}</span> : m.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}

/** The site's units as cards joined by connector lines, with an eye button under each card that has children. */
export function SiteTree({ root, state }: { root: SiteNode; state: TreeState }) {
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [widths, setWidths] = useState<Record<string, number>>({});
  const cardsRef = useRef(new Map<string, HTMLDivElement>());
  const pressRef = useRef<{ x: number; y: number } | null>(null);

  const visible = useMemo(() => {
    const list: SiteNode[] = [];
    const walk = (n: SiteNode) => {
      list.push(n);
      if (state.childrenShown.has(n.id)) n.children.forEach(walk);
    };
    walk(root);
    return list;
  }, [root, state.childrenShown]);

  const boxes = useMemo(
    () => layoutTree(root, state.childrenShown, state.detailsOpen, heights, widths),
    [root, state.childrenShown, state.detailsOpen, heights, widths],
  );

  // Measure the cards (offsetHeight ignores the zoom transform) and lay out again until the sizes settle.
  useLayoutEffect(() => {
    let changed = false;
    const nextHeights = { ...heights };
    const nextWidths = { ...widths };
    cardsRef.current.forEach((el, id) => {
      if (nextHeights[id] !== el.offsetHeight || nextWidths[id] !== el.offsetWidth) {
        nextHeights[id] = el.offsetHeight;
        nextWidths[id] = el.offsetWidth;
        changed = true;
      }
    });
    if (changed) {
      setHeights(nextHeights);
      setWidths(nextWidths);
    } else state.onLayout();
  });

  const lines: React.ReactNode[] = [];
  const eyes: React.ReactNode[] = [];
  visible.forEach((node) => {
    if (!node.children.length) return;
    const box = boxes.get(node.id)!;
    const bottom = box.y + box.h;
    const shown = state.childrenShown.has(node.id);
    if (shown) {
      const kids = node.children.map((c) => boxes.get(c.id)!);
      const bus = bottom + STEM;
      lines.push(<line key={`${node.id}-stem`} x1={box.x} x2={box.x} y1={bottom} y2={bus} />);
      lines.push(<line key={`${node.id}-bus`} x1={kids[0].x} x2={kids[kids.length - 1].x} y1={bus} y2={bus} />);
      kids.forEach((k, i) => lines.push(<line key={`${node.id}-${i}`} x1={k.x} x2={k.x} y1={bus} y2={k.y} />));
    } else {
      lines.push(<line key={`${node.id}-dash`} className="site-tree__dash" x1={box.x + 1} x2={box.x + 1} y1={bottom} y2={bottom + DASHED} />);
    }
    eyes.push(
      <button
        key={node.id}
        type="button"
        className="site-tree__eye"
        style={{ left: box.x - 12, top: bottom + STEM - 12 }}
        aria-expanded={shown}
        aria-label={`${shown ? 'Hide' : 'Show'} the ${node.children.length} ${node.children.length === 1 ? 'unit' : 'units'} under ${node.name}`}
        onClick={() => state.onToggleChildren(node.id)}
      >
        <img src={sitemapAsset(shown ? 'eye-off-circle.svg' : 'eye-circle.svg')} alt="" width={24} height={24} />
      </button>,
    );
  });

  return (
    <div className="site-tree">
      <svg className="site-tree__lines" width={1} height={1} aria-hidden="true">
        {lines}
      </svg>
      <ul className="site-tree__cards">
        {visible.map((node) => {
          const box = boxes.get(node.id)!;
          const open = state.detailsOpen.has(node.id);
          const classes = ['node-card', `node-card--${node.status.toLowerCase()}`, open && 'is-open', open && !isTop(node) && 'is-wide', state.selected === node.id && 'is-selected']
            .filter(Boolean)
            .join(' ');
          return (
            <li key={node.id}>
              <div
                ref={(el) => {
                  if (el) cardsRef.current.set(node.id, el);
                  else cardsRef.current.delete(node.id);
                }}
                className={classes}
                data-node={node.id}
                style={{ left: box.x - box.w / 2, top: box.y }}
                onPointerDown={(e) => (pressRef.current = { x: e.clientX, y: e.clientY })}
                onClick={(e) => {
                  const press = pressRef.current;
                  pressRef.current = null;
                  // Keyboard clicks have no press; a press that moved was a pan.
                  if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > CLICK_SLOP) return;
                  state.onActivate(node.id);
                }}
              >
                <NodeCard node={node} state={state} />
              </div>
            </li>
          );
        })}
      </ul>
      {eyes}
    </div>
  );
}
