import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api/v1';

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (token) {
      navigate(role === 'agent' ? '/agent' : '/my-parcels', { replace: true });
    }
  }, [token, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, password, phone };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Authentication failed');
        return;
      }

      if (mode === 'register') {
        setSuccessMsg('Registration successful! Please log in.');
        setMode('login');
        setPassword('');
      } else {
        login(data.token, data.customer);
        navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
      }
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-wrapper">
        <div className="auth-hero">
          <div>
            <span className="hero-badge">Regional Express Network</span>
            <h1>Fast, Trackable Courier Delivery Across Regional Hubs</h1>
            <p>
              Book parcels in seconds, get transparent rupee pricing, and track every milestone from pickup to doorstep delivery.
            </p>
          </div>
          <div className="hero-features">
            <div className="hero-feature">
              <span className="feature-dot" />
              <span>Instant tracking ID generation &amp; live status pills</span>
            </div>
            <div className="hero-feature">
              <span className="feature-dot" />
              <span>Standard &amp; Express (1.5×) delivery tiers</span>
            </div>
            <div className="hero-feature">
              <span className="feature-dot" />
              <span>Cached regional hub lookup for peak-hour speed</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="page-header" style={{ marginBottom: '1rem' }}>
            <h2>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
            <p className="page-subtitle">
              {mode === 'login'
                ? 'Sign in to book and track your shipments'
                : 'Register as a SwiftParcel customer'}
            </p>
          </div>

          <div className="tab-toggle">
            <button
              type="button"
              className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
            >
              Login
            </button>
            <button
              type="button"
              className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
            >
              Register
            </button>
          </div>

          {error && <div className="alert-error">{error}</div>}
          {successMsg && <div className="alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Minimum 6 characters"
              />
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : 'Create Customer Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
