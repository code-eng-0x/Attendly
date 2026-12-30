import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const Icon = toast.type === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`toast toast-${toast.type}`} role="status">
      <Icon size={18} />
      <span>{toast.message}</span>
      <button className="icon-button" aria-label="Dismiss notification" onClick={onClose}><X size={16} /></button>
    </div>
  );
}
