import { useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try { await register(values); navigate('/app/subjects'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-page">
    <div className="auth-side"><Link to="/" className="brand"><span className="brand-icon"><Sparkles size={17} /></span><span className="brand-copy"><strong>Attendly</strong><small>College Attendance Tracker &amp; Academic Calendar</small></span></Link>
      <div className="auth-quote"><span className="eyebrow">New semester energy</span><h2>Make space<br />for what matters.</h2><p>A little clarity goes a long way. Let's get your semester set up.</p><span className="quote-flower">✳</span></div>
      <span className="auth-footnote">Your very own student sidekick ✦</span>
    </div>
    <div className="auth-main"><Link to="/" className="back-link"><ArrowLeft size={15} /> Back home</Link>
      <form className="auth-form" onSubmit={submit}>
        <span className="eyebrow">Start here</span><h1>Let's make it official.</h1><p className="form-intro">Create your free account. Your next organized semester awaits.</p>
        {error && <div className="form-error" role="alert">{error}</div>}
        <label className="field"><span>Your name</span><input type="text" autoComplete="name" required minLength="1" maxLength="100" value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} placeholder="What should we call you?" /></label>
        <label className="field"><span>Email address</span><input type="email" autoComplete="email" required maxLength="254" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} placeholder="you@college.edu" /></label>
        <label className="field"><span>Create a password</span><input type="password" autoComplete="new-password" required minLength="8" maxLength="72" value={values.password} onChange={(e) => setValues({ ...values, password: e.target.value })} placeholder="At least 8 characters" /><small>Use at least 8 characters.</small></label>
        <button className="button button-primary button-wide" disabled={busy}>{busy ? 'Creating your account…' : 'Create my account'} <ArrowRight size={16} /></button>
        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </form>
    </div>
  </main>;
}
