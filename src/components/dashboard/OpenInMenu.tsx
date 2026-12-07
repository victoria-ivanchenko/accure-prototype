import { useCallback, useRef, useState } from 'react';
import { asset } from './icons';
import { useDismiss } from './useDismiss';
import './OpenInMenu.css';

const targets = [
  { label: 'Site Map', icon: 'nav-site-map.svg' },
  { label: 'Heatmap', icon: 'nav-heat-map.svg' },
  { label: 'Inverter', icon: 'nav-gauge.svg' },
  { label: 'Data Explorer', icon: 'nav-data-explorer.svg' },
];

/** Row "more" button that opens the "Open in" view switcher. */
export function OpenInMenu({ subject }: { subject: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div className="open-in" ref={ref}>
      <button
        type="button"
        className="icon-button"
        aria-label={`More actions for ${subject}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <img src={asset('more-vertical.svg')} alt="" width={16} height={16} />
      </button>
      {open && (
        <div className="open-in__menu" role="menu" aria-label={`Open ${subject} in`}>
          <div className="open-in__heading">Open in</div>
          {targets.map((target) => (
            <a key={target.label} href="#/dashboard" role="menuitem" className="open-in__item" onClick={close}>
              <span className="open-in__label">
                <img src={asset(target.icon)} alt="" width={20} height={20} />
                {target.label}
              </span>
              <img className="open-in__arrow" src={asset('arrow-up-right.svg')} alt="" width={16} height={16} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
