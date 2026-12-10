import React, { useState } from 'react';
import { LogIn } from 'lucide-react';
import { CalyrusMark } from '../components/CalyrusLogo';
import { useStudents } from '../context/StudentContext';

export default function Login() {
  const { login, settings } = useStudents();
  const [email, setEmail] = useState(settings.adminProfile.email || 'elena.vance@calyrus.edu');
  const [password, setPassword] = useState('••••••••');

  const handleSubmit = (e) => {
    e.preventDefault();
    login(email);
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
            marginBottom: 26,
          }}
        >
          <CalyrusMark size={58} />
          <h1 style={{ marginTop: 14, fontSize: '1.5rem', letterSpacing: '0.08em' }}>
            CALYRUS
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: 4 }}>
            Every Student. Every Journey. One Place.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-field">
            <label className="form-label" htmlFor="loginEmail">
              Administrator Email
            </label>
            <input
              id="loginEmail"
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="loginPassword">
              Password
            </label>
            <input
              id="loginPassword"
              type="password"
              required
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn--primary" style={{ marginTop: 6 }}>
            <LogIn size={17} />
            <span>Sign In to CALYRUS</span>
          </button>
        </form>
      </section>
    </main>
  );
}
