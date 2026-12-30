import { useEffect, useState } from 'react';
import { Check, LockKeyhole, Palette, Save, UserRound } from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { request } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Card, Field, LoadingState, PageHeader } from '../components/UI.jsx';
import { ThemeControls } from '../components/ThemeCustomizer.jsx';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { notify } = useOutletContext();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    request('/account').then((account) => setName(account.name)).catch((issue) => setError(issue.message)).finally(() => setReady(true));
  }, []);

  async function saveProfile(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const account = await request('/account', { method: 'PATCH', body: { name } });
      localStorage.setItem('attendly_user', JSON.stringify(account));
      window.dispatchEvent(new Event('attendly:profile-updated'));
      notify({ type: 'success', message: 'Your profile has been updated.' });
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }

  async function savePassword(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await request('/account/password', { method: 'PATCH', body: password });
      setPassword({ currentPassword: '', newPassword: '' });
      notify({ type: 'success', message: 'Password changed. Other active sessions have been signed out.' });
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  }

  async function signOut() {
    try { await logout(); }
    catch { window.alert('The server could not be reached. Your local sign-in has been cleared.'); }
    navigate('/');
  }

  if (!ready) return <LoadingState />;
  return <div className="page-stack">
    <PageHeader eyebrow="Make it yours" title="Settings" description="A few details about you and your account." />
    {error && <div className="inline-error" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
    <div className="settings-layout">
      <Card className="settings-card theme-settings-card"><div className="settings-section-head"><span className="settings-icon"><Palette size={19} /></span><div><h2>Appearance</h2><p>Choose a mode and accent color for Attendly.</p></div></div>
        <ThemeControls />
      </Card>
      <Card className="settings-card"><div className="settings-section-head"><span className="settings-icon"><UserRound size={19} /></span><div><h2>Your profile</h2><p>Keep your account details up to date.</p></div></div>
        <form className="form-stack" onSubmit={saveProfile}><Field label="Name" required minLength="1" maxLength="100" value={name} onChange={(e) => setName(e.target.value)} /><Field label="Email address" type="email" value={user?.email || ''} disabled /><button className="button button-primary align-end" disabled={busy}><Save size={16} /> Save profile</button></form>
      </Card>
      <Card className="settings-card"><div className="settings-section-head"><span className="settings-icon settings-icon-lock"><LockKeyhole size={19} /></span><div><h2>Change password</h2><p>Choose at least 8 characters for your new password.</p></div></div>
        <form className="form-stack" onSubmit={savePassword}><Field label="Current password" type="password" autoComplete="current-password" required maxLength="72" value={password.currentPassword} onChange={(e) => setPassword({ ...password, currentPassword: e.target.value })} /><Field label="New password" type="password" autoComplete="new-password" required minLength="8" maxLength="72" value={password.newPassword} onChange={(e) => setPassword({ ...password, newPassword: e.target.value })} /><button className="button button-secondary align-end" disabled={busy}><Check size={16} /> Update password</button></form>
      </Card>
    </div>
    <Card className="privacy-card"><span className="privacy-mark">✦</span><div><strong>Your data belongs to you.</strong><p>Attendly keeps your account and academic records private to your account.</p></div><button className="text-link" onClick={signOut}>Sign out</button></Card>
  </div>;
}
