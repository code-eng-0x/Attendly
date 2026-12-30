import { useState } from 'react';
import { ArrowRight, Calculator as CalculatorIcon, Check, CircleHelp, Info, Sparkles } from 'lucide-react';
import { PageHeader, Card, Field, StatusBadge } from '../components/UI.jsx';
import { calculateAttendance } from '../utils/attendance.js';

export default function CalculatorPage() {
  const [form, setForm] = useState({ attended: '18', conducted: '24', target: '75' });
  const [error, setError] = useState('');
  let result = null;
  let calculationError = '';
  try { result = calculateAttendance(Number(form.attended), Number(form.conducted), Number(form.target)); }
  catch (issue) { calculationError = issue.message; }

  function change(key, value) {
    setForm({ ...form, [key]: value });
    setError('');
  }

  function submit(event) {
    event.preventDefault();
    try { calculateAttendance(Number(form.attended), Number(form.conducted), Number(form.target)); setError(''); }
    catch (issue) { setError(issue.message); }
  }

  return <div className="page-stack">
    <PageHeader eyebrow="A little clarity" title="Attendance calculator" description="Make your next move with the numbers in front of you." />
    <div className="calculator-layout">
      <Card className="calculator-form-card"><div className="calculator-title"><span className="feature-icon"><CalculatorIcon size={20} /></span><div><h2>Your class counts</h2><p>Enter the latest numbers for one subject.</p></div></div>
        <form className="form-stack" onSubmit={submit}>
          <Field label="Classes attended" type="number" min="0" step="1" value={form.attended} onChange={(e) => change('attended', e.target.value)} />
          <Field label="Classes conducted" type="number" min="0" step="1" value={form.conducted} onChange={(e) => change('conducted', e.target.value)} hint="Cancelled classes do not count as conducted." />
          <Field label="Target attendance" type="number" min="1" max="100" step="0.1" value={form.target} onChange={(e) => change('target', e.target.value)} />
          {(error || calculationError) && <div className="form-error" role="alert">{error || calculationError}</div>}
          <button className="button button-primary">Calculate my plan <ArrowRight size={16} /></button>
        </form>
        <div className="formula-note"><Info size={16} /><p>We count Present as attended, Present + Absent as conducted, and leave Cancelled out.</p></div>
      </Card>
      <div className="calculator-results">
        <Card className="result-hero"><span className="eyebrow">Right now</span><div className="result-percent">{result?.percentage ?? 0}<small>%</small></div><div className="result-sub"><StatusBadge status={result?.status || 'below_target'} /><span>Target: {Number(form.target) || 0}%</span></div><div className="result-meter"><span style={{ width: `${Math.min(100, result?.percentage ?? 0)}%` }} /></div><p>{result?.conducted ? `${result.attended} of ${result.conducted} classes attended` : 'No classes recorded yet. Your attendance will show here once classes begin.'}</p></Card>
        <div className="result-grid">
          <Card className="result-mini"><span className="result-mini-icon result-icon-green"><Check size={17} /></span><span className="eyebrow">To reach your target</span><strong>{result?.conducted === 0 ? '—' : result?.classesToTarget === null ? 'Not possible' : result?.classesToTarget ?? '—'}</strong><p>{result?.conducted === 0 ? 'Add a class record to get a useful target plan.' : result?.classesToTarget === null ? 'At 100%, every future class must be attended.' : result?.classesToTarget === 0 ? 'You’ve already reached your target.' : 'Consecutive classes to attend, without missing one.'}</p></Card>
          <Card className="result-mini"><span className="result-mini-icon result-icon-lilac"><CircleHelp size={17} /></span><span className="eyebrow">Safe absences</span><strong>{result?.safeAbsences ?? '—'}</strong><p>Future classes you could miss and still stay at your target.</p></Card>
        </div>
        <div className="gentle-tip"><Sparkles size={17} /><span>Plans are estimates based on future classes. Your actual attendance can change with each class.</span></div>
      </div>
    </div>
  </div>;
}
