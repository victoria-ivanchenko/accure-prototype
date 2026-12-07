import { useState, type FormEvent } from 'react';
import { TextField } from '../components/TextField';
import { Button } from '../components/Button';
import smaLogo from '../assets/sma-logo.png';
import dashboardTablet from '../assets/dashboard-tablet.png';
import panelMask from '../assets/panel-mask.svg';
import panelBackground from '../assets/panel-background.svg';
import './LoginPage.css';

type Errors = { email?: string; password?: string };

// Prototype only: any valid email and password log in; these fill the form for a quick demo.
const DEMO_EMAIL = 'demo@accure.io';
const DEMO_PASSWORD = 'demo1234';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(email: string, password: string): Errors {
  const errors: Errors = {};
  if (!email.trim()) errors.email = 'Enter your email address';
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Enter a valid email address';
  if (!password) errors.password = 'Enter your password';
  return errors;
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  function signIn() {
    // Prototype only: there is no backend, so simulate a short sign-in.
    setSubmitting(true);
    window.setTimeout(() => {
      window.location.hash = '#/dashboard';
    }, 800);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(email, password);
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;
    signIn();
  }

  function signInWithDemo() {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setErrors({});
    signIn();
  }

  return (
    <main className="login">
      <section className="login__content">
        <div className="login__header">
          <img className="login__logo" src={smaLogo} alt="SMA" width={70} height={47} />

          <div className="login__text">
            <h1 className="login__title">Welcome Back!</h1>
            <p className="login__subtitle">Enter your credentials to access your account</p>
          </div>

          <form className="login__form" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              error={errors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
            />
            <TextField
              label="Password"
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter your Password"
              value={password}
              error={errors.password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
            />
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Logging in…' : 'Login'}
            </Button>
            <p className="login__demo">
              No account?{' '}
              <button type="button" className="login__demo-link" onClick={signInWithDemo} disabled={submitting}>
                Log in with the demo account
              </button>
            </p>
          </form>
        </div>
      </section>

      <aside className="login__panel" aria-hidden="true">
        <div className="login__panel-graphics" style={{ maskImage: `url("${panelMask}")`, WebkitMaskImage: `url("${panelMask}")` }}>
          <img className="login__panel-background" src={panelBackground} alt="" width={1406.32} height={1602.22} />
        </div>
        <div className="login__tablet">
          <img src={dashboardTablet} alt="" />
        </div>
      </aside>
    </main>
  );
}
