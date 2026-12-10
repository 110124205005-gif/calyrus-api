import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useStudents } from '../context/StudentContext';

export default function ToastContainer() {
  const { toasts } = useStudents();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast ${toast.type === 'error' ? 'toast--error' : ''}`}
        >
          {toast.type === 'error' ? (
            <AlertCircle size={18} style={{ color: 'var(--danger)', flexShrink: 0 }} />
          ) : (
            <CheckCircle2
              size={18}
              style={{ color: 'var(--secondary-sage)', flexShrink: 0 }}
            />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
