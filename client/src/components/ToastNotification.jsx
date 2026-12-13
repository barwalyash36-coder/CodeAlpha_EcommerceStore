import { X, CheckCircle2, AlertTriangle, Info, AlertCircle } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import './ToastNotification.css';

const ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
  danger: AlertCircle,
};

export function ToastNotification() {
  const { toast, dismissToast } = useCart();

  if (!toast) return null;

  const Icon = ICONS[toast.tone] || Info;

  return (
    <div
      className={`toast-bar glass-dark toast-bar--${toast.tone}`}
      role="status"
      aria-live="polite"
    >
      <Icon size={17} aria-hidden="true" />
      <span className="toast-bar__msg">{toast.message}</span>
      <button
        type="button"
        className="toast-bar__close"
        onClick={dismissToast}
        aria-label="Dismiss notification"
      >
        <X size={15} />
      </button>
    </div>
  );
}
