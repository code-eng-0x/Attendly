import { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, ChevronRight, CircleAlert, Clock3, Plus, Sparkles, TrendingUp } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { request } from '../services/api.js';
import { Card, EmptyState, LoadingState, ProgressBar, StatusBadge } from '../components/UI.jsx';
import { formatDate, formatTime } from '../utils/format.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const { notify } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/dashboard').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="error-panel" role="alert"><CircleAlert />{error}<button className="button button-secondary" onClick={() => location.reload()}>Try again</button></div>;
  if (!data) return <LoadingState />;

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';
  return <div className="page-stack">
    <div className="welcome-strip"><div><span className="eyebrow">YOUR SEMESTER, IN SYNC <Sparkles size={13} /></span><h1>Hey, {firstName} <span className="wave">✦</span></h1><p>Small steps add up. Here's how things are looking today.</p></div><Link to="/app/attendance" className="button button-light"><Plus size={16} /> Mark Attendance</Link></div>
    <div className="stats-grid">
      <Card className="stat-card stat-card-primary"><div className="stat-top"><span>Overall attendance</span><span className="stat-icon"><TrendingUp size={17} /></span></div><strong>{data.overall.percentage}<small>%</small></strong><div className="stat-foot"><span>{data.overall.attended} attended of {data.overall.conducted} classes</span><span>75% target</span></div><ProgressBar value={data.overall.percentage} /></Card>
      <Card className="stat-card"><div className="stat-top"><span>Subjects this semester</span><span className="stat-icon coral"><CalendarDays size={17} /></span></div><strong>{data.subjects.length}<small className="stat-label">subjects</small></strong><div className="stat-foot"><span>Keeping it all together</span><Link to="/app/subjects">View subjects <ChevronRight size={14} /></Link></div></Card>
      <Card className={`stat-card ${data.warnings.length ? 'stat-card-warn' : ''}`}><div className="stat-top"><span>Needs a little love</span><span className="stat-icon yellow"><CircleAlert size={17} /></span></div><strong>{data.warnings.length}<small className="stat-label">{data.warnings.length === 1 ? 'subject' : 'subjects'}</small></strong><div className="stat-foot"><span>{data.warnings.length ? 'A quick check-in could help' : 'You’re looking good'}</span><Link to="/app/attendance">Check in <ChevronRight size={14} /></Link></div></Card>
    </div>
    <div className="dashboard-columns">
      <Card className="dashboard-card"><div className="card-heading"><div><span className="eyebrow">A little at a time</span><h2>Your subjects</h2></div><Link className="subtle-link" to="/app/subjects">See all <ArrowRight size={14} /></Link></div>
        {data.subjects.length ? <div className="subject-progress-list">{data.subjects.slice(0, 5).map((subject) =>
          <div className="subject-progress" key={subject.subjectId}><span className="subject-dot" style={{ background: subject.color }} /><div className="subject-progress-main"><div className="subject-line"><strong>{subject.name}</strong><span>{subject.percentage}%</span></div><ProgressBar value={subject.percentage} color={subject.color} /><div className="subject-line subject-meta"><span>{subject.attended}/{subject.conducted} classes attended</span><StatusBadge status={subject.status} /></div></div></div>
        )}</div> : <EmptyState title="Your subjects start here"><Link className="text-link" to="/app/subjects">Add your first subject <ArrowRight size={14} /></Link></EmptyState>}
      </Card>
      <Card className="dashboard-card today-card"><div className="card-heading"><div><span className="eyebrow">A fresh start</span><h2>Today’s classes</h2></div><Clock3 size={18} className="muted-icon" /></div>
        {data.todayTimetable.length ? <div className="schedule-list">{data.todayTimetable.map((item) =>
          <div className="schedule-row" key={item.id}><span className="schedule-time">{formatTime(item.startTime)}</span><i className="schedule-line" /><div><strong>{item.subjectName}</strong><small>{item.location || 'Class time'}</small></div></div>
        )}</div> : <EmptyState title="A little breathing room"><p>No classes on your timetable today.</p><Link className="text-link" to="/app/timetable">Plan your week <ArrowRight size={14} /></Link></EmptyState>}
      </Card>
    </div>
    <div className="dashboard-columns dashboard-bottom">
      <Card className="dashboard-card"><div className="card-heading"><div><span className="eyebrow">You’ve got this</span><h2>Attendance check-in</h2></div><Link to="/app/attendance" className="round-arrow"><ArrowRight size={16} /></Link></div>
        {data.warnings.length ? <div className="warning-list">{data.warnings.slice(0, 3).map((subject) =>
          <div className="warning-row" key={subject.subjectId}><span className="warning-mark">!</span><div><strong>{subject.name}</strong><small>{subject.percentage}% · {subject.classesToTarget === null ? 'Target is unattainable at 100%' : `${subject.classesToTarget} more classes to reach target`}</small></div><StatusBadge status={subject.status} /></div>
        )}</div> : <div className="calm-note"><span>✦</span><div><strong>All caught up.</strong><p>Your attendance is on track. Keep that steady rhythm going.</p></div></div>}
      </Card>
      <Card className="dashboard-card"><div className="card-heading"><div><span className="eyebrow">Coming up</span><h2>On your calendar</h2></div><Link className="subtle-link" to="/app/calendar">Open calendar <ArrowRight size={14} /></Link></div>
        {data.upcomingEvents.length ? <div className="event-list">{data.upcomingEvents.slice(0, 4).map((event) =>
          <div className="event-row" key={event.id}><span className="event-date"><b>{new Date(event.startsAt).getDate()}</b><small>{new Date(event.startsAt).toLocaleDateString(undefined, { month: 'short' })}</small></span><div><strong>{event.title}</strong><small>{event.eventType} · {formatDate(event.startsAt, { weekday: 'short', month: 'short', day: 'numeric' })}</small></div></div>
        )}</div> : <EmptyState title="Nothing on the calendar"><p>Add an exam, deadline, or day off whenever you're ready.</p><Link className="text-link" to="/app/calendar">Plan an event <ArrowRight size={14} /></Link></EmptyState>}
      </Card>
    </div>
  </div>;
}
