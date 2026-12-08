type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
};

/** Native checkbox styled as the design's 16px square, ticked in brand blue. */
export function Checkbox({ checked, onChange, label }: CheckboxProps) {
  return (
    <input
      type="checkbox"
      className="power-checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      aria-label={label}
    />
  );
}
