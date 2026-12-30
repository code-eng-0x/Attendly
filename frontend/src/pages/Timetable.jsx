import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, Edit3, MapPin, Plus, Trash2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { request, resourceApi } from '../services/api.js';
import { Card, EmptyState, Field, LoadingState, Modal, PageHeader, SelectField } from '../components/UI.jsx';
import { dayNames, formatTime } from '../utils/format.js';

const slotsApi = resourceApi('/timetable');
const emptySlot = () => ({ subjectId: '', dayOfWeek: '1', startTime: '09:00', endTime: '10:00', location: '' });

export default function Timetable() {
  const { notify } = useOutletContext();
  const [slots, setSlots] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptySlot());

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [slotRows, subjectRows] = await Promise.all([request('/timetable'), request('/subjects')]);
      setSlots(slotRows);
      setSubjects(subjectRows);
    } catch (issue) { setError(issue.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function open(slot = null) {
    setEditing(slot);
    setForm(slot ? {
      subjectId: slot.subjectId,
      dayOfWeek: String(slot.dayOfWeek),
      startTime: slot.startTime,
      endTime: slot.endTime,
      location: slot.location || ''
    } : { ...emptySlot(), subjectId: subjects[0]?.id || '' });
    setModal(true);
  }

  async function save(event) {
    event.preventDefault();
    try {
      const body = { ...form, dayOfWeek: Number(form.dayOfWeek) };
      if (editing) await slotsApi.update(editing.id, body);
      else await slotsApi.create(body);
      setModal(false);
      notify({ type: 'success', message: editing ? 'Class slot updated.' : 'Class slot added.' });
      await load();
    } catch (issue) { setError(issue.message); }
  }

  async function remove(slot) {
    if (!window.confirm(`Remove ${slot.subjectName} from your weekly timetable?`)) return;
    try { await slotsApi.remove(slot.id); notify({ type: 'success', message: 'Class slot removed.' }); await load(); }
    catch (issue) { setError(issue.message); }
  }

  const grouped = dayNames.map((day, index) => ({ day, slots: slots.filter((slot) => slot.dayOfWeek === index) }));
  return <div className="page-stack">
    <PageHeader eyebrow="Make room for it all" title="Your weekly timetable" description="A repeatable rhythm for your classes. Add the slots you want to keep an eye on."
      action={<button className="button button-primary" onClick={() => open()} disabled={!subjects.length}><Plus size={16} /> Add class slot</button>} />
    {error && <div className="inline-error" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
    {loading ? <LoadingState /> : !subjects.length ? <Card className="full-empty"><EmptyState title="Add a subject first"><p>Your class slots are linked to a subject, so add one before making your weekly plan.</p><a className="text-link" href="/app/subjects">Go to subjects</a></EmptyState></Card> : slots.length === 0 ? <Card className="full-empty"><EmptyState title="A blank week, for now"><p>Add recurring class times to see your week take shape.</p><button className="button button-primary" onClick={() => open()}><Plus size={16} /> Add a class</button></EmptyState></Card> : <div className="week-grid">{grouped.map(({ day, slots: daySlots }) =>
      <Card className={`week-day ${daySlots.length ? '' : 'day-empty'}`} key={day}><div className="week-day-title"><span>{day.slice(0, 3)}</span><small>{daySlots.length ? daySlots.length : '·'}</small></div>
        {daySlots.length ? daySlots.map((slot) => <article className="week-slot" key={slot.id}><div className="slot-color" style={{ background: subjects.find((subject) => subject.id === slot.subjectId)?.color || '#596CFF' }} /><strong>{slot.subjectName}</strong><span className="slot-time">{formatTime(slot.startTime)} – {formatTime(slot.endTime)}</span>{slot.location && <small className="slot-location"><MapPin size={12} />{slot.location}</small>}<div className="slot-actions"><button className="icon-button" aria-label={`Edit ${slot.subjectName}`} onClick={() => open(slot)}><Edit3 size={14} /></button><button className="icon-button danger-hover" aria-label={`Delete ${slot.subjectName}`} onClick={() => remove(slot)}><Trash2 size={14} /></button></div></article>) : <div className="day-empty-copy">A bit of breathing room</div>}
      </Card>
    )}</div>}
    {modal && <Modal title={editing ? 'Edit class slot' : 'Add to your week'} onClose={() => setModal(false)}>
      <form className="form-stack" onSubmit={save}>
        <SelectField label="Subject" required value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })}><option value="">Choose a subject</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</SelectField>
        <SelectField label="Day of week" required value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })}>{dayNames.map((day, index) => <option value={index} key={day}>{day}</option>)}</SelectField>
        <div className="form-row"><Field label="Starts at" required type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /><Field label="Ends at" required type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></div>
        <Field label="Room or location" maxLength="120" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Optional" />
        <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setModal(false)}>Cancel</button><button className="button button-primary"><CalendarClock size={16} /> {editing ? 'Save slot' : 'Add class slot'}</button></div>
      </form>
    </Modal>}
  </div>;
}
