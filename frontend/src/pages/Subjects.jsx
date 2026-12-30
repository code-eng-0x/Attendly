import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Check, Edit3, Plus, Trash2 } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import { request, resourceApi } from '../services/api.js';
import { Card, EmptyState, Field, LoadingState, Modal, PageHeader, SelectField } from '../components/UI.jsx';
import { formatDate, todayISO } from '../utils/format.js';

const subjectApi = resourceApi('/subjects');
const semesterApi = resourceApi('/semesters');
const blankSubject = (semesterId = '') => ({ semesterId, name: '', code: '', targetPercentage: '75', color: '#596CFF' });
const initialSemester = () => ({ name: '', startDate: todayISO(), endDate: `${new Date().getFullYear()}-12-31`, isCurrent: true });

export default function Subjects() {
  const { notify } = useOutletContext();
  const [subjects, setSubjects] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState('');
  const [editing, setEditing] = useState(null);
  const [editingSemester, setEditingSemester] = useState(null);
  const [subjectForm, setSubjectForm] = useState(blankSubject());
  const [semesterForm, setSemesterForm] = useState(initialSemester());

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [semesterRows, subjectRows] = await Promise.all([request('/semesters'), request('/subjects')]);
      setSemesters(semesterRows);
      setSubjects(subjectRows);
    } catch (issue) { setError(issue.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function openSubject(subject = null) {
    setEditing(subject);
    setSubjectForm(subject ? {
      semesterId: subject.semesterId,
      name: subject.name,
      code: subject.code || '',
      targetPercentage: String(subject.targetPercentage),
      color: subject.color
    } : blankSubject(semesters.find((item) => item.is_current)?.id || semesters[0]?.id || ''));
    setModal('subject');
  }

  async function saveSubject(event) {
    event.preventDefault();
    try {
      const body = { ...subjectForm, targetPercentage: Number(subjectForm.targetPercentage) };
      if (editing) await subjectApi.update(editing.id, body);
      else await subjectApi.create(body);
      setModal('');
      notify({ type: 'success', message: editing ? 'Subject updated.' : 'Subject added.' });
      await load();
    } catch (issue) { setError(issue.message); }
  }

  async function removeSubject(subject) {
    if (!window.confirm(`Delete ${subject.name}? Existing attendance records may prevent deletion.`)) return;
    try { await subjectApi.remove(subject.id); notify({ type: 'success', message: 'Subject deleted.' }); await load(); }
    catch (issue) { setError(issue.message); }
  }

  async function saveSemester(event) {
    event.preventDefault();
    try {
      if (editingSemester) await semesterApi.update(editingSemester.id, semesterForm);
      else await semesterApi.create(semesterForm);
      setModal('');
      setEditingSemester(null);
      setSemesterForm(initialSemester());
      notify({ type: 'success', message: editingSemester ? 'Semester updated.' : 'Semester created.' });
      await load();
    } catch (issue) { setError(issue.message); }
  }

  function openSemester(semester = null) {
    setEditingSemester(semester);
    setSemesterForm(semester ? {
      name: semester.name,
      startDate: String(semester.start_date).slice(0, 10),
      endDate: String(semester.end_date).slice(0, 10),
      isCurrent: semester.is_current
    } : initialSemester());
    setModal('semester');
  }

  async function removeSemester(semester) {
    if (!window.confirm(`Delete semester “${semester.name}”? It must have no subjects.`)) return;
    try { await semesterApi.remove(semester.id); notify({ type: 'success', message: 'Semester deleted.' }); await load(); }
    catch (issue) { setError(issue.message); }
  }

  return <div className="page-stack">
    <PageHeader eyebrow="Your academic home" title="Subjects & semesters" description="Set up your semester and give every class a place to land."
      action={<button className="button button-primary" onClick={() => openSubject()} disabled={!semesters.length}><Plus size={16} /> Add subject</button>} />
    {error && <div className="inline-error" role="alert">{error}<button onClick={() => setError('')}>Dismiss</button></div>}
    {loading ? <LoadingState /> : <>
      <div className="semester-toolbar"><div><span className="eyebrow">YOUR SEMESTERS</span><p>{semesters.length ? `${semesters.length} semester${semesters.length === 1 ? '' : 's'} in your workspace` : 'Start by creating your current semester.'}</p></div><button className="button button-secondary" onClick={() => openSemester()}><Plus size={15} /> New semester</button></div>
      {semesters.length > 0 && <div className="semester-list">{semesters.map((semester) =>
        <div className="semester-pill" key={semester.id}><span className="semester-mark">{semester.is_current ? '✦' : '○'}</span><span><strong>{semester.name}</strong><small>{formatDate(semester.start_date)} – {formatDate(semester.end_date)}</small></span>{semester.is_current && <span className="current-tag">Current</span>}<button aria-label={`Edit ${semester.name}`} className="icon-button" onClick={() => openSemester(semester)}><Edit3 size={15} /></button><button aria-label={`Delete ${semester.name}`} className="icon-button danger-hover" onClick={() => removeSemester(semester)}><Trash2 size={15} /></button></div>
      )}</div>}
      <div className="subject-cards">{subjects.length ? subjects.map((subject) =>
        <Card className="subject-card" key={subject.id}><div className="subject-card-top"><span className="subject-swatch" style={{ background: subject.color }}><BookOpen size={19} /></span><div className="subject-actions"><button className="icon-button" aria-label={`Edit ${subject.name}`} onClick={() => openSubject(subject)}><Edit3 size={16} /></button><button className="icon-button danger-hover" aria-label={`Delete ${subject.name}`} onClick={() => removeSubject(subject)}><Trash2 size={16} /></button></div></div><h3>{subject.name}</h3><div className="subject-code">{subject.code || 'No course code'} <span>·</span> {semesters.find((semester) => semester.id === subject.semesterId)?.name || 'Semester'}</div><div className="subject-card-bottom"><span>Attendance goal</span><strong>{subject.targetPercentage}%</strong></div></Card>
      ) : <Card className="full-empty"><EmptyState title={semesters.length ? 'A fresh page for this semester' : 'First, create a semester'}><p>{semesters.length ? 'Add your first subject and start building your dashboard.' : 'Your subjects belong to a semester. Add one to get started.'}</p></EmptyState></Card>}</div>
    </>}
    {modal === 'subject' && <Modal title={editing ? 'Edit subject' : 'Add a subject'} onClose={() => setModal('')}>
      <form className="form-stack" onSubmit={saveSubject}>
        <SelectField label="Semester" required value={subjectForm.semesterId} onChange={(e) => setSubjectForm({ ...subjectForm, semesterId: e.target.value })}><option value="">Choose semester</option>{semesters.map((semester) => <option value={semester.id} key={semester.id}>{semester.name}</option>)}</SelectField>
        <Field label="Subject name" required maxLength="120" value={subjectForm.name} onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })} placeholder="e.g. Introduction to Psychology" />
        <div className="form-row"><Field label="Course code (optional)" maxLength="30" value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} placeholder="PSY 101" /><Field label="Attendance target (%)" required type="number" min="0.1" max="100" step="0.1" value={subjectForm.targetPercentage} onChange={(e) => setSubjectForm({ ...subjectForm, targetPercentage: e.target.value })} /></div>
        <label className="field color-field"><span>Subject color</span><input type="color" value={subjectForm.color} onChange={(e) => setSubjectForm({ ...subjectForm, color: e.target.value })} /></label>
        <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setModal('')}>Cancel</button><button className="button button-primary"><Check size={16} /> {editing ? 'Save changes' : 'Add subject'}</button></div>
      </form>
    </Modal>}
    {modal === 'semester' && <Modal title={editingSemester ? 'Edit semester' : 'Create a semester'} onClose={() => setModal('')}>
      <form className="form-stack" onSubmit={saveSemester}>
        <Field label="Semester name" required maxLength="100" value={semesterForm.name} onChange={(e) => setSemesterForm({ ...semesterForm, name: e.target.value })} placeholder="e.g. Fall 2026" />
        <div className="form-row"><Field label="Start date" required type="date" value={semesterForm.startDate} onChange={(e) => setSemesterForm({ ...semesterForm, startDate: e.target.value })} /><Field label="End date" required type="date" value={semesterForm.endDate} onChange={(e) => setSemesterForm({ ...semesterForm, endDate: e.target.value })} /></div>
        <label className="checkbox-field"><input type="checkbox" checked={semesterForm.isCurrent} onChange={(e) => setSemesterForm({ ...semesterForm, isCurrent: e.target.checked })} /><span>Set as my current semester</span></label>
        <div className="modal-actions"><button type="button" className="button button-secondary" onClick={() => setModal('')}>Cancel</button><button className="button button-primary"><Check size={16} /> {editingSemester ? 'Save changes' : 'Create semester'}</button></div>
      </form>
    </Modal>}
  </div>;
}
