import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Eye, EyeOff, KeyRound } from 'lucide-react';
import { CalyrusMark } from '../components/CalyrusLogo';
import { useAuth } from '../context/AuthContext';
import { useStudents } from '../context/StudentContext';
import { getAuthErrorMessage } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Login() {
  const navigate = useNavigate();
  const { login, sendPasswordReset } = useAuth();
  const { showToast } = useStudents();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    setAuthError('');
    try {
      await login({ email, password });
      showToast('Welcome back to Calyra.');
      navigate('/', { replace: true });
    } catch (err) {
      setAuthError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!resetEmail.trim() || !EMAIL_REGEX.test(resetEmail.trim())) {
      setAuthError('Please enter a valid email address for password reset.');
      return;
    }
    setSubmitting(true);
    setAuthError('');
    try {
      await sendPasswordReset(resetEmail);
      setResetSent(true);
      showToast('Password reset link sent to your email.');
    } catch (err) {
      setAuthError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-screen">
      <section className="login-card">
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            marginBottom: 24,
          }}
        >
          <CalyrusMark size={58} />
          <h1 style={{ marginTop: 14, fontSize: '1.5rem', letterSpacing: '0.08em' }}>
            CALYRUS
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 4 }}>
            Student records, thoughtfully organized.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            style={{
              padding: '11px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--danger-soft)',
              color: 'var(--danger)',
              fontSize: '0.86rem',
              fontWeight: 500,
              marginBottom: 16,
            }}
          >
            {authError}
          </div>
        )}

        {!resetMode ? (
          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="loginEmail">
                Email Address
              </label>
              <input
                id="loginEmail"
                type="email"
                className={`form-input ${errors.email ? 'form-input--error' : ''}`}
                placeholder="you@campus.edu"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                  if (authError) setAuthError('');
                }}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-field">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" htmlFor="loginPassword">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(true);
                    setResetEmail(email);
                    setResetSent(false);
                    setAuthError('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: '0.8rem',
                    color: 'var(--primary-terracotta)',
                    fontWeight: 600,
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <div style={{ position: 'relative' }}>
                <input
                  id="loginPassword"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input ${errors.password ? 'form-input--error' : ''}`}
                  style={{ paddingRight: 42 }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                    if (authError) setAuthError('');
                  }}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    padding: 4,
                    display: 'flex',
                  }}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn btn--primary" disabled={submitting} style={{ marginTop: 4 }}>
              <LogIn size={17} />
              <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleForgotPassword} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            {resetSent && (
              <div
                style={{
                  padding: '11px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--secondary-sage-soft)',
                  color: '#4D6350',
                  fontSize: '0.86rem',
                  fontWeight: 500,
                }}
              >
                Reset link sent! Check your inbox for instructions.
              </div>
            )}
            <div className="form-field">
              <label className="form-label" htmlFor="resetEmail">
                Account Email
              </label>
              <input
                id="resetEmail"
                type="email"
                className="form-input"
                placeholder="you@campus.edu"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              <KeyRound size={17} />
              <span>{submitting ? 'Sending...' : 'Send Reset Link'}</span>
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                setResetMode(false);
                setAuthError('');
              }}
            >
              Back to Sign In
            </button>
          </form>
        )}

        <p
          style={{
            marginTop: 18,
            textAlign: 'center',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
          }}
        >
          New to Calyra?{' '}
          <Link
            to="/register"
            style={{ color: 'var(--primary-terracotta)', fontWeight: 600 }}
          >
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
