import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flatten, site, type FlatNode } from '../data/sitemap';
import { scoreColor, severity } from '../data/status';
import { ListTopBar } from '../components/ListTopBar';
import { NavPill } from '../components/nav/NavPill';
import { powerIcon } from '../components/power/icons';
import { alertsAsset } from '../components/alerts/icons';
import { sitemapAsset } from '../components/sitemap/icons';
import { SiteTree } from '../components/sitemap/SiteTree';
import { SystemsPanel } from '../components/systems/SystemsPanel';
import { DetailSections, LogsLink, ScoreBars } from '../components/systems/DetailSections';
import './SiteMapPage.css';

const nodes = flatten(site);
const byId = new Map(nodes.map((n) => [n.id, n]));
const ZOOMS = [50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150];
const MIN = 0.5;
const MAX = 1.5;
const clampZoom = (z: number) => Math.min(MAX, Math.max(MIN, Math.round(z * 10) / 10));

/** The root's top edge sits this far below the canvas top, as in the design. */
const ROOT_TOP = 138;

const ancestorsOf = (id: string) => {
  const list: string[] = [];
  for (let n = byId.get(id); n?.parentId; n = byId.get(n.parentId)) list.push(n.parentId);
  return list;
};

type Anchor = { id: string; x: number; y: number; reveal?: boolean };

