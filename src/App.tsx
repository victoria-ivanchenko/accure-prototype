import { useEffect, useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { PowerPage } from './pages/PowerPage';
import { AlertsPage } from './pages/AlertsPage';
import { TicketsPage } from './pages/TicketsPage';
import { EventLogsPage } from './pages/EventLogsPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { InverterPage } from './pages/InverterPage';

type Route = 'login' | 'dashboard' | 'power' | 'alerts' | 'tickets' | 'events' | 'documents' | 'inverter';

const currentRoute = (): Route => {
  const hash = window.location.hash;
  if (hash.startsWith('#/dashboard')) return 'dashboard';
  if (hash.startsWith('#/power')) return 'power';
  if (hash.startsWith('#/alerts')) return 'alerts';
  if (hash.startsWith('#/tickets')) return 'tickets';
  if (hash.startsWith('#/events')) return 'events';
  if (hash.startsWith('#/documents')) return 'documents';
  if (hash.startsWith('#/inverter')) return 'inverter';
  return 'login';
};

/** Minimal hash routing: #/ login, #/dashboard portfolio overview, #/power the Power screen, #/alerts the Alerts screen, #/tickets the Tickets screen, #/events the Event Logs screen, #/documents the Documents screen, #/inverter Inverter Analytics. */
export function App() {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    const onHash = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (route === 'dashboard') return <DashboardPage />;
  if (route === 'power') return <PowerPage />;
  if (route === 'alerts') return <AlertsPage />;
  if (route === 'tickets') return <TicketsPage />;
  if (route === 'events') return <EventLogsPage />;
  if (route === 'documents') return <DocumentsPage />;
  if (route === 'inverter') return <InverterPage />;
  return <LoginPage />;
}
