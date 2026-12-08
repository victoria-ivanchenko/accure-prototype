import type { ReactNode } from 'react';
import { Sidebar } from '../dashboard/Sidebar';
import { setNavOpen, useNavOpen } from './navState';
import './AppShell.css';

/** Every screen after login: the navigation, while open, beside the page. It stays open across screens until closed. */
export function AppShell({ route, children }: { route: string; children: ReactNode }) {
  const navOpen = useNavOpen();
  return (
    <div className="app-shell">
      {navOpen && <Sidebar route={route} onClose={() => setNavOpen(false)} />}
      <div className="app-shell__page">{children}</div>
    </div>
  );
}
