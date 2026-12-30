import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Edit3, Plus, Trash2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { request, resourceApi } from '../services/api.js';
import { Card, EmptyState, Field, LoadingState, Modal, PageHeader, SelectField } from '../components/UI.jsx';
import { formatDate, formatTime, todayISO } from '../utils/format.js';

const eventsApi = resourceApi('/events');
const eventColors = { holiday: '#55A58B', exam: '#E57868', assignment: '#9279D6', personal: '#E5A94F' };
const eventTitles = { holiday: 'Holiday', exam: 'Exam', assignment: 'Assignment', personal: 'Personal' };

function localDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function toLocalInput(value) {
  const date = value ? new Date(value) : new Date();
  return `${localDate(date)}T${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
const blankEvent = () => ({ title: '', description: '', eventType: 'exam', startsAt: `${todayISO()}T09:00`, endsAt: '', allDay: false, color: eventColors.exam });

export default function Calendar() {
  const { notify } = useOutletContext();
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [focusDate, setFocusDate] = useState(() => new Date());
  const [view, setView] = useState('month');
  const [events, setEvents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blankEvent());

  const monthStart = localDate(month);
  const monthEnd = localDate(new Date(month.getFullYear(), month.getMonth() + 1, 0));
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [eventRows, attendanceRows, slotRows] = await Promise.all([
        request(`/events?from=${monthStart}&to=${monthEnd}`),
        request(`/attendance?from=${monthStart}&to=${monthEnd}`),
        request('/timetable')
      ]);
      setEvents(eventRows);
      setAttendance(attendanceRows);
      setSlots(slotRows);
    }
    catch (issue) { setError(issue.message); }
    finally { setLoading(false); }
  }, [monthStart, monthEnd]);
  useEffect(() => { load(); }, [load]);

  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
    const start = new Date(first);
    start.setDate(first.getDate() - first.getDay());
    const days = Math.ceil((last.getDate() + first.getDay()) / 7) * 7;
    return Array.from({ length: days }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      return date;
    });
  }, [month]);
  const weekDates = useMemo(() => {
    const first = new Date(focusDate);
    first.setDate(first.getDate() - first.getDay());
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(first);
      date.setDate(first.getDate() + index);
      return date;
    });
  }, [focusDate]);

  function movePeriod(direction) {
    if (view === 'week') {
      const next = new Date(focusDate);
      next.setDate(next.getDate() + direction * 7);
      setFocusDate(next);
      setMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    } else {
      const next = new Date(month.getFullYear(), month.getMonth() + direction, 1);
      setMonth(next);
      setFocusDate(next);
    }
  }

  function goToday() {
    const now = new Date();
    setFocusDate(now);
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  }

  function open(event = null, date = null) {
    setEditing(event);
    setForm(event ? {
      title: event.title,
      description: event.description || '',
      eventType: event.eventType,
      startsAt: toLocalInput(event.startsAt),
      endsAt: event.endsAt ? toLocalInput(event.endsAt) : '',
      allDay: event.allDay,
      color: event.color
    } : { ...blankEvent(), startsAt: `${date || todayISO()}T09:00` });
    setModal(true);
  }

  async function save(e) {
    e.preventDefault();
    try {
      const body = {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null
      };
      if (editing) await eventsApi.update(editing.id, body);
      else await eventsApi.create(body);
      setModal(false);
      notify({ type: 'success', message: editing ? 'Calendar event updated.' : 'Calendar event added.' });
      await load();
    } catch (issue) { setError(issue.message); }
  }

  async function remove(event) {
    if (!window.confirm(`Delete “${event.title}” from your calendar?`)) return;
    try { await eventsApi.remove(event.id); notify({ type: 'success', message: 'Event deleted.' }); await load(); }
    catch (issue) { setError(issue.message); }
  }

  const today = todayISO();
  return <div className="page-stack">
    <PageHeader eyebrow="Keep the dates that matter close" title="Academic calendar" description="Class plans, attendance, exams, deadlines, and days off—on one calendar."
      action={<button className="button button-primary" onClick={() => open()}><Plus size={16} /> Add event</button>} />
    {error && <div className="inline-error" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
    {loading ? <LoadingState /> : <div className="calendar-layout">
      <Card className="month-card"><div className="month-toolbar"><div><span className="eyebrow">{view === 'month' ? 'YOUR MONTH' : 'YOUR WEEK'}</span><h2>{view === 'month'
          ? month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
          : `${formatDate(localDate(weekDates[0]), { month: 'short', day: 'numeric' })} – ${formatDate(localDate(weekDates[6]), { month: 'short', day: 'numeric', year: 'numeric' })}`}</h2></div><div className="month-controls"><button className={`view-toggle ${view === 'month' ? 'selected' : ''}`} onClick={() => setView('month')}>Month</button><button className={`view-toggle ${view === 'week' ? 'selected' : ''}`} onClick={() => setView('week')}>Week</button><button className="icon-button" aria-label={view === 'month' ? 'Previous month' : 'Previous week'} onClick={() => movePeriod(-1)}><ChevronLeft size={18} /></button><button className="button button-secondary button-small" onClick={goToday}>Today</button><button className="icon-button" aria-label={view === 'month' ? 'Next month' : 'Next week'} onClick={() => movePeriod(1)}><ChevronRight size={18} /></button></div></div>
        {view === 'month' ? <>
        <div className="calendar-grid calendar-weekdays">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day}>{day}</span>)}</div>
        <div className="calendar-grid">{cells.map((date) => {
          const dateKey = localDate(date);
          const dayEvents = events.filter((event) => localDate(new Date(event.startsAt)) === dateKey);
          const dayAttendance = attendance.filter((record) => String(record.classDate).slice(0, 10) === dateKey);
          return <button className={`calendar-cell ${date.getMonth() !== month.getMonth() ? 'outside-month' : ''} ${dateKey === today ? 'today-cell' : ''}`} key={dateKey} onClick={() => open(null, dateKey)}>
            <span className="calendar-day-number">{date.getDate()}</span>
            <span className="calendar-dots">{dayEvents.slice(0, 2).map((event) => <i key={event.id} style={{ background: event.color }} title={event.title} />)}{dayAttendance.slice(0, 2).map((record) => <i key={record.id} className={`attendance-dot dot-${record.status}`} title={`${record.subjectName}: ${record.status}`} />)}</span>
            {dayEvents.slice(0, 1).map((event) => <span className="calendar-cell-label" key={event.id}>{event.title}</span>)}
          </button>;
        })}</div>
        </> : <div className="week-agenda">{weekDates.map((date) => {
          const dateKey = localDate(date);
          const dayEvents = events.filter((event) => localDate(new Date(event.startsAt)) === dateKey);
          const dayAttendance = attendance.filter((record) => String(record.classDate).slice(0, 10) === dateKey);
          const daySlots = slots.filter((slot) => slot.dayOfWeek === date.getDay());
          return <div className={`agenda-day ${dateKey === today ? 'agenda-today' : ''}`} key={dateKey}>
            <div className="agenda-date"><span>{date.toLocaleDateString(undefined, { weekday: 'short' })}</span><b>{date.getDate()}</b></div>
            <div className="agenda-items">
              {daySlots.map((slot) => {
                const record = dayAttendance.find((item) => item.timetableSlotId === slot.id);
                return <div className="agenda-class" key={slot.id}><i className="subject-dot" style={{ background: slot.color || '#766cdd' }} /><strong>{slot.subjectName}</strong><small>{formatTime(slot.startTime)}–{formatTime(slot.endTime)}</small><span className={`agenda-attendance ${record ? `status-${record.status}` : ''}`}>{record?.status || 'planned'}</span></div>;
              })}
              {dayEvents.map((event) => <div className="agenda-event" key={event.id}><i style={{ background: event.color }} /><span><b>{event.title}</b><small>{eventTitles[event.eventType]}{event.allDay ? ' · All day' : ''}</small></span><button className="icon-button" aria-label={`Edit ${event.title}`} onClick={() => open(event)}><Edit3 size={13} /></button></div>)}
              {dayAttendance.filter((record) => !record.timetableSlotId).map((record) => <div className="agenda-event agenda-record" key={record.id}><i className={`attendance-dot dot-${record.status}`} /><span><b>{record.subjectName}</b><small>Ad hoc · {record.status}</small></span></div>)}
              {!daySlots.length && !dayEvents.length && !dayAttendance.length && <span className="agenda-empty">Nothing planned</span>}
            </div>
          </div>;
        })}</div>}
        <div className="calendar-legend">{Object.entries(eventTitles).map(([type, label]) => <span key={type}><i style={{ background: eventColors[type] }} />{label}</span>)}<span><i className="attendance-dot dot-present" />Present</span><span><i className="attendance-dot dot-absent" />Absent</span><span><i className="attendance-dot dot-cancelled" />Cancelled</span></div>
      </Card>
      <Card className="calendar-events-card"><div className="card-heading"><div><span className="eyebrow">DATES TO REMEMBER</span><h2>This month</h2></div><CalendarDays size={18} className="muted-icon" /></div>
        {events.length ? <div className="calendar-event-list">{events.map((event) => <article className="calendar-event" key={event.id}><i className="event-stripe" style={{ background: event.color }} /><div className="calendar-event-date"><b>{new Date(event.startsAt).getDate()}</b><small>{new Date(event.startsAt).toLocaleDateString(undefined, { month: 'short' })}</small></div><div className="calendar-event-copy"><span className="event-type">{eventTitles[event.eventType]}</span><strong>{event.title}</strong><small>{formatDate(event.startsAt, { weekday: 'short', month: 'short', day: 'numeric' })}{event.description ? ` · ${event.description}` : ''}</small></div><div className="calendar-event-actions"><button className="icon-button" aria-label={`Edit ${event.title}`} onClick={() => open(event)}><Edit3 size={15} /></button><button className="icon-button danger-hover" aria-label={`Delete ${event.title}`} onClick={() => remove(event)}><Trash2 size={15} /></button></div></article>)}</div> : <EmptyState title="A clear month ahead"><p>Add an exam, deadline, or day off whenever you need to remember it.</p><button className="text-link" onClick={() => open()}>Add the first event</button></EmptyState>}
      </Card>
    </div>}
    {modal && <Modal title={editing ? 'Edit calendar event' : 'Add to your calendar'} onClose={() => setModal(false)}>
      <form className="form-stack" onSubmit={save}>
        <Field label="Event title" required maxLength="160" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Midterm exam" />
        <div className="form-row"><SelectField label="Type" required value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value, color: eventColors[e.target.value] })}>{Object.entries(eventTitles).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</SelectField><label className="field color-field"><span>Color</span><input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></label></div>
        <Field label="Starts" required type="datetime-local" value={form.startsAt} onChange={(e) => setForm({ ...form, startsAt: e.target.value })} />
        <Field label="Ends (optional)" type="datetime-local" value={form.endsAt} onChange={(e) => setForm({ ...form, endsAt: e.target.value })} />
        <Field label="Description (optional)" maxLength="1000" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="A detail to remember" />
        <label className="checkbox-field"><input type="checkbox" checked={form.allDay} onChange={(e) => setForm({ ...form, allDay: e.target.checked })} /><span>This is an all-day event</span></label>
        <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setModal(false)}>Cancel</button><button className="button button-primary"><CalendarDays size={16} /> {editing ? 'Save event' : 'Add event'}</button></div>
      </form>
    </Modal>}
  </div>;
}
