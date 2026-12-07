import { asset } from './icons';
import './NotificationBanner.css';

export function NotificationBanner({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  return (
    <div className="banner" role="status">
      <div className="banner__body">
        <span className="banner__icon">
          <img src={asset('notification-bell.svg')} alt="" width={24} height={24} />
        </span>
        <p className="banner__text">{message}</p>
      </div>
      <div className="banner__actions">
        <button type="button" className="primary-button" onClick={onDismiss}>Resolved</button>
        <button type="button" className="icon-button" onClick={onDismiss} aria-label="Dismiss notification">
          <img src={asset('x.svg')} alt="" width={24} height={24} />
        </button>
      </div>
    </div>
  );
}
