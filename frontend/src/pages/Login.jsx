import { useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try { await login(values); navigate('/app'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-page">
    <div className="auth-side"><Link to="/" className="brand"><span className="brand-icon"><Sparkles size={17} /></span><span className="brand-copy"><strong>Attendly</strong><small>College Attendance Tracker &amp; Academic Calendar</small></span></Link>
      <div className="auth-quote"><span className="eyebrow">A little more in control</span><h2>One small step<br />at a time.</h2><p>Your classes, your pace, your semester. We're happy you're here.</p><span className="quote-flower">✳</span></div>
      <span className="auth-footnote">A calmer corner of college life ✦</span>
    </div>
    <div className="auth-main"><Link to="/" className="back-link"><ArrowLeft size={15} /> Back home</Link>
      <form className="auth-form" onSubmit={submit}>
        <span className="eyebrow">Welcome back</span><h1>Good to see you.</h1><p className="form-intro">Sign in and pick up right where you left off.</p>
        {error && <div className="form-error" role="alert">{error}</div>}
        <label className="field"><span>Email address</span><input type="email" autoComplete="email" required maxLength="254" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} placeholder="you@college.edu" /></label>
        <label className="field"><span>Password</span><input type="password" autoComplete="current-password" required maxLength="72" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} placeholder="Your password" /></label>
        <button className="button button-primary button-wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} /></button>
        <p className="auth-switch">New around here? <Link to="/register">Create an account</Link></p>
      </form>
    </div>
  </main>;
}
