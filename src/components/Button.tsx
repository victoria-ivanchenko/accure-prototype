import type { ButtonHTMLAttributes } from 'react';
import './Button.css';

export function Button({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className={['button', className].filter(Boolean).join(' ')} />;
}
