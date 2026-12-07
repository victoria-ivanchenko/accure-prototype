import { useEffect, useRef, useState } from 'react';
import type { Entity } from '../../data/analytics';
import { powerIcon } from '../power/icons';
import { alertsAsset } from '../alerts/icons';
import { eventsAsset } from '../events/icons';

type EntityPickerProps = {
  entities: Entity[];
  /** Singular noun for labels, e.g. "inverter". */
  noun: string;
  selected: string[];
  onChange: (selected: string[]) => void;
};

/** The top bar pill: lists the inverters or plants shown and lets the user pick them (at least one). */
export function EntityPicker({ entities, noun, selected, onChange }: EntityPickerProps) {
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

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      if (selected.length > 1) onChange(selected.filter((s) => s !== id));
    } else {
      onChange(entities.map((i) => i.id).filter((i) => i === id || selected.includes(i)));
    }
  };

  const label = entities
    .filter((i) => selected.includes(i.id))
    .map((i) => i.name)
    .join(', ');

  return (
    <div className="entity-picker" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="list-pill"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="entity-picker-menu"
      >
        <img src={powerIcon('map-pin')} alt="" width={24} height={24} />
        <span>{label}</span>
        <img src={alertsAsset('chevron-down.svg')} alt="" width={20} height={20} />
      </button>

      {open && (
        <div className="entity-picker__menu" id="entity-picker-menu" role="group" aria-label={`${noun[0].toUpperCase()}${noun.slice(1)}s shown`}>
          {entities.map((inv) => {
            const checked = selected.includes(inv.id);
            const locked = checked && selected.length === 1;
            return (
              <button
                key={inv.id}
                type="button"
                aria-pressed={checked}
                aria-disabled={locked}
                title={locked ? `At least one ${noun} stays selected` : undefined}
                className={checked ? 'is-checked' : undefined}
                onClick={() => toggle(inv.id)}
              >
                <span className="entity-picker__swatch" style={{ background: inv.color }} />
                <span>{inv.name}</span>
                {checked && <img src={eventsAsset('check.svg')} alt="" width={12} height={12} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
