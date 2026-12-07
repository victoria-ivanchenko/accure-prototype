import { useEffect, useRef, useState } from 'react';
import { eventCategories, type EventCategory } from '../../data/events';
import { eventsAsset } from './icons';

type FilterMenuProps = {
  selected: Set<EventCategory>;
  onChange: (selected: Set<EventCategory>) => void;
};

/** "Filter (n)" button with the category dropdown from the design. */
export function FilterMenu({ selected, onChange }: FilterMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = (category: EventCategory) => {
    const next = new Set(selected);
    if (next.has(category)) next.delete(category);
    else next.add(category);
    onChange(next);
  };

  return (
    <div className="event-filter" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className={`event-bar__button${open ? ' is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="event-filter-menu"
      >
        <img src={eventsAsset('filter.svg')} alt="" width={16} height={16} />
        <span>Filter{selected.size > 0 ? ` (${selected.size})` : ''}</span>
      </button>

      {open && (
        <div className="event-filter__menu" id="event-filter-menu" role="group" aria-label="Filter by device category">
          <div className="event-filter__head">
            <span>Filter</span>
            <button type="button" className="event-filter__reset" onClick={() => onChange(new Set())} disabled={selected.size === 0}>
              Reset
            </button>
            <button type="button" className="event-filter__close" onClick={() => setOpen(false)} aria-label="Close filter">
              <img src={eventsAsset('close.svg')} alt="" width={20} height={20} />
            </button>
          </div>
          {eventCategories.map((category) => {
            const checked = selected.has(category);
            return (
              <button
                key={category}
                type="button"
                aria-pressed={checked}
                className={`event-filter__option${checked ? ' is-checked' : ''}`}
                onClick={() => toggle(category)}
              >
                <span>{category}</span>
                {checked && <img src={eventsAsset('check.svg')} alt="" width={12} height={12} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
