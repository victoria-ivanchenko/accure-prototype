import { useEffect, useRef } from 'react';

type CheckboxProps = {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
};

/** Native checkbox styled as the design's 16px square; supports a mixed state. */
export function Checkbox({ checked, indeterminate = false, onChange, label }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      className="power-checkbox"
      checked={checked}
      onChange={(e) => onChange(indeterminate ? true : e.target.checked)}
      aria-label={label}
    />
  );
}
