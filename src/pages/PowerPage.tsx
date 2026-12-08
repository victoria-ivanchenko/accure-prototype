import { useEffect, useRef, useState } from 'react';
import { initialSelection, sites } from '../data/power';
import { powerIcon } from '../components/power/icons';
import { NavigationPanel } from '../components/power/NavigationPanel';
import { ParametersPanel } from '../components/power/ParametersPanel';
import { setNavOpen as setMenuOpen, useNavOpen as useMenuOpen } from '../components/shell/navState';
import './PowerPage.css';

const COMPACT_QUERY = '(max-width: 1279px)';

function useCompact() {
  const [compact, setCompact] = useState(() => window.matchMedia(COMPACT_QUERY).matches);
  useEffect(() => {
    const media = window.matchMedia(COMPACT_QUERY);
    const onChange = () => setCompact(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);
  return compact;
}

/** Pill text: the site the selection belongs to and how many containers are picked. */
function selectionSummary(selected: Set<string>) {
  const touched = sites.filter((site) => site.containers.some((c) => selected.has(c.id)));
  if (touched.length === 0) return { site: 'All sites', containers: 'Select containers' };
  const site = touched.length === 1 ? touched[0].name : `${touched.length} sites`;
  return { site, containers: `Containers  (${selected.size} selected)` };
}

export function PowerPage() {
  const compact = useCompact();
  const menuOpen = useMenuOpen();
  const [selected, setSelected] = useState<Set<string>>(() => new Set(initialSelection));
  const [navOpen, setNavOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [paramsOpen, setParamsOpen] = useState(false);

  const pillRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const popoverOpen = navOpen && !pinned;

  // Close the popover on Escape or a press outside it (the pill toggles it itself).
  useEffect(() => {
    if (!popoverOpen) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (popoverRef.current?.contains(target) || pillRef.current?.contains(target)) return;
      setNavOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNavOpen(false);
        pillRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [popoverOpen]);

  const summary = selectionSummary(selected);
  // Pinned navigation and the parameters panel share a column on the left.
  const leftColumn = (navOpen && pinned) || paramsOpen;
  const closeNav = () => setNavOpen(false);
  const openParams = () => setParamsOpen(true);
  const closeParams = () => setParamsOpen(false);

  return (
    <div className={`power${compact ? ' power--compact' : ''}`}>
      <header className="power-bar">
        <div className="power-bar__brand">
          {menuOpen ? (
            <span className="power-bar__title">Power</span>
          ) : (
            <button type="button" className="power-bar__home" onClick={() => setMenuOpen(true)} aria-label="Power. Expand navigation">
              <img src={powerIcon('sidebar-open')} alt="" width={24} height={24} />
              <span>Power</span>
            </button>
          )}
        </div>

        <div className="power-bar__main">
          <div className="power-pill">
            <button
              ref={pillRef}
              type="button"
              className="power-pill__trigger"
              onClick={() => setNavOpen((open) => !open)}
              aria-expanded={navOpen}
              aria-haspopup={pinned ? undefined : 'dialog'}
            >
              <img
                src={powerIcon(compact ? 'map-pin-compact' : 'map-pin')}
                alt=""
                width={compact ? 22 : 24}
                height={compact ? 22 : 24}
              />
              <span>{summary.site}</span>
              <span className="power-pill__containers">{summary.containers}</span>
              {compact && <img src={powerIcon('chevron-down')} alt="" width={18} height={18} />}
            </button>
            {!compact && selected.size > 0 && (
              <button type="button" className="power-icon-button" onClick={() => setSelected(new Set())} aria-label="Clear selection">
                <img src={powerIcon('pill-x')} alt="" width={20} height={20} />
              </button>
            )}
          </div>

          {compact ? (
            <div className="power-bar__actions">
              <button type="button" className="power-button" onClick={openParams}>
                <img src={powerIcon('eye-compact')} alt="" width={17} height={17} />
                Show filters
              </button>
              <button type="button" className="power-button">
                <img src={powerIcon('calendar-days')} alt="" width={16} height={16} />
                Nov 9, 2025
              </button>
            </div>
          ) : (
            <div className="power-segmented" role="group" aria-label="View options">
              <button type="button" className="power-segmented__item">
                <img src={powerIcon('sliders-horizontal')} alt="" width={16} height={16} />
                <span>Filter</span>
              </button>
              <button type="button" className="power-segmented__item">
                <img src={powerIcon('sort-asc')} alt="" width={16} height={16} />
                <span>Sort</span>
              </button>
              <button type="button" className="power-segmented__item">
                <img src={powerIcon('layout-grid')} alt="" width={16} height={16} />
                <span>Group</span>
              </button>
              <button
                type="button"
                className="power-segmented__item power-segmented__item--wide"
                onClick={() => (paramsOpen ? closeParams() : openParams())}
                aria-pressed={paramsOpen}
              >
                <img src={powerIcon('eye')} alt="" width={16} height={16} />
                <span>Display 10/10</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="power__body">
        {leftColumn && (
          <aside className="power__column">
            {navOpen && pinned && (
              <NavigationPanel
                pinned
                short={paramsOpen}
                selected={selected}
                onSelectedChange={setSelected}
                onTogglePin={() => setPinned(false)}
                onClose={closeNav}
              />
            )}
            {paramsOpen && <ParametersPanel onClose={closeParams} />}
          </aside>
        )}

        <main className="power__content" aria-label="Power data" />

        {popoverOpen && (
          <div className="power__popover" ref={popoverRef}>
            <NavigationPanel
              pinned={false}
              short={false}
              selected={selected}
              onSelectedChange={setSelected}
              onTogglePin={() => setPinned(true)}
              onClose={closeNav}
            />
          </div>
        )}
      </div>
    </div>
  );
}
