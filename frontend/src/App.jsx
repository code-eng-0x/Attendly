import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import AppShell from './components/AppShell.jsx';
import { LoadingState } from './components/UI.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Subjects from './pages/Subjects.jsx';
import Timetable from './pages/Timetable.jsx';
import Attendance from './pages/Attendance.jsx';
import Calculator from './pages/Calculator.jsx';
import Calendar from './pages/Calendar.jsx';
import SettingsPage from './pages/Settings.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState />;
  return user ? children : <Navigate to="/login" replace />;
}

function Guest({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState />;
  return user ? <Navigate to="/app" replace /> : children;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Guest><Login /></Guest>} />
    <Route path="/register" element={<Guest><Register /></Guest>} />
    <Route path="/app" element={<Protected><AppShell /></Protected>}>
      <Route index element={<Dashboard />} />
      <Route path="subjects" element={<Subjects />} />
      <Route path="timetable" element={<Timetable />} />
      <Route path="attendance" element={<Attendance />} />
      <Route path="calculator" element={<Calculator />} />
      <Route path="calendar" element={<Calendar />} />
      <Route path="settings" element={<SettingsPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
