import { useEffect, useState } from 'react';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';

const currentRoute = () => (window.location.hash.startsWith('#/dashboard') ? 'dashboard' : 'login');

/** Minimal hash routing: #/ shows the login, #/dashboard the portfolio overview. */
export function App() {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    const onHash = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return route === 'dashboard' ? <DashboardPage /> : <LoginPage />;
}
