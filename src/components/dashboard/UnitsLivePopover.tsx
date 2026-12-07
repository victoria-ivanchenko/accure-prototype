import { useId, useState } from 'react';
import { unitsLive } from '../../data/portfolio';
import { asset } from './icons';
import './UnitsLivePopover.css';

/** "Units reporting" tag that shows which units are missing on hover or focus. */
export function UnitsTag({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <span
      className="units-tag"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <button type="button" className="tag tag--interactive" aria-describedby={open ? id : undefined} onClick={(e) => e.stopPropagation()}>
        {label}
      </button>
      {open && (
        <div className="units-popover" role="tooltip" id={id}>
          <div className="units-popover__header">
            <div className="units-popover__summary">
              <img src={asset('units-live-dot.svg')} alt="" width={8} height={8} />
              <span>{unitsLive.summary}</span>
            </div>
            <span className="units-popover__time">{unitsLive.timestamp}</span>
          </div>
          <img className="units-popover__divider" src={asset('popover-divider.svg')} alt="" width={227} height={1} />
          <div className="units-popover__missing">
            <span className="units-popover__label">Missing Units</span>
            <ul className="units-popover__list">
              {unitsLive.missing.map((unit) => (
                <li key={unit.id}>
                  <span className="units-popover__unit">{unit.id}</span>
                  <span>{unit.since}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </span>
  );
}
