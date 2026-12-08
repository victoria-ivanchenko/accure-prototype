import { asset } from './icons';
import './Sidebar.css';

type NavItem = { label: string; icon: string; href: string; badge?: boolean };
type NavGroup = { title: string; toggle?: string; tracked?: boolean; gap: 'tight' | 'loose'; items: NavItem[] };

const groups: NavGroup[] = [
  {
    title: 'Home',
    tracked: true,
    gap: 'loose',
    items: [
      { label: 'Portfolio Overview', icon: 'layout-dashboard.svg', href: '#/dashboard' },
    ],
  },
  {
    title: 'Operation',
    tracked: true,
    toggle: 'chevron-down.svg',
    gap: 'loose',
    items: [
      { label: 'Alerts', icon: 'nav-alerts.svg', href: '#/alerts' },
      { label: 'Tickets', icon: 'nav-tickets.svg', href: '#/tickets' },
      { label: 'Event Logs', icon: 'nav-event-logs.svg', href: '#/events' },
      { label: 'Documents', icon: 'nav-documents.svg', href: '#/documents' },
    ],
  },
  {
    title: 'Monitoring',
    toggle: 'chevron-down.svg',
    gap: 'tight',
    items: [
      { label: 'Inverter', icon: 'nav-gauge.svg', href: '#/inverter' },
      { label: 'Battery', icon: 'nav-zap.svg', href: '#/battery', badge: true },
    ],
  },
  {
    title: 'System Engineering',
    toggle: 'chevron-down-alt.svg',
    gap: 'tight',
    items: [
      { label: 'Heat Map', icon: 'nav-heat-map.svg', href: '#/heatmap' },
      { label: 'Site Map', icon: 'nav-site-map.svg', href: '#/sitemap' },
      { label: 'Data Explorer', icon: 'nav-data-explorer.svg', href: '#/power' },
    ],
  },
];

/** `route` is the current screen (e.g. "alerts"); its item is highlighted. */
export function Sidebar({ route, onClose }: { route: string; onClose: () => void }) {
  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <img src={asset('sma-logo.svg')} alt="SMA" width={50} height={31} />
        <button type="button" className="icon-button" onClick={onClose} aria-label="Collapse navigation">
          <img src={asset('close-navigation.svg')} alt="" width={24} height={24} />
        </button>
      </div>

      <nav className="sidebar__menu" aria-label="Main">
        {groups.map((group) => (
          <div key={group.title} className={`sidebar__group sidebar__group--${group.gap}`}>
            <div className="sidebar__group-title">
              <span className={group.tracked ? 'is-tracked' : undefined}>{group.title}</span>
              {group.toggle && <img src={asset(group.toggle)} alt="" width={20} height={20} />}
            </div>
            <ul className="sidebar__items">
              {group.items.map((item) => (
                <li key={item.label}>
                  <a href={item.href} className={`sidebar__item${item.href === `#/${route}` ? ' is-active' : ''}`} aria-current={item.href === `#/${route}` ? 'page' : undefined}>
                    <img src={asset(item.icon)} alt="" width={20} height={20} />
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="bess-tag">
                        <img src={asset('bess-pro-tag.svg')} alt="" width={16} height={16} />
                        BESS pro
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__tiers">
          <span className="tier tier--predict"><img src={asset('tier-predict.svg')} alt="" width={16} height={16} /></span>
          <span className="tier tier--monitor"><img src={asset('tier-monitor.svg')} alt="" width={16} height={16} /></span>
          <span className="tier tier--bess"><img src={asset('tier-bess.svg')} alt="" width={16} height={16} /></span>
          <span className="sidebar__tiers-label">Pro Tiers Active</span>
        </div>
        <button type="button" className="sidebar__user">
          <span className="sidebar__avatar">
            <img src={asset('sma-avatar.png')} alt="" width={24} height={15} />
          </span>
          <span className="sidebar__user-text">
            <span className="sidebar__user-name">User Name</span>
            <span className="sidebar__user-org">SMA</span>
          </span>
          <img src={asset('chevron-right.svg')} alt="" width={20} height={20} />
        </button>
      </div>
    </aside>
  );
}
