import { useEffect, useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { PowerPage } from './pages/PowerPage';
import { AlertsPage } from './pages/AlertsPage';
import { TicketsPage } from './pages/TicketsPage';
import { EventLogsPage } from './pages/EventLogsPage';
import { DocumentsPage } from './pages/DocumentsPage';
import { BatteryPage, InverterPage } from './pages/AnalyticsPage';
import { HeatMapPage } from './pages/HeatMapPage';
import { SiteMapPage } from './pages/SiteMapPage';

type Route = 'login' | 'dashboard' | 'power' | 'alerts' | 'tickets' | 'events' | 'documents' | 'inverter' | 'battery' | 'heatmap' | 'sitemap';

const currentRoute = (): Route => {
  const hash = window.location.hash;
  if (hash.startsWith('#/dashboard')) return 'dashboard';
  if (hash.startsWith('#/power')) return 'power';
  if (hash.startsWith('#/alerts')) return 'alerts';
  if (hash.startsWith('#/tickets')) return 'tickets';
  if (hash.startsWith('#/events')) return 'events';
  if (hash.startsWith('#/documents')) return 'documents';
  if (hash.startsWith('#/inverter')) return 'inverter';
  if (hash.startsWith('#/battery')) return 'battery';
  if (hash.startsWith('#/heatmap')) return 'heatmap';
  if (hash.startsWith('#/sitemap')) return 'sitemap';
  return 'login';
};

/** Minimal hash routing: #/ login, #/dashboard portfolio overview, #/power the Power screen, #/alerts the Alerts screen, #/tickets the Tickets screen, #/events the Event Logs screen, #/documents the Documents screen, #/inverter Inverter Analytics, #/battery Battery, #/heatmap Heat Map, #/sitemap Site Map. */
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
  if (route === 'battery') return <BatteryPage />;
  if (route === 'heatmap') return <HeatMapPage />;
  if (route === 'sitemap') return <SiteMapPage />;
  return <LoginPage />;
}
