import { useEffect, useRef, type ReactNode } from 'react';
import { asset } from './icons';
import './Modal.css';

type ModalProps = {
  title: string;
  width: number;
  onClose: () => void;
  children: ReactNode;
};

export function Modal({ title, width, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width }} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <button type="button" className="icon-button modal__close" onClick={onClose} aria-label="Close">
          <img src={asset('modal-close.svg')} alt="" width={24} height={24} />
        </button>
        {children}
      </div>
    </div>
  );
}
