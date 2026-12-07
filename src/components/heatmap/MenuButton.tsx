import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { eventsAsset } from '../events/icons';

type MenuButtonProps<T extends string> = {
  label: ReactNode;
  /** Accessible name of the menu. */
  name: string;
  icon?: ReactNode;
  trailing?: ReactNode;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  align?: 'start' | 'end';
};

/** A toolbar button opening a single-choice menu (Parameters, Timeline analysis). */
export function MenuButton<T extends string>({ label, name, icon, trailing, options, value, onChange, align = 'start' }: MenuButtonProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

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
    rootRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onMenuKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('button')];
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(index + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
  };

  return (
    <div className="hm-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="hm-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        {icon}
        <span>{label}</span>
        {trailing}
      </button>

      {open && (
        <div className={`hm-menu__list hm-menu__list--${align}`} id={menuId} role="menu" aria-label={name} onKeyDown={onMenuKey}>
          {options.map((option) => (
            <button
              key={option}
              type="button"
              role="menuitemradio"
              aria-checked={option === value}
              onClick={() => {
                onChange(option);
                setOpen(false);
                buttonRef.current?.focus();
              }}
            >
              <span>{option}</span>
              {option === value && <img src={eventsAsset('check.svg')} alt="" width={12} height={12} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
