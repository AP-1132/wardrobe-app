import { useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from '../components/common/Button';

function getLoginErrorMessage(code) {
  switch (code) {
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    default:
      return 'Unable to sign in. Please check your credentials and try again.';
  }
}

function getRegisterErrorMessage(code) {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 8 characters long.';
    default:
      return 'Unable to create your account. Please try again.';
  }
}

export default function LoginPage({ initialFocus = 'login' }) {
  const { currentUser, login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/wardrobe';

  const loginEmailRef = useRef(null);
  const registerNameRef = useRef(null);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [registerError, setRegisterError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  if (currentUser) {
    return <Navigate to="/wardrobe" replace />;
  }

  const focusRegister = () => {
    registerNameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    registerNameRef.current?.focus();
  };

  const focusLogin = () => {
    loginEmailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    loginEmailRef.current?.focus();
  };

  const handleLoginSubmit = async (event) => {
    event.preventDefault();
    setLoginError('');

    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Please enter both your email and password.');
      return;
    }

    try {
      setIsLoggingIn(true);
      await login(loginEmail.trim(), loginPassword);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setLoginError(getLoginErrorMessage(err.code));
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setRegisterError('');

    if (!regName.trim()) {
      setRegisterError('Please enter your name.');
      return;
    }

    if (!regEmail.trim() || !regPassword) {
      setRegisterError('Please enter an email and password.');
      return;
    }

    if (regPassword.length < 8) {
      setRegisterError('Use at least 8 characters for your password.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegisterError('Passwords do not match.');
      return;
    }

    try {
      setIsRegistering(true);
      await signup(regEmail.trim(), regPassword, regName.trim());
      navigate('/wardrobe', { replace: true });
    } catch (err) {
      setRegisterError(getRegisterErrorMessage(err.code));
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <section className="auth-split">
      {/* Left Panel: Login */}
      <div className="auth-split__panel auth-split__panel--login">
        <div className="auth-card">
          <h1 className="auth-card__title">Welcome back</h1>
          <p className="auth-card__subtitle">
            Log in to your personal wardrobe.
          </p>

          {loginError && (
            <div className="form-error" role="alert">
              {loginError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="login-email" className="form-label">
                Email
              </label>
              <input
                ref={loginEmailRef}
                id="login-email"
                type="email"
                className="form-input"
                placeholder="alex@example.com"
                value={loginEmail}
                autoComplete="email"
                autoFocus={initialFocus === 'login'}
                disabled={isLoggingIn}
                onChange={(event) => setLoginEmail(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password" className="form-label">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={loginPassword}
                autoComplete="current-password"
                disabled={isLoggingIn}
                onChange={(event) => setLoginPassword(event.target.value)}
                required
              />
            </div>

            <Button type="submit" className="btn--full" disabled={isLoggingIn}>
              {isLoggingIn ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          <p className="auth-card__footer">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              className="auth-card__switch"
              onClick={focusRegister}
            >
              Create an account
            </button>
          </p>
        </div>
      </div>

      {/* Right Panel: Create Account */}
      <div className="auth-split__panel auth-split__panel--register">
        <div className="auth-card">
          <h2 className="auth-card__title">Create Account</h2>
          <p className="auth-card__subtitle">
            Make room for a more organized wardrobe.
          </p>

          {registerError && (
            <div className="form-error" role="alert">
              {registerError}
            </div>
          )}

          <form className="auth-form" onSubmit={handleRegisterSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="register-name" className="form-label">
                Name
              </label>
              <input
                ref={registerNameRef}
                id="register-name"
                type="text"
                className="form-input"
                placeholder="Your name"
                value={regName}
                autoComplete="name"
                autoFocus={initialFocus === 'register'}
                disabled={isRegistering}
                onChange={(event) => setRegName(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-email" className="form-label">
                Email
              </label>
              <input
                id="register-email"
                type="email"
                className="form-input"
                placeholder="alex@example.com"
                value={regEmail}
                autoComplete="email"
                disabled={isRegistering}
                onChange={(event) => setRegEmail(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="register-password" className="form-label">
                Password
              </label>
              <input
                id="register-password"
                type="password"
                className="form-input"
                placeholder="Create a password"
                value={regPassword}
                autoComplete="new-password"
                disabled={isRegistering}
                onChange={(event) => setRegPassword(event.target.value)}
                required
              />
              <span className="form-hint">Use at least 8 characters.</span>
            </div>

            <div className="form-group">
              <label htmlFor="register-confirm-password" className="form-label">
                Confirm password
              </label>
              <input
                id="register-confirm-password"
                type="password"
                className="form-input"
                placeholder="Re-enter your password"
                value={regConfirmPassword}
                autoComplete="new-password"
                disabled={isRegistering}
                onChange={(event) => setRegConfirmPassword(event.target.value)}
                required
              />
            </div>

            <Button type="submit" className="btn--full" disabled={isRegistering}>
              {isRegistering ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p className="auth-card__footer">
            Already have an account?{' '}
            <button
              type="button"
              className="auth-card__switch"
              onClick={focusLogin}
            >
              Log in
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}