/** Site Map (#/sitemap): the site's units as a tree you can pan, zoom, expand and select, with the Systems list on the right. */
export function SiteMapPage() {
  // Design "Detailed/Default": the site and its stations, with their values.
  const [detailsOpen, setDetailsOpen] = useState(() => new Set([site.id, ...site.children.map((c) => c.id)]));
  const [childrenShown, setChildrenShown] = useState(() => new Set([site.id]));
  const [selected, setSelected] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number } | null>(null);
  const [hint, setHint] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);
  const treeRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<Anchor | null>(null);
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  const cardRect = (id: string) => treeRef.current?.querySelector(`[data-node="${id}"]`)?.getBoundingClientRect();

  // Once the tree is laid out: centre the site card on first render, then keep the card the user acted on
  // where it was, or bring a card picked in the list into view.
  const onLayout = () => {
    const canvas = canvasRef.current?.getBoundingClientRect();
    if (!canvas) return;
    if (!pan) {
      setPan({ x: canvas.width / 2, y: ROOT_TOP });
      return;
    }
    const anchor = anchorRef.current;
    const rect = anchor && cardRect(anchor.id);
    anchorRef.current = null;
    if (!anchor || !rect) return;
    if (anchor.reveal) {
      const inside = rect.left >= canvas.left && rect.right <= canvas.right && rect.top >= canvas.top && rect.bottom <= canvas.bottom;
      if (!inside) setPan({ x: pan.x + canvas.left + canvas.width / 2 - (rect.left + rect.width / 2), y: pan.y + canvas.top + canvas.height / 3 - rect.top });
    } else if (rect.left !== anchor.x || rect.top !== anchor.y) {
      setPan({ x: pan.x + anchor.x - rect.left, y: pan.y + anchor.y - rect.top });
    }
  };

  const anchorOn = (id: string) => {
    const rect = cardRect(id);
    if (rect) anchorRef.current = { id, x: rect.left, y: rect.top };
  };

  const toggle = (set: Set<string>, id: string) => {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  };

  // Units on screen: the site and the children of every shown node.
  const visible = useMemo(() => nodes.filter((n) => ancestorsOf(n.id).every((a) => childrenShown.has(a))), [childrenShown]);
  const allOpen = visible.every((n) => detailsOpen.has(n.id));

  const zoomTo = (next: number, cx?: number, cy?: number) => {
    const canvas = canvasRef.current?.getBoundingClientRect();
    if (!canvas || !pan) return;
    const z = clampZoom(next);
    // Zoom around the pointer, or the canvas centre.
    const px = cx ?? canvas.width / 2;
    const py = cy ?? canvas.height / 2;
    setPan({ x: px - ((px - pan.x) * z) / zoom, y: py - ((py - pan.y) * z) / zoom });
    setZoom(z);
  };

  // Scroll to zoom; the listener is not passive so the page does not scroll. Re-attached on every render to see the current zoom.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const box = canvas.getBoundingClientRect();
      zoomTo(zoom + (event.deltaY < 0 ? 0.1 : -0.1), event.clientX - box.left, event.clientY - box.top);
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  });

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pan || (event.target as HTMLElement).closest('button, a, select, .sitemap__hint')) return;
    dragRef.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag) setPan({ x: drag.panX + event.clientX - drag.x, y: drag.panY + event.clientY - drag.y });
  };
  const onPointerUp = () => {
    dragRef.current = null;
  };

  const onCanvasKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || !pan) return;
    const step = 40;
    const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (moves[event.key]) {
      event.preventDefault();
      setPan({ x: pan.x + moves[event.key][0], y: pan.y + moves[event.key][1] });
    } else if (event.key === '+' || event.key === '=') zoomTo(zoom + 0.1);
    else if (event.key === '-') zoomTo(zoom - 0.1);
  };

  // Selecting in the list opens the branch that holds the unit and brings it into view.
  const select = (id: string | null, fromList = false) => {
    setSelected(id);
    if (!id || !fromList) return;
    const hidden = ancestorsOf(id).filter((a) => !childrenShown.has(a));
    if (hidden.length) setChildrenShown(new Set([...childrenShown, ...hidden]));
    anchorRef.current = { id, x: 0, y: 0, reveal: true };
  };

  const alertState = useCallback((n: FlatNode) => severity[n.status], []);
  const items = useMemo(() => nodes.map((n) => ({ ...n, name: n.path })), []);

  return (
    <div className="sitemap">
      <ListTopBar
        title="Site Map"
        pill={
          <NavPill className="list-pill">
            <img src={powerIcon('map-pin')} alt="" width={24} height={24} />
            <span>Site A</span>
            <img src={alertsAsset('chevron-down.svg')} alt="" width={20} height={20} />
          </NavPill>
        }
        actions={<span />}
      />

      <div className="sitemap__body">
        <main
          ref={canvasRef}
          className="sitemap__canvas"
          aria-label="Site map. Drag or use the arrow keys to pan, scroll or press plus and minus to zoom."
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onCanvasKey}
        >
          <div
            ref={treeRef}
            className="sitemap__tree"
            style={{ transform: `translate(${pan?.x ?? 0}px, ${pan?.y ?? 0}px) scale(${zoom})`, visibility: pan ? undefined : 'hidden' }}
          >
            <SiteTree
              root={site}
              state={{
                onLayout,
                detailsOpen,
                childrenShown,
                selected,
                onActivate: (id) => {
                  anchorOn(id);
                  select(id);
                  setDetailsOpen(toggle(detailsOpen, id));
                },
                onToggleDetails: (id) => {
                  anchorOn(id);
                  setDetailsOpen(toggle(detailsOpen, id));
                },
                onToggleChildren: (id) => {
                  anchorOn(id);
                  setChildrenShown(toggle(childrenShown, id));
                },
              }}
            />
          </div>

          <button
            type="button"
            className="sitemap__button sitemap__all"
            onClick={() => {
              anchorOn(site.id);
              setDetailsOpen(allOpen ? new Set() : new Set(nodes.map((n) => n.id)));
            }}
          >
            <img src={sitemapAsset(allOpen ? 'shrink.svg' : 'expand.svg')} alt="" width={16} height={16} />
            {allOpen ? 'Collapse all' : 'Expand all'}
          </button>

          <div className="sitemap__zoom" role="group" aria-label="Zoom">
            <button type="button" className="sitemap__button sitemap__icon" onClick={() => zoomTo(zoom + 0.1)} disabled={zoom >= MAX} aria-label="Zoom in">
              <img src={sitemapAsset('zoom-in.svg')} alt="" width={16} height={16} />
            </button>
            <div className="sitemap__zoom-row">
              <button type="button" className="sitemap__button sitemap__icon" onClick={() => zoomTo(zoom - 0.1)} disabled={zoom <= MIN} aria-label="Zoom out">
                <img src={sitemapAsset('zoom-out.svg')} alt="" width={16} height={16} />
              </button>
              <label className="sitemap__zoom-select">
                <span className="visually-hidden">Zoom level</span>
                <select value={Math.round(zoom * 100)} onChange={(e) => zoomTo(Number(e.target.value) / 100)}>
                  {ZOOMS.map((z) => (
                    <option key={z} value={z}>
                      {z}%
                    </option>
                  ))}
                </select>
                <img src={sitemapAsset('zoom-chevron.svg')} alt="" width={16} height={16} />
              </label>
            </div>
          </div>

          {hint && (
            <p className="sitemap__hint">
              Click the
              <img src={sitemapAsset('eye.svg')} alt="eye button" width={16} height={16} />
              on the line between nodes to expand · Drag to pan · Scroll to zoom
              <button type="button" onClick={() => setHint(false)} aria-label="Dismiss hint">
                <img src={sitemapAsset('x.svg')} alt="" width={16} height={16} />
              </button>
            </p>
          )}
        </main>

        <SystemsPanel
          items={items}
          sortLabel="Alert state"
          sortValue={alertState}
          defaultSort={{ by: 'value', descending: true }}
          openIndicator="led"
          renderDetails={(node) => (
            <DetailSections
              sections={[
                { rows: [['Event logs', <LogsLink count={node.logs} />]] },
                {
                  title: 'Performance',
                  rows: [
                    ['Lifetime score', <ScoreBars value={node.scores[0]} color={scoreColor[node.status]} label={`${node.scores[0]}%`} />],
                    ['Maintenance score', <ScoreBars value={node.scores[1]} color={scoreColor[node.status]} label={`${node.scores[1]}%`} />],
                    ...node.performance,
                  ],
                },
                { title: 'Specifications', rows: node.specs },
              ]}
            />
          )}
          csv={{
            filename: 'site-a-systems.csv',
            header: ['Unit', 'Alert state', 'Event logs', 'Lifetime score', 'Maintenance score', 'Values', 'Device'],
            row: (n) => [n.path, n.status, n.logs, `${n.scores[0]}%`, `${n.scores[1]}%`, n.metrics.map((m) => `${m.label}: ${m.value}`).join('; '), n.specs[0][1]],
          }}
          expanded={selected}
          onExpandedChange={(id) => select(id, true)}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
        />
      </div>
    </div>
  );
}
