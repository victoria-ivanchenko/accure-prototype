import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { asset } from './icons';
import './OpenInMenu.css';

const targets = [
  { label: 'Site Map', icon: 'nav-site-map.svg', href: '#/sitemap' },
  { label: 'Heatmap', icon: 'nav-heat-map.svg', href: '#/heatmap' },
  { label: 'Inverter', icon: 'nav-gauge.svg', href: '#/inverter' },
  { label: 'Data Explorer', icon: 'nav-data-explorer.svg', href: '#/power' },
];

const WIDTH = 220;
const GAP = 10;
const MARGIN = 8;

/**
 * Row "more" button that opens the "Open in" view switcher. The menu is rendered in a portal so the
 * table's rounded, clipped container cannot cut it off; it opens upwards when there is no room below.
 */
export function OpenInMenu({ subject }: { subject: string }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useLayoutEffect(() => {
    if (!open) return setPosition(null);
    const place = () => {
      const button = buttonRef.current?.getBoundingClientRect();
      const menu = menuRef.current;
      if (!button || !menu) return;
      const height = menu.offsetHeight;
      const below = button.bottom + GAP + height <= window.innerHeight - MARGIN;
      const top = below ? button.bottom + GAP : Math.max(MARGIN, button.top - GAP - height);
      const left = Math.min(Math.max(MARGIN, button.right + 1 - WIDTH), window.innerWidth - WIDTH - MARGIN);
      setPosition({ top, left });
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open]);

  // Close on Escape (focus back to the button) or a press outside the button and the menu.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!buttonRef.current?.contains(target) && !menuRef.current?.contains(target)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  // Once placed (and visible), move focus into the menu.
  const placed = position !== null;
  useEffect(() => {
    if (placed) menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
  }, [placed]);

  const onMenuKey = (event: React.KeyboardEvent) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 }[event.key]!;
    items[(next + items.length) % items.length]?.focus();
  };

  return (
    <div className="open-in">
      <button
        ref={buttonRef}
        type="button"
        className="icon-button"
        aria-label={`More actions for ${subject}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <img src={asset('more-vertical.svg')} alt="" width={16} height={16} />
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="open-in__menu"
            role="menu"
            aria-label={`Open ${subject} in`}
            style={position ?? { top: 0, left: 0, visibility: 'hidden' }}
            onKeyDown={onMenuKey}
          >
            <div className="open-in__heading">Open in</div>
            {targets.map((target) => (
              <a key={target.label} href={target.href} role="menuitem" className="open-in__item" onClick={close}>
                <span className="open-in__label">
                  <img src={asset(target.icon)} alt="" width={20} height={20} />
                  {target.label}
                </span>
                <img className="open-in__arrow" src={asset('arrow-up-right.svg')} alt="" width={16} height={16} />
              </a>
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
}
