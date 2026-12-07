import { useRef } from 'react';
import type { AppNotification } from '../../data/portfolio';
import { asset } from './icons';
import { useDismiss } from './useDismiss';
import './NotificationCenter.css';

type NotificationCenterProps = {
  notifications: AppNotification[];
  onReadAll: () => void;
  onClose: () => void;
};

export function NotificationCenter({ notifications, onReadAll, onClose }: NotificationCenterProps) {
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, true, onClose);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div className="notif-center" ref={ref} role="dialog" aria-label="Notification Center">
      <div className="notif-center__header">
        <div className="notif-center__title">
          <span>Notification Center</span>
          {unread > 0 && (
            <span className="notif-center__badge" aria-label={`${unread} unread`}>
              <img src={asset('badge-circle.svg')} alt="" width={20} height={20} />
              <span>{unread}</span>
            </span>
          )}
        </div>
        <div className="notif-center__actions">
          <button type="button" className="notif-center__read-all" onClick={onReadAll} disabled={unread === 0}>
            Read All
          </button>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close notifications">
            <img src={asset('x-small.svg')} alt="" width={20} height={20} />
          </button>
        </div>
      </div>
      <ul className="notif-center__list">
        {notifications.map((n) => (
          <li key={n.id} className={n.read ? undefined : 'is-unread'}>
            <span className="notif-center__icon">
              <img src={asset('ticket-clipboard.svg')} alt="" width={20} height={20} />
            </span>
            <p className="notif-center__text">
              <span className="muted">The ticket </span>
              <span>'{n.ticket}' </span>
              <span className="subtle">has been successfully resolved</span>
            </p>
            <span className="notif-center__time">{n.time}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
