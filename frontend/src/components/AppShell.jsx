import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  CalendarDays, Calculator, ChevronLeft, ChevronRight, CircleHelp, LayoutDashboard,
  LogOut, Menu, Settings, Sparkles, TableProperties, UsersRound, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import ThemeMenu from './ThemeCustomizer.jsx';
import Toast from './Toast.jsx';

const links = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/subjects', label: 'Subjects', icon: TableProperties },
  { to: '/app/timetable', label: 'Timetable', icon: CalendarDays },
  { to: '/app/attendance', label: 'Attendance', icon: UsersRound },
  { to: '/app/calculator', label: 'Calculator', icon: Calculator },
  { to: '/app/calendar', label: 'Calendar', icon: CalendarDays }
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const title = links.find((item) => location.pathname === item.to)?.label || 'Settings';

  async function handleLogout() {
    try { await logout(); }
    catch { window.alert('Could not reach the server. Your local sign-in has still been cleared.'); }
    navigate('/');
  }

  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand-row">
        <NavLink to="/app" className="brand"><span className="brand-icon"><Sparkles size={17} /></span><span className="brand-copy"><strong>Attendly</strong><small>College Attendance Tracker &amp; Academic Calendar</small></span></NavLink>
        <button className="icon-button sidebar-collapse" aria-label="Collapse sidebar" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
        </button>
        <button className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={19} /></button>
      </div>
      <div className="nav-caption">Workspace</div>
      <nav className="side-nav">
        {links.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end}
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          onClick={() => setMobileOpen(false)}>
          <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
        </NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="nav-caption">Account</div>
        <NavLink to="/app/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} onClick={() => setMobileOpen(false)}>
          <Settings size={18} strokeWidth={1.8} /><span>Settings</span>
        </NavLink>
        <div className="sidebar-user">
          <span className="avatar">{user?.name?.slice(0, 1).toUpperCase() || 'S'}</span>
          <span className="user-copy"><strong>{user?.name || 'Student'}</strong><small>Student account</small></span>
          <button className="icon-button" aria-label="Sign out" onClick={handleLogout}><LogOut size={17} /></button>
        </div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
          <span className="crumb">Workspace <ChevronRight size={14} /> <strong>{title}</strong></span></div>
        <div className="topbar-actions"><ThemeMenu /><button className="help-button" onClick={() => setToast({ type: 'success', message: 'Tip: log your classes regularly to keep your attendance plan accurate.' })}><CircleHelp size={17} /><span>Quick tip</span></button></div>
      </header>
      <div className="page-content"><Outlet context={{ notify: setToast }} /></div>
      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  </div>;
}
