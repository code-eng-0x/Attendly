import { useCallback, useEffect, useState } from 'react';
import { ArrowDownUp, Check, Edit3, Plus, Trash2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { request, resourceApi } from '../services/api.js';
import { Card, EmptyState, Field, LoadingState, Modal, PageHeader, ProgressBar, SelectField, StatusBadge } from '../components/UI.jsx';
import { formatDate, formatTime, todayISO } from '../utils/format.js';

const attendanceApi = resourceApi('/attendance');
const blank = () => ({ subjectId: '', timetableSlotId: '', classDate: todayISO(), status: 'present', note: '' });

export default function Attendance() {
  const { notify } = useOutletContext();
  const [subjects, setSubjects] = useState([]);
  const [summary, setSummary] = useState([]);
  const [records, setRecords] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank());

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [subjectRows, summaryRows, recordRows, slotRows] = await Promise.all([
        request('/subjects'), request('/attendance/summary'), request('/attendance'), request('/timetable')
      ]);
      setSubjects(subjectRows);
      setSummary(summaryRows);
      setRecords(recordRows);
      setSlots(slotRows);
    } catch (issue) { setError(issue.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const selectedSlots = slots.filter((slot) => slot.subjectId === form.subjectId);
  function open(record = null) {
    setEditing(record);
    setForm(record ? {
      subjectId: record.subjectId,
      timetableSlotId: record.timetableSlotId || '',
      classDate: String(record.classDate).slice(0, 10),
      status: record.status,
      note: record.note || ''
    } : { ...blank(), subjectId: subjects[0]?.id || '' });
    setModal(true);
  }

  async function save(event) {
    event.preventDefault();
    try {
      const body = { ...form, timetableSlotId: form.timetableSlotId || null };
      if (editing) await attendanceApi.update(editing.id, body);
      else await attendanceApi.create(body);
      setModal(false);
      notify({ type: 'success', message: editing ? 'Attendance updated.' : 'Attendance logged.' });
      await load();
    } catch (issue) { setError(issue.message); }
  }

  async function remove(record) {
    if (!window.confirm(`Delete the ${record.status} record for ${record.subjectName}?`)) return;
    try { await attendanceApi.remove(record.id); notify({ type: 'success', message: 'Attendance record deleted.' }); await load(); }
    catch (issue) { setError(issue.message); }
  }

  return <div className="page-stack">
    <PageHeader eyebrow="Every class counts" title="Attendance" description="A quick check-in keeps your numbers honest and your plan useful."
      action={<button className="button button-primary" onClick={() => open()} disabled={!subjects.length}><Plus size={16} /> Mark Attendance</button>} />
    {error && <div className="inline-error" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
    {loading ? <LoadingState /> : <>
      <div className="attendance-summary-grid">{summary.map((item) =>
        <Card className="attendance-subject" key={item.subjectId}><div className="attendance-subject-head"><i className="subject-dot" style={{ background: item.color }} /><strong>{item.name}</strong><StatusBadge status={item.status} /></div><div className="attendance-big">{item.percentage}<small>%</small></div><ProgressBar value={item.percentage} color={item.color} /><div className="subject-line subject-meta"><span>{item.attended} attended · {item.conducted} conducted</span><span>Goal {item.targetPercentage}%</span></div></Card>
      )}</div>
      <Card className="table-card"><div className="card-heading"><div><span className="eyebrow">Your class log</span><h2>Attendance history</h2></div><span className="table-count">{records.length} records</span></div>
        {records.length ? <div className="table-scroll"><table><thead><tr><th>Class</th><th>Date</th><th>Slot</th><th>Status</th><th>Note</th><th aria-label="Actions" /></tr></thead><tbody>{records.map((record) =>
          <tr key={record.id}><td><span className="table-subject"><i className="subject-dot" style={{ background: subjects.find((item) => item.id === record.subjectId)?.color }} />{record.subjectName}</span></td><td>{formatDate(record.classDate)}</td><td>{slots.find((slot) => slot.id === record.timetableSlotId) ? formatTime(slots.find((slot) => slot.id === record.timetableSlotId).startTime) : 'Ad hoc'}</td><td><span className={`attendance-status status-${record.status}`}>{record.status}</span></td><td className="table-note">{record.note || '—'}</td><td><div className="table-actions"><button className="icon-button" aria-label="Edit attendance" onClick={() => open(record)}><Edit3 size={15} /></button><button className="icon-button danger-hover" aria-label="Delete attendance" onClick={() => remove(record)}><Trash2 size={15} /></button></div></td></tr>
        )}</tbody></table></div> : <EmptyState title="No check-ins yet"><p>Log your first class to start seeing how your semester is going.</p></EmptyState>}
      </Card>
    </>}
    {modal && <Modal title={editing ? 'Update attendance' : 'Log a class'} onClose={() => setModal(false)}>
      <form className="form-stack" onSubmit={save}>
        <SelectField label="Subject" required value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value, timetableSlotId: '' })}><option value="">Choose a subject</option>{subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}</SelectField>
        <Field label="Class date" required type="date" value={form.classDate} onChange={(e) => setForm({ ...form, classDate: e.target.value })} />
        <SelectField label="Class slot (optional)" value={form.timetableSlotId} onChange={(e) => setForm({ ...form, timetableSlotId: e.target.value })}><option value="">One-off / no slot</option>{selectedSlots.map((slot) => <option key={slot.id} value={slot.id}>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][slot.dayOfWeek]} · {formatTime(slot.startTime)}–{formatTime(slot.endTime)}</option>)}</SelectField>
        <SelectField label="What happened?" required value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="present">Present</option><option value="absent">Absent</option><option value="cancelled">Cancelled</option></SelectField>
        <Field label="Note (optional)" maxLength="500" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Anything worth remembering?" />
        <p className="form-footnote"><ArrowDownUp size={14} /> Cancelled classes do not count toward your attendance percentage.</p>
        <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setModal(false)}>Cancel</button><button className="button button-primary"><Check size={16} /> {editing ? 'Update record' : 'Save attendance'}</button></div>
      </form>
    </Modal>}
  </div>;
}
