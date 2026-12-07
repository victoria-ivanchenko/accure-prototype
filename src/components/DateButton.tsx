import { useRef } from 'react';
import { formatDate } from '../data/analytics';
import { eventsAsset } from './events/icons';
import './DateButton.css';

type DateButtonProps = {
  value: Date;
  onChange: (date: Date) => void;
  min?: string;
  max?: string;
};

/** The top bar's "Nov 9, 2025" button: opens the browser's date picker and reports the picked day (UTC). */
export function DateButton({ value, onChange, min, max }: DateButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const iso = value.toISOString().slice(0, 10);

  const open = () => {
    const input = inputRef.current;
    if (!input) return;
    if (typeof input.showPicker === 'function') input.showPicker();
    else input.focus();
  };

  return (
    <span className="date-button">
      <button type="button" className="date-button__button" onClick={open} aria-label={`Date: ${formatDate(value)}. Change date`}>
        <img src={eventsAsset('calendar.svg')} alt="" width={16} height={16} />
        <span>{formatDate(value)}</span>
      </button>
      <input
        ref={inputRef}
        className="date-button__input"
        type="date"
        tabIndex={-1}
        aria-hidden="true"
        value={iso}
        min={min}
        max={max}
        onChange={(e) => {
          if (!e.target.value) return;
          const [y, m, d] = e.target.value.split('-').map(Number);
          onChange(new Date(Date.UTC(y, m - 1, d)));
        }}
      />
    </span>
  );
}
