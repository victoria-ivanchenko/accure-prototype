import { useEffect, useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { PowerPage } from './pages/PowerPage';

type Route = 'login' | 'dashboard' | 'power';

const currentRoute = (): Route => {
  const hash = window.location.hash;
  if (hash.startsWith('#/dashboard')) return 'dashboard';
  if (hash.startsWith('#/power')) return 'power';
  return 'login';
};

/** Minimal hash routing: #/ login, #/dashboard portfolio overview, #/power the Power screen. */
export function App() {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    const onHash = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (route === 'dashboard') return <DashboardPage />;
  if (route === 'power') return <PowerPage />;
  return <LoginPage />;
}